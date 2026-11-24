# Marketplace 403 Fix - Testing Checklist

## ✅ COMPLETED

### Backend Fix
- [x] Identified root cause: Seeded users have disabled password hash (`!SEED_ACCOUNT_CANNOT_AUTHENTICATE`)
- [x] Created script to fix `momo@gmail.com` password
- [x] Updated password to proper bcrypt hash
- [x] Verified database state: `verification_status='verified'` + `marketplace_role='both'`
- [x] Tested backend login endpoint: ✅ 200 OK
- [x] Tested marketplace listings endpoint: ✅ 200 OK (5 listings returned)

### Test Credentials
```
Email: momo@gmail.com
Password: password123
```

## 🧪 MOBILE APP TESTING REQUIRED

### Step 1: Login Test
1. Open ForgeMind mobile app
2. Go to Login screen
3. Enter credentials:
   - Email: `momo@gmail.com`
   - Password: `password123`
4. **Expected Result**: Login successful, user profile loads
5. **Verify**: User data shows marketplace_role = "both"

### Step 2: Marketplace Access Test
1. After logging in, navigate to Marketplace tab
2. **Expected Result**: Marketplace screen loads without 403 error
3. **Expected Result**: 5 listings display:
   - Luck Voltia Wig (₱900)
   - Custom costume creation and tailoring (₱500/hr)
   - Professional photo shoot (₱500/hr)
   - Sakura costume (₱100)
   - Gunshot prop (₱100)

### Step 3: Marketplace Features Test
1. **Browse listings**: Scroll through all listings
2. **View listing details**: Tap on a listing
3. **Search/Filter**: Test search and category filters
4. **Seller profile**: View seller information
5. **Create listing** (if momo has seller role): Test posting a new item

## 🐛 KNOWN ISSUES

### 1. Seeded Users Cannot Login (BY DESIGN)
**Issue**: Users created by the seed script have password_hash set to `!SEED_ACCOUNT_CANNOT_AUTHENTICATE`

**Why**: Seeded users are READ-ONLY data fixtures for testing database queries, not for authentication

**Solutions**:
- **Recommended**: Use the registration flow to create new users
- **Quick Fix**: Run `scripts/fix_momo_password.mjs` for specific users
- **Not Recommended**: Modify seed script to include real passwords (security risk)

### 2. M1e HTTP Tests Incomplete (62.5% Coverage)
**Issue**: HTTP test script created in M1e Step 6 failed at login (0/6 tests completed)

**Root Cause**: Same issue - seeded test users cannot authenticate

**Status**: Not blocking marketplace testing, but needs separate fix

**To Fix**: Update `scripts/m1_http_test.mjs` to hash passwords properly during user creation

### 3. Database Password Exposed in Git History
**Issue**: `DB_PASSWORD` was committed to git history (docs/H1_SECRETS_TO_ROTATE.md)

**Commits**: c3a91e7 (added) to a1c030e (removed) - 6 days exposure

**Action Required**: Rotate database password after testing complete

### 4. Cross-Device Inventory Sync Missing
**Issue**: `owned_attire` table only has `user_id`, no device sync mechanism

**Impact**: Items owned on one device won't appear on another device

**Status**: Documented in docs/M2_INVENTORY_OWNERSHIP_ANALYSIS.md

**Blocker**: User must manually sync or backend API needed

## 📱 MOBILE APP RESTART INSTRUCTIONS

If the mobile app still shows 403 error after backend fix:

### Option 1: Clear App Data (Recommended)
```bash
# For Expo Go
1. Close the app completely
2. Clear Expo Go cache
3. Restart Expo Go
4. Reload the app
```

### Option 2: Force Re-login
```bash
1. Open app
2. Go to Settings/Profile
3. Tap "Logout"
4. Login again with momo@gmail.com / password123
```

### Option 3: Clear AsyncStorage
The app stores session tokens in AsyncStorage. If cached token doesn't include marketplace_role, logout/login will fetch fresh data.

## 🔍 DEBUGGING TIPS

### If 403 Error Persists:

#### Check 1: Backend is Running
```bash
curl http://localhost:3000/health
# Expected: {"status":"ok"}
```

#### Check 2: Login Returns Marketplace Role
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"momo@gmail.com","password":"password123"}'
# Check response includes: "marketplace_role":"both"
```

#### Check 3: Session Token is Valid
```bash
# Use token from login response
curl http://localhost:3000/marketplace/listings \
  -H "Authorization: Bearer {your_token_here}"
# Expected: 200 OK with listings array
```

#### Check 4: Mobile App API Configuration
File: `forgemind-mobile/src/config/api.ts`
```typescript
// Ensure API_BASE_URL points to running backend
export const API_BASE_URL = 'http://localhost:3000';
```

#### Check 5: Network Inspector (React Native Debugger)
1. Enable network inspector in app
2. Watch for API calls to /marketplace/listings
3. Check request headers include Authorization token
4. Check response status and body

## ✨ SUCCESS CRITERIA

Marketplace 403 fix is COMPLETE when:
- [x] Backend returns 200 OK for /marketplace/listings (DONE)
- [ ] Mobile app displays marketplace listings without 403 error
- [ ] User can browse all 5 seeded listings
- [ ] User can view listing details
- [ ] Search/filter functions work
- [ ] No console errors related to marketplace access

## 📋 NEXT STEPS AFTER TESTING

1. **If marketplace works**: 
   - Document test results
   - Review ForgeMind_Build_Approach.pdf for marketplace outline
   - Complete marketplace feature checklist

2. **If 403 persists**:
   - Capture network logs from mobile app
   - Check if session token includes marketplace_role
   - Verify mobile app is hitting correct backend URL
   - Check for caching issues in mobile app

3. **Production Readiness**:
   - Fix M1e HTTP tests (update password hashing)
   - Rotate database password (H1_SECRETS_TO_ROTATE.md)
   - Implement cross-device inventory sync
   - Complete remaining 37.5% of M1e verification tasks

## 📄 RELATED DOCUMENTATION

- `MARKETPLACE_403_FIX_COMPLETE.md` - Full root cause analysis
- `docs/M1E_FINAL_STATUS.md` - M1e verification summary (62.5% complete)
- `docs/H1_SECRETS_TO_ROTATE.md` - Security issues to address
- `docs/M2_INVENTORY_OWNERSHIP_ANALYSIS.md` - Cross-device sync design
- `scripts/fix_momo_password.mjs` - Password fix script (COMPLETED)

---

**Status**: Backend fix COMPLETE ✅  
**Next**: Test mobile app marketplace access  
**Last Updated**: October 21, 2026
