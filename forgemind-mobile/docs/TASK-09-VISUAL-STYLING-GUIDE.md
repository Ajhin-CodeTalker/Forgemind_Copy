# TASK 09: Visual Styling Guide - Figma Design System Application

**Phase:** 2 (After Navigation Restructuring)  
**Status:** PRE-IMPLEMENTATION GUIDE  
**Purpose:** Document exactly how to style each Figma screen using design tokens

## Design System Overview

### Theme Colors (from useTheme context)
```
Primary: #7258EA (Indigo)
Accent: #E0489A (Pink)
Background: Theme-aware (light/dark)
Surface: Card backgrounds
Text: Primary text color
TextSecondary: Secondary/muted text
Success: #3DD68C (Green - status only)
Warning: #F2A93B (Amber - status only)
Error: #FF6B7A (Red - status only)
Border: Border color
```

### Typography System
```
h1:        32px / 38px, bold (Display)
h2:        24px / 30px, bold (Heading)
h3:        18px / 24px, semibold (Section title)
bodyLarge: 16px / 24px, regular
body:      14px / 21px, regular
caption:   12px / 18px, medium
buttonText: 14px / 20px, semibold
micro:     10px / 14px, semibold
```

### Spacing Scale
```
xs:   4px
sm:   8px
md:   12px
lg:   16px
xl:   24px
xxl:  32px
xxxl: 48px
```

### Component Sizes
```
Button:       48px height minimum
Input:        52px height
Card:         16px border radius (standard)
Hero card:    24px border radius
Touch target: 44px minimum
```

## Screen-by-Screen Styling Guide

### Screen 1: HOME (ProjectsScreen)

**Figma Design Features:**
- Greeting section at top
- "Active projects" section with cards
- Quick action buttons
- Clean, spacious layout

**Styling Changes Needed:**

1. **Greeting Section**
   - Use `typography.h1` for "Welcome back,"
   - Use `typography.h2` for user name
   - Color: `themeColors.text`
   - Padding: `spacing.lg` horizontal, `spacing.xl` vertical
   - Container background: `themeColors.background`

2. **Section Headers**
   - Use `typography.h3` (18px semibold)
   - Color: `themeColors.text`
   - Padding: `spacing.lg` horizontal
   - Margin top: `spacing.xl`

3. **Project Cards**
   - Container: Use Card component from Figma Step 1
   - Background: `themeColors.surface`
   - Border radius: `borderRadius.lg` (16px)
   - Border: 1px solid `themeColors.border`
   - Padding: `spacing.lg`
   - Shadow: Soft elevation (theme-aware)

4. **Project Title**
   - Use `typography.h3` (18px semibold)
   - Color: `themeColors.text`

5. **Project Subtitle/Character**
   - Use `typography.body` (14px regular)
   - Color: `themeColors.textSecondary`

6. **Status Badge**
   - Use StatusBadge component (Figma Step 1)
   - Semantic coloring for status

7. **Readiness Bar**
   - Background: Light gray (`themeColors.border`)
   - Fill color: Dynamic (green/amber/red based on percentage)
   - Height: 4px
   - Border radius: 2px

8. **Buttons**
   - Use Button component (Figma Step 1)
   - Primary variant: background `themeColors.primary`
   - Text: uppercase
   - Height: 48px minimum
   - Padding horizontal: `spacing.xl` (24px)

9. **Empty State**
   - Icon color: `themeColors.textSecondary`
   - Title: `typography.h3`
   - Description: `typography.body` with `themeColors.textSecondary`
   - Centered vertically with extra vertical padding

### Screen 2: PROJECTS (AllProjectsScreen)

**Similar styling to Screen 1 but:**
- Focus on project list/grid
- Search/filter UI
- Create button prominent
- May use different card layout (grid vs list)

**Styling Requirements:**

1. **Search Bar**
   - Use Input component (Figma Step 1)
   - Height: 52px
   - Padding: `spacing.lg`
   - Margin: `spacing.lg`
   - Placeholder color: `themeColors.textSecondary`

2. **Filter Buttons**
   - Use tertiary Button variant (text only)
   - Padding: `spacing.md` horizontal, `spacing.sm` vertical
   - Margin: `spacing.sm` horizontal

3. **Project Cards (Grid)**
   - Same as Screen 1 cards
   - May display in 2-column grid on mobile
   - Card spacing: `spacing.lg`

4. **Create Button**
   - Primary variant, full width or prominent
   - Positioned for easy access
   - Padding: `spacing.lg` on all sides

### Screen 3: NEW PROJECT (CreateProjectScreen)

**Form-based screen with inputs**

**Styling Requirements:**

1. **Form Section Headers**
   - Use `typography.h3`
   - Margin top: `spacing.xl`
   - Margin bottom: `spacing.md`

2. **Form Labels**
   - Use `typography.label` (14px semibold) or similar
   - Color: `themeColors.text`
   - Margin bottom: `spacing.sm`

3. **Input Fields**
   - Use Input component (Figma Step 1)
   - Height: 52px
   - Margin bottom: `spacing.md`
   - Border: 1px solid `themeColors.border`
   - Border radius: `borderRadius.control` (12px)
   - Padding: `spacing.lg`
   - Focus border color: `themeColors.primary`

4. **Text Area**
   - Similar to Input but taller (3-4 lines)
   - Min height: 100px
   - Same border/padding/radius rules

5. **Date Picker**
   - Use DateInput component if available
   - Same sizing as regular inputs
   - Placeholder: `themeColors.textSecondary`

6. **Buttons (Form Actions)**
   - "Continue" / "Save": Primary variant, full width
   - "Cancel": Secondary or tertiary variant
   - Spacing between: `spacing.md`
   - Bottom padding: `spacing.xl`

7. **Error Messages**
   - Color: `themeColors.error`
   - Use `typography.caption` (12px)
   - Margin top: `spacing.sm` above error message

8. **Success Messages**
   - Color: `themeColors.success`
   - Use `typography.caption`
   - Same margin/padding

### Screen 4: REFERENCE ADDED (Upload Confirmation)

**Image preview + confirmation screen**

**Styling Requirements:**

1. **Image Container**
   - Background: `themeColors.surface`
   - Border: 2px solid `themeColors.border`
   - Border radius: `borderRadius.lg` (16px)
   - Aspect ratio: 1:1 (square)
   - Padding: `spacing.lg`
   - Image max width: 100% of container

2. **Image Title**
   - Use `typography.h3`
   - Margin top: `spacing.lg`
   - Color: `themeColors.text`

3. **Image Metadata**
   - Size: `typography.caption`
   - Color: `themeColors.textSecondary`
   - Margin: `spacing.sm`

4. **Processing Status**
   - Use StatusBadge if showing analysis status
   - Or text with color indicator
   - Success: green, Error: red, Loading: gray

5. **Confirmation Section**
   - "Confirm" button: Primary, full width
   - "Re-upload": Secondary
   - Spacing between: `spacing.md`
   - Container padding: `spacing.lg`

### Screen 5: PROJECT WORKSPACE (ProjectDashboardScreen)

**Complex screen with multiple sections**

**Styling Requirements:**

1. **Header Section**
   - Project name: `typography.h2` (24px)
   - Color: `themeColors.text`
   - Background: `themeColors.surface` or transparent
   - Padding: `spacing.lg`

2. **Character Reference Image**
   - Same as Screen 4 (image container)
   - Smaller size (200px or half screen width)
   - Margin: `spacing.lg` bottom

3. **Progress Section**
   - Progress label: `typography.caption`
   - Readiness percentage: `typography.h3`
   - Progress bar: 8px height, `borderRadius.lg`
   - Colors: dynamic (green/amber/red)

4. **Navigation Tabs/Buttons**
   - "Parts", "Materials", "Budget", "Timeline"
   - Use tertiary Button variant or Tab component
   - Active state: underline or background
   - Color active: `themeColors.primary`
   - Color inactive: `themeColors.textSecondary`
   - Padding: `spacing.md` horizontal
   - Border-bottom for active: 2px solid `themeColors.primary`

5. **Content Area**
   - Padding: `spacing.lg`
   - Scrollable vertical
   - Safe area respected

### Screen 6: COSTUME BREAKDOWN (ReferenceReviewProjectScreen)

**Component list with add/edit/remove actions**

**Styling Requirements:**

1. **Component Cards**
   - Background: `themeColors.surface`
   - Border: 1px solid `themeColors.border`
   - Border radius: `borderRadius.lg`
   - Padding: `spacing.lg`
   - Margin bottom: `spacing.md`

2. **Component Name**
   - Use `typography.h3`
   - Color: `themeColors.text`

3. **Component Color Chip**
   - Display actual color swatch
   - Size: 20px × 20px circle
   - Border: 1px solid `themeColors.border`
   - Margin right: `spacing.sm`

4. **Component Details (Color, Material, etc.)**
   - Use `typography.body`
   - Color: `themeColors.textSecondary`
   - Margin top: `spacing.sm`

5. **Edit/Remove Buttons**
   - Use small tertiary buttons
   - Text color: `themeColors.primary` (edit), `themeColors.error` (remove)
   - Size: smaller (32px height)
   - Padding: `spacing.sm`

6. **Add Component Button**
   - Use primary or secondary Button
   - Full width or prominent
   - Margin top: `spacing.lg`

7. **Confirmation Modal**
   - Background overlay: `withAlpha(themeColors.background, 0.7)`
   - Modal background: `themeColors.surface`
   - Border radius: `borderRadius.lg`
   - Padding: `spacing.xl`
   - Buttons: Primary + Secondary

### Screen 7-9: MATERIALS, BUDGET, TIMELINE

**Data-heavy screens with cards, lists, and summaries**

**Common Styling:**

1. **Summary Cards**
   - Background: `themeColors.surface`
   - Border: 1px solid `themeColors.border`
   - Border radius: `borderRadius.lg`
   - Padding: `spacing.lg`
   - Margin bottom: `spacing.md`

2. **Summary Title**
   - Use `typography.label` (14px semibold)
   - Color: `themeColors.textSecondary`
   - Uppercase optional
   - Margin bottom: `spacing.sm`

3. **Summary Value**
   - Use `typography.h3` or h2
   - Color: `themeColors.text`
   - Size depends on emphasis

4. **List Items**
   - Border bottom: 1px solid `themeColors.border`
   - Padding: `spacing.md` vertical
   - Last item: no border
   - Padding horizontal: `spacing.lg`

5. **Item Title**
   - Use `typography.body` semibold
   - Color: `themeColors.text`

6. **Item Subtitle/Meta**
   - Use `typography.caption`
   - Color: `themeColors.textSecondary`

7. **Item Value/Status**
   - Use `typography.body`
   - Color dynamic based on status
   - Text align: right

8. **Buttons/Actions**
   - Small secondary or tertiary buttons
   - Padding: `spacing.sm`
   - Height: 36px or 40px

### Screen 10-11: MATERIAL COMPARISON, TASK DETAIL

**Complex data comparison/display**

**Styling Requirements:**

1. **Table/Comparison Headers**
   - Background: `themeColors.surface` slightly different shade
   - Use `typography.label` (14px semibold)
   - Color: `themeColors.textSecondary`
   - Padding: `spacing.md`
   - Uppercase optional
   - Border bottom: 1px solid `themeColors.border`

2. **Comparison Rows**
   - Alternating background optional: `withAlpha(themeColors.primary, 0.02)`
   - Padding: `spacing.md`
   - Border bottom: 1px solid `themeColors.border` (light)
   - Text: `typography.body`

3. **Checkmarks/Icons**
   - Success (checkmark): `themeColors.success`
   - Error (X): `themeColors.error`
   - Size: 20px

4. **Advantage/Disadvantage Chips**
   - Background: `withAlpha(themeColors.success, 0.1)` or `withAlpha(themeColors.error, 0.1)`
   - Border radius: `borderRadius.lg`
   - Padding: `spacing.sm`
   - Text: `typography.caption`
   - Color: `themeColors.success` or `themeColors.error`

### Screen 12: REVIEW AI PLAN (Proposal Screen)

**Modal or overlay with proposal details**

**Styling Requirements:**

1. **Modal/Overlay**
   - Background overlay: `withAlpha(themeColors.background, 0.7)`
   - Modal background: `themeColors.surface`
   - Border radius: `borderRadius.lg` (top corners for bottom sheet)
   - Padding: `spacing.xl`
   - Max height: 90% of screen

2. **Proposal Title**
   - Use `typography.h2`
   - Margin bottom: `spacing.lg`

3. **Proposal Sections**
   - Use `typography.h3` for section headers
   - Margin top: `spacing.xl`
   - Margin bottom: `spacing.md`

4. **Section Content**
   - Use `typography.body` for descriptions
   - Bullet points: Use typography.body with left margin

5. **Change Summary**
   - Display added/modified/removed items
   - Use different colors:
     - Added: `themeColors.success`
     - Modified: `themeColors.warning`
     - Removed: `themeColors.error`
   - Use left border in section color for visual emphasis

6. **Impact Summary**
   - Show budget/material impact
   - Use card style with appropriate color border (success/warning/error)

7. **Approve/Reject Buttons**
   - Approve: Primary button, full width
   - Reject: Secondary button, full width
   - Spacing: `spacing.md` between
   - Bottom margin: `spacing.lg`

### Screen 13: PLAN UPDATED (Success Screen)

**Success confirmation after approval**

**Styling Requirements:**

1. **Success Icon**
   - Use circular checkmark
   - Background: `withAlpha(themeColors.success, 0.1)`
   - Icon color: `themeColors.success`
   - Size: 60px diameter
   - Centered, margin top: `spacing.xxxl`

2. **Success Title**
   - Use `typography.h2`
   - Color: `themeColors.text`
   - Margin top: `spacing.lg`
   - Margin bottom: `spacing.sm`
   - Centered

3. **Success Subtitle**
   - Use `typography.body`
   - Color: `themeColors.textSecondary`
   - Margin bottom: `spacing.xl`
   - Centered

4. **Updated Summary**
   - Display updated project info
   - Use cards from Screen 5 style
   - Show before/after if applicable
   - Padding: `spacing.lg`

5. **Continue Button**
   - Primary variant
   - Full width
   - Bottom padding: `spacing.xl`

### Screen 14: YOUR SPACE (ProfileScreen)

**Profile and settings display**

**Styling Requirements:**

1. **Profile Header**
   - Avatar: Circular, 60px diameter
   - Background: `themeColors.surface`
   - Border: 2px solid `themeColors.border`
   - Name: `typography.h2`
   - Email: `typography.body` with `themeColors.textSecondary`
   - Centered, margin: `spacing.xl`

2. **Settings Sections**
   - Section header: `typography.h3`
   - Margin top: `spacing.lg`
   - Margin bottom: `spacing.md`
   - Padding: `spacing.lg`
   - Background: optional very light tint
   - Border bottom: 1px solid `themeColors.border`

3. **Setting Items**
   - Layout: Label on left, value/toggle on right
   - Label: `typography.body`
   - Value: `typography.caption` with `themeColors.textSecondary`
   - Padding: `spacing.md` vertical, `spacing.lg` horizontal
   - Border bottom: 1px solid `themeColors.border` (except last)

4. **Toggle Switches**
   - Height: 24px
   - Width: 48px
   - Border radius: 12px
   - Track off: `themeColors.toggleTrackOff`
   - Track on: `themeColors.primary`
   - Knob: White (light) or dark (dark mode aware)

5. **Shortcut Buttons**
   - Secondary or tertiary variant
   - Text color: `themeColors.primary`
   - Icon + text
   - Margin: `spacing.md`
   - Padding: `spacing.md`

6. **Logout Button**
   - Destructive variant (red/error color)
   - Full width
   - Bottom margin: `spacing.xl`

## Responsive Considerations

### Mobile First (320px - 390px)
- Full width cards
- Single column layouts
- Larger touch targets (48px+)
- Generous padding and margins

### Tablet (768px+)
- Can use 2-column grids for cards
- Wider content areas (max ~600px on 768px)
- Same typography and spacing
- Sidebar navigation consideration

### Desktop (1366px+)
- 2-3 column grids
- Navigation may shift
- Content width constraints (maintain readability)

## Safe Area Handling

1. Respect system safe areas (notches, home indicators)
2. Use `useSafeAreaInsets()` hook for adjustment
3. Tab bar height: Account for 84px total (70px tab + 14px safe area)
4. Horizontal padding: At least `spacing.lg` on sides
5. Top padding: Respect status bar + safe area

## Dark Mode

1. All colors must use `themeColors` context
2. Test in both light and dark modes
3. Contrast ratios: Minimum 4.5:1 for text
4. Status colors (green/amber/red) must work in both modes
5. Borders: Use `themeColors.border` (automatically adjusts)

## Testing Checklist for Visual Styling

For each screen:
1. ✅ Compare with Figma frame at 390×844
2. ✅ Check spacing (margins, padding, gaps)
3. ✅ Check typography (size, weight, color)
4. ✅ Check colors (text, backgrounds, accents)
5. ✅ Check component sizes (buttons, inputs, cards)
6. ✅ Check images/icons alignment
7. ✅ Check scrolling (no clipping)
8. ✅ Test responsive at 320px
9. ✅ Test responsive at 768px
10. ✅ Test dark mode toggle
11. ✅ Check safe area handling
12. ✅ Verify no console errors
13. ✅ Capture screenshot

## Next Steps

After Phase 1 (Navigation) completes:
1. Apply this styling guide to Screen 1 (Home)
2. Test and iterate
3. Move to Screen 2-14 sequentially
4. Create visual comparison documentation
5. Final verification before handoff
