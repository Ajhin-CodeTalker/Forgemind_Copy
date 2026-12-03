# Gemini adapter status

REVIEWED: src/ai/geminiConfig.json is the sole model configuration.
activeCandidate selects primary or fallback by changing one value; no automatic fallback.
Primary gemini-3.5-flash and fallback gemini-3.6-flash are both **unconfirmed**.
Keep that status until an authorized image test passes. Text preflight is insufficient.

REVIEWED: The illustration route constructs a hosted transport only when
FORGEMIND_VLM_ENABLED is exactly `true` and FORGEMIND_VLM_API_KEY is nonblank.
Default off returns vlm_not_configured. /health reports vlmEnabled beside
vlmKeyConfigured; neither proves model availability. Illustrations of fictional
characters only. No hosted request is authorized by this offline implementation task.

scripts/check-gemini-model.mjs is a manual real text-only generateContent preflight
using that adapter and environment-only key. Prepared but not run by the assistant.
No model output or error response bodies are logged. Only 429/503 trigger retries:
two maximum, 2s/4s exponential minimum, honoring Retry-After seconds or HTTP date.
Exhaustion returns service_busy. No other HTTP or transport/parse errors retry.

REVIEWED: GEMINI_MAX_CALLS in src/ai/geminiAdapter.ts is the single process cap,
currently 10 outbound attempts, including retries. All routers share the process
lock and budget; only offline tests inject isolated state. Busy/capped requests
return service_busy. The lock spans retries and response-body consumption.

REVIEWED: The request uses inline_data/mime_type with the original validated file
bytes, then text, and generationConfig.responseMimeType = application/json.
PHOTO_CLOTHING_PROMPT adds art-only, image-instruction isolation and real-photo
rejection to the existing single CLOTHING_ONLY_PROMPT schema description constant.
No schema field is sent. UNVERIFIED: responseJsonSchema (schema field name),
responseMimeType support and the supplied request shape against a live model.
Responses require STOP, no block signal, and valid JSON in the first part of the
first candidate, accepted by the unchanged attribute validator. Invalid content or
the real_person error marker returns vlm_invalid_response without body logging.

REVIEWED: Owner reports HTTP 404 NOT_FOUND for gemini-2.5-flash on this key on
5 November 2026; no provider verification was performed in this session.
Framework PDF skipped by the owner's task-only exception after python.exe failed
to launch. No Python repair, PATH change, system change or package installation.

Offline command: node node_modules/tsx/dist/cli.mjs tests/test_gemini_adapter.mts.
UNVERIFIED: Hosted/model availability, billing/terms gates, image accuracy and mobile
end-to-end behavior. No text preflight or backend startup performed.
