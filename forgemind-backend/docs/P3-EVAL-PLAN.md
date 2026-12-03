# P3 evaluation plan

PROPOSED, not executed. Allowed images: NONE supplied. No model inference or
provider upload has been approved. Do not use held-out, canonical-frozen, or dataset
images. Synthetic 2x2 PNG buffers used by unit tests are decoder fixtures only;
stub output is predetermined and cannot measure perception quality.

After provider/model approval, review its current official API, image limits,
timeouts, privacy/retention and terms. Implement its bounded HTTPS adapter only
after the user chooses. Ask separately for an explicit allowed image list and
per-image hosted consent before running inference. Record approved paths/hashes
and permission scope without copying images to this repository. Selection of a
provider does not authorize sending images.

On a separately approved evaluation set, obtain human clothing-only labels for
slot presence and the shared-vocabulary attributes. Score real photos and drawings
separately; document unknown/unsupported attributes and the five-slot limitation.
Do not identify people or characters. Keep test labels fixed, and do not tune on
protected holdouts. Preserve raw-output privacy: store counts, validation error
codes and timings rather than images or full model replies.

Run baseline deterministic extractor and candidate P3 pipeline on the same allowed
images under identical hardware conditions. Baseline has no semantic attribute
support: mark its attribute scores N/A rather than zero or inventing labels.
Report TP/FP/FN and precision/recall per slot, micro/macro aggregates, plus
unknown/abstention coverage. Attribute accuracy is exact agreement with human
labels on representable fields; unknown is not counted as a correct known label.
Report unsupported-field coverage (neckline/fit currently unknown-only) separately.
Color words are model suggestions, not masked pixel measurements (P6 deferred).

Report first-attempt valid-JSON rate and eventual rate after at most one retry;
count schema/vocabulary/size failures, timeouts and provider errors. Measure wall
seconds per image, including validation/retry, with median/p95, sample count and
hardware/model/version. Split results by resolver match/generate/approximate and
show uncertain/unsupported cases rather than hiding them. Do not infer accuracy
from unit tests, JSON validity, or catalog fit flags. Acceptance thresholds and any
promotion require user review of the measured comparison; no automatic deployment.
