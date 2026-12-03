"""Local, memory-only reference analysis. No image logging or persistence."""
import io
import base64
import json
import os
from pathlib import Path
import time
import numpy as np
from PIL import Image, ImageOps
from reference_models import CACHE, verified_model

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get('FORGEMIND_VOCAB_DIR', ROOT.parent / 'forgemind-mobile/src/data'))
KEYWORDS = json.loads((DATA / 'outfitKeywords.json').read_text())['keywords']
PALETTE = json.loads((DATA / 'outfitPalette.json').read_text())['colors']
ZONES = {'wig': (.2, 0, .8, .2), 'top': (.18, .2, .82, .53),
         'gloves': (0, .42, 1, .64), 'bottom': (.2, .5, .8, .85),
         'shoes': (.15, .85, .85, 1), 'accessory': (.25, .06, .75, .22)}

class ExtractionError(Exception):
    def __init__(self, code, message, status=400):
        self.code, self.message, self.status = code, message, status

def decode_image(raw):
    if len(raw) > 1024 * 1024:
        raise ExtractionError('image_too_large', 'Choose an image up to 1 MB.', 413)
    try:
        with Image.open(io.BytesIO(raw)) as source:
            if source.format not in ('JPEG', 'PNG', 'WEBP'):
                raise ExtractionError('unsupported_image', 'Choose a JPEG, PNG or WebP image.')
            if source.width * source.height > 20_000_000:
                raise ExtractionError('image_dimensions', 'Image exceeds 20 million pixels.')
            source.verify()
        with Image.open(io.BytesIO(raw)) as source:
            return ImageOps.exif_transpose(source).convert('RGB')
    except ExtractionError:
        raise
    except Exception:
        raise ExtractionError('unreadable_image', 'The file is not a readable JPEG, PNG or WebP image.') from None

def lab(rgb):
    rgb = np.asarray(rgb, dtype=float) / 255
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    xyz = linear @ np.array([[.4124564, .3575761, .1804375], [.2126729, .7151522, .0721750], [.0193339, .1191920, .9503041]]).T
    xyz /= [.95047, 1, 1.08883]
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116*f[..., 1]-16, 500*(f[..., 0]-f[..., 1]), 200*(f[..., 1]-f[..., 2])], axis=-1)

PALETTE_LAB = lab([[int(c['hex'][i:i+2], 16) for i in (1, 3, 5)] for c in PALETTE])

def colors(crop, mask=None, baseline=False):
    pixels = np.asarray(crop).reshape(-1, 3)
    if mask is not None:
        pixels = pixels[mask.reshape(-1) > .5]
        # Semantic slot masks already exclude exposed skin of every tone.
        # Do not erase valid brown/red clothing with an RGB skin heuristic.
    if not len(pixels):
        return []
    values = lab(pixels)
    if baseline:
        groups = [np.arange(len(pixels))]
    else:
        bins = np.floor(values / [8, 12, 12]).astype(int)
        _, inverse, counts = np.unique(bins, axis=0, return_inverse=True, return_counts=True)
        groups = [np.flatnonzero(inverse == i) for i in np.argsort(-counts, kind='stable') if counts[i] >= max(1, len(pixels)*.02)][:3]
    result = []
    for group in groups:
        rgb = np.round(np.median(pixels[group], axis=0)).astype(int) if not baseline else np.round(pixels[group].mean(axis=0)).astype(int)
        target = lab(rgb)
        idx = int(np.argmin(np.linalg.norm(PALETTE_LAB - target, axis=1)))
        result.append({'hex': '#'+''.join(f'{v:02X}' for v in rgb), 'share': round(len(group)/len(pixels), 5), 'palette_id': PALETTE[idx]['id']})
    return result

def foreground_box(image):
    """Heuristic extent, never described as a detected person."""
    a = np.asarray(image)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    background = np.median(edge, axis=0)
    ys, xs = np.where(np.linalg.norm(a.astype(float)-background, axis=2) > 35)
    if len(xs) < a.shape[0]*a.shape[1]*.03:
        return (0., 0., 1., 1.)
    return (float(xs.min()/image.width), float(ys.min()/image.height), float((xs.max()+1)/image.width), float((ys.max()+1)/image.height))

def hair_mask_data(semantic_mask, primary_mask=None):
    """Describe class-2 pixels. The 64x64 bit mask covers the full input image, row-major."""
    if semantic_mask is None:
        return None
    classes = np.asarray(semantic_mask)
    if classes.ndim != 2 or not classes.size:
        return None
    hair = classes == 2
    if primary_mask is not None and np.shape(primary_mask) == classes.shape:
        hair &= np.asarray(primary_mask) > .5
    ys, xs = np.where(hair)
    if not len(xs):
        return None
    h, w = classes.shape
    bbox = [float(xs.min()/w), float(ys.min()/h), float((xs.max()+1)/w), float((ys.max()+1)/h)]
    # Body is the segmentation foreground, not the fallback foreground-box heuristic.
    by, _ = np.where(classes != 0)
    body_height = int(by.max()-by.min()+1) if len(by) else 0
    head_y, _ = np.where(np.isin(classes, [2, 11]))
    head_height = int(head_y.max()-head_y.min()+1) if len(head_y) else 0
    scaled = Image.fromarray(hair.astype(np.uint8)*255).resize((64, 64), Image.Resampling.NEAREST)
    bits = np.packbits(np.asarray(scaled).reshape(-1) > 0, bitorder='big').tobytes()
    hair_height = int(ys.max()-ys.min()+1)
    return {'encoding': 'base64-bitset-msb', 'width': 64, 'height': 64,
            'data': base64.b64encode(bits).decode('ascii'), 'bbox': bbox,
            'coverage': float(hair.mean()),
            'height_ratio_body': hair_height / body_height if body_height else None,
            'height_ratio_head': hair_height / head_height if head_height else None}

class ReferencePipeline:
    def __init__(self, load_models=True):
        self.pose = self.clip = self.processor = self.segformer = None
        self.model_errors = []
        if load_models:
            try:
                from segmentation import ClothingParser
                self.segformer = ClothingParser()
                if not self.segformer.is_loaded():
                    self.model_errors.append(f'segmentation unavailable: {self.segformer.get_error()}')
                    self.segformer = None
            except Exception as error:
                self.model_errors.append(f'segmentation unavailable: {type(error).__name__}: {error}')
            try:
                import mediapipe as mp
                self.mp = mp
                verified_model('MediaPipe pose_landmarker_lite')
                model = CACHE / 'pose_landmarker_lite.task'
                self.pose = mp.tasks.vision.PoseLandmarker.create_from_options(mp.tasks.vision.PoseLandmarkerOptions(
                    base_options=mp.tasks.BaseOptions(model_asset_path=str(model)), num_poses=2,
                    output_segmentation_masks=True, min_pose_detection_confidence=.6))
            except Exception as error:
                self.model_errors.append(f'pose unavailable: {type(error).__name__}: {error}')
            try:
                from transformers import CLIPModel, CLIPProcessor
                verified_model('openai/clip-vit-base-patch32')
                model = str(CACHE / 'clip')
                self.processor = CLIPProcessor.from_pretrained(model, local_files_only=True)
                self.clip = CLIPModel.from_pretrained(model, local_files_only=True).eval()
            except Exception as error:
                self.model_errors.append(f'style unavailable: {type(error).__name__}: {error}')

    def health(self):
        return {'segmentation_loaded': self.segformer is not None, 'pose_loaded': self.pose is not None, 'style_loaded': self.clip is not None,
                'model_status': {name: {'loaded': loaded, 'reason': next((e for e in self.model_errors if e.startswith(name + ' unavailable:')), None)} for name, loaded in [('segmentation', self.segformer is not None), ('pose', self.pose is not None), ('style', self.clip is not None)]},
                'models': {'segmentation': 'mattmdjaga/segformer_b2_clothes', 'pose': 'MediaPipe pose_landmarker_lite float16', 'style': 'openai/clip-vit-base-patch32'}, 'warnings': self.model_errors}

    def extract_inventory_hair(self, image):
        image = image.copy()
        image.thumbnail((768, 1024))
        if self.segformer is None:
            return {'schema_version': 1, 'method': 'unavailable', 'hair_mask': None,
                    'warnings': ['Hair segmentation unavailable.']}
        try:
            result = self.segformer.parse(image)
            mask = hair_mask_data(result.get('mask')) if result else None
            return {'schema_version': 1, 'method': 'segmentation', 'hair_mask': mask,
                    'warnings': [] if mask else ['No hair mask detected; review manually.']}
        except Exception:
            return {'schema_version': 1, 'method': 'unavailable', 'hair_mask': None,
                    'warnings': ['Hair segmentation failed; review manually.']}

    def extract(self, image, baseline=False, timeout=45):
        deadline = time.monotonic() + timeout
        def check():
            if time.monotonic() > deadline:
                raise ExtractionError('analysis_timeout', 'Analysis timed out. Retry or enter components manually.', 504)
        image_size = {'width': image.width, 'height': image.height}
        image = image.copy()
        image.thumbnail((768, 1024))
        method, mask, landmarks, segformer_zones = 'fallback', None, None, None
        semantic_mask = None
        raw_semantic_mask = None
        primary_mask = None
        multiple_people = False
        self.last_color_masks = {}
        box = foreground_box(image)
        warnings = ['Fixed proportion zones; person detection was not established. Please check.']
        
        # Try SegFormer first (best for clothing parsing)
        if self.segformer and not baseline:
            check()
            try:
                result = self.segformer.parse(image)
                if result and result.get('zones'):
                    method = 'segmentation'
                    segformer_zones = result['zones']
                    # Use segformer warnings if available
                    warnings = result.get('warnings', [])
                    # Use combined mask for color extraction
                    if 'mask' in result:
                        seg_mask = result['mask']
                        semantic_mask = seg_mask
                        raw_semantic_mask = result.get('mask_raw', seg_mask)
                        # Create binary mask: 1 for clothing classes, 0 for background/body parts
                        # Model has classes 0-17 (no class 18)
                        mask = np.isin(seg_mask, [1,2,4,5,6,7,8,9,10,16,17]).astype(float)
                        # Compute bounding box from all clothing
                        ys, xs = np.where(mask > 0.5)
                        if len(xs): 
                            box = (float(xs.min()/image.width), float(ys.min()/image.height), 
                                   float((xs.max()+1)/image.width), float((ys.max()+1)/image.height))
            except Exception as e:
                warnings.append(f'Segmentation parsing failed: {type(e).__name__}. Using fallback.')
        
        # Fallback to MediaPipe pose if SegFormer unavailable or failed
        if self.pose and not baseline and method == 'segmentation':
            check()
            try:
                people = self.pose.detect(self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=np.asarray(image)))
                count = len(people.pose_landmarks)
                if count > 1:
                    from color_quality import primary_person
                    multiple_people = True
                    # Pose is configured for at most two, so do not imply an
                    # exhaustive person count on crowded photos.
                    warnings.append(f'{count} people detected (detector limit 2); using the largest centered person; crop if wrong')
                    if people.segmentation_masks:
                        primary_mask = primary_person([m.numpy_view() for m in people.segmentation_masks])
                    if primary_mask is None:
                        warnings.append('Primary person could not be isolated reliably; crop the image.')
            except Exception as error:
                warnings.append(f'Person count unavailable: {type(error).__name__}; multiple people may be mixed.')
        if self.pose and not baseline and method == 'fallback':
            check()
            try:
                result = self.pose.detect(self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=np.asarray(image)))
            except Exception:
                result = None
                warnings.append('Pose analysis failed; fixed zones used. Please check.')
            if result is not None and len(result.pose_landmarks) == 1:
                points = result.pose_landmarks[0]
                if all(points[i].visibility > .6 and 0 <= points[i].x <= 1 and 0 <= points[i].y <= 1 for i in (0, 11, 12, 15, 16, 23, 24, 27, 28)):
                    method, landmarks, warnings = 'pose', points, []
                    if result.segmentation_masks:
                        mask = result.segmentation_masks[0].numpy_view()
                        # Some MediaPipe builds expose a single channel as H x W x 1.
                        if mask.ndim == 3 and mask.shape[-1] == 1:
                            mask = mask[:, :, 0]
                        ys, xs = np.where(mask > .5)
                        if len(xs): box = (float(xs.min()/image.width), float(ys.min()/image.height), float((xs.max()+1)/image.width), float((ys.max()+1)/image.height))
        components = []
        for slot, zone in ZONES.items():
            check()
            # Use SegFormer zones if available, otherwise use proportional zones
            if segformer_zones and slot in segformer_zones:
                z = segformer_zones[slot]
            else:
                x0, y0, x1, y1 = box
                z = [x0+zone[0]*(x1-x0), y0+zone[1]*(y1-y0), x0+zone[2]*(x1-x0), y0+zone[3]*(y1-y0)]
                if landmarks and slot == 'gloves':
                    hands = [landmarks[i] for i in (15, 16, 19, 20)]
                    z = [min(p.x for p in hands)-.05, min(p.y for p in hands)-.05, max(p.x for p in hands)+.05, max(p.y for p in hands)+.05]
                z = [float(max(0, min(1, v))) for v in z]
            px = (int(z[0]*image.width), int(z[1]*image.height), max(int(z[0]*image.width)+1, int(z[2]*image.width)), max(int(z[1]*image.height)+1, int(z[3]*image.height)))
            crop = image.crop(px)
            local_warnings = list(warnings)
            if slot == 'gloves': local_warnings.append('Hand regions can include skin or nearby clothing. Please check.')
            candidates = []
            labels = KEYWORDS.get(slot, [])
            if self.clip and labels and not baseline:
                import torch
                with torch.inference_mode():
                    inputs = self.processor(text=[f'a photo of {label.replace("-", " ")} {slot}' for label in labels], images=crop, return_tensors='pt', padding=True)
                    scores = self.clip(**inputs).logits_per_image[0].tolist()
                candidates = sorted([{'label': label, 'score': round(float(score), 5)} for label, score in zip(labels, scores)], key=lambda c: -c['score'])[:3]
            else:
                local_warnings.append('No style vocabulary for accessory.' if not labels else 'Style model unavailable.' if not baseline else 'Evaluation baseline has no style model.')
            gap = candidates[0]['score']-candidates[1]['score'] if len(candidates)>1 else 0
            band = 'high' if gap >= 4 else 'medium' if gap >= 2 else 'low'
            if method == 'fallback' or not candidates: band = 'low'
            crop_mask = mask[px[1]:px[3], px[0]:px[2]] if mask is not None else None
            if semantic_mask is not None:
                from segmentation_config import CLASS_TO_COMPONENT
                # Preserve class identity instead of sampling every garment in the rectangle.
                crop_mask = np.isin(semantic_mask[px[1]:px[3], px[0]:px[2]], CLASS_TO_COMPONENT[slot])
                if slot == 'gloves':
                    local_warnings.append('Segmentation has no glove class; glove presence/color is not established. Please review manually.')
                if int(crop_mask.sum()) < 100:
                    band = 'low'
                    local_warnings.append('Slot mask is missing or small; color/presence is uncertain.')
            elif not baseline:
                band = 'low'
                local_warnings.append('No garment-class mask: background/skin may affect colors. Please review.')
            if semantic_mask is not None:
                from color_quality import select_pixels, slot_colors
                selected, quality_warnings, unsafe = select_pixels(image, semantic_mask, raw_semantic_mask, slot, primary_mask)
                # Keep sampling within the same recorded component zone.
                zone_mask = np.zeros_like(selected)
                zone_mask[px[1]:px[3], px[0]:px[2]] = True
                selected &= zone_mask
                self.last_color_masks[slot] = selected
                local_warnings.extend(quality_warnings)
                if unsafe or multiple_people:
                    band = 'low'
                found_colors = slot_colors(image, selected, slot)
            else:
                found_colors = colors(crop, crop_mask, baseline)
            if not found_colors: local_warnings.append('No unmasked color pixels. Please check.')
            if not found_colors:
                candidates = []
                band = 'low'
            component = {'type': slot, 'zone': z, 'colors': found_colors, 'style': candidates[0]['label'] if candidates else None, 'candidates': candidates, 'band': band, 'warnings': local_warnings}
            if slot == 'wig':
                component['hair_mask'] = hair_mask_data(semantic_mask, primary_mask)
            components.append(component)
        check()
        return {'schema_version': 1, 'image': image_size, 'method': method, 'mode': 'baseline' if baseline else 'full', 'components': components, 'warnings': warnings}
