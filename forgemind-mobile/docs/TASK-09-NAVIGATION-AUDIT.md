# TASK-09: Navigation Audit

**Date:** January 2025  
**Purpose:** Complete documentation of existing navigation structure before implementing Figma 4-tab design (Home/Projects/Plan/You)  
**Status:** Reference document for all navigation changes

---

## Current Navigation Structure

The application uses **role-based navigation** with two complete tab navigators that activate based on user authentication status and role assignment.

### Overview
- **Root Navigator:** Handles auth, onboarding, and role selection
- **Cosplayer Navigation:** 5-tab interface for cosplay-focused users
- **Organizer Navigation:** 4-tab interface for event/logistics coordinators
- **Shared Navigation:** ProfileStackNavigator accessible from both roles

### 5 Current Cosplayer Tabs

| Tab Name | Route Name | Root Screen | Associated Stack | Icon (focused/unfocused) |
|----------|-----------|-------------|------------------|--------------------------|
| **Home** | Projects | ProjectsScreen | ProjectStackNavigator | folder / folder-outline |
| **Characters** | Characters | CharacterBrowseScreen | CharacterStackNavigator | people / people-outline |
| **My Items** | OwnedItems | OwnedItemDashboard | OwnedItemStackNavigator | shirt / shirt-outline |
| **Marketplace** | Marketplace | MarketplaceScreen | MarketplaceStackNavigator | cart / cart-outline |
| **Profile** | Profile | ProfileScreen | ProfileStackNavigator | person / person-outline |

**Implementation File:** `src/navigation/CosplayerTabNavigator.tsx`

- Uses `createBottomTabNavigator()` from `@react-navigation/bottom-tabs`
- Dynamic tab bar label for small screens (Marketplace → "Market\nplace" on width < 375px)
- Consistent header styling using ThemeContext colors
- All tabs wrap stack navigators (no direct screens in tabs)

### 4 Current Organizer Tabs

| Tab Name | Route Name | Root Screen | Associated Stack | Icon (focused/unfocused) |
|----------|-----------|-------------|------------------|--------------------------|
| **Events** | Events | EventsScreen | EventsStackNavigator | calendar / calendar-outline |
| **Logistics** | Logistics | LogisticsHomeScreen | LogisticsStackNavigator | car / car-outline |
| **Meetups** | Meetups | MeetupsScreen | None (direct component) | map / map-outline |
| **Profile** | Profile | ProfileScreen | ProfileStackNavigator | person / person-outline |

**Implementation File:** `src/navigation/OrganizerTabNavigator.tsx`

- Uses secondary color (`themeColors.secondary`) for headers instead of primary
- Slightly shorter tab bar (height: 60 vs 70 for cosplayer)
- Only ProfileStackNavigator has nested stack

---

## Navigation Files

Complete list of all navigation coordination files in `src/navigation/`:

### Core Navigation Files

#### **RootNavigator.tsx**
- **Purpose:** Entry point to entire app; handles auth/onboarding/role logic
- **Logic:**
  - Shows loading spinner while checking session and theme
  - If no user → AuthNavigator (login/register)
  - If user but onboarding incomplete → OnboardingNavigator
  - If logged in and onboarded → role-based navigator selection
- **Role Selection Logic:**
  - Reads `user.is_cosplayer` and `shouldShowOrganizerTabs(user)` from utils
  - If both roles exist: shows role switcher pill UI at top, allows toggle via `activeRole` state
  - If only cosplayer: always shows CosplayerTabNavigator
  - If only organizer: always shows OrganizerTabNavigator
- **Web Support:** Uses conditional `linking` for web platform only (cosplayerWebLinking / organizerWebLinking from webLinking.ts)
- **Key Dependencies:** UserContext, ThemeContext, GlobalNotificationHandler

#### **CosplayerTabNavigator.tsx**
- **Purpose:** 5-tab bottom tab navigation for cosplayers
- **Tabs:** Projects, Characters, OwnedItems, Marketplace, Profile
- **Each tab wraps:** A stack navigator (ProjectStackNavigator, etc.)
- **Styling:**
  - Dynamic icon selection with Ionicons
  - Tab bar height: 70px with 6px bottom padding, 4px top padding
  - Uses `tabBarLabelPosition: 'below-icon'` for vertical layout
  - Responsive label wrapping for small screens
- **State Management:** None (navigation state only)

#### **OrganizerTabNavigator.tsx**
- **Purpose:** 4-tab bottom tab navigation for organizers
- **Tabs:** Events, Logistics, Meetups, Profile
- **Styling:**
  - Header uses `themeColors.secondary` (not primary)
  - Tab bar height: 60px (shorter than cosplayer)
  - Meetups tab component directly (no stack wrapper)
- **State Management:** None

#### **AuthNavigator.tsx**
- **Purpose:** Login/Register flow before app access
- **Modes:** login | register | head-registration (dev) | staff-registration (dev)
- **Flow:**
  - LoginScreen → can switch to RegisterScreen or dev routes
  - RegisterScreen → back to LoginScreen
  - Dev-only head/staff registration screens (conditional on __DEV__)
- **State:** Uses local `mode` state to track current screen
- **Persistence:** No automatic redirect; waits for user action

#### **OnboardingNavigator.tsx**
- **Purpose:** 3-screen onboarding after first login, before main app
- **Screens:**
  1. WelcomeScreen → Get Started
  2. RoleSelectionScreen → Select cosplayer/organizer roles
  3. AccountCreationScreen → Finalize email/password/display name
- **Completion:** Once AccountCreation saved, RootNavigator sees `isOnboardingComplete=true` and shows main app
- **Note:** Body slider screen removed (October 14, 2026 — feature cancelled)
- **State:** Uses UserContext setters (setUserRoles, setUserAccount)

### Stack Navigators (Cosplayer)

#### **ProjectStackNavigator.tsx** (FE-4 comment)
- **Home Tab Content**
- **Root Screen:** ProjectsScreen
- **Routes:** 13 total

| Route | Screen | Purpose | Nested |
|-------|--------|---------|--------|
| ProjectsList | ProjectsScreen | Home dashboard with shortcuts | No |
| NewBrief | NewBriefScreen | Create new project brief | No |
| AllProjects | AllProjectsScreen | Full list of all projects | No |
| ContestsList | ContestsListScreen | Browse contests | No |
| CalendarBrowse | CalendarBrowseScreen | Community calendar | No |
| ProjectDashboard | ProjectDashboardScreen | Individual project overview | Yes (getId by projectId) |
| ProjectPlanning | ProjectPlanningScreen | 2D/3D planning interface | Yes (tool param) |
| EventMeetups | EventMeetupsScreen | Event-specific meetups | Yes (eventId param) |
| PlanningBrief | PlanningBriefScreen | Project brief editor | Yes (projectId/briefId) |
| CharacterCatalog | CharacterBrowseScreen | Character picker for project | Yes (projectId/name) |
| ReferenceReview | ReferenceReviewProjectScreen | Piece/component reference viewer | Yes (projectId) |
| CreateProject | CreateProjectScreen | New project wizard | No |
| InviteMeetupsHome | InviteMeetupsHomeScreen | Personal meetup listings | No |
| CreateInviteMeetup | CreateInviteMeetupScreen | Create personal meetup | No |
| InviteMeetupDetail | InviteMeetupDetailScreen | View meetup details | Yes (meetupId) |
| JoinInviteMeetup | JoinInviteMeetupScreen | Join existing meetup | No |

**Entry Points:** This stack is entry point for Projects tab. ProjectsScreen is always first screen when tab activated.

**Navigation Pattern:** Heavy use of `navigation.navigate()` within screens to move between routes. ProjectDashboard can open ProjectPlanning with optional tool param. CharacterCatalog is modal picker (goBack on selection).

**Key Navigation Callbacks:**
- ProjectsScreen: onStartProject, onBrowseCharacters, onOpenProject, onOpenMeetups, onOpenContests, onOpenCalendar, onOpenInviteMeetups, onStartBrief, onSeeAllProjects
- ProjectDashboardScreen: onEditProject, onOpenPlanning, onOpenMeetups, onChooseCharacter, onCheckPieces

**Character Picker Integration:** ProjectStackNavigator handles character selection via CharacterCatalog route. Uses ProjectsContext `setProjectCharacter()` and `setProjectCustomCharacter()` to persist selection.

**State Management:** Hydrates from ProjectsContext (projects, tasks, budgetItems, milestones)

#### **CharacterStackNavigator.tsx** (FE-3 comment)
- **Characters Tab Content**
- **Root Screen:** CharacterBrowseScreen
- **Routes:** 6 total

| Route | Screen | Purpose | Entry Point |
|-------|--------|---------|------------|
| BrowseCharacters | CharacterBrowseScreen | Main character browse | Yes (tab entry) |
| CreateCharacter | CreateCharacterScreen | Add new character | From BrowseCharacters |
| ProjectPlanning | ProjectPlanningScreen | 2D/3D outfit planning | From BrowseCharacters or ProjectStackNavigator |
| About3DPreview | About3DPreviewScreen | Explainer for 3D viewer | From BrowseCharacters |
| VariantList | VariantListScreen | Variant selector for character | From (currently unused) |
| MatchResults | MatchResultsScreen | Display matching inventory | From VariantListScreen |

**State Management:** SelectionContext (selectVariant), character data from data module

**Note:** CharacterBrowseScreen has dual mode support: normal character picker or project-picker (when called from ProjectStackNavigator). Mode param is not in route type but passed as prop.

**Future 3D Preview:** Code comment suggests future route for ProjectPlanning3D toggle but not yet implemented.

#### **OwnedItemStackNavigator.tsx** (FE-5 comment)
- **My Items Tab Content**
- **Root Screen:** OwnedItemDashboard
- **Routes:** 7 total

| Route | Screen | Purpose | Flow Type |
|-------|--------|---------|-----------|
| OwnedList | OwnedItemDashboard | Items inventory list | Tab entry |
| EntryMethod | EntryMethodScreen | Choose input method | Convergence point |
| PhotoEntry | PhotoEntryScreen | Camera/gallery input | Parallel path |
| TextEntry | TextEntryScreen | Manual text entry | Parallel path |
| VoiceEntry | VoiceEntryScreen | Voice transcription input | Parallel path |
| ItemConfirm | ItemConfirmationScreen | Review & confirm item data | Convergence point |
| OwnedDetail | OwnedItemDetail | Item detail view/edit | From OwnedList or post-save |

**Three Entry Methods Converge:** After selecting method in EntryMethod, user goes to PhotoEntry/TextEntry/VoiceEntry (parallel), all converge at ItemConfirm before saving.

**State Management:** Manages OwnedAttireDraft state through route params (not context)

#### **MarketplaceStackNavigator.tsx**
- **Marketplace Tab Content**
- **Root Screen:** MarketplaceScreen
- **Routes:** 11 total

| Route | Screen | Purpose | Guard |
|-------|--------|---------|-------|
| MarketplaceHome | MarketplaceScreen | Browse listings | ErrorBoundary |
| MarketplaceRegistration | MarketplaceRegistrationScreen | Seller/buyer registration | ErrorBoundary |
| CreateListing | CreateListingScreen | Publish new listing | ErrorBoundary |
| ListingDetail | ListingDetailScreen | Listing details | ErrorBoundary |
| MakeOffer | MakeOfferScreen | Create/counter offer | ErrorBoundary |
| OfferLog | OfferLogScreen | View sent/received offers | ErrorBoundary |
| OfferDetail | OfferDetailScreen | Offer details | ErrorBoundary |
| CommissionProgress | CommissionProgressScreen | Commission tracking | ErrorBoundary |
| ChatList | ChatListScreen | Message inbox | ErrorBoundary |
| ChatThread | ChatThreadScreen | Individual conversation | ErrorBoundary |

**Error Boundaries:** All screens wrapped in ErrorBoundary with descriptive labels to prevent cascade crashes

**State Management:** None (form data in component state)

#### **ProfileStackNavigator.tsx**
- **Profile Tab Content** (shared by both cosplayer and organizer roles)
- **Root Screen:** ProfileScreen
- **Routes:** 13 total

| Route | Screen | Purpose | Role Access |
|-------|--------|---------|------------|
| ProfileMain | ProfileScreen | User profile & settings | Both |
| RequestOrganizerAccess | RequestOrganizerAccessScreen | Apply for organizer role | Cosplayer |
| HolderReviewQueue | HolderReviewQueueScreen | Review queue for holder role | Organizer |
| VerifyCosplayers | VerifyCosplayersScreen | Verify cosplay accounts | Organizer (no header) |
| VerifyStaff | VerifyStaffScreen | Verify staff members | Organizer (no header) |
| ManageStaff | ManageStaffScreen | Staff roster management | Organizer |
| CalendarManage | CalendarManageScreen | Create/edit calendar events | Organizer |
| CalendarApproval | CalendarApprovalScreen | Approve pending calendar entries | Organizer |
| ShareableCard | ShareableCardScreen | Personal card sharing | Both |
| AppearanceHub | AppearanceHubScreen | Appearance/theme settings | Both |
| CosplayDiary | CosplayDiaryScreen | Personal diary/log | Cosplayer |
| PortfolioManagement | PortfolioManagementScreen | Portfolio photo management | Both |
| Diagnostics | DiagnosticsScreen | Debug utilities | Dev/Support |
| Preview3DTest | Preview3DTestScreen | 3D preview testing | Dev (Sprint 0) |

**Access Control:** ProfileStackNavigator shows all routes; individual screens handle permission checks via UserContext (is_organizer, organizer_role, etc.)

**Notes:**
- VerifyCosplayers and VerifyStaff hide header (`headerShown: false`)
- This stack is shared between both roles and accessed from both tab navigators

### Stack Navigators (Organizer)

#### **EventsStackNavigator.tsx** (FE-7 Step 1 comment)
- **Events Tab Content**
- **Root Screen:** EventsScreen
- **Routes:** 5 total

| Route | Screen | Purpose |
|-------|--------|---------|
| EventsHome | EventsScreen | Event list & create shortcuts |
| CreateEvent | CreateEventScreen | Event creation/edit form |
| EventDetail | EventDetailScreen | Event details & options |
| ContestManage | ContestManageScreen | Contest configuration |
| GroupMeetup | GroupMeetupScreen | Group meetup coordination |

**Header Color:** Uses `themeColors.secondary` (organizer color)

**State Management:** Events data from EventsContext

#### **LogisticsStackNavigator.tsx** (FE-7 Step 2 comment)
- **Logistics Tab Content**
- **Root Screen:** LogisticsHomeScreen
- **Routes:** 4 total

| Route | Screen | Purpose |
|-------|--------|---------|
| LogisticsHome | LogisticsHomeScreen | Logistics dashboard |
| EventLogistics | EventLogisticsScreen | Event-specific logistics |
| AddLogisticsEntry | AddLogisticsEntryScreen | Create logistics entry |
| LogisticsEntryDetail | LogisticsEntryDetailScreen | Entry details |

**Header Color:** Uses `themeColors.secondary`

**State Management:** Logistics data from contexts

### Other Navigation Files

#### **webLinking.ts**
- **Purpose:** Deep linking configuration for web platform (conditional in RootNavigator)
- **Exports:**
  - `cosplayerWebLinking`: URL prefix to route mapping for cosplayer nav
  - `organizerWebLinking`: URL prefix to route mapping for organizer nav
- **Usage:** Passed to NavigationContainer's `linking` prop on web only
- **Note:** Not used on native (iOS/Android)

---

## Existing Screens (Complete List)

All screens located in `src/screens/cosplayer/` (44 files) plus shared/organizer screens:

### Cosplayer Screens (44 files)

#### Project Management (ProjectStackNavigator)
- **ProjectsScreen.tsx** - Main project dashboard; entry point for Projects tab; shortcuts to create, browse, view all projects
- **AllProjectsScreen.tsx** - Full project list view with filtering/sorting
- **ProjectDashboardScreen.tsx** - Individual project overview; shows status, team, milestones, briefs, characters, planning shortcuts
- **CreateProjectScreen.tsx** - New project wizard; name, type, timeline, description
- **ProjectPlanningScreen.tsx** - 2D/3D planning interface for outfit/component planning (uses ProjectPlanning2DScreen currently)
- **ProjectPlanning2DScreen.tsx** - 2D outfit planning (current implementation)
- **PlanningBriefScreen.tsx** - Project brief editor; stores reference images and analysis
- **ReferenceReviewScreen.tsx** - Browse reference images (generic use)
- **ReferenceReviewProjectScreen.tsx** - Project-specific reference component/piece review
- **CreateProjectScreen.tsx** - Project creation form (duplicate mention or different from earlier?)

#### Events & Community (ProjectStackNavigator)
- **ContestsListScreen.tsx** - Browse community contests
- **CalendarBrowseScreen.tsx** - Community calendar view
- **EventMeetupsScreen.tsx** - Event-specific meetups list
- **InviteMeetupsHomeScreen.tsx** - Personal meetup invitations home
- **InviteMeetupDetailScreen.tsx** - Individual meetup details
- **CreateInviteMeetupScreen.tsx** - Create personal meetup invitation
- **JoinInviteMeetupScreen.tsx** - Join existing meetup workflow

#### Character Management (CharacterStackNavigator)
- **CharacterBrowseScreen.tsx** - Browse character catalog; supports dual mode (normal browsing or project picker)
- **CreateCharacterScreen.tsx** - Add new character to personal library
- **VariantListScreen.tsx** - Select variant/version of a character
- **MatchResultsScreen.tsx** - Display inventory items matching selected character/variant
- **About3DPreviewScreen.tsx** - Informational screen about 3D preview feature (WEAR-2)

#### Owned Items/Inventory (OwnedItemStackNavigator)
- **OwnedItemDashboard.tsx** - Inventory list view; main entry point for My Items tab
- **OwnedItemDetail.tsx** - Individual item details, view/edit
- **EntryMethodScreen.tsx** - Choose input method (photo/text/voice) for adding item
- **PhotoEntryScreen.tsx** - Camera/gallery picker for photo-based item logging
- **TextEntryScreen.tsx** - Manual text input for item description
- **VoiceEntryScreen.tsx** - Voice transcription for item logging
- **ItemConfirmationScreen.tsx** - Review and confirm item data before save

#### Marketplace (MarketplaceStackNavigator)
- **MarketplaceScreen.tsx** - Browse listings and marketplace home
- **MarketplaceRegistrationScreen.tsx** - Register as buyer/seller
- **CreateListingScreen.tsx** - Create new item listing for sale
- **ListingDetailScreen.tsx** - View listing details
- **MakeOfferScreen.tsx** - Create or counter offer on listing
- **OfferLogScreen.tsx** - View history of sent/received offers with tabs
- **OfferDetailScreen.tsx** - Individual offer details and communication
- **CommissionProgressScreen.tsx** - Track commission status and messages
- **ChatListScreen.tsx** - Inbox/message list
- **ChatThreadScreen.tsx** - Individual message thread/conversation

#### Briefs & Planning
- **AllBriefsScreen.tsx** - Browse all project briefs
- **NewBriefScreen.tsx** - Create new brief without project context (creates new project)

#### Cosplay Diary & Portfolio
- **CosplayDiaryScreen.tsx** - Personal diary/log (also in ProfileStackNavigator)
- **PortfolioManagementScreen.tsx** - Manage portfolio photos (shared, also in ProfileStackNavigator)

#### Miscellaneous
- **index.ts** - Barrel export file for all cosplayer screens
- **Preview3DTestScreen.tsx** - 3D preview test interface (dev/sprint 0)

### Shared Screens (ProfileStackNavigator)
- **ProfileScreen** - User profile (from src/screens/shared/)
- **DiagnosticsScreen** - Debug tools (from src/screens/shared/)
- **ShareableCardScreen** - Shareable profile card (from src/screens/shared/)
- **AppearanceHubScreen** - Theme/appearance settings (from src/screens/shared/)

### Organizer Screens (ProfileStackNavigator & OrganizerTabNavigator)
- **RequestOrganizerAccessScreen** - Request organizer role (from src/screens/organizer/)
- **HolderReviewQueueScreen** - Review queue (from src/screens/holder/)
- **VerifyCosplayersScreen** - Verify cosplayer accounts
- **VerifyStaffScreen** - Verify staff members
- **ManageStaffScreen** - Staff roster management
- **CalendarManageScreen** - Community calendar management
- **CalendarApprovalScreen** - Approve calendar entries
- **MeetupsScreen** - Group meetups (OrganizerTabNavigator - no stack)
- **EventsScreen** - Event list (EventsStackNavigator)
- **CreateEventScreen** - Event creation
- **EventDetailScreen** - Event details
- **ContestManageScreen** - Contest configuration
- **GroupMeetupScreen** - Group meetup details
- **LogisticsHomeScreen** - Logistics dashboard
- **EventLogisticsScreen** - Event logistics
- **AddLogisticsEntryScreen** - Add logistics entry
- **LogisticsEntryDetailScreen** - Logistics entry details

### Auth & Onboarding Screens
- **LoginScreen** (src/screens/auth/) - Login form
- **RegisterScreen** (src/screens/auth/) - Registration form
- **WelcomeScreen** (src/screens/onboarding/) - Welcome/intro
- **RoleSelectionScreen** (src/screens/onboarding/) - Role picker
- **AccountCreationScreen** (src/screens/onboarding/) - Account setup

### Dev-Only Screens
- **HeadOrganizerRegistrationScreen** (src/screens/dev/) - Fast head organizer registration
- **StaffRegistrationScreen** (src/screens/dev/) - Fast staff registration

---

## Context Providers (Navigation & State Impact)

All context files in `src/contexts/` (19 files):

### Core Authentication & User
- **UserContext.tsx** - Current user, login/logout, roles, verification status
  - **Navigation Impact:** Determines which navigator (Auth/Onboarding/CosplayerTab/OrganizerTab) is shown
  - **Used By:** RootNavigator (access check), profile screens (permission checks)
  - **Key Fields:** user.is_cosplayer, user.is_organizer, user.organizer_role, isOnboardingComplete

- **ThemeContext.tsx** - Theme colors and dark/light mode
  - **Navigation Impact:** All navigators read themeColors for header/tab styling
  - **Used By:** Every navigator and screen for consistent styling

### Project & Planning
- **ProjectsContext.tsx** - Projects, tasks, budgets, milestones
  - **Navigation Impact:** ProjectStackNavigator reads projects data; ProjectDashboardScreen triggered by projectId route param
  - **Used By:** ProjectStackNavigator (projects.length check), PlanningBriefScreen, ProjectPlanningScreen

- **SelectionContext.tsx** - Character/variant selection state
  - **Navigation Impact:** CharacterStackNavigator calls selectVariant(); MatchResultsScreen reads selections
  - **Used By:** CharacterStackNavigator, MatchResultsScreen, inventory matching

### Events & Coordination
- **EventsContext.tsx** - Events data and filters
  - **Navigation Impact:** EventsStackNavigator, ProjectStackNavigator (EventMeetups route)
  - **Used By:** EventsScreen, EventDetailScreen, LogisticsStackNavigator

- **InviteMeetupsContext.tsx** - Personal meetup invitations
  - **Navigation Impact:** ProjectStackNavigator (InviteMeetupsHome route)
  - **Used By:** InviteMeetupsHomeScreen, InviteMeetupDetailScreen

- **MeetupsContext.tsx** - Group meetups (organizer-only)
  - **Navigation Impact:** OrganizerTabNavigator (Meetups tab)
  - **Used By:** MeetupsScreen

### Marketplace & Commerce
- **MarketplaceContext.tsx** - Marketplace listings and state
  - **Navigation Impact:** MarketplaceStackNavigator entry/exit logic
  - **Used By:** MarketplaceScreen, ListingDetailScreen, CreateListingScreen

- **OffersContext.tsx** - Marketplace offers (sent/received)
  - **Navigation Impact:** OfferLogScreen tab selection
  - **Used By:** OfferLogScreen, OfferDetailScreen, CommissionProgressScreen

- **ChatContext.tsx** - Marketplace messaging
  - **Navigation Impact:** MarketplaceStackNavigator (ChatList/ChatThread routes)
  - **Used By:** ChatListScreen, ChatThreadScreen

### Item & Attire Management
- **OwnedAttireContext.tsx** - User's owned items/attire inventory
  - **Navigation Impact:** OwnedItemStackNavigator (OwnedList root)
  - **Used By:** OwnedItemDashboard, OwnedItemDetail, MatchResultsScreen

### Community & Creatives
- **UserCharactersContext.tsx** - User's character library
  - **Navigation Impact:** CharacterStackNavigator (BrowseCharacters root)
  - **Used By:** CharacterBrowseScreen, CreateCharacterScreen

- **ContestContext.tsx** - Contest data
  - **Navigation Impact:** ProjectStackNavigator (ContestsList route)
  - **Used By:** ContestsListScreen

- **CalendarContext.tsx** - Community calendar
  - **Navigation Impact:** ProjectStackNavigator (CalendarBrowse route)
  - **Used By:** CalendarBrowseScreen

### Commission & Planning Documents
- **CommitmentLogContext.tsx** - Commitment tracking
  - **Navigation Impact:** ProjectPlanningScreen, briefs
  - **Used By:** Project planning screens

- **CommissionMilestonesContext.tsx** - Milestone tracking
  - **Navigation Impact:** ProjectStackNavigator (ProjectDashboard shows milestones)
  - **Used By:** ProjectDashboardScreen, ProjectPlanningScreen

- **DiaryContext.tsx** - Cosplay diary entries
  - **Navigation Impact:** ProfileStackNavigator (CosplayDiary route)
  - **Used By:** CosplayDiaryScreen

- **LogisticsContext.tsx** - Event logistics
  - **Navigation Impact:** OrganizerTabNavigator (LogisticsStackNavigator)
  - **Used By:** LogisticsHomeScreen, EventLogisticsScreen

### Catalog & Organization
- **CalendarContext.old.tsx** - Legacy calendar (superseded)
  - **Note:** Kept for backward compatibility; not actively used

---

## Routes and Dependencies

### Critical Route Dependencies

#### Hardcoded Tab Navigation
These routes assume the 5-tab cosplayer structure and use `navigation.getParent()?.navigate()` to jump between tabs:

1. **ProjectsScreen** (Projects tab)
   - `onBrowseCharacters` → jumps to Characters tab via parent navigator
   - **Dependency:** Characters tab must exist; tab name must be "Characters"

2. **CreateProjectScreen** (Projects tab → Projects stack)
   - `onBrowseCharacters` → jumps to Characters tab via parent navigator
   - **Dependency:** Characters tab must exist; tab name must be "Characters"

3. **MatchResultsScreen** (Characters tab → Characters stack)
   - `onStartProject` → jumps to Projects tab via parent navigator
   - **Dependency:** Projects tab must exist; tab name must be "Projects"

**Impact on Navigation Redesign:** If implementing 4-tab design (Home/Projects/Plan/You), these cross-tab jumps must be updated to reflect new tab names or converted to stack navigation.

#### Project & Dashboard Routes
- **ProjectDashboard** route requires `projectId` param; handles invalid IDs gracefully
- **ProjectPlanning** route accepts optional `tool` param to pre-select view
- **EventMeetups** route requires `eventId` param
- **CharacterCatalog** route (internal to ProjectStack) requires `projectId` and `projectName` params

#### Entry Point Dependencies
These screens are designed as tab entry points and should not be pushed onto existing stacks:
- **ProjectsScreen** - Tab entry; ProjectStackNavigator displays this first
- **CharacterBrowseScreen** - Tab entry; CharacterStackNavigator displays this first
- **OwnedItemDashboard** - Tab entry; OwnedItemStackNavigator displays this first
- **MarketplaceScreen** - Tab entry; MarketplaceStackNavigator displays this first
- **ProfileScreen** - Tab entry; ProfileStackNavigator displays this first

#### Modal/Dialog Patterns
- **CharacterCatalog** route (within ProjectStack) uses `navigation.goBack()` pattern (modal behavior)
- **ItemConfirmationScreen** converges multiple input paths and uses `navigation.popToTop()` before navigating to detail
- No explicit modal screens exist; all navigation via stack

### State & Context Dependencies

#### Character Selection Workflow
1. CharacterBrowseScreen (render) → CharacterStackNavigator state
2. VariantListScreen (select variant) → uses SelectionContext.selectVariant()
3. MatchResultsScreen (display matches) → reads SelectionContext
4. Back to Projects tab to create project with selected character

**Critical:** SelectionContext state persists across navigation; used to pass selection between tabs and stacks.

#### Project Character Assignment
1. ProjectStackNavigator has CharacterCatalog route that wraps CharacterBrowseScreen
2. On selection: ProjectsContext.setProjectCharacter() or setProjectCustomCharacter()
3. ProjectDashboardScreen hydrates and displays assigned character
4. Custom character snapshot stored in ProjectsContext (name, series, image)

**Critical:** Character picker inside project stack (not cross-tab jump); state persisted in ProjectsContext.

#### Marketplace Registration Flow
1. MarketplaceScreen → detects unregistered user
2. Nav to MarketplaceRegistration → registration form
3. On success → nav back to MarketplaceHome
4. UserContext.marketplace_registration field persists status

**Critical:** Registration is prerequisite for marketplace access; no permission gate inside routes (handled by conditional rendering in screens).

### Routes That MUST Remain Accessible

These routes are business-critical and must not be removed, deleted, or made inaccessible by navigation redesign:

#### Characters Navigation
- **BrowseCharacters** - Main character library (currently Characters tab entry)
- **CreateCharacter** - Add new characters
- **VariantList** - Select character variants
- **MatchResults** - Inventory matching (end of character flow)
- **ProjectPlanning** - Outfit/component planning (called from CharacterStackNavigator or ProjectStackNavigator)

**Current Access:** Characters tab (5 tabs) or nested inside Projects stack (for project picker)  
**Must Preserve:** Cross-tab access (ProjectsScreen → onBrowseCharacters calls parent navigator)

#### Owned Items Navigation
- **OwnedList** - Inventory dashboard (currently My Items tab entry)
- **EntryMethod** - Choose input method
- **PhotoEntry/TextEntry/VoiceEntry** - Three parallel input methods
- **ItemConfirm** - Review before save
- **OwnedDetail** - View/edit item

**Current Access:** My Items tab (5 tabs)  
**Must Preserve:** All three input methods converge; inventory matches against characters

#### Marketplace Navigation
- **MarketplaceHome** - Browse listings (currently Marketplace tab entry)
- **MarketplaceRegistration** - Seller/buyer registration
- **CreateListing** - Publish items for sale
- **ListingDetail** - View listing
- **MakeOffer** - Negotiation
- **OfferLog** - Sent/received offers history
- **ChatList/ChatThread** - Direct messaging
- **CommissionProgress** - Commission tracking

**Current Access:** Marketplace tab (5 tabs)  
**Must Preserve:** Error boundaries around all screens; registration prerequisite

#### Event Coordination (Organizer)
- **EventsHome** - Event list (EventsStackNavigator, top-level organizer tab)
- **CreateEvent** - Event creation
- **EventDetail** - Event details
- **ContestManage** - Contest configuration
- **GroupMeetup** - Group meetup coordination

**Current Access:** Events tab (4 organizer tabs)  
**Must Preserve:** Organizer role gate; event lifecycle flows

#### Project Creation & Planning
- **ProjectsList** - Project dashboard (currently Projects tab entry, named "Home" in Figma)
- **AllProjects** - Full project list
- **CreateProject** - New project wizard
- **ProjectDashboard** - Individual project overview
- **ProjectPlanning** - 2D/3D outfit planning
- **PlanningBrief** - Project brief editor
- **ReferenceReview** - Component/piece review
- **NewBrief** - Create brief without prior project

**Current Access:** Projects tab stack (5 tabs)  
**Must Preserve:** All project lifecycle; integration with characters and planning tools

#### Profile & Settings
- **ProfileMain** - User profile
- **ShareableCard** - Profile sharing
- **AppearanceHub** - Theme settings
- **CosplayDiary** - Personal diary
- **PortfolioManagement** - Portfolio photos
- **RequestOrganizerAccess** - Apply for organizer role
- **Organizer-specific:** HolderReviewQueue, VerifyCosplayers, VerifyStaff, ManageStaff, CalendarManage, CalendarApproval

**Current Access:** Profile tab (5 cosplayer tabs + 4 organizer tabs)  
**Must Preserve:** Role-based access control; both cosplayer and organizer use same ProfileStackNavigator

#### Community & Events (Cosplayer)
- **ContestsList** - Browse contests
- **CalendarBrowse** - Community calendar
- **EventMeetups** - Event-specific meetups
- **InviteMeetupsHome** - Personal meetups
- **InviteMeetupDetail** - Meetup details
- **CreateInviteMeetup** - Create meetup
- **JoinInviteMeetup** - Join existing meetup

**Current Access:** Projects tab stack (nested within ProjectStackNavigator)  
**Must Preserve:** Reachability; integration with projects and character planning

---

## Routes NOT to Preserve in Current Form

These routes exist for backward compatibility or dev/testing and may be removed or refactored during redesign:

- **About3DPreview** (CharacterStackNavigator) - Informational explainer (can be moved to help/settings)
- **Diagnostics** (ProfileStackNavigator) - Dev/support debugging tools (can move to settings or dev menu)
- **Preview3DTest** (ProfileStackNavigator) - Sprint 0 testing (can be removed after 3D implementation)
- **HeadOrganizerRegistrationScreen** (AuthNavigator, dev-only) - Dev shortcut (not user-facing)
- **StaffRegistrationScreen** (AuthNavigator, dev-only) - Dev shortcut (not user-facing)
- **HolderReviewQueue** (ProfileStackNavigator) - Temporary holder role (may be removed if role structure changes)

---

## Constraints & Notes

### Screen Reachability
All screens in cosplayer/organizer navigation MUST remain reachable after implementing Figma 4-tab design. No dead ends or orphaned routes.

### Cross-Tab Navigation Pattern
Current implementation uses `navigation.getParent()?.navigate('TabName')` to jump between tabs. This pattern:
- Works reliably on native platforms
- Assumes parent is BottomTabNavigator (true for CosplayerTabNavigator and OrganizerTabNavigator)
- Requires exact tab name match ("Characters", "Projects", "Marketplace")

**Redesign Impact:** If tab names change (Projects → Plan, Profile → You), all parent navigator calls must be updated.

### Entry Point Stability
Tab entry points (ProjectsScreen, CharacterBrowseScreen, etc.) should ALWAYS be first screen in their stack. Changing this breaks tab memory and back button behavior.

### Error Boundaries
MarketplaceStackNavigator wraps all screens in ErrorBoundary components. Other stacks do not. If adding error handling, follow this pattern.

### Theme & Style Consistency
- Cosplayer tabs use `themeColors.primary` for headers
- Organizer tabs use `themeColors.secondary` for headers
- Profile tab shared; checks context.is_organizer to decide which color to use

### Web Deep Linking
Web platform only reads linking config from RootNavigator (cosplayerWebLinking / organizerWebLinking). Native platforms ignore deep linking props.

### Marketplace Integration Notes
- Registration is NOT a hard prerequisite gate (no NavigationEvent listener blocks unregistered users)
- Marketplace screens handle unregistered state internally (conditional rendering)
- Offers/Chat require marketplace registration but flows gracefully

---

## Summary

The current navigation structure uses:
- **Role-based root navigation** (Auth → Onboarding → Cosplayer/Organizer tabs)
- **5 cosplayer tabs** (Projects, Characters, OwnedItems, Marketplace, Profile)
- **4 organizer tabs** (Events, Logistics, Meetups, Profile)
- **Multiple nested stacks** within each tab
- **Context-driven state** for character selection, project data, marketplace status
- **Cross-tab jumps** via parent navigator (ProjectsScreen ↔ Characters tab)

This structure **preserves all functionality** across a navigation redesign but requires careful updates to:
1. Tab name references in parent navigator calls
2. Tab entry point behavior
3. Cross-tab navigation patterns
4. Organizer role gate logic

All existing screens must remain accessible; no deletion or orphaning of routes.
