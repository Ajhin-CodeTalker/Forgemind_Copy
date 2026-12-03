# PLAN-1 progress

- [x] Step 0 audit: mobile clean at task/ui-work-2; backend clean at feature/forgemind-learning-outfit. Separate repositories: task/plan-1-engine created in each from its own base; backend cannot inherit the mobile commit history. No push.
- Engine location: backend src/planning/engine, server source of truth.
- Existing mobile: ProjectsScreen, PlanningBriefScreen, PlanningBriefService, types/projects, types/planningBrief, utils/componentBudget (static PHP estimates, not measured prices). Backend has qualitative src/data/materials.json and src/ai/materials.ts, no priced planning engine.
- Datasets audit: no price/material/cost-named dataset files found under forgemind-ai/datasets; image/character/segmentation data present. Raw datasets untouched. Qualitative backend materials do not supply dated unit price ranges. Test fixtures only.
- Tests: backend ts-node node:test and tsx assertion scripts; mobile test:pure custom runner.
- Baseline backend typecheck: EXECUTED-AND-VERIFIED, 0 errors.
- Framework PDF: REVIEWED in full (all seven pages) using Python standard-library ASCII85/zlib decoding of ReportLab text streams, after installed PDF readers proved unavailable. No install or copy.
- [x] Step 1 config/types: validated JSON, Money, ranges, plans, ledger shape. Post-change source typecheck 0 errors.
- [x] Step 2 estimates: unknown exclusions, owned zero, shipping separate, tools deduplicated; invented test fixtures only.
- [x] Step 3 caps: config weights, material midpoint adjustment, locks and owned handling; BigInt largest remainder.
- [x] Step 4 spend/rebalance: immutable updates, four options, protected caps, explicit impossibility. Protected overruns funded through project reserve.
- [x] Step 5 AI context/guard: allowlist projections and numeric-token guard; no photos or owned identifiers.
- [x] Step 6 verification: EXECUTED-AND-VERIFIED, npm.cmd run test:planning: 43 passed/0 failed; npm.cmd run typecheck: 0 errors vs baseline 0. Repeated protected-overrun funding regression included. Resource codes and deadline validation prevent free-text leakage through resources.
- Existing suite counts (EXECUTED-AND-VERIFIED): moderation 7, moderation-data 8, rules 18, image 18, extractor 9, resolver 55, vlm 125, gemini-adapter 12, photo-route 55, photo-resolver 26, health 36, learning 18. Total 387 passed, 0 failed. No pre-existing failures observed. tsx initially failed in sandbox with uv_os_get_passwd ENOMEM; successful approved external execution resolved the runner failure.
- UNVERIFIED/unrun: test:chat, test:chat:e2e and tests/test_learning_postgres.mts because they exercise/mutate real databases outside the pure-engine scope. No production AI calls, migrations, service startup or raw dataset changes.
- [x] Step 7 documentation: module map/config/rounding/limits in PLAN-1-ENGINE.md; CHANGELOG entry. Final test rerun 43 passed, typecheck 0 errors, git diff --check clean. Only engine/config/tests/docs and test runner entry changed. Mobile remains clean, no file edits.
- Git delivery: backend commit on task/plan-1-engine; mobile branch points to its unchanged task/ui-work-2 base. Separate repo histories documented above. No push.
