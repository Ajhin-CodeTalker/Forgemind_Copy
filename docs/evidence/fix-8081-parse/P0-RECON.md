# P0 RECON - Reference Extraction Parse Error

## Error Message Location
**Message**: "Unreadable analysis response."

**Source**: `forgemind-mobile/src/utils/referenceReviews.ts`

### Line 10-12 (First check):
```typescript
if (!result || result.schema_version !== 1 || result.mode !== 'full' || !['pose', 'fallback'].includes(result.method) ||
    !result.image || !Number.isFinite(result.image.width) || result.image.width <= 0 || !Number.isFinite(result.image.height) || result.image.height <= 0 ||
    !Array.isArray(result.components) || result.components.length !== 6 || !Array.isArray(result.warnings)) throw new Error('Unreadable analysis response.');
```

### Line 15-20 (Component validation):
```typescript
for (const c of result.components) {
  if (!componentTypes.includes(c.type) || !Array.isArray(c.zone) || c.zone.length !== 4 || c.zone.some(v => !Number.isFinite(v) || v < 0 || v > 1) ||
      c.zone[0] >= c.zone[2] || c.zone[1] >= c.zone[3] || !Array.isArray(c.colors) || c.colors.length > 3 ||
      c.colors.some(v => !/^#[0-9a-f]{6}$/i.test(v.hex) || !Number.isFinite(v.share) || v.share < 0 || v.share > 1 || !palette.colors.some(p => p.id === v.palette_id)) ||
      !['low', 'medium', 'high'].includes(c.band) || result.method === 'fallback' && c.band !== 'low' ||
      !Array.isArray(c.warnings) || !Array.isArray(c.candidates) || c.candidates.some(v => !stylesFor(c.type).includes(v.label) || !Number.isFinite(v.score)) ||
      c.style !== null && !stylesFor(c.type).includes(c.style)) throw new Error('Unreadable component in analysis response.');
}
```

## Validation Rules (file:line)

### Top-level (referenceReviews.ts:10-12)
1. `result` must exist
2. `schema_version === 1`
3. `mode === 'full'`
4. **`method in ['pose', 'fallback']`** ← FAILS HERE
5. `image.width` and `image.height` finite, > 0
6. `components` array length === 6
7. `warnings` is array

### Per-component (referenceReviews.ts:15-20)
1. `type` in componentTypes
2. `zone` array length 4, values 0-1, x0<x2, y0<y2
3. `colors` array ≤ 3 items
4. Each color: hex format, share 0-1, palette_id valid
5. `band` in ['low', 'medium', 'high']
6. If method='fallback', band must be 'low'
7. `warnings` and `candidates` are arrays
8. Each candidate: label in vocabulary, score finite
9. `style` null OR in vocabulary

## Service Contract (reference_extraction.py:244)

**Output method values**:
- `'pose'`: MediaPipe pose with visible landmarks
- `'segmentation'`: SegFormer clothing parser ← **NEW, NOT IN APP VALIDATOR**
- `'fallback'`: Fixed proportional zones

**Line 244**:
```python
return {'schema_version': 1, 'image': image_size, 'method': method, 'mode': 'baseline' if baseline else 'full', 'components': components, 'warnings': warnings}
```

**Line 145-156**: Method determination
```python
method, mask, landmarks, segformer_zones = 'fallback', None, None, None
# ... 
# Try SegFormer first (best for clothing parsing)
if self.segformer and not baseline:
    check()
    try:
        result = self.segformer.parse(image)
        if result and result.get('zones'):
            method = 'segmentation'  # ← HERE
```

## ROOT CAUSE

**App validator rejects method='segmentation'** (line 10: `!['pose', 'fallback'].includes(result.method)`)

**Service outputs method='segmentation'** when SegFormer model succeeds (line 154)

**This is a CONTRACT MISMATCH**: The service introduced 'segmentation' method but the app was never updated.

## Header "Step 03" Issue

Need to find where reference extraction screen shows step numbers. Checking screens next.

## Next Steps

P1: Get real Inosuke response, prove method='segmentation' is the failing field
P2: Add 'segmentation' to app validator, test with fixtures
