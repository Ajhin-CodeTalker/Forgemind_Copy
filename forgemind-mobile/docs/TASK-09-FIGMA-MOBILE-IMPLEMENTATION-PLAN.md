# TASK 09: Figma Mobile UI Implementation Plan

**Created:** 2026-11-11  
**Branch:** task/demo-and-figma  
**Status:** PLANNING  
**Last Commit:** 79aef53 (Figma Step 1)

## Executive Summary

Task 09 is to apply the Figma design to the ForgeMind mobile application. The goal is visual implementation using existing screens, preserving all working functionality. The design system foundation (tokens, components) was built in Figma Step 1 (commit 79aef53).

**Current State:**
- Figma Step 1 committed: theme tokens (colors, typography, spacing), Button/Input/Card/StatusBadge components
- 45 modified + 71+ untracked files from Tasks 02-07 remain uncommitted (Core 1-4 implementation, panels, services)
- Design system tokens ready for use
- Existing screens need visual updates to match Figma design
- Services UP: Backend (3000), Flask (5000), Metro (8081), PostgreSQL (5432)

## Task Scope

### Not in Scope
- Rebuild the four cores (Core 1-4 already implemented)
- Redesign or invent new layouts
- Add major new features
- Change database schema
- Apply Migration 031
- Expose API keys
- Commit or push without owner review

### In Scope
- Apply Figma design to existing screens
- Implement 14 Figma screens using real data
- Update navigation to match Figma (Home/Projects/Plan/You)
- Ensure mobile responsiveness (320px-1366px, main 390×844)
- Preserve existing functionality
- Test using localhost:8081
- Create completion report with visual evidence

## Figma Design Reference

**Source:**  
https://www.figma.com/design/23gHEhf4ikacM9zOqymcAQ/Untitled?node-id=0-1&m=dev  
(Note: Direct access may be restricted; using local documentation and existing evidence)

**Design System (Figma):**
- Primary: `#6546E8` (Indigo)
- Deep purple: `#4930B5`
- Lavender: `#F1EDFF`
- Background: `#FAF9FF`
- Main text: `#201B36`
- Muted text: `#716A85`
- Success: `#18765A`
- Warning: `#946016`
- White cards: `#FFFFFF`
- Border: `#E8E4F1`

**Typography (Inter font):**
- Display: 32px / 38px, bold
- Heading: 24px / 30px, bold
- Section: 18px / 24px, semibold
- Body: 14px / 21px
- Label: 14px / 20px, semibold
- Small: 12px / 18px
- Micro: 10px / 14px

**Spacing Scale:** 4, 8, 12, 16, 24, 32, 48  
**Component Sizes:** Buttons 48px, Inputs 52px, Cards 16px radius  
**Reference Frame:** 390 × 844 (mobile), 24px margins

## Current Theme System (Figma Step 1)

Located: `src/theme/`

### Colors (colors.ts)
- Light & dark mode themes
- Primary: Indigo
- Accent: Pink
- Status colors: green (success), amber (warning), red (error)
- Comprehensive palette for all states

### Typography (typography.ts)
- Using Inter font family
- Size scales: display, h1-h3, body, caption, button
- Font weights: 400 (regular), 600 (semibold), 700 (bold)

### Spacing (spacing.ts)
- xs, sm, md, lg, xl: Standard spacing tokens
- Derived from 4px base

### Components (src/components/)
- **Button.tsx**: Primary/secondary/tertiary/destructive variants
- **Input.tsx**: Text input with 52px height
- **Card.tsx**: Standard/item/match variants, 16px radius
- **StatusBadge.tsx**: Semantic status display
- **useComponentFont.ts**: Inter font loading

## 14 Main Screens to Implement

| # | Frame | Current Component | Figma Design | Status |
|---|-------|-------------------|--------------|--------|
| 1 | Home | ProjectsScreen | Greeting + project overview + quick actions | NOT STARTED |
| 2 | Projects | AllProjectsScreen | Project cards + search + filters | NOT STARTED |
| 3 | New Project | CreateProjectScreen | Form with name/character/budget/deadline | NOT STARTED |
| 4 | Reference Added | ReferenceReviewScreen | Upload confirmation + image preview | NOT STARTED |
| 5 | Project Workspace | ProjectDashboardScreen | Header + reference + progress + nav | NOT STARTED |
| 6 | Costume Breakdown | ReferenceReviewProjectScreen | Components + colors + materials | NOT STARTED |
| 7 | Materials | MaterialsPlanningPanel | Material cards + categories + prices | NOT STARTED |
| 8 | Budget | BudgetGuidancePanel | Total + expenses + allocations + warnings | NOT STARTED |
| 9 | Timeline | DynamicPlanPanel | Tasks + deadlines + progress + status | NOT STARTED |
| 10 | Material Comparison | (new or extended) | Price/suitability/availability matrix | NOT STARTED |
| 11 | Task Detail | (new or extended) | Task info + materials + completion | NOT STARTED |
| 12 | Review AI Plan | ReviewPlanModal / similar | Proposals + budget/material impact | NOT STARTED |
| 13 | Plan Updated | Success state | Updated info + approved changes + continue | NOT STARTED |
| 14 | Your Space | ProfileScreen | Profile + settings + preferences | NOT STARTED |

## Implementation Approach

### BATCH 1: Foundation Verification (BEFORE CODING)
1. Verify Figma Step 1 tokens are complete
2. Check theme token coverage
3. Verify Button/Input/Card components work
4. Confirm fonts load correctly
5. Test theme switching (light/dark)

**Files to Verify:**
- `src/theme/colors.ts`, `typography.ts`, `spacing.ts`
- `src/components/buttons/Button.tsx`
- `src/components/inputs/Input.tsx`
- `src/components/cards/Card.tsx`
- `src/theme/useComponentFont.ts`

### BATCH 2: Navigation Mapping
Figma navigation (4 tabs):
- Home → ProjectsScreen (existing)
- Projects → AllProjectsScreen (existing)
- Plan → ProjectDashboardScreen + tabs (existing, needs connection)
- You → ProfileScreen (existing)

Current navigation (5 tabs):
- Projects → ProjectsScreen
- Characters → CharacterStackNavigator
- OwnedItems → OwnedItemStackNavigator
- Marketplace → MarketplaceStackNavigator
- Profile → ProfileScreen

**Decision:** Keep existing 5-tab structure, add Figma design to screens. Characters/OwnedItems/Marketplace remain accessible but not part of main Figma flow. Consider:
- Should "Plan" tab replace or supplement current tabs?
- Should we show Figma 4-tab structure instead?
- Owner decision needed before implementation

### BATCH 3: Home Screen (ProjectsScreen)
**Current:** Shows greeting, upcoming events, projects
**Figma Design:** Similar structure, but with Figma styling
- Greeting with user name
- Active projects section
- Quick action buttons
- Proper Figma spacing/colors/typography
- Use Figma component sizes

**Files to Update:**
- `src/screens/cosplayer/ProjectsScreen.tsx`

### BATCH 4: Projects List Screen (AllProjectsScreen)
**Current:** Shows all user projects
**Figma Design:** Project cards with Figma styling
- Project cards in grid or list
- Search bar
- Filter options
- Create project button
- Empty state

**Files to Update:**
- `src/screens/cosplayer/AllProjectsScreen.tsx`

### BATCH 5: New Project Flow
**Current:** CreateProjectScreen, step-by-step form
**Figma Design:** Match form styling, ensure Figma component sizes
- Project name input
- Character selection
- Budget input
- Event/deadline selection
- Reference upload
- Validation and save

**Files to Update:**
- `src/screens/cosplayer/CreateProjectScreen.tsx`
- Reference upload screens

### BATCH 6: Project Workspace & Costume Breakdown
**Current:** ProjectDashboardScreen, ReferenceReviewProjectScreen
**Figma Design:**
- Dashboard: Header, character reference, progress, tabs
- Costume breakdown: Component list, edit/add/remove actions
- Material cards with colors and prices

**Files to Update:**
- `src/screens/cosplayer/ProjectDashboardScreen.tsx`
- `src/screens/cosplayer/ReferenceReviewProjectScreen.tsx`

### BATCH 7: Core Feature Screens (Materials/Budget/Timeline)
**Current Panels:**
- MaterialsPlanningPanel
- BudgetGuidancePanel
- DynamicPlanPanel

**Figma Design:**
- Apply Figma styling and component sizes
- Use Figma layout patterns
- Maintain existing data connections

**Files to Update:**
- `src/components/MaterialsPlanningPanel.tsx`
- `src/components/BudgetGuidancePanel.tsx`
- `src/components/DynamicPlanPanel.tsx`

### BATCH 8: Additional Screens
- Material Comparison: New or extended component
- Task Detail: May need new dedicated screen
- Review AI Plan: Modal or screen with proposal display
- Plan Updated: Success screen after approval
- Your Space: ProfileScreen with Figma styling

### BATCH 9: Visual Refinement & Testing
- Compare every screen against Figma at 390×844
- Test responsive behavior (320px, 360px, 390px, 768px, 1366px)
- Check spacing, typography, colors, images
- Test button interactions
- Verify scrolling behavior
- Check safe area handling
- Test on Android (browser and device if available)
- Document visual comparison results

## File Structure

### Existing Core Screens
```
src/screens/cosplayer/
  ├── ProjectsScreen.tsx          (Home)
  ├── AllProjectsScreen.tsx        (Projects)
  ├── ProjectDashboardScreen.tsx   (Project Workspace)
  ├── CreateProjectScreen.tsx      (New Project)
  ├── ReferenceReviewScreen.tsx    (Reference flow)
  ├── ReferenceReviewProjectScreen.tsx  (Costume Breakdown)
  ├── ProfileScreen.tsx            (Your Space)
  └── ProjectPlanningScreen.tsx    (Planning/Timeline)
```

### Existing Components (Panels)
```
src/components/
  ├── MaterialsPlanningPanel.tsx   (Materials screen)
  ├── BudgetGuidancePanel.tsx      (Budget screen)
  ├── DynamicPlanPanel.tsx         (Timeline screen)
  ├── buttons/Button.tsx           (Figma Step 1)
  ├── inputs/Input.tsx             (Figma Step 1)
  ├── cards/Card.tsx               (Figma Step 1)
  └── badges/StatusBadge.tsx       (Figma Step 1)
```

### Theme System (Figma Step 1)
```
src/theme/
  ├── colors.ts
  ├── typography.ts
  ├── spacing.ts
  ├── useComponentFont.ts
  └── index.ts
```

## Design Tokens to Use

### Colors
Use theme tokens from `useTheme()` context:
- `themeColors.primary` → Indigo
- `themeColors.accent` → Pink (accent)
- `themeColors.success` → Green (status)
- `themeColors.warning` → Amber (status)
- `themeColors.error` → Red (status)
- `themeColors.background` → Main background
- `themeColors.surface` → Card backgrounds
- `themeColors.text` → Primary text
- `themeColors.textSecondary` → Secondary text
- `themeColors.border` → Borders

### Typography
Use from `typography` theme object:
- `typography.display` (32px bold)
- `typography.h1`, `h2`, `h3` (heading sizes)
- `typography.body` (14px regular)
- `typography.label` (14px semibold)
- `typography.small` (12px)
- `typography.caption` (10px)

### Spacing
Use from `spacing` theme object:
- `spacing.xs` (4px)
- `spacing.sm` (8px)
- `spacing.md` (12px)
- `spacing.lg` (16px)
- `spacing.xl` (24px)
- `spacing.xxl` (32px)

### Component Sizes
- Button height: 48px minimum
- Input height: 52px
- Card radius: 16px (standard), 24px (hero)
- Touch target: 44px minimum

## Testing Strategy

### Visual Testing (localhost:8081)
1. Open each screen in browser
2. Resize viewport to 390×844 (main reference frame)
3. Compare with Figma design frame
4. Check:
   - Spacing (margins, padding)
   - Typography (font size, weight, color)
   - Colors (backgrounds, text, accents)
   - Component sizes (buttons, inputs, cards)
   - Images and icons
   - Safe area handling
   - Scrolling behavior

### Responsive Testing
Test at breakpoints:
- 320px (small phone)
- 360px (standard Android)
- 390px (main frame, iPhone Pro)
- 768px (tablet)
- 1366px (desktop)

### Functional Testing
1. Navigate between tabs
2. Create new project
3. View project details
4. Edit costume components
5. Check budget/timeline/materials screens
6. Test buttons and forms
7. Verify data persistence
8. Test empty states

### Platform Testing
- Browser (primary, localhost:8081)
- Android (device or Expo Go if available)
- iOS (device if available)

## Verification Checklist

Before marking a screen as COMPLETED AND VERIFIED:
1. ✓ Figma frame inspected and understood
2. ✓ Component mapped to existing screen
3. ✓ Design tokens applied (colors, typography, spacing)
4. ✓ Layout matches Figma frame
5. ✓ Spacing matches (margins, padding, gaps)
6. ✓ Typography correct (size, weight, color)
7. ✓ Colors correct (backgrounds, text, accents, status)
8. ✓ Components rendered (buttons, cards, inputs)
9. ✓ Images/icons displayed correctly
10. ✓ Responsive at 390×844 main frame
11. ✓ Responsive at 320px and larger
12. ✓ Safe area respected
13. ✓ Scrolling works without clipping
14. ✓ Buttons functional
15. ✓ Forms editable
16. ✓ Data displays correctly
17. ✓ Empty states show
18. ✓ No TypeScript errors
19. ✓ No console errors
20. ✓ Screenshot captured

## Success Criteria

Task 09 is COMPLETE AND VERIFIED when:
1. All 14 Figma screens implemented
2. Visual design matches Figma at 390×844 viewport
3. Responsive behavior correct at 320px+
4. All existing functionality preserved
5. No regressions in Core 1-4
6. No new TypeScript errors
7. All buttons functional
8. Data displays correctly using real project data
9. Empty states correct
10. Completion report created with evidence

## Known Constraints

- Figma direct access may be restricted (CloudFront 403)
- Migration 031 NOT applied (no persistent database pricing)
- Live Gemini image analysis not approved
- Extraction service /health endpoint returns 404
- 45 modified files from prior tasks remain uncommitted
- 71+ untracked files from prior tasks remain uncommitted

## Next Steps

1. Verify Figma Step 1 foundation
2. Confirm design tokens complete
3. Test Button/Input/Card components
4. Plan navigation structure with owner
5. Begin BATCH 3 (Home screen)
6. Progress through batches sequentially
7. Test visual accuracy at each step
8. Create completion report with evidence

## Notes

- This plan preserves the Figma Step 1 commit (79aef53)
- It does NOT modify the four cores or their backend connections
- It does NOT apply Migration 031 or create Migration 032
- It DOES use existing screens and components
- It DOES apply visual styling from Figma design system
- Uncommitted work from Tasks 02-07 will NOT be reset or deleted
