Wednesday, 4 November 2026, 19:52 Asia/Manila

# P-LIVE coverage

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

## Historical illustration demo record (retained)

## Illustration demo — 4 November 2026, Asia/Manila

REVIEWED: User decision, recorded verbatim:

Decision from user (4 Nov 2026): the user accepts responsibility for submitting these three character illustrations to the Gemini API for a school demo, knows submission rights are not verified under Google's API terms §5(b), and will raise it with their adviser.

REVIEWED: User instructed continuation from step 4, with mandatory stops after
steps 4, 5 and 6. Do not start the next step until the user replies `PASS step N`.
On FAIL, diagnose the supplied output before changing anything. This supersedes
the earlier stop below; submission rights and split status remain UNVERIFIED.

### Current state: step 4 accepted; step 5 preflight blocked

REVIEWED: User replied exactly `PASS step 4` on 4 November 2026. Step 4 user
acceptance is recorded; step 5 was authorized, step 6 remains gated.

EXECUTED-AND-VERIFIED: At 21:34 Asia/Manila, printed CWD and all three relevant
Git roots before edits/tests. Environment key presence check returned SET;
no value printed. Gemini model-list network request was unavailable in the
sandbox; reran with escalated network access as required. The server returned
HTTP 400. No retry of that client error, inference request, or image upload.
The response body was not retained, so the cause of HTTP 400 is UNVERIFIED;
this status alone does not prove that the key is invalid. Model availability
and the hosted pipeline remain UNVERIFIED. Stopped at this preflight blocker.

REVIEWED: Added `scripts/check-gemini-model.mjs` for a subsequent manual
preflight after key/API access is checked. It has no retries, sends no image,
and prints neither key nor provider error body. It has not been run against
the provider in this session; no repeat client-error request was made.
Exact commands and expected successful preflight output are in
`live-photo-outfit/TEST-NOW.md`; these are not the step 5 acceptance test.
No pipeline source changes or step 6 work performed. No commits.

EXECUTED-AND-VERIFIED: New preflight helper passes `node --check`. With the
environment key temporarily unset, it prints the documented MISSING_API_KEY
message and exits 1 before any request; original environment value restored
without display. This verifies preflight only, not the unimplemented pipeline.

### Historical step 4 local verification

EXECUTED-AND-VERIFIED: Created separate `live-photo-outfit` worktree on
`feature/live-photo-outfit` from mobile HEAD 453dbf6, using sparse exclusions for
prohibited paths. Printed CWD and Git roots before source edits/tests.
The starting app already defaulted extraction to 5055; a 5000 mismatch was not
reproduced. App and worktree launcher now read the same extraction.json port.
Regression exercised the actual app service with network/platform/storage test
doubles: default POST uses 5055, explicit URL preserved, shared config checked.
The real existing extraction service was started with Python bytecode writing
disabled and offline model settings. GET /api/health returned HTTP 200,
schema_version=1 on 5055. The effective app configuration gate passed; a test
override to port 5000 was rejected. Temporary service stopped after testing.

REVIEWED: Exact user PowerShell commands and expected output are recorded in
`live-photo-outfit/TEST-NOW.md`. User acceptance is UNVERIFIED until
`PASS step 4`. Steps 5 and 6 have not started. No Gemini requests or image
viewing; no commits. Earlier stop and coverage entries below are historical.

REVIEWED: User states that the three newly authorized inputs are character
illustrations and that the user has opened them. User reports a free-tier key.
These are demo inputs only; no accuracy claim is made. Any split label is
UNVERIFIED. The assistant has not viewed these images.

EXECUTED-AND-VERIFIED: Created
`Progression_Files/live_demo_images_illustrations` and copied exactly the three
requested files with overwrite disabled. Get-FileHash SHA256 checked each source
before copying, then checked source and destination against the expected hash:

| File | Source = destination = expected SHA256 |
| --- | --- |
| att.M2Y7A6-0T6mcmLZW9d8zUtV2aMM5S1dK7c2a5kcpZuw.jpg | 33663b03afb44fa99c98b656f5df3352d57668c3394b574aedcd9ae6472966ec |
| IMG_6801.JPG | 90b987928dcf192cdd4732f03d5964dabcca89769c95131054d5bcfcd0e9d178 |
| IMG_6449.JPG | 8df079ab2f112390ba5e38b511954aa55bb57b3baea2940e7c29ac942247bd0a |

REVIEWED: Official terms re-read in this invocation:
https://aistudio.google.com/docs/terms (effective March 23, 2026), Unpaid Services,
and https://developers.google.com/terms, section 5(b), Submission of Content.
The unpaid-service restriction on sensitive, confidential, or personal information
does not itself conflict with the user's description of non-personal illustrations.
Unpaid inputs and outputs may be used for product improvement and human review.
The incorporated API terms also require sufficient rights to grant Google's
submission license. The user's statement that they opened these illustrations
does not establish those rights. Full terms clearance is therefore UNVERIFIED.
Stopped at step 3 under the user's explicit instruction to stop if in doubt.
No hosted requests, port edits, mobile worktree creation, or implementation/tests
performed. Existing historical reports below refer to the earlier photo attempt.

| Demo image | Seconds | Valid JSON | Slots found | Tiers | Evidence |
| --- | --- | --- | --- | --- | --- |
| Akaza / att.M2Y7A6-0T6mcmLZW9d8zUtV2aMM5S1dK7c2a5kcpZuw.jpg | N/A | N/A | N/A | N/A | UNVERIFIED; no request |
| Aki / IMG_6801.JPG | N/A | N/A | N/A | N/A | UNVERIFIED; no request |
| Aemeath / IMG_6449.JPG | N/A | N/A | N/A | N/A | UNVERIFIED; no request |

UNVERIFIED: Steps 4–6 execution remains blocked by the terms gate; no accuracy
evaluation or hand labeling performed. Female top remains unverified; no Blender
change performed. No commits made.

EXECUTED-AND-VERIFIED: Current backend repository secret-prefix scan count: 0.
Scan excluded .git, node_modules, symlinks, binary files, and prohibited paths.

REVIEWED: Previous progress claims are historical; no test suite has been rerun in this invocation. No Python test-count claim is made.

| Area | Status | Evidence |
| --- | --- | --- |
| Backend branch and preserved changes | DONE-VERIFIED / EXECUTED-AND-VERIFIED | git branch --show-current; git status --short: feature/forgemind-learning-outfit; four existing user paths |
| Complete framework | DONE-VERIFIED / EXECUTED-AND-VERIFIED | Node read-only ASCII85/zlib decoding, all seven pages |
| Environment key presence | DONE-VERIFIED / EXECUTED-AND-VERIFIED | PowerShell IsNullOrWhiteSpace check: SET; value never printed |
| P0/P1 and offline P3 | DONE-UNVERIFIED / REVIEWED | docs/PROGRESS.md historical report; current tests pending |
| Photo route and hosted adapter | NOT STARTED / REVIEWED | Implementation pending |
| Mobile integration | NOT STARTED / REVIEWED | Implementation pending |
| Browser gate | NOT STARTED / REVIEWED | No browser checks run |
| Allowed-image copy and held-out audit | NOT STARTED / REVIEWED | No image viewed or uploaded |
| Official Gemini docs and model list | NOT STARTED / REVIEWED | No provider requests |

EXECUTED-AND-VERIFIED: Current pure backend suites: 204 pass; typecheck pass.
Chat: 50 pass then spawn npx ENOENT; separate E2E 6 pass. Three copies verified.
REVIEWED: Step 2 partial; no complete exclusion clearance. Step 3 BLOCKED on
unverified paid billing status under official terms. Steps 4-8 NOT STARTED.
See P-LIVE-STATUS.md for step table, commands, image results and remaining work.

EXECUTED-AND-VERIFIED: Final local secret-prefix scan of working repository, including docs/evidence and logs, excluding .git and node_modules: match count 0. Only count reported. git diff --check passed.
