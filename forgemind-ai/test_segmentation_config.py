"""Unit tests for SegFormer class mapping configuration."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from segmentation_config import (
    ATR_CLASSES, FORGEMIND_COMPONENTS, CLASS_TO_COMPONENT,
    DRESS_CLASS, DRESS_WAIST_RATIO, IGNORED_CLASSES, POSTPROCESS_CONFIG,
    get_component_classes, get_class_name, is_clothing_class
)

def test_all_components_mapped():
    """Every ForgeMind component should have class mappings."""
    for component in FORGEMIND_COMPONENTS:
        classes = get_component_classes(component)
        assert isinstance(classes, list), f"{component} should map to a list"
        print(f"✓ {component}: {len(classes)} class(es) - {classes}")

def test_no_duplicate_mappings():
    """No ATR class should map to multiple components (except dress)."""
    all_mapped = []
    for component, class_ids in CLASS_TO_COMPONENT.items():
        all_mapped.extend(class_ids)
    
    # Check for duplicates
    duplicates = [c for c in set(all_mapped) if all_mapped.count(c) > 1]
    assert len(duplicates) == 0, f"Duplicate mappings found: {duplicates}"
    print(f"✓ No duplicate mappings (dress handled separately)")

def test_dress_special_case():
    """Dress class should be handled separately."""
    assert DRESS_CLASS == 7, "Dress should be class 7"
    assert DRESS_CLASS not in [c for classes in CLASS_TO_COMPONENT.values() for c in classes], \
        "Dress should not be in direct mappings"
    assert 0 < DRESS_WAIST_RATIO < 1, "Waist ratio should be between 0 and 1"
    print(f"✓ Dress (class {DRESS_CLASS}) splits at {DRESS_WAIST_RATIO} body height")

def test_ignored_classes():
    """Body parts and background should be ignored."""
    expected_ignored = {0, 11, 12, 13, 14, 15}  # Background, Face, Legs, Arms
    actual_ignored = set(IGNORED_CLASSES)
    assert actual_ignored == expected_ignored, f"Expected {expected_ignored}, got {actual_ignored}"
    print(f"✓ {len(IGNORED_CLASSES)} classes ignored: {IGNORED_CLASSES}")

def test_clothing_detection():
    """is_clothing_class should correctly identify clothing."""
    clothing = [1, 2, 4, 5, 6, 7, 8, 9, 10, 16, 17]  # No class 18 in model
    non_clothing = [0, 11, 12, 13, 14, 15]
    
    for class_id in clothing:
        assert is_clothing_class(class_id), f"Class {class_id} ({get_class_name(class_id)}) should be clothing"
    
    for class_id in non_clothing:
        assert not is_clothing_class(class_id), f"Class {class_id} ({get_class_name(class_id)}) should not be clothing"
    
    print(f"✓ Clothing detection: {len(clothing)} clothing classes, {len(non_clothing)} ignored")

def test_class_names():
    """All defined classes should have names."""
    for class_id in range(18):  # ATR has classes 0-17 (no class 18)
        name = get_class_name(class_id)
        assert name, f"Class {class_id} should have a name"
        if class_id in ATR_CLASSES:
            assert name == ATR_CLASSES[class_id], f"Class {class_id} name mismatch"
    print(f"✓ All {len(ATR_CLASSES)} class names defined")

def test_postprocess_config():
    """Post-processing config should have valid values."""
    assert POSTPROCESS_CONFIG['min_component_pixels'] > 0
    assert 0 < POSTPROCESS_CONFIG['small_island_threshold'] < 1
    assert POSTPROCESS_CONFIG['morphology_kernel_size'] >= 3
    assert 0 < POSTPROCESS_CONFIG['prop_saturation_threshold'] <= 1
    assert POSTPROCESS_CONFIG['body_bbox_expand'] >= 0
    assert 0 < POSTPROCESS_CONFIG['min_connected_ratio'] < 1
    print(f"✓ Post-processing config validated: {len(POSTPROCESS_CONFIG)} parameters")

def test_component_coverage():
    """Check which ATR classes are covered."""
    mapped_classes = set()
    for classes in CLASS_TO_COMPONENT.values():
        mapped_classes.update(classes)
    mapped_classes.add(DRESS_CLASS)  # Add dress special case
    mapped_classes.update(IGNORED_CLASSES)
    
    all_classes = set(ATR_CLASSES.keys())
    unmapped = all_classes - mapped_classes
    
    print(f"✓ Coverage: {len(mapped_classes)}/{len(all_classes)} classes mapped or ignored")
    if unmapped:
        print(f"  Unmapped: {sorted(unmapped)} - {[get_class_name(c) for c in unmapped]}")
    else:
        print(f"  All classes accounted for")

def run_all_tests():
    """Run all configuration tests."""
    print("Testing SegFormer class mapping configuration...\n")
    
    tests = [
        test_all_components_mapped,
        test_no_duplicate_mappings,
        test_dress_special_case,
        test_ignored_classes,
        test_clothing_detection,
        test_class_names,
        test_postprocess_config,
        test_component_coverage
    ]
    
    passed = 0
    for test in tests:
        try:
            test()
            passed += 1
        except AssertionError as e:
            print(f"✗ {test.__name__}: {e}")
    
    print(f"\n{passed}/{len(tests)} tests passed")
    return passed == len(tests)

if __name__ == '__main__':
    success = run_all_tests()
    sys.exit(0 if success else 1)
