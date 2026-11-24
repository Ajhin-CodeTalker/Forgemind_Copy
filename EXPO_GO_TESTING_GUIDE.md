# CosForge System - Expo Go Testing Guide

## Overview
This document provides a **systematic testing checklist** for the CosForge mobile application using **Expo Go** as the testing medium. Follow this guide to verify all functionalities are working correctly on your Android device.

---

## Pre-Testing Setup

### 1. Install Expo Go
- Open Google Play Store on your Android device
- Search for "Expo Go"
- Install the official Expo Go app by Expo

### 2. Start All Required Services

**On your development machine (Windows):**

```powershell
# Terminal 1: Start Flask AI Service
cd forgemind-ai
.\venv\Scripts\python.exe src\api.py

# Terminal 2: Start Backend Server
cd forgemind-backend
npm run dev

# Terminal 3: Start Metro Bundler with Tunnel
cd forgemind-mobile
npx expo start --tunnel -c
```

### 3. Connect to Expo Go
- Open Expo Go on your Android device
- Scan the QR code displayed in Terminal 3
- Wait for the app to load (first load may take 1-2 minutes)

### 4. Verify Connection
- Check Terminal 3 for "Logs for your project will appear below" message
- Check Terminal 2 for successful database connection
- Ensure no red error screens appear on your device

---

## Testing Checklist

### A. Authentication Flow (Priority: CRITICAL)

#### A1. Registration
- [ ] **Navigate to Registration**
  - App opens to login screen
  - Tap "Create Account" or similar link
  
- [ ] **Test Cosplayer Registration**
  - Email: `test_cosplayer_[timestamp]@test.com`
  - Password: `Test1234!`
  - Username: `testcosplayer[number]`
  - Select role: "Cosplayer"
  - Tap "Register"
  - **Expected**: Success message, redirects to login
  - **Log Error If**: Error message appears, stays on registration screen

- [ ] **Test Client Registration**
  - Email: `test_client_[timestamp]@test.com`
  - Password: `Test1234!`
  - Username: `testclient[number]`
  - Select role: "Client"
  - Tap "Register"
  - **Expected**: Success message, redirects to login
  - **Log Error If**: Error message appears

- [ ] **Test Validation Errors**
  - Try registering with invalid email (no @)
  - Try short password (less than 6 chars)
  - Try duplicate email
  - **Expected**: Clear error messages for each case

#### A2. Login
- [ ] **Cosplayer Login**
  - Email: (use registered cosplayer email)
  - Password: (use registered password)
  - Tap "Login"
  - **Expected**: Navigates to Cosplayer Dashboard
  - **Log Error If**: Error message, stays on login screen

- [ ] **Client Login**
  - Logout first (if needed)
  - Email: (use registered client email)
  - Password: (use registered password)
  - Tap "Login"
  - **Expected**: Navigates to Client Dashboard
  - **Log Error If**: Error message appears

- [ ] **Test Invalid Login**
  - Try wrong password
  - Try non-existent email
  - **Expected**: Clear "Invalid credentials" error

#### A3. Session Persistence
- [ ] **Test Token Persistence**
  - Close Expo Go app completely (swipe away)
  - Reopen Expo Go and launch CosForge
  - **Expected**: Automatically logged in to dashboard
  - **Log Error If**: Redirected to login screen

---

### B. Cosplayer Features (Priority: HIGH)

**Prerequisites**: Login as Cosplayer

#### B1. Dashboard Navigation
- [ ] **Dashboard Loads**
  - **Expected**: See username/welcome message at top
  - **Expected**: See navigation tabs: Dashboard, Projects, Marketplace, Profile
  - **Log Error If**: Blank screen, error message

#### B2. Create New Project
- [ ] **Navigate to Projects Tab**
  - Tap "Projects" tab
  - Tap "Create New Project" or "+" button
  
- [ ] **Fill Project Details**
  - Character Name: `Gojo Satoru`
  - Series: `Jujutsu Kaisen`
  - Difficulty: Select "Medium"
  - Add notes (optional)
  - Tap "Create" or "Save"
  - **Expected**: Success message, project appears in list
  - **Log Error If**: Error message, project not created

#### B3. Add Attire Items
- [ ] **Navigate to Project Details**
  - Tap on the newly created project
  - **Expected**: See project details screen
  
- [ ] **Add First Item - Wig**
  - Tap "Add Item" or "+" button
  - Category: `Wig`
  - Color: `White` or type custom color
  - Owned: Toggle ON
  - Condition: Select "New"
  - Source: `Owned`
  - Tap "Save"
  - **Expected**: Item appears in project's attire list
  - **Log Error If**: Item not saved, error message

- [ ] **Add Second Item - Top**
  - Tap "Add Item" again
  - Category: `Top`
  - Color: `Black`
  - Owned: Toggle OFF (searching/buying)
  - Tap "Save"
  - **Expected**: Item appears in list with different icon/badge

- [ ] **Add Third Item - Accessory**
  - Category: `Accessory`
  - Name: `Blindfold`
  - Color: `Black`
  - Owned: Toggle ON
  - Tap "Save"

- [ ] **Verify Auto-Categorization**
  - Check Terminal 1 (Flask AI logs)
  - **Expected**: See logs showing color categorization (e.g., "white" → "cool neutrals")
  - **Log Error If**: No AI processing logs, errors in terminal

#### B4. Character Matching Engine
- [ ] **Trigger Matcher**
  - From project details screen
  - Tap "Find Matches" or "Match Character" button
  - **Expected**: Loading indicator appears
  
- [ ] **View Match Results**
  - Wait 5-10 seconds for AI processing
  - **Expected**: List of matched characters from database
  - **Expected**: Match confidence percentage for each result
  - **Expected**: Character thumbnail images
  - **Log Error If**: No results appear, error message, empty list

- [ ] **Select a Match**
  - Tap on best match result
  - **Expected**: See detailed match breakdown
  - **Expected**: See which attire items matched
  - **Expected**: See attire comparison table

- [ ] **Apply Match to Project**
  - Tap "Apply Match" or similar button
  - **Expected**: Project updates with matched character info
  - **Expected**: Success confirmation message

#### B5. 3D Preview Feature
- [ ] **Open 3D Preview from Project**
  - From project details screen
  - Tap "View in 3D" or "Preview" button
  - **Expected**: 3D preview screen loads
  
- [ ] **Verify 3D Body Model**
  - **Expected**: See 3D humanoid body model (default pose)
  - **Expected**: Body is centered on screen
  - **Log Error If**: No model visible, black screen

- [ ] **Test Garment Overlay - Wig**
  - **Expected**: White wig renders on head region
  - **Expected**: Wig follows head contours
  - **Expected**: Color matches "White" from attire item
  - **Log Error If**: Wig not visible, wrong position, wrong color

- [ ] **Test Garment Overlay - Top**
  - **Expected**: Black top/jacket renders on torso
  - **Expected**: Covers appropriate body region
  - **Log Error If**: Not visible, wrong category mapping

- [ ] **Test Garment Overlay - Accessory**
  - **Expected**: Blindfold renders on head/face area
  - **Expected**: Black color applied
  - **Log Error If**: Not visible

- [ ] **Test Touch Gestures**
  - **Pinch-to-Zoom**: Pinch with two fingers
    - **Expected**: Model zooms in/out smoothly
  - **Pan**: Drag with one finger
    - **Expected**: Model pans left/right/up/down
  - **Rotate**: Swipe horizontally
    - **Expected**: Model rotates around Y-axis
  - **Log Error If**: Gestures don't work, laggy, model disappears

- [ ] **Test Garment Toggles**
  - Look for layer toggles (if implemented)
  - Toggle wig ON/OFF
  - **Expected**: Wig layer shows/hides
  - Toggle all items to verify each works independently

- [ ] **Test Performance**
  - Interact with 3D model for 30 seconds
  - **Expected**: Smooth 30+ FPS rendering
  - **Expected**: No crashes or freezing
  - **Log Error If**: Laggy (< 20 FPS), app crashes, memory warnings

#### B6. Marketplace Browsing (Cosplayer as Buyer)
- [ ] **Navigate to Marketplace Tab**
  - Tap "Marketplace" tab
  - **Expected**: See grid/list of available listings
  
- [ ] **View Listing Details**
  - Tap on any listing
  - **Expected**: See full description, price, seller info
  - **Expected**: See "Make Offer" button
  
- [ ] **Make an Offer**
  - Tap "Make Offer"
  - Enter offer price (less than asking price)
  - Add message (optional)
  - Tap "Submit Offer"
  - **Expected**: Success message, offer saved
  - **Log Error If**: Error message, offer not sent

- [ ] **View Sent Offers**
  - Navigate to "My Offers" or similar section
  - **Expected**: See list of sent offers with status

#### B7. Marketplace Selling (Cosplayer as Seller)
- [ ] **Create New Listing**
  - Navigate to Marketplace
  - Tap "Sell Item" or "Create Listing"
  - Fill details:
    - Title: `Gojo Blindfold Replica`
    - Category: `Accessory`
    - Price: `299.99`
    - Description: `High-quality replica...`
  - Upload photo (if camera available)
  - Tap "Publish"
  - **Expected**: Listing appears in marketplace
  - **Log Error If**: Error message, listing not created

- [ ] **View Own Listings**
  - Navigate to "My Listings" section
  - **Expected**: See newly created listing
  - **Expected**: See status (Active/Sold/Moderation)

- [ ] **Receive Offer Notification**
  - (Requires another user to make offer, or test with client account)
  - **Expected**: Notification badge on Marketplace tab
  - **Expected**: See offer in "Received Offers" list

- [ ] **Accept/Reject Offer**
  - Tap on received offer
  - Tap "Accept" or "Reject"
  - **Expected**: Status updates, other party notified

#### B8. Event Calendar
- [ ] **Navigate to Events/Calendar**
  - Find "Events" or "Calendar" tab/section
  - **Expected**: See calendar view with events
  
- [ ] **Create New Event**
  - Tap "Create Event" or "+"
  - Fill details:
    - Event Name: `Anime Expo 2026`
    - Date: Select future date
    - Location: `Los Angeles Convention Center`
    - Description: Add details
  - Tap "Save"
  - **Expected**: Event appears on calendar
  - **Log Error If**: Error message

- [ ] **View Event Details**
  - Tap on created event
  - **Expected**: See full details, attendee list
  
- [ ] **RSVP to Event**
  - Tap "Attend" or "RSVP"
  - **Expected**: Status changes to "Attending"

#### B9. Community Chat
- [ ] **Access Chat Feature**
  - Navigate to "Community" or "Chat" section
  - **Expected**: See channel list or direct messages
  
- [ ] **Send Message**
  - Enter a message: `Testing chat feature`
  - Tap send
  - **Expected**: Message appears in chat
  - **Expected**: Timestamp shows

- [ ] **Test AI Moderation (Backend)**
  - Send toxic message: `This is stupid garbage trash` (benign test)
  - Check Terminal 2 logs
  - **Expected**: See moderation logs, message may be flagged
  - Send benign message: `Great costume!`
  - **Expected**: Passes moderation

---

### C. Client Features (Priority: HIGH)

**Prerequisites**: Logout, login as Client

#### C1. Client Dashboard
- [ ] **Dashboard Loads**
  - **Expected**: Different layout than Cosplayer
  - **Expected**: See "Find Cosplayers" or "Browse Services"
  - **Log Error If**: Shows cosplayer features

#### C2. Browse Cosplayers
- [ ] **Search Functionality**
  - Use search bar to find cosplayers
  - Search by: `Gojo` or character name
  - **Expected**: Filtered results appear
  
- [ ] **View Cosplayer Profile**
  - Tap on a cosplayer from results
  - **Expected**: See portfolio, completed projects, ratings

#### C3. Commission Request
- [ ] **Create Commission Request**
  - Tap "Request Commission"
  - Fill details:
    - Character: `Spider-Man`
    - Event Date: Select date
    - Budget: `500.00`
    - Requirements: Add description
  - Tap "Submit"
  - **Expected**: Request sent, confirmation message
  - **Log Error If**: Error message

- [ ] **View Sent Requests**
  - Navigate to "My Requests"
  - **Expected**: See list of sent requests with status

#### C4. Marketplace Browsing (Client as Buyer)
- [ ] **Browse Listings**
  - Navigate to Marketplace tab
  - **Expected**: See same listings as Cosplayer
  
- [ ] **Purchase Flow**
  - Select a listing
  - Tap "Buy Now" (if implemented)
  - **Expected**: Payment flow or order confirmation

---

### D. Cross-User Interactions (Priority: MEDIUM)

**Prerequisites**: Two devices OR logout/login switching

#### D1. Offer Exchange
- [ ] **Client Makes Offer**
  - Login as Client
  - Browse marketplace
  - Make offer on Cosplayer's listing
  
- [ ] **Cosplayer Receives Offer**
  - Login as Cosplayer
  - Check notifications/offers
  - **Expected**: See client's offer
  
- [ ] **Cosplayer Accepts Offer**
  - Tap "Accept"
  - **Expected**: Status updates to "Accepted"
  
- [ ] **Client Receives Acceptance**
  - Login as Client
  - **Expected**: Notification of acceptance
  - **Expected**: Transaction marked complete

#### D2. Chat Between Users
- [ ] **Client Initiates Chat**
  - From cosplayer profile, tap "Message"
  - Send: `Hi, interested in your services`
  
- [ ] **Cosplayer Receives Message**
  - Login as Cosplayer
  - Check messages
  - **Expected**: See client's message
  - Reply: `Thanks for reaching out!`
  
- [ ] **Real-time Updates**
  - Send 2-3 messages back and forth
  - **Expected**: Messages appear in real-time
  - **Log Error If**: Delayed (>5 seconds), messages missing

---

### E. AI Features (Priority: HIGH)

#### E1. Color Auto-Categorization
- [ ] **Test During Attire Creation**
  - Create new project
  - Add item with color: `Crimson`
  - **Expected**: Terminal 1 shows AI categorization → "warm reds"
  
- [ ] **Test Various Colors**
  - Test: `Navy Blue` → "cool blues"
  - Test: `Beige` → "warm neutrals"
  - Test: `Neon Green` → "vibrant greens"
  - **Expected**: Each categorized correctly in logs

#### E2. Character Matching
- [ ] **Test Exact Match**
  - Create project: `Gojo Satoru` with exact attire
  - Trigger matcher
  - **Expected**: Existing character match at 90%+ confidence
  
- [ ] **Test Partial Match**
  - Create project: Custom character with some matching items
  - Trigger matcher
  - **Expected**: Multiple results with varying confidence

- [ ] **Test No Match**
  - Create project: Completely unique character
  - Trigger matcher
  - **Expected**: "No strong matches found" or low confidence results

#### E3. Chat Moderation
- [ ] **Test Toxic Content Detection**
  - Send message: `You're an idiot` (test phrase)
  - Check Terminal 2 logs
  - **Expected**: Flagged as toxic (score > threshold)
  - **Expected**: Message blocked or warning shown
  
- [ ] **Test Benign Content**
  - Send message: `Your cosplay looks amazing!`
  - Check Terminal 2 logs
  - **Expected**: Low toxicity score, passes through

---

### F. Data Persistence (Priority: HIGH)

#### F1. Project Persistence
- [ ] **Create and Save Project**
  - Create project with 3 attire items
  - Note project name
  - Close app completely
  
- [ ] **Verify After Restart**
  - Reopen Expo Go and CosForge
  - Navigate to Projects
  - **Expected**: Project still exists with all items
  - **Log Error If**: Project missing, items missing

#### F2. User Settings Persistence
- [ ] **Update Profile**
  - Navigate to Profile/Settings
  - Change username or bio
  - Save changes
  - Close app
  
- [ ] **Verify After Restart**
  - Reopen app
  - Check profile
  - **Expected**: Changes persisted

#### F3. Token Refresh
- [ ] **Test Long Session**
  - Stay logged in for 2+ hours
  - Try creating a project
  - **Expected**: Works without re-login (token refreshed)
  - **Log Error If**: "Unauthorized" error, forced logout

---

### G. Error Handling (Priority: MEDIUM)

#### G1. Network Errors
- [ ] **Test Offline Mode**
  - Turn off WiFi and mobile data on device
  - Try creating a project
  - **Expected**: Clear error message "No internet connection"
  - Turn connectivity back on
  - Retry action
  - **Expected**: Works after reconnection

#### G2. Server Errors
- [ ] **Test Backend Down**
  - Stop backend server (Terminal 2)
  - Try any API action (create project, login, etc.)
  - **Expected**: Error message "Server unavailable" or similar
  - Restart backend
  - **Expected**: App recovers automatically

#### G3. AI Service Errors
- [ ] **Test AI Service Down**
  - Stop Flask service (Terminal 1)
  - Try color auto-categorization or matcher
  - **Expected**: Graceful fallback (basic categorization) OR clear error
  - Restart Flask
  - **Expected**: AI features work again

#### G4. Validation Errors
- [ ] **Test Form Validation**
  - Try submitting empty required fields
  - **Expected**: Red error text under fields
  - Try invalid formats (email without @)
  - **Expected**: Format validation error

---

### H. Performance & Stability (Priority: HIGH)

#### H1. App Startup
- [ ] **Cold Start Time**
  - Force quit app
  - Start timer
  - Open app from Expo Go
  - Stop when dashboard visible
  - **Expected**: < 10 seconds on good connection
  - **Log Error If**: > 15 seconds

#### H2. Navigation Speed
- [ ] **Test Tab Switching**
  - Switch between all tabs 5 times
  - **Expected**: Instant response (< 200ms)
  - **Log Error If**: Lag, screen flicker

#### H3. Memory Usage
- [ ] **Long Session Test**
  - Use app continuously for 15 minutes
  - Navigate through all features
  - Create 5 projects
  - Open 3D preview multiple times
  - **Expected**: No crashes, no memory warnings
  - **Log Error If**: App crashes, device becomes hot, lag increases

#### H4. 3D Rendering Performance
- [ ] **3D Preview FPS Test**
  - Open 3D preview
  - Rotate model continuously for 1 minute
  - **Expected**: Smooth 30+ FPS
  - **Log Error If**: Choppy (< 20 FPS), model disappears

---

### I. UI/UX Verification (Priority: MEDIUM)

#### I1. Visual Consistency
- [ ] **Check All Screens**
  - Visit every screen in app
  - **Expected**: Consistent color scheme (blues/purples)
  - **Expected**: No overlapping text
  - **Expected**: Buttons properly sized and touchable
  - **Log Error If**: UI elements cut off, unreadable text

#### I2. Touch Targets
- [ ] **Test Button Sizes**
  - Try tapping all buttons with thumb
  - **Expected**: Minimum 44x44 dp touch targets
  - **Expected**: No mis-taps on adjacent buttons

#### I3. Loading States
- [ ] **Check Loading Indicators**
  - For every async action (login, create project, matcher)
  - **Expected**: Clear loading spinner or progress indicator
  - **Expected**: Screen doesn't appear frozen

#### I4. Empty States
- [ ] **Test Empty Lists**
  - New user with no projects
  - **Expected**: "No projects yet" message with CTA
  - **Expected**: Not just blank screen

---

### J. Edge Cases (Priority: LOW)

#### J1. Special Characters
- [ ] **Test Unicode Input**
  - Project name: `カグヤ様 (Kaguya-sama)`
  - Character name: `Amélie Poulain`
  - **Expected**: Saves and displays correctly

#### J2. Long Text
- [ ] **Test Text Overflow**
  - Project description: (paste 500+ character text)
  - **Expected**: Text truncated or scrollable
  - **Expected**: UI doesn't break

#### J3. Rapid Actions
- [ ] **Test Spam Clicking**
  - Tap "Create Project" button 10 times rapidly
  - **Expected**: Only creates one project
  - **Expected**: No duplicate entries

---

## Testing Completion Checklist

### Summary Results

**Total Tests**: ~150 test cases
**Passed**: ___ / 150
**Failed**: ___ / 150
**Blocked**: ___ / 150

### Critical Issues Found
1. Issue: ___________________________
   - Severity: Critical / High / Medium / Low
   - Steps to Reproduce: ___________________________
   - Expected: ___________________________
   - Actual: ___________________________

2. (Add more as needed)

### Terminal Logs Analysis

**Check Terminal 1 (Flask AI) for:**
- [ ] No Python exceptions
- [ ] Color categorization logs present
- [ ] Matcher inference logs present
- [ ] Response times < 2 seconds

**Check Terminal 2 (Backend) for:**
- [ ] No TypeScript/Node errors
- [ ] Database queries executing successfully
- [ ] JWT tokens being issued/validated
- [ ] Chat moderation logs present

**Check Terminal 3 (Metro) for:**
- [ ] No bundling errors
- [ ] No "ERROR [TypeError...]" messages (E4 fix verification)
- [ ] Fast Refresh working
- [ ] No red screen errors

---

## Post-Testing Actions

### If All Tests Pass
1. Document testing completion date/time
2. Create git tag: `v1.0.0-expo-tested`
3. Update CHANGELOG.md with "Expo Go Testing Complete"
4. Proceed to production deployment planning

### If Tests Fail
1. Log all failed tests in detail above
2. Prioritize fixes: Critical → High → Medium → Low
3. Create GitHub issues for each bug
4. Re-run this testing guide after fixes

### Screenshot Collection
After testing completes successfully, capture screenshots for documentation:
- One screenshot per major feature (Section A-I)
- Label: `testing_[feature]_[date].png`
- Store in: `forgemind-mobile/docs/testing/screenshots/`

---

## Quick Reference: Test User Accounts

Create these test accounts during Section A testing:

| Role | Email | Password | Username |
|------|-------|----------|----------|
| Cosplayer 1 | test_cosplayer_1@test.com | Test1234! | testcosplayer1 |
| Cosplayer 2 | test_cosplayer_2@test.com | Test1234! | testcosplayer2 |
| Client 1 | test_client_1@test.com | Test1234! | testclient1 |
| Client 2 | test_client_2@test.com | Test1234! | testclient2 |

---

## Troubleshooting During Testing

### Problem: QR Code Won't Scan
- Ensure phone and PC are on same WiFi network
- Use `--tunnel` flag (already in commands above)
- Try typing `exp://[shown-url]` manually in Expo Go

### Problem: "Uncaught Error: Cannot connect to Metro"
- Check Terminal 3 for Metro errors
- Restart Metro: Ctrl+C, then `npx expo start --tunnel -c`

### Problem: "Network request failed"
- Check Terminal 2: Backend should be running on port 3000
- Check Terminal 1: Flask should be running on port 5000
- Verify firewall isn't blocking ports

### Problem: 3D Preview Shows Black Screen
- Check Terminal 2 for GLB file loading errors
- Verify `public/models/body.glb` exists
- Check device GPU compatibility (some old devices may not support)

### Problem: Trim Errors in Logs
- Verify E4 fix was applied (check git log)
- Check `src/utils/wearing.ts` line 136 for `(colorName ?? '')`
- Check `src/utils/validation.ts` for `?? ''` guards

---

## Testing Metrics Targets

### Performance Targets
- App startup: < 10 seconds
- API response: < 2 seconds
- 3D render FPS: > 30 FPS
- UI navigation: < 200ms

### Reliability Targets
- Zero crashes during 15-minute session
- Zero unhandled exceptions
- All async actions have loading states
- All forms have validation

### Functionality Targets
- 100% of critical paths working (Auth, Projects, Matcher, 3D Preview)
- 90%+ of secondary features working (Marketplace, Chat, Events)
- All AI services responding correctly

---

## Notes Section

**Testing Date**: _______________
**Tester Name**: _______________
**Device**: _______________
**Android Version**: _______________
**Expo Go Version**: _______________
**Network**: WiFi / Mobile Data / Both

**Additional Observations**:
_______________________________________________
_______________________________________________
_______________________________________________

---

**END OF TESTING GUIDE**

*Last Updated*: 2026-10-19
*Version*: 1.0.0
*For*: CosForge Mobile App via Expo Go
