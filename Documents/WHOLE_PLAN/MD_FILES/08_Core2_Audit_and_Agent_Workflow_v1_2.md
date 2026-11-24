# 17–19, 23–25. Core 2 Audit, Agent Instructions, Slice Workflow, and AI Providers

**Version 1.2 | 16 Nov 2026 | Replaces 08_Core2_Audit_and_Agent_Workflow (v1.1)**

## What changed in v1.2
1. **Size slider fully removed** (§17 step 7, §18, §24). Only fixed base bodies Type A and Type B.
2. **Free-tier AI providers and `.env` keys added** (new §25).
3. **Image-to-3D dress-up added** to the Core 2 inventory (§17 step 7, §25.4).
4. **Audit now also covers** the provider code, key names (never values), consent texts, and the 3D fit checker (§17 steps 3, 10).
5. **All tests and test steps must cover web AND phone** (§23).
6. Everything else is kept as it was.

Companion files: `ForgeMind_AI_Dataset_and_Provider_Plan_v1_1.md` (full provider list, router rules, `.env` block) and `PASTE_3_PROVIDER_ROUTER_AND_3D_PROMPT.md` (agent prompt).

---

## 17. First task for the next coding-agent session — Core 2 functional audit

Do **not** begin by coding, redesigning screens, or making live AI requests. C1-A is implemented per the owner's report; C1-B has not started. The next authorized activity is a focused, token-preserving Core 2 audit.

Sequence:
1. Read this entire master plan, the Dataset and Provider Plan v1.1, and the governing concept/framework documents.
2. Inspect Git status in every relevant repository. Preserve all pre-existing modifications and untracked files.
3. Identify the actual frontend/mobile framework, backend, AI service, database, migrations, state management, real-time infrastructure, **and the current AI provider code (Gemini, Groq, provider factory/config, `/health`) and the backend `.env` variable NAMES only (never values)**.
4. Map existing Core 2 routes, screens, components, APIs, tables, services, and tests.
5. Run only existing local/automated tests that do not call paid or free-tier AI services.
6. Use mocks/stubs for AI-dependent paths. Confirm mocks cannot accidentally reach live endpoints. Confirm no key can reach the mobile app or logs.
7. Inventory Core 2 capabilities against approved requirements: character/variant search, Canon/Fan-art-inspired/User-original variants, Exact/Close/Loose matching, owned-resource matching, user confirmation, **3D preview on fixed Type A/B base bodies (no size slider, no body scan)**, **image-to-3D piece generation and wardrobe dress-up (status: exists / partial / missing)**, project persistence.
8. Identify implemented, incomplete, broken, missing, blocked, and scope-conflicting functions separately. **Any slider code found is reported as out of scope and left in place; removal is a separate decision.**
9. Inspect mobile UI usability on **both web (localhost:8081) and phone (Expo Go)** and identify only blockers to completing workflows; no comprehensive visual redesign.
10. Produce a **Core 2 Functional Audit Report** containing:
    - confirmed stack and relevant files;
    - feature-by-feature status and evidence;
    - API/database dependencies;
    - permissions and consent requirements (one consent text per receiving provider);
    - AI-credit exposure map (which provider, which call, which daily limit);
    - provider status table: name, key present (yes/no only), enabled, health;
    - automated test coverage and baseline failures;
    - UI blockers on web and phone;
    - risks and unresolved scope questions;
    - smallest safe implementation slice and acceptance criteria.
11. **Stop and request owner approval before implementation.**

### After the Core 2 audit
Implement one small vertical slice at a time, only after approval. Each slice connects real UI, domain logic, API, and persistence; uses synthetic data and mocked AI for automated testing; preserves existing records; and reports changed files, test counts, known limitations, and rollback instructions.

Do not proceed to Core 3 until Core 2's approved workflows meet acceptance criteria. Do not consume live AI credits for routine development verification.

## 18. New-session instruction to ChatGPT and coding agent

You are the user's software engineer, technical supervisor, teacher, and thesis-alignment partner for ForgeMind.

- Explain complex work in beginner-friendly steps without sacrificing technical accuracy.
- Be direct and honest; challenge incorrect assumptions.
- Never claim code was run, a test passed, a file was changed, or a feature works unless you actually performed and verified that action.
- Maintain continuity using this handoff and the uploaded source documents.
- Preserve the exact official thesis title and four-domain structure.
- Treat the approved concept checklist as governing scope until a formal revision is approved. (The checklist still mentions a size slider; the owner dropped it. A written adviser revision is pending.)
- **The size slider is dropped. Use fixed base bodies Type A and Type B only. No body scan, no body measurements.**
- Inspect existing infrastructure before making changes.
- Include UI/UX updates for every implemented function, not only backend functionality.
- No destructive changes without explicit approval and a backup.
- Work one testable vertical slice at a time.
- Report implementation status separately from design status.
- Ask only for information that cannot be discovered from the repository or supplied documents.
- **Never print, log, commit, or paste an API key. Keys live only in the backend `.env`. Never use an `EXPO_PUBLIC_` name for a key.**
- **Image-to-3D is for costume pieces and props only. No 3D likeness of a person's face or body.**
- **Every test and every test step must cover both web and phone, never only one.**

**Core principle:** Build the real system, improve every user-facing workflow, verify every function, and keep every implementation decision traceable to the approved thesis.

## 19. Source files consolidated into this handoff

- ForgeMind Thesis Framework (1).pdf — 37-page visual thesis/framework deck.
- ForgeMind_Master_System_Framework_v4_Title_Aligned.pdf/.docx — title-aligned master framework.
- ForgeMind_Title_Alignment_and_Development_Report_v2.pdf/.docx — scope, testing, and title-alignment report.
- ForgeMind thesis framework.pdf and ForgeMind_Thesis_Framework.md — expanded thesis framework and traceability.
- FORGEMIND_AGENT_FRAMEWORK_v2.pdf/.md — engineering role, four-core flows, technical direction, constraints.
- ForgeMind_Master_System_Framework_v2.pdf/.md — detailed master flow and project behavior.
- ForgeMind Flowcharts.pdf and ForgeMind_Flowcharts_v2.md — ten workflow slide specifications.
- ForgeMind_Marketplace_Implementation_Specification_v1.docx — 160-decision Marketplace implementation baseline.
- **ForgeMind_AI_Dataset_and_Provider_Plan_v1_1.md — datasets, free-tier providers, router, image-to-3D, `.env`.**
- **PASTE_3_PROVIDER_ROUTER_AND_3D_PROMPT.md — agent prompt for the router and 3D slices.**

**Known source limitation:** Marketplace Specification v1 says exact option-by-option text for Questions 1–52 is not available in the retrievable decision record. This handoff preserves later confirmed selections and does not fabricate missing decisions.

## 23. Mandatory coding-agent workflow for every implementation slice

1. **Audit** — inspect existing code, Git status, route, API, schema, permissions, UI, tests, dependencies. Do not overwrite pre-existing edits.
2. **Classify** — what exists, what is broken, what is missing, what is out of scope, what is only proposed.
3. **Plan** — smallest vertical slice with explicit acceptance criteria and rollback approach.
4. **Credit check** — identify live AI/provider calls and which provider's daily limit each one uses; classify tests using file 02 §21 (TEST NOW / DEFER / RESERVE / DO NOT TEST YET).
5. **Approval** — wait for owner approval before modifying code, schema, permissions, sensitive records, or scope-expanding workflows.
6. **Implement** — connect real UI, domain logic, backend/API, and persistence. Mocks only in test paths, never as false production success.
7. **Verify** — targeted automated tests, relevant regression tests, safe integration checks. Record exact pass/fail counts and baseline comparisons. **Run and report on both web and phone.**
8. **Review UI** — usable on mobile **and web**; validation, loading, empty, error, success, disabled, permission states as applicable. Full polish can wait.
9. **Report** — changed files, actual behavior, test evidence, data impact, screenshots when relevant, remaining limitations, rollback instructions.
10. **Stop** — do not begin the next slice until the owner reviews and approves continuation.

### Required implementation report
Slice ID and approved objective · baseline inspected and Git status · files changed and reason · database/API changes and migration details · functional behavior implemented · tests run, exact results, mocked vs live AI · **provider used and its health** · new failures vs known baseline failures · data preservation evidence · UI changes and screenshots (web and phone) · known limitations and outstanding acceptance checks · test recommendation (TEST NOW / DEFER / RESERVE / DO NOT TEST YET) · recommended next smallest slice · rollback procedure.

## 24. Immediate next action and authorization boundary

**Next action: Core 2 Functional Audit only.**

The owner approved the functionality-first strategy. This authorizes the coding agent to inspect and report on Core 2, **not** to make unreviewed code changes.

The audit must:
- use no live AI inference, image-analysis, transcription, or generation calls;
- preserve current source changes and user data;
- use synthetic test data and mocked AI service responses;
- distinguish code existence from verified behavior;
- **report any size-slider code as out of scope without deleting it;**
- recommend the smallest safe implementation slice;
- stop for owner approval before implementation.

**Router and image-to-3D slices (§25):** these are new implementation slices. They start only after the audit report is reviewed and the owner approves each slice. The owner's request to build them is the approval for those slices only; C1-B remains deferred.

After the report is reviewed, the owner can approve its first implementation slice. The remaining cores, Resource Management, Event Coordination, and Marketplace proceed per the phased roadmap, actual dependencies, and scope approvals.

## 25. AI providers, keys, and image-to-3D (NEW)

Full details are in the Dataset and Provider Plan v1.1. This section is the short rule set for the agent.

### 25.1 Free-tier providers (verified 16 Nov 2026; re-check each provider's own docs)
- **Reading images and planning:** Google Gemini (about 1,500 requests/day; free tier may be used for training), Groq (about 1,000/day, already wired), Cloudflare Workers AI (10,000 neurons/day), Mistral (Pixtral vision), OpenRouter, NVIDIA NIM, Cerebras, Cohere (embeddings), ModelScope, Hugging Face (tiny credit).
- **Image to 3D:** Tripo free plan (300 credits/month, non-commercial, public models; API terms must be checked), a Hugging Face Space running Hunyuan3D or TRELLIS (best effort), and offline Colab or local TripoSR, Hunyuan3D-2.1, TRELLIS.2 for a pre-made demo library. Meshy's free plan has no API.
- No free 3D API is guaranteed. A "3D not available, use template garment" fallback is required.

### 25.2 Keys and `.env`
- Keys are read from the **backend `.env` only**. The mobile app holds no keys, only the backend address (PC LAN address for the phone).
- `.env.example` lists names with empty values and is committed. The real `.env` is never committed.
- A provider is ON only when its key is filled and its `_ENABLED` is `true`. A missing key means skipped, never a crash.
- The owner pastes the real keys. The agent never asks for them in chat and never prints them.

### 25.3 Provider Router
- No route calls a provider directly.
- Ordered fallback per job (vision, text, 3D), maximum 3 providers per request, then `fallback_to_manual`.
- Daily counters; skip a provider at the set percent of its limit.
- Same answer-shape check for every provider; a bad answer counts as a failure and moves on.
- Consent first: no call without consent naming the provider that will receive the image. If the router must change provider, it asks again.
- `/health` shows ready / no_key / off / limit_reached. Never a key.
- The app shows which provider answered.

### 25.4 Image-to-3D dress-up
1. User accepts the consent popup for the vision provider; AI lists pieces; user confirms each piece.
2. "Make 3D piece" on a confirmed piece opens a second consent popup naming the 3D provider (and saying results may be public if true).
3. Only a cropped single piece is sent, with background removed. Full-person or face crops are refused.
4. The returned GLB goes to quarantine and must pass the fit gate (triangle count, body penetration limit, correct slot, loads on web and phone) on Type A or Type B.
5. Passed pieces are labelled "Approximated (AI-made)"; the user chooses Use anyway or Skip.
6. Used pieces join the wardrobe. Each can be turned on or off and recolored. "Wear full costume" stays a shortcut only.
7. Limits to state in the thesis: rigid meshes (no skin weights), uneven quality, shows how a piece looks and not how it fits a body.

### 25.5 Test classes for this section
- **TEST NOW:** router with fake providers, `.env` loading, schema check, fit gate on saved sample GLBs, consent guard.
- **DEFER:** live check of lower-priority providers.
- **RESERVE:** one live call per provider and one live 3D piece, for final acceptance.
- **DO NOT TEST YET:** any adapter whose docs could not be read (keep it OFF).
