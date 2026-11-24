# Marketplace 403 Error - Root Cause and Fix

**Error**: `[MarketplaceApi] server replied 403 for http://localhost:3000/marketplace/listings: Your Marketplace access is not verified yet`

**Location**: `forgemind-mobile/src/navigation/MarketplaceStackNavigator.tsx:68`

---

## Root Cause

The backend marketplace authorization check (`isVerifiedMarketplaceUser`) requires **TWO conditions**:

```typescript
// src/marketplace/rules.ts lines 163-169
export function isVerifiedMarketplaceUser(caller: {
  verification_status: string;
  marketplace_role: MarketplaceRole;
}): boolean {
  return caller.verification_status === VERIFIED_STATUS && caller.marketplace_role !== null;
}
```

**Required**:
1. `verification_status = 'verified'`  ✓ (user has this)
2. `marketplace_role !== null`        ✗ (user is missing this)

**Current test user has**:
- `verification_status` = 'verified'
- `is_holder_verified` = true  
- `is_cosplayer` = true
- `marketplace_role` = **NULL** ← THIS IS THE PROBLEM

---

## Fix Options

### Option 1: Set marketplace_role in Database (Quick Fix)

```sql
-- Update your test user to have marketplace access
UPDATE users 
SET marketplace_role = 'both'  -- or 'buyer' or 'seller'
WHERE email = 'your-test-email@example.com';
```

**Valid marketplace_role values** (from `users` table schema):
- `'buyer'` - Can browse listings, make trade offers
- `'seller'` - Can create sell/commission listings
- `'both'` - Full marketplace access (recommended for testing)
- `NULL` - No marketplace access (current state)

### Option 2: Use /auth/register with marketplace_role (Proper Flow)

When registering a new user, include `marketplace_role` in the request:

```typescript
// During registration
const response = await fetch(`${API}/auth/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'TestPass123!',
    display_name: 'Test User',
    base_body_selection: 'male',
    is_cosplayer: true,
    marketplace_role: 'both',  // ← Add this
    // ... other fields
  }),
});
```

### Option 3: Skip Marketplace Verification for Development (NOT RECOMMENDED)

Temporarily bypass the check in `src/marketplace/listingsRouter.ts`:

```typescript
// DEVELOPMENT ONLY - DO NOT COMMIT
function requireVerified(caller: MarketplaceCaller, res: Response): boolean {
  if (process.env.NODE_ENV === 'development') return true; // ← Add this line
  if (isVerifiedMarketplaceUser(caller)) return true;
  res.status(403).json({
    error: 'forbidden',
    message: 'Your Marketplace access is not verified yet',
  });
  return false;
}
```

⚠️ **DO NOT use Option 3** - it breaks authorization in dev environment

---

## Recommended Solution

**Use Option 1** for existing test users:

```bash
# Connect to database
psql -U forgemind_app -d forgemind_dev

# Update test user
UPDATE users 
SET marketplace_role = 'both'
WHERE email LIKE '%test%' OR display_name LIKE '%test%';

# Verify
SELECT email, verification_status, marketplace_role, is_holder_verified 
FROM users 
WHERE email LIKE '%test%';
```

Expected output after fix:
```
      email            | verification_status | marketplace_role | is_holder_verified
-----------------------+---------------------+------------------+-------------------
 test@example.com      | verified            | both             | t
```

---

## Why This Happened

The seed data / test user creation scripts set:
- `verification_status = 'verified'` ✓
- `is_holder_verified = true` ✓
- `is_cosplayer = true` ✓

But **did NOT set**:
- `marketplace_role` (defaults to NULL)

This is correct for users who haven't requested marketplace access, but test users need it explicitly set.

---

## Verification After Fix

1. Restart the mobile app
2. Navigate to Marketplace tab
3. Should load listings successfully
4. Check logs - no 403 errors

If still getting 403:
- Verify user's session is fresh (logout + login)
- Check database: `SELECT marketplace_role, verification_status FROM users WHERE email = 'your-email';`
- Confirm backend is using the updated database row

---

## Related Files

- Authorization check: `forgemind-backend/src/marketplace/rules.ts`
- Marketplace router: `forgemind-backend/src/marketplace/listingsRouter.ts`
- Users schema: `forgemind-backend/migrations/001_domain_1_identity_auth.js`
- Mobile navigation: `forgemind-mobile/src/navigation/MarketplaceStackNavigator.tsx`

---

## For Production

In production, `marketplace_role` should be set through:
1. User requests marketplace access during registration
2. Head Organizer reviews and approves
3. Approval sets `marketplace_role` and `verification_status = 'verified'`

For testing, we bypass the approval flow by setting both values directly in the database.
