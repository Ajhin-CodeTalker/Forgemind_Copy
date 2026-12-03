# Wig rollback

Backup tag `backup-before-wig-rollback` points at the original HEAD, `58a0a79`. BASE is `8c0a18e`, the immediate parent of `4afc9af`. Its history includes `20806e6` (edit flow) and `92b33aa` (foreground color reading); `Light Blue` and `Slate Blue` remain in the color labels. No branch or historical commit was deleted.

Rollback commit: `133d072`.

## Restored files

Every file below existed at BASE and was restored using `git checkout 8c0a18e -- <file>`; its content after the rollback matches BASE. The before column describes the code at the backup tag.

| File | Before rollback | After rollback |
| --- | --- | --- |
| `src/utils/inventoryTemplateMatcher.ts` | Photo-feature wig ranking and confidence rules. | BASE name/tag and cutout-ratio matching. |
| `src/utils/projectLook.ts` | Item-analysis selection and cap fallback. | BASE project template and color lookup. |
| `src/components/DemoTemplateViewer.tsx` | Special white-cap attachment and geometry. | BASE template viewer; no special cap path. |
| `src/components/OwnedOutfitPanel.tsx` | First-display rescan, item-analysis picker and uncertainty chip. | BASE wear and preview flow. |
| `src/contexts/OwnedAttireContext.tsx` | Scan, local analysis save, rescan and template choice methods. | BASE item context. |
| `src/screens/cosplayer/OwnedItemDetail.tsx` | Item-analysis display, rescan and wig picker. | BASE item details; edit Save/Cancel and Change photo remain. |
| `src/services/readPhotoColor.web.ts` | Shared image loader and wig features. | BASE foreground color sampling. |
| `src/services/readPhotoColor.ts` | Wig-feature type added to native stub. | BASE color stub. |
| `src/utils/photoCutout.ts` | Added wig silhouette features. | BASE border mask and Lab color clustering. |
| `src/hooks/useOutfit.ts` | Added saved-choice argument to template updater. | BASE updater. |
| `src/utils/inventorySetStorage.ts` | Added item photo-analysis storage. | BASE set storage. |
| `src/types/owned-attire.ts` | Added `photo_analysis` field. | BASE item type. |
| `src/utils/__tests__/run-pure-logic-tests.mjs` | Added checks for the later wig-analysis and cap code. | BASE pure tests. |
| `src/utils/__tests__/tsconfig.pure.json` | Included the later wig helper modules. | BASE pure-test module list. |

These six files did not exist at BASE and were removed from the working tree and rollback commit: `src/utils/itemPhotoAnalysis.ts`, `src/utils/wigPhotoMatching.ts`, `src/services/analyzeInventoryPhoto.ts`, `src/services/loadPhotoImage.web.ts`, `src/services/readWigStyle.ts`, and `src/services/readWigStyle.web.ts`. Their contents remain in the backup tag and history. Existing device-local analysis records were not deleted; the restored code no longer reads them.

The 15 pure assertions added for the removed analysis helpers were removed: three analysis/selection checks, two body-specific cap checks, uncertain guess, pick surviving rescan, bun filtering, and seven color/candidate checks. No unrelated pure checks were removed. There were no remaining imports of the removed modules, so no additional import fix was required.

All existing documentation, color-label data, and the edit flow were retained. The special cap fallback and `Not sure, tap to check` chip were removed. No new default hairstyle was added. BASE itself still chooses a first available template when its name/shape clues produce no score; that pre-existing behavior is restored, and is not evidence that the selected hairstyle matches a photo.

To undo the code rollback, run `git revert 133d072`; alternatively restore individual files with `git checkout backup-before-wig-rollback -- <file>`. The report is a separate documentation commit.

## Checks

The pure suite reported 185 passed and one existing category-count failure. The single TypeScript run reported 293 errors. No browser, Playwright, screenshot, device, or visual hairstyle verification was run. Git comparison showed no source difference between the rollback and BASE; that verifies file contents, not the appearance of a rendered wig.
