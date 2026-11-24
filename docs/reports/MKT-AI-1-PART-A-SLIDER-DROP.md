# MKT-AI-1 Part A — interim report

Status: PAUSED — remaining: post-change TypeScript count, Expo Web checks, changelog entry. Part A acceptance is not established.

## Objective
Remove the cancelled size control while retaining the two exported base bodies and supporting old cached accounts.

## Changes made in this session
- Mobile `scripts/verify-glb-models.mjs`: inspect current V9/V3 skin joints directly rather than using the old scale table; removed slider-only checks.
- Mobile `assets/models/body_size_bone_scale.json`: deleted with owner approval after running the updated verifier.
- Mobile `src/services/AuthService.ts` and `scripts/old_account_load_check.ts`: discard the obsolete account property on load/save and test the actual service methods with isolated storage.
- Mobile `src/constants/policies.ts`, `src/components/BodyModel.tsx`, `Preview3D.tsx`, `ThreeDPreview.tsx`, `sliders/Slider.tsx`, `src/screens/Preview3DTestScreen.tsx`, `src/screens/onboarding/index.ts`, `AccountCreationScreen.tsx`, `src/screens/auth/RegisterScreen.tsx`, `src/contexts/UserContext.tsx`, and `src/navigation/OnboardingNavigator.tsx`: remove obsolete descriptions or UI copy.
- Backend `src/auth/validation.ts`: remove stale comment.
- AI `models/body_size_bone_scale.json` (1,852 bytes): moved to `_archive/body-slider/body_size_bone_scale.json` with owner approval. Active `src` and `scripts` searches found no reference; broader historical/data inventory remains incomplete.

Pre-existing git status was captured in the conversation before these edits. The already-dirty mobile changelog was not edited, per the owner's instruction to preserve pre-existing files. No migration was written or run.

## Evidence and tests
- EXECUTED-VERIFIED: Guard checked 127.0.0.1, development, database name ending `_dev`. Read-only catalog check found neither `users.body_size_slider` nor `characters.body_size`.
- EXECUTED-VERIFIED: Requested drop-column migration `021_drop_users_body_size_slider.sql` is absent. The distinct `021_m1_trade_system.js` exists and is recorded in `pgmigrations`; leave it intact. REVIEWED: node-pg-migrate defaults to order checking and rejects a missing earlier migration when later migrations were recorded.
- EXECUTED-VERIFIED: `node scripts/verify-glb-models.mjs`: 12 passed, 0 failed both before and after removal, for current V9 male/V3 female GLBs. This is structural evidence only, not visual or device acceptance.
- EXECUTED-VERIFIED: `npx tsx scripts/old_account_load_check.ts` passed against real AuthService methods and isolated in-memory storage. Device/actual browser storage remains UNVERIFIED.
- EXECUTED-VERIFIED: baseline `npx tsc --noEmit --pretty false`: 570 diagnostics total, 20 in src. After count pending.
- EXECUTED-VERIFIED: `npm run test:cores`: 84 passed / 8 failed before and after; `npm run test:pure`: 183 passed / 1 failed before and after. Backend `npm run typecheck` passed and `npm run test:rules` 18/18 passed before and after.
- EXECUTED-VERIFIED: `scripts/verify_marketplace.ps1` failed at both account registrations and cleanup/seed assertions. A read-only query found 12 listings, not the script's expected 6, and zero `@forge.test` accounts. Compiled auth validator accepts the test payload; the server runs `dist/index.js`. Exact registration failure remains UNVERIFIED.
- REVIEWED: profile QR payload includes base selection, but no size value. The single active source hit for the obsolete property is the intentional backwards-compatibility removal; the test fixture must also mention it. A literal zero-hit search therefore conflicts with the requested compatibility check.
- UNVERIFIED: Expo Web onboarding, profile, shareable card and 3D preview; Android and iOS devices. Full inventory of active/config/data/docs and post-change TypeScript comparison remain outstanding.

## Blender backup decision
REVIEWED: existing export evidence references `.blend` sources, including female `Copy_Working_Body_Parts/3D_Model_Female_V2_Garments.blend` and male `Working_Models_Updated/3D_Model_Male_V2_Garment.blend`. Runtime packages contain exported V9/V3 GLBs. Exact lineage and whether any `.blend1` backup is required by the current body export process are UNVERIFIED; no `.blend1` file was moved. Top-level candidates in `chracters_datasets`: male `3D_Model_Male.blend1` 6,271,972 bytes; `3D_Model_Male_V2.blend1` 5,137,035; `3D_Model_Male_V2_Garment.blend1` 5,146,918; female `3D_Model_Female.blend1` 5,881,447; `3D_Model_Female_V2_Garments.blend1` 5,351,460; `3D_Model_Female_V2_Verify_Tested_Working.blend1` 2,774,908. Nested backups were not fully inventoried.

## Thesis alignment
REVIEWED: `ForgeMind.docx` document paragraphs 7, 13, 28, 32, 35, 38, and 39 describe the size slider or deformation across it. Suggested replacement: "The preview uses fixed male and female base bodies. Body-size scaling was cancelled because its runtime bone-scaling cost outweighed its benefit." Check that the cost rationale is supported by the project's measured evidence before presenting it as a research finding. This change supports truthful documentation of the 3D visualization scope; it produces no new AI accuracy or user evaluation data. Other thesis/source documents remain to be audited.

## Plain-language summary and next actions
The app's cached-account handling now drops the old setting, and the model check no longer needs its scale table. The model check passed. Finish the outstanding baseline comparison, registration diagnosis, inventory and browser checks before declaring Part A complete. Owner decision on `.blend1` files is pending; retain them unless and until their provenance is established and the owner approves a move. No Stage 1 work is authorized until Part A review.

