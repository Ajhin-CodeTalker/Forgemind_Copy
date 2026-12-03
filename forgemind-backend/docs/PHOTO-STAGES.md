# Illustration route: conflicts and implementation decisions

User precedence: existing repository schemas/contracts/tests win over the supplied sketch.
No legacy extraction/VLM schema, catalog status, mesh, layer offset or old resolver tier changed.

Stage 3: POST /api/outfit/fromphoto adds an independent response projection with the
requested nine names. Existing five-slot extraction is mapped (shoes -> footwear).
outer, dress, legwear, accessory remain null. Internal output is validated with the
existing validator; the entire new envelope additionally checks slots, catalog files,
body, fit status, colors, confidence, candidates, generator and tier/source pairing.

JPEG/PNG only: signature checked, bounded dimensions read, then full decode. Existing
VLM limit 1 MiB is stricter than shared upload limit 5 MiB and wins. No WebP decoder
exists, so WebP returns unsupported_type. Proposed new-route per-side bounds 256..4096
are isolated in PHOTO_POLICY; no legacy decoder behavior changes. Body errors use
invalid_image since the supplied list has no invalid_body code.

Multipart must first be parsed in bounded memory to expose flags. Parser errors are
handled after available flag checks; malformed/truncated streams can prevent later
fields from being available. No image decoding or key access occurs before flags.
All multipart field/file buffers are released; no disk storage. Route logs only generated
requestId/status/code. No default hosted transport exists; even a configured key cannot
cause a hosted call through the production route in this mock-only stage.

Stage 4: the new projection reuses existing rule resolution, then deterministically
ranks ready catalog entries within the same semantic slot/body. Existing string tiers
and five-slot resolver are unchanged. Projection uses A for supported rules/near-exact,
B for the existing fitted capri generator, C for nearest fallback. Unknown attributes
already represented by the unknown sentinel do not score. A single PHOTO_POLICY holds
confidence boundaries and near-exact threshold. Numeric confidence uses conservative
band lower bounds from categorical model labels, not calibrated probabilities.

Cape/flared coat have null files and blocked status for both bodies. No safe outer
candidate exists. Outer cannot be detected under the existing VLM schema; unsupported
raw slot/type values remain validator errors (route returns vlm_invalid_response),
not silently accepted. No accessory cape duplication or dress hiding can occur because
those slots remain null. Layer ordering metadata is documented; renderer offsets are
untouched and no claim is made that backend metadata implements viewer layering.

Unknown observation sentinel is unplaced with a Tier D unsupported note. The existing
schema cannot convey book/props/effects names: raw names fail strict validation.
Likewise malformed raw color/attribute values fail strict validation instead of being
silently dropped; the allowed unknown color sentinel is omitted and noted. Unavailable
or blocked candidates are excluded; if none remain, the response slot is null with a note.

Remaining limitations are explicit, not completed outer/WebP/viewer integration claims.
No hosted request until the user's exact IMAGE OK: <filename> authorization. Both model
candidates remain unconfirmed. No AI sibling changes, image viewing, installs or commits.

Stage 5: /health now includes vlmKeyConfigured on healthy, invalid-password and
unreachable-database responses. It is nonblank environment-key presence only, never
verification of key validity, model support, billing, or hosted readiness. Existing
DB-dependent statuses and checks are preserved. Cache-Control: no-store is added.
Health tests inject synthetic configuration and DB doubles; no real DB or hosted calls.

## Current-session verification

EXECUTED-AND-VERIFIED: all 11 offline npm test commands exited 0:
- test:vlm: 89
- test:resolver: 55
- test:extractor: 9
- test:image: 18
- test:moderation: 7
- test:moderation-data: 8
- test:rules: 18
- test:gemini-adapter: 7
- test:photo-route: 22 (loopback HTTP, synthetic images, injected model transport)
- test:photo-resolver: 25
- test:health: 9 (synthetic key-presence configuration and database doubles)
Total: 267. The existing 204 includes the 89 VLM checks; 63 added checks are separate.

EXECUTED-AND-VERIFIED: npm run typecheck, node --check scripts/check-gemini-model.mjs
and git diff --check passed after restoring an import still needed by startup.
The text-only preflight was syntax checked only, never executed.

UNVERIFIED: live backend startup, database integration, chat integration/E2E,
provider/model availability, image accuracy, mobile integration, outer placement,
dress hiding, WebP decoding and viewer layering. Chat suites require DB mutations
and real service calls, so were not run during this mock-only task. No npm test
umbrella or lint script exists. Historical test results are not current evidence.

No hosted requests, image viewing, dataset writes, dependency installs, commits,
pushes, merges, or user config changes were performed. Pre-existing changes retained.
