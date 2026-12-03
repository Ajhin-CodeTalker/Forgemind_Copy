# FLOW-1 hand test

Visual results UNVERIFIED. No screen was viewed by this agent. Use your own account and content; do not run mutating verification scripts against an unguarded database.

## Web (localhost:8081)

1. Sign in, select the cosplayer role, open Home. Select My Projects. With no saved briefs, expect one empty message and New project brief. Existing briefs should show their saved names and state.
2. Create a brief using a permitted reference image, valid name, skill, budget and future date. Save. Expect My Projects, with the new brief first, bordered in the theme primary color and marked Brief saved; its What's next list shows saved/confirmed state. Confirm attire components is the primary continuation.
3. Press Back in the app header and browser Back. Expect Home, with no return to the brief confirmation screen. React Navigation state is reset to ProjectsList -> MyProjects; browser history behavior still requires this manual check. Repeat on an edited brief.
4. Press Confirm attire components. Expect Reference components for exactly that brief. Save a partial review, return: components stay incomplete. Confirm components, return: confirmation is complete. Edit the brief's reference and save: previous-image confirmation must no longer count.
5. Model-view history is explicitly not recorded; do not expect a fabricated completion tick. Budget planning says it is unavailable in this version and has no button. No budget/planning screen was added.
6. Block device storage or simulate a failed AsyncStorage save with the browser debugger. Save must remain on the brief screen with one inline reason. Restore storage and retry. Corrupt a disposable brief/review entry only after backing it up: My Projects must show one load-error message and Retry, without silently replacing stored data. Restore the entry afterward.
7. Set browser network to Offline. Saved brief lists should still load from this device. Reference analysis requires its service and must report failure in-app. Restore network.
8. Open Marketplace. Refresh its feed. Six known offer-linked Test Varchar Fix Item listings remain in the local DB because their offers cannot be proven disposable; record whether the feed shows them. Do not report a clean feed while any remains. See backend docs/TEST-DATA-CLEANUP.md for IDs and reasons. Other counts/prices must match backend responses.
9. Open My Items after a fresh sign-in/reload (avoid a stale offline cache). Expect real remaining items or the existing empty state, backend-derived filter counts, and no Null Other fallback. Backfilled records use the saved listing title in notes. The eight removed test-account items should be absent. Blank name/description must fail in-app; photo entry must permit an explicit item name. Blank category must be rejected by the backend.
10. At 320px viewport width repeat steps 2-5 and inspect text wrapping, card borders, button accessibility, scrolling and tab bar. Save evidence; do not infer layout quality from typecheck.

## Phone

1. Run the existing Expo phone setup and point its API/extraction config at the local development services using the usual LAN addresses. Sign into the same account. Briefs/reviews are device-local, so web briefs will not sync automatically.
2. Repeat brief creation, save, highlight, continuation, partial/confirmed state, changed reference and storage-failure steps. Test Android hardware Back or iOS header/swipe Back: My Projects -> Home, never the confirm screen.
3. Turn off network. Previously saved brief state should remain readable. Re-enable network before verifying Marketplace/My Items against server data.
4. Refresh Marketplace and My Items. Check the retained-offer exception described above and the actual backend item counts. Test logging a photo item with blank then valid explicit name.

## Required screenshots

- My Projects immediately after saving a brief, showing the highlighted name and What's next list.
- Marketplace after refresh (include any retained test-row exception).
- My Items after refresh, showing real rows or its empty state.
- My Projects at 320px web width.

Record platform, viewport/device, account ID only, date/time, exact result and screenshots. Visual checks and live web/phone navigation remain UNVERIFIED until performed.
