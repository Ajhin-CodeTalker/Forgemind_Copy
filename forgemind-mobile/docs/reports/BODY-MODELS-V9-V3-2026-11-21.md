# Body models V9 / V3 — 2026-11-21

EXECUTED-VERIFIED: Installed male V9 SHA-256 32ED295E1F3C5986C686E09C2DFBC10DD7E11ADFC33CD84686FEACD9FE2791F4 and JSON-pruned female V3 SHA-256 A3A894FF3199914E8EC32441E0085CA713EAB9FEF94BE3AAE08EF713CFA17D79. V2 originals retained; backups and hashes are in docs/evidence/body-v9-v3/body-phase-backup and pre-change. Female V3 contract differs from V2 only in body_node Body -> Body.001. Male V9 contract is identical to male V2.

REVIEWED: BodyModel resolves getActiveBodyAsset; V2CostumeDemo resolves getCostumeBodyAsset and recognizes the runtime-sanitized Body001. Blender utilities forge_body_preview.py and forge_new_garments.py look up contract body_node as a Blender object name. Runtime scene uses the actual loader-sanitized name, not contract body_node.

EXECUTED-VERIFIED: Both installed GLBs pass node tools/glb_inspect.js and node tools/verify_skeleton.js against their new contracts (four commands, exit 0). node tools/test_attach_module.mjs exit 0, 99 pass. npm run test:cores exit 1, 84 pass / 8 fail (baseline 84 / 8). npm run test:pure exit 1, 183 pass / 1 fail (baseline 183 / 1). npx expo export --platform web --output-dir docs/evidence/body-v9-v3/web-export exit 0; exported body SHA-256 values equal installed source values.

EXECUTED-VERIFIED: Existing ready garment inside-vertex and gap probes plus wig head-parent probes are recorded per piece in docs/evidence/body-v9-v3/existing-fit-probes.json. These probes do not certify visual or animated fit; wig geometric gap and inside-vertex checks were not performed. No manifest was changed.

REVIEWED: src/data/bodyProfile.generated.json still records V2 filenames; the only src occurrence found for bodyProfile is a commented reference. Other historical tools still refer to V2. No active body selector references V2 filenames.

UNVERIFIED: Device rendering and animated fit, complete garment/wig fit certification, and iOS acceptance. No device was run, no new non-body assets installed, no source dataset edited, no commits or pushes.

EXECUTED-VERIFIED: The successful web export was moved intact to ../body-v9-v3-web-export-2026-11-21 after the export, because the Expo TypeScript configuration includes JavaScript and the generated bundle caused a typecheck heap exhaustion. The initial typecheck reported 598 diagnostics when TypeScript backup copies were included; the next exhausted the default Node heap (exit 134). The backups were renamed to .backup without altering contents.

EXECUTED-VERIFIED: After moving the generated export outside the mobile repository, npx tsc --noEmit exited 2 with 570 diagnostics (reported baseline 262). No diagnostics were emitted for the touched src files. A same-state before/after diagnostic comparison was not captured, so zero new diagnostics cannot be established. Logs: docs/evidence/body-v9-v3/tsc-body-phase-relocated.log.
