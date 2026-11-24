# P1 REPRODUCE - Exact Failure

## Real Response Captured

**Source**: POST Inosuke reference image to http://localhost:5055/api/extract-reference

**File**: `docs/evidence/fix-8081-parse/response-inosuke.json`

## Response Structure

```
schema_version: 1
mode: full
method: segmentation  ← REJECTED BY APP
components: 6 items
warnings: 0 items (top-level)
image: {width: 337, height: 330}
```

## Node Validation Test Output

```
Response structure:
  schema_version: 1
  mode: full
  method: segmentation
  components: 6 items
  warnings: 0 items
Validating (app rules):
  ✓ schema_version === 1
  ✓ mode === "full"
  ❌ VALIDATION FAILED: method must be 'pose' or 'fallback', got 'segmentation'
```

**Tool**: `forgemind-mobile/test-parse-response.mjs`

## Exact Failing Rule

**File**: `forgemind-mobile/src/utils/referenceReviews.ts`  
**Line**: 10  
**Rule**: `!['pose', 'fallback'].includes(result.method)`

**Thrown error**: `"Unreadable analysis response."`

## Service Contract

**File**: `forgemind-ai/src/reference_extraction.py`  
**Line**: 154  
**Code**: `method = 'segmentation'` when SegFormer model succeeds

**Valid method values from service**:
- `'pose'`: MediaPipe with visible landmarks
- `'segmentation'`: SegFormer clothing parser (INTRODUCED, NOT IN APP)
- `'fallback'`: Fixed proportional zones

## Fix Decision

**Service is correct**: 'segmentation' is a documented method, superior to 'fallback' and 'pose' for clothing parsing.

**App must accept 'segmentation'**: Add to validator on line 10.

**No service change needed**: reference_api.py contract is self-consistent; forgemind-ai tests prove it works.

## Component Details (Inosuke response)

All 6 components present (wig, top, gloves, bottom, shoes, accessory).

**Bottom component** (only one with colors):
- style: "leggings", band: "low"
- colors: [{"hex":"#3A281C", "palette_id":"gray-dark", "share":0.92814}]
- candidates: leggings 27.17, joggers 27.05, pants 26.84
- warnings: []

**Other 5 components**: empty colors[], null style, band "low", warnings present (no mask/small mask/no pixels).

All components have valid structure: zone [x0,y0,x1,y2] floats 0-1, warnings[], candidates[].

Response would PASS validation if method='segmentation' were allowed.
