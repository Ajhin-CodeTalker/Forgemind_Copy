# Final targeted remediation — November 13, 2026

Baselines: [four-core acceptance](SESSION-2026-11-13-FOUR-CORE-ACCEPTANCE.md) and [targeted gaps](SESSION-2026-11-13-ACCEPTANCE-GAPS.md). Existing passing results were reused. Work was restricted to costume vision, ranking evidence and the active image-consent declaration.

| Item | Status | Scope |
|---|---|---|
| Live image request → validated result → component review | VERIFIED COMPLETE | One authorized synthetic illustration, existing signed-in browser, real backend/provider; not a recognition-quality certification |
| Recognition quality / layered outfits | IMPLEMENTED BUT NOT FULLY TESTED | Four visible pieces returned; yellow head detail omitted; current image does not establish layered clothing performance; eight-case comparison remains open |
| Sourced price/tool ranking factors | VERIFIED COMPLETE | One scoped retail listing and one documented construction-method checklist; actual browser before/after results |
| Complete catalog cost/requirement coverage | PARTIALLY IMPLEMENTED | Unverified entries, other construction approaches and complete delivered costs remain Unknown |
| Consent checkbox — web | VERIFIED COMPLETE | Controlled native HTML checkbox; label, keyboard, gating, reset, decline and repeated-submit checks |
| Consent checkbox — Android/iOS | IMPLEMENTED BUT NOT FULLY TESTED | Shared native Pressable implementation and types checked; no device acceptance performed |

Full four-core recognition quality/catalog coverage is **not VERIFIED COMPLETE**. This supports a qualified demonstration of the tested flow, with the limitations below.

## 1–3. Image failure, provider and correction

Actual provider/model: **Groq / `qwen/qwen3.8-27b`**. The existing request used chat completions, a schema-bearing `response_format`, `strict:true`, one saved PNG/JPEG plus skill/tools, and a maximum 16,384 output tokens.

Previous observed failure: upstream HTTP 400 `json_validate_failed`, surfaced as HTTP 502 `invalid_response`. The failure occurred at the provider's structured-generation boundary, before an accepted result reached application validation. The previous safe logs do not identify a failing field or prove the provider's internal cause.

Local audit found closed objects, all declared properties required, valid primitive enums, arrays and nullable fields. [Groq's structured-output documentation](https://console.groq.com/docs/structured-outputs) lists this model as supporting strict mode; its [model documentation](https://console.groq.com/docs/model/qwen/qwen3.8-27b) lists image input and both JSON modes. Therefore **unsupported model/schema is not an established diagnosis**.

Small supported workaround, confined to `costume_analysis` requests containing an image:

- Use documented `response_format: {type:'json_object'}` and include the exact canonical schema in the system instruction.
- Use the model's documented instruct setting `reasoning_effort:'none'`, requesting JSON without reasoning/markdown.
- Retain `JSON.parse`, closed-schema validation and strict costume-domain validation. Invalid categories, missing/extra fields, invented monetary amounts and invalid material verification claims still fail. Unknown costs remain null.
- Text planning retains strict JSON Schema mode. Provider, model, credentials, consent, image decoding, limits and manual fallback were not replaced.
- Rejection logging remains structural: status, safe code, operation, format and whether bounded failed-generation JSON was parseable/root type. It never logs provider error text, image bytes, raw failed output, keys or prompts. No automatic retry was added.

This mitigates the observed strict-generation failure. It does not establish precisely why Groq's strict generator rejected the earlier request; a successful fallback must not be described as that diagnosis.

## 4–5. Controlled live result and component review

Exactly **one** live vision request was sent in this remediation task. It returned HTTP **200**, `available`, provider Groq, model `qwen/qwen3.8-27b`; application validators accepted it. Double invocation of the actual Send button handler dispatched one request.

Authorized reference: existing `forgemind-backend/docs/evidence/nov13-vision/full-body.png` (synthetic geometric artwork).

| Returned component | Category | Visible color | Returned confidence |
|---|---|---|---|
| Blue Tunic | top | Royal Blue | high |
| Black Trousers | bottom | Black | high |
| Black Boots | shoes | Black | high |
| Staff Prop | accessory | Light Brown; teal-blue detail | high |

Descriptions, observed/inferred detail separation, layering text and uncertainties were present. The yellow head detail was not returned as a component. The drawing does not demonstrate distinguishable clothing layers; no layered-recognition pass or accuracy improvement is claimed.

The real UI displayed the provider/model and proposal. After explicit **Add to draft review**, four AI proposals reached the existing component editor, preserving the original Simple MAKE piece. The five-piece list remains **unconfirmed** for review; analysis history contains the result and pieces retain AI details. Existing six scheduled tasks remained. No AI material proposal became an approved catalog recommendation.

Evidence: mobile `docs/evidence/functional-acceptance/final-live-vision.json`, `final-review-provenance.json`; workspace logs `final-live-vision.txt`, `final-live-vision-review.txt`.

An exploratory multipart-body substring assertion failed; its stored `flags:false` values are a failed capture assertion, not a missing-consent finding. The successful HTTP 200 passed the unchanged server guard that requires both `consent==='true'` and `characterArtOnly==='true'` before provider dispatch. No second paid request was made to repair that diagnostic assertion.

## 6–7. Ranking evidence and browser changes

Evidence is in the existing character specification registry, separate from the PostgreSQL materials approval catalog.

| Evidence | Source, accessed November 13, 2026 | Applicable scope / limitations |
|---|---|---|
| PHP 5,690 observed price; min=max=569,000 centavos | [Ubuy Philippines: FUN Costumes Sailor Moon, item 56832348](https://www.ubuy.com.ph/product/WTDMN0WW-sailor-moon-costume) | Size-M retail listing snapshot, not a market range or complete delivered cosplay cost. Shipping, customs, wig, footwear and alterations excluded; checkout/availability not guaranteed. |
| Box cutter, craft knife, rotary tool, heat gun | [Kamui Cosplay: Creating costumes with EVA foam](https://www.kamuicosplay.com/2017/10/09/foamcos/) | Published EVA armor/prop method. Craft knife corresponds to the article's precision/X-Acto knife; rotary tool generalizes its Dremel. Applying this general method to Cloud armor/props is explicitly labeled an inference, not a universal character requirement or complete workshop specification. |

The listed BUY option applies only when the user explicitly includes **buy costume** in project preferences. Above its base listing price, complete affordability remains `total_unknown`; below it, the option's known base price exceeds budget. No full-outfit price was invented. Legacy unsourced estimates remain excluded.

The tool checklist applies only to an explicitly selected **make eva foam** preference. Availability is user-provided, not independently verified. Buying a finished costume does not inherit these construction tools. Existing scoring weights were retained.

Actual browser project: `DISPOSABLE Acceptance Armor MAKE` (`proj-1794548243853-ndv9d9v4lna`), with no financial plan creation. Its declared budget changed from PHP 3,000 to PHP 7,000 for the comparison; source evidence did not write expenses or financial-ledger records.

- Sailor Moon score: **40 → 20** when comparing the PHP 5,690 BUY listing against PHP 3,000; **20 → 40** at PHP 7,000. Complete delivered cost remained visibly unknown.
- Final four-tool checklist: Cloud score **25 → 30** when the missing craft knife was added to the three already declared tools. The earlier exploratory three-tool checklist was expanded to include the source's precision knife; the final targeted test and browser evidence use all four tools.
- Naruto's unverified price remained Unknown. Character selection stayed unchanged throughout.
- Previously passed skill, inventory and confirmed-piece ranking results were reused, not replayed as a full suite.

Evidence: `final-ranking-*.json` under mobile functional-acceptance evidence; workspace logs `final-ranking-browser.txt`, `final-ranking-browser-continued.txt`, `final-ranking-tools-complete-browser.txt`. An early browser assertion matched a background project card; the corrected test scopes reads to the active recommendation panel. No catalog score was altered to satisfy an assertion.

## 8–9. Consent checkbox implementation and interaction

The active `CostumeIntelligencePanel` rendered a plain Checked/Not checked sentence; its other legacy photo modal already had a visual checkbox and was left alone. The active declaration now uses:

- Web: controlled native checkbox input and wrapping label, purple checked state, 26-pixel square, minimum 48-pixel row and system typography; browser Space/focus behavior.
- Native: controlled accessible Pressable, square border/checkmark, label and minimum 48-pixel row. Native testing remains outstanding.
- Wording: “I confirm that this is drawn character artwork and not a photograph of a real person.”
- A one-request consent gate closes synchronously on submission/decline, resets on a new request/reference/account and closes on unmount. Existing busy/duplicate guards remain. Checking alone does not submit.

Actual authenticated browser checks passed: initial unchecked; Send disabled; checkbox click; label click; Space toggle; Send enabled after checking; decline checked and unchecked; new-request reset; one dispatch under repeated Send events; post-success reset; manual fallback retained. No image was sent during the non-submission checks.

The real modal was visually inspected. Mobile-width screenshot `final-consent-checked.png` shows a visible purple square/checkmark, readable wrapping label, scrollable notice and reachable stacked Send/Decline buttons. A resize initially remounted the screen and closed the modal; the small-screen check reopened it before measurement. This is responsive web evidence, not a native-device result.

Logs: `final-consent-start.txt`, `final-consent-interactions.txt`, `final-consent-small-screen.txt`, `final-consent-post-send.txt`. Existing provider disclosure, retention notice, explicit Send permission, backend attestation checks and confirmation workflow remain.

## 10–12. Files, database and relevant regression evidence

Application files changed:

- Backend `src/ai/providers/groqProvider.ts`.
- Mobile `src/components/CostumeIntelligencePanel.tsx`, new `ArtworkDeclaration.tsx` and `ArtworkDeclaration.web.tsx`, `CharacterRecommendationsPanel.tsx`, `src/data/variantSpecifications.ts`, `src/utils/characterRecommendations.ts`.

New targeted tests: backend `tests/final-vision-remediation.test.ts` (four passing cases); mobile `scripts/test-final-ranking-evidence.mjs` (three unique cases pass across the initial and targeted corrected runs). Tests cover schema structure, image JSON mode with strict downstream checks, invalid outputs/no retries, unchanged strict text mode, scoped partial pricing, documented tool availability and unknown/future evidence. Mocked results were not counted as live recognition.

Backend typecheck passed. Targeted mobile semantic checks found zero diagnostics in changed files and 25 dependency diagnostics; the application is not claimed type-clean. The full historical suite, expense/deletion workflows and device tests were not rerun. No new dependencies, migrations, accounts, permissions or catalog approvals were added. Existing branches and dirty files were retained; no commit/push.

Database guard proof: twelve financial versions still retain PHP 2,000 actual spending; eleven DRAFT materials, zero approved, zero reviewers. Original task and ledger hashes match the earlier baseline. The original-project hash differs because two existing project aliases were already tombstoned at **15:16:48/15:16:51 Manila time**, before this remediation prompt attachment was created at **15:25:11**. This task issued no deletion requests and did not restore or alter those pre-task tombstones. See backend `docs/reports/final-remediation-database-proof.json`.

Writes in this task were confined to the two disposable test projects' briefing/review/context records. AI drafts did not overwrite confirmed pieces, task dates, expenses or account permissions. Price evidence is supplier information, not approval of a material entry.

## 13–14. Limits and manual continuation

1. Keep frontend 8081/backend 3000 and sign in with an existing account. In the disposable Simple MAKE project, inspect Attire & materials and its saved AI proposal/history. Open component review: original piece plus four draft proposals are available; review before confirming. Do not infer recognition quality from this single geometric drawing.
2. A future live request still needs a fresh declaration and explicit Send. Use only authorized character artwork. Stop after another provider failure; retain manual entry. Diagnose safely rather than retrying or accepting invalid output.
3. In the disposable Armor MAKE project's brief, compare preferences `buy costume` and `make eva foam`. With no financial plan overriding the declared budget, PHP 3,000 versus PHP 7,000 changes only the scoped Sailor listing comparison. Vary the four named tools to inspect Cloud's documented-method compatibility. Existing selection must remain unchanged. Other catalog costs stay Unknown.
4. Retail prices and selected sizes can change; recheck the linked source before purchase or refreshing evidence. Complete delivered prices and requirements for other approaches/variants are still unverified. Materials approval remains a separate authorized process.
5. Test the native checkbox on Android and iOS before native acceptance. Run the retained eight-case, visibility-aware image comparison before any accuracy-improvement or layered-recognition claim.
