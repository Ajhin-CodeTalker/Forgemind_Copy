NEXT STEP: Smoke-test reference toggle On/Off and reload in both owner projects, and verify Wig2/Wig4/Eula. Then continue Step 3: implement set detection/review, local fallback and two-tone; test Street Wear and F1?F4 in the correct account, and complete the requested wig checks. Project analysis regression remains pending. One consented Wig2 provider check succeeded, so do not repeat it unnecessarily.

# WEAR-HAIR-2

## Step 1 ? template catalog (2026-11-23 11:19 Monday, Asia/Manila)

EXECUTED-VERIFIED: Inventoried 694 female/male mobile manifest entries and 32 separate backend resolver entries. Mobile and live-photo-outfit manifest IDs and hashes match. Checked listed paths and documented matcher eligibility and color behavior in TEMPLATE-CATALOG.md. Web export passed. No templates were added.

REVIEWED: Requested asset gaps are based on IDs and tags; geometry, rig fit and independent two-tone tint are UNVERIFIED. Files under forgemind-ai/chracters_datasets are not imported by the mobile inventory matcher.

## Step 2 ? reference trace (REVIEWED; fix pending)

`src/components/OwnedOutfitPanel.tsx:86` selects a confirmed or saved review and `:249` disables the reference switch unless the review is confirmed. `src/utils/projectLook.ts:24` and `:60` skip unconfirmed reviews; `:67` only takes the first alternative for a hair descriptor, so a descriptor-less tie yields no entry. `src/utils/inventoryTemplateMatcher.ts:64` deliberately returns a null template on tied hair scores. `src/components/DemoTemplateViewer.tsx:59` receives only assembled entries and `:89` applies their supplied color; if no entry was assembled, it receives no hair to render. `projectLook.ts:63` currently considers saved component colors but does not implement the requested full color priority from name/notes. Actual saved state in the two specified projects remains UNVERIFIED.


## Step 2 ? reference-only mapping (2026-11-23 11:42 Monday, Asia/Manila)

EXECUTED-VERIFIED: Added a reference-only category guard, explicit mappings and named color priority. The unconfirmed switch and reference assembly now allow preview when the toggle is on. Six synthetic pieces passed for both body manifests; an unconfirmed On/Off assembly check and the existing scanned-hair priority test passed. Expo web export passed and the browser home page loaded without a page error. The shared inventory matcher and its tie behavior were not edited.

UNVERIFIED: The two owner projects, toggle reload, actual rendered colors and Wig2/Wig4/Eula were not exercised in the available Nell automation profile. The older test-project-look.ts has two failing cases: its synthetic catalog is based on a now-null spiky tie and it expects cloak/inventory replacement semantics that differ from the requested guarded reference overlay. It was not modified or claimed as passing. Step 3 has not started.


## Step 3a ? one provider check (2026-11-23, Asia/Manila)

EXECUTED-VERIFIED: In the available Nell profile, Street Wear was absent from inventory. With the owner-authorized per-send dialog, one request using Wig2 returned HTTP 200 from /api/outfit/item-photo: category wig, red #A52B19, shoulder-length, short textured bob with side braid, no tip. The UI displayed the suggestion and three alternatives. This establishes one successful request, not accuracy: the owner expected a short red wig and the returned shoulder-length description differs. No Gemini call was made. UNVERIFIED: Street Wear, fixture results, other wig checks and Project analysis regression.

## Owner hand-check follow-up (2026-11-23)

BLOCKED: The two owner projects' local account storage was not available in this session. Actual review, outfit and On/Off entries were not read; the six-piece synthetic fixture cannot establish their shape. A's cause and B's review presence and rendered wig remain unverified. The reference overlay in projectLook explicitly deletes worn entries of each matching group before adding reference entries; unmatched reference components leave worn entries in place. The switch is disabled when the selected review is null, including a load error; it no longer requires confirmation. Added a no-review explanation, suppressed while loading or on read error. Step 3 remains paused pending owner checks.

## Step 2 owner-export fixes (2026-11-23)

EXECUTED-VERIFIED: The reference matcher was checked against the supplied project A review and both manifests; the requested six template/color results passed. The rebuilt project-look tests passed (five tests); web export passed and a clean headless browser rendered the privacy screen. The tests exercise saved toggle serialization, auto vest repair, conflicting hair selection, reference overlay and the consistent Sample5 selection.

REVIEWED: Project-context recovery supports confirmed server records, but the provided exports contain no authenticated backend session, so the existence of a server review for project B was not determined. Reference links use the project link or a unique locally linked brief. Automatic selection repairs preserve user selections; active hair records are reconciled against the worn piece, with the last stored active record used when no worn piece identifies one. Older records contain no wear timestamps, so chronology cannot be established if multiple active records disagree.

UNVERIFIED: Actual owner project rendering, linked review availability in the owner's running app, toggle interaction and reload in the UI, Android/iOS device acceptance, and project B backend review presence. Step 3 remains paused.

## Orphaned vest selection (2026-11-23)

EXECUTED-VERIFIED: On load, hidden orphan selections and a vest in the skirt slot are retained but disabled. The exact exported selection passes the off/on regression, and all six project-look tests and web export pass. Owner confirmed the reference hair, trousers, shoes, toggle reload and wig Wear before this fix.

UNVERIFIED: Owner hand-check of the empty worn list and cream reference shirt after this fix; Android and iOS device rendering.
