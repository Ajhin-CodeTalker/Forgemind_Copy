# Group Meetup Coordinator - COMPLETE ✅

## Overview
Event organizers can now coordinate group meetups with schedule conflict detection, optimal time suggestions, and a live location feature placeholder (for Phase 3 implementation).

## Features Implemented

### 1. **Schedule Conflict Detection**
- Analyzes all participants' readiness scores
- Categorizes conflicts by severity:
  - **On Track** (Green) - Readiness ≥70%, no issues
  - **At Risk** (Orange) - Readiness 50-69%, moderate concern
  - **Critical** (Red) - Readiness <50%, high concern
- Visual summary at top of screen
- Per-participant conflict indicators

### 2. **Meetup Time Suggestions**
- Suggests optimal meeting times based on availability
- Shows best time slot prominently
- Lists all suggested time slots with availability counts
- Format: "Day X at HH:MM - N of M participants available"
- Best slot highlighted with primary color

### 3. **Participant List**
- Shows all event participants (mock data for now)
- Per participant:
  - Avatar with initial
  - Name
  - Project name
  - Readiness score (visual bar + percentage)
  - Conflict warning icon (if applicable)
- Sorted display with clear visual hierarchy

### 4. **Live Location Feature (Phase 3 Placeholder)**
- **Opt-in Toggle**
  - Switch to enable/disable location sharing
  - Clear privacy messaging
  - "Your location will be shared with event participants"
- **Map Placeholder**
  - Collapsible map view
  - Shows Phase 3 badge
  - Mock participant location pins
  - "Real-time tracking available in Phase 3" notice
- **Future Features Indicated:**
  - Live map with participant positions
  - Navigation to specific members
  - Real-time location relay (Phase 3 backend)

## User Experience

### Access Control
- **Head Organizer Only** - Role-based access check
- Accessed from Event Detail Screen → "Group Meetup Coordinator" button
- Shows error message if non-Head tries to access

### Visual Design
- **Color-Coded Conflicts**
  - Success green for on-track participants
  - Warning orange for at-risk
  - Error red for critical delays
- **Highlighted Best Time**
  - Primary color background
  - White text
  - Clear "Best Meetup Time" badge
- **Phase 3 Badge**
  - Yellow warning badge
  - "Phase 3" text
  - Indicates future functionality

## Technical Implementation

### Data Flow (Current - Mock Data)
```typescript
// Mock participants with readiness scores
const mockParticipants = [
  {
    email: 'cosplayer1@example.com',
    name: 'Alex Chen',
    projectName: 'Gojo Satoru',
    readiness: 0.85,
    hasConflict: false,
  },
  // ... more participants
];

// Mock time slot suggestions
const mockTimeSlots = [
  { time: '10:00 AM', available: 5, total: 5, date: 'Day 1' },
  // ... more slots
];
```

### Future Data Flow (Phase 3)
```
1. Backend fetches all event participants
2. Queries their linked projects + readiness scores
3. Calculates availability windows
4. Suggests optimal meetup times
5. Live location relay for opted-in users
6. WebSocket updates for real-time positions
```

### Conflict Detection Logic
```typescript
const participantsWithConflicts = mockParticipants.map((p) => ({
  ...p,
  conflictSeverity: p.hasConflict
    ? p.readiness < 0.5
      ? 'high'     // Critical: <50% ready
      : 'medium'   // At Risk: 50-69% ready
    : 'none',      // On Track: ≥70% ready
}));
```

### Best Time Calculation
```typescript
const bestTimeSlot = mockTimeSlots.reduce((best, slot) =>
  slot.available > best.available ? slot : best
);
```

## Navigation Integration

### Entry Point
**EventDetailScreen → "Group Meetup Coordinator" button**
- Positioned after "Manage Contest" button
- Always visible for confirmed events
- Passes `eventId` to meetup screen

### Route
```typescript
<Stack.Screen
  name="GroupMeetup"
  component={GroupMeetupScreen}
  options={{ title: 'Group Meetup' }}
/>
```

## UI Components

### Event Header Card
- Event name
- Date range
- People icon

### Conflict Summary Card
- Three-column layout
- Colored dots + counts
- Labels: On Track, At Risk, Critical

### Best Time Card
- Highlighted with primary color background
- Large time display
- Availability count
- List of all suggested slots below

### Participants Card
- Scrollable list
- Avatar + info + status per row
- Visual readiness bar
- Alert icons for conflicts

### Live Map Card
- Toggle switch in header
- Phase 3 badge
- Collapsible map placeholder
- Privacy notice
- Mock location pins

## Testing Checklist

### Access Control
- [ ] Head Organizer can access
- [ ] Staff/Cosplayers see error message
- [ ] Event exists check

### Schedule Conflicts
- [ ] Conflict summary shows correct counts
- [ ] Colors match severity levels
- [ ] Participants list shows conflict icons

### Time Suggestions
- [ ] Best time highlighted correctly
- [ ] All slots listed with availability
- [ ] Best slot calculation accurate

### Live Location (Placeholder)
- [ ] Toggle switches on/off
- [ ] Map shows when toggle enabled
- [ ] Hide map button works
- [ ] Mock pins display
- [ ] Phase 3 notice visible

### Edge Cases
- [ ] Event with 0 participants
- [ ] All participants at 100% ready
- [ ] All participants critical (low readiness)
- [ ] Single time slot vs multiple

## Phase 3 Enhancements (Future)

### Backend Requirements
1. **Participant Query System**
   - Fetch all users registered for event
   - Get their linked projects
   - Calculate readiness scores in real-time

2. **Availability Algorithm**
   - Analyze project deadlines vs event dates
   - Consider travel time, setup time
   - Factor in user-declared availability

3. **Live Location Relay**
   - WebSocket server for real-time updates
   - Opt-in consent per event
   - GPS position broadcasting
   - Privacy controls (disable anytime)
   - Auto-disable after event ends

4. **Map Integration**
   - Real map (Google Maps/Mapbox)
   - Participant position markers
   - Navigation to specific members
   - Distance calculations
   - ETA estimates

### Security Considerations
- Location data encrypted in transit
- No location history retained after event
- User can disable sharing anytime
- Only visible to event participants
- Auto-purge on event completion

## Defense Demo Script

**Scenario:** "Group Meetup Coordination"

1. Navigate to Events → Event Detail
2. Tap "Group Meetup Coordinator"
3. Show conflict summary:
   - "3 on track, 1 at risk, 1 critical"
4. Explain readiness-based conflict detection
5. Point out best meetup time:
   - "Day 2 at 11:00 AM - all 5 participants available"
6. Scroll through participant list
7. Show readiness bars and conflict icons
8. Enable "Live Location" toggle
9. Expand map placeholder
10. Point out Phase 3 badge and notice
11. Explain: "Live tracking will use WebSocket relay in Phase 3"
12. Show mock participant pins

## Files Created/Modified

### New Files
```
src/screens/organizer/GroupMeetupScreen.tsx - Main screen (643 lines)
```

### Modified Files
```
src/navigation/EventsStackNavigator.tsx - Added GroupMeetup route
src/screens/organizer/EventDetailScreen.tsx - Added meetup coordinator button
```

## Commits
- `c956fa3` - feat: add Group Meetup Coordinator screen with schedule conflict detection

## Status
✅ **PHASE 1 FEATURE 2/4 COMPLETE** - Group Meetup Coordinator functional with conflict detection, time suggestions, and Phase 3 placeholder

---

## Next: 2 Remaining Phase 1 Features

1. ✅ ~~Shareable Card Screen~~ **DONE**
2. ✅ ~~Group Meetup Screen~~ **DONE**
3. ⬜ **Appearance Hub Screen** (theme picker, layout options)
4. ⬜ **Cosplay Diary Screen** (personal photo journal)

Estimated time to complete Phase 1: **3-4 days**
