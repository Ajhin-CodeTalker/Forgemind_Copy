# Prop/Effect Detection Limitation

## Summary
Saturation-based prop detection **DOES NOT WORK** for anime art props/effects in tested cases.

## Test Results

### ref_1 - Book Prop
- Class: 16 (Bag), 2,188 pixels
- Mean saturation: 0.237 (23.7%)
- High saturation (>0.8): 0.0%
- Medium saturation (>0.3): 24.7%
- **Result**: NOT DETECTED

### ref_2 - Magic Lightning Swirl
- Class: 7 (Dress), 4,020 pixels
- Mean saturation: 0.194 (19.4%)
- High saturation (>0.8): 0.0%
- Medium saturation (>0.3): 1.5%
- **Result**: NOT DETECTED

## Root Cause

**Anime art style**: Props/effects in anime artwork are rendered with similar saturation levels to clothing. The cyan/blue tint visible in segmentation overlays is the CLASS COLOR applied by visualization, NOT the original image saturation.

**Algorithm limitation**: `is_likely_prop_or_effect()` checks HSV saturation of original image pixels. Props like books and magic effects in anime art don't have abnormally high saturation values that distinguish them from clothing.

## Alternative Approaches Considered

1. **Lower saturation threshold**: Would catch normal clothing as false positives (e.g., upper-clothes @ 35% med-sat)
2. **Spatial analysis**: Flag regions disconnected from body hull - possible but complex, may flag valid accessories (bags, scarves)
3. **Size-based filtering**: Remove very small regions - already implemented via island removal
4. **Manual review**: Accept limitation, add warning for all accessory components

## Implemented Solution

**General accessory warning added**: All accessory components (hat, bag, scarf) now carry warning:
> "Accessory components may include props or effects. Please review."

This is HONEST limitation documentation, not a false claim of detection.

## Mitigation

1. Accessories flagged with warning text
2. User review prompted in UI (if accessories present)
3. Confidence band can stay Low for accessories with props
4. Future: Could train a prop classifier or use object detection, but out of scope for Phase 1

## Status

- Defect ii: PARTIALLY ADDRESSED
- Detection: FAILED (limitation documented)
- Warning: IMPLEMENTED (general accessory warning)
- User can manually review/edit accessory components in UI
