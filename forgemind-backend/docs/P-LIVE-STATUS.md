Thursday, 5 November 2026, 10:05:30 Asia/Manila

## Owner-supplied live Gemini results - 5 November 2026, Asia/Manila

REVIEWED: Evidence source: **owner-supplied terminal output, not re-run by Codex**.
The owner supplied the following result summary. No accuracy claim is made.
HTTP 200 and resolver tiers do not establish image or outfit accuracy. Latency,
raw JSON validity and exact served model identity are not independently verified.

| Run | Input folder / file | Body | Owner-reported result |
| --- | --- | --- | --- |
| 1 | live_demo_images/amber_01.jpg | Female | HTTP 200 after the failures recorded below |
| 2 | live_demo_images_illustrations/IMG_6801.JPG | Male | HTTP 200; owner reports SHA-256 starts 90b987928dcf and matches the recorded full hash 90b987928dcf192cdd4732f03d5964dabcca89769c95131054d5bcfcd0e9d178; not rehashed by Codex |

REVIEWED: Owner-reported slot results:

| Slot | Run 1: amber_01.jpg | Run 2: IMG_6801.JPG |
| --- | --- | --- |
| wig | null | null |
| top | null | Top_LongSleeve_Male.glb, tier C |
| outer | null | null |
| dress | null | null |
| bottom | Bottom_Shorts_Female.glb, tier A | Bottom_Pants_Male.glb, tier A |
| legwear | null | null |
| footwear | Footwear_Boots_Female.glb, tier C | Footwear_Boots_Male.glb, tier C |
| gloves | null | null |
| accessory | null | null |

REVIEWED: The owner states the Run 2 character wears sneakers; the returned boots
are an approximation. The request refers to Run 1 null-slot notes, but their exact
text was not supplied in the request or found in the reviewed local check output;
those notes remain UNVERIFIED and are not reconstructed here.

REVIEWED: Owner reports amber_01.jpg, aki_01.jpg and ahri_01.jpg in
live_demo_images are NOT the three files recorded as authorized. amber_01.jpg was
sent anyway. Owner states: "I am telling my adviser." aki_01.jpg was refused by
the 256 px dimension check before any upload (174x290); ahri_01.jpg was not sent.
This records the reported deviation; it does not grant further image authorization.

REVIEWED: Before Amber succeeded, the owner reports one HTTP 503 service_busy
(cause not identifiable from logs) and two HTTP 502 vlm_invalid_response failures.
The second 502 was diagnosed as an invalid optional box field and fixed by the
box-drop change, according to the owner; Codex did not re-run that diagnosis or fix.
The backend was restarted three times and its process call counter reset each time.
A process counter therefore does not establish the cumulative hosted call total;
that total remains UNVERIFIED. No limit is changed by this record.

REVIEWED: Confidence 0.8 is a fixed band value, not a measured probability.
Owner-supplied free-tier terms note: inputs may be used for product improvement
and human review. Submission rights and the dataset license remain UNVERIFIED.
Terms were not fetched or re-reviewed in this documentation-only task.

REVIEWED: These owner reports update the historical no-request / preflight-blocked
snapshots below without independently verifying live acceptance or satisfying any
pending PASS step gate. Earlier execution claims are historical, not commands
re-run for this record. No code, AGENTS.md or limits changed; no hosted requests,
network approvals, fetches, commits or backend startup performed for this task.

## Part 2 offline implementation, 5 November 2026

EXECUTED-AND-VERIFIED: Clock command returned 2026-11-05 02:05:30 UTC at the
start of this task. AGENTS.md model requirement updated only as authorized; all
other pre-existing rules preserved. Configuration already selected gemini-3.5-flash
with gemini-3.6-flash selectable through activeCandidate, both unconfirmed.
REVIEWED: Owner reports gemini-2.5-flash returned HTTP 404 NOT_FOUND on this key;
the owner report was not independently verified with a hosted request.

REVIEWED: Framework PDF skipped under the owner's task-specific exception because
python.exe failed to launch in the preceding attempt. No Python repair, install,
PATH or system setting changes. AGENTS.md, package scripts, current adapter,
route/projection/health code, validator, prompt and test implementations reviewed.

EXECUTED-AND-VERIFIED: Offline commands used
`node node_modules/tsx/dist/cli.mjs tests/<file>` for each suite below.
The initial sandbox launcher failed with uv_os_get_passwd ENOMEM before tests ran;
the approved local execution outside the sandbox passed. No dependencies installed.

| Suite file | Passed | Failed |
| --- | ---: | ---: |
| test_gemini_adapter.mts | 12 | 0 |
| test_photo_route.mts | 36 | 0 |
| test_health.mts | 36 | 0 |
| test_vlm.mts | 89 | 0 |
| test_outfit_resolver.mts | 55 | 0 |
| test_outfit_extractor.mts | 9 | 0 |
| test_image_processing.mts | 18 | 0 |
| test_photo_resolver.mts | 25 | 0 |
| moderation.test.ts | 7 | 0 |
| moderation-data.test.ts | 8 | 0 |
| marketplace-rules.test.ts | 18 | 0 |
| Total | 313 | 0 |

EXECUTED-AND-VERIFIED: `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`
and `git diff --check` passed. Read-only Node scan compared the environment key's
literal value in memory against 2,775 repository files, including dependencies,
build output and hidden files; only .git metadata excluded. Matching file count 0,
unreadable files 0, skipped symlinks 0. Only counts printed; key never written.

REVIEWED: This task changed AGENTS.md, src/ai/geminiAdapter.ts,
src/ai/photoRouter.ts, src/health.ts, tests/test_gemini_adapter.mts,
tests/test_photo_route.mts, tests/test_health.mts, docs/GEMINI-ADAPTER-STATUS.md,
and docs/P-LIVE-STATUS.md. Existing geminiConfig.json already met the model task.
src/index.ts, validators, projection, meshes, fit flags and offsets untouched.

UNVERIFIED: Full service integration suite is not claimed: test:chat needs a
running backend/database; test:chat:e2e starts a backend and mutates database data.
Both were intentionally not run under the no-backend rule; counts unavailable.
test_background_hypothesis.mts is an unconfigured exploratory script, not counted.
UNVERIFIED: responseJsonSchema schema field name (not sent); live acceptance of
responseMimeType/request shape, both models, billing/terms, image quality, mobile
review/Confirm/viewer path. No hosted request, documentation fetch, network approval,
text preflight, backend startup, commit, push or merge performed for this task.

## Historical P-LIVE status (retained)

Wednesday, 4 November 2026, 19:52 Asia/Manila

REVIEWED: P-LIVE stopped at step 3, provider terms gate, before any upload.
Official terms: https://aistudio.google.com/docs/terms (checked 4 November 2026).
Exact restriction: "Do not submit sensitive, confidential, or personal information to the Unpaid Services."
Paid API treatment requires a Cloud project associated with active billing. Billing
status is unverified; user confirms these are photos of consenting people. No
images viewed. Consent does not override the unpaid-service restriction.
PROPOSED next prompt: Confirm this key belongs to a Cloud project with active
billing and paid-service processing, then resume P-LIVE at the terms gate.
No key/model-list request performed. Hosted inference requests: 0 of 10.

EXECUTED-AND-VERIFIED: Step 1 copied precisely amber_01.jpg (30289 bytes),
aki_01.jpg (11771), ahri_01.jpg (40224) to Progression_Files/live_demo_images.
PowerShell Copy-Item + Get-FileHash SHA256 verified each against its source;
Get-ChildItem listed only the three files. No overwrite, move or deletion.
SHA256 respectively:
37ddae133a53a3e38c0031a9959adc8ce6fcee3b26e667f9aee1359fac477e49
54ae770f3f633d304b7eb996c26fc8fe130272816fa11567f70e0353ede0401d
24e3e20580b941721a09aea72557d845930d7efb33c161e8a5c668aa65e0a1b5

EXECUTED-AND-VERIFIED: Read-only Node scan read 28 split/label-related text files
in AI and wear-extracted-worktree. SHA256 record matches were DEV/52 (amber),
DEV/31 (aki), DEV/14 (ahri), across dataset-audit/split.json,
finish-20261102/split-v2.json, candidate-failed-strata/split-v2.json and its
preexisting-backup copy. No held-out SHA256 record match found by this scan.
Restricted dataset: 1425 files hashed locally, zero duplicates; no content viewed
or filenames/identities recorded. REVIEWED: Full audit is not certified complete:
path-only label entries and canonical designation still require reconciliation.

REVIEWED official docs inspected, incomplete at STOP:
- https://aistudio.google.com/docs/image-understanding : inline image input supported.
- https://aistudio.google.com/docs/structured-output : JSON Schema supported;
  application validation remains required.
- https://aistudio.google.com/docs/deprecations : 2.5 Flash deprecated, access
  restricted to prior active users, automatic routing scheduled December 1, 2026.
  3.5 Flash endpoint already routes to 3.6 Flash. Exact model not verified by key.
- https://aistudio.google.com/docs/troubleshooting : bounded backoff for transient
  429/408/5xx, no retry for ordinary client failures.
- https://aistudio.google.com/docs/pricing : free/paid data-use distinction reviewed;
  exact model prices not yet recorded.
- Rate-limits page fetch failed: Timeout fetching. Limits review incomplete.

| Step | Result | Evidence |
| --- | --- | --- |
| A | PASS | COVERAGE.md created first with current-session evidence labels |
| 0 | BLOCKED (partial) | 204 pure checks pass, typecheck pass; chat wrapper ENOENT; launcher reproduced at c84b341; PROGRESS.md |
| 1 | PASS | Copy-Item, Get-FileHash, Get-ChildItem output |
| 2 | BLOCKED (partial) | 28-file scan and 1425 restricted hashes; path-only reconciliation pending |
| 3 | BLOCKED | Official unpaid personal-information restriction; paid billing status unknown |
| 4 | BLOCKED | Not run following STOP |
| 5 | BLOCKED | Not started following STOP |
| 6 | BLOCKED | No inference requests |
| 7 | BLOCKED | No mobile worktree or edits |
| 8 | BLOCKED | No browser smoke checks |
| 9 | BLOCKED (partial) | Reports updated; no commits at STOP; no runnable photo path |

| Image | Sent to Gemini | Seconds / valid JSON | Pieces / tiers / reference comparison |
| --- | --- | --- | --- |
| amber_01.jpg | No | N/A / N/A | Unverified; no model output or hand labels |
| aki_01.jpg | No | N/A / N/A | Unverified; no model output or hand labels |
| ahri_01.jpg | No | N/A / N/A | Unverified; no model output or hand labels |

EXECUTED-AND-VERIFIED: Backend before/after source changes: 204 pure checks
passed (89+55+9+18+7+8+18), 50 chat endpoint checks plus 6 separate E2E checks;
chat wrapper remains failing. No implementation changes made after testing.
REVIEWED: Historical baseline 204; mobile before/after counts NOT AUDITED.
No new dependencies. No source adapter/route/mobile edits. Pre-existing user paths
untouched. Detached temp checkout retained under the no-folder-deletion rule.
TEST-NOW cannot provide a working photo command until implementation resumes.

EXECUTED-AND-VERIFIED: Final local secret-prefix scan of working repository, including docs/evidence and logs, excluding .git and node_modules: match count 0. Only count reported. git diff --check passed.
