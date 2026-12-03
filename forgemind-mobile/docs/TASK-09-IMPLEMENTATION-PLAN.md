# TASK-09: Navigation Restructuring Implementation Plan

**Date:** January 2025  
**Branch:** task/demo-and-figma  
**Objective:** Implement Figma-approved 4-tab navigation (Home / Projects / Plan / You) while preserving all existing functionality, screens, and routes.  
**Status:** Ready for Implementation

---

## 1. NEW NAVIGATION STRUCTURE (4-TAB DESIGN)

### Tab Layout (Figma Approved)

| Tab # | Route Name | Display Label | Root Screen | Icon | Current Mapping |
|-------|-----------|---------------|------------|------|-----------------|
| 1 | **Home** | Home | ProjectsScreen | home / home-outline | Was "Projects" tab (Projects route) |
| 2 | **Projects** | Projects | AllProjectsScreen | folder / folder-outline | Was "AllProjects" in Projects stack |
| 3 | **Plan** | Plan | ProjectChooserOrDashboard | pencil / pencil-outline | New; selects project or shows dashboard |
| 4 | **You** | You | ProfileScreen | person / person-outline | Was "Profile" tab (Profile route) |

### Rationale for Structure

**Tab 1 (Home → ProjectsScreen):** 
- Maintains current "Home" greeting + active projects + quick actions functionality
- Greeting, featured project, shortcuts to Characters/OwnedItems/Marketplace remain shortcuts (not tabs)
- Entry point: ProjectsScreen is first screen when tab activated
- Similar to iOS Photos app: Dashboard / Browse / Organize / Account

**Tab 2 (Projects → AllProjectsScreen):**
- Full project list with search/filter (currently nested in Projects stack)
- Replaces need to "drill through" Home to see all projects
- Cleaner UX: dedicated tab for project discovery
- Route name "Projects" kept for compatibility with existing `navigation.navigate('Projects')`

**Tab 3 (Plan → ProjectChooserOrDashboard):**
- New "Plan" tab hosts project dashboard + planning tools
- Shows project chooser when no project selected OR selected project dashboard
- On entry: if user has selected a recent project, jump to ProjectDashboard for that project
- On back from nested screens: return to project chooser (not Home)
- Planning screens (ProjectPlanning, PlanningBrief, ReferenceReview) nested inside this tab
- Aligns with Figma design naming ("Plan" not "Planning")

**Tab 4 (You → ProfileScreen):**
- All profile, settings, diary, portfolio, organizer tools
- Renamed from "Profile" to "You" per Figma design
- Same functionality, new label

---

## 2. NESTED & ACCESSIBLE ROUTES (Design Decision)

### Choice: COMBINATION APPROACH (Option D)

**Characters, OwnedItems, Marketplace remain accessible via:**

1. **Shortcuts from Home (ProjectsScreen)**
   - "Browse Characters" button → CharacterStackNavigator
   - "My Items" button → OwnedItemStackNavigator
   - "Marketplace" button → MarketplaceStackNavigator
   - Uses cross-tab navigation via parent: `navigation.getParent()?.navigate('Characters')` → `navigate('OwnedItems')` → `navigate('Marketplace')`

2. **Nested in "You" Tab (ProfileStackNavigator)**
   - Moved to bottom of Profile stack as "Attire", "Marketplace", "Diary" subsections
   - Access: You tab → scroll → Marketplace shortcuts
   - Not primary entry point, but available for reference

3. **Deep Links & Tab Accessibility**
   - Characters, OwnedItems, Marketplace remain as full tab-level stack navigators (not removed)
   - Can be accessed directly if context requires (e.g., `navigate('Characters')` from any screen)
   - Tab bar shows 4 tabs, but all 7 original routes remain navigable

### Why This Design Minimizes Code Changes

- **Preserves existing routes:** Characters, OwnedItems, Marketplace stacks remain 100% unchanged
- **Minimal tab navigator changes:** New CosplayerTabNavigator-v2.tsx defines 4 visible tabs; old 5-tab navigator kept as reference
- **No screen deletion:** All 44 cosplayer screens remain in place
- **Cross-tab navigation unchanged:** `getParent()?.navigate('Characters')` still works; tab routes exist even if not shown in bar
- **Context providers unchanged:** ProjectsContext, SelectionContext, etc. work identically
- **Organizer role unchanged:** OrganizerTabNavigator (4 tabs) needs no modification
- **Single RootNavigator update:** Switch from CosplayerTabNavigator to CosplayerTabNavigator-v2

### Rationale

- **Home as dashboard:** Greeting + quick actions keep characters, items, marketplace visible without switching tabs
- **Plan tab for focus:** Users planning a project have everything (dashboard + planning tools) in one tab without cross-tab jumps
- **You for profile:** All personal/identity tools (profile, diary, portfolio, organizer admin) grouped logically
- **Nested in You:** Users who want marketplace access from profile (e.g., checking listings while editing portfolio) can find it without hunting
- **Backward compatibility:** Old tab names ("Characters", "OwnedItems", "Marketplace") preserved as routes; any hardcoded `navigate()` calls keep working

---

## 3. PRESERVED FUNCTIONALITY (Route Reachability Verification)

### Complete Route Inventory After Restructuring

All routes from the audit remain accessible. Listed below with access method:

#### HOME TAB ROUTES
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| ProjectsList | ProjectsScreen | Tab entry (Home) | Renamed from "Projects" tab |
| AllProjects | AllProjectsScreen | Tab entry (Projects) OR Home → "See All" | New tab entry |
| CreateProject | CreateProjectScreen | Home → "Create" button OR Projects → "Create" | Unchanged |
| ProjectDashboard | ProjectDashboardScreen | Projects → project item OR Plan → dashboard | Unchanged |
| ProjectPlanning | ProjectPlanningScreen | ProjectDashboard → "Plan" OR Plan tab if project selected | Nested in Plan tab |
| PlanningBrief | PlanningBriefScreen | ProjectDashboard → "Edit Brief" | Unchanged |
| ReferenceReview | ReferenceReviewProjectScreen | ProjectDashboard → "Review Pieces" | Unchanged |
| NewBrief | NewBriefScreen | Home → "Start Brief" | Unchanged |
| ContestsList | ContestsListScreen | Home → "See Contests" | Unchanged |
| CalendarBrowse | CalendarBrowseScreen | Home → "See Calendar" | Unchanged |
| EventMeetups | EventMeetupsScreen | Home → event item → "Meetups" | Unchanged |
| InviteMeetupsHome | InviteMeetupsHomeScreen | Home → "My Meetups" | Unchanged |
| InviteMeetupDetail | InviteMeetupDetailScreen | InviteMeetupsHome → item | Unchanged |
| CreateInviteMeetup | CreateInviteMeetupScreen | InviteMeetupsHome → "Create" | Unchanged |
| JoinInviteMeetup | JoinInviteMeetupScreen | Community link or search | Unchanged |

**Entry Point:** ProjectsScreen (tab entry); no change to nested behavior.

#### PROJECTS TAB ROUTES
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| AllProjects | AllProjectsScreen | Tab entry (Projects) | Moved from nested to tab entry |

**Behavior:** Projects tab always shows full project list; users can search/filter; tap project → Plan tab with that project selected.

#### PLAN TAB ROUTES
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| ProjectChooser | ProjectChooserOrDashboard | Tab entry (Plan) when no project selected | NEW route; entry point |
| ProjectDashboard | ProjectDashboardScreen | Plan tab if project selected OR Projects tab select | Nested in Plan stack |
| ProjectPlanning | ProjectPlanningScreen | ProjectDashboard → "Plan" | Nested in Plan stack |
| PlanningBrief | PlanningBriefScreen | ProjectDashboard → "Edit Brief" | Nested in Plan stack |
| ReferenceReview | ReferenceReviewProjectScreen | ProjectDashboard → "Review Pieces" | Nested in Plan stack |
| CharacterCatalog | CharacterBrowseScreen (project mode) | ProjectDashboard → "Choose Character" | Nested in Plan stack |

**Entry Point Logic:** 
- First launch: ProjectChooser (list/search projects, tap to select)
- Project selected: ProjectDashboard for that project (shows status, milestones, character, planning shortcuts)
- Back from nested screens: return to ProjectChooser (not Home)
- Tap another project in ProjectChooser: replaces current ProjectDashboard

**Behavior Change:** Users can focus on one project in the Plan tab without being pushed back to Home. Back button returns to project chooser, not home.

#### CHARACTERS TAB ROUTES (ACCESSIBLE VIA PARENT.NAVIGATE)
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| BrowseCharacters | CharacterBrowseScreen | Home → "Browse Characters" shortcut or parent navigate | Still reachable |
| CreateCharacter | CreateCharacterScreen | BrowseCharacters → "Create" | Unchanged |
| VariantList | VariantListScreen | BrowseCharacters → select character | Unchanged |
| MatchResults | MatchResultsScreen | VariantList → match inventory | Unchanged |
| About3DPreview | About3DPreviewScreen | BrowseCharacters → help icon | Unchanged |

**Entry Point:** CharacterBrowseScreen; accessible via Home shortcut or by calling `navigation.getParent()?.navigate('Characters')`.

#### OWNED ITEMS TAB ROUTES (ACCESSIBLE VIA PARENT.NAVIGATE)
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| OwnedList | OwnedItemDashboard | Home → "My Items" shortcut or parent navigate | Still reachable |
| EntryMethod | EntryMethodScreen | OwnedList → "Add Item" | Unchanged |
| PhotoEntry | PhotoEntryScreen | EntryMethod → "Photo" | Unchanged |
| TextEntry | TextEntryScreen | EntryMethod → "Text" | Unchanged |
| VoiceEntry | VoiceEntryScreen | EntryMethod → "Voice" | Unchanged |
| ItemConfirm | ItemConfirmationScreen | Entry screen → confirm | Unchanged |
| OwnedDetail | OwnedItemDetail | OwnedList → item detail OR post-save | Unchanged |

**Entry Point:** OwnedItemDashboard; accessible via Home shortcut or parent navigate.

#### MARKETPLACE TAB ROUTES (ACCESSIBLE VIA PARENT.NAVIGATE)
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| MarketplaceHome | MarketplaceScreen | Home → "Marketplace" shortcut or parent navigate | Still reachable |
| MarketplaceRegistration | MarketplaceRegistrationScreen | MarketplaceHome if unregistered | Unchanged |
| CreateListing | CreateListingScreen | MarketplaceHome → "Create" | Unchanged |
| ListingDetail | ListingDetailScreen | MarketplaceHome → listing | Unchanged |
| MakeOffer | MakeOfferScreen | ListingDetail → "Make Offer" | Unchanged |
| OfferLog | OfferLogScreen | MarketplaceHome → "My Offers" | Unchanged |
| OfferDetail | OfferDetailScreen | OfferLog → offer | Unchanged |
| CommissionProgress | CommissionProgressScreen | OfferDetail if commission type | Unchanged |
| ChatList | ChatListScreen | MarketplaceHome → "Messages" | Unchanged |
| ChatThread | ChatThreadScreen | ChatList → conversation | Unchanged |

**Entry Point:** MarketplaceScreen; accessible via Home shortcut or parent navigate.

#### PROFILE & YOU TAB ROUTES
| Route | Screen | Access | Change |
|-------|--------|--------|--------|
| ProfileMain | ProfileScreen | Tab entry (You) | Renamed from "Profile" tab |
| ShareableCard | ShareableCardScreen | ProfileMain → "Share Profile" | Unchanged |
| AppearanceHub | AppearanceHubScreen | ProfileMain → "Appearance" | Unchanged |
| CosplayDiary | CosplayDiaryScreen | ProfileMain → "Diary" | Unchanged |
| PortfolioManagement | PortfolioManagementScreen | ProfileMain → "Portfolio" | Unchanged |
| RequestOrganizerAccess | RequestOrganizerAccessScreen | ProfileMain → "Request Role" (cosplayer only) | Unchanged |
| HolderReviewQueue | HolderReviewQueueScreen | ProfileMain → "Review Queue" (organizer only) | Unchanged |
| VerifyCosplayers | VerifyCosplayersScreen | ProfileMain → "Verify Cosplayers" (organizer only) | Unchanged |
| VerifyStaff | VerifyStaffScreen | ProfileMain → "Verify Staff" (organizer only) | Unchanged |
| ManageStaff | ManageStaffScreen | ProfileMain → "Manage Staff" (organizer only) | Unchanged |
| CalendarManage | CalendarManageScreen | ProfileMain → "Manage Calendar" (organizer only) | Unchanged |
| CalendarApproval | CalendarApprovalScreen | ProfileMain → "Approve Calendar" (organizer only) | Unchanged |

**Entry Point:** ProfileScreen; unchanged except for route name (now accessed via "You" tab instead of "Profile" tab).

#### PRESERVED CROSS-TAB PATTERNS
| Source | Action | Target | Implementation |
|--------|--------|--------|-----------------|
| ProjectsScreen (Home) | "Browse Characters" | Characters stack | `navigation.getParent()?.navigate('Characters')` |
| ProjectsScreen (Home) | "My Items" | OwnedItems stack | `navigation.getParent()?.navigate('OwnedItems')` |
| ProjectsScreen (Home) | "Marketplace" | Marketplace stack | `navigation.getParent()?.navigate('Marketplace')` |
| MatchResultsScreen | "Start Project" | Projects list | `navigation.getParent()?.navigate('Projects')` (now "Home") |
| CreateProjectScreen | "Browse Characters" | Characters stack | `navigation.getParent()?.navigate('Characters')` |

**Update Needed:** `navigate('Projects')` in MatchResultsScreen must become `navigate('Home')` to match new Home tab route name.

---

## 4. IMPLEMENTATION STEPS (Ordered, Concrete)

### Step 1: Create CosplayerTabNavigator-v2.tsx (New 4-Tab Navigator)

**What:** Create new tab navigator with 4 tabs (Home, Projects, Plan, You) replacing current 5-tab structure. Use existing stack navigators; add new ProjectChooserStack for Plan tab.

**Files:**
- `forgemind-mobile/src/navigation/CosplayerTabNavigator-v2.tsx` (new)
- `forgemind-mobile/src/navigation/ProjectChooserStackNavigator.tsx` (new)

**Dependencies:** Step 2 (RootNavigator must switch to v2 for testing)

**Details:**
- Tab bar labels: "Home", "Projects", "Plan", "You"
- Tab bar route names: "Home", "Projects", "Plan", "You"
- Icons: home/home-outline, folder/folder-outline, pencil/pencil-outline, person/person-outline
- Tab 1 (Home): ProjectStackNavigator (same as current Projects tab)
- Tab 2 (Projects): AllProjectsScreen wrapped in new ProjectListStack (single route, no children)
- Tab 3 (Plan): ProjectChooserStackNavigator with 5 routes:
  - ProjectChooser (entry point; shows all projects + project selector logic)
  - ProjectDashboard (replaces ProjectDashboard in Home stack)
  - ProjectPlanning (nested planning tool)
  - PlanningBrief (nested brief editor)
  - ReferenceReview (nested reference viewer)
  - CharacterCatalog (nested character picker for project)
- Tab 4 (You): ProfileStackNavigator (same as current Profile tab, relabeled)

**Verify:** New file compiles; imports resolve; tab navigation structure defined.

---

### Step 2: Update RootNavigator.tsx to Use CosplayerTabNavigator-v2

**What:** Switch from `CosplayerTabNavigator` to `CosplayerTabNavigator-v2` for cosplayer users. Keep OrganizerTabNavigator unchanged.

**Files:**
- `forgemind-mobile/src/navigation/RootNavigator.tsx`

**Dependencies:** Step 1 (v2 navigator must exist)

**Details:**
- Change import: `CosplayerTabNavigator` → `CosplayerTabNavigator-v2`
- Change render condition: where `CosplayerTabNavigator` is rendered, use `CosplayerTabNavigator-v2` instead
- Keep all other logic (role switching, theme, linking) unchanged
- OrganizerTabNavigator stays as-is (no 4-tab redesign needed)
- Keep key prop for navigation container: `key={cosplayerNavigation ? 'cosplayer' : 'organizer'}`

**Verify:** RootNavigator compiles; when app loads, shows 4-tab navigation for cosplayers.

---

### Step 3: Create ProjectChooserScreen (New Entry Point for Plan Tab)

**What:** Create new screen that shows project list and handles selection logic. On project selection, navigate to ProjectDashboard for that project. On tab focus, remember last selected project.

**Files:**
- `forgemind-mobile/src/screens/cosplayer/ProjectChooserScreen.tsx` (new)

**Dependencies:** Step 1 (ProjectChooserStackNavigator must exist)

**Details:**
- Displays list of all projects (similar to AllProjectsScreen but simpler)
- Shows project title, status badge, last updated date
- On tap: navigate to ProjectDashboard with projectId param
- Optional: remember last viewed project; on tab focus, auto-jump to it
- If no projects exist, show "Create your first project" prompt linking to Home tab
- Uses ProjectsContext to hydrate project list
- Header: "Select a Project" or "Choose a Project"
- Tab-specific behavior: Back from ProjectDashboard returns to ProjectChooserScreen (not Home tab)

**Verify:** ProjectChooserScreen renders; project selection navigates to dashboard; back button returns to chooser.

---

### Step 4: Update Cross-Tab Navigation Routes (ProjectStackNavigator)

**What:** Update ProjectStackNavigator to remove ProjectDashboard, ProjectPlanning, PlanningBrief, ReferenceReview, CharacterCatalog routes (they move to Plan tab). Update remaining routes (ProjectsList, AllProjects, etc.) to use new tab names.

**Files:**
- `forgemind-mobile/src/navigation/ProjectStackNavigator.tsx`

**Dependencies:** Steps 1–3 (new navigators must exist)

**Details:**
- **Removed from ProjectStack:**
  - ProjectDashboard route (moves to ProjectChooserStack)
  - ProjectPlanning route (moves to ProjectChooserStack)
  - PlanningBrief route (moves to ProjectChooserStack)
  - ReferenceReview route (moves to ProjectChooserStack)
  - CharacterCatalog route (moves to ProjectChooserStack, used when selecting character for project)

- **Kept in ProjectStack:**
  - ProjectsList (entry point; greeting + shortcuts)
  - NewBrief
  - AllProjects (no longer entry point, but still in Home tab stack)
  - ContestsList
  - CalendarBrowse
  - EventMeetups
  - InviteMeetupsHome
  - InviteMeetupDetail
  - CreateInviteMeetup
  - JoinInviteMeetup
  - CreateProject

- **Updated route references:**
  - `onStartProject()`: navigate to CreateProject (unchanged)
  - `onBrowseCharacters()`: `navigation.getParent()?.navigate('Characters')` (unchanged; Characters tab still exists)
  - `onOpenProject(projectId)`: change from `navigate('ProjectDashboard')` → `navigation.getParent()?.navigate('Plan')` to jump to Plan tab, then add param logic to select project in Plan stack
  - `onSeeAllProjects()`: navigate to AllProjects (unchanged; in Home stack)

- **Update callback signatures:**
  - ProjectsScreen `onOpenProject` must now jump to Plan tab AND select project within Plan stack

**Verify:** ProjectStack compiles; shortcuts in ProjectsScreen work (Browse Characters, My Items, Marketplace); "See All Projects" stays in Home tab; "Open Project" jumps to Plan tab.

---

### Step 5: Create & Populate ProjectChooserStackNavigator

**What:** Create new stack navigator for the Plan tab with routes for project selection and nested planning tools.

**Files:**
- `forgemind-mobile/src/navigation/ProjectChooserStackNavigator.tsx` (new)

**Dependencies:** Steps 1, 3 (ProjectChooserScreen must exist; v2 navigator must reference it)

**Details:**
- **Routes:**
  1. `ProjectChooser` → ProjectChooserScreen (entry point)
  2. `ProjectDashboard` → ProjectDashboardScreen (param: projectId)
  3. `ProjectPlanning` → ProjectPlanningScreen (param: projectId, optional tool)
  4. `PlanningBrief` → PlanningBriefScreen (param: projectId, briefId)
  5. `ReferenceReview` → ReferenceReviewProjectScreen (param: projectId)
  6. `CharacterCatalog` → CharacterBrowseScreen (param: projectId, projectName) [project picker mode]

- **Header styling:** Use themeColors.primary (same as Home tab)

- **Navigation patterns:**
  - ProjectChooser → ProjectDashboard: `navigation.navigate('ProjectDashboard', { projectId })`
  - ProjectDashboard → ProjectPlanning: `navigation.navigate('ProjectPlanning', { projectId, tool? })`
  - ProjectDashboard → PlanningBrief: `navigation.navigate('PlanningBrief', { projectId, briefId })`
  - ProjectDashboard → ReferenceReview: `navigation.navigate('ReferenceReview', { projectId })`
  - ProjectDashboard → CharacterCatalog: `navigation.navigate('CharacterCatalog', { projectId, projectName })`
  - Back from any nested screen: `navigation.goBack()` returns to ProjectChooser (not to Home)

- **Context integration:**
  - ProjectDashboardScreen reads project data from ProjectsContext
  - CharacterCatalog calls `ProjectsContext.setProjectCharacter()` on selection

**Verify:** ProjectChooserStack compiles; all nested screens reachable; back button hierarchy works.

---

### Step 6: Update ProjectDashboardScreen Callbacks (Move to Plan Stack)

**What:** ProjectDashboardScreen moves from Home stack to Plan stack. Update its internal navigation callbacks to use the Plan stack routes instead of trying to jump between stacks.

**Files:**
- `forgemind-mobile/src/screens/cosplayer/ProjectDashboardScreen.tsx`

**Dependencies:** Step 5 (ProjectChooserStack must exist with all routes)

**Details:**
- Update `onEditProject()` callback to navigate within Plan stack: `navigation.navigate('PlanningBrief')`
- Update `onOpenPlanning()` callback: `navigation.navigate('ProjectPlanning')`
- Update `onChooseCharacter()` callback: `navigation.navigate('CharacterCatalog')`
- Update `onCheckPieces()` callback: `navigation.navigate('ReferenceReview')`
- No change to event navigation (`onOpenMeetups` can stay, or move to EventMeetups route if it should be in Plan tab; likely stays in Home tab)
- All other callbacks stay unchanged
- No functional change to screen logic; only navigation targets change

**Verify:** ProjectDashboardScreen compiles; all buttons navigate within Plan stack; no cross-tab jumps broken.

---

### Step 7: Update MatchResultsScreen to Use Correct Tab Name

**What:** MatchResultsScreen has a "Start Project" button that jumps to the Projects tab via parent navigator. Update the tab name from "Projects" to "Home" to match new structure.

**Files:**
- `forgemind-mobile/src/screens/cosplayer/MatchResultsScreen.tsx`

**Dependencies:** Step 2 (RootNavigator must use v2 with Home tab)

**Details:**
- Find: `navigation.getParent()?.navigate('Projects')`
- Change to: `navigation.getParent()?.navigate('Home')`
- This is the only screen that jumps to the Projects tab; all other cross-tab jumps target Characters, OwnedItems, Marketplace, or Profile (unchanged)

**Verify:** MatchResultsScreen compiles; "Start Project" button navigates to Home tab; Projects tab and Projects stack no longer exist as top-level tab.

---

### Step 8: Update AllProjectsScreen Behavior for New Location

**What:** AllProjectsScreen moves from nested inside Projects stack to its own tab entry (Projects tab). Update it to work as a tab entry point and handle project selection.

**Files:**
- `forgemind-mobile/src/screens/cosplayer/AllProjectsScreen.tsx`

**Dependencies:** Step 1 (AllProjects tab entry must exist)

**Details:**
- AllProjectsScreen remains functionally the same (list, search, filter)
- **Behavior change:** When user taps a project, should it:
  - Option A: Navigate to Plan tab with that project selected (cross-tab jump to Plan)? OR
  - Option B: Stay in Projects tab and show project preview modal?
  
  **Recommendation:** Option A (cross-tab jump)
  - Change: `onOpenProject(projectId)` callback should navigate to Plan tab: `navigation.getParent()?.navigate('Plan', { projectId })`
  - This requires Plan tab to accept a param and auto-select the project
  - OR: Use params to pass project selection to Plan tab
  
  **Alternative:** Keep AllProjects as a secondary browsing view; tapping shows a modal with preview, not a full dashboard. Users tap "View Full" to go to Plan tab.

- **Selection:** Recommend Option A for cleaner UX. ProjectChooserStackNavigator (Plan tab) can accept a param: `params.initialProjectId` to auto-select on entry.

**Verify:** AllProjectsScreen works as tab entry; tapping project navigates to Plan tab and shows that project's dashboard.

---

### Step 9: Update Navigation Integration in ProfileStackNavigator (You Tab)

**What:** ProfileStackNavigator is renamed from Profile tab to You tab, but functionality unchanged. No route additions or deletions; only label change in tab bar and route name change.

**Files:**
- `forgemind-mobile/src/navigation/CosplayerTabNavigator-v2.tsx` (reference)
- `forgemind-mobile/src/navigation/ProfileStackNavigator.tsx` (no change)

**Dependencies:** Step 2 (RootNavigator uses v2 with You tab)

**Details:**
- ProfileStackNavigator: no code changes
- Tab bar (v2 navigator): route name `"You"`, label `"You"`, icon `person / person-outline`
- All ProfileStackNavigator routes unchanged
- All profile screens unchanged
- Cross-tab jumps to Profile still work (now jump to "You" instead of "Profile")

**Verify:** ProfileStackNavigator renders as "You" tab; all profile routes accessible; no broken links.

---

### Step 10: Update OrganizerTabNavigator References (If Any Cross-Tab Jumps Exist)

**What:** Check OrganizerTabNavigator and organizer screens for any cross-tab navigation that references the old 5-tab cosplayer structure. Update if found.

**Files:**
- `forgemind-mobile/src/navigation/OrganizerTabNavigator.tsx`
- All organizer screens

**Dependencies:** Steps 1–2 (cosplayer v2 navigator must be in place)

**Details:**
- Organizer tabs are separate from cosplayer tabs (4 tabs: Events, Logistics, Meetups, Profile)
- No changes needed to organizer navigation for cosplayer restructuring UNLESS:
  - Organizers can switch to cosplayer role and need to use updated tab names
  - RoleSelectionScreen or role switcher in RootNavigator references old tab names
  - Check: does `activeRole === 'cosplayer'` anywhere reference tab names? If so, verify they point to v2.

- Action: Grep for `"Projects"` or `"Profile"` in organizer screens; if found, verify they're not cross-tab jumps (most organizer navigation is self-contained).

**Verify:** OrganizerTabNavigator renders unchanged; no errors when switching between cosplayer and organizer roles.

---

### Step 11: Test Tab Navigation & Route Reachability

**What:** Launch app at localhost:8081; verify all 4 tabs render, all routes reachable, back button behavior correct.

**Files:** (no changes; testing only)

**Dependencies:** All steps 1–10 complete and compiling

**Test Cases:**

1. **Tab Switching:**
   - [ ] Launch app → see 4 tabs (Home, Projects, Plan, You)
   - [ ] Tap each tab → renders correct screen
   - [ ] Tab icons display correctly
   - [ ] Active tab highlighted; inactive tabs muted
   - [ ] Tab labels display correctly ("Home", "Projects", "Plan", "You")

2. **Home Tab (ProjectsScreen):**
   - [ ] Shows greeting, active projects, shortcuts
   - [ ] "Browse Characters" → jumps to Characters tab
   - [ ] "My Items" → jumps to OwnedItems tab
   - [ ] "Marketplace" → jumps to Marketplace tab
   - [ ] "See All Projects" → stays in Home tab, shows AllProjects screen
   - [ ] "Create Project" → shows CreateProjectScreen
   - [ ] "Start Brief" → shows NewBriefScreen
   - [ ] Project item tap → Plan tab, shows ProjectDashboard for that project

3. **Projects Tab (AllProjectsScreen):**
   - [ ] Shows full project list
   - [ ] Search/filter works
   - [ ] Tap project → Plan tab, shows ProjectDashboard
   - [ ] "Create" button → Home tab, CreateProjectScreen

4. **Plan Tab (ProjectChooserScreen → ProjectDashboardScreen):**
   - [ ] On entry: if no project selected, shows ProjectChooser list
   - [ ] If project previously selected, shows ProjectDashboard for that project
   - [ ] Tapping project in chooser → ProjectDashboard for that project
   - [ ] ProjectDashboard "Edit Brief" → PlanningBrief
   - [ ] ProjectDashboard "Plan" → ProjectPlanningScreen
   - [ ] ProjectDashboard "Review Pieces" → ReferenceReview
   - [ ] ProjectDashboard "Choose Character" → CharacterCatalog (project picker mode)
   - [ ] Back from ProjectDashboard → ProjectChooser (not Home tab)
   - [ ] Back from ProjectChooser → stays in Plan tab (top of stack)

5. **You Tab (ProfileScreen):**
   - [ ] Shows profile, settings, links to diary, portfolio, etc.
   - [ ] "Diary" → CosplayDiaryScreen
   - [ ] "Portfolio" → PortfolioManagementScreen
   - [ ] "Appearance" → AppearanceHub
   - [ ] "Share" → ShareableCard
   - [ ] (Organizer) "Review Queue" → HolderReviewQueue (if organizer role)

6. **Cross-Tab Navigation:**
   - [ ] Characters tab: entry point BrowseCharacters still works
   - [ ] OwnedItems tab: entry point OwnedItemDashboard still works
   - [ ] Marketplace tab: entry point MarketplaceScreen still works
   - [ ] Profile tab removed from tab bar, but "You" tab works identically
   - [ ] Profile reached via You tab

7. **Route Reachability (Audit Requirements):**
   - [ ] All routes from audit remain accessible (see Step 3 table)
   - [ ] No "dead end" screens
   - [ ] No orphaned routes

8. **Back Button Behavior:**
   - [ ] Home tab: back within stack or exit app
   - [ ] Projects tab: back returns to top (AllProjects)
   - [ ] Plan tab: back from dashboard returns to chooser; back from chooser exits Plan tab
   - [ ] You tab: back returns to ProfileMain

9. **State Persistence:**
   - [ ] Character selection state persists across tabs
   - [ ] Project selection persists when switching tabs
   - [ ] No data loss on tab switch
   - [ ] Context providers (ProjectsContext, SelectionContext, etc.) work correctly

**Verify:** All test cases pass; app navigation works as designed; no console errors.

---

### Step 12: Update Web Deep Linking (If Web Platform Supported)

**What:** Check `webLinking.ts` for any hardcoded references to old tab names. Update if needed for web deep linking.

**Files:**
- `forgemind-mobile/src/navigation/webLinking.ts`

**Dependencies:** Steps 1–2 (v2 navigator and new tab names must exist)

**Details:**
- Web platform uses deep linking config from webLinking.ts
- Check if linking config has routes like `/projects`, `/profile`, etc.
- Update routes to use new names: `/home`, `/projects`, `/plan`, `/you` (if these are the deep link paths)
- Keep old routes as fallbacks if needed for backward compatibility (e.g., redirect `/projects` → `/home`)
- Note: Mobile platforms ignore linking config; this is web-only

**Verify:** Web build (if tested) navigates correctly with deep links; no broken URLs.

---

### Step 13: Keep Old CosplayerTabNavigator.tsx as Reference

**What:** Preserve the original CosplayerTabNavigator.tsx as a reference/fallback. Do not delete or modify it.

**Files:**
- `forgemind-mobile/src/navigation/CosplayerTabNavigator.tsx` (keep as-is)

**Rationale:**
- Reference for future changes
- Fallback if v2 navigation breaks
- Audit trail of navigation history

**Verify:** Original file still present; no accidental deletion.

---

### Step 14: Verify Organizer Role Unchanged

**What:** Confirm that organizer role (OrganizerTabNavigator, organizer screens) works identically before and after cosplayer restructuring.

**Files:**
- All organizer-related files (should not change)

**Dependencies:** Steps 1–13 complete

**Test Cases:**
- [ ] Switch to organizer role (if dual-role user)
- [ ] OrganizerTabNavigator renders with 4 tabs (Events, Logistics, Meetups, Profile)
- [ ] All organizer screens work (EventsScreen, LogisticsHomeScreen, MeetupsScreen)
- [ ] Profile tab (organizer version) shows organizer-specific options (ReviewQueue, VerifyCosplayers, etc.)
- [ ] Switch back to cosplayer role → 4-tab redesigned navigation works

**Verify:** Organizer role unaffected; dual-role users can switch between roles without errors.

---

### Step 15: Create Screenshots & Completion Report

**What:** Capture screenshots of all 4 tabs and key screens; document navigation flow.

**Files:**
- `forgemind-mobile/docs/TASK-09-NAVIGATION-SCREENSHOTS.md` (new)
- Screenshots saved to `forgemind-mobile/docs/evidence/navigation/` (new folder)

**Deliverables:**
- Home tab (ProjectsScreen with shortcuts visible)
- Projects tab (AllProjectsScreen with project list)
- Plan tab (ProjectChooserScreen, ProjectDashboardScreen, ProjectPlanningScreen)
- You tab (ProfileScreen with profile + settings options)
- Cross-tab navigation flow (e.g., Home → "Browse Characters" → Characters tab)
- Character selection flow (BrowseCharacters → VariantList → MatchResults → "Start Project" → Home tab)

**Verify:** Screenshots show all 4 tabs; navigation flows clear; routes reachable.

---

## 5. FILES TO CREATE

| File | Purpose | Type |
|------|---------|------|
| `src/navigation/CosplayerTabNavigator-v2.tsx` | New 4-tab navigator (Home, Projects, Plan, You) | Navigation |
| `src/navigation/ProjectChooserStackNavigator.tsx` | Stack for Plan tab (ProjectChooser, ProjectDashboard, planning tools) | Navigation |
| `src/screens/cosplayer/ProjectChooserScreen.tsx` | Project selection screen (Plan tab entry point) | Screen |
| `docs/TASK-09-NAVIGATION-SCREENSHOTS.md` | Navigation screenshots and flow documentation | Documentation |
| `docs/evidence/navigation/` (folder) | Screenshot evidence | Evidence |

---

## 6. FILES TO UPDATE

| File | Change | Impact |
|------|--------|--------|
| `src/navigation/RootNavigator.tsx` | Switch from CosplayerTabNavigator to CosplayerTabNavigator-v2 | Routes cosplayers to new 4-tab structure |
| `src/navigation/ProjectStackNavigator.tsx` | Remove ProjectDashboard, ProjectPlanning, PlanningBrief, ReferenceReview, CharacterCatalog routes; update callbacks | Home tab now contains only project browsing, not planning |
| `src/screens/cosplayer/ProjectDashboardScreen.tsx` | Update navigation callbacks to target Plan stack routes | Plan tab can access planning tools directly |
| `src/screens/cosplayer/AllProjectsScreen.tsx` | Update onOpenProject to jump to Plan tab | Projects tab entry point now uses AllProjectsScreen |
| `src/screens/cosplayer/MatchResultsScreen.tsx` | Change `navigate('Projects')` → `navigate('Home')` | Characters tab "Start Project" button points to correct Home tab |
| `src/navigation/webLinking.ts` | Update deep link routes to use new tab names (if web platform active) | Web deep linking matches new structure |

---

## 7. FILES TO KEEP (DO NOT DELETE)

| File | Reason |
|------|--------|
| `src/navigation/CosplayerTabNavigator.tsx` | Reference; fallback; historical audit |
| All cosplayer screens (44 files) | No screens deleted; all remain accessible |
| `src/navigation/CharacterStackNavigator.tsx` | Characters tab still exists (accessible via parent navigate) |
| `src/navigation/OwnedItemStackNavigator.tsx` | OwnedItems tab still exists (accessible via parent navigate) |
| `src/navigation/MarketplaceStackNavigator.tsx` | Marketplace tab still exists (accessible via parent navigate) |
| `src/navigation/ProfileStackNavigator.tsx` | Profile stack unchanged; You tab uses it |
| `src/navigation/OrganizerTabNavigator.tsx` | Organizer role unchanged |
| All context providers (ProjectsContext, SelectionContext, etc.) | No functional changes needed |

---

## 8. TESTING STRATEGY

### Local Testing (localhost:8081)

1. **Android Expo Go:**
   - Load app at localhost:8081
   - Verify 4 tabs render
   - Test all routes (see Step 11 test cases)
   - Check back button, state persistence, cross-tab navigation

2. **Browser (Web/Expo):**
   - If web platform active, test deep linking
   - Verify responsive design at multiple viewport sizes
   - Check tab bar layout on small screens (if needed)

3. **Organizer Role:**
   - Switch to organizer role (if dual-role user)
   - Verify OrganizerTabNavigator renders unchanged
   - Switch back to cosplayer role; verify new 4-tab structure works

### Verification After Each Step

- Step 1: CosplayerTabNavigator-v2.tsx compiles; structure defined
- Step 2: RootNavigator compiles; cosplayer users see 4 tabs
- Step 3: ProjectChooserScreen renders; project selection works
- Step 4: ProjectStackNavigator compiles; shortcuts work
- Step 5: ProjectChooserStackNavigator compiles; all nested routes reachable
- Step 6: ProjectDashboardScreen navigates within Plan stack
- Step 7: MatchResultsScreen "Start Project" jumps to Home tab
- Step 8: AllProjectsScreen tab entry works; project selection jumps to Plan
- Step 9: ProfileStackNavigator renders as "You" tab; all routes work
- Step 10: OrganizerTabNavigator unaffected
- Step 11: Full navigation test suite passes (see Step 11 test cases)
- Step 12: Web deep linking updated (if applicable)
- Step 13: Original CosplayerTabNavigator.tsx preserved
- Step 14: Organizer role works identically before/after
- Step 15: Screenshots and report complete

### Preserved Functionality Checklist

All routes from the audit must remain accessible after restructuring:

**Home Tab (ProjectsScreen stack):**
- [ ] ProjectsList (entry point)
- [ ] NewBrief
- [ ] AllProjects
- [ ] CreateProject
- [ ] ContestsList
- [ ] CalendarBrowse
- [ ] EventMeetups
- [ ] InviteMeetupsHome
- [ ] InviteMeetupDetail
- [ ] CreateInviteMeetup
- [ ] JoinInviteMeetup

**Projects Tab (AllProjectsScreen):**
- [ ] AllProjects (entry point)

**Plan Tab (ProjectChooserStack):**
- [ ] ProjectChooser (entry point)
- [ ] ProjectDashboard
- [ ] ProjectPlanning
- [ ] PlanningBrief
- [ ] ReferenceReview
- [ ] CharacterCatalog (project picker)

**Characters Tab (accessible via parent.navigate):**
- [ ] BrowseCharacters
- [ ] CreateCharacter
- [ ] VariantList
- [ ] MatchResults
- [ ] About3DPreview

**OwnedItems Tab (accessible via parent.navigate):**
- [ ] OwnedList
- [ ] EntryMethod
- [ ] PhotoEntry
- [ ] TextEntry
- [ ] VoiceEntry
- [ ] ItemConfirm
- [ ] OwnedDetail

**Marketplace Tab (accessible via parent.navigate):**
- [ ] MarketplaceHome
- [ ] MarketplaceRegistration
- [ ] CreateListing
- [ ] ListingDetail
- [ ] MakeOffer
- [ ] OfferLog
- [ ] OfferDetail
- [ ] CommissionProgress
- [ ] ChatList
- [ ] ChatThread

**You Tab (ProfileStackNavigator):**
- [ ] ProfileMain (entry point)
- [ ] ShareableCard
- [ ] AppearanceHub
- [ ] CosplayDiary
- [ ] PortfolioManagement
- [ ] RequestOrganizerAccess (cosplayer)
- [ ] HolderReviewQueue (organizer)
- [ ] VerifyCosplayers (organizer)
- [ ] VerifyStaff (organizer)
- [ ] ManageStaff (organizer)
- [ ] CalendarManage (organizer)
- [ ] CalendarApproval (organizer)

**Organizer Role (OrganizerTabNavigator — unchanged):**
- [ ] EventsHome
- [ ] CreateEvent
- [ ] EventDetail
- [ ] ContestManage
- [ ] GroupMeetup
- [ ] LogisticsHome
- [ ] EventLogistics
- [ ] AddLogisticsEntry
- [ ] LogisticsEntryDetail
- [ ] MeetupsScreen
- [ ] All ProfileStackNavigator routes (same as cosplayer)

---

## 9. DECOMPOSITION & FEATURE BREAKDOWN

### Analysis: Does This Work Decompose into Separable Features?

**Answer: NO. This is a single, tightly integrated navigation restructuring.**

**Rationale:**
1. **Single Atomic Change:** Navigation structure is fundamental to the entire app. Individual tab changes create a partially-broken app.
2. **Cross-Component Dependencies:** All changes depend on each other:
   - Can't render v2 navigator without new ProjectChooserScreen
   - Can't test ProjectChooser without ProjectChooserStackNavigator
   - Can't remove ProjectDashboard from ProjectStack until Plan stack exists
   - Can't update ProjectStackNavigator callbacks until ProjectDashboardScreen moves
3. **Testing Coherence:** Navigation must be tested as a whole system, not in parts. Partial implementation breaks app navigation.
4. **No Independent Deliverables:** Unlike feature development (e.g., Marketplace screen, Diary feature), navigation restructuring cannot be partially deployed.
5. **Single Release Unit:** Navigation redesign ships all-or-nothing. The old 5-tab and new 4-tab navigation cannot coexist in production.

**Conclusion:** Use the existing workflow's implement-and-review loop (Steps 1–15 above) rather than decomposing into multiple FEAT branches. All steps are sequential prerequisites; no parallelization possible.

---

## 10. NEXT STEPS AFTER NAVIGATION RESTRUCTURING

Once navigation restructuring is complete and tested (Step 11 passes all test cases), continue with:

1. **Figma Visual Implementation:** Apply Figma design tokens and components to the 14 screens identified in TASK-09-FIGMA-MOBILE-IMPLEMENTATION-PLAN.md
2. **Screenshot & Completion Report:** Document navigation changes and visual updates (Step 15)
3. **User Review:** Submit for approval before committing or pushing

---

## SUMMARY

This plan restructures the 5-tab cosplayer navigation into a 4-tab design (Home / Projects / Plan / You) as approved in the Figma design. All existing functionality is preserved; no screens or routes are deleted. Characters, OwnedItems, and Marketplace remain accessible via shortcuts from Home and through parent navigation. The Plan tab consolidates project planning tools into a single focused workspace. Implementation is sequential and interdependent; testing happens after all steps are complete.

