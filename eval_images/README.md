# Evaluation manifest — corrected character split

November 1, 2026 (Asia/Manila). Phase 3: NOT RUN until manual labels exist.

manifest.csv references original image paths only. Female_3D_Model and
Male_3D_Model are excluded entirely. filename is a unique source-relative path;
type is the top-level source folder. No inferred content labels are supplied.

Splits are assigned by CHARACTER (the character-name folder), across all source
types and variants. Gojo and Luck are dev-only because of earlier demo/fixture
use. Any other character known to have been used for extraction tuning must also
remain dev-only. No other character currently has image files in this source,
so no untouched test character can be assigned or certified here.

| Character | Image count | Type | Split |
| --- | ---: | --- | --- |
| luck voltia - black clover | 6 | character_images | dev |
| luck voltia - black clover | 9 | cosplay_matches | dev |

Totals: 15 dev images / 1 dev character; 0 test images / 0 test characters.
The requested minimum of 2 untouched test characters CANNOT be met from these
files. Test has fewer than 6 images: it has zero.

Unused existing outfit images available to add: NONE. All 15 available outfit
images belong to Luck and are already included in dev. No custom_variant_refs
folder contains image files. Character folders inspected:

| Character | character_images | cosplay_matches | custom_variant_refs |
| --- | ---: | ---: | ---: |
| asta - black clover | 0 | 0 | 0 |
| gojo satoru - jujutsu kaisen | 0 | 0 | 0 |
| luck voltia - black clover | 6 | 9 | 0 |
| raiden shogun - genshin impact | 0 | 0 | 0 |
| spider-man - marvel | 0 | 0 | 0 |
| original character | 0 | 0 | 0 |
| makima - chainsaw man | 0 | 0 | 0 |
| veira - original character | 0 | 0 | 0 |
| zelda - breath of the wild | 0 | 0 | 0 |

Zero means no existing image found (a folder may be absent or contain only JSON).
These names are not claims of unused photos or untouched tuning status. To meet
the test requirement, additional real images from at least two characters with
confirmed unused tuning history must be supplied; none were invented here.

labels_template.csv has 15 rows with only filename populated. Every slot, color,
and style field is blank. Add rows for additional slots when labelling by hand.

RAN: CSV round-trip, exact template/manifest filename match, blank-field checks,
original path existence, one split per character, body-model exclusion, and
before/after file-list and SHA-256 checks across all 75 source files. All passed.
Nothing in chracters_datasets was moved, renamed, or edited. No extraction,
tuning, scoring, or accuracy evaluation was run. Phase 3 remains NOT RUN.

## Regenerate and check after adding test images

Use this layout (the first directory is the character identity):

    eval_images/test_pool/<character-name - series>/<optional-subfolders>/<image>.jpg

Use the same character-name spelling across source folders and the pool. The
checker compares names case/punctuation-insensitively and ignores a series suffix
introduced by " - ". Add other known tuned/demo characters to
`eval_images/dev_only_characters.txt`; Gojo and Luck are always dev-only.
No filesystem script can independently establish a character's tuning history.

From the workspace root, run in Windows PowerShell:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tools\check_eval_manifest.ps1

This is a process-only execution-policy setting; no machine policy is changed.
Every run regenerates manifest.csv and labels_template.csv, resetting all label
fields to blank. Preserve completed manual labels separately before rerunning.
Original source outfit images stay dev-only; test images come only from test_pool.
Body-model paths/names and renamed copies matching known source model-image
SHA-256 hashes are rejected. Unknown body renders cannot be classified by this
metadata check; do not put them into the pool.

The checker prints character/image-count/type/split and exits 1 unless test has
at least two characters and six images, with no character crossing splits and
no body-model image admitted. Rejected inputs are excluded and still cause a
failed check. Even a passing manifest check does not run extraction or evaluation.
Phase 3 stays NOT RUN. Current accepted state: Luck=15 dev; test=0.

Checker verification: manifest-check-tests.txt. Phase 0-2 implementation and web
acceptance are in wear-extracted-worktree on task/wear-extracted (7e58862).
