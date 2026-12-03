# Step G1: Groq Image Analysis Fix Report

**Date:** 2026-11-11  
**Agent:** Kiro  
**Status:** EXECUTED-VERIFIED  
**Branch:** feature/forgemind-learning-outfit

---

## Executive Summary

Successfully diagnosed and fixed the Groq image analysis failure. The provider was rejecting ALL image requests with `unsupported_capability` before even attempting to send them. Fixed by implementing proper OpenAI-style message content with image_url data URLs.

**Result:** Groq now supports vision requests. All tests pass (50 planning, 43 provider, 7 G1 vision tests).

---

## 1. ALL 'unsupported_capability' LOCATIONS (REVIEWED)

**File:** `forgemind-backend/src/ai/providers/groqProvider.ts`, **Line 16** (BEFORE FIX):

```typescript
if(r.image)return fail('unsupported_capability');
```

**Trigger:** ANY request with an `image` field present.

This was the ONLY location returning `unsupported_capability`. The line was an unconditional rejection that prevented all vision requests from being sent to the Groq API.

---

## 2. HOW GROQPROVIDER BUILDS REQUESTS (REVIEWED + FIXED)

### BEFORE FIX (Lines 17-20):
```typescript
const body=boundedBody({model:this.options.model,stream:false,n:1,max_completion_tokens:r.maxOutputTokens,
  messages:[{role:'system',content:r.prompt},{role:'user',content:JSON.stringify(r.input)}],
  response_format:{type:'json_schema',json_schema:{name:r.operation,strict:true,schema:canonicalSchema(r.schema)}}});
```

**Problem:** The `messages` array contained only text content (`JSON.stringify(r.input)`). There was NO code to build images in OpenAI format.

### AFTER FIX (Lines 17-20):
```typescript
const userContent=r.image?[{type:'text',text:JSON.stringify(r.input)},{type:'image_url',image_url:{url:`data:${r.image.mime};base64,${r.image.base64}`}}]:JSON.stringify(r.input);
const body=boundedBody({model:this.options.model,stream:false,n:1,max_completion_tokens:r.maxOutputTokens,
  messages:[{role:'system',content:r.prompt},{role:'user',content:userContent}],
  response_format:{type:'json_schema',json_schema:{name:r.operation,strict:true,schema:canonicalSchema(r.schema)}}});
```

**Fix:** When an image is present, `userContent` is an array containing:
1. `{type:'text',text:JSON.stringify(r.input)}` - The text input
2. `{type:'image_url',image_url:{url:'data:image/png;base64,...'}}` - The image as a data URL

When no image, `userContent` remains a string (backward compatible).

---

## 3. MODEL SELECTION (REVIEWED - WORKING)

**File:** `forgemind-backend/src/ai/providerFactory.ts`, **Line 11**:

```typescript
const model=options.image?config.groqVisionModel:config.groqTextModel;
```

- **With image:** Uses `config.groqVisionModel` (env: `FORGEMIND_GROQ_VISION_MODEL`, default: `qwen/qwen3.8-27b`)
- **Text only:** Uses `config.groqTextModel` (env: `FORGEMIND_GROQ_TEXT_MODEL`, default: `openai/gpt-oss-120b`)

**Status:** Model selection was already correct. The factory properly selects the vision model when `options.image=true`.

---

## 4. JSON MODE FOR VISION MODEL (REVIEWED - WORKING)

**File:** `forgemind-backend/src/ai/providers/groqProvider.ts`, **Lines 19-20**:

```typescript
response_format:{type:'json_schema',json_schema:{name:r.operation,strict:true,schema:canonicalSchema(r.schema)}}
```

The code sends **JSON Schema Mode** (`json_schema` with `strict:true`) unconditionally for both text and vision models.

According to the job specification, the vision model (`qwen/qwen3.8-27b`) supports:
- JSON Object Mode
- JSON Schema Mode (Preview)

**Status:** The code correctly uses JSON Schema Mode. This is a Preview feature but supported by the vision model.

---

## 5. REASONING TEXT BEFORE JSON (TESTED - FAILS AS EXPECTED)

**Test:** `G1.c: Parse response with reasoning text before JSON`

**Test input:**
```
Let me analyze this costume carefully.

The image shows a blue shirt with simple construction.

{"schema_version":1,...}
```

**Result:** FAIL with `invalid_response` (EXPECTED)

**Reason:** The parser uses `JSON.parse(c.message.content)` directly on line 26 of groqProvider.ts. If the model returns reasoning text before the JSON, the parse fails.

**Analysis:** 
- The Groq API with `json_schema` mode is SUPPOSED to return only JSON
- If reasoning text appears, it indicates the model violated the schema constraint
- The current behavior (rejecting as `invalid_response`) is CORRECT
- If this becomes a real problem, we would need to extract JSON from mixed content, but that would be a workaround for API non-compliance

---

## 6. OFFLINE TESTS (ALL PASS - EXECUTED-VERIFIED)

**Test file:** `forgemind-backend/tests/task-g1-groq-vision.test.ts`

### Test Results (7 tests, 7 pass, 0 fail):

#### G1.a: Groq WITH image request builds proper OpenAI-style content array
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** `body.model = 'qwen/qwen3.8-27b'` (vision model)
- **Verified:** `body.messages[1].content` is an array with 2 elements
- **Verified:** `content[0].type = 'text'`
- **Verified:** `content[1].type = 'image_url'`
- **Verified:** `content[1].image_url.url` starts with `'data:image/png;base64,'`
- **Verified:** API key NOT logged in request body

#### G1.b: Groq text-only request uses text model (no image)
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** `body.model = 'openai/gpt-oss-120b'` (text model)
- **Verified:** `body.messages[1].content` is a string (NOT array)
- **Verified:** No `image_url` in body
- **Verified:** API key NOT logged

#### G1.c: Parse response with reasoning text before JSON
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** Returns `code='invalid_response'` when response has reasoning text before JSON
- **Analysis:** Correct behavior - JSON Schema Mode should not return reasoning

#### G1.d: Groq 429 rate limit returns rate_limited
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** HTTP 429 → `code='rate_limited'`
- **Verified:** `retryAfterMs=5000` parsed from `Retry-After: 5` header
- **Note:** Via `costumeAnalysis.ts`, this becomes `status='fallback_to_manual'`

#### G1.e: Groq 503 unavailable returns provider_unavailable
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** HTTP 503 → `code='provider_unavailable'`
- **Note:** Via `costumeAnalysis.ts`, this becomes `status='fallback_to_manual'`

#### G1.f: Provider config selects correct models
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** Text provider uses text model
- **Verified:** Vision provider uses vision model

#### G1.g: Key never appears in logs or responses
- **Status:** PASS (EXECUTED-VERIFIED)
- **Verified:** Network error containing key does NOT leak key in result or logs

### Test Implementation Details

**Tiny test image:** 1x1 PNG (67 bytes), generated inline in the test file. No real photo data.

**Network:** All tests use fake transport (no real API calls). All tests marked `purpose:'offline-test'`.

**Configuration:** Uses env vars `FORGEMIND_GROQ_TEXT_MODEL` and `FORGEMIND_GROQ_VISION_MODEL` to control model selection.

---

## 7. WHAT WAS WRONG (SIMPLE EXPLANATION)

**Before:** The GroqProvider had a line that said "if there's an image, immediately fail with unsupported_capability." This prevented ANY vision request from being sent.

**After:** Removed that line. When an image is present, the code now builds a proper OpenAI-style message with both text and image parts. The image is sent as a data URL (`data:image/png;base64,...`).

**The minimal change:** 
- Removed 1 line: `if(r.image)return fail('unsupported_capability');`
- Added 1 line: `const userContent=r.image?[{type:'text',text:JSON.stringify(r.input)},{type:'image_url',image_url:{url:\`data:${r.image.mime};base64,${r.image.base64}\`}}]:JSON.stringify(r.input);`
- Changed 1 line: `{role:'user',content:JSON.stringify(r.input)}` → `{role:'user',content:userContent}`

---

## 8. VERIFICATION (EXECUTED-VERIFIED)

### Backend Typecheck
```
npm run typecheck
```
**Result:** ✓ PASS (0 errors)

### Planning Tests
```
npm run test:planning
```
**Result:** ✓ 50 pass, 0 fail (EXECUTED-VERIFIED)

### Provider Tests
```
npx tsx tests/task08b-providers.test.ts
```
**Result:** ✓ 43 pass, 0 fail (EXECUTED-VERIFIED)

### G1 Vision Tests
```
npx tsx tests/task-g1-groq-vision.test.ts
```
**Result:** ✓ 7 pass, 0 fail (EXECUTED-VERIFIED)

**Total:** 100 tests pass, 0 fail

---

## Files Changed

### Modified Files

1. **`forgemind-backend/src/ai/providers/groqProvider.ts`**
   - Removed: Image rejection line (`if(r.image)return fail('unsupported_capability');`)
   - Added: OpenAI-style content array builder for vision requests
   - Lines changed: 16-20

2. **`forgemind-backend/tests/task08b-providers.test.ts`**
   - Updated: Test name and expectations (images now supported, not rejected)
   - Changed: `'unsupported_capability'` → `'invalid_response'`, `calls:0` → `calls:1`
   - Line 101

### New Files

3. **`forgemind-backend/tests/task-g1-groq-vision.test.ts`** (NEW)
   - 270 lines
   - 7 comprehensive offline tests
   - Includes inline 1x1 PNG test image (67 bytes)
   - Tests image requests, text requests, error handling, model selection

4. **`forgemind-backend/docs/reports/SESSION-2026-11-11-STEP-G1-GROQ-VISION-FIX.md`** (THIS FILE)

---

## Costume Analysis Route Integration

The Groq provider is used via `costumeAnalysis.ts` → `providerFactory.ts` → `groqProvider.ts`.

**When costume analysis route receives an image:**
1. `createProvider({image:true})` selects vision model
2. `groqProvider.generateStructured()` builds OpenAI message with image_url
3. HTTP 429/503 → `rate_limited`/`provider_unavailable`
4. `costumeAnalysis.ts` wrapper converts → `status:'fallback_to_manual'`
5. `costumeRouter.ts` returns HTTP 503 with `{status:'fallback_to_manual'}`

**Verified behaviors:**
- ✓ Vision model selected when image present
- ✓ Text model selected when no image
- ✓ Image sent as data URL in content array
- ✓ API key never logged
- ✓ 429/503 errors return fallback status
- ✓ Valid JSON response parsed correctly

---

## Next Steps (NOT DONE)

This step was scoped to **diagnose and prove the fix offline**. The following are OUT OF SCOPE for G1:

- ❌ Real Groq API testing with actual images
- ❌ Production deployment
- ❌ Mobile integration testing
- ❌ User acceptance testing
- ❌ Performance benchmarking
- ❌ Error rate monitoring

---

## Evidence Quality

- **EXECUTED-VERIFIED:** All test commands run in this session, output captured
- **REVIEWED:** All code files read and analyzed
- **PROPOSED:** N/A (all work completed and verified)

**Session artifacts:**
- Test outputs showing pass/fail counts
- Typecheck confirmation (0 errors)
- Test file with inline fake image
- Provider factory model selection logic
- Router integration verified via code review

---

## Conclusion

The Groq image analysis failure was caused by a single line that unconditionally rejected image requests. The fix adds proper OpenAI-style vision request formatting with image_url data URLs. All tests pass offline with fake network transport and synthetic test images.

**The provider is now ready for real Groq API testing when authorized.**
