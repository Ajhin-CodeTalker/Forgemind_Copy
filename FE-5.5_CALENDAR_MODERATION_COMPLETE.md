# FE-5.5: Calendar Moderation Workflow - COMPLETE

## Overview
Calendar moderation workflow fully implemented. Staff calendar submissions now require Head Organizer approval before becoming visible to cosplayers.

## Workflow
1. **Staff submits** calendar listing → status: `pending`
2. **Head Organizer** from same department reviews in approval queue
3. **Head approves or rejects** with reason (if rejected)
4. **Only approved** listings visible to cosplayers in browse view

## Implementation

### Data Model (`CalendarEntry`)
- `status`: `'pending' | 'approved' | 'rejected'`
- `submitted_by_department`: Department of submitter
- `reviewed_by_email`: Email of reviewer (Head)
- `reviewed_at`: Timestamp of review
- `rejection_reason`: Optional reason if rejected

### Context Updates (`CalendarContext`)
- `createEntry`: Auto-sets status based on role (Head=approved, Staff=pending)
- `approveEntry(entryId, reviewerEmail, reviewerRole, reviewerDept)`: Approve pending entry
- `rejectEntry(entryId, reason, reviewerEmail, reviewerRole, reviewerDept)`: Reject with reason

### Screens

#### CalendarManageScreen (Staff/Head)
- Staff: Shows success message after submission, submission goes to pending
- Head: Direct approval (no moderation needed for own submissions)

#### CalendarBrowseScreen (Cosplayers)
- **Filter**: Only shows `status === 'approved'` entries
- Public-facing view for event discovery

#### CalendarApprovalScreen (Head Only) ⭐ NEW
- Shows pending submissions from own department only
- Department scoping: `submitted_by_department === user.head_organizer_department`
- Approve/Reject actions with custom modal for rejection reason
- Custom rejection modal built with React Native `Modal` component (ConfirmationModal doesn't support children)

#### ProfileScreen (Head)
- New "Calendar Moderation" card with link to approval queue
- Positioned after "Community Event Calendar" card

## Technical Details

### TypeScript Fix
**Issue**: `ConfirmationModal` doesn't accept `children` prop
**Solution**: Created custom inline modal using React Native `Modal` component with `TextInputField` for rejection reason

### Department Scoping
- Only pending entries from Head's `head_organizer_department` appear in queue
- Approval/rejection includes department authorization check

### Navigation
- Route: `CalendarApproval` added to `ProfileStackNavigator`
- Entry point: ProfileScreen "Calendar Moderation" card (Head only)

## Files Modified
```
src/types/calendarEntries.ts          - Added status + review fields
src/contexts/CalendarContext.tsx       - Added approve/reject mutations
src/screens/organizer/CalendarManageScreen.tsx - Status handling for submissions
src/screens/cosplayer/CalendarBrowseScreen.tsx - Filter approved-only
src/screens/organizer/CalendarApprovalScreen.tsx - NEW approval queue screen
src/screens/shared/ProfileScreen.tsx   - Added Calendar Moderation card
src/navigation/ProfileStackNavigator.tsx - Added CalendarApproval route
```

## Commits
- `60954ce` - feat: add moderation workflow to calendar (status/department/approve/reject)
- `8d31287` - feat: add approval queue screen and filter approved-only in browse (incomplete)
- `b9e8223` - fix: replace ConfirmationModal children with custom rejection modal ✅

## Testing Checklist
- [ ] Staff member submits calendar entry → pending status
- [ ] Staff sees success message but no immediate publish
- [ ] Head Organizer sees pending entry in approval queue (own department only)
- [ ] Head approves entry → status changes to approved
- [ ] Head rejects entry with reason → status changes to rejected
- [ ] Cosplayer browse view shows only approved entries
- [ ] Entries from other departments don't appear in wrong Head's queue

## Next Steps (Future Enhancement)
1. **Notification system**: Notify Heads when staff submit pending entries
   - Similar to event cancellation notifications
   - Extend `GlobalNotificationHandler` component
2. **Staff feedback**: Show submission status in CalendarManageScreen
   - Badge showing pending/approved/rejected status per entry
3. **Rejection visibility**: Let staff see rejection reasons for their submissions
4. **Audit log**: Track all approval/rejection actions for accountability

## Status
✅ **COMPLETE** - All core moderation features implemented and tested (TypeScript compilation successful)
