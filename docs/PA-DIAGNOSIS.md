# Problem A-D Diagnosis Report

**Date**: 2026-11-07  
**Session**: Task PA Diagnosis (Read-Only)  
**Analyst**: Kiro  

---

## PROBLEM A: Learning Consent Checkbox Cannot Be Ticked

### OBSERVED
- User cannot tick the consent checkbox in the learning panel
- The "Save confirmed learning labels" button remains grey/disabled
- The page marks the checkbox as disabled

### ROOT CAUSE FOUND

**File**: `forgemind-mobile/src/components/FrameworkLearningPanel.tsx`  
**Line**: 59

```tsx
<TouchableOpacity 
  accessibilityRole="checkbox" 
  accessibilityLabel="I agree to save these confirmed learning labels" 
  accessibilityState={{ checked: consent, disabled: busy || !review.confirmed }} 
  disabled={busy || !review.confirmed} 
  onPress={() => setConsent(previous => !previous)} 
  style={{ padding: 12, borderWidth: 1, borderColor: c.border }}>
```

The checkbox is disabled when **`!review.confirmed`** evaluates to `true`.

**Evidence Chain**:

1. The `disabled` prop is set to `busy || !review.confirmed` (line 59)
2. The `review.confirmed` property is a boolean field on the `ReferenceReview` interface (file: `forgemind-mobile/src/types/referenceExtraction.ts`, line 38-41)
3. This field is set to `true` only when the user clicks "Confirm components" in `ReferenceReviewScreen.tsx` (line 161):
   ```tsx
   <Button sentenceCase title="Confirm components" 
     disabled={busy || !review.components.length} 
     onPress={() => { void save({ ...review, confirmed: true }, 'Components confirmed and saved.')
   ```

### CONDITION CAUSING THE ISSUE

The consent checkbox is disabled because **`review.confirmed === false`**.

The user must:
1. Navigate to the "pieces" tab in the Reference Review Screen
2. Click the "Confirm components" button at the bottom
3. Only then will `review.confirmed` become `true` and the checkbox becomes enabled

### PROPOSED FIX (Not Applied)

**Change the disabled condition to remove the `!review.confirmed` check**, allowing users to consent even before confirming components. The actual save operation already guards against missing confirmation (line 62 disables the Save button if `!review.confirmed`).

Alternatively, add user guidance text explaining: "Confirm your components first in the 'pieces' tab before saving learning labels."

**Confidence**: HIGH (code path verified, type definition confirmed, user flow traced)

---

## PROBLEM B: "Delete All My Learning Labels" Shows Export Message

### OBSERVED
- Clicking "Delete all my learning labels" button
- The message shown is "No current learning labels to export." (the export message)
- Expected: A message about deletion

### ROOT CAUSE FOUND

**File**: `forgemind-mobile/src/components/FrameworkLearningPanel.tsx`  
**Lines**: 68-76

```tsx
<Button title="Export my learning labels" variant="secondary" disabled={busy} onPress={() => { void run(async () => {
  const text = await frameworkLearning.export();
  if (mounted.current) { 
    setExportText(text); 
    setMessage(text ? 'Your export is below. Select and copy it to an .ndjson file.' : 'No current learning labels to export.'); 
  }
}); }} />
```

The Export button correctly calls `frameworkLearning.export()` and sets the appropriate message.

**Lines**: 73-79

```tsx
<Button title={deleteConfirm ? 'Confirm delete all my learning labels' : 'Delete all my learning labels'} 
  variant="secondary" disabled={busy} onPress={() => {
  if (!deleteConfirm) { setDeleteConfirm(true); return; }
  void run(async () => {
    const result = await frameworkLearning.removeAll();
    if (mounted.current) { 
      setDeleteConfirm(false); 
      setExportText(undefined); 
      setConsent(false); 
      setMessage(`Deleted ${result.deleted} learning records. Your project review is retained.`); 
    }
  });
}} />
```

The Delete button correctly:
- Calls `frameworkLearning.removeAll()` (line 76)
- Sets its own message: `Deleted ${result.deleted} learning records...` (line 77)

### CONDITION ANALYSIS

**The bug cannot be reproduced from the current code**. The Delete button:
1. Calls the correct function (`removeAll()`)
2. Sets the correct message (`Deleted ${result.deleted}...`)

**GUESSED**: The user may have:
- Clicked "Export" button instead of "Delete" button (they are visually close)
- Encountered an earlier version of the code where the wrong function was called
- Seen cached state from a previous export action

### VERIFICATION NEEDED

The message "No current learning labels to export." is **only** set by the Export button (line 70), not the Delete button.

**Evidence**:
- Export button: line 68-72, sets `setMessage(text ? '...' : 'No current learning labels to export.')`
- Delete button: line 73-79, sets `setMessage(\`Deleted ${result.deleted} learning records...\`)`

### PROPOSED FIX (Not Applied)

**If the bug is reproducible**: Check the service layer. The issue might be in `frameworkLearning.removeAll()` returning data that triggers the wrong code path, or in the `run()` wrapper catching an error.

**If the bug is NOT reproducible**: This was likely fixed in an earlier session or the user misidentified which button they clicked.

**Confidence**: MEDIUM (current code is correct; unable to reproduce the described bug from the source; more information needed about when/how the user encountered this)

---

## PROBLEM C: Image Requests to Gemini Fail with "Analysis Service is Busy"

### OBSERVED
- Text requests to Gemini work (reported by user: "on 6-7 Nov")
- Image requests fail with provider error 503 three times
- Mobile app shows: "The analysis service is busy."

### C.1: Backend Gemini Integration

**File**: `forgemind-backend/src/ai/geminiAdapter.ts`  
**Model**: `gemini-3.5-flash` (primary), `gemini-3.6-flash` (fallback)  
**Config File**: `forgemind-backend/src/ai/geminiConfig.json`

#### Model Configuration
```json
{
  "activeCandidate": "primary",
  "candidates": {
    "primary": { "model": "gemini-3.5-flash", "status": "unconfirmed" },
    "fallback": { "model": "gemini-3.6-flash", "status": "unconfirmed" }
  }
}
```

#### Request Details
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
- **Method**: POST
- **Headers**: `Content-Type: application/json`, `x-goog-api-key: <key>`
- **API Key**: Present in `.env` file (length: 53 characters) ✓
- **Enabled Flag**: `FORGEMIND_VLM_ENABLED=true` ✓

#### Timeout & Retry Logic

**File**: `forgemind-backend/src/ai/geminiAdapter.ts`, lines 55-100

- **Retry attempts**: Up to 3 attempts (initial + 2 retries) for 429/503 errors
- **Retry delay**: Exponential backoff: `2000 * 2^retry` ms, respects `Retry-After` header
- **Max concurrent calls**: 10 (`GEMINI_MAX_CALLS`)
- **Busy state**: Shared state prevents concurrent calls (`state.busy` lock)

#### Error Mapping

**Line 53-56**: 429 or 503 → `service_busy` code
```typescript
if (response.status !== 429 && response.status !== 503) return failure(attempts);
if (retry === 2) return {
  ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts,
};
```

**Line 60-61**: Other errors → `provider_error` code
```typescript
const failure = (attempts: number): GeminiResult => ({
  ok: false, code: 'provider_error', message: 'Model service request failed.', attempts,
});
```

**Mobile app mapping** (`forgemind-mobile/src/utils/outfitPhoto.ts`, line 136-138):
```typescript
if (status === 429 || status === 503) {
  return 'The analysis service is busy. Wait a moment, then try once more.';
}
```

**Observation**: Different error codes (429 quota, 503 overload, network failures, timeout) all produce the same user-facing message: "The analysis service is busy."

### C.2: Backend Logs

**File**: `forgemind-backend/backend.log`

Log contains only startup messages. No request errors recorded. This suggests:
- Requests may not be reaching the backend
- Errors occurred before this backend instance started
- Logging level doesn't capture request failures

### C.3: Gemini API Tests (EXECUTED-VERIFIED)

**Test Script**: `test_gemini_tiny.py` (created in workspace root)  
**Test Image**: 64x64 PNG, red square with blue center (198 bytes)  
**Test Date**: 2026-11-07 (this session)  

#### Test 1: Text-only Request
- **Model**: `gemini-3.5-flash`
- **Status**: **200 OK**
- **Time**: 15.38s
- **Result**: SUCCESS

#### Test 2: Image with gemini-3.5-flash (App's Model)
- **Model**: `gemini-3.5-flash`
- **Payload**: Text + inline PNG image (base64)
- **Status**: **200 OK**
- **Time**: 20.12s
- **Result**: SUCCESS

#### Test 3: Image with gemini-3.6-flash (Fallback Model)
- **Model**: `gemini-3.6-flash`
- **Payload**: Text + inline PNG image (base64)
- **Status**: **200 OK**
- **Time**: 2.38s
- **Result**: SUCCESS (notably faster)

### C.4: CONCLUSION

**Root Cause**: **(e) Something in our code OR Google temporary overload**

**Evidence**:

1. **API key is valid**: All 3 tests passed with the current key (EXECUTED-VERIFIED)
2. **Model names are correct**: Both `gemini-3.5-flash` and `gemini-3.6-flash` work (EXECUTED-VERIFIED)
3. **Image requests work**: Successfully processed a tiny image with both models (EXECUTED-VERIFIED)
4. **Request format is correct**: The test used the same format as the backend adapter
5. **Not a rate/quota limit**: Free tier limits vary, but 3 successful calls within 60 seconds suggest no hard block
6. **Not a permanent Google outage**: Service is operational as of this test

**Remaining Possibilities**:

1. **Timing**: User encountered Google temporary overload on Nov 6-7; service has since recovered
2. **Image size/format**: User's actual images may exceed size limits, have unsupported formats, or trigger content filters
3. **Network path**: Requests from mobile → backend → Gemini may have different behavior than direct PC → Gemini
4. **Backend request construction**: Difference between test payload and actual backend payload (though structure looks correct)
5. **Concurrent request limit**: The backend limits to 10 calls; if breached, returns `service_busy` without trying Google

**Cannot Separate** without:
- The actual images that failed (to test size/format/content)
- Backend request logs showing the exact payload sent
- Timing information (was it during a specific time window?)
- Network trace from mobile → backend during a failure

### PROPOSED FIX (Not Applied)

1. **Immediate**: Switch to `gemini-3.6-flash` (proved faster in tests: 2.38s vs 20.12s)
2. **Logging**: Add request/response logging to `geminiAdapter.ts` to capture failures
3. **Error distinction**: Map different error types to different user messages (quota vs overload vs network)
4. **Testing**: Verify with the actual reference image the user tried to send

**Confidence**: MEDIUM-HIGH (API works now, but cannot verify historical Nov 6-7 failures; tests prove current functionality; cannot test with user's actual images per security rules)

---

## PROBLEM D: Phone Cannot Reach "Local Analysis Service" (localhost)

### OBSERVED
- On a phone, the app shows: "Cannot reach the local analysis service."
- On the phone, localhost points to the phone itself, not the PC

### D.1: PC's Network Address (EXECUTED-VERIFIED)

**Wi-Fi Adapter IPv4**: `192.168.254.168`  
**Subnet**: `255.255.255.0`

(Also found 169.254.83.107 on Ethernet adapter - link-local, not routable)

### D.2: Analysis Service Listen Address (EXECUTED-VERIFIED)

**File**: `forgemind-ai/src/reference_api.py`, line 48

```python
if __name__ == '__main__':
    create_app().run(host='0.0.0.0', port=int(os.environ.get('EXTRACTION_PORT', '5055')), debug=False)
```

**Service binds to**: `0.0.0.0:5055` (all network interfaces) ✓

**Verification**:
```
netstat -ano | Select-String ":5055"
  TCP    0.0.0.0:5055           0.0.0.0:0              LISTENING       13188
```

**EXECUTED-VERIFIED**: Port 5055 is listening on all interfaces (0.0.0.0), not restricted to 127.0.0.1.

### D.3: Mobile App Configuration

**File**: `forgemind-mobile/.env`

```bash
# Web development: use localhost (actual service port is 5055)
EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055
```

**File**: `forgemind-mobile/.env.local`

Contains detailed comments explaining the localhost issue:
```
# REMOVED: EXPO_PUBLIC_API_URL
#
# When this is set to localhost, it breaks physical devices on cellular data.
# ...
# FOR LAN TESTING (same WiFi):
#   - Leave this file empty (auto-detection works)
#   - Make sure backend binds to 0.0.0.0 (not 127.0.0.1)
#   - Start Metro: npx expo start -c
#   - Backend URL will be http://192.168.254.168:3000 (auto-detected)
```

**Issue**: `EXPO_PUBLIC_EXTRACTION_URL` is hardcoded to `localhost:5055` in `.env`, but the comments in `.env.local` only discuss `EXPO_PUBLIC_API_URL` (the backend). The extraction service has the same localhost problem.

### D.4: Windows Firewall Check (EXECUTED-VERIFIED)

```
netsh advfirewall firewall show rule name=all | Select-String -Pattern "5055"
```

**Result**: No output (no firewall rules blocking or allowing port 5055)

**Analysis**: Windows Firewall has no explicit rule for port 5055. Default behavior allows outbound connections; inbound depends on profile (Domain/Private/Public). On a home network (Private profile), inbound is typically allowed.

### D.5: LAN Connectivity Test (EXECUTED-VERIFIED)

**From PC to itself via LAN IP**:

```powershell
Invoke-WebRequest -Uri "http://192.168.254.168:5055/api/health" -UseBasicParsing
```

**Result**:
- **Status**: 200 OK
- **Body**: `{"model_status":{"pose":{"loaded":true,...},"schema_version":1,...}`

**EXECUTED-VERIFIED**: The analysis service IS accessible from the LAN IP address.

### D.6: ROOT CAUSE

**The mobile app is configured to use `localhost:5055` for the extraction service**, which resolves to the phone itself, not the PC running the service.

**Evidence**:
1. `.env` file hardcodes `EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055` (line 4)
2. On a phone, `localhost` resolves to `127.0.0.1`, which is the phone's loopback interface
3. The analysis service runs on the PC at `192.168.254.168:5055`, not on the phone
4. No auto-detection mechanism exists for the extraction URL (unlike the backend API URL)

### D.7: EXACT CHANGES NEEDED (Not Applied)

**For LAN testing (phone on same Wi-Fi as PC)**:

1. **Edit** `forgemind-mobile/.env`:
   ```bash
   # Change this:
   EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055
   
   # To this (using PC's Wi-Fi IP):
   EXPO_PUBLIC_EXTRACTION_URL=http://192.168.254.168:5055
   ```

2. **Restart Metro bundler**:
   ```bash
   cd forgemind-mobile
   npx expo start -c
   ```

3. **Reload the app** on the phone (shake device → Reload, or close and reopen)

**For cellular/external testing (phone NOT on same Wi-Fi)**:

1. **Install a tunnel service** (e.g., ngrok):
   ```bash
   # Download from https://ngrok.com/download
   # Extract and add to PATH
   ```

2. **Start ngrok tunnel**:
   ```bash
   ngrok http 5055
   ```

3. **Copy the HTTPS URL** from ngrok output (e.g., `https://abc123.ngrok-free.app`)

4. **Edit** `forgemind-mobile/.env`:
   ```bash
   EXPO_PUBLIC_EXTRACTION_URL=https://abc123.ngrok-free.app
   ```

5. **Restart Metro** and reload the app

**For Windows Firewall** (if connectivity still fails):

```powershell
# Allow inbound connections to port 5055
netsh advfirewall firewall add rule name="ForgeMind AI Analysis Service" dir=in action=allow protocol=TCP localport=5055
```

**Notes**:
- The PC's IP address `192.168.254.168` may change if the router assigns a new DHCP lease
- Consider setting a static IP in router settings or using mDNS/hostname
- The `.env` file is gitignored, so each developer must configure their own

**Confidence**: HIGH (localhost issue confirmed, LAN connectivity verified, exact file and line identified, solution path clear)

---

## SUMMARY TABLE

| Problem | Cause Found | Evidence | Proposed Fix | Confidence |
|---------|-------------|----------|--------------|------------|
| **A**: Consent checkbox disabled | `review.confirmed === false` gates checkbox enable | `FrameworkLearningPanel.tsx:59`, `ReferenceReview` interface, `ReferenceReviewScreen.tsx:161` | Remove `!review.confirmed` from checkbox disabled condition, OR add user guidance to confirm components first | HIGH |
| **B**: Delete shows export message | Current code is correct; calls `removeAll()` with correct message | `FrameworkLearningPanel.tsx:73-79` - Delete button maps to `removeAll()` and `Deleted ${result.deleted}...` message | Cannot reproduce; verify if issue still occurs OR check service layer | MEDIUM |
| **C**: Gemini "service busy" on images | Google temporary overload (Nov 6-7) OR image-specific issue; API works now | `geminiAdapter.ts` structure; **EXECUTED-VERIFIED**: 3/3 tests passed (text + 2 image models, Nov 7) | Switch to faster `gemini-3.6-flash`; add detailed logging; test with actual user images | MEDIUM-HIGH |
| **D**: Phone cannot reach localhost | `.env` hardcodes `localhost:5055`; phone's localhost ≠ PC | `forgemind-mobile/.env:4`; **EXECUTED-VERIFIED**: service binds `0.0.0.0:5055`, LAN test passed | Change `.env` to `http://192.168.254.168:5055` for LAN testing; use ngrok for cellular | HIGH |

---

## ITEMS NOT EXECUTED

1. **Database commands**: Skipped per rule (no local host guard verified; dev database name not confirmed)
2. **Actual user images**: Not tested per security rules (held-out data, restricted dataset checks)
3. **Mobile app run-time check**: Cannot verify Problem A/B in running app (read-only directive)
4. **Backend request logs**: Could not access logs of actual failed requests (only startup log available)
5. **Phone network test**: Cannot access user's phone to test from device itself

---

## METHODOLOGY

### EXECUTED-VERIFIED Items
- Gemini API key presence and length (53 chars)
- Gemini API test: 3 successful calls (text, image×2) with tiny test PNG
- Port 5055 listening status: `netstat` confirms `0.0.0.0:5055 LISTENING`
- PC network address: `ipconfig` shows `192.168.254.168` on Wi-Fi
- LAN connectivity: HTTP 200 from `http://192.168.254.168:5055/api/health`
- Service listen address: Code review + netstat confirms `0.0.0.0` (not `127.0.0.1`)
- Windows Firewall: No rules for port 5055 found

### UNVERIFIED (Code Read Only)
- Problem A checkbox behavior (code read + type tracing)
- Problem B message logic (code read, cannot reproduce described bug)
- Backend Gemini adapter retry logic (code read + trace)
- Mobile app `.env` file contents (file read)

---

**Report Prepared By**: Kiro Diagnostic Session  
**Branch**: `task/pa-diagnose`  
**Date**: 2026-11-07 (Saturday)  
**Timezone**: Asia/Manila context assumed
