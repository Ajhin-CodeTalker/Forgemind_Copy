# Wig regression changes

## Cause and history

`git diff --stat dfb61da HEAD` for the six requested paths, before this fix, showed 6 files changed, 148 insertions and 47 deletions. The relevant history was `92b33aa`, `4afc9af`, `ad69b46`, `4e54c4c`, `f055e91`, `a028bd8`, and `14a6c4b`.

The first change that could stop the previously shown hairstyle was **4afc9af**: `src/utils/inventoryTemplateMatcher.ts` replaced name/shape matching with photo-feature ranking that returns no hair match when features are absent, and `src/utils/projectLook.ts` stopped using an automatically saved template. **a028bd8** then required `photo_analysis` for worn hair, so old items without it had no entry. **14a6c4b** added the cap and a literal white fallback in `wornHairChoice`; its project lookup also let an automatic selection's color suppress the inventory color. The cap was shifted by 0.95 m without reducing its height. These are code-path findings; the precise cause and scan result for the user's real wig were not observed.

## Trace and possible causes

The worn item is found in `src/components/OwnedOutfitPanel.tsx:265`; a missing or empty analysis initiates `rescanPhoto`, which calls `analyzeInventoryPhoto` and saves the merged result at `src/contexts/OwnedAttireContext.tsx:422-429`. `src/services/analyzeInventoryPhoto.ts:15-27` samples colors, calls the style service, builds up to three template scores and a method, and returns empty colors/candidates when inputs fail. The actual template, color, method and saved record of the user's wig are **unknown**: no account item was accessed. `src/utils/projectLook.ts:30-32,48-67` passes the chosen catalog entry and color to `DemoTemplateViewer`; `src/components/DemoTemplateViewer.tsx:62-106` loads and tints it. The old cap and white branches were introduced by `14a6c4b` in `src/utils/itemPhotoAnalysis.ts`; the current cap decision is at `src/utils/itemPhotoAnalysis.ts:22-37` and `src/utils/projectLook.ts:32`.

1. **CORS caused this specific failure: unknown.** Both prior readers already set `crossOrigin = 'anonymous'`; a read-only request to `/` on localhost:3000 with origin localhost:8082 returned 404 with `Access-Control-Allow-Origin: http://localhost:8082`. This does not prove that the actual photo endpoint permits pixel reads. The new loader retries using a CORS fetch/blob; it cannot bypass a server that denies CORS.
2. **The first scan never finishes or returns nothing: possible, not proved.** The cap is shown while scanning. The style request can take up to 50 seconds; categorization uses a fetch without its own timeout. Sampling and style errors are caught, and empty results can be saved. The user's actual request was not observed.
3. **Consent/categorization blocks wig recognition: yes, for new or photo-changed items when categorization is unavailable or declined; no for a rescan of an item already typed wig.** The analyzer uses `other` when categorization fails unless `knownWig` is set; rescan supplies that flag. First-display scan now retries once when saved analysis has no choice or candidates.
4. **A cap can be chosen despite ranked candidates: yes, in 14a6c4b if a saved user key was unavailable for the body, because that key masked the candidate list.** A usable top-ranked candidate already worked when no invalid user key was present. The new helper searches the choice then ranked candidates against the body catalog. A cap remains necessary if no candidate is available for that body.

## Changes

| File | Before | Now | Commit |
| --- | --- | --- | --- |
| `src/utils/itemPhotoAnalysis.ts` | Invalid saved key masked candidates; missing color became white. | Selects a usable choice or ranked candidate; converts inventory color names and hex, uses user/sample/item color, and marks unknown gray. | `c0ddd56` |
| `src/utils/projectLook.ts` | Automatic color could be treated as a user color. | Passes inventory color separately from explicitly selected color. | `c0ddd56` |
| `src/components/OwnedOutfitPanel.tsx` | Chip did not include item color; empty analysis prevented retry. | Chip uses the same color sources; empty analysis gets one retry per panel session. | `c0ddd56` |
| `src/services/loadPhotoImage.web.ts`, `readPhotoColor.web.ts`, `readWigStyle.web.ts` | Each reader loaded a CORS image directly. | Shared CORS image loader retries as a fetched blob; inventory color is the fallback on failure. | `c0ddd56` |
| `src/components/DemoTemplateViewer.tsx` | Full-height legacy cap was shifted up. | Only the cap is compressed and positioned near the head top using V9/V3 contract heights. Placement is not visually verified. | `c0ddd56` |
| `src/utils/__tests__/run-pure-logic-tests.mjs` | No named inventory color or invalid-choice/candidate checks. | Adds seven color and candidate checks. | `c0ddd56` |

| Wig situation | Before this fix | After this fix |
| --- | --- | --- |
| Scan works and confident | Top candidate drawn if available. | Top available candidate drawn. |
| Scan works and not confident | Top candidate drawn if available, unless an unavailable saved key masks it. | Top available candidate drawn with review message. |
| Color sample fails | Inventory color could be skipped; unknown became white. | User color, then inventory name/hex; unknown is gray and marked. |
| No candidates | Cap; white if color was not resolved. | Cap, tinted with available user/sample/item color; gray if unknown. |
| User pick | Available pick overrides scan and survives merge. | Same; if unavailable on this body, tries ranked candidates. |

Changed functions/rules: `wornHairChoice` selects usable ranked entries and resolves color names/priority; `projectLook` distinguishes manual from automatic color; `OwnedOutfitContent` retries empty scans once and supplies the chip's color inputs; new `loadPhotoImage` centralizes CORS image/blob loading and both web readers use it; `TemplateAttachment` compresses/repositions only cap assets; seven pure assertions exercise the changed rules. No function was removed. `mergePhotoAnalysis` continues to preserve the user's template.

To undo the code and test changes together, run `git revert c0ddd56`. For a selective undo, revert the specific file hunks listed above and preserve unrelated changes. This report and the status/changelog entry are a separate documentation commit and can be reverted by its own commit ID.

## Verification and limits

EXECUTED-VERIFIED: `npm.cmd run test:pure` reported **200 passes, 1 failure** (the existing category-count assertion). New checks passed for Blue-Gray on sample failure, gray/unknown labeling, user color priority, uncertain candidate before cap, cap with no candidates, and an unavailable choice followed by a valid candidate. Existing checks passed for preserving a selection across a merge and rejecting Bun_top without a bun. These are pure-function checks, not a viewer test.

The single TypeScript run reported **293 errors**. After it started, the first-display empty-analysis retry guard was edited; the final guard was not rerun through TypeScript. No browser, Playwright, screenshots, user's account, photo endpoint, actual scan, rendered male/female body, or cap eye-clearance check was run. Geometry values are an estimate from the models' head contracts, not proof of fit. Tests do not establish that a network or asset-loading failure can never leave a wig invisible.
