"""SegFormer clothing parsing for reference extraction."""
import hashlib
from pathlib import Path
import numpy as np
from PIL import Image
import torch
from transformers import SegformerImageProcessor, SegformerForSemanticSegmentation
from scipy import ndimage
from scipy.ndimage import binary_erosion, binary_dilation
import colorsys
from reference_models import CACHE, verified_model

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = CACHE / 'segformer_clothes'

# Import configuration
try:
    from segmentation_config import (
        CLASS_TO_COMPONENT, DRESS_CLASS, DRESS_WAIST_RATIO,
        IGNORED_CLASSES, POSTPROCESS_CONFIG, get_class_name, is_clothing_class
    )
except ImportError:
    # Fallback if config not available
    CLASS_TO_COMPONENT = {
        'wig': [2], 'top': [4], 'gloves': [18],
        'bottom': [5, 6], 'shoes': [9, 10], 'accessory': [1, 8, 16, 17]
    }
    DRESS_CLASS = 7
    DRESS_WAIST_RATIO = 0.55
    IGNORED_CLASSES = [0, 11, 12, 13, 14, 15]
    POSTPROCESS_CONFIG = {
        'min_component_pixels': 100, 'small_island_threshold': 0.01,
        'morphology_kernel_size': 3, 'prop_saturation_threshold': 0.8,
        'body_bbox_expand': 0.2, 'min_connected_ratio': 0.1
    }
    def get_class_name(c): return f'Class-{c}'
    def is_clothing_class(c): return c in [1,2,4,5,6,7,8,9,10,16,17,18]

EXPECTED_CHECKSUM = {
    'config.json': None,
    'pytorch_model.bin': None
}

def compute_checksum(path):
    """Compute SHA256 checksum of a file."""
    sha256 = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(8192), b''):
            sha256.update(chunk)
    return sha256.hexdigest().upper()

def verify_model(force=False):
    """Download and verify SegFormer model."""
    if MODEL_DIR.exists() and not force:
        return True
    
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
    try:
        processor = SegformerImageProcessor.from_pretrained(
            'mattmdjaga/segformer_b2_clothes',
            cache_dir=MODEL_DIR.parent,
            local_files_only=False
        )
        model = SegformerForSemanticSegmentation.from_pretrained(
            'mattmdjaga/segformer_b2_clothes',
            cache_dir=MODEL_DIR.parent,
            local_files_only=False
        )
        
        processor.save_pretrained(MODEL_DIR)
        model.save_pretrained(MODEL_DIR)
        
        config_path = MODEL_DIR / 'config.json'
        model_path = MODEL_DIR / 'pytorch_model.bin'
        
        if config_path.exists():
            EXPECTED_CHECKSUM['config.json'] = compute_checksum(config_path)
        if model_path.exists():
            EXPECTED_CHECKSUM['pytorch_model.bin'] = compute_checksum(model_path)
        
        return True
    except Exception as e:
        print(f"SegFormer download failed: {e}")
        return False

def remove_small_islands(mask, min_ratio=0.01):
    """Remove small disconnected regions from binary mask."""
    if mask.sum() == 0:
        return mask
    
    labeled, num_features = ndimage.label(mask)
    if num_features <= 1:
        return mask
    
    # Get sizes of all regions
    region_sizes = ndimage.sum(mask, labeled, range(1, num_features + 1))
    total_size = mask.sum()
    
    # Keep regions >= min_ratio of total
    min_size = max(POSTPROCESS_CONFIG['min_component_pixels'], int(total_size * min_ratio))
    keep_labels = [i + 1 for i, size in enumerate(region_sizes) if size >= min_size]
    
    if not keep_labels:
        # Keep largest region at least
        largest_label = int(np.argmax(region_sizes)) + 1
        keep_labels = [largest_label]
    
    cleaned_mask = np.isin(labeled, keep_labels)
    return cleaned_mask

def morphological_cleanup(mask, kernel_size=3):
    """Apply morphological operations to smooth mask edges."""
    if mask.sum() == 0:
        return mask
    
    struct = np.ones((kernel_size, kernel_size))
    # Erosion followed by dilation (opening) removes small protrusions
    eroded = binary_erosion(mask, structure=struct)
    cleaned = binary_dilation(eroded, structure=struct)
    return cleaned.astype(bool)

def is_likely_prop_or_effect(image_crop, mask_crop):
    """Detect if a region is likely a prop or visual effect (not real clothing)."""
    if mask_crop.sum() == 0:
        return False
    
    # Extract pixels in the masked region
    pixels = image_crop[mask_crop]
    if len(pixels) == 0:
        return False
    
    # Convert to HSV and check saturation
    hsv_pixels = []
    for pixel in pixels:
        r, g, b = pixel[0]/255.0, pixel[1]/255.0, pixel[2]/255.0
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        hsv_pixels.append((h, s, v))
    
    hsv_pixels = np.array(hsv_pixels)
    
    # High saturation regions (magical effects, props) often have unusual colors
    high_sat_ratio = np.mean(hsv_pixels[:, 1] > POSTPROCESS_CONFIG['prop_saturation_threshold'])
    
    # Also check for moderate saturation (>0.3) which may indicate effects
    med_sat_ratio = np.mean(hsv_pixels[:, 1] > 0.3)
    
    # Prop if >50% high-sat OR >80% medium-sat (more lenient)
    return (high_sat_ratio > 0.5) or (med_sat_ratio > 0.8)

def compute_body_hull(mask_full, clothing_classes):
    """Compute convex hull / bounding box of main body from all clothing."""
    body_mask = np.zeros_like(mask_full, dtype=bool)
    for class_id in clothing_classes:
        if class_id not in IGNORED_CLASSES and is_clothing_class(class_id):
            body_mask |= (mask_full == class_id)
    
    ys, xs = np.where(body_mask)
    if len(xs) == 0:
        return None
    
    h, w = mask_full.shape
    x0, y0, x1, y1 = xs.min() / w, ys.min() / h, (xs.max() + 1) / w, (ys.max() + 1) / h
    
    # Expand slightly
    expand = POSTPROCESS_CONFIG['body_bbox_expand']
    x0 = max(0, x0 - expand)
    y0 = max(0, y0 - expand)
    x1 = min(1, x1 + expand)
    y1 = min(1, y1 + expand)
    
    return (x0, y0, x1, y1)

def split_dress_at_waist(mask, dress_class_id, image_shape):
    """Split dress class into top and bottom at waist line."""
    dress_mask = (mask == dress_class_id)
    if dress_mask.sum() == 0:
        return np.zeros_like(mask, dtype=bool), np.zeros_like(mask, dtype=bool)
    
    h, w = mask.shape
    
    # Find vertical extent of dress
    ys, xs = np.where(dress_mask)
    y_min, y_max = ys.min(), ys.max()
    
    # Waist line at configured ratio
    waist_y = int(y_min + (y_max - y_min) * DRESS_WAIST_RATIO)
    
    # Split
    dress_top = dress_mask.copy()
    dress_top[waist_y:, :] = False
    
    dress_bottom = dress_mask.copy()
    dress_bottom[:waist_y, :] = False
    
    return dress_top, dress_bottom

class ClothingParser:
    """SegFormer-based clothing parsing with post-processing."""
    
    def __init__(self):
        self.processor = None
        self.model = None
        self.error = None
        
        try:
            verified_model('mattmdjaga/segformer_b2_clothes')
            
            self.processor = SegformerImageProcessor.from_pretrained(
                str(MODEL_DIR),
                local_files_only=True
            )
            self.model = SegformerForSemanticSegmentation.from_pretrained(
                str(MODEL_DIR),
                local_files_only=True
            ).eval()
            
            # Verify checksums if we have them
            config_path = MODEL_DIR / 'config.json'
            model_path = MODEL_DIR / 'pytorch_model.bin'
            
            if config_path.exists() and EXPECTED_CHECKSUM.get('config.json'):
                actual = compute_checksum(config_path)
                if actual != EXPECTED_CHECKSUM['config.json']:
                    self.error = f"config.json checksum mismatch: {actual}"
            
            if model_path.exists() and EXPECTED_CHECKSUM.get('pytorch_model.bin'):
                actual = compute_checksum(model_path)
                if actual != EXPECTED_CHECKSUM['pytorch_model.bin']:
                    self.error = f"pytorch_model.bin checksum mismatch: {actual}"
                    
        except Exception as e:
            self.error = f"{type(e).__name__}: {e}"
    
    def parse(self, image, postprocess=True):
        """
        Parse clothing from image.
        
        Args:
            image: PIL Image (RGB)
            postprocess: Apply post-processing (cleanup, prop detection)
        
        Returns:
            dict with keys:
                - 'mask_raw': H x W np.array before post-processing
                - 'mask': H x W np.array after post-processing
                - 'zones': dict of slot -> bbox [x0,y0,x1,y1] normalized
                - 'class_pixels': dict of class_id -> pixel count
                - 'class_pixels_pct': dict of class_id -> % of foreground
                - 'warnings': list of warning strings
        """
        if self.error or not self.model:
            return None
        
        try:
            # Preprocess
            inputs = self.processor(images=image, return_tensors="pt")
            
            # Infer
            with torch.inference_mode():
                outputs = self.model(**inputs)
                logits = outputs.logits
            
            # Upsample to original size
            upsampled = torch.nn.functional.interpolate(
                logits,
                size=image.size[::-1],  # (height, width)
                mode='bilinear',
                align_corners=False
            )
            
            # Get predicted class per pixel
            mask_raw = upsampled.argmax(dim=1)[0].cpu().numpy()
            mask = mask_raw.copy()
            
            warnings = []
            
            # Count pixels per class (before post-processing)
            unique, counts = np.unique(mask_raw, return_counts=True)
            class_pixels_raw = dict(zip([int(u) for u in unique], [int(c) for c in counts]))
            
            # Foreground = all non-background pixels
            foreground_count = sum(c for cls, c in class_pixels_raw.items() if cls != 0)
            class_pixels_pct = {
                cls: (count / foreground_count * 100) if foreground_count > 0 else 0
                for cls, count in class_pixels_raw.items() if cls != 0
            }
            
            # Post-processing
            if postprocess:
                h, w = mask.shape
                image_np = np.array(image)
                
                # Handle dress split FIRST (before other processing)
                if DRESS_CLASS in class_pixels_raw:
                    dress_top, dress_bottom = split_dress_at_waist(mask, DRESS_CLASS, image.size)
                    # Remove dress class from mask
                    mask[mask == DRESS_CLASS] = 0
                    # Assign split regions to top/bottom classes
                    # Use class 4 (upper-clothes) for top, class 5 (skirt) for bottom
                    if dress_top.sum() > 0:
                        mask[dress_top] = 4  # Upper-clothes
                    if dress_bottom.sum() > 0:
                        mask[dress_bottom] = 5  # Skirt
                
                # For each component, clean up its mask
                for component, class_ids in CLASS_TO_COMPONENT.items():
                    if not class_ids:
                        continue
                    
                    # Get component mask
                    comp_mask = np.zeros((h, w), dtype=bool)
                    for class_id in class_ids:
                        comp_mask |= (mask == class_id)
                    
                    if comp_mask.sum() == 0:
                        continue
                    
                    # Remove small islands
                    comp_mask = remove_small_islands(comp_mask, POSTPROCESS_CONFIG['small_island_threshold'])
                    
                    # Morphological cleanup
                    comp_mask = morphological_cleanup(comp_mask, POSTPROCESS_CONFIG['morphology_kernel_size'])
                    
                    # Write cleaned mask back
                    for class_id in class_ids:
                        mask[mask == class_id] = 0  # Clear old
                    mask[comp_mask] = class_ids[0]  # Write cleaned with first class ID
                
                # Remove ignored classes (body parts, background) from final mask
                mask[np.isin(mask, IGNORED_CLASSES)] = 0
                
                # Check for props/effects in accessories (general warning - detection unreliable for anime art)
                if 'accessory' in CLASS_TO_COMPONENT:
                    accessory_detected = False
                    for class_id in CLASS_TO_COMPONENT['accessory']:
                        acc_mask = (mask == class_id)
                        if acc_mask.sum() > 0:
                            accessory_detected = True
                            # Saturation-based detection doesn't work well for anime art
                            # Add general warning instead
                            break
                    if accessory_detected:
                        warnings.append("Accessory components may include props or effects. Please review.")
            
            # Extract zones per component
            zones = {}
            h, w = mask.shape
            
            # Handle dress specially
            dress_zones = {}
            if DRESS_CLASS in class_pixels_raw:
                dress_top, dress_bottom = split_dress_at_waist(mask_raw, DRESS_CLASS, image.size)
                
                if dress_top.sum() > 0:
                    ys, xs = np.where(dress_top)
                    dress_zones['top'] = [
                        float(xs.min() / w), float(ys.min() / h),
                        float((xs.max() + 1) / w), float((ys.max() + 1) / h)
                    ]
                
                if dress_bottom.sum() > 0:
                    ys, xs = np.where(dress_bottom)
                    dress_zones['bottom'] = [
                        float(xs.min() / w), float(ys.min() / h),
                        float((xs.max() + 1) / w), float((ys.max() + 1) / h)
                    ]
            
            # Regular components
            for component, class_ids in CLASS_TO_COMPONENT.items():
                if not class_ids:
                    continue
                
                # Skip if dress already provided this zone
                if component in dress_zones:
                    zones[component] = dress_zones[component]
                    continue
                
                # Combine all relevant classes for this slot
                comp_mask = np.zeros_like(mask, dtype=bool)
                for class_id in class_ids:
                    comp_mask |= (mask == class_id)
                
                # Find bounding box
                ys, xs = np.where(comp_mask)
                if len(xs) > 0:
                    zones[component] = [
                        float(xs.min() / w),
                        float(ys.min() / h),
                        float((xs.max() + 1) / w),
                        float((ys.max() + 1) / h)
                    ]
            
            # Count pixels after post-processing
            unique, counts = np.unique(mask, return_counts=True)
            class_pixels = dict(zip([int(u) for u in unique], [int(c) for c in counts]))
            
            return {
                'mask_raw': mask_raw,
                'mask': mask,
                'zones': zones,
                'class_pixels_raw': class_pixels_raw,
                'class_pixels': class_pixels,
                'class_pixels_pct': class_pixels_pct,
                'warnings': warnings
            }
            
        except Exception as e:
            print(f"SegFormer parse failed: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    def is_loaded(self):
        """Check if model is loaded successfully."""
        return self.model is not None and self.error is None
    
    def get_error(self):
        """Get error message if model failed to load."""
        return self.error

if __name__ == '__main__':
    print("Verifying SegFormer model...")
    if verify_model():
        print("✓ Model downloaded")
        for name, checksum in EXPECTED_CHECKSUM.items():
            if checksum:
                print(f"  {name}: {checksum}")
    else:
        print("✗ Model download failed")
