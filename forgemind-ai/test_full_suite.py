"""Test full image suite: all 6 Luck anime + 4 real cosplay photos."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline
from segmentation_config import get_class_name

# All test images
ANIME_IMAGES = [
    ROOT.parent / f'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_{i}.jpg'
    for i in range(1, 7)
]

COSPLAY_IMAGES = [
    ROOT.parent / 'forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/variant-1-standard-uniform/cosplay-1.jpg',
    ROOT.parent / 'forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/variant-1-standard-uniform/cosplay-2.jpg',
    ROOT.parent / 'forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/variant-2-battle-ready/cosplay-1.jpg',
    ROOT.parent / 'forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/variant-3-casual-look/cosplay-1.jpg',
]

# Visualization color map (same as detailed test)
CLASS_COLORS = {
    0: (0, 0, 0), 1: (128, 0, 0), 2: (255, 0, 0), 4: (0, 128, 0),
    5: (0, 255, 0), 6: (0, 255, 255), 7: (128, 128, 0), 8: (128, 0, 128),
    9: (255, 0, 255), 10: (192, 192, 0), 11: (255, 255, 0),
    16: (0, 0, 128), 17: (0, 128, 128)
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
                img_x = int(x * image.width / w)
                img_y = int(y * image.height / h)
                if 0 <= img_x < image.width and 0 <= img_y < image.height:
                    pixels[img_x, img_y] = CLASS_COLORS[class_id]
    
    return Image.blend(image, overlay, alpha)

def test_full_suite():
    print("Testing full image suite...\n")
    
    pipeline = ReferencePipeline(load_models=True)
    
    output_dir = ROOT / 'docs/evidence/brief-to-wear/final'
    output_dir.mkdir(parents=True, exist_ok=True)
    
    all_images = [
        ('anime', img) for img in ANIME_IMAGES
    ] + [
        ('cosplay', img) for img in COSPLAY_IMAGES
    ]
    
    results = []
    
    for img_type, img_path in all_images:
        if not img_path.exists():
            print(f"SKIP: {img_path.name} (not found)")
            continue
        
        print(f"\n{'='*60}")
        print(f"Testing: {img_type}/{img_path.name}")
        print('='*60)
        
        try:
            image = Image.open(img_path).convert('RGB')
            
            # Get segmentation result
            if pipeline.segformer:
                seg_result = pipeline.segformer.parse(image.copy(), postprocess=True)
            else:
                seg_result = None
            
            # Get extraction result
            extract_result = pipeline.extract(image, baseline=False)
            
            # Save overlay
            if seg_result and 'mask' in seg_result:
                overlay = visualize_mask(image, seg_result['mask'], alpha=0.4)
                overlay_path = output_dir / f"{img_type}_{img_path.stem}_overlay.png"
                overlay.save(overlay_path)
                print(f"  Saved: {overlay_path.name}")
            
            # Save zones
            zones_img = image.copy()
            draw = ImageDraw.Draw(zones_img)
            for comp in extract_result['components']:
                zone = comp['zone']
                x0, y0, x1, y1 = [
                    int(v * image.width) if i % 2 == 0 else int(v * image.height)
                    for i, v in enumerate(zone)
                ]
                draw.rectangle([x0, y0, x1, y1], outline='red', width=3)
                draw.text((x0 + 5, y0 + 5), comp['type'], fill='red')
            zones_path = output_dir / f"{img_type}_{img_path.stem}_zones.png"
            zones_img.save(zones_path)
            print(f"  Saved: {zones_path.name}")
            
            # Class pixel counts
            if seg_result:
                print(f"\n  PIXEL COUNTS (after post-processing):")
                for class_id in sorted(seg_result['class_pixels'].keys()):
                    if class_id == 0:
                        continue
                    count = seg_result['class_pixels'][class_id]
                    pct = seg_result['class_pixels_pct'].get(class_id, 0)
                    print(f"    {class_id:2d} {get_class_name(class_id):15s}: {count:6d} px ({pct:5.2f}%)")
            
            # Components
            print(f"\n  COMPONENTS:")
            for comp in extract_result['components']:
                print(f"    {comp['type']:12s}: style={comp['style']}, band={comp['band']}, colors={len(comp['colors'])}")
            
            # Warnings
            if extract_result['warnings']:
                print(f"\n  WARNINGS: {extract_result['warnings']}")
            
            # Save JSON
            results.append({
                'type': img_type,
                'file': img_path.name,
                'method': extract_result['method'],
                'warnings': extract_result['warnings'],
                'components': extract_result['components'],
                'class_pixels': seg_result['class_pixels'] if seg_result else None
            })
            
        except Exception as e:
            print(f"  FAILED: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
    
    # Save all results
    results_path = output_dir / 'full_suite_results.json'
    with open(results_path, 'w') as f:
        json.dump({
            'date': '2026-11-01',
            'images_tested': len(results),
            'anime': len([r for r in results if r['type'] == 'anime']),
            'cosplay': len([r for r in results if r['type'] == 'cosplay']),
            'results': results
        }, f, indent=2)
    
    print(f"\n{'='*60}")
    print(f"SUMMARY")
    print('='*60)
    print(f"  Total tested: {len(results)}")
    print(f"  Anime: {len([r for r in results if r['type'] == 'anime'])}")
    print(f"  Cosplay (real): {len([r for r in results if r['type'] == 'cosplay'])}")
    print(f"  Results: {results_path}")
    print(f"  Overlays/zones: {output_dir}/")

if __name__ == '__main__':
    test_full_suite()
