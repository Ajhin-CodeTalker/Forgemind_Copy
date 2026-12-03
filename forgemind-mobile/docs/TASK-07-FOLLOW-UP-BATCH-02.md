# Task 07 — follow-up Batch 02

2026-11-11, Asia/Manila. **Nonvisual integration repairs implemented and tested offline. Full four-core, live-AI, Figma and device acceptance remain incomplete.**

The owner's follow-up instruction explicitly permits nonvisual work while Figma is inaccessible. The existing interface is retained. No new visual design, provider, package, configuration or schema is introduced. No external reference upload or reviewer sharing occurred.

## 1. Existing functionality reused

Reused the Task 06/07 review repository, component IDs and corrections, derived Shared Project Context, deterministic backend money engine and feasibility calculation, Gemini costume contract, existing provider task proposals and approval flow, account-scoped inventory and web navigation. The dedicated costume prompt, provider/model and image-processing pipeline were not replaced. The prior report's PDF/model/runtime limitations still apply.

## 2. Problems identified

- Word overlap discovers possible inventory candidates but cannot establish material identity, thickness, quantity or suitability.
- Trade-reserved items needed exclusion even when otherwise marked free. Resource observations must become stale after requirement or inventory-version changes.
- Task signatures previously omitted relevant material-resource decisions and inventory version/reservation changes.
- Historical budget assessments could be presented as current after materials/components changed. Existing prices have no binding to the new material requirement.
- Resource corrections needed bounded validation and append-only persistence in the existing review, rather than a second resource database.

## 3. Files changed in this batch

All application paths below are under `forgemind-mobile`. Earlier dirty work is preserved and is not attributed to this batch.

| File | Change |
|---|---|
| `src/types/referenceExtraction.ts` | Optional structured material/thickness/quantity requirements and resource-review observations. |
| `src/utils/resourceEvidence.ts` (new) | Bounded observation validation, owner/availability checks and requirement signatures. |
| `src/utils/componentResources.ts` | Word-based discovery plus explicit measured/user-reviewed evidence, alternative/unsuitable/stale states and reservation exclusion. |
| `src/utils/referenceReviews.ts` | Validate optional requirements/history, copy nested requirements, preserve resource-history prefixes on save. |
| `src/utils/dynamicPlanning.ts` | Include relevant evidence/version/reservations in component signatures; minimized user-observation summary in existing provider description; exclude trade-reserved inventory. |
| `src/utils/projectChangeProposals.ts` | Resource decisions participate in stale-proposal detection. |
| `src/utils/currentBudgetAssessment.ts` (new) | Read-only current-requirement uncertainty overlay; no ledger mutation. |
| `src/components/BudgetGuidancePanel.tsx` | Existing assessment action uses the overlay; obsolete review results are hidden, including delayed responses. Existing layout and controls retained. |
| `scripts/test-task07-batch02.mjs` (new) | Five focused cases, including the six-piece cross-core fixture. |
| `scripts/test-foundation-ui.mjs` | Load the actual new assessment utility in the existing recording harness. |
| `scripts/task07-browser.cjs` | Optional evidence directory; four workspace panels at six widths and document Back/Forward checks. |
| This report and `docs/evidence/task07-batch02/` | Separate Batch 02 evidence. |

No backend application file was changed in this batch.

## 4. Core 1 — budget

The existing financial engine remains authoritative. Synthetic catalog observations exercise its existing quantity/unit/centavos calculation; no production price or catalog row was invented. Unknown observations produce an incomplete estimate.

The mobile assessment now marks changed materials/quantities, new unallocated pieces, removed pieces or unconfirmed current-reference components as unresolved. Its known lower bound becomes retained actual spending and its upper bound stays unknown. Existing recorded prices, expenses, allocations and ledger history remain intact. No expense or rebalance is approved automatically.

**Conservative limitation:** historical corrections do not establish which later confirmed price belongs to which requirement. This overlay cannot automatically clear a material-change warning merely because a financial value was edited. Requirement-bound, reviewed price provenance and verified catalog observations remain unfinished. The raw backend assessment still describes its financial snapshot; this mobile overlay is not a new server financial calculation.

## 5. Core 2 — resources

Added structured material identity, optional thickness in millimetres, quantity and unit, plus explicit suitable/alternative/unsuitable/unknown user decisions. Item ownership, availability, trade reservation, inventory version and requirement signature are checked. Unknown quantities and thickness are not extracted from names. Alternatives are not silently treated as the selected material. An observation is a user statement, not independent laboratory verification.

The existing account/brief review stores these optional observations with bounded append-only history and optimistic snapshot checks. Legacy reviews need no migration. An inventory edit or material/requirement change invalidates previous evidence. Missing sufficient measurements remain unknown. No inventory ownership or quantity is fabricated.

**Not finished:** these are functional nonvisual contracts/helpers. There is no new user-facing measurement/resource-correction form in this batch. Connecting such controls and visually presenting the richer read model remains pending actual Figma inspection. The existing character ranking/catalog coverage remains unchanged; it is not promoted to a learned suitability model.

## 6. Core 3 — attire/materials

Preserved the dedicated system instruction, mirrored strict validator, original reference/provenance, add-only proposals, repeated categories, correction history, alternatives and final confirmation. Existing offline checks and intercepted browser workflow were rerun. No new extraction model or image processing was introduced. Prior low-confidence local fallback results remain transport evidence, not costume accuracy.

## 7. Core 4 — tasks

Component signatures now include resource-review history, its derived result and relevant inventory versions/reservations. A change affecting one piece invalidates that piece's generated-plan signature while unrelated pieces remain stable. Stale resource decisions also invalidate pending task proposals.

The existing bounded provider description receives a minimized resource status, quantity sufficiency and required thickness, explicitly labelled as user observations. No inventory ID, raw revision, image or token is added to provider input. Existing selected approaches, tools, construction hints, budget/deadline and approval rules remain. Trade-reserved items are excluded from available provider inventory. Actual provider requests were not made.

## 8. Four-core integration evidence

[Six-piece evidence](evidence/task07-batch02/six-piece-workflow.json) exercises Jacket, Inner shirt, Pants, Gloves, Shoes and Wig, including repeated tops. It uses the real review repository, context assembler, backend deterministic engine/feasibility functions and dynamic proposal/decision functions with memory storage and a labelled synthetic provider response.

The fixture saves/reopens confirmed components, computes six explicitly synthetic prices, checks unknown-price behavior, records synthetic spending, rejects and accepts task proposals, changes one material, rejects a stale proposal, verifies unrelated signatures are unchanged, retains spending and reopens corrections. It is not a live account/database/provider test. Separate resource cases exercise EVA foam versus another material, thickness/quantity mismatch, unknown measurements, alternatives, foreign ownership/commitment, trade reservation, inventory-version changes and append-only persisted corrections.

Existing regressions cover cancellation, invalid AI responses, changed references, repeated pieces, unavailable service, storage failure, protected/manual/completed/unrelated tasks and account/project isolation.

## 9. Figma inspection and visual comparison

The official design/prototype/embed references were retried through the web reader during inspection and remained inaccessible. Prior Task 07 browser evidence records CloudFront 403. The owner has no separate child-frame links and explicitly directed continued nonvisual work. No claim of inspecting actual frames or final conformity is made; no replacement visual design was invented.

Screens still requiring frame comparison: project overview; Planning workspace/tab navigation; Budget summary, allocations, risks/history and confirmations; Character recommendations/resource evidence and corrections; reference preview/consent; AI overview/component cards/editor/material alternatives/catalog distinction/final confirmation; Build approaches/proposals/dependencies/schedule/task editor; shared-information, loading, empty, unavailable and error states. Existing 3D, marketplace and inventory transitions must remain available during later alignment.

## 10. Screenshots

Fresh captures are in [browser evidence](evidence/task07-batch02/browser/). Examples: [Budget 320px](evidence/task07-batch02/browser/budget-320.png), [Character 320px](evidence/task07-batch02/browser/character-320.png), [Attire 320px](evidence/task07-batch02/browser/attire-320.png), [Build 320px](evidence/task07-batch02/browser/build-320.png). All six widths have captures. The 320px budget screenshot was visually inspected for wrapping/reachable controls; this is not exhaustive visual acceptance. Budget deliberately shows unavailable-service behavior because backend requests are intercepted.

## 11. Automated tests

EXECUTED-AND-VERIFIED: **135 mobile/offline cases pass, zero fail**, including five Batch 02 cases. [Raw log](evidence/task07-batch02/regressions.txt). **Five existing backend costume boundary cases pass** with no database/provider activity: [log](evidence/task07-batch02/backend-costume.txt).

Commands from mobile:

```powershell
node --test scripts/test-task07-batch02.mjs scripts/test-costume-analysis.mjs scripts/test-four-core-planning.mjs scripts/test-task06-feasibility.mjs scripts/test-budget-guidance.mjs scripts/test-foundation.mjs scripts/test-foundation-ui.mjs scripts/test-planning-briefs.mjs scripts/test-reference-reviews.mjs scripts/test-local-ai-consent.mjs scripts/test-web-linking.mjs
$env:FORGEMIND_UI_EVIDENCE_DIR='docs/evidence/task07-batch02/browser'
node scripts/task07-browser.cjs
$env:FORGEMIND_UI_EVIDENCE_DIR='docs/evidence/task07-batch02'
node scripts/task04b-typecheck.cjs
node scripts/task04b-compare-types.cjs
git -c safe.directory='*' diff --check
```

Backend: `node -r ts-node/register tests/task07-costume.test.ts`.

Final full no-emit TypeScript: **exit 2, 50 diagnostics against baseline 50**, completed in **93.654 seconds**. Added/removed diagnostics, exact file/line/column/code/full-message differences and location changes are all empty. Results are recorded in [status](evidence/task07-batch02/typecheck-status.json), [diagnostics](evidence/task07-batch02/typecheck.txt) and [comparison](evidence/task07-batch02/typecheck-comparison.json). The comparison passes; TypeScript itself still fails. `git diff --check` passes. An intermediate comparison was run while the compiler output was incomplete and is discarded; only the completed final comparison is evidence.

Intermediate tests caught an absent-observation optional-chain error and a fixture footwear-type mismatch; both were corrected before the passing suite. The first expanded browser assertion expected an ARIA attribute that the rendered tab did not expose; the final assertion checks the actual destination panel heading. No business assertion was removed.

## 12. Browser acceptance

**68 checks PASS, zero uncaught page errors.** [Results](evidence/task07-batch02/browser/browser.json). Original analysis consent, attestation, no automatic send, intercepted proposal success, manual correction, material substitution, canceled/final confirmation, reopen and unavailable-service behavior remain covered.

[24 workspace records](evidence/task07-batch02/browser/workspace-layouts.json) cover four core tabs at 320, 360, 375, 390, 768 and 1366px, each with panel-heading and document-width checks. These are panel-level checks, not every expanded form/modal or the prior full 42-state matrix. No document overflow was observed.

[URL evidence](evidence/task07-batch02/browser/urls.json) verifies actual document history between direct project Planning/dashboard routes using browser Back and Forward on the same origin. It is not relabelled as a new exhaustive in-app linking run; existing parsing/serialization regression tests pass. All backend/provider calls are intercepted. No actual login, server financial persistence or live analysis is implied. The existing web listener was used; no server was started, stopped or restarted in this follow-up.

## 13. Android acceptance

**Physical Android/Expo Go: NOT RUN.** Shared nonvisual logic and Android client branch tests pass under stubs only. Actual picker, permissions, keyboard, scrolling, microphone/GPU and device persistence still need the existing device checklist. Android implementation/configuration was retained.

## 14. iOS status

**Actual iPhone: NOT RUN.** No simulator, signed build, prebuild or EAS action. Shared Expo architecture remains; the earlier audio/permission/build audit limitations are not resolved by these logic changes.

## 15. Privacy and consent

Zero external image uploads, reviewer submissions or real AI calls. Browser images/provider outputs and financial observations are explicitly synthetic. Existing consent and fictional-artwork boundary remain. No optional learning submission or new-provider enablement. No personal photo scan or private dataset use.

## 16. Function status and limitations

| Function | Implemented | Offline | Actual AI | Browser this batch | Android device | iPhone | Not yet complete |
|---|---|---|---|---|---|---|---|
| Budget engine/catalog arithmetic | Existing | Yes, synthetic prices | N/A | Unavailable state only | NOT RUN | NOT RUN | Verified current price provenance/data |
| Current-material budget guard | Yes | Yes | N/A | Panel opens; live assessment unavailable | NOT RUN | NOT RUN | Clear warnings through requirement-bound price review |
| Material/resource evidence | Logic/persistence | Yes | No | No new evidence form | NOT RUN | NOT RUN | Figma-aligned correction/presentation controls |
| Character ranking | Existing rules | Regression pass | No | Panel/widths | NOT RUN | NOT RUN | Broader reviewed catalog and suitability UX |
| Costume description/material proposals | Existing Task 07 | Yes | NOT RUN | Intercepted workflow | NOT RUN | NOT RUN | Approved image set, quality/human evaluation |
| Component edit/confirmation/reopen | Existing | Yes | N/A | Yes | NOT RUN | NOT RUN | Native acceptance |
| Selective task proposals/dependencies | Existing + signatures | Yes | NOT RUN | Panel/widths; existing offline workflow | NOT RUN | NOT RUN | Successful live generation/re-plan acceptance |
| Four-core six-piece flow | Test harness | Yes | Synthetic only | Not this complete fixture | NOT RUN | NOT RUN | Real-session/device/live-AI full flow |
| Figma conformity | Pending | N/A | N/A | Actual frames unavailable | NOT RUN | NOT RUN | All listed visual comparisons |

Resource evidence does not reserve inventory across simultaneous projects or prove aggregate material sufficiency across multiple components. No automatic unit conversion, physical-fit certification or supplier availability is inferred. No production prices were seeded. Live segmentation/CLIP policy blocks, provider runtime/feature-flag acceptance, reviewed catalog coverage, production hosting and native dependency issues remain as documented previously.

## 17. Protected scope, approvals and stop point

[Protected-file checks](evidence/task07-batch02/protected-files.json) confirm package/lock/app/Metro files still match the iOS audit, EAS/config alternatives remain absent, and migration 031 candidate hashes match Task 04A. **Migration 031 remains unapplied by this work; no 032, SQL/database command, schema change, package install, environment/model/provider change or protection-policy bypass occurred.** No commits, push or branch changes.

Remaining external prerequisites: accessible Figma screenshots/exports; exact permitted image files and provider/privacy upload approval; separately approved reviewer sharing and evaluation labels; actual Android/iPhone access; verified sourced price observations and any separately approved persistent design. No restricted operation is requested as a workaround.

This controlled nonvisual batch stops for review. The full practical-assistant/four-core completion condition is **not yet met**; tested logic, synthetic evidence, UI coverage and external acceptance are distinct above.
