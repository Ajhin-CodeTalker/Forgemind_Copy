# ForgeMind Dataset Acquisition and AI Knowledge Base Plan
**Version 1.0 | Selected strategy: Hybrid | Scope: All four cores | Sources: Academic + practical**

## 1. Objective

Build a reliable, traceable, maintainable knowledge base that helps ForgeMind's AI features provide grounded recommendations. The knowledge base supplements the existing AI model; it does not mean ForgeMind is training a foundation model from scratch.

## 2. Selected architecture

### Layer A — Structured datasets
Use CSV/JSON for records that need exact fields, filters, joins, ranges, and validation:
- material properties and compatibility;
- character/variant metadata and component mappings;
- price observations and quantity assumptions;
- build methods, task templates, durations, and dependencies;
- controlled vocabularies and labels.

### Layer B — RAG document collection
Use approved technical manuals, academic papers, manufacturer technical data sheets, and permission-cleared practical guides. Extract and chunk documents with source metadata. Retrieval must return source references and limitations.

### Layer C — Deterministic application rules
Keep exact business logic in application code/database:
- centavo calculations and financial persistence;
- inventory availability and reservations;
- user permissions and confirmations;
- project deadlines and task dependencies;
- eligibility and scope restrictions.
The AI may explain or suggest; it must not replace deterministic rules.

### Layer D — Evaluation datasets
Maintain fixed, versioned test examples with expected outcomes, acceptable ranges, prohibited outputs, and source references. Prefer local tests and mocked model responses. Live AI evaluation is reserved for planned acceptance.

## 3. Acquisition principles

1. Source quality over quantity.
2. Every factual record needs provenance.
3. Separate facts, estimates, expert judgments, and user-provided inputs.
4. Record uncertainty and limitations explicitly.
5. Prefer Philippine-market observations for PHP prices, but preserve location, currency, seller, date, unit, and delivery exclusions.
6. Do not generalize one seller's listing into a national market price.
7. Distinguish canon from fan-art-inspired and user-original designs.
8. Do not treat image similarity as proof of identity, canon, material, or construction method.
9. Keep personal body measurements, body scanning, and photographic body analysis out of scope. The approved user-controlled continuous size slider remains a visualization control, not a measurement collection workflow.
10. Do not let AI silently confirm components, inventory, expenses, purchases, or project changes.
11. Respect copyright, licenses, terms of service, privacy, and academic-use restrictions.
12. Never index a document until its storage and processing permissions are checked.

## 4. Source priority

### Tier 1 — Primary and authoritative
- Official standards publishers and standards documents lawfully accessed.
- Manufacturer technical data sheets, product specifications, and safety documentation.
- Peer-reviewed research and academic publications.
- Official documentation from relevant software/tool providers.
- First-party project records that the owner has approved for knowledge-base use.

### Tier 2 — Credible practical sources
- Established craft/cosplay technical guides with identifiable authors.
- Educational institution resources.
- Professional workshop tutorials with clear methods and limitations.
- Reputable suppliers with dated product specifications.

### Tier 3 — Community and informal sources
- Forums, social posts, videos, community build logs.
- Use as examples or leads, not authoritative technical facts unless independently verified.
- Obtain permission before copying, storing, embedding, or redistributing content.

## 5. Acquisition priorities and starter targets

Targets are initial curation goals, not model-training requirements. Do not collect records merely to hit a number.

| Core | Collection | Starter target | Minimum fields |
|---|---|---:|---|
| Core 1 | Material price observations | 50–100 | item, seller, PHP, unit, date, URL, limitations |
| Core 1 | Tool cost observations | 20–40 | tool, buy/rent, price, location, date |
| Core 1 | Cost scenarios | 20–30 | budget, line items, assumptions, expected arithmetic |
| Core 2 | Character/variant records | 50–100 initially | identity, variant type, source, rights status |
| Core 2 | Costume component records | 100–150 | component, character/variant link, description, evidence |
| Core 2 | Resource compatibility mappings | 50–100 | component, candidate material/resource, rationale, source |
| Core 3 | Material specifications | 50–100 | properties, units, test method/source, limitations |
| Core 3 | Material compatibility rules | 30–60 | material pair, conditions, source, confidence |
| Core 3 | Construction technique records | 30–50 | technique, material, tools, steps, hazards, source |
| Core 4 | Build-method records | 20–40 | make/buy/alter/commission, suitability, constraints |
| Core 4 | Task templates | 30–50 | task, prerequisites, duration range, skill, source |
| Shared | Evaluation cases | 20–30 per core | input, expected behavior, forbidden behavior, rubric |

## 6. Core-by-core acquisition plan

### Core 1 — Budget Guidance and Adaptive Re-planning
Collect:
- dated Philippine supplier price observations;
- material units and package sizes;
- tool purchase/rental observations;
- material quantity assumptions by component;
- construction time ranges with skill/context assumptions;
- synthetic budget scenarios and overrun cases.

Important:
- Store price observations as dated evidence, not timeless truth.
- Store minimum/maximum values only when supported by multiple observations or a documented range.
- Record shipping, taxes, discounts, and delivery costs separately; unknown means unknown.
- Do not use AI-generated numbers as source data.
- Existing centavo calculations and financial ledger remain deterministic and authoritative.

### Core 2 — Character Suggestion and Resource-Based Customization
Collect:
- character identity and franchise metadata;
- variant records categorized as Canon, Fan-art-inspired, or User-original;
- costume component taxonomy;
- component descriptions and permitted reference links;
- color descriptions only when sourced;
- construction difficulty evidence and context;
- component-to-material/tool mappings;
- licensed or permission-cleared images where required.

Important:
- Do not imply a fan-art design is official canon.
- Character records do not establish ownership of images.
- Keep exact/close/loose match definitions in a reviewed matching rubric.
- Preserve the user's stated character and confirmed choices.
- The knowledge base cannot determine inventory ownership or availability; query the authenticated inventory system.

### Core 3 — Attire Analysis and Materials Recommendation
Collect:
- fabric, foam, thermoplastic, adhesive, paint, and hardware specifications;
- thickness, flexibility, weight, finish, temperature, and compatibility properties where documented;
- manufacturer technical data sheets and safety documentation;
- construction techniques with prerequisites and limitations;
- component-to-material suitability examples.

Important:
- Keep units explicit and normalize only with traceable conversion rules.
- A material recommendation must consider construction method, intended use, user skill, and available tools.
- Do not infer safety from a material name or image.
- Require user confirmation before saving analyzed components.
- Voice transcripts must be shown to the user before saving.

### Core 4 — Build Approach and Dynamic Task Planning
Collect:
- Make/Buy/Alter/Commission decision examples;
- process templates for sewing, foam work, painting, finishing, and assembly;
- task dependency graphs;
- duration ranges with assumptions;
- skill/tool prerequisites;
- drying/curing/waiting steps when supported;
- synthetic delay and re-planning scenarios.

Important:
- Task duration estimates are estimates, not guarantees.
- Preserve the user's deadline and allow editing.
- AI recommendations do not silently create or complete tasks.
- Do not generate a schedule that violates task dependencies.

## 7. Collection and approval workflow

1. Define a field and intended use.
2. Find a candidate source.
3. Check authority, date, geographic relevance, license, and permission.
4. Register the source.
5. Extract a fact or create a structured record.
6. Attach source ID and exact source locator (page, section, URL fragment, or product document section).
7. Label the record as fact, estimate, observation, or expert judgment.
8. Add units, assumptions, uncertainty, and limitations.
9. Run schema and consistency checks.
10. Have a reviewer approve it.
11. Publish only approved records to the production retrieval index.
12. Version the dataset and retain a changelog.

## 8. RAG ingestion requirements

For each approved document:
- preserve original file and checksum;
- record title, author/publisher, publication date, access date, license, and source ID;
- extract text without removing tables/units/limitations;
- retain page/section locators;
- chunk by semantic section, not arbitrary character count alone;
- attach metadata to every chunk;
- exclude copyrighted content where indexing/embedding is not permitted;
- test retrieval against known questions;
- cite retrieved sources in generated answers where the product supports citations;
- re-index when a document is superseded or withdrawn.

Suggested metadata:
`document_id`, `source_id`, `title`, `publisher`, `published_at`, `accessed_at`, `license_status`, `permission_notes`, `core`, `topic`, `page_or_section`, `version`, `status`, `checksum`.

## 9. Quality assurance

Check:
- required fields present;
- source IDs resolve;
- URLs are valid and not fabricated;
- dates use ISO 8601;
- currency and units are explicit;
- duplicates are detected;
- contradictory values are flagged, not silently merged;
- estimates are not mislabeled as facts;
- deprecated sources are excluded from current recommendations;
- permissions allow the intended use;
- examples are not mistaken for verified records.

## 10. Security, privacy, and scope

Do not ingest:
- passwords, tokens, API keys, credentials;
- private user messages or transaction chats;
- personal account data;
- identifiable user photos without an approved lawful basis and explicit permission;
- private project records unless expressly approved for this purpose.

Do not add:
- body scanning or body measurement collection;
- photographic likeness generation;
- automated identity verification;
- AI analysis of transaction-scoped Marketplace chat;
- AI-generated social captions on behalf of users;
- payment/shipping/dispute functions that conflict with approved scope.

## 11. AI-credit policy

Collection, source registration, CSV/JSON validation, document text extraction, deterministic calculations, and mocked retrieval tests should be performed locally without live AI calls where technically possible.

Classify every test:
- TEST NOW — local/automated/synthetic/mocked and needed now;
- DEFER — useful acceptance test not needed to unblock development;
- RESERVE — live AI/provider test for final acceptance/demo;
- DO NOT TEST YET — incomplete dependency or unsafe/meaningless test.

Do not assume every API call is free. Confirm whether a test path reaches a paid model, transcription, image, or embedding endpoint. Embedding/indexing may also incur provider cost if hosted.

## 12. Definition of ready for production retrieval

A record/document is eligible only when:
- source is registered;
- rights/permission are checked;
- required fields and units are complete;
- limitations and uncertainty are stated;
- review is complete;
- status is `approved`;
- it does not conflict with system scope;
- it passes retrieval/evaluation checks.

## 13. Initial 30-day work plan

Week 1:
- create repository and source registry;
- finalize taxonomies and schemas;
- select 10 high-value source documents per core;
- do not ingest unlicensed content.

Week 2:
- populate first structured records;
- prioritize Core 2 character/variant/component and Core 3 material taxonomies;
- validate provenance and licenses.

Week 3:
- collect Core 1 price observations and Core 4 task templates;
- prepare evaluation cases;
- resolve duplicates and contradictions.

Week 4:
- run local retrieval and schema tests;
- review quality and coverage;
- approve only the records that meet the production criteria;
- create an ingestion report and versioned release.

The 30-day plan is a proposed schedule and may be adjusted to the actual project workload.
