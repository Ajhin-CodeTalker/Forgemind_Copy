"""Detailed SegFormer test with pixel counts, post-processing, visual verdicts."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline
from segmentation_config import ATR_CLASSES, get_class_name

# Test images - all 6 Luck images
DATASET = ROOT.parent / 'forgemind-ai/chracters_datasets/character_images'
TEST_IMAGES = [
    DATASET / 'luck voltia - black clover/luck-voltia_reference_1.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_2.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_3.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_4.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_5.jpg',
    DATASET / 'luck voltia - black clover/luck-voltia_reference_6.jpg',
]

# Color map for segmentation classes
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
                img_x = int(x * image.width / w)
                img_y = int(y * image.height / h)
                if 0 <= img_x < image.width and 0 <= img_y < image.height:
                    pixels[img_x, img_y] = CLASS_COLORS[class_id]
    
    return Image.blend(image, overlay, alpha)

def format_pixel_counts(class_pixels, class_pixels_pct):
    """Format pixel counts for readable output."""
    lines = []
    for class_id in sorted(class_pixels.keys()):
        if class_id == 0:  # Skip background
            continue
        name = get_class_name(class_id)
        count = class_pixels[class_id]
        pct = class_pixels_pct.get(class_id, 0)
        lines.append(f"  {class_id:2d} {name:15s}: {count:6d} px ({pct:5.2f}%)")
    return '\n'.join(lines)

def test_extraction_detailed():
    """Run detailed extraction test with before/after comparison."""
    print("Initializing pipeline with SegFormer...")
    pipeline = ReferencePipeline(load_models=True)
    
    health = pipeline.health()
    print(f"Segmentation loaded: {health['segmentation_loaded']}")
    print(f"Pose loaded: {health['pose_loaded']}")
    print(f"Style loaded: {health['style_loaded']}")
    if health['warnings']:
        print(f"Warnings: {health['warnings']}")
    
    if not pipeline.segformer:
        print("ERROR: SegFormer not loaded. Cannot continue.")
        return []
    
    results = []
    output_dir = ROOT / 'test_outputs'
    output_dir.mkdir(exist_ok=True)
    
    evidence_dir = ROOT / 'docs/evidence/brief-to-wear'
    evidence_dir.mkdir(parents=True, exist_ok=True)
    
    pixel_counts_txt = []
    visual_verdicts = []
    
    for img_path in TEST_IMAGES:
        if not img_path.exists():
            print(f"SKIP: {img_path.name} (not found)")
            continue
        
        print(f"\n{'='*60}")
        print(f"Testing: {img_path.name}")
        print('='*60)
        
        try:
            image = Image.open(img_path).convert('RGB')
            
            # Parse WITHOUT post-processing (before)
            seg_result_before = pipeline.segformer.parse(image.copy(), postprocess=False)
            
            # Parse WITH post-processing (after)
            seg_result_after = pipeline.segformer.parse(image.copy(), postprocess=True)
            
            if not seg_result_before or not seg_result_after:
                print("  FAILED: SegFormer returned None")
                continue
            
            # Save overlays - BEFORE post-processing
            overlay_before = visualize_mask(image, seg_result_before['mask_raw'], alpha=0.4)
            overlay_before_path = output_dir / f"{img_path.stem}_BEFORE_postprocess.png"
            overlay_before.save(overlay_before_path)
            print(f"  Saved: {overlay_before_path.name}")
            
            # Save overlays - AFTER post-processing
            overlay_after = visualize_mask(image, seg_result_after['mask'], alpha=0.4)
            overlay_after_path = output_dir / f"{img_path.stem}_AFTER_postprocess.png"
            overlay_after.save(overlay_after_path)
            print(f"  Saved: {overlay_after_path.name}")
            
            # Pixel counts
            print(f"\n  PIXEL COUNTS (before post-processing):")
            print(format_pixel_counts(seg_result_before['class_pixels_raw'], seg_result_before['class_pixels_pct']))
            
            pixel_counts_txt.append(f"\n{img_path.name}")
            pixel_counts_txt.append("="*50)
            pixel_counts_txt.append("BEFORE post-processing:")
            pixel_counts_txt.append(format_pixel_counts(seg_result_before['class_pixels_raw'], seg_result_before['class_pixels_pct']))
            pixel_counts_txt.append("\nAFTER post-processing:")
            
            # After counts
            unique, counts = np.unique(seg_result_after['mask'], return_counts=True)
            after_pixels = dict(zip([int(u) for u in unique], [int(c) for c in counts]))
            foreground = sum(c for cls, c in after_pixels.items() if cls != 0)
            after_pct = {cls: (count/foreground*100) if foreground > 0 else 0 for cls, count in after_pixels.items() if cls != 0}
            pixel_counts_txt.append(format_pixel_counts(after_pixels, after_pct))
            
            # Component extraction
            result = pipeline.extract(image, baseline=False)
            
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
            print(f"  Saved: {zones_path.name}")
            
            # Per-component summary
            print(f"\n  COMPONENTS EXTRACTED:")
            verdict_lines = [f"\n## {img_path.name}\n"]
            for comp in result['components']:
                print(f"    {comp['type']:12s}: band={comp['band']}, style={comp['style']}, colors={len(comp['colors'])}, warnings={len(comp['warnings'])}")
                
                # Visual verdict (requires manual inspection - placeholder)
                verdict_lines.append(f"- **{comp['type']}**: NEEDS_VISUAL_CHECK (style: {comp['style']}, band: {comp['band']})")
            
            visual_verdicts.extend(verdict_lines)
            
            if seg_result_after.get('warnings'):
                print(f"  Warnings: {seg_result_after['warnings']}")
            
            # Save per-image result
            image_result = {
                'file': img_path.name,
                'method': result['method'],
                'mode': result['mode'],
                'warnings': result['warnings'] + seg_result_after.get('warnings', []),
                'class_pixels_before': seg_result_before['class_pixels_raw'],
                'class_pixels_after': after_pixels,
                'components': result['components']
            }
            results.append(image_result)
            
        except Exception as e:
            print(f"  FAILED: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
            results.append({'file': img_path.name, 'error': f"{type(e).__name__}: {e}"})
    
    # Save pixel counts to file
    pixel_counts_file = evidence_dir / 'pixel_counts.txt'
    with open(pixel_counts_file, 'w') as f:
        f.write("# SegFormer Class Pixel Counts\n")
        f.write("# Before and After Post-Processing\n\n")
        f.write('\n'.join(pixel_counts_txt))
    print(f"\n[OK] Pixel counts saved to: {pixel_counts_file}")
    
    # Save visual verdict template
    verdict_file = evidence_dir / 'PHASE1_VISUAL_VERDICT.md'
    with open(verdict_file, 'w') as f:
        f.write("# Phase 1 Visual Verdict\n\n")
        f.write("Status: **NEEDS_MANUAL_INSPECTION**\n\n")
        f.write("Instructions: Open each BEFORE and AFTER overlay PNG in test_outputs/. ")
        f.write("For each component, mark CORRECT / PARTIAL / WRONG / MISSING + reason.\n\n")
        f.write("Legend:\n")
        f.write("- CORRECT: Component correctly identified, clean mask, no obvious errors\n")
        f.write("- PARTIAL: Component found but with issues (small artifacts, wrong boundaries, includes non-clothing)\n")
        f.write("- WRONG: Component misclassified (e.g., robe bottom labeled as skirt when it's actually robe)\n")
        f.write("- MISSING: Component should exist but not detected\n\n")
        f.write('\n'.join(visual_verdicts))
    print(f"[OK] Visual verdict template saved to: {verdict_file}")
    print("  >>> ACTION REQUIRED: Manually inspect overlays and update verdicts <<<")
    
    # Save JSON results
    results_path = evidence_dir / 'segformer_detailed_results.json'
    with open(results_path, 'w') as f:
        json.dump({
            'date': '2026-11-01',
            'model': 'mattmdjaga/segformer_b2_clothes',
            'images_tested': len(TEST_IMAGES),
            'health': health,
            'postprocessing': 'enabled',
            'results': results
        }, f, indent=2)
    print(f"[OK] Results saved to: {results_path}")
    print(f"[OK] Overlays saved to: {output_dir}/")
    
    # Summary
    successful = sum(1 for r in results if 'error' not in r)
    print(f"\nSummary:")
    print(f"  Tested: {len(TEST_IMAGES)} images")
    print(f"  Successful: {successful} / {len(TEST_IMAGES)}")
    
    return results

if __name__ == '__main__':
    test_extraction_detailed()
