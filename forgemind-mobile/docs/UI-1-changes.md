# UI-1 reference flow redesign

Branch task/ui-work-2, from clean task/ui-work-1 at a3e33bb. PARITY-1 was not present.
Baseline: pure 136 pass / one existing failure (category count expected 8, actual 7); planning briefs 12 pass / 0 fail; project tsc 50 errors, no errors in UI files. Read Expo v57 reference as required by AGENTS.md; installed package versions remain unchanged.

## Change 1: shared presentation parts

Reused StandardCard via ReferenceCard with theme surface, border, radius and no shadows. Reused StatusBadge for warning/success chips. No existing tabs, collapsible or segmented control was found. Added StepTabs (with generic SegmentedControl), Collapsible, StatusChip and Swatch. All new controls expose roles, labels and selected/expanded state, with 44px minimum touch targets. Collapsible keeps children mounted when hidden to preserve their state. Button adds opt-in sentenceCase and accessibility metadata; existing label casing remains default elsewhere. No new theme tokens.

Hand test, web then phone: switch all three tabs at 320px and 480px; check wrapping and screen-reader selected state; expand/collapse and verify focus skips hidden content; check white swatch border and status text in both themes. Not run on device; browser and dark mode not tested.

Change 1 checks: pure 136 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors.

## Change 2: group warnings by piece

Added groupWarnings without changing the old mapper/exports. Groups follow screen component order and deduplicate types and mapped messages. Known wording reads after the capitalized piece names; unknown warnings retain their text. ReferenceReviewScreen renders one Things to check collapsible, open for up to three groups and closed above three. Model warning copies removed. Change 3 places this existing box exclusively in the first tab.

Tests cover group and piece order, duplicates, all nine phrase mappings, unknown passthrough, empty input and manual pieces. Hand test on web then phone: a reference with repeated warnings should name all affected pieces once per message; compare three versus four groups and check default expansion. Check both themes and 320px wrapping. Not run on device; browser and dark mode not tested.

Change 2 checks: pure 149 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors.

## Change 3: check pieces in three tabs

ReferenceReviewScreen now has a flex-column header, three tabs, scrollable content and a bottom action bar outside the ScrollView. Unconfirmed reviews default to Check pieces; saved/just-confirmed reviews open the model. Existing save/edit/AI handlers and disabled rules are preserved; tab, box visibility and selection are presentation state only. Confirm success also opens the model via the existing preview path.

Check pieces shows full-width reference, Show boxes (off initially), numbered boxes with thicker selected border, one grouped warning section, and compact cards. Cards use named swatches, status text, style/plan, closed Details and Fix. Empty gloves show Not detected and the add-from-items note without an empty color line. Confirmed bar retains unlock action plus model navigation. Hex remains in closed Details and color editing only. Details is unframed to avoid nested card padding.

The editor uses React Native Modal on both platforms, replacing the previous web-only inline 700px container. This is a presentation-only wrapper change; edit values, handlers, error and save behavior are unchanged. Existing literal colors are replaced by theme tokens; selected editor options use outlined/tinted buttons so Save is the only filled primary action. No new hex values in screens.

Hand test on web then phone: open a new review; check initial tab/boxes off; show boxes, select cards and compare numbers/thick border. Open Details/Fix, change a value, save/cancel/delete and add a missed piece. Confirm and verify model tab; return to Check pieces, verify locked bar, unlock and edit. Reload a confirmed brief and verify model default. Check light/dark (Profile > Appearance Hub), 320px width and keyboard/editor scroll. Not run on device; browser and dark mode not tested.

Change 3 checks: pure 149 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors. Static scan finds no literal hex colors, platform/browser branches or literal text sizes in ReferenceReviewScreen.

## Change 4: model first and quieter tools

OwnedOutfitPanel keeps its loading, reference, inventory, outfit and comparison hooks/calculations. Viewer is first, followed by Male/Female and Front/Side/Back segmented controls, the existing reference toggle and a short shape disclaimer. CostumeViewer retains its camera handlers/positions and adds a presentation controlsHeader; its old literal background/floor/control colors now use theme tokens. No 3D geometry or camera behavior changed.

One expandable row per supported piece replaces duplicated empty toggles and wardrobe sections. Each row names the displayed source, has a named swatch and a compact wear/remove/choose button. Expanding shows existing inventory wear actions. Closed Details reuses OutfitControls filtered to that piece, without duplicate bulk buttons or toggles. Optional OutfitControls presentation props preserve its defaults for other consumers. Touch targets and text use existing tokens. Only one empty-wardrobe sentence remains. Empty glove reference has the add-from-items note.

Compare, saved look input/save/switch, Undo, Wear full costume, Remove all and project reference selection are in closed More tools. Before/After replaces Look A/B/hypothetical wording without changing the underlying values/actions. Missing-piece marketplace/make actions remain in the expanded piece row when the existing ghost condition applies. One unsupported-items card combines case-insensitive names and an other count, with the checklist/budget sentence. Warnings and low-confidence lines are absent from this step.

Hand test on web then phone: check model appears at the top, body shape and all camera directions; toggle reference on/off and rotate/zoom. Expand each piece, wear/remove an item and edit color/style in Details. Verify one empty-wardrobe sentence, glove note and one unsupported summary. Open More tools; compare missing pieces in Before/After, save/switch a look, Undo, wear full costume and remove all. Verify the same saved outfit survives leaving/reopening. Check 320px width, keyboard, screen-reader labels and both themes (Profile > Appearance Hub). Not run on device; browser and dark mode not tested.

Change 4 checks: initial tsc found one optional-label error; fixed with a display-only ID fallback. Recheck: pure 149 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors. git diff --check passed.

## Change 5: optional help-improve tab

Wrapped the existing FrameworkLearningPanel in a closed-by-default Collapsible under Help improve, with the requested optional/share intro. Read and retained its actual privacy wording: saving a project does not submit learning data, only confirmed labels can be submitted, and no photo, image path, component names or notes are sent. Policy checks, consent, buttons, service calls, messages, export and deletion code remain untouched. Keeping children mounted prevents tab/section navigation from resetting its state.

Hand test on web then phone: open Help improve, confirm Optional intro and closed tools; expand and read original privacy text. Exercise the existing policy/consent, material suggestions, export and two-step learning deletion flows; collapse and switch tabs to verify state is retained. No learning data was sent during implementation. Check both themes and 320px wrapping. Not run on device; browser and dark mode not tested.

Change 5 checks: pure 149 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors. FrameworkLearningPanel.tsx is unchanged.

## Change 6: compact saved brief rows

PlanningBriefsCard shows bold name, budget/date and a chevron within the existing open touch target. Removed the extra Brief saved/Edit brief line. Delete is a compact sibling text control using the error token and a 44px minimum target. Confirmation text, Yes/delete and Cancel handlers, success/failure messages, storage actions and list refresh remain unchanged. The page keeps one filled New project brief action, with outlined/text confirmation controls.

Hand test on web then phone: open each of two saved briefs using its row; verify Delete never opens the brief. Cancel deletion and check both remain. Confirm deletion, check Brief deleted, then open the remaining brief. Check long names, budget/date wrapping, 320px width, keyboard/screen-reader focus and both themes. Not run on device; browser and dark mode not tested.

Change 6 checks: pure 149 pass / same existing failure; briefs 12 pass; tsc 50 errors (delta 0), zero touched-file errors.

## Files and final source locations

| Change | File | True line | What |
| --- | --- | ---: | --- |
| 1 | src/components/reference/StepTabs.tsx | 8 | Accessible segmented control |
| 1 | src/components/reference/StepTabs.tsx | 29 | Three reference tabs |
| 1, 3 | src/components/reference/Collapsible.tsx | 7 | Closed-by-default section; optional unframed Details |
| 1, 3 | src/components/reference/ReferenceCard.tsx | 7 | Reused StandardCard; selected border |
| 1 | src/components/reference/StatusChip.tsx | 7 | Text and semantic tone; reused StatusBadge |
| 1 | src/components/reference/Swatch.tsx | 6 | Named, bordered color square |
| 1 | src/components/buttons/Button.tsx | 28 | Opt-in sentence case; role/label/state below |
| 2 | src/utils/warningMessages.ts | 32 | Ordered warning groups; existing exports preserved |
| 2 | src/utils/__tests__/run-pure-logic-tests.mjs | 377 | Group/order/dedupe/wording/empty regression tests |
| 2, 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 119 | Only warning box, inside Check pieces |
| 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 99 | Three tabs |
| 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 112 | Numbered selectable reference boxes |
| 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 122 | Compact piece cards |
| 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 158 | Bottom bar outside ScrollView |
| 3 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 169 | Shared React Native editor modal |
| 4 | src/components/OwnedOutfitPanel.tsx | 136 | Model-first layout |
| 4 | src/components/OwnedOutfitPanel.tsx | 156 | One expandable row per supported piece |
| 4 | src/components/OwnedOutfitPanel.tsx | 215 | Closed More tools |
| 4 | src/components/OwnedOutfitPanel.tsx | 253 | One unsupported-items summary |
| 4 | src/components/CostumeViewer.tsx | 63 | Presentation header prop; camera controls at 162 |
| 4 | src/components/OutfitControls.tsx | 27 | Optional filtering and visibility props; existing defaults retained |
| 5 | src/screens/cosplayer/ReferenceReviewScreen.tsx | 150 | Optional intro and collapsed original learning panel |
| 6 | src/components/projects/PlanningBriefsCard.tsx | 74 | Compact open row, chevron and sibling Delete |

FrameworkLearningPanel.tsx, colorNames.ts, theme, components/index.ts, hooks, services, storage repositories, AI files and data contracts were read but not edited. No new dependencies or theme tokens.

## Hand-test and screenshots to send

Run the per-change steps above first on web, then phone. Repeat in dark mode via Profile > Appearance Hub. On web, narrow the window to 320px, then check 480px; include long piece/brief names and an empty wardrobe. Confirm keyboard scrolling and bottom-bar reachability. Check screen-reader tab selection, expanded state, hidden sections and control labels.

Send four views from web and phone: (1) Check pieces with boxes enabled and a selected card, (2) See on model with piece rows, (3) Help improve with the optional intro and tools expanded so privacy text can be reviewed, (4) Projects showing a long saved brief name and Delete confirmation. Include a dark-mode and 320px web capture among those views.

## Completion

Changes 1, 2, 3, 4, 5 and 6: FINISHED for code, passing new regression tests, and written web/phone hand-test steps. The full repository suite remains NOT green: pure tests retain the pre-existing category-count assertion (expected 8, actual 7). Project tsc retains 50 baseline errors, delta 0, with zero errors in touched files. Planning briefs: 12 pass / 0 fail. Pure: 149 pass / 1 baseline fail (13 new passing warning-group assertions).

Not tested: browser rendering/interaction, phone/device behavior, dark mode, 320px visual appearance, screen-reader operation, Expo/Metro bundle/runtime, real storage/network services or learning consent/export/delete behavior. Not run on device. UI parity and appearance remain UNKNOWN until those checks/screenshots are supplied. No push.
