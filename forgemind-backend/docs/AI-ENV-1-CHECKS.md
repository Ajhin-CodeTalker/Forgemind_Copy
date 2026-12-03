# AI-ENV-1 follow-up checks - 7 November 2026

EXECUTED-VERIFIED: the 13 baseline backend offline suites passed **437 tests, 0 failed**. All commands ran from `forgemind-backend`. These tests use pure logic or mocked providers/in-memory stores; loopback HTTP tests are included. No hosted model request, database integration suite, migration or schema change was run in this follow-up.

| Command | Passed | Failed |
| --- | ---: | ---: |
| npm.cmd run test:planning | 50 | 0 |
| npm.cmd run test:moderation | 7 | 0 |
| npm.cmd run test:moderation-data | 8 | 0 |
| npm.cmd run test:rules | 18 | 0 |
| npm.cmd run test:image | 18 | 0 |
| npm.cmd run test:extractor | 9 | 0 |
| npm.cmd run test:resolver | 55 | 0 |
| npm.cmd run test:vlm | 125 | 0 |
| npm.cmd run test:gemini-adapter | 12 | 0 |
| npm.cmd run test:photo-route | 55 | 0 |
| npm.cmd run test:photo-resolver | 26 | 0 |
| npm.cmd run test:health | 36 | 0 |
| npm.cmd run test:learning | 18 | 0 |
| **Baseline total** | **437** | **0** |

EXECUTED-VERIFIED: supplemental `ts-node tests/flow1-validation.test.ts` passed 21 validations and `node tests/flow1-script-cleanup.test.cjs` passed 2 scenarios with fake pools. These are separate from the 437 baseline (460 reported checks/scenarios combined). Raw command output: [backend offline log](AI-ENV-1-backend-offline.txt).

EXECUTED-VERIFIED: Python **81 passed, 0 failed, 0 skipped** in 65.68 seconds, matching the stated 81 baseline. Command from the workspace root:

```powershell
$env:PYTHONDONTWRITEBYTECODE='1'
$env:HF_HUB_OFFLINE='1'
$env:TRANSFORMERS_OFFLINE='1'
$env:HF_HUB_DISABLE_TELEMETRY='1'
$testTemp = Join-Path $env:TEMP ('ai-env-1-pytest-' + [guid]::NewGuid().ToString('N'))
& .\forgemind-ai\.venv\Scripts\python.exe -B -m pytest .\forgemind-ai\tests -p no:cacheprovider --basetemp $testTemp -q
```

EXECUTED-VERIFIED: tests were run with pytest caching disabled, bytecode writes disabled (also inherited by child Python processes), and temporary outputs outside the AI folder. `forgemind-ai` was not edited. Existing local fixture images/models used by tests were not sent to a hosted service. Raw output: [Python test log](AI-ENV-1-python-tests.txt).

EXECUTED-VERIFIED: from `forgemind-mobile`, `./node_modules/.bin/tsc.cmd --noEmit --pretty false` exited **2** and produced **50 `error TS` diagnostics**. Raw compiler output is saved at the explicitly requested `forgemind-mobile/docs/baselines/tsc-2026-11-07.txt`. This matches the previously documented count of 50; exact diagnostic identity against the older run is UNVERIFIED. No TypeScript source was changed to hide errors.

EXECUTED-VERIFIED: added `LICENSE-REGISTER.md`, including locked model revisions/sizes, existing local artifacts, hosted references, planned candidates, and the requested provenance warnings. Unknown licenses/versions/sizes are marked UNVERIFIED instead of guessed.

EXECUTED-VERIFIED: updated the existing backend `.env.example` to 26 setting names, each with a one-line comment and no values. Settings were derived from source references and a names-only comparison to local `.env`; no credential value was copied or printed. Optional settings should be omitted from real `.env` unless deliberately configured, since empty numeric fields can override defaults.

UNVERIFIED: a fresh environment installation, successful hosted image processing, full app/device flow, and commercial/redistribution approval for artifacts with unknown rights. The earlier real Gemini text proof remains documented in `AI-ENV-1.md`; these offline runs do not extend it.
