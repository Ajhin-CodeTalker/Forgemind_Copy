"""Test reference_extraction pipeline with new segmentation API."""
import json
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline

def test_pipeline():
    print("Testing end-to-end pipeline integration...\n")
    
    pipeline = ReferencePipeline(load_models=True)
    
    # Test image with dress (ref_6)
    test_image = ROOT.parent / 'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_6.jpg'
    
    if not test_image.exists():
        print(f"ERROR: Test image not found: {test_image}")
        return False
    
    print(f"Testing: {test_image.name}")
    image = Image.open(test_image).convert('RGB')
    
    try:
        result = pipeline.extract(image, baseline=False)
        
        print(f"\n✓ Pipeline succeeded")
        print(f"  Method: {result['method']}")
        print(f"  Mode: {result['mode']}")
        print(f"  Warnings: {result['warnings']}")
        print(f"  Components: {len(result['components'])}")
        
        # Check schema
        assert result['schema_version'] == 1, "Schema version mismatch"
        assert 'image' in result, "Missing image field"
        assert 'components' in result, "Missing components field"
        
        # Check all 6 components present
        component_types = [c['type'] for c in result['components']]
        expected = ['wig', 'top', 'gloves', 'bottom', 'shoes', 'accessory']
        assert set(component_types) == set(expected), f"Component mismatch: {component_types}"
        
        # Check if accessory warning propagated
        if result['method'] == 'segmentation':
            if any('Accessory' in w for w in result['warnings']):
                print(f"  ✓ Accessory warning present in output")
            else:
                print(f"  ✗ WARNING: Accessory warning not in output (expected for ref_6)")
        
        # Check component structure
        for comp in result['components']:
            assert 'type' in comp, f"Component missing type"
            assert 'zone' in comp, f"Component missing zone"
            assert 'colors' in comp, f"Component missing colors"
            assert 'style' in comp, f"Component missing style"
            assert 'band' in comp, f"Component missing band"
            assert 'warnings' in comp, f"Component missing warnings"
            
            # Zone should be [x0, y0, x1, y1] with normalized coords
            assert len(comp['zone']) == 4, f"Invalid zone length"
            assert all(0 <= v <= 1 for v in comp['zone']), f"Zone coords out of range"
        
        print(f"\n✓ Schema validation passed")
        
        # Save test output
        output_path = ROOT / 'docs/evidence/brief-to-wear/pipeline_test_output.json'
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, 'w') as f:
            json.dump(result, f, indent=2)
        print(f"✓ Output saved: {output_path}")
        
        return True
        
    except Exception as e:
        print(f"\n✗ FAILED: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    success = test_pipeline()
    sys.exit(0 if success else 1)
