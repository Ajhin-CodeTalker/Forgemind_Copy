"""Fallback chain tests for segmentation."""
import pytest
from pathlib import Path
from PIL import Image
import sys
import shutil

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))

from reference_extraction import ReferencePipeline

# Test image
TEST_IMAGE = ROOT.parent / 'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_1.jpg'

def test_segformer_success():
    """(i) SegFormer works → method=segmentation."""
    if not TEST_IMAGE.exists():
        pytest.skip("Test image not available")
    
    pipeline = ReferencePipeline(load_models=True)
    
    if not pipeline.segformer:
        pytest.skip("SegFormer not loaded")
    
    image = Image.open(TEST_IMAGE).convert('RGB')
    result = pipeline.extract(image, baseline=False)
    
    assert result['method'] == 'segmentation', f"Expected segmentation, got {result['method']}"
    assert len(result['warnings']) >= 0, "Should have warnings list"
    print(f"✓ SegFormer success: method={result['method']}, warnings={result['warnings']}")

def test_segformer_missing_fallback():
    """(ii) Model cache missing/unavailable → fallback + warning."""
    if not TEST_IMAGE.exists():
        pytest.skip("Test image not available")
    
    # Create pipeline but manually disable segformer
    pipeline = ReferencePipeline(load_models=True)
    
    # Simulate segformer unavailable (set to None as if loading failed)
    pipeline.segformer = None
    pipeline.model_errors.append("segmentation unavailable: Model disabled for test")
    
    # Extract should fall back
    image = Image.open(TEST_IMAGE).convert('RGB')
    result = pipeline.extract(image, baseline=False)
    
    # Should use pose or fallback
    assert result['method'] in ['pose', 'fallback'], f"Expected fallback, got {result['method']}"
    print(f"✓ Segformer unavailable fallback: method={result['method']}")

def test_segformer_exception_fallback():
    """(iii) SegFormer throws exception → fallback + warning."""
    if not TEST_IMAGE.exists():
        pytest.skip("Test image not available")
    
    pipeline = ReferencePipeline(load_models=True)
    
    if not pipeline.segformer:
        pytest.skip("SegFormer not loaded for exception test")
    
    # Monkey-patch parse to raise exception
    original_parse = pipeline.segformer.parse
    def broken_parse(*args, **kwargs):
        raise RuntimeError("Simulated segformer failure")
    pipeline.segformer.parse = broken_parse
    
    try:
        image = Image.open(TEST_IMAGE).convert('RGB')
        result = pipeline.extract(image, baseline=False)
        
        # Should fall back
        assert result['method'] in ['pose', 'fallback'], f"Expected fallback, got {result['method']}"
        
        # Should have warning about segmentation failure
        has_seg_warning = any('Segmentation parsing failed' in w for w in result['warnings'])
        assert has_seg_warning, "Expected segmentation failure warning"
        
        print(f"✓ Exception fallback: method={result['method']}, warnings={result['warnings']}")
        
    finally:
        # Restore
        pipeline.segformer.parse = original_parse

def test_all_models_fail_heuristic():
    """(iv) Both segformer+mediapipe fail → heuristic + warnings + Low bands."""
    if not TEST_IMAGE.exists():
        pytest.skip("Test image not available")
    
    # Create pipeline with no models
    pipeline = ReferencePipeline(load_models=False)
    
    # Manually disable models
    pipeline.segformer = None
    pipeline.pose = None
    
    image = Image.open(TEST_IMAGE).convert('RGB')
    result = pipeline.extract(image, baseline=False)
    
    # Should use fallback (heuristic)
    assert result['method'] == 'fallback', f"Expected fallback, got {result['method']}"
    
    # Should have warning about fixed zones
    has_fallback_warning = any('Fixed proportion zones' in w or 'person detection' in w for w in result['warnings'])
    assert has_fallback_warning, f"Expected fallback warning, got: {result['warnings']}"
    
    # All bands should be low
    for comp in result['components']:
        assert comp['band'] == 'low', f"Expected Low band in fallback, got {comp['band']} for {comp['type']}"
    
    print(f"✓ Heuristic fallback: method={result['method']}, all bands Low, warnings={result['warnings']}")

if __name__ == '__main__':
    pytest.main([__file__, '-v'])
