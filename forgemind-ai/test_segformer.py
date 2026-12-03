"""Test SegFormer clothing parsing on dev images."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline

# Test images
DATASET = ROOT.parent / 'forgemind-ai/chracters_datasets/character_images'
TEST_IMAGES = [
    DATASET / 'luck voltia - black clover/luck-voltia_reference_1.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_2.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_3.jpg',
]

# Find 2 more dev images from other characters
other_chars = []
for char_dir in DATASET.iterdir():
    if char_dir.is_dir() and char_dir.name != 'luck voltia - black clover':
        for img_path in char_dir.glob('*reference*.jpg'):
            other_chars.append(img_path)
            if len(other_chars) >= 2:
                break
    if len(other_chars) >= 2:
        break

TEST_IMAGES.extend(other_chars[:2])

# Color map for segmentation classes (ATR dataset)
CLASS_COLORS = {
    0: (0, 0, 0),       # Background
    1: (128, 0, 0),     # Hat
    2: (255, 0, 0),     # Hair
    4: (0, 128, 0),     # Upper-clothes
    5: (0, 255, 0),     # Skirt
    6: (0, 255, 255),   # Pants
    7: (128, 128, 0),   # Dress
    8: (128, 0, 128),   # Belt
    9: (255, 0, 255),   # Left-shoe
    10: (192, 192, 0),  # Right-shoe
    11: (255, 255, 0),  # Face
    16: (0, 0, 128),    # Bag
    17: (0, 128, 128),  # Scarf
    18: (128, 128, 128) # Gloves
}

def visualize_mask(image, mask, alpha=0.5):
    """Create RGB overlay of segmentation mask."""
    overlay = Image.new('RGB', image.size, (0, 0, 0))
    pixels = overlay.load()
    
    h, w = mask.shape
    for y in range(h):
        for x in range(w):
            class_id = int(mask[y, x])
            if class_id in CLASS_COLORS:
                # Scale coordinates to original image size
                img_x = int(x * image.width / w)
                img_y = int(y * image.height / h)
                if 0 <= img_x < image.width and 0 <= img_y < image.height:
                    pixels[img_x, img_y] = CLASS_COLORS[class_id]
    
    # Blend with original
    return Image.blend(image, overlay, alpha)

def test_extraction():
    """Run extraction on test images and save results."""
    print("Initializing pipeline with SegFormer...")
    pipeline = ReferencePipeline(load_models=True)
    
    health = pipeline.health()
    print(f"Segmentation loaded: {health['segmentation_loaded']}")
    print(f"Pose loaded: {health['pose_loaded']}")
    print(f"Style loaded: {health['style_loaded']}")
    if health['warnings']:
        print(f"Warnings: {health['warnings']}")
    
    results = []
    output_dir = ROOT / 'test_outputs'
    output_dir.mkdir(exist_ok=True)
    
    for img_path in TEST_IMAGES:
        if not img_path.exists():
            print(f"SKIP: {img_path.name} (not found)")
            continue
        
        print(f"\nTesting: {img_path.name}")
        
        try:
            image = Image.open(img_path).convert('RGB')
            result = pipeline.extract(image, baseline=False)
            
            # Save extraction result
            image_result = {
                'file': img_path.name,
                'method': result['method'],
                'mode': result['mode'],
                'warnings': result['warnings'],
                'components': result['components']
            }
            results.append(image_result)
            
            print(f"  Method: {result['method']}")
            print(f"  Warnings: {len(result['warnings'])}")
            
            # Save mask overlay if SegFormer worked
            if pipeline.segformer:
                seg_result = pipeline.segformer.parse(image.copy())
                if seg_result and 'mask' in seg_result:
                    mask = seg_result['mask']
                    overlay = visualize_mask(image, mask, alpha=0.4)
                    overlay_path = output_dir / f"{img_path.stem}_segmentation.png"
                    overlay.save(overlay_path)
                    print(f"  Saved overlay: {overlay_path.name}")
                    
                    # Draw zone boxes
                    zones_img = image.copy()
                    draw = ImageDraw.Draw(zones_img)
                    for comp in result['components']:
                        zone = comp['zone']
                        x0, y0, x1, y1 = [int(v * image.width) if i % 2 == 0 else int(v * image.height) 
                                          for i, v in enumerate(zone)]
                        draw.rectangle([x0, y0, x1, y1], outline='red', width=3)
                        draw.text((x0 + 5, y0 + 5), comp['type'], fill='red')
                    zones_path = output_dir / f"{img_path.stem}_zones.png"
                    zones_img.save(zones_path)
                    print(f"  Saved zones: {zones_path.name}")
            
            # Print per-zone summary
            for comp in result['components']:
                print(f"  {comp['type']}: band={comp['band']}, style={comp['style']}, colors={len(comp['colors'])}")
                
        except Exception as e:
            print(f"  FAILED: {type(e).__name__}: {e}")
            results.append({
                'file': img_path.name,
                'error': f"{type(e).__name__}: {e}"
            })
    
    # Save results
    results_path = ROOT / 'docs/segformer_test_results.json'
    results_path.parent.mkdir(exist_ok=True)
    with open(results_path, 'w') as f:
        json.dump({
            'date': '2026-11-01',
            'model': 'mattmdjaga/segformer_b2_clothes',
            'images_tested': len(TEST_IMAGES),
            'health': health,
            'results': results
        }, f, indent=2)
    
    print(f"\n✓ Results saved to: {results_path}")
    print(f"✓ Overlays saved to: {output_dir}/")
    
    # Summary
    successful = sum(1 for r in results if 'error' not in r)
    segmentation = sum(1 for r in results if r.get('method') == 'segmentation')
    fallback = sum(1 for r in results if r.get('method') == 'fallback')
    
    print(f"\nSummary:")
    print(f"  Tested: {len(TEST_IMAGES)} images")
    print(f"  Successful: {successful} / {len(TEST_IMAGES)}")
    print(f"  Method segmentation: {segmentation}")
    print(f"  Method fallback: {fallback}")
    
    if segmentation == 0 and fallback > 0:
        print("\n⚠ SegFormer did not work on any images (all used fallback)")
        print("  This may indicate:")
        print("  - Model not downloaded/cached yet")
        print("  - Segmentation failed on anime art (expected)")
        print("  - Error in segmentation.py")
    
    return results

if __name__ == '__main__':
    test_extraction()
