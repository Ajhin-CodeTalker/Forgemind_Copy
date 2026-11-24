# Testing Body Validation & Multi-Key Fallback

**Date:** November 17, 2026  
**Status:** Ready for testing

---

## ✅ What Was Implemented

1. **Body coverage validation** in costume analysis
2. **Multi-key API fallback** (6 keys across Gemini and Groq)
3. **Body validation endpoint** (`/validate-body-coverage`)
4. **Graceful error handling** (never blocks users)

---

## 🧪 Testing Checklist

### Phase 1: Backend Unit Tests ✅

```bash
cd forgemind-backend
npx tsx scripts/test-body-validation.ts
```

**Expected output:**
```
✅ Full Body: PASS
⚠️  Partial Body: PASS
❌ Insufficient: PASS
```

**Status:** ✅ All tests passing

### Phase 2: TypeScript Compilation ✅

```bash
cd forgemind-backend
npx tsc --noEmit
```

**Expected:** No errors  
**Status:** ✅ Compiles successfully

### Phase 3: Backend Server Start

```bash
cd forgemind-backend
npm run dev
```

**Expected:** Server starts on port 3000  
**Check for:** No startup errors

### Phase 4: Multi-Key Fallback Test

#### Test Setup

Use a test image that sometimes fails with Gemini (e.g., low quality or edge case)

#### Method 1: Through Mobile App

1. Start backend: `npm run dev`
2. Start mobile: `arise` (run your startup script)
3. Navigate to outfit planning
4. Upload a photo
5. Click "Analyze attire"

**Watch backend logs for:**
```
[provider-router] Attempting primary provider: gemini
[provider-router] Primary provider failed: gemini, code: invalid_response
[provider-router] Trying alternative Gemini key 1
[provider-router] Alternative Gemini key 1 succeeded
```

#### Method 2: Using curl

```bash
# Replace with path to your test image
curl -X POST http://localhost:3000/api/ai/costume-analysis \
  -H "Cookie: session_token=YOUR_SESSION_TOKEN" \
  -F "image=@test_image.jpg" \
  -F "consent=true" \
  -F "characterArtOnly=true" \
  -F 'context={"skill":"beginner","tools":[]}'
```

**Expected response:**
```json
{
  "status": "available",
  "provider": "gemini",
  "model": "gemini-2.0-flash-exp",
  "analysis": {
    "schema_version": 1,
    "body_coverage": "full",
    "body_coverage_notes": "...",
    "visible_body_parts": ["head", "torso", "arms", "legs", "feet"],
    ...
  }
}
```

### Phase 5: Body Validation Endpoint Test

```bash
curl -X POST http://localhost:3000/api/ai/validate-body-coverage \
  -H "Cookie: session_token=YOUR_SESSION_TOKEN" \
  -F "image=@full_body_photo.jpg"
```

**Expected response (full body):**
```json
{
  "valid": true,
  "coverage": "full",
  "missingParts": [],
  "severity": "none",
  "preview": {
    "components": 5,
    "style": "anime magical girl",
    "visibleParts": ["head", "torso", "arms", "legs", "feet"]
  }
}
```

**Test with cropped image:**
```bash
curl -X POST http://localhost:3000/api/ai/validate-body-coverage \
  -H "Cookie: session_token=YOUR_SESSION_TOKEN" \
  -F "image=@half_body_photo.jpg"
```

**Expected response (partial):**
```json
{
  "valid": false,
  "coverage": "partial",
  "missingParts": ["Legs", "Feet/Footwear"],
  "message": "This image appears to be partially cropped...",
  "severity": "warning",
  "tips": [
    "Stand 6-8 feet away from the camera",
    "Ensure the entire outfit is in frame",
    "Make sure your feet and shoes are visible"
  ],
  "preview": {
    "components": 3,
    "style": "modern casual",
    "visibleParts": ["head", "torso", "arms"]
  }
}
```

---

## 📊 Testing Scenarios

### Scenario 1: Happy Path (Full Body)

**Setup:**
- Use a full-body cosplay photo
- Clear view from head to feet
- Good lighting

**Steps:**
1. Upload through mobile app
2. Click "Analyze attire"

**Expected:**
- ✅ Analysis succeeds immediately
- No fallback needed (primary key works)
- Body coverage: "full"
- All costume components detected

**Logs:**
```
[provider-router] Attempting primary provider: gemini
[provider-router] Primary provider succeeded: gemini
```

### Scenario 2: Primary Key Fails, Fallback Succeeds

**Setup:**
- Use an edge case image (very detailed, complex costume)
- Primary Gemini key might return invalid_response

**Steps:**
1. Upload through mobile app
2. Click "Analyze attire"
3. Watch backend logs

**Expected:**
- ⚠️ Primary attempt fails
- ✅ Alternative key succeeds
- Analysis completes successfully
- User sees results normally

**Logs:**
```
[provider-router] Attempting primary provider: gemini
[provider-router] Primary provider failed: gemini, code: invalid_response
[provider-router] Trying alternative Gemini key 1
[provider-router] Alternative Gemini key 1 succeeded
```

### Scenario 3: All Gemini Keys Fail, Groq Succeeds

**Setup:**
- Temporarily set invalid value for all Gemini keys (testing only)
- Or wait for rate limit to hit

**Steps:**
1. Upload photo
2. Click "Analyze attire"

**Expected:**
- ⚠️ All Gemini attempts fail
- ✅ Falls back to Groq
- Analysis succeeds with Groq provider
- Slightly different response format (Groq doesn't support all features)

**Logs:**
```
[provider-router] Attempting primary provider: gemini
[provider-router] Primary provider failed: gemini, code: rate_limited
[provider-router] Trying alternative Gemini key 1
[provider-router] Alternative Gemini key 1 failed: rate_limited
[provider-router] Attempting fallback provider: groq
[provider-router] Fallback provider succeeded: groq
```

### Scenario 4: Partial Body Image

**Setup:**
- Use a photo cropped at ankles (no feet visible)
- Otherwise clear costume view

**Steps:**
1. Upload through mobile app
2. Optional: Call validate-body-coverage endpoint first

**Expected:**
- ✅ Analysis succeeds
- Body coverage: "partial"
- Missing parts: ["Feet/Footwear"]
- User message: Warning about cropping
- Severity: "warning" (allows proceed)

**If validation modal implemented:**
- Modal shows warning
- User can choose: Retake | Continue Anyway | Cancel

### Scenario 5: Insufficient Body Coverage

**Setup:**
- Use a closeup/headshot photo
- Only upper body visible

**Steps:**
1. Upload through mobile app
2. Optional: Call validate-body-coverage endpoint

**Expected:**
- ✅ Analysis succeeds (but limited data)
- Body coverage: "insufficient"
- Missing parts: ["Legs", "Feet/Footwear"]
- User message: Error about incomplete view
- Severity: "error" (should block upload if modal implemented)

**If validation modal implemented:**
- Modal shows error
- User can only: Retake | Cancel (no "Continue Anyway")

### Scenario 6: Validation Service Failure

**Setup:**
- Stop backend server mid-upload
- Or simulate network error

**Steps:**
1. Upload photo
2. Call validate-body-coverage endpoint

**Expected:**
- ✅ Graceful degradation
- Response: `{"valid": true, "coverage": "uncertain", "fallback": true}`
- Upload proceeds anyway
- User not blocked by validation failure

---

## 🐛 Common Issues & Solutions

### Issue 1: "Try again" still appears frequently

**Check:**
```bash
# Verify all API keys are set
node -e "const keys = ['FORGEMIND_VLM_API_KEY', 'GEMINI_API_KEY_2', 'GROQ_API_KEY', 'FORGEMIND_GROQ_PART_2_API_KEY', 'FORGEMIND_GROQ_PART_3_API_KEY']; keys.forEach(k => console.log(k, ':', process.env[k] ? 'SET' : 'MISSING'))"
```

**Solution:**
- Ensure all keys in .env are valid
- Check if keys are rate-limited
- Enable Groq fallback: `FORGEMIND_GROQ_ENABLED=true`

### Issue 2: Validation endpoint returns 503

**Check:**
- Backend server running?
- User authenticated?
- Image file valid?

**Solution:**
```bash
# Check server health
curl http://localhost:3000/health

# Test with valid session
# (Get session token from mobile app developer tools)
```

### Issue 3: Body coverage always "uncertain"

**Check backend logs:**
```
[groq-provider-rejection] {"status":400,"code":"json_validate_failed",...}
```

**Possible causes:**
- AI model returning wrong schema
- Validation too strict

**Solution:**
- Check if mock fixture was updated (see mockAnswers.ts)
- Verify schema matches what AI returns

### Issue 4: TypeScript compilation errors

**Check:**
```bash
npx tsc --noEmit
```

**Common fixes:**
- Missing fields in mockAnswers.ts
- Type mismatches in validation functions
- Import errors

**Solution:**
- Follow TypeScript error messages
- Check CostumeAnalysis interface matches schema

---

## 📈 Success Metrics

### Before Implementation (Baseline)
- Attire analysis success rate: ~70%
- Average "Try again" per successful upload: 2-3 times
- User frustration: High
- Fallback strategy: None

### After Implementation (Target)
- Attire analysis success rate: **95%+**
- Average "Try again" per successful upload: **0-1 times**
- User frustration: **Low**
- Fallback strategy: **6 API keys, 2 providers**

### How to Measure

**Track in backend:**
```typescript
// Add metrics logging in providerRouter.ts
let successCount = 0;
let fallbackCount = 0;
let totalAttempts = 0;

// After each request:
totalAttempts++;
if (result.ok) successCount++;
if (attemptedFallback) fallbackCount++;

console.log(`Success rate: ${(successCount/totalAttempts*100).toFixed(1)}%`);
console.log(`Fallback rate: ${(fallbackCount/totalAttempts*100).toFixed(1)}%`);
```

**Track in mobile:**
```typescript
// Count user retries
let userRetries = 0;
onRetry = () => { userRetries++; }

// Log on success
if (success) {
  console.log(`Analysis succeeded after ${userRetries} retries`);
}
```

---

## 🔍 Debugging Commands

### 1. Check Provider Logs
```bash
# Watch backend logs in real-time
cd forgemind-backend
npm run dev | grep -E '\[provider-router\]|\[groq-provider\]|\[gemini\]'
```

### 2. Test Specific API Key
```bash
# Test Gemini Key 1
FORGEMIND_VLM_API_KEY="AQ.Ab8RN6..." npm run dev

# Test Groq Key 2
GROQ_API_KEY="gsk_CVLScYt..." FORGEMIND_AI_PROVIDER=groq FORGEMIND_GROQ_ENABLED=true npm run dev
```

### 3. Simulate Failures
```typescript
// In providerRouter.ts, force failure for testing:
if (process.env.TEST_FORCE_FAILURE === 'primary') {
  result = { ok: false, code: 'invalid_response', meta: {...} };
}
```

### 4. Check Validation Logic
```bash
npx tsx scripts/test-body-validation.ts
```

### 5. Inspect AI Response
```bash
# Enable debug logging in costumeAnalysis.ts
console.log('[costume-analysis] Raw AI response:', JSON.stringify(result, null, 2));
```

---

## 📝 Test Report Template

```markdown
## Test Session Report

**Date:** [DATE]
**Tester:** [NAME]
**Duration:** [TIME]

### Environment
- Backend version: [GIT COMMIT]
- Mobile version: [GIT COMMIT]
- API Keys tested: [Gemini-1, Gemini-2, Groq-1, ...]

### Test Results

#### Scenario 1: Happy Path
- Status: ✅ PASS / ❌ FAIL
- Success rate: X/Y attempts
- Average latency: X seconds
- Notes: [OBSERVATIONS]

#### Scenario 2: Fallback
- Status: ✅ PASS / ❌ FAIL
- Fallback triggered: Yes/No
- Provider used: Gemini-2 / Groq-1 / etc.
- Notes: [OBSERVATIONS]

#### Scenario 3: Body Validation
- Status: ✅ PASS / ❌ FAIL
- Validation accuracy: [OBSERVATIONS]
- Missing parts detected correctly: Yes/No
- Notes: [OBSERVATIONS]

### Issues Found
1. [ISSUE DESCRIPTION]
   - Severity: High/Medium/Low
   - Reproduction steps: [STEPS]
   - Expected: [EXPECTED]
   - Actual: [ACTUAL]

### Recommendations
- [RECOMMENDATION 1]
- [RECOMMENDATION 2]

### Overall Assessment
- Ready for production: ✅ YES / ⚠️ WITH FIXES / ❌ NO
- Estimated success rate improvement: +X%
```

---

## 🚀 Next Steps After Testing

### If tests pass ✅

1. **Deploy to staging**
   ```bash
   git add .
   git commit -m "feat: Add body validation & multi-key fallback"
   git push origin feature/body-validation
   ```

2. **Monitor metrics** for 24-48 hours
   - Success rate
   - Fallback frequency
   - User complaints

3. **Implement mobile UI** (optional but recommended)
   - BodyCoverageWarningModal
   - PhotoValidationService
   - Update upload screens

4. **Document for users**
   - Update help docs
   - Add photo tips in app
   - Create FAQ entries

### If tests reveal issues ⚠️

1. **Document issues** with reproduction steps
2. **Prioritize fixes** (blocking vs. non-blocking)
3. **Re-test after fixes**
4. **Update implementation** as needed

---

## 📞 Support

**Questions or issues?**
- Check `docs/IMAGE_VALIDATION_AND_API_ANALYSIS.md` for full details
- Review backend logs for specific error codes
- Test with known-good images from `eval_images/` dataset

**Common files to check:**
- `forgemind-backend/src/ai/providerRouter.ts` - Fallback logic
- `forgemind-backend/src/utils/bodyValidation.ts` - Validation rules
- `forgemind-backend/src/ai/costumeRouter.ts` - API endpoints
- `forgemind-backend/.env` - API keys configuration
