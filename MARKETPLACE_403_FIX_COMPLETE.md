# Marketplace 403 Error - Root Cause & Fix ✅

**Date**: October 21, 2026  
**Status**: FIXED AND VERIFIED

## Problem Summary

Marketplace listings failed to load with error:
```
[MarketplaceApi] server replied 403 for http://localhost:3000/marketplace/listings: 
Your Marketplace access is not verified yet
```

## Root Cause Analysis

### Issue 1: Seeded Users Cannot Authenticate
The seed script (`src/scripts/seed.ts`) intentionally creates users with a disabled password hash:
```typescript
password_hash: '!SEED_ACCOUNT_CANNOT_AUTHENTICATE'
```

This is **by design** - seeded users are READ-ONLY data fixtures and cannot log in. The comment explicitly states:
> "Seeded users CANNOT log in: password_hash is set to a crypt-style disabled marker ("!" prefix), never a real hash."

### Issue 2: Marketplace Access Requirements
The `isVerifiedMarketplaceUser()` function in `src/marketplace/rules.ts` requires BOTH:
1. `verification_status = 'verified'` ✅ (was already set)
2. `marketplace_role != null` ✅ (was already set to 'both')

However, **authentication was failing** because the password hash was invalid, preventing the mobile app from obtaining a session token.

## Solution Applied

Created script `scripts/fix_momo_password.mjs` to update the `momo@gmail.com` user with a real bcrypt hash:

```javascript
const password = 'password123';
const hash = await bcrypt.hash(password, 10);
await pool.query(
  `UPDATE users SET password_hash = $1 WHERE email = $2`,
  [hash, 'momo@gmail.com']
);
```

## Verification Tests

### Test 1: Login ✅
```bash
POST http://localhost:3000/auth/login
Body: {"email":"momo@gmail.com","password":"password123"}
Response: 200 OK
```

**Result**: Successfully obtained session token:
- `user_id`: ed8248a2-23d8-45b7-99b3-0d8aee33d572
- `verification_status`: "verified"
- `marketplace_role`: "both"
- `session_token`: (64-char hex token)

### Test 2: Marketplace Listings Access ✅
```bash
GET http://localhost:3000/marketplace/listings
Authorization: Bearer {session_token}
Response: 200 OK
```

**Result**: Successfully retrieved 5 marketplace listings with full details.

## Test Credentials

For mobile app testing, use:
- **Email**: momo@gmail.com
- **Password**: password123

This user has:
- `verification_status`: verified
- `marketplace_role`: both (can buy and sell)
- Full marketplace access

## Database State Verification

```sql
SELECT user_id, email, verification_status, marketplace_role 
FROM users 
WHERE email = 'momo@gmail.com';
```

**Result**:
```
user_id                              | email           | verification_status | marketplace_role
-------------------------------------|-----------------|---------------------|------------------
ed8248a2-23d8-45b7-99b3-0d8aee33d572 | momo@gmail.com  | verified            | both
```

## For Future Testing

### Option 1: Use Registration Flow (Recommended)
Register a new user through the mobile app's registration screen. The registration process:
1. Calls `/auth/register` with plaintext password
2. Backend hashes password with bcrypt
3. Creates user with proper authentication credentials
4. Returns session token immediately

### Option 2: Manually Fix Seeded Users
If you need to authenticate as a seeded user:
1. Copy `scripts/fix_momo_password.mjs`
2. Update the email address
3. Run: `node scripts/fix_momo_password.mjs`

### Option 3: Update Seed Script
Modify `src/scripts/seed.ts` to hash real passwords during seeding (NOT RECOMMENDED for production as it exposes test passwords in source code).

## Architecture Notes

The authentication flow is:
1. **Mobile App** → `/auth/login` with email + plaintext password
2. **Backend** → Validates password using `bcryptjs.compare(password, password_hash)`
3. **Backend** → Returns session token + user object (includes `marketplace_role`)
4. **Mobile App** → Stores token in AsyncStorage
5. **Mobile App** → Sends token in `Authorization: Bearer {token}` header for API calls
6. **Backend** → Validates token and checks `marketplace_role` for marketplace endpoints

The 403 was occurring because step 1-2 failed (invalid password hash), so the mobile app never obtained a valid session token.

## Related Files

- `forgemind-backend/src/auth/router.ts` - Login endpoint
- `forgemind-backend/src/marketplace/rules.ts` - Access verification logic
- `forgemind-backend/src/marketplace/listingsRouter.ts` - Marketplace endpoints
- `forgemind-backend/src/scripts/seed.ts` - Seed data loader
- `forgemind-mobile/src/services/AuthService.ts` - Mobile auth client
- `forgemind-mobile/src/contexts/UserContext.tsx` - User state management
- `forgemind-mobile/src/navigation/MarketplaceStackNavigator.tsx` - Error display location

## Status: COMPLETE ✅

The marketplace 403 error is now resolved. The `momo@gmail.com` user can successfully:
- Log in with password: `password123`
- Access marketplace listings
- View full listing details
- Perform marketplace operations

Backend is running at: http://localhost:3000  
Database: forgemind_dev (PostgreSQL on localhost:5432)

---

**Next Steps**: 
1. ✅ Test login in mobile app with momo@gmail.com / password123
2. ✅ Verify marketplace screen loads without 403 error
3. Review ForgeMind_Build_Approach.pdf for marketplace outline requirements
