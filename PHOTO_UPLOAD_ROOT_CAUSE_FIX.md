# Photo Upload Root Cause Analysis & Fix

## Problem
Photo upload was failing with error: `{"success":false,"error":"Failed to upload photo. Please try again.","errorCode":"server"}`

## Root Cause
The backend was missing the `API_BASE_URL` environment variable. When it processed photo uploads successfully and returned the photo URL, it defaulted to `http://localhost:3000/uploads/...` instead of using the actual LAN IP address.

On a mobile device, `localhost` refers to the device itself, not the backend server. So when the app tried to display the uploaded photo, it couldn't reach it.

### Evidence
1. **Backend log** showed server running at: `http://192.168.254.168:3000`
2. **Photo upload endpoint** (`src/inventory/photosRouter.ts` line 68) had fallback:
   ```typescript
   const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
   ```
3. **Backend .env** file was missing `API_BASE_URL` variable
4. Mobile app correctly uses `http://192.168.254.168:3000` but received photo URLs with `localhost`

## The Fix
Added `API_BASE_URL` to backend `.env` file:

```env
# Base URL for photo uploads (must match actual server address for mobile access)
API_BASE_URL=http://192.168.254.168:3000
```

## What Changed
- **Before**: Backend returned `http://localhost:3000/uploads/owned-items/xxx.jpg`
- **After**: Backend returns `http://192.168.254.168:3000/uploads/owned-items/xxx.jpg`

## Services Status
✅ Backend (Express): UP on 0.0.0.0:3000
✅ Flask AI: UP on 127.0.0.1:5000  
✅ Metro: UP on :::8081
✅ PostgreSQL: UP on :::5432

## Testing Instructions
1. Open the mobile app
2. Navigate to owned item details
3. Tap "Add Photo"
4. Select a photo
5. Photo should upload and display successfully

## Note for Production/Network Changes
If your computer's IP address changes (different WiFi network, DHCP renewal), you must:
1. Update `API_BASE_URL` in `forgemind-backend/.env`
2. Restart the backend server

The correct IP is shown in backend startup logs as "phone / LAN: http://xxx.xxx.xxx.xxx:3000"
