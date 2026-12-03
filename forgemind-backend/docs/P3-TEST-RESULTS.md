# P3 executed checks — 2026-11-04

EXECUTED-AND-VERIFIED: All commands below were run in this P3 session. Output was
shown in the chat. No dependencies installed. tsx runs used approved escalation
because its Windows user-info lookup previously failed inside the sandbox.

| Command | Observed result |
| --- | --- |
| npm.cmd run typecheck | Pass after correcting new mapper initialization |
| npm.cmd run test:vlm | Final run: Passed: 89; Failed: 0; ALL TESTS PASSED |
| npm.cmd run test:resolver | Passed: 55; Failed: 0; ALL TESTS PASSED |
| npm.cmd run test:extractor | Passed: 9; Failed: 0; ALL TESTS PASSED |
| npm.cmd run test:image | Passed: 18; Failed: 0; ALL TESTS PASSED |
| npm.cmd run test:moderation | tests 7; pass 7; fail 0 |
| npm.cmd run test:moderation-data | tests 8; pass 8; fail 0 |
| npm.cmd run test:rules | tests 18; pass 18; fail 0 |
| npm.cmd run test:chat | Endpoint checks Passed: 50; Failed: 0; Cleanup: 0 leftover records. Overall exit 1: nested launcher spawn npx ENOENT |
| npm.cmd run test:chat:e2e | Passed: 6; Failed: 0; All test data cleaned up; exit 0 |

REVIEWED: The existing test:chat wrapper launches its child with spawn('npx', ...),
which fails on this Windows setup. Running its child through the existing
test:chat:e2e npm script succeeds. No unrelated test-script edits were made. The
all-suites-pass condition is therefore NOT satisfied; do not report overall green.
The integration suites used local existing backend/database services, not a VLM.

EXECUTED-AND-VERIFIED: Required initial baseline (typecheck/resolver/extractor/image)
all passed before P3 edits. First P3 run passed 83 tests; typecheck found TS2352 in
new Object.fromEntries initialization. Replaced it with explicit five-slot values;
typecheck then passed. Expanded final suite passed 89 cases, including synthetic
JPEG, pixel limits, box infinity, unknown vocabulary, field omissions, retries,
timeout abort, consent, immutable mapping and all resolver tiers.

REVIEWED: No provider has been selected, no official provider terms checked, no
hosted adapter implemented, no real model called, no protected images read/sent.
Offline test validity does not establish model/attribute accuracy or fit quality.
