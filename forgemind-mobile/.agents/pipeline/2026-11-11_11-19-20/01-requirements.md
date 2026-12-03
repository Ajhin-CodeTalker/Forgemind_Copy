# TASK 09: BATCH 1 - HOME SCREEN (ProjectsScreen) FIGMA IMPLEMENTATION
## Requirements Document

**Date:** November 11, 2026  
**Phase:** 2 (Visual Styling Implementation)  
**Status:** REQUIREMENTS DRAFT  
**Complexity:** Medium (single screen, established patterns, no new features)

---

## SUMMARY

Apply Figma design tokens and visual styling to the existing ProjectsScreen component (Home tab entry point) while preserving all functional behaviors, navigation callbacks, and AI core integrations. The implementation must match the approved Figma frame (01 · Home, node 2:9655) at the specified viewport sizes and support both light and dark modes.

**Key constraint:** This is a styling-only task. All project data fetching, AI readiness computation, navigation routing, and backend integrations remain unchanged. No new functionality will be added; existing features will be visually refined to match the design system.

---

## FUNCTIONAL REQUIREMENTS

### 1. Greeting Section
- **FR1.1:** Display greeting using h1 typography (32px, bold) for "Welcome back," text
- **FR1.2:** Display user display name using h2 typography (24px, bold) on the next line
- **FR1.3:** Apply color `colors.textPrimary` to greeting and `colors.textPrimary` to name
- **FR1.4:** Position greeting section with vertical padding `spacing.xl` (24px) and horizontal padding `spacing.lg` (16px)
- **FR1.5:** Background color: `colors.backgroundLight` (inherited from scroll container)

### 2. Section Headers (Upcoming Events, My Projects)
- **FR2.1:** Apply typography `typography.h3` (18px, semibold) to all section titles
- **FR2.2:** Section header layout: flexbox row with space-between for title and optional right element (e.g., project count badge)
- **FR2.3:** Margin top: `spacing.xl` (24px) for "My Projects" section header
- **FR2.4:** Margin bottom: `spacing.lg` (16px) to section content
- **FR2.5:** Text color: `colors.textPrimary`

### 3. Project Cards (Primary UI Components)
- **FR3.1:** Container background: `colors.surface`
- **FR3.2:** Border: 1px solid `colors.border`
- **FR3.3:** Border radius: `borderRadius.lg` (16px)
- **FR3.4:** Padding: `spacing.lg` (16px) on all sides
- **FR3.5:** Margin bottom: `spacing.lg` (16px) between cards
- **FR3.6:** Use StandardCard component (already established in codebase)
- **FR3.7:** Card minimum height: 140px (enforced via stylesheet to prevent collapse on short text)

### 4. Project Card Header (Title, Status Badge, Brief Status Chip)
- **FR4.1:** Project name text uses typography `typography.h3` (18px, semibold), color `colors.textPrimary`, weight 700
- **FR4.2:** Brief status chip (if present) uses typography `typography.caption` (12px), background `colors.warning + '20'`, color `colors.warning`, border radius `borderRadius.full`
- **FR4.3:** Status badge (pending/active/completed/cancelled) positioned in top-right corner of card header
- **FR4.4:** Status badge uses semantic colors: pending=amber, active=blue/primary, completed=green, cancelled=gray

### 5. Project Card Metadata (Character, Variant, Event, Deadline)
- **FR5.1:** Character name and variant displayed using typography `typography.body` (14px, regular), color `colors.textSecondary`
- **FR5.2:** Linked event info (if present) shown with calendar icon, event name, and countdown using typography `typography.caption` (12px)
- **FR5.3:** Deadline displayed with clock icon using typography `typography.caption` (12px)
- **FR5.4:** All metadata rows use `spacing.xs` (4px) margin-top between rows
- **FR5.5:** Event countdown color: `colors.warning` when event is within 7 days

### 6. Readiness Bar (Progress Visualization)
- **FR6.1:** Track background: `colors.border` (light gray)
- **FR6.2:** Fill height: 4px (not 8px as currently implemented)
- **FR6.3:** Border radius: `borderRadius.full` (fully rounded)
- **FR6.4:** Dynamic fill color based on readiness percentage:
  - ≥60% = `colors.success` (green)
  - 30-59% = `colors.warning` (amber)
  - <30% = `colors.error` (red)
- **FR6.5:** Only render readiness bar if project has `character_id` (no bar for projects awaiting character selection)
- **FR6.6:** Readiness label ("Readiness") uses typography `typography.caption` (12px), color `colors.textSecondary`
- **FR6.7:** Readiness percentage uses typography `typography.caption` (12px), color `colors.textPrimary`, weight 700

### 7. Project Card Footer (Action Hint and Chevron)
- **FR7.1:** Display context-aware hint text using typography `typography.caption` (12px), color `colors.primary`, weight 600
  - "Choose character" if `brief_status === 'needs_character'`
  - "Open dashboard" otherwise
- **FR7.2:** Right-aligned chevron-forward icon (`Ionicons name="chevron-forward"`, size 18, color `colors.primary`)
- **FR7.3:** Margin top: `spacing.md` (12px)

### 8. Event Cards (Upcoming Events Section)
- **FR8.1:** Event card styling mirrors project card (border, radius, padding, surface color)
- **FR8.2:** Event icon (calendar) in left circle background `colors.surface`, size 40px, icon size 20px
- **FR8.3:** Event title uses typography `typography.body` (14px, bold), color `colors.textPrimary`
- **FR8.4:** Event organizer and location use typography `typography.caption` (12px), color `colors.textSecondary`
- **FR8.5:** Event date row: date on left, countdown badge on right
- **FR8.6:** Countdown badge background: `colors.surface` (default), `colors.success` (today), `colors.warning` (within 7 days)
- **FR8.7:** Countdown badge text color: `colors.textPrimary` (default), white (success/warning states)
- **FR8.8:** Meetup button: flex row with icon, uses primary color with 15% opacity background

### 9. Contest and Calendar Entry Cards
- **FR9.1:** Use StandardCard with padding `spacing.lg` (16px)
- **FR9.2:** Layout: horizontal flex row with icon (24px), text area (flex 1), chevron
- **FR9.3:** Title uses typography `typography.body` (14px, weight 700), color `colors.textPrimary`
- **FR9.4:** Subtitle uses typography `typography.caption` (12px), color `colors.textSecondary`

### 10. Empty State (No Projects)
- **FR10.1:** Centered vertically and horizontally
- **FR10.2:** Icon: `Ionicons name="folder-open-outline"`, size 36, color `colors.textDisabled`
- **FR10.3:** Title uses typography `typography.h3` (18px), color `colors.textPrimary`, weight 700
- **FR10.4:** Subtitle uses typography `typography.body` (14px), color `colors.textSecondary`, centered
- **FR10.5:** Vertical padding: `spacing.xxxl` (48px) top/bottom
- **FR10.6:** Horizontal padding: `spacing.lg` (16px)
- **FR10.7:** Subtitle line height: 20px for readability

### 11. Buttons (Action Controls)
- **FR11.1:** "Start a new project" button: primary variant, full width, height 48px minimum
- **FR11.2:** "See all projects" button (if count > MAX_CARDS_INITIAL): tertiary variant, full width, height 48px minimum
- **FR11.3:** Button margin bottom: `spacing.lg` (16px)
- **FR11.4:** Use existing Button component with established typography and padding

### 12. Migration Message (Toast-like Display)
- **FR12.1:** Display only if migration occurs on mount
- **FR12.2:** Background: `colors.success + '15'` (success with transparency)
- **FR12.3:** Border radius: `borderRadius.md` (12px)
- **FR12.4:** Text uses typography `typography.body` (14px), color `colors.success`
- **FR12.5:** Auto-dismiss after 5 seconds
- **FR12.6:** Margin bottom: `spacing.md` (12px)

### 13. Container and Scroll Properties
- **FR13.1:** Container background: `colors.backgroundLight`
- **FR13.2:** Content padding: `spacing.lg` (16px) horizontal, `spacing.lg` (16px) top, `spacing.xxl` (32px) bottom
- **FR13.3:** ScrollView with contentContainerStyle for proper spacing
- **FR13.4:** No explicit max-width constraints (responsive to viewport)

---

## NON-FUNCTIONAL REQUIREMENTS

### NFR1: Responsive Design
- **NFR1.1:** Support viewport widths: 320px, 360px, 390px, 768px, 1366px
- **NFR1.2:** No horizontal overflow or text clipping at 320px
- **NFR1.3:** Cards maintain readable width; no custom grid layout required at tablet/desktop (use full-width cards)
- **NFR1.4:** Touch targets (buttons, cards) maintain minimum 44px height

### NFR2: Theme and Appearance
- **NFR2.2:** All colors from established `colors` export (theme-aware, supports light and dark modes)
- **NFR2.3:** Typography from established `typography` export (no inline font sizes or weights)
- **NFR2.4:** Spacing from `spacing` object (4, 8, 12, 16, 24, 32, 48px scale)
- **NFR2.5:** Border radii from `borderRadius` object (`sm`, `md`, `lg`, `full`)

### NFR3: Performance
- **NFR3.1:** No new renders introduced; preserve existing memoization and callbacks
- **NFR3.2:** StyleSheet creation remains at module level (no inline StyleSheet.create in render)
- **NFR3.3:** No new context providers or hooks introduced
- **NFR3.4:** Functional components remain functional components

### NFR4: Accessibility
- **NFR4.1:** No new accessibility barriers introduced
- **NFR4.2:** Text contrast ratios meet WCAG AA minimum (4.5:1 for small text, 3:1 for large text)
- **NFR4.3:** Touch targets remain accessible (≥44px)
- **NFR4.4:** Card press handlers remain keyboard-accessible (TouchableOpacity preserves accessibility)

### NFR5: Platform Compatibility
- **NFR5.1:** Preserve existing Android and iOS support
- **NFR5.2:** No platform-specific styling introduced unless required by design
- **NFR5.3:** Safe area handling preserved (no new useSafeAreaInsets or edge-case padding)
- **NFR5.4:** Existing Expo Go testing workflow unchanged

### NFR6: Code Style and Maintenance
- **NFR6.1:** Follow existing ProjectsScreen coding patterns (component imports, context usage, callback patterns)
- **NFR6.2:** Maintain existing TypeScript strict mode compliance
- **NFR6.3:** No new dependencies introduced
- **NFR6.4:** StyleSheet organization mirrors existing patterns (grouped by section)

---

## ACCEPTANCE CRITERIA

### Visual Verification
1. **AC1.1:** Home screen screenshot at 390×844 viewport matches Figma frame (01 · Home, node 2:9655) in layout, spacing, typography, and colors
2. **AC1.2:** Greeting section displays "Welcome back," in h1 (32px) and user name in h2 (24px) with proper vertical spacing
3. **AC1.3:** Project cards use 16px border radius, surface color background, 1px border, and 16px padding
4. **AC1.4:** Readiness bar displays at 4px height with dynamic colors (green/amber/red) based on percentage
5. **AC1.5:** Section headers use h3 typography (18px, semibold) with consistent spacing
6. **AC1.6:** All text colors match theme tokens (primary text, secondary text, accent colors)

### Functional Verification
7. **AC2.1:** Existing navigation callbacks (`onStartProject`, `onBrowseCharacters`, `onOpenProject`, etc.) remain wired and functional
8. **AC2.2:** Project card taps trigger `onOpenProject` callback with correct project ID
9. **AC2.3:** "Start a new project" button triggers `onStartBrief` callback
10. **AC2.4:** "See all projects" button (if visible) triggers `onSeeAllProjects` callback
11. **AC2.5:** Empty state displays correctly when user has no projects
12. **AC2.6:** Upcoming events section displays events linked to projects with correct date formatting and countdowns

### Data Preservation
13. **AC3.1:** All project data from ProjectsContext remains unchanged and correctly displayed
14. **AC3.2:** Character and variant lookups remain functional
15. **AC3.3:** Event linking and filtering logic preserved
16. **AC3.4:** Meetup count derivation (meetupCountFor) preserved
17. **AC3.5:** Migration logic (migrateBriefsToProjects) remains unmodified

### Build and Runtime
18. **AC4.1:** TypeScript compilation succeeds with no new errors
19. **AC4.2:** No console errors or warnings at localhost:8081 (excluding pre-existing)
20. **AC4.3:** App loads without crashes
21. **AC4.4:** Home tab navigation and tab bar work as expected

### Responsive Testing
22. **AC5.1:** Screenshot at 320px viewport shows no overflow or clipped text
23. **AC5.2:** Screenshot at 390px viewport matches Figma design
24. **AC5.3:** Screenshot at 768px viewport shows responsive layout (full-width cards remain readable)
25. **AC5.4:** No horizontal scrolling at any tested viewport width

### Dark Mode
26. **AC6.1:** Visual styling renders correctly in light mode
27. **AC6.2:** Visual styling renders correctly in dark mode (colors adjust automatically via theme)
28. **AC6.3:** Text contrast maintained in both light and dark modes

### All AI Cores Preserved
29. **AC7.1:** AI Core 1 (Character Recommendation) logic and context integration unchanged
30. **AC7.2:** AI Core 2 (Material & Budget Guidance) logic and context integration unchanged
31. **AC7.3:** AI Core 3 (Readiness Computation) logic and display unchanged
32. **AC7.4:** AI Core 4 (Proposal & Plan Generation) logic and context integration unchanged

### No Functional Regression
33. **AC8.1:** Event display, filtering, and countdown logic works correctly
34. **AC8.2:** Project status badge display and mapping unchanged
35. **AC8.3:** Brief status chip display logic unchanged
36. **AC8.4:** All existing prop callbacks receive correct values

---

## ASSUMPTIONS

### Design Specifications
1. **A1:** Figma frame (01 · Home, node 2:9655) represents the source of truth for visual layout and styling
2. **A2:** Design tokens (colors, typography, spacing, borderRadius) from `TASK-09-VISUAL-STYLING-GUIDE.md` are complete and authoritative
3. **A3:** Current theme implementation (`useTheme()`, `colors`, `typography`, `spacing`, `borderRadius`) fully supports the Figma design spec
4. **A4:** Figma sample data (Lunar Knight character, USD $800 budget, Nov 28 date) are placeholders; no production defaults are embedded in the design

### Existing Code State
5. **A5:** ProjectsScreen.tsx exists and contains all required data fetching, readiness computation, and navigation logic
6. **A6:** All context providers (UserContext, ProjectsContext, EventsContext, MeetupsContext) provide correct data
7. **A7:** StandardCard, Button, StatusBadge, and other shared components are available and styled correctly
8. **A8:** Theme system (`colors`, `typography`, `spacing`, `borderRadius`) is fully functional and theme-aware
9. **A9:** All four AI cores are properly integrated and functional in the application

### Platform and Testing
10. **A10:** Expo 58 is the active development environment (per AGENTS.md)
11. **A11:** localhost:8081 is the active testing endpoint for Metro bundler
12. **A12:** Both Android and iOS platforms must be supported (no platform-specific styling)
13. **A13:** Browser screenshots at specified widths are the primary verification method
14. **A14:** React Native DevTools and browser DevTools are available for debugging

---

## OUT OF SCOPE

### Features Not Included
1. **O1:** New functionality for project creation, editing, or deletion (existing flows only)
2. **O2:** New data fetching or API integration (use existing ProjectsContext)
3. **O3:** New navigation structure (existing 4-tab navigation is preserved)
4. **O4:** Changes to database schema or backend API contracts
5. **O5:** Changes to any of the four AI cores (Character, Material, Budget, Readiness)
6. **O6:** New component library components (use existing StandardCard, Button, etc.)
7. **O7:** Animation or transition effects (not specified in Figma design guide)

### Deferred Work
8. **O8:** BATCH 2 (Projects screen) - will be implemented after this batch is completed and verified
9. **O9:** BATCH 3+ (remaining 12 screens) - deferred to subsequent phases
10. **O10:** Advanced layout patterns (grid, masonry) - use full-width cards as specified
11. **O11:** Internationalization or multi-language support (not in scope)

### Known Limitations Accepted
12. **O12:** Figma access via MCP may be blocked; design documentation is authoritative alternative
13. **O13:** Existing untracked files and modifications are preserved as-is
14. **O14:** No breaking changes to existing navigation or prop contracts

---

## DESIGN REVIEW NOTES

**This document was authored based on:**
- Figma design spec (`TASK-09-VISUAL-STYLING-GUIDE.md`)
- Approved design plan (`FIGMA-IMPLEMENTATION-PLAN-2026-11-11.md`)
- Existing ProjectsScreen implementation (`src/screens/cosplayer/ProjectsScreen.tsx`)
- Local build audit confirming 4-tab navigation structure
- Theme system exports and component library

**No ambiguities identified; design tokens and styling requirements are explicit.**

If design review finds discrepancies between this document and the approved Figma frames, the review can request clarification before implementation proceeds.

---

**Document Status:** Ready for Design Review  
**Next Step:** Approval or revisions before implementation phase begins

