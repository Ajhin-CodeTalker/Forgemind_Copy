# FORGE-WIGS D progress

2026-11-03. Branch task/wig-template. A/B/C retained. No push, merge, reset or deletion.

## D0 complete

Read handoff/report/progress/README, visual review, manifest, path/body config and AGENTS.md. Read required Expo v57 reference before code (installed Expo 58 unchanged).
Wig currently uses buildCostumePiece: body triangles selected by head region, offset surface, cached by body/style. Gradient two_tone remains procedural. Options originate in costumeStyles.json; selection/color use pieceStyles/pieceColors. resolveBone finds exact then sanitized skeleton bone names. Existing attachAccessory uses offsets; new world-frame attachment must instead use inverse head world times body world times authored GLB transform. Garments use caught cached promises and keep fallback until loaded.

Initial mobile status: deleted tools/diag_offshoulder.mjs and unrelated untracked diagnostics/evidence retained. AI files outside scope unchanged. Git safe.directory supplied per command, no global config change.

Next D1: configured manifest sync, ready assets only; six ready/four blocked. No blocked repairs.

D1 complete: sync copies six ready attempt-2 exports byte-for-byte, uses shared-relative paths, content-addressed filenames preserve existing GLBs. Generated Metro requires and ready metadata; four blocked excluded. Evidence docs/evidence/wig-app/sync.json. Re-run node tools/sync_wigs.mjs after readiness changes; no asset deletion. Next D2-D4 wiring.

D2 implemented: ready manifest options by body gender; presetId stored in pieceStyles.wigAsset, caught promise cache and procedural fallback until success. two_tone bypasses assets. Next D3 validation.
D3 implemented: inverse-world attachment through head.attach after placing in body frame; materials cloned/tinted and disposed independently; geometry shared. Failed attachment falls back. Next D4 validation.
D4 implemented: shader _sway weighted displacement; configured 1.5mm bounded sinusoid/damping/axis; cap/root zero. Default on, style toggle, AccessibilityInfo reduced motion; no allocations in updateWigSway. Live verification pending D5.

D3 validation attempt1 exposed cross-module Three instanceof Bone mismatch in Node ESM/CJS loader. Fix1 uses Three isBone marker in resolver. Raw failure retained runtime-wigs-retry.txt. Sandbox tsx account lookup failed first; rerun with approved escalation. D5 Expo 8097 started, 8081 untouched; typecheck running.

D2-D4 real GLB checks pass all six (runtime-wigs.json), world matrix error <1e-8 on transformed parent, tint/geometry ownership, 30s sway bound and rest. Typecheck 25, matching count baseline. D5 probe attempt1 blocked: R3F does not expose store on canvas. Added development-only request/capture event probe; no frame allocations. Raw first live results retained separately before retry.

D5 live fix2: 25s female long_straight timeout under concurrent compilation; retained live-final partial evidence, increased asset wait to 60s. live-verified PASS all six with zero app/browser errors, actual head/tint/weights/uniform samples, sway off/reduced motion, hide/show, procedural and two-tone. Regressions: runtime7/7 planning9/9 pure60/1 known category failure; typecheck25, added0/removed0 after UTF16 baseline decoding. Failure injection and screenshot review pending.
D6 located chracters_datasets/character_images via prior PHASE1_BLOCKERS notes; read-only inventory/contact sheets, images reviewed next. No generators or VERIFIED labels touched.

D5 forced bob fetch failures on both genders PASS: actual nonempty visible procedural mesh, body/canvas retained, zero app console/page errors; two browser-owned net::ERR_FAILED messages retained, no logging suppressed. All six live screenshots viewed directly: scalp seated, face visible, rough repeated locks; screenshot resolution does not certify triangle crossings. C numeric fit evidence remains the geometric gate.
D6 complete: six Luck images located and directly viewed; four other character folders empty. New UNVERIFIED/draft label mirror tools/wigs/labels/luck-voltia/wig_attributes.json, numeric values/parting unclear, per-attribute confidence; docs/wig_label_review.md updated. No source/VERIFIED edits or generation. Pillow absent: contact-sheet attempt failed, tool now emits hash inventory and originals reviewed directly. Final typecheck running after dev probe changes; next D5 close, D7 changelog/report/commits.

D5 complete live: all six normal and all six forced fetch failures PASS. summary.json verifies screenshots/source hashes and unchanged original blends/reference images. Normal zero app/network errors; forced zero app errors plus six separately recorded browser network errors. Direct visual-review.json records screenshot limits. Runtime7/7 planning9/9 pure60/known1 unchanged. Final post-probe typecheck still running (initial D check25 added0/removed0).
D7 report/changelog written; source/data committed separately. Next: finish final typecheck comparison, commit evidence/docs, final git audit. Native untested.

Final typecheck complete: 25 diagnostics vs25; added0/removed0 (typecheck-final.txt, typecheck-comparison.json). D0-D7 complete within this turn. All six live/failure rows verified; originals unchanged. D7 final source/evidence/docs commits next; no remaining implementation step. Native untested; strict all-console-zero impossible for deliberately aborted browser fetches, six browser-owned errors explicitly retained. Only this task's Expo8097 process stopped after verification; 8081 never targeted.
