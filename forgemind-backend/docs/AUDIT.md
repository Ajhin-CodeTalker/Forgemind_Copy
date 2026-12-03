# P0 audit — 2026-11-04

## Scope and evidence

REVIEWED: Framework PDF (all seven pages), at the absolute path in AGENTS.md.
Only backend is writable. Sibling source findings are static review, not runtime
verification. Off-limits folder names are recorded in AGENTS.md; none were audited.
The initial workspace-wide filename search was too broad and returned names from
excluded folders; their contents were not read or used as evidence.

EXECUTED-AND-VERIFIED: backend top-level is forgemind-backend; starting HEAD b8b7e4a,
branch feature/ai-photo-outfit; switched to new feature/forgemind-learning-outfit.
Preserved existing edits listed in PROGRESS.md. Worktrees: backend,
forgemind-backend-main-clean, forgemind-backend-offer-trade,
forgemind-backend-origin-main. Mobile: task/wig-template, clean short status.
AI: task/brief-to-wear, existing edits ai_config.json, src/api.py,
docs/evidence/audit-review/, garment_catalog/, src/transcriber.py.
Git warns it cannot read the global ignore file; no configuration was changed.

## Existing system

REVIEWED: package.json and tsconfig.json establish Node >=20, TypeScript strict,
CommonJS/ES2022, Express, PostgreSQL via pg, node-pg-migrate migrations 001-028.
src/db.ts provides a shared application-role pool and transactions. Database
connectivity, migrations, and live APIs are PRESENT BUT UNVERIFIED. No DB writes run.
Auth, marketplace/listings/offers/chat, inventory, calendar, trades, settings,
moderation, and AI adapters are under src/. package.json provides build/typecheck,
ts-node moderation/rules tests and tsx .mts image/extractor tests; no lint script.
Installed runtime observed: Node v24.19.0. No installs performed.

REVIEWED: src/ai/outfitExtractor.ts uses deterministic fixed image regions and LAB
color clustering, not semantic understanding. src/types/extractedOutfit.ts already
validates the five-slot ExtractedOutfit JSON contract. src/data/outfitPalette.json
and outfitKeywords.json hold shared vocabularies (mobile has matching named files).
docs/AI-PHOTO-STEP2B-REPORT.md explicitly says validity NOT FINISHED, with historical
16.7% real-image slot-color match and failed synthetic validity. Those historical
numbers were not rerun here. Never equate determinism with visual correctness.

EXECUTED-AND-VERIFIED: npm.cmd run typecheck passes; npm.cmd run test:extractor:
9 passed, 0 failed; npm.cmd run test:image: 18 passed, 0 failed. tsx initially failed
inside sandbox (uv_os_get_passwd ENOMEM); both tests passed after approved escalation.
PowerShell blocks npm.ps1; npm.cmd works. Extraction accuracy remains PRESENT BUT
UNVERIFIED. Existing tests use a custom assertion/count harness with tsx, not Jest.

REVIEWED: forgemind-ai/src/reference_api.py provides /api/extract-reference and
/api/health, in-memory upload limits/timeouts and a separate ReferencePipeline in
reference_extraction.py; reference_models.py manages models. This is a different
reference-review flow, not proof that backend ExtractedOutfit is accurate.

REVIEWED: mobile src/utils/outfitStore.ts defines an existing OutfitState v2:
{version: 2, pieces: {[slot]: {on, color, style?, colorTip?, itemId?, source}}}.
Source is user/item/suggestion. Optional savedLooks/history exist; savedLooks.ts
stores named looks. Reuse this format for resolver output; keep extraction contract
as input. Resolver tier/reason/file metadata goes alongside the outfit, not into a
replacement wire format. No schema approval stop is needed because formats exist.

REVIEWED: mobile BodyModel.tsx, V2CostumeDemo.tsx, costumeBuilder.ts,
blenderGarments.ts and garmentsManifest.json implement the viewer, procedural/body
region fallbacks, garment selection and tinting. Ready/blocked statuses differ by
body. Baggy pants/capes/gloves and female tops include blocked entries. A checked-in
backend catalog snapshot must preserve statuses, never advertise those as matches.
Model GLBs and body contracts exist in mobile assets/models. No rendering/fit test
was run. Mobile tools/forge_new_garments.py, forge_body_export.py, forge_body_recon.py
and tools/wigs/wig_template.py are Blender authoring tools (present, not executed).
Workspace scripts/tools yielded no Python Blender files. Backend
scripts/generate_procedural_garments.mjs writes sibling assets: DO NOT RUN here.
wear-extracted-worktree has older parallel outfit/model files, not treated as the
current mobile implementation.

REVIEWED: mobile ReferenceReviewScreen.tsx and componentBudget.ts/componentShopping.ts
support confirmed components, rule-based cost ranges, expenses and search terms.
These are not live prices or verified material recommendations. OwnedOutfitPanel
and OutfitControls expose worn pieces/styles. No UI integration was changed/tested.

Earlier design document: NOT FOUND among reviewed material; root docs inventory
contains a complete-guide extracted-text filename but it was not opened. The PDF's
claim that Blender and app consume one file is not established by current source.
Existing extractor and mobile state formats suffice for P1; standalone Blender
consumption of OutfitState remains an integration gap.

## Inventory (names only)

Progression_Files: ForgeMind_Learning_Outfit_Framework.pdf.
Workspace docs: changes/, evidence/, ai-photo-step2b-determinism-output.txt,
ai-photo-step2b-smoke-test-output.txt, ai-photo-step2b-smoke-test-RAW.txt,
ai-photo-step2b-synthetic-output.txt, ARISE-TROUBLESHOOTING.md, FEATURE_AUDIT.md,
FIX-8081-FINAL-REPORT.md, FIX-8081-HANDOFF.md, FIX-8081-PROGRESS.md,
ForgeMind_Complete_Guide.extracted.txt, IMAGE_TO_OUTFIT_AUDIT.md,
PROJECT_PLANNING_PROGRESS.md, verification-progress.md.
IMAGE_TO_OUTFIT_AUDIT.md was additionally reviewed as a prior audit, not runtime proof.

## Missing layers, risks and prompt placement

REVIEWED: L0 has vocabularies/assets but no audited confirmed character catalog.
L1/L2 have partial extraction in separate services, not the complete PDF flow.
L3 lacks the deterministic extraction-to-viewer resolver (P1 adds it). L4 exists
but no unified outfit-file Blender check/review pipeline was verified. L5 has no
audited correction training/export/evaluation loop. L6 has an empty license register;
consent/retention/license approval remain unverified.

| Prompt | Integration point and remaining scope |
| --- | --- |
| P1 | Existing ExtractedOutfit validator -> src/ai/outfitResolver.ts -> OutfitState v2; catalog snapshot, deterministic tiers, tests |
| P2 | Before color extraction; compare cutout/no-cutout errors before adopting |
| P3 | Backend AI adapter produces validated attributes/evidence; feed resolver, choose hosted/local later |
| P4 | AI reference pipeline/masks; distinct photo/drawing evaluation |
| P5 | Confirmed fictional catalog and candidate retrieval; skip real-person matching |
| P6 | imageProcessing/colorSpace, masked per-piece color -> shared palette |
| P7 | Reviewed materials catalog -> reference review/budget/shopping |
| P8 | Consent-controlled corrections table in existing PostgreSQL + export |
| P9 | Held-out labeled images and per-tier metrics, acceptance gate |
| P10 | License register, retention/consent and audit policy, adviser review |

## P1 completion evidence

EXECUTED-AND-VERIFIED: `npm.cmd run test:resolver` passed 55 table-driven
resolution/contract cases (full output: resolver-test-output.txt); final
`npm.cmd run typecheck` and `git diff --check` passed. Read-only Node assertions
confirmed the catalog snapshot equals the mobile manifest's selected fields and
all 16 ready asset paths exist. No dependency installs. Tests check all three tiers,
both bodies, blocked assets, conflicting keywords, malformed JSON, unknown values,
round-trip output validation, determinism, immutability, and saved-cape removal.
Rendering, Blender fit and real-image extraction accuracy were not tested.

PROPOSED: Next prompt after P1 is P3 (PDF demo priority), not P2 unless background
removal measurably helps. Do not implement any P2-P10 work now.

REVIEWED risks: five fixed slots cannot represent waist wraps/legwear/capes separately;
unsupported pieces must stay approximate/unmapped. Unknown attributes and blocked
assets must never become confident matches. A saved outfit is only a prior: missing
or absent observed slots are disabled, including saved cape/accessory slots. Unknown
color uses a visible neutral fallback and approximate tier. Catalog snapshot can
drift from mobile; generation tier selects existing viewer geometry only, never
claims new GLB generation or Blender fit. No real-person naming functionality.
