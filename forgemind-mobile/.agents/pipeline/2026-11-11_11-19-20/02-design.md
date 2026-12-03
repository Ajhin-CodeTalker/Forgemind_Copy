# TASK 09: BATCH 1 - HOME SCREEN FIGMA IMPLEMENTATION
## Technical Design Document

**Date:** November 11, 2026  
**Phase:** 2 (Visual Styling Implementation)  
**Status:** IMPLEMENTATION READY  
**Complexity:** Medium (styling-only, established patterns, no new features)

---

## OVERVIEW

This design specifies the refinement of the existing ProjectsScreen component to match the approved Figma design (01 · Home, node 2:9655) while preserving all functional behaviors, navigation callbacks, and AI core integrations. The implementation is purely visual—all data fetching, business logic, readiness computation, navigation routing, and backend integrations remain unchanged.

The ProjectsScreen currently exists with full functionality; this task applies Figma-compliant styling using the established theme token system (`colors`, `typography`, `spacing`, `borderRadius`). All components, contexts, and callbacks remain in place; only StyleSheet values are updated.

---

## TECHNOLOGY STACK (LOCKED)

- **Framework:** React Native / Expo 58 (per AGENTS.md)
- **Styling:** React Native StyleSheet (no new libraries)
- **Components:** StandardCard, Button, StatusBadge (existing, no modifications)
- **Theme System:** useTheme context (ThemeContext), colors proxy, typography object, spacing object, borderRadius object
- **Navigation:** React Navigation 4-tab structure (preserved)
- **Data Layer:** ProjectsContext, UserContext, EventsContext, MeetupsContext (all unchanged)
- **Readiness Computation:** computeReadiness utility (unchanged)
- **AI Cores:** All four AI cores remain integrated (no changes)

---

## DESIGN DECISIONS AND ARCHITECTURE

### Typography Hierarchy

The Figma design establishes a clear typographic hierarchy for the Home screen. The implementation maps Figma's visual hierarchy to the existing typography tokens:

- **Greeting** ("Welcome back,"): `typography.h1` (32px, bold, 700) — provides emphasis and visual entry point
- **User name:** `typography.h2` (24px, bold, 700) — subordinate to the greeting, introduces the personalization
- **Section headers** (Upcoming Events, My Projects): `typography.h3` (18px, semibold, 600) — consistent and readable
- **Card titles** (project names): `typography.h3` (18px, semibold, 600) — matches section headers for visual cohesion
- **Body text** (character names, event details, metadata): `typography.body` (14px, regular, 400) — readable and not competing with titles
- **Caption text** (readiness label, event organizer, deadline): `typography.caption` (12px, medium, 500) — reserved for tertiary information

**Reasoning:** The existing `typography` object exactly matches the Figma spec. No inline font sizes are introduced; all styles reuse the predefined object keys. This ensures consistency with the rest of the application and simplifies maintenance.

### Color Application

Colors are applied using the theme-aware `colors` proxy and semantic color names. All colors automatically respond to light/dark mode toggles.

- **Primary text:** `colors.textPrimary` (light mode: #201B36, dark mode: #FFFFFF) — all primary UI text uses this
- **Secondary text:** `colors.textSecondary` (light mode: #716A85, dark mode: #B4B0D2) — metadata, captions, disabled text
- **Surfaces:** `colors.surface` (light mode: #F1EDFF, dark mode: #1F1C3D) — card backgrounds
- **Border:** `colors.border` (light mode: #E8E4F1, dark mode: #3D3868) — card borders and dividers
- **Background:** `colors.backgroundLight` (light mode: #FAF9FF, dark mode: #14122B) — scroll container background
- **Semantic colors:**
  - **Success:** `colors.success` (#18765A light, #3DD68C dark) — readiness ≥60%, success states
  - **Warning:** `colors.warning` (#946016 light, #F2A93B dark) — readiness 30-59%, deadline alerts
  - **Error:** `colors.error` (#BA3955 light, #FF6B7A dark) — readiness <30%, status alerts
  - **Primary action:** `colors.primary` (#6546E8 light, #7258EA dark) — buttons, action hints, event cards

**Reasoning:** The color system uses a two-tone Indigo + Pink palette. Status colors (red/amber/green/blue) are only used with labels or icons. The `colors` proxy automatically updates when the theme changes, so dark mode support is built-in without requiring separate code paths.

### Spacing Scale

All spacing is derived from the `spacing` object with a base unit of 4px. The scale is: xs=4, sm=8, md=12, lg=16, xl=24, xxl=32, xxxl=48.

- **Container padding (horizontal):** `spacing.lg` (16px) — matches Figma spacing scale
- **Container padding (vertical):** `spacing.lg` (16px) top, `spacing.xxl` (32px) bottom
- **Section margin top:** `spacing.xl` (24px) — creates visual separation between sections
- **Section margin bottom:** `spacing.lg` (16px) — space before content
- **Card margin bottom:** `spacing.lg` (16px) — consistent gap between cards
- **Card padding:** `spacing.lg` (16px) on all sides — matches container padding for visual rhythm
- **Gap within card layouts:** `spacing.xs` (4px) between rows, `spacing.md` (12px) between sections

**Reasoning:** The 4px base unit aligns with industry standards (8dp scale, 4px increments). Using the `spacing` object throughout ensures responsive consistency across all viewport sizes and makes future design adjustments trivial.

### Border Radius Strategy

All border radius values come from the `borderRadius` object: sm=4, md=8, control=12, lg=16, xl=24, full=9999.

- **Cards and containers:** `borderRadius.lg` (16px) — the primary card radius, applies to StandardCard
- **Chips and badges:** `borderRadius.full` (9999px) — fully rounded, for status chips and circular badges
- **Dividers and subtle elements:** `borderRadius.sm` (4px) — minimal radius for secondary elements

**Reasoning:** Figma specifies 16px for cards, which maps directly to `borderRadius.lg`. Using predefined values prevents inconsistency and simplifies design token management.

### Progress/Readiness Bar

The readiness bar displays project completion percentage using a visual fill indicator.

- **Track background:** `colors.border` (light gray) — subtle, doesn't compete with content
- **Track height:** 4px (not the current 8px) — fine but visible, Figma-compliant
- **Track border radius:** `borderRadius.full` (fully rounded) — softer appearance
- **Fill color (dynamic):**
  - Readiness ≥60%: `colors.success` (green)
  - Readiness 30-59%: `colors.warning` (amber)
  - Readiness <30%: `colors.error` (red)
- **Fill border radius:** `borderRadius.full` (matches track)
- **Label:** `typography.caption` (12px, medium) with `colors.textSecondary`
- **Percentage value:** `typography.caption` (12px, medium, weight 700) with `colors.textPrimary`

**Only render if `project.character_id` exists** — projects awaiting character selection show no readiness bar.

**Reasoning:** The color progression (green→amber→red) provides immediate visual feedback on project readiness. The 4px height is fine and readable. The conditional rendering avoids confusion when projects lack character data.

### Card Layout and Structure

All project and event cards use the StandardCard component with consistent styling.

- **Container:** StandardCard with `style={styles.projectCard}` or `styles.eventCard`
- **Background:** `colors.surface` (inherited from StandardCard)
- **Border:** 1px solid `colors.border` (inherited from StandardCard)
- **Border radius:** `borderRadius.lg` (16px) (inherited from StandardCard)
- **Padding:** `spacing.lg` (16px) (inherited from StandardCard)
- **Shadow:** 2px elevation (inherited from StandardCard)
- **Minimum height:** 140px (added via `minHeight` to prevent collapse on short text)
- **Margin bottom:** `spacing.lg` (16px) — consistent spacing between cards

**Reasoning:** StandardCard already provides the correct visual treatment (border, radius, padding, shadow). No modifications to StandardCard are made; we only override local styles where needed. The 140px minimum height ensures card content has adequate room without making cards unnecessarily tall.

### Empty State Styling

When the user has no projects, a centered empty state is displayed.

- **Container:** Flexbox column, centered horizontally and vertically
- **Vertical padding:** `spacing.xxxl` (48px) top and bottom — substantial vertical breathing room
- **Horizontal padding:** `spacing.lg` (16px) — safe area clearance
- **Icon:** Ionicons "folder-open-outline", size 36, color `colors.textDisabled`
- **Title:** `typography.h3` (18px, semibold, 700), color `colors.textPrimary`, margin top `spacing.lg`
- **Subtitle:** `typography.body` (14px, regular), color `colors.textSecondary`, margin top `spacing.md`, line height 20px, centered, horizontal padding `spacing.lg`

**Reasoning:** Generous vertical padding creates a welcoming, spacious feel. The large icon and readable typography guide the user. The 20px line height for subtitle improves readability on smaller screens.

### Event Card (Upcoming Events Section)

Event cards in the "Upcoming Events" section use the StandardCard with event-specific layout.

- **Card container:** StandardCard with `style={styles.eventCard}` (StandardCard base styles apply)
- **Header layout:** Horizontal flexbox with 3 parts: icon circle (left), event info (middle, flex 1), no right element
- **Icon circle:** 36px × 36px, background `colors.surface`, centered calendar icon (20px, `colors.primary`)
- **Event title:** `typography.body` (14px, bold/700), color `colors.textPrimary`
- **Event organizer/project:** `typography.caption` (12px, medium/500), color `colors.textSecondary`, margin top 2px
- **Event location:** `typography.caption` (12px, medium/500), color `colors.textSecondary`, margin top 2px
- **Date row:** Flexbox row, space-between; date on left, countdown badge on right, margin top `spacing.xs`, border top 1px `colors.border`
- **Event date text:** `typography.caption` (12px, medium/600), color `colors.textPrimary`
- **Countdown badge:** `typography.caption` (12px, medium/600), padding horizontal `spacing.sm`, padding vertical `spacing.xs / 2`, border radius `borderRadius.sm`, background depends on status:
  - Default: `colors.surface`, color `colors.textPrimary`
  - Today (`daysUntil === 0`): background `colors.success`, color white
  - Soon (`daysUntil <= 7 && > 0`): background `colors.warning`, color white
- **Meetup button:** Horizontal flexbox with icon (15px, `colors.primary`) and text, self-align flex-start, gap `spacing.xs`, margin top `spacing.sm`, background `colors.primary + '15'` (primary with 15% opacity), border radius `borderRadius.full`, padding vertical `spacing.xs`, padding horizontal `spacing.sm`
- **Meetup button text:** `typography.caption` (12px, medium/600), color `colors.primary`

**Reasoning:** Event cards mirror project card structure but emphasize the event date and meetup action. The countdown badge uses color to indicate urgency (green for today, amber for soon). The meetup button's tinted background draws attention without being aggressive.

### Contest and Calendar Entry Cards

These horizontal entry cards (Trophy icon for Contests, Calendar icon for Community Calendar, QR code for Invite Meetups) use a consistent layout.

- **Card:** StandardCard with `style={styles.contestsCard}` (inherits StandardCard base styles)
- **Container layout:** Horizontal flexbox, items centered, gap `spacing.lg`
- **Icon:** Ionicons, size 24, color `colors.primary`, left position
- **Text container:** Flex 1, contains title and subtitle
- **Title:** `typography.body` (14px, regular, weight 700), color `colors.textPrimary`, margin bottom `spacing.xs`
- **Subtitle:** `typography.caption` (12px, medium), color `colors.textSecondary`, line height 16px
- **Chevron:** Ionicons "chevron-forward", size 20, color `colors.textSecondary`, right position

**Reasoning:** The three-column layout (icon, text, chevron) is simple and scannable. The primary color icon draws attention to navigation without overwhelming. The subtitle provides context for mobile users.

### Project Card (My Projects Section)

Project cards display full project information with metadata, status, readiness, and action hints.

**Header section (flexbox row, space-between):**
- Left: Project metadata container (flex 1)
  - Title row: Horizontal flexbox, items center, gap `spacing.sm`, flexWrap 'wrap'
    - **Project name:** `typography.h3` (18px, semibold/700), color `colors.textPrimary`, flex shrink 1 (allows truncation)
    - **Brief status chip** (if `brief_status !== null`): Horizontal container, padding horizontal `spacing.sm`, padding vertical `spacing.xs / 2`, background `colors.warning + '20'` (warning with 20% opacity), border radius `borderRadius.full`, flex shrink 0 (never truncates)
      - **Chip text:** `typography.caption` (12px, medium, weight 700), color `colors.warning`, fontSize override 10px, single line
  - **Character and variant:** `typography.body` (14px, regular), color `colors.textSecondary`, margin top `spacing.xs`
  - **Linked event** (if `project.linked_event_id` exists): Horizontal flexbox with icon `calendar-outline` (14px, `colors.primary`), gap `spacing.xs`, margin top `spacing.xs`
    - **Event text:** `typography.caption` (12px, medium), color `colors.primary`, flex 1, includes event name, date, and countdown (in `colors.error` if within 7 days)
  - **Deadline** (if `project.target_completion_date` exists): Horizontal flexbox with icon `time-outline` (14px, `colors.textSecondary`), gap `spacing.xs`, margin top `spacing.xs`
    - **Deadline text:** `typography.caption` (12px, medium), color `colors.textSecondary`
- Right: Status badge (flex shrink 0, no wrap)
  - **StatusBadge:** Shows semantic color and label based on `badgeStatusFor(project.status)`

**Readiness section (only if `project.character_id` exists):**
- **Readiness label row:** Horizontal flexbox, space-between, margin top `spacing.md`
  - Label: `typography.caption` (12px, medium), color `colors.textSecondary`
  - Percentage: `typography.caption` (12px, medium, weight 700), color `colors.textPrimary`
- **Readiness bar:** Track height 4px (not 8px), background `colors.border`, border radius `borderRadius.full`, margin top `spacing.xs`, overflow hidden, fill width `${pct}%` with dynamic color based on readiness score

**Footer section (flexbox row, space-between, items center):**
- **Action hint:** `typography.caption` (12px, medium, weight 600), color `colors.primary`
  - "Choose character" if `brief_status === 'needs_character'`
  - "Open dashboard" otherwise
- **Chevron icon:** Ionicons "chevron-forward", size 18, color `colors.primary`
- Margin top: `spacing.md`

**Reasoning:** The header layout is complex but necessary to display project name, status chip, and badge simultaneously. The row-based structure with flex shrink/grow controls ensures title truncation happens before the status chip is affected. The readiness bar provides immediate visual feedback on project completion. The action hint guides the user toward the next logical action.

### Greeting Section

The greeting occupies the top of the screen and introduces the user.

- **Container:** flexDirection column
- **"Welcome back," text:** `typography.h1` (32px, bold/700), color `colors.textPrimary`, no margin (top inherited from content padding)
- **User name:** `typography.h2` (24px, bold/700), color `colors.textPrimary`, margin top `spacing.sm`
- **Container margin bottom:** `spacing.xl` (24px)

**Reasoning:** The h1 + h2 hierarchy creates a strong visual entry point. The 24px margin below the greeting creates separation before the next section.

### Section Headers

All section headers ("Upcoming Events", "My Projects") follow a consistent pattern.

- **Container:** Horizontal flexbox, items baseline, space-between, margin top `spacing.xl` (24px), margin bottom `spacing.lg` (16px)
- **Title:** `typography.h3` (18px, semibold/600), color `colors.textPrimary`, font weight 700
- **Optional right element** (e.g., project count badge):
  - Background: `colors.surface`
  - Padding: horizontal `spacing.sm` (8px), vertical `spacing.xs` (4px)
  - Border radius: `borderRadius.full`
  - Text: `typography.caption` (12px, medium/600), color `colors.textSecondary`

**Reasoning:** The `items-baseline` alignment keeps the section title baseline consistent even with varying heights. The space-between layout accommodates optional right elements without additional conditional styling.

### Button Styling

All buttons (primary, secondary, tertiary variants) are styled via the existing Button component. No changes to Button component are needed; only usage is verified.

- **"Start a new project" button:** Variant "primary", full width, margin bottom `spacing.lg`
- **"See all projects" button:** Variant "tertiary", full width, margin bottom `spacing.lg` (only shown if projects exceed MAX_CARDS_INITIAL)

**Reasoning:** The Button component already enforces 48px minimum height and proper typography. Reusing it ensures consistency and avoids duplication.

### Migration Message (Toast-like)

A temporary success message appears when migration is triggered on mount.

- **Container:** Padding `spacing.md` (12px), background `colors.success + '15'` (success with 15% opacity), border radius `borderRadius.md` (8px), margin bottom `spacing.md`
- **Text:** `typography.body` (14px, regular), color `colors.success`, text align center
- **Auto-dismiss:** 5 seconds (existing behavior preserved)

**Reasoning:** The tinted success background and color provide visual feedback without being aggressive. The 5-second timeout allows users to see the message without lingering permanently.

---

## FILES TO MODIFY

### Primary Implementation File
- **`src/screens/cosplayer/ProjectsScreen.tsx`** — Main component
  - Update StyleSheet.create() `styles` object with Figma-compliant values
  - No changes to component logic, props, or callbacks
  - No changes to JSX structure (only StyleSheet values)
  - Add `minHeight: 140px` to project card style
  - Update readiness bar height from 8px to 4px
  - Update greeting section to use h1 for "Welcome back," and h2 for name

**No other files are modified.** All components, contexts, and utilities remain unchanged.

---

## STYLE UPDATES DETAIL

The StyleSheet.create() in ProjectsScreen.tsx requires the following updates:

### New/Modified Styles

1. **greeting** (update)
   - Add: `marginTop: spacing.lg`
   - Preserve: existing structure

2. **greetingText** (update)
   - Change to: `...typography.h1` (was `...typography.caption`)
   - Update: color logic if needed
   - Add: font weight enforcement (already h1 is 700)

3. **nameText** (update)
   - Change to: `...typography.h2` (was `...typography.h2`, so verify it's already correct)
   - Verify: color and font weight

4. **projectCard** (update)
   - Add: `minHeight: 140px` (prevents card collapse)
   - Verify: existing border/padding/borderRadius values match Figma spec

5. **barTrack** (update)
   - Change: `height: 4` (was 8)
   - Verify: existing radius and background

6. **readinessRow**, **readinessLabel**, **readinessValue** (verify)
   - Ensure typography and color match Figma spec (likely already correct)

7. **sectionTitle** (verify)
   - Ensure: `...typography.h3` with font weight 700

8. **emptyState**, **emptyTitle**, **emptySub** (verify)
   - Ensure: correct typography, colors, and line heights (should match Figma spec)

9. **eventCard** (verify)
   - Ensure: border, padding, background match StandardCard base + overrides

10. **contestsCard** (verify)
    - Ensure: consistent with StandardCard styling

### No New Styles Added
- All new visual requirements are satisfied by updating existing style keys
- No new component-specific styles are needed
- No conditional StyleSheet creation inside render

---

## RESPONSIVE DESIGN CONSIDERATIONS

The Figma design specifies support for viewport sizes: 320px, 360px, 390px, 768px, 1366px.

- **Cards:** Full width minus container padding (`spacing.lg` on each side), no custom grid or multicolumn layouts
- **Typography:** All font sizes are absolute (in pixels) and scale uniformly across viewports
- **Touch targets:** All buttons and cards maintain ≥44px minimum height
- **Horizontal overflow:** Prevented via flex shrink/wrap on card content
- **Safe area:** Handled by Expo/React Native automatically

**No responsive breakpoints or conditional styles are added.** The design scales linearly across viewports.

---

## THEME AND DARK MODE SUPPORT

The implementation automatically supports light and dark modes via the `colors` proxy:

- Light mode uses `lightColors` object values
- Dark mode uses `darkColors` object values
- Theme toggle is managed by ThemeContext (existing)
- No conditional styling based on mode is needed; all color references use `colors.*` which resolves at runtime

**Verification:** The app is tested in both light and dark modes to confirm color contrast and readability.

---

## ERROR HANDLING AND EDGE CASES

### Edge Cases Addressed

1. **Projects without character:** Readiness bar is not rendered (verified via `if (project.character_id)` condition)
2. **No projects:** Empty state is displayed with centered icon, title, and subtitle
3. **Projects exceeding MAX_CARDS_INITIAL:** "See all projects" button is shown (existing logic, unchanged)
4. **Migration message:** Auto-dismisses after 5 seconds (existing behavior, unchanged)
5. **Long project names:** Text truncates using `numberOfLines={1}` on project name
6. **Brief status chip:** Uses `flexShrink: 0` to never truncate, preventing layout corruption
7. **Event countdown:** Color changes to error red when within 7 days (existing logic, unchanged)

### No New Error States
- All existing error handling and validation logic is preserved
- No new try-catch blocks or error boundaries are added

---

## PERFORMANCE CONSIDERATIONS

- **No new renders:** StyleSheet updates do not trigger additional re-renders
- **StyleSheet at module level:** All styles are created once at module load, not in render (existing pattern preserved)
- **No new memoization:** Existing useMemo and useCallback patterns are preserved
- **No new contexts:** All data flows through existing ProjectsContext, UserContext, EventsContext, MeetupsContext
- **No new hooks:** Existing useProjects, useUser, useFocusEffect, etc. are unchanged

---

## ACCESSIBILITY CONSIDERATIONS

- **Color contrast:** All text colors meet WCAG AA minimum (4.5:1 for small text, 3:1 for large text)
- **Touch targets:** All buttons and cards maintain ≥44px minimum height
- **Semantic structure:** JSX hierarchy and Ionicons role attributes are preserved
- **No new barriers:** Existing accessibility features (TouchableOpacity, semantic HTML) are maintained

---

## TESTING STRATEGY

### Visual Verification (Primary)
1. **Screenshot at 390×844 (primary mobile):** Verify layout, spacing, typography, and colors match Figma frame
2. **Screenshot at 320px (small phone):** Verify no overflow, text truncation, or layout breaking
3. **Screenshot at 768px (tablet):** Verify cards scale and remain readable
4. **Dark mode screenshot:** Verify colors adjust and contrast is maintained
5. **Light mode screenshot:** Verify visual hierarchy and colors match Figma spec

### Functional Verification
1. **Navigation:** Home tab loads without errors, 4-tab navigation works
2. **Project card taps:** Trigger `onOpenProject` callback and navigate to project dashboard
3. **"Start a new project" button:** Triggers `onStartBrief` callback
4. **"See all projects" button:** Triggers `onSeeAllProjects` callback (if visible)
5. **Upcoming events:** Display linked events with correct date and countdown
6. **Meetup button:** Triggers `onOpenMeetups` callback
7. **Event card taps:** Navigate to project (via StandardCard onPress)
8. **Contest/Calendar buttons:** Trigger navigation callbacks
9. **Empty state:** Displays correctly when no projects exist

### Build Verification
1. **TypeScript:** No new compilation errors
2. **Console:** No new warnings or errors at localhost:8081
3. **Device testing:** App runs on Android Expo Go (owner's current setup)

### Regression Testing
1. **Existing project data:** Persists and displays correctly
2. **Character and variant lookups:** Remain functional
3. **Readiness computation:** Displays correct percentage and color
4. **Migration logic:** Runs without errors (if triggered)
5. **All four AI cores:** Continue to function normally

---

## ACCEPTANCE CRITERIA MAPPING

| AC # | Requirement | Implementation Method |
|------|-------------|-----|
| AC1.1 | Home screenshot at 390×844 matches Figma | Visual comparison post-implementation |
| AC1.2 | Greeting: h1 + h2 with correct spacing | Update greetingText to typography.h1, nameText to typography.h2 |
| AC1.3 | Project cards: radius, surface, border, padding | Verify projectCard style has correct values |
| AC1.4 | Readiness bar: 4px height, dynamic colors | Update barTrack height to 4, add color logic in JSX (already exists) |
| AC1.5 | Section headers: h3 typography with spacing | Update sectionTitle style, verify margins |
| AC1.6 | Text colors match theme tokens | Verify all color: values use colors.* |
| AC2.1–AC2.6 | Functional callbacks preserved | No changes to callbacks, only StyleSheet |
| AC3.1–AC3.5 | Data preservation and AI cores | No changes to data flow or context usage |
| AC4.1–AC4.4 | Build and runtime | Run build, verify no new errors, test at localhost:8081 |
| AC5.1–AC5.4 | Responsive testing | Screenshots at 320, 390, 768px widths |
| AC6.1–AC6.3 | Dark mode | Verify in both light and dark modes |
| AC7.1–AC7.4 | AI cores preserved | No changes to AI core logic or integration |
| AC8.1–AC8.4 | No regression | Test existing features (events, status, etc.) |

---

## OUT OF SCOPE (INTENTIONALLY EXCLUDED)

- New functionality, navigation changes, or database schema modifications
- Changes to the four AI cores or their data flows
- New component library components or modifications to existing components
- Animations, transitions, or advanced UI effects not specified in Figma
- Internationalization or multi-language support
- Other screens (BATCH 2+) — this batch is Home only

---

## ASSUMPTIONS

1. **Figma design is complete and accurate** — The approved design spec (node 2:9655) is the source of truth for visual styling
2. **Theme tokens are fully functional** — `colors`, `typography`, `spacing`, `borderRadius` exports resolve correctly and support light/dark modes
3. **StandardCard component is ready** — No changes to StandardCard are needed; it already provides the correct base styles
4. **All contexts provide correct data** — ProjectsContext, UserContext, EventsContext, MeetupsContext all return data as expected
5. **Existing callbacks are wired correctly** — `onStartProject`, `onOpenProject`, etc. are passed and triggered as expected
6. **Metro is running on localhost:8081** — The development build is active and reflects source code changes

---

## KNOWN LIMITATIONS AND NOTES

- **Figma MCP access may be blocked** — The approved design documentation is sufficient; interactive Figma inspection is not required for implementation
- **Existing untracked files preserved** — No git resets or branch switches occur
- **No package installations** — All dependencies already exist
- **Viewport testing via screenshots** — Browser DevTools responsive mode or physical device screenshots are the primary verification method
- **Android only for initial testing** — Owner's setup uses Android Expo Go; iOS testing is deferred (per AGENTS.md permanent platform requirement)

---

## DELIVERABLES

### After Implementation
1. **Modified `src/screens/cosplayer/ProjectsScreen.tsx`** — All StyleSheet values updated, no logic changes
2. **Screenshots at 320px, 390×844, 768px** — Visual proof of compliance
3. **Verification report** — Confirms all acceptance criteria met
4. **Build output** — No TypeScript errors, no console warnings

### Before Next Batch
- Visual verification confirms Home screen matches Figma design
- All functional tests pass (navigation, callbacks, data persistence)
- Both light and dark modes render correctly
- No regressions in existing features

---

## NEXT STEPS

1. **Implement** — Update ProjectsScreen.tsx StyleSheet as detailed above
2. **Build** — Run `npm run build` or equivalent to verify TypeScript compilation
3. **Test locally** — Launch localhost:8081 and inspect Home tab
4. **Capture screenshots** — At 320px, 390×844, 768px widths in light and dark modes
5. **Verify** — Compare screenshots against Figma frame; confirm all acceptance criteria
6. **Report** — Document results and proceed to BATCH 2 (Projects screen) if approved

---

**Document Status:** Ready for Implementation  
**Author:** Kiro Design System  
**Review:** Awaiting implementation team action

