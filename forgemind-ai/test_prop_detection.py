"""Test prop/effect detection on known cases."""
import sys
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from segmentation import ClothingParser, is_likely_prop_or_effect
from segmentation_config import get_class_name

# Test images with known props
TEST_CASES = [
    {
        'image': ROOT.parent / 'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_1.jpg',
        'name': 'ref_1 (book)',
        'expected_prop_class': 16  # Bag
    },
    {
        'image': ROOT.parent / 'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_2.jpg',
        'name': 'ref_2 (magic swirl)',
        'expected_prop_class': [7, 4]  # Dress or upper-clothes
    }
]

def test_prop_detection():
    print("Testing prop/effect detection...\n")
    
    parser = ClothingParser()
    if not parser.is_loaded():
        print(f"ERROR: SegFormer not loaded: {parser.get_error()}")
        return
    
    for case in TEST_CASES:
        if not case['image'].exists():
            print(f"SKIP: {case['name']} - file not found")
            continue
        
        print(f"{'='*60}")
        print(f"Testing: {case['name']}")
        print('='*60)
        
        image = Image.open(case['image']).convert('RGB')
        result = parser.parse(image.copy(), postprocess=False)
        
        if not result:
            print("  FAILED: parse returned None")
            continue
        
        # Get mask and image as numpy
        mask = result['mask_raw']
        image_np = np.array(image)
        
        # Check each class for prop likelihood
        prop_classes = case['expected_prop_class'] if isinstance(case['expected_prop_class'], list) else [case['expected_prop_class']]
        
        for class_id in prop_classes:
            class_mask = (mask == class_id)
            if class_mask.sum() == 0:
                print(f"  Class {class_id} ({get_class_name(class_id)}): NOT DETECTED (0 pixels)")
                continue
            
            # Test prop detection
            is_prop = is_likely_prop_or_effect(image_np, class_mask)
            
            # Get saturation stats for this class
            pixels = image_np[class_mask]
            import colorsys
            saturations = []
            for pixel in pixels:
                r, g, b = pixel[0]/255.0, pixel[1]/255.0, pixel[2]/255.0
                h, s, v = colorsys.rgb_to_hsv(r, g, b)
                saturations.append(s)
            
            sat_array = np.array(saturations)
            mean_sat = sat_array.mean()
            high_sat_pct = np.mean(sat_array > 0.8) * 100
            med_sat_pct = np.mean(sat_array > 0.3) * 100
            
            print(f"  Class {class_id} ({get_class_name(class_id)}): {class_mask.sum()} pixels")
            print(f"    Mean saturation: {mean_sat:.3f}")
            print(f"    High saturation (>0.8): {high_sat_pct:.1f}%")
            print(f"    Medium saturation (>0.3): {med_sat_pct:.1f}%")
            print(f"    is_likely_prop_or_effect: {is_prop}")
            print(f"    Status: {'✓ DETECTED' if is_prop else '✗ NOT DETECTED (threshold not met)'}")
        
        print()

if __name__ == '__main__':
    test_prop_detection()
