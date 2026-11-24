# Marketplace Listing Creation - Root Cause Analysis & Fix

**Date**: October 21, 2026  
**Status**: ✅ ISSUES IDENTIFIED AND FIXED

## Issues Found

### 1. MarketplaceStackNavigator Text Node Error ✅ FIXED

**Error**: `Unexpected text node: . A text node cannot be a child of a <View>.`

**Root Cause**: Improper indentation/whitespace between `<Stack.Navigator>` opening tag and first `<Stack.Screen>` child created text nodes.

**Fix**: Corrected indentation in `forgemind-mobile/src/navigation/MarketplaceStackNavigator.tsx`

### 2. 400 Bad Request When Creating Listing ✅ ROOT CAUSE IDENTIFIED

**Error from server**: `"Please check your information and try again."`

**Actual backend errors**:
1. **Field name mismatch**: Mobile sends `transaction_type`, backend expects `post_type`
   - ✅ Already handled by `toServerPostType()` mapping function
   
2. **Category-Post Type Mismatch**: User selected **wrong category** for their item
   - Screenshot shows: Category = "Commissions & Crafting Services"  
   - This category **ONLY accepts `commission` posts**, NOT `sell` posts
   - User is trying to sell a wig, which should be in:
     - "Wigs" category
     - "Costumes & Cosplay" category  
     - "Props & Accessories" category

**Backend validation**:
```
"Commissions & Crafting Services only accepts commission posts"
```

## Category-to-Post-Type Rules (from backend)

| Category | Allowed Post Types |
|----------|-------------------|
| Wigs | sell, trade |
| Costumes & Cosplay | sell, trade |
| Props & Accessories | sell, trade |
| Materials & Fabric | sell, trade |
| Makeup & Contacts | sell, trade |
| Photography Services | commission |
| Commissions & Crafting Services | commission |

## The Real Problem

**The mobile app does NOT show users which transaction types are allowed for each category.**

When a user:
1. Selects "Commissions & Crafting Services" category (meant for service providers)
2. Selects "Buy" transaction type (meaning they want to SELL an item)
3. Tries to submit

The backend correctly rejects it because you can't sell physical items in a services category.

## Solutions Needed

### Option 1: Dynamic Transaction Type Filtering (RECOMMENDED)

When user selects a category, automatically:
- Filter the available transaction type buttons
- Show only compatible types
- Disable incompatible types with explanation

### Option 2: Clear Validation Message

Show the actual backend error message:
- "Commissions & Crafting Services only accepts commission posts"
- "Please choose a different category or transaction type"

### Option 3: Category Descriptions

Add helper text under each category chip:
- "Commissions & Crafting Services (Services only)"
- "Wigs (Physical items)"

## Test Results

### Successful Listing Creation

```json
{
  "title": "Asta Wig Black Clover",
  "description": "Its a good quality wig. golden wig Asta Wig Black Clover",
  "category": "Costumes & Cosplay",  ← CORRECT CATEGORY
  "post_type": "sell",
  "price": 500,
  "condition": "new"
}
```

✅ Response: 201 Created

### Failed Listing Creation  

```json
{
  "category": "Commissions & Crafting Services",  ← WRONG FOR PHYSICAL ITEM
  "post_type": "sell"
}
```

❌ Response: 400 Bad Request - "Commissions & Crafting Services only accepts commission posts"

## Recommendation

Implement **Option 1** - Dynamic filtering of transaction types based on selected category.

This will:
- Prevent invalid combinations at the UI level
- Provide instant feedback
- Match backend rules exactly
- Improve user experience

The implementation should:
1. Define category-to-post-type mapping in mobile constants
2. Filter transaction type buttons when category changes
3. Auto-select first available type if current selection becomes invalid
4. Show helper text: "Available for this category: Sell, Trade"

## Current State

- ✅ Backend validation is CORRECT and WORKING
- ✅ Mobile app sends data correctly
- ❌ Mobile app doesn't guide users to valid combinations
- ❌ Generic error message hides the real validation issue

## Files Modified

1. `forgemind-mobile/src/navigation/MarketplaceStackNavigator.tsx` - Fixed text node error
