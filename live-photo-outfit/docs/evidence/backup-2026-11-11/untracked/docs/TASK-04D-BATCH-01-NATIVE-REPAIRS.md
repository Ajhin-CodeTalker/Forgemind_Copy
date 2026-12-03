# Task 04D — Batch 01 native repairs

2026-11-10, Asia/Manila. **Batch 1 implemented and automatically checked. Physical Android and iPhone acceptance NOT RUN.**

Only the two approved application files and this explicitly requested report were edited for this batch. Existing work, including later Task 06 files visible in the workspace, was preserved. This report does not attribute that work to Batch 1.

## Root causes and fixes

### 1. Browser-only garment diagnostic

`src/components/BlenderGarmentLoader.tsx` checked only whether `window` existed before constructing and dispatching a browser event. React Native can expose `window` without browser event APIs.

The diagnostic now requires development mode, `Platform.OS === 'web'`, an existing window, callable `window.dispatchEvent`, and callable `CustomEvent`. Supported browsers still receive `forge:garment-loaded` with the same `{ file }` detail after the original `onLoad`. Android and iOS skip this diagnostic even if a window-like object exists. Loading, caching, scene delivery, cancellation, rendering and fallback logic were not changed.

### 2. Recorded-audio file access and cleanup

`src/screens/cosplayer/VoiceEntryScreen.tsx` called `getInfoAsync` from the root `expo-file-system` export. Installed `src/legacyWarnings.ts` explicitly throws for that export. Installed `legacy.ts` re-exports the supported implementation from `src/legacy`; its `FileInfo` union distinguishes missing files from existing files.

The screen now dynamically imports **`expo-file-system/legacy`**, checks existence, directory status, nonzero size and URI, then reads the validated URI. Empty blobs and lookup/read errors retain an error and typed fallback; rejected backend responses keep their existing error handling. Transcribing state resets in `finally`. The existing request endpoint, recording preset and transcription workflow were retained; no AI integration was added or called during testing.

The screen already contained typed-entry state and handlers but did not render them or its error message. It now displays the error, a Type your entry action, a multiline input, Save typed entry and Cancel editing using those existing handlers. This makes the promised fallback reachable within the approved file. Typed values still require the existing Continue action before submission.

Web microphone streams are tracked and stopped after recording, on startup failure and on unmount, including a stream obtained after unmount. The stop listener is installed before stopping the web recorder. Native audio mode exits recording on stop/failure/unmount and is enabled again for another recording. A busy ref guards overlapping start/stop operations; pending preparation checks mounting before recording. The installed `useAudioRecorder` hook owns native recorder release on unmount; no second manual release was added. Installed iOS `sharedObjectWillRelease` stops active recording, and the Android recorder has its native cleanup implementation. These are source findings, not device cleanup certification.

## Exact files changed for this batch

1. `src/components/BlenderGarmentLoader.tsx`
2. `src/screens/cosplayer/VoiceEntryScreen.tsx`
3. `docs/TASK-04D-BATCH-01-NATIVE-REPAIRS.md` — this requested report.

No supporting application/test file was added. The targeted harness and generated check output were kept in the Windows temporary directory to respect the approved repository file boundary.

## Commands and verification

Executed from `forgemind-mobile`:

```powershell
node (Join-Path $env:TEMP 'forgemind-task04d-targeted.cjs')
node --test scripts/test-foundation.mjs scripts/test-foundation-ui.mjs scripts/test-budget-guidance.mjs scripts/test-planning-briefs.mjs scripts/test-reference-reviews.mjs scripts/test-local-ai-consent.mjs scripts/test-web-linking.mjs
$env:FORGEMIND_UI_EVIDENCE_DIR = Join-Path $env:TEMP 'forgemind-task04d-batch01'
node scripts/task04b-typecheck.cjs
node scripts/task04b-compare-types.cjs
git -c safe.directory='<absolute mobile repository path>' diff --check -- src/components/BlenderGarmentLoader.tsx src/screens/cosplayer/VoiceEntryScreen.tsx
```

Additional read-only commands inspected `AGENTS.md`, the two source files, installed FileSystem types/implementation, the audio hook and native cleanup source. A Node SHA256/existence comparison against `docs/evidence/ios-compatibility-inventory.json` verified unchanged package/configuration files. The required versioned Expo documentation was consulted at https://docs.expo.dev/versions/v57.0.0/; installed source supplied the exact API evidence.

### Targeted harness: 44 PASS

The temporary Node/TypeScript/VM harness transpiles the actual two source files in memory. It records React hook state and renders element descriptions, exposes actual screen callbacks only in memory, and supplies platform/native/network stubs. Unexpected module imports fail. No real microphone, audio upload, model or backend is used.

| Platform | Executed checks | Result | Actual device |
|---|---|---|---|
| Android branch | 13 audio/fallback/cleanup checks plus five garment-event cases | 18 PASS | NOT RUN |
| iOS branch | Same independent platform branch matrix | 18 PASS | NOT RUN |
| Web branch | Three stream-cleanup cases plus five garment-event cases | 8 PASS | No live browser/physical microphone run |

Audio cases per native platform: valid file; missing file; rendered fallback button; typed fallback submission; directory; zero-length file; lookup exception; read exception; empty blob; backend rejection; stop/reset audio mode; preparation failure cleanup; unmount mode reset. Garment cases per platform: complete browser API, missing dispatch, missing constructor, absent window and production mode. Every case retains scene delivery; only development web with both APIs emits the original diagnostic and payload.

The initial temporary harness had CRLF instrumentation and state-index mistakes; those harness errors were corrected before the complete 44-check pass. No application changes were made to satisfy those harness mistakes. This harness verifies callback behavior under stubs, not native module execution, actual GLB appearance or browser integration.

### Existing regressions: 104 PASS, zero failures

Foundation logic/screen callbacks, budget guidance, planning briefs, reference reviews, local image consent and web linking passed using the existing command above. Existing module-type warnings did not cause failures. No package configuration was changed to suppress them.

### Full TypeScript comparison

The completed no-emit run took **177.186 seconds**, exited **2**, and produced **50 diagnostics**, against baseline **50**. Full comparison reports:

```json
{
  "baseline_count": 50,
  "current_count": 50,
  "added": [],
  "removed": [],
  "exact_added": [],
  "exact_removed": [],
  "location_changes": []
}
```

The comparison includes full normalized messages, file, code and multiplicity, with exact line/column comparisons separately. TypeScript remains failing on its established baseline; the comparison passes. An early comparison read the still-running compiler's partial output and was discarded; the result above was obtained after completed status was present.

Temporary local evidence: `%TEMP%/forgemind-task04d-targeted.cjs`, `%TEMP%/forgemind-task04d-batch01/targeted-tests.txt`, `typecheck.txt`, `typecheck-status.json` and `typecheck-comparison.json`. These are local temporary artifacts, not durable repository evidence. The final results are recorded here. The approved source diff passed whitespace checking.

## Remaining issues and device acceptance

- **Android physical phone: NOT RUN.** Test repeated record/stop, microphone denial, leaving while recording/preparing, interruption, failed file access and typed Continue in the existing Expo Go setup. Confirm microphone indication stops and another recording works.
- **iPhone: NOT RUN.** Run the same cases on a compatible iPhone client, including audio-session behavior, permissions and leaving/reopening the screen. No iPhone acceptance is claimed.
- **Web live browser:** the original event name/detail are verified under a browser-shaped VM stub; live browser event delivery, real microphone permissions and codec behavior still need acceptance. Existing web recording format choices were preserved.
- The previously audited Expo Audio version mismatch remains unresolved. No package alignment was authorized in Batch 1. Native file URI-to-Blob behavior, upload transport and actual transcription availability remain device/service acceptance concerns.
- Existing voice-screen mock wording and unrelated UI/business logic remain outside this repair. No image processing, consent changes or Task 06/provider work was undertaken here.

## Protected scope and stop point

**No packages installed/upgraded; no package, build configuration, environment, database schema or migration changed. Migration 031 remains unapplied.** `package.json`, `package-lock.json`, `app.json` and `metro.config.js` match the audit hashes; absent EAS/app-config alternatives remain absent. No database command, prebuild, signing, service action, commit or push was performed for this batch.

Shared Expo architecture and Android behavior were retained. Batch 1 stops here for review. Batch 2 and other compatibility work are not started or authorized by this report.
