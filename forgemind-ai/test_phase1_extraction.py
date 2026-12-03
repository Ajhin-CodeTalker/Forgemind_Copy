"""Test Phase 1 extraction on 3 Luck Voltia images."""
import json
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline

def test_extraction():
    print("=" * 80)
    print("PHASE 1: Extraction Runtime Test")
    print("=" * 80)
    print()
    
    # Find Luck Voltia images
    luck_dir = ROOT / 'chracters_datasets/character_images/luck voltia - black clover'
    images = sorted(luck_dir.glob('*.{jpg,jpeg,png,webp}'))[:3]
    if not images:
        images = sorted(luck_dir.glob('*'))[:3]
    
    if len(images) < 3:
        print(f"ERROR: Found only {len(images)} Luck images in {luck_dir}")
        return False
    
    print(f"Testing on {len(images)} Luck Voltia images")
    print()
    
    # Initialize pipeline
    print("Loading models...")
    pipeline = ReferencePipeline(load_models=True)
    health = pipeline.health()
    
    print(f"✓ Pose model: {'LOADED' if health['pose_loaded'] else 'UNAVAILABLE'}")
    print(f"✓ Style model: {'LOADED' if health['style_loaded'] else 'UNAVAILABLE'}")
    if health['warnings']:
        for warning in health['warnings']:
            print(f"  ⚠ {warning}")
    print()
    
    # Test each image
    results = []
    for i, image_path in enumerate(images, 1):
        print("-" * 80)
        print(f"IMAGE {i}: {image_path.name}")
        print("-" * 80)
        
        try:
            with Image.open(image_path) as img:
                img = img.convert('RGB')
                print(f"Size: {img.width}x{img.height}")
                
                # Run extraction
                result = pipeline.extract(img)
                results.append({'image': image_path.name, 'result': result})
                
                # Print summary
                print(f"Method: {result['method']}")
                print(f"Warnings: {len(result['warnings'])}")
                for warning in result['warnings']:
                    print(f"  ⚠ {warning}")
                print()
                
                # Print per-zone output
                for component in result['components']:
                    zone_coords = [f"{v:.3f}" for v in component['zone']]
                    print(f"{component['type'].upper():12} | Zone: [{', '.join(zone_coords)}]")
                    
                    if component['colors']:
                        colors_str = ', '.join(f"{c['hex']} ({c['share']:.1%})" for c in component['colors'][:2])
                        print(f"{'':12} | Colors: {colors_str}")
                    else:
                        print(f"{'':12} | Colors: None")
                    
                    if component['style']:
                        print(f"{'':12} | Style: {component['style']} (band: {component['band']})")
                        if component['candidates']:
                            top3 = ', '.join(f"{c['label']} ({c['score']:.2f})" for c in component['candidates'][:3])
                            print(f"{'':12} | Top 3: {top3}")
                    else:
                        print(f"{'':12} | Style: None")
                    
                    if component['warnings']:
                        for w in component['warnings']:
                            print(f"{'':12} | ⚠ {w}")
                    print()
                
        except Exception as error:
            print(f"ERROR: {error}")
            results.append({'image': image_path.name, 'error': str(error)})
        
        print()
    
    # Save results
    output_file = ROOT / 'docs/phase1_extraction_results.json'
    output_file.parent.mkdir(exist_ok=True)
    with open(output_file, 'w') as f:
        json.dump(results, f, indent=2)
    print(f"Full results saved to: {output_file}")
    print()
    
    # Summary
    print("=" * 80)
    print("SUMMARY")
    print("=" * 80)
    successful = sum(1 for r in results if 'result' in r)
    print(f"Tested: {len(results)} images")
    print(f"Successful: {successful}")
    print(f"Failed: {len(results) - successful}")
    print()
    
    # Anime limitations
    print("ANIME ART LIMITATIONS:")
    print("- Pose detection trained on real photos; anime/stylized art may fail")
    print("- When pose fails: method='fallback', fixed zones, all bands='low'")
    print("- CLIP style scores may be lower for anime-specific styles")
    print("- Color palette tuned for cosplay photos, not anime colors")
    print()
    
    print("DATASET NOTES:")
    print("- All Luck Voltia images are dev set (no test set)")
    print("- No labeled ground truth for style/color validation")
    print("- Results are INDICATIVE ONLY, not accuracy metrics")
    print()
    
    return successful == len(results)

if __name__ == '__main__':
    success = test_extraction()
    sys.exit(0 if success else 1)
