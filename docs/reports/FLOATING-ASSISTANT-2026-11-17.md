# Floating assistant — 17 November 2026

Implemented this slice in the existing mobile and backend working copies. Existing edits were kept. No commit, branch switch, push, or merge was made. Backend branch: `task/db-2`; mobile branch: `task/planning-generation`. The backend AGENTS.md names an older branch and older scope; the owner's current slice approval was followed without switching either dirty working copy.

## Read first — REVIEWED

- The named `Documents/ForgeMind_Plan_Update_v1_3.md` does not exist. Read section 28 in `Documents/WHOLE_PLAN/MD_FILES/updated/ForgeMind Plan Update v1.3.md` instead.
- That update refers to section 25.3 but does not contain it. Read section 25.3 in `Documents/WHOLE_PLAN/MD_FILES/08_Core2_Audit_and_Agent_Workflow_v1_2.md`.
- Read both repositories' AGENTS.md, the complete Learning Outfit Framework PDF, and the installed Expo 58 reference at https://docs.expo.dev/versions/v58.0.0/.
- First command: `git status --short` in the parent folder; it reported that the parent is not a Git repository. Then ran status separately in mobile and backend. Both already had many tracked and untracked changes.

## Behavior

- A round 56 px button sits at the lower right of Dashboard and Planning, inside the screen area above the tab bar. Only an owned project and a cosplayer account mount it. The button hides when the keyboard opens and while the sheet is open.
- The sheet uses backend rules over the owner's saved, confirmed project snapshot. It reports missing fields, saved budget/spending/remaining numbers, task progress and next questions. No saved snapshot means **Unknown**, with directions to save/confirm the brief and pieces and sync Project information.
- Tap choices and typed English/Taglish answers create drafts for task status and wig material. Supported Taglish choices include `tapos`, `ginagawa`, `hindi pa`, `sintetiko`, and `totoong buhok`. Other answers stay Unknown and show the available choices or the existing editor to use. Other project fields remain in their existing editors.
- Each draft has Apply and Undo. Undo before Apply discards the draft. Undo after Apply restores the previous field after checking that the field still matches. Task and component IDs are kept. Project history adds **from your answer**; Undo adds **Undo from your answer**. Confirmed budget values are outside the draft schema.
- AI is a separate, optional ranking action after rules. It receives only question IDs and kinds, and can return only existing IDs plus a checked explanation code. ForgeMind supplies the explanation wording. This prevents AI from adding prices, quantities or materials.
- Readiness comes from the existing `/health` endpoint. The existing provider router has an optional pinned-consent provider. For this assistant it cannot silently switch providers; a later request must check readiness and ask again. Each send tries one named provider, below the maximum of three. The panel also caps AI sends at three per mounted project-screen session, then keeps tap choices available. Existing router callers retain their previous behavior.
- Each AI send uses ConfirmationModal and names its provider. No cancels it. The exact AI-off line is **AI is off right now. Showing rule-based help.**
- Voice uses **device keyboard dictation**, not a new audio upload or recording service. Voice input focuses the editable text box and explains how to dictate. The transcript stays editable until Send. On Windows web it describes Win + H; on phones it describes the keyboard microphone. Actual English/Taglish recognition depends on the device keyboard and has NOT RUN here.
- Rule summaries and every reply have thumbs up/down and optional Wrong, Unclear, Missing info chips. Select a reason before tapping a thumb to include it. The setting is available in the panel and Profile, defaults OFF, and is scoped to the account on this device. OFF sends no feedback request. A full chat is never persisted; closing clears replies and answer text.
- Feedback stores only a structured result (including an optional reason), that answer's user text, provider or `rules`, and thumb, plus the row's ID and owner needed for deletion. No training or fine-tuning starts. Delete my feedback requires ConfirmationModal and deletes only the signed-in owner's feedback.

## Files changed

Paths below are relative to the workspace root. Only these files were added or edited for this slice; other Git changes were already present.

Backend:

- `forgemind-backend/src/planning/assistant.ts` — rules, answer checks, ranking guard, authenticated routes, feedback store.
- `forgemind-backend/src/ai/providerRouter.ts` — optional pinned consent; this file was already untracked before this slice.
- `forgemind-backend/src/index.ts` — mount `/assistant`.
- `forgemind-backend/src/health.ts` — add sanitized `aiAssistant` readiness on healthy and unavailable responses.
- `forgemind-backend/migrations/037_assistant_feedback.js` — prepared migration only.
- `forgemind-backend/tests/assistant.test.ts` — six fake-only/rule/route checks.
- `forgemind-backend/tests/test_health.mts` — preserve existing checks and include the new health field.
- `forgemind-backend/scripts/assistant-backup.cjs` — read-only database archive, no migration or restore.
- `forgemind-backend/scripts/assistant-fixture-server.ts` — separate in-memory fake service, port 3917, no database or hosted AI. It can accept disposable phone project snapshots in memory.

Mobile:

- `forgemind-mobile/src/components/FloatingAssistant.tsx`
- `forgemind-mobile/src/components/AssistantFeedbackSettings.tsx`
- `forgemind-mobile/src/services/AssistantService.ts`
- `forgemind-mobile/src/utils/assistantDrafts.ts`
- `forgemind-mobile/src/constants/consentText.ts` — add assistant copy to the existing shared consent texts.
- `forgemind-mobile/src/contexts/ProjectsContext.tsx` — serialized, checked Apply/Undo and source history.
- `forgemind-mobile/src/screens/cosplayer/ProjectDashboardScreen.tsx`
- `forgemind-mobile/src/screens/cosplayer/ProjectPlanningScreen.tsx`
- `forgemind-mobile/src/screens/shared/ProfileScreen.tsx`
- `forgemind-mobile/scripts/test-assistant.ts`
- `forgemind-mobile/scripts/assistant-browser.cjs`
- `forgemind-mobile/scripts/assistant-typecheck.cjs`

Evidence/report files: this report, `docs/reports/assistant-*` logs/JSON/screenshots, `docs/reports/floating-assistant-backup.json`, and `docs/reports/floating-assistant-backup/` source copies. Earlier browser-failure artifacts describe earlier attempts, not the final browser result.

## Database — backup RAN; migration NOT RUN

Exactly one new table is proposed: **assistant_feedback**. Columns: `feedback_id`, `owner_user_id`, `structured_result`, `answer_text`, `provider`, `thumbs`. It has an owner index and a user foreign key. Up creates only this table/index; down drops only this table. No existing table, ID or budget formula is changed by the migration.

`node scripts/assistant-backup.cjs` RAN in the backend. The read-only `pg_dump` archive is 487,037 bytes:

`C:\Users\Alord\AppData\Local\Temp\forgemind-assistant-backup-0W3o9A\before-assistant.dump`

SHA-256: `95182aedddfab0c49245093927a613ede4f509330ee0f78252f462c4e7fb03a8`.

`pg_restore --list` checked the archive listing. Restore: **NOT RUN**. No claim of a restore test is made. The dump stays outside the repository. Take another backup if data changes before an approved migration.

Migration 037: **NOT RUN — owner approval required by this task**. Real feedback save/delete cannot be accepted against PostgreSQL until the migration is approved and run. This session checked save/delete using an in-memory fake store. Do not run the general migration command blindly: other pre-existing migration files are also untracked. Review migration status and approve the exact pending set first.

This is a source implementation, not a production rollout. The normal backend was not restarted or rebuilt by this task. Browser acceptance used the new source router through the isolated fixture service. The normal backend must load the changed source before its new routes are available; its existing build error remains unresolved. The temporary fixture service was stopped after testing. The existing Expo server was kept.

## Tests

RAN means executed in this session. REVIEWED means inspected code only. NOT RUN means no execution evidence. Backend AGENTS.md equivalent for successful executed checks: EXECUTED-AND-VERIFIED.

| Check | Web / localhost:8081 | Phone / Expo Go |
| --- | --- | --- |
| Rule question builder, saved facts and Unknown | RAN, fake snapshot | phone: NOT RUN |
| Task Apply/Undo; preserve budget and IDs | RAN at 320, 360, 390 px | phone: NOT RUN |
| Wig material Apply/Undo; discard draft | RAN at 320, 360, 390 px | phone: NOT RUN |
| No AI send without Yes; No; fresh consent | RAN, fake provider only | phone: NOT RUN |
| Three-attempt panel cap | RAN, fake provider only | phone: NOT RUN |
| Feedback OFF sends/saves nothing | RAN at all three widths; backend fake store also checked | phone: NOT RUN |
| Opt-in feedback and delete | RAN, in-memory fake store; no PostgreSQL writes | phone: NOT RUN |
| AI-off rules still work | RAN at all three widths | phone: NOT RUN |
| Button above tabs; Send inside viewport | RAN at all three widths | phone: NOT RUN |
| Reduced viewport, 440 px high | RAN; Send visible. Browser simulation, not a real phone keyboard | phone: NOT RUN |
| Editable voice text/instructions | RAN; no audio recognition performed | phone: NOT RUN |
| Dashboard button and no Profile button | RAN | phone: NOT RUN |
| Signed-out screen has no assistant button | RAN after Log Out | phone: NOT RUN |
| Other-role screen exclusion | REVIEWED: cosplayer-only mounts and project ownership checks | phone: NOT RUN |
| Actual Android keyboard, dictation, safe areas | NOT RUN | phone: NOT RUN |
| Actual iPhone keyboard, dictation, safe areas | NOT RUN | phone: NOT RUN |

Commands/evidence:

- Backend `npx tsx --test tests/assistant.test.ts`: **RAN, 6 passed**. Covers saved-data questions, Unknown, schema checks, consent, AI-off, fake ranking, feedback OFF, session-owner delete and rejection of a provider change by the existing router. See `assistant-backend-tests.txt`.
- Backend `npm run test:health`: **RAN, 36 passed**. See `assistant-health-tests.txt`.
- Mobile `npx tsx --test scripts/test-assistant.ts`: **RAN, 1 passed**. Checks pure Apply/Undo, immutable input, stable IDs and stale/wrong-project rejection. See `assistant-mobile-tests.txt`.
- Mobile `node scripts/assistant-browser.cjs`: **RAN** with browser traffic restricted to localhost:8081 and the separate fake service. All other app requests were blocked. See `assistant-browser.json` for the final result, and `assistant-320.png`, `assistant-360.png`, `assistant-390.png`.
- Mobile source-only typecheck: **RAN**, zero errors in this slice's files; 13 errors in other source files. See `assistant-src-typecheck.json`. The first full mobile check found two new TextInput ref errors; they were fixed. Full-project checking still includes unrelated Jest/backup/source errors; see `assistant-mobile-typecheck.txt` (captured before the ref fix).
- Backend `npm run typecheck`: **RAN, FAIL**, unchanged `src/ai/answerShapes.ts:57` cannot find `CostumeAnalysis`. No errors were reported for assistant files. See `assistant-backend-typecheck.txt`.
- Early checks found the AI-off response order error, which was fixed. Early browser harness attempts also failed on a reused fake counter, an incorrect wait count, and full-page localhost navigation. Counter/wait checks were corrected; final Dashboard/Profile checks use client navigation. These are recorded separately from the final test result.
- Attempted to start another Expo server after a navigation error; it refused because port 8081 was already in use. The existing server was kept.
- `git diff --check` in both repositories: **RAN, passed** (line-ending notices only).
- The 320 px screenshot was also visually REVIEWED: the editable transcript and Send button are visible at the bottom of the sheet.
- Live AI, database migration/restore, real PostgreSQL feedback save/delete, Android device and iPhone acceptance: **NOT RUN**.

## Phone steps — phone: NOT RUN

No physical Expo Go device was operated in this session. Repeat every row above on Android and separately on iPhone; browser sizes do not prove either device works.

1. Use a disposable test account/project with a saved brief, one confirmed wig with blank material, and a pending task. Sign in before switching to the fake backend. Do not use a real working project for Apply/Undo acceptance.
2. In the backend folder run `npx tsx scripts/assistant-fixture-server.ts`. It uses memory only, listens on port 3917 and never loads .env or calls a provider.
3. On the same Wi-Fi, start a separate Expo session from the mobile folder with a shell-only override: `$env:EXPO_PUBLIC_API_URL='http://YOUR_PC_LAN_IP:3917'`, then `npx expo start --lan --port 8082`. Do not edit saved .env files. Open that QR code in Expo Go. Allow LAN access/firewall access if needed.
4. Open the disposable project's Planning screen and let its existing confirmed-context synchronization reach the fake service. Tap the assistant, then Refresh. The fake service retains those generated project/component/task IDs in memory only. If questions are Unknown, finish confirming the brief/pieces and add a task, then reload Project information and Refresh again.
5. Check the button on Dashboard and Planning, and its absence on Profile, login and organizer screens. Check small screens/display settings corresponding to 320, 360 and 390 logical px, portrait and landscape. Open the keyboard: the floating button must disappear and Send must remain reachable above it.
6. Tap a choice. Confirm nothing saves before Apply. Apply, close/reopen the project, inspect **from your answer** history, then Undo. Repeat for a task and a wig. Check budget values stayed the same. Discard another draft with Undo before Apply.
7. Type English and Taglish (`tapos`, `ginagawa`, `hindi pa`). Tap Voice input, use the keyboard mic, review/edit the transcript and verify no Send happens until you tap Send. Record actual recognition results separately. A keyboard without dictation can still type/tap; voice acceptance then remains NOT RUN.
8. Tap AI ranking, choose No, and check `/fixture-counts` shows no new providerCalls. Repeat with Yes; confirm one fake call, Groq shown, another send asks again, and three sends disable the AI action. Stop/restart the fake service as needed to reset counts; no real provider is contacted.
9. Leave feedback OFF and tap a thumb; `/fixture-counts` must not show a new feedback SQL call. Enable the setting, choose a reason, tap a thumb, and check a row appears. Delete my feedback, confirm, and check rows become zero. Repeat with feedback OFF after turning it back off.
10. For AI-off on phone, set the fake service's health `ready` field to false and restart only that fake service, or use a local fake health response. Keep `/assistant` rules available. Confirm the exact AI-off line and repeat choices, Apply/Undo and feedback checks. Do not enable or contact a live provider.
11. Close the fake Expo shell or remove only its shell override after testing. Return to the normal Expo session. Record Android and iPhone results separately; neither has been accepted here.

## Undo this implementation

- Pre-edit copies of touched existing files (except consentText) are in `docs/reports/floating-assistant-backup/`, with `/` replaced by `__` in filenames. Compare them before restoring: restoring a whole file would erase any edits made after this session.
- Remove only this slice's imports/mounts from Dashboard, Planning and Profile; remove `applyAssistantAnswer` and its import/interface/export from ProjectsContext; remove only the `assistant` entry added to shared consentText.
- Remove only the `/assistant` import/mount from backend index, `aiAssistant` additions from health, and optional `consentProvider` narrowing from providerRouter. Restore the health test's matching expectation.
- Remove this slice's new assistant files and test/helper files if no longer wanted. Do not use `git reset --hard`, `git clean`, or a whole-repository restore: the repositories contain existing user work, including previously untracked router code.
- Since migration 037 was NOT RUN, no database rollback is needed. If it is later approved and run, rolling it down deletes feedback only; obtain approval and back it up before deleting saved feedback. Never restore the full database over current project data just to remove this feature.

## Not changed

No live AI call. No key value printed or logged. No cosplayer dataset image opened or sent. No billing-policy relaxation. No old table/schema, production saved project data, IDs, budget calculations, provider credentials, .env files, 3D code, marketplace code, or event code changed. No dependency installed. No automatic training/fine-tuning. No full-conversation database or analytics log added. No migration executed.

Stop here. Migration 037 awaits the owner's explicit approval.
