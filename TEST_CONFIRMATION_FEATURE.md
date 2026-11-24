# Testing Two-Party Confirmation Feature

## Quick Test Guide

### ✅ What You Have:
- Backend running on port 3000
- Test accounts:
  - `momo@gmail.com` / `password123`
  - `ahruy@gmail.com` / `password123`

### 🧪 Test Steps:

#### 1. Check if Migration Ran
The backend said "No migrations to run" which likely means migration 026 either already ran or the system doesn't recognize it needs to run.

**To verify the feature is ready:**
```powershell
# Test the new confirm endpoint exists
curl http://localhost:3000/marketplace/offers/test-offer-id/confirm -X POST
# Should return 401 (unauthorized) not 404 (not found)
```

#### 2. Test the Full Flow

**Option A: Using the Mobile App (Best)**
1. Start the mobile app
2. Login as `ahruy@gmail.com` / `password123` (seller)
3. Create a listing with an item
4. Login as `momo@gmail.com` / `password123` (buyer) on another device/account
5. Make a purchase offer on the listing
6. As seller (ahruy), accept the offer
7. **Check**: Status should be "Awaiting Confirmation" (not "Accepted")
8. **Both users should see**:
   - Confirmation status (who confirmed/not confirmed)
   - "Confirm Deal" button (buyer) or "Confirm Transfer" button (seller)
9. Click confirm for both users
10. **Verify**: Item should transfer from seller to buyer's inventory

**Option B: Using API Directly**
```powershell
# 1. Login as seller
$sellerLogin = Invoke-RestMethod -Uri "http://localhost:3000/auth/login" -Method POST -Body (@{email="ahruy@gmail.com"; password="password123"} | ConvertTo-Json) -ContentType "application/json"
$sellerToken = $sellerLogin.token

# 2. Check if seller has any listings
$listings = Invoke-RestMethod -Uri "http://localhost:3000/marketplace/listings" -Headers @{Authorization="Bearer $sellerToken"}

# 3. Login as buyer
$buyerLogin = Invoke-RestMethod -Uri "http://localhost:3000/auth/login" -Method POST -Body (@{email="momo@gmail.com"; password="password123"} | ConvertTo-Json) -ContentType "application/json"
$buyerToken = $buyerLogin.token

# 4. Create offer (use a listing_id from step 2)
$offer = Invoke-RestMethod -Uri "http://localhost:3000/marketplace/offers" -Method POST -Headers @{Authorization="Bearer $buyerToken"} -Body (@{listing_id="<listing_id>"; offer_type="purchase"; offered_price=1000} | ConvertTo-Json) -ContentType "application/json"

# 5. Seller accepts offer
$accepted = Invoke-RestMethod -Uri "http://localhost:3000/marketplace/offers/$($offer.offer_id)/accept" -Method POST -Headers @{Authorization="Bearer $sellerToken"} -ContentType "application/json"

# Check status - should be "awaiting_confirmation"
Write-Host "Status: $($accepted.status)"

# 6. Buyer confirms
$buyerConfirm = Invoke-RestMethod -Uri "http://localhost:3000/marketplace/offers/$($offer.offer_id)/confirm" -Method POST -Headers @{Authorization="Bearer $buyerToken"} -ContentType "application/json"

# 7. Seller confirms  
$sellerConfirm = Invoke-RestMethod -Uri "http://localhost:3000/marketplace/offers/$($offer.offer_id)/confirm" -Method POST -Headers @{Authorization="Bearer $sellerToken"} -ContentType "application/json"

# Check final status - should be "completed"
Write-Host "Final Status: $($sellerConfirm.status)"
```

### 🔍 What to Look For:

**Success Indicators:**
- ✅ After accept: status is `"awaiting_confirmation"` (not `"accepted"`)
- ✅ New fields appear: `proposer_confirmed_at`, `recipient_confirmed_at`
- ✅ After both confirm: status becomes `"completed"`
- ✅ Item `user_id` changes in database from seller to buyer
- ✅ `inventory_item_history` has a new record

**If Something's Wrong:**
- ❌ Status stays `"accepted"` after seller accepts → Migration didn't run
- ❌ 404 on `/confirm` endpoint → Backend didn't restart or code changes not loaded
- ❌ Item doesn't transfer → Check backend logs for errors

### 📝 Notes:

1. **Commission offers** should NOT use confirmation flow - they stay in "accepted" status
2. The confirmation is **idempotent** - calling confirm twice is safe
3. Only participants (buyer/seller) can confirm
4. Both must confirm before transfer happens

### 🐛 Troubleshooting:

**If migration didn't run:**
```powershell
cd forgemind-backend
# Check current migration file format
Get-Content migrations/026_offer_two_party_confirmation.js | Select-String "exports"

# Try running migration manually
npm run migrate up
```

**If backend has old code:**
```powershell
# Stop backend (find the process using port 3000)
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# Restart
npm run dev
```

**Check if columns exist:**
You'd need database access to run:
```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'structured_offers' 
AND column_name LIKE '%confirmed%';
```

---

## Current Status:

- ✅ Code changes: Complete
- ✅ Backend compilation: Success
- ⏳ Migration: Likely ran (said "No migrations to run")
- ⏳ Testing: Ready to test!

Try the test flow above and let me know what happens!
