# ForgeMind AI Dataset, Provider, and Image-to-3D Plan
**Version 1.1 | Replaces: AI Dataset Acquisition Plan v1.0 | Date: 16 Nov 2026**
**Scope: all four cores + free-tier AI providers + image-to-3D dress-up**

> Free tiers change without warning. Every limit below was read from public pages on 16 Nov 2026. The agent must re-check each provider's own docs before relying on a number. Nothing here was tested live by me.

---

## 0. What changed from v1.0

1. **Size slider is fully dropped.** Principle 9 now says: fixed base bodies Type A and Type B only. No slider, no body scan, no body measurements.
2. **New Layer E: Provider Router.** One backend module calls many free AI providers in order, with fallback.
3. **New Layer F: Image-to-3D garment pipeline.** A reference image of a costume piece becomes a 3D garment (GLB) that is worn on the fixed base body.
4. **New section: free-tier provider list** with the .env names for every key.
5. **New rules:** keys live on the backend only, one consent text per provider, daily quota counters, fit gate for generated 3D.
6. Sections that did not change are shortened but nothing was removed.

---

## 1. Objective

Build a reliable, traceable knowledge base and AI service that gives grounded suggestions. It does not train a foundation model. The AI suggests. The user decides.

---

## 2. Rules (updated)

1. Source quality over quantity.
2. Every fact needs provenance (source, date, unit, limits).
3. Separate facts, estimates, expert judgment, and user input.
4. Record uncertainty. Unknown means unknown (cost = "Unknown").
5. Prefer Philippine PHP prices; keep seller, date, unit, delivery separate.
6. Do not turn one seller's price into a national price.
7. Keep canon, fan-art-inspired, and user-original apart.
8. Image similarity is not proof of identity, canon, material, or method.
9. **Fixed base bodies Type A and Type B only. No size slider, no body scan, no body measurements, no photographic body analysis.**
10. AI never silently confirms pieces, inventory, expenses, purchases, or project changes.
11. Respect copyright, licenses, terms, and privacy.
12. Never index a document before checking its permissions.
13. **NEW: no person-likeness generation.** Image-to-3D is for costume pieces and props only (a wig, a jacket, a sword), never a 3D copy of a real person's face or body.
14. **NEW: API keys are backend-only.** Never put a key in the mobile app, never use an `EXPO_PUBLIC_` name for a key, never print or log a key.
15. **NEW: one consent popup per destination provider.** The popup names the company that receives the image. A new provider = a new consent text.
16. **NEW: free tiers may train on or keep what you send.** Assume free means the provider can keep it unless its docs say otherwise.

---

## 3. Architecture

- **Layer A: Structured data (CSV/JSON).** Materials, characters/variants, price observations, build methods, task templates, vocabularies.
- **Layer B: RAG documents.** Approved manuals, papers, data sheets. Chunks carry source info. Answers cite sources.
- **Layer C: Deterministic rules.** Centavo math, inventory, permissions, deadlines, dependencies. AI explains; it never replaces these.
- **Layer D: Evaluation sets.** Fixed, versioned test cases. Local and mocked by default.
- **Layer E (NEW): Provider Router.** See section 5.
- **Layer F (NEW): Image-to-3D garment pipeline.** See section 6.

---

## 4. Free-tier providers (verified 16 Nov 2026)

### 4A. Text and vision (reading images, planning, ranking)

| # | Provider | Free tier (as listed) | Needs | Good for | .env key name |
|---|---|---|---|---|---|
| 1 | Google AI Studio (Gemini) | About 1,500 requests/day, 1M context | email | Image reading, text planning. Free tier may be used to train Google models. | `GEMINI_API_KEY` |
| 2 | Groq | About 1,000 requests/day, 131K context | email | Fast text (GPT-OSS 120B). Vision model Qwen 3.8 27B. Already wired. | `GROQ_API_KEY` |
| 3 | Cloudflare Workers AI | 10,000 neurons/day | email | Vision (Llama 3.2 11B Vision), Whisper speech-to-text, FLUX.1 Schnell images | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| 4 | Mistral AI | Free mode and Labs | email | Pixtral 12B vision, OCR | `MISTRAL_API_KEY` |
| 5 | OpenRouter | 18 models at zero cost | email | Backup for text and some vision | `OPENROUTER_API_KEY` |
| 6 | NVIDIA NIM | 40 requests/minute | phone number | Many models, vision models, backup | `NVIDIA_NIM_API_KEY` |
| 7 | Cerebras | $5 one-time credit | card | Fast text only | `CEREBRAS_API_KEY` |
| 8 | Cohere | 1,000 requests/month | email | Embeddings and rerank for RAG | `COHERE_API_KEY` |
| 9 | Hugging Face | $0.10 credit/month | email | Tiny. Use mainly to call Spaces (see 4B). | `HF_TOKEN` |
| 10 | ModelScope | 2,000 requests/day | phone number | Backup, Qwen models | `MODELSCOPE_API_KEY` |

Skip for now: SambaNova (20 requests/day, too small), Nebius and Nscale (tiny trial credit), AI21 (credit expires).

### 4B. Image-to-3D (the hard part)

**Honest summary: there is no free image-to-3D API I can promise will stay free and reliable.** Use the ladder below and keep a "no 3D available" fallback.

| Step | Option | What is free | Catches | .env key name |
|---|---|---|---|---|
| 1 | **Tripo AI** | Free plan: 300 credits/month, 1 task at a time | Free-plan models are public (CC BY 4.0) and non-commercial. API billing is listed separately, so check if the API gives free credits before building on it. | `TRIPO_API_KEY` |
| 2 | **Hunyuan3D or TRELLIS on a Hugging Face Space** (call it with the Gradio client) | Free but shared and slow, can be busy | Rate limits, queues, can disappear. Treat as best-effort. | `HF_TOKEN` |
| 3 | **Local or Google Colab: TripoSR, Hunyuan3D-2.1, TRELLIS.2, Stable Fast 3D** | Free forever, no key | Needs a GPU (Colab free GPU works). Not live from the phone; run as a batch job. | none |
| 4 | Stability AI (Stable Fast 3D API) | Credits, not truly free | Paid credits after signup | `STABILITY_API_KEY` |
| 5 | fal.ai (TripoSR) | Paid, about $0.07 per generation | Not free | `FAL_KEY` |
| 6 | Meshy | Free web plan only | **Free plan has no API access** | do not use |

Recommended ladder: **Tripo (1) → HF Space (2) → "3D not available, use fixed template garment" (existing procedural garments)**. Step 3 is for building the demo library ahead of time.

---

## 5. Provider Router (Layer E)

One backend module. Routes never call a provider directly.

**Order by job**
- **Read an image (vision):** Gemini → Groq vision → Cloudflare vision → Mistral Pixtral → OpenRouter vision.
- **Text planning and ranking:** Groq GPT-OSS 120B → Gemini → OpenRouter → Cerebras.
- **Speech to text:** Cloudflare Whisper → (existing local transcriber).
- **Embeddings and rerank (RAG):** Cohere → local model.
- **Image to 3D:** see section 6.

**Rules**
1. Every provider has an on/off flag and a daily counter in the backend. At 80% of the known daily limit, skip to the next provider.
2. On 429, 503, timeout, or unusable answer: try the next provider. Maximum 3 providers per request. Then return `fallback_to_manual`.
3. Every answer passes the same schema check. A bad answer counts as a failure (this is the "analysis answer could not be used" error on the Attire screen).
4. The router records which provider answered. The app shows it ("Answered by Groq").
5. **Consent first.** The router refuses to call any provider that received no consent for this send. The consent text is chosen by the provider that will actually receive the image. If the router must move to a different provider than the one the user agreed to, it stops and asks again.
6. Production blocked for any provider whose free terms forbid production. Thesis demo mode is fine; label it.
7. Keys are read from the backend `.env` only. Missing key = provider is skipped, not an error.
8. `/health` lists each provider as `ready`, `no_key`, `off`, or `limit_reached`. It never prints a key.

---

## 6. Image-to-3D garment pipeline (Layer F)

**Goal:** the user uploads a reference image of a costume, the AI finds the pieces, each piece becomes a 3D garment, and the user dresses the fixed base body with it.

**What gets sent to 3D:** one cropped piece at a time (for example, only the jacket). Never a full photo of a person. Never a face.

**Steps**
1. User picks an image and accepts the consent popup (names the vision provider).
2. Vision provider lists pieces with colors and confidence (existing Core 3 flow). User confirms or fixes each piece.
3. For each confirmed piece the app offers **"Make 3D piece"**. A second consent popup names the 3D provider (Tripo or Hugging Face).
4. Backend crops the piece, removes the background, and sends only the crop.
5. Provider returns a GLB. Backend downloads it and stores it in a quarantine folder.
6. **Fit gate (existing measured checks):** the GLB is scaled and placed on the chosen base body (Type A or Type B). It must pass: low triangle count, no body penetration over the limit, correct slot, loads on web and phone. Failed pieces are kept out of the wardrobe.
7. Passed pieces appear as **"Approximated (AI-made)"**. The user chooses: Use anyway, or Skip.
8. Used pieces join the wardrobe. The user can turn each piece on or off and recolor it. "Wear full costume" stays a shortcut only.
9. If no 3D provider works: show the existing template garment for that slot and say so.

**Limits to say out loud (and in the thesis)**
- AI-made meshes are rigid, not skin-weighted. They sit on the body; they do not bend with it.
- Quality varies. Many results will fail the fit gate. That is normal and is reported, not hidden.
- Free-plan 3D results may be public (Tripo). The consent popup must say so.
- This shows what a piece looks like. It does not show how a costume fits a body.

---

## 7. `.env` layout (backend `.env`)

Put real keys only in the backend `.env`. The file stays out of git. Do not paste keys in chat.

```
# ---------- Router ----------
FORGEMIND_AI_PROVIDER=router
FORGEMIND_PROVIDER_ORDER_VISION=gemini,groq,cloudflare,mistral,openrouter
FORGEMIND_PROVIDER_ORDER_TEXT=groq,gemini,openrouter,cerebras
FORGEMIND_PROVIDER_ORDER_3D=tripo,huggingface
FORGEMIND_MAX_PROVIDERS_PER_REQUEST=3
FORGEMIND_QUOTA_SKIP_AT_PERCENT=80
FORGEMIND_ALLOW_PRODUCTION_FREE_TIER=false

# ---------- Text and vision ----------
GEMINI_API_KEY=
GEMINI_ENABLED=true
GROQ_API_KEY=
FORGEMIND_GROQ_ENABLED=true
FORGEMIND_GROQ_TEXT_MODEL=openai/gpt-oss-120b
FORGEMIND_GROQ_VISION_MODEL=qwen/qwen3.8-27b
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_ENABLED=false
MISTRAL_API_KEY=
MISTRAL_ENABLED=false
OPENROUTER_API_KEY=
OPENROUTER_ENABLED=false
NVIDIA_NIM_API_KEY=
NVIDIA_NIM_ENABLED=false
CEREBRAS_API_KEY=
CEREBRAS_ENABLED=false
COHERE_API_KEY=
COHERE_ENABLED=false
MODELSCOPE_API_KEY=
MODELSCOPE_ENABLED=false

# ---------- Image to 3D ----------
TRIPO_API_KEY=
TRIPO_ENABLED=false
HF_TOKEN=
HF_3D_SPACE_ID=
HF_3D_ENABLED=false
STABILITY_API_KEY=
STABILITY_ENABLED=false
FAL_KEY=
FAL_ENABLED=false

# ---------- Daily limits the router counts against (edit if a provider changes) ----------
LIMIT_GEMINI_PER_DAY=1500
LIMIT_GROQ_PER_DAY=1000
LIMIT_CLOUDFLARE_NEURONS_PER_DAY=10000
LIMIT_TRIPO_CREDITS_PER_MONTH=300
```

Rules for this file:
- Names already in the project win. If `GEMINI_API_KEY` or a Groq name already exists under another name, keep the old name and map it.
- A provider turns on only when its key is filled **and** its `_ENABLED` is `true`.
- The mobile app `.env` gets **no** keys. It only keeps the backend address (use the PC LAN address for the phone, not `localhost`).
- Add an `.env.example` with the same names and empty values. This file is committed.

---

## 8. Datasets and starter targets (carried over from v1.0)

Targets are curation goals, not training needs. Do not collect records just to reach a number.

| Core | Collection | Starter target |
|---|---|---:|
| 1 | Material price observations | 50–100 |
| 1 | Tool cost observations | 20–40 |
| 1 | Cost scenarios | 20–30 |
| 2 | Character/variant records | 50–100 (demo needs 20 or more; today 3–4) |
| 2 | Costume component records | 100–150 |
| 2 | Resource compatibility mappings | 50–100 |
| 3 | Material specifications | 50–100 |
| 3 | Material compatibility rules | 30–60 |
| 3 | Construction technique records | 30–50 |
| 4 | Build-method records | 20–40 |
| 4 | Task templates | 30–50 |
| Shared | Evaluation cases | 20–30 per core |
| **NEW** | 3D piece test set (reference crop + expected slot + pass/fail fit) | 20–30 |

**Source tiers:** Tier 1 = standards, data sheets, peer-reviewed, official docs. Tier 2 = known authors, schools, dated suppliers. Tier 3 = forums, videos, social posts (leads only; ask permission before copying).

**Per-core collect list (short):**
- **Core 1:** dated PH prices, units, package sizes, tool buy/rent, quantity assumptions, time ranges, synthetic overrun cases. Shipping and tax separate. No AI-made numbers as source data.
- **Core 2:** character identity, variants (Canon / Fan-art-inspired / User-original), component taxonomy, permitted reference links, sourced colors only. Do not call fan-art canon. The knowledge base cannot know what the user owns; ask the inventory system.
- **Core 3:** fabric, foam, thermoplastic, adhesive, paint, hardware specs with explicit units; safety docs; techniques with limits. Do not infer safety from a name or image. Materials come only from the approved catalog.
- **Core 4:** Make/Buy/Alter/Commission examples, task templates, dependency graphs, duration ranges, waiting steps, delay scenarios. Estimates are not guarantees.

**Approval workflow:** define field → find source → check authority, date, region, license → register source → extract record → attach source ID and locator → label fact/estimate/observation/judgment → add units and limits → schema check → reviewer approves → publish only approved → version and changelog.

**RAG ingestion:** keep original and checksum; record title, publisher, dates, license; keep tables and units; chunk by section; metadata on every chunk; skip anything you may not index; test retrieval; re-index when superseded. Metadata: `document_id, source_id, title, publisher, published_at, accessed_at, license_status, permission_notes, core, topic, page_or_section, version, status, checksum`.

**Quality checks:** required fields, source IDs resolve, no invented URLs, ISO dates, explicit currency and units, duplicates flagged, contradictions flagged (not merged), estimates not shown as facts.

---

## 9. Security, privacy, scope

Do not ingest: passwords, tokens, API keys; private chats; personal account data; identifiable user photos without a lawful basis and permission; private project records unless approved.

Do not add: body scanning or measurements; **likeness generation of a person**; automatic identity checks; AI on transaction chats; AI social captions; payment, shipping, or dispute functions outside approved scope.

Extra for this version:
- Keys never appear in logs, reports, screenshots, or chat.
- Crops sent to a 3D provider carry no face and no personal data.
- Generated GLBs are stored with: provider, date, input hash, consent record ID, fit-gate result.
- Delete path: a user can delete their uploaded images and generated pieces.

---

## 10. AI-credit policy and test classes

Local work needs no AI: collection, schema checks, text extraction, calculations, mocked retrieval, **router logic with fake providers**, **fit-gate checks on saved GLBs**.

Classify every test:
- **TEST NOW:** local, synthetic, mocked.
- **DEFER:** useful live test, not needed yet.
- **RESERVE:** live provider call, saved for final acceptance and the demo.
- **DO NOT TEST YET:** missing part or unsafe.

Live checks run once per provider, with one small synthetic image, and the result is logged. Do not loop live calls.

---

## 11. Open decisions (owner / adviser)

1. Does the Tripo free plan API give free credits, or is the API paid-only? (Check the Tripo console.)
2. Is a public CC BY 4.0 free-plan result acceptable for the thesis demo? If not, use the Hugging Face Space or the offline library only.
3. Which 3 to 5 demo characters get pre-made 3D pieces (made offline in Colab) so the demo never depends on a live provider?
4. Consent wording for each new provider (adviser or legal check).
5. SegFormer license and the origin of the 1,406 photos (still open).
6. Concept Checklist still says "size-slider". It needs a written scope revision from the adviser.

---

## 12. Work plan

**Week 1:** `.env.example`, router with fake providers, `/health`, quota counters, schema check. All local.
**Week 2:** wire Gemini and Groq through the router; add Cloudflare and Mistral as backups; one consent text per provider. One live check each.
**Week 3:** image-to-3D: crop, send to Tripo, fit gate, quarantine, "Approximated" label. One live check. Build the offline 3D library in Colab for 3 to 5 characters.
**Week 4:** run all local tests on web and phone; reserve live tests; write the report with limits.

This schedule is a proposal and can move.
