# Dataset preparation and recognition target

REVIEWED: Local raw data is not automatically training data, a runtime knowledge base, or evidence of accuracy. Preparation artifacts are in docs/evidence/DATA-AI-UI-1/prepared/.

## What is ready

EXECUTED-VERIFIED: Completed the three missing Fashionpedia parquet shards and checked all eight files against the public source sizes and SHA-256 hashes. Official validation annotations contain 46 clothing/part categories, 294 attributes, 1,158 images and 8,781 annotations. The downloaded images and their source terms are distinct from the CC BY 4.0 annotation/ontology licence. See download-verification.json and fashionpedia-vocabulary.json.

EXECUTED-VERIFIED: Inventory snapshot: 17 collection folders, 159,227 files. It includes repositories, models, documents and partial files; it is not an example count. Found 5,758 exact duplicate groups among same normalized filename/size candidates, then confirmed by SHA-256. Perceptually similar images and differently named copies were not exhaustively compared. No duplicates deleted. The duplicate marketplace shard is identical. Full paths/hashes are in prepared/manifest.json.

EXECUTED-VERIFIED: Exported all 300 matching pairs into prepared/pairs-review.csv. All source labels were empty. No human labels were fabricated and the source CSV was not modified. Exported empty construction-review.csv and supplier-prices.csv templates. These do not create or approve catalog materials.

## Fill the review worksheet

1. Open pairs-review.csv with your review tool. Work on this copy, not the raw source file.
2. For each pair, compare the actual owned item with the stated costume variant and piece. A score or character biography alone is not enough evidence.
3. Choose label: exact, close, loose or none. Record your real reviewer ID, label_source=human and review_status=confirmed. Keep uncertain rows unconfirmed and add review_notes.
4. Keep related character variants and duplicates in the same split_group. Do not put near-identical examples in both training and testing.
5. At least 100 reviewed pairs are required by the current training gate. They also need multiple classes and at least two separate groups. This is a minimum pipeline rule, not a claim that 100 labels is enough for good generalization.

REVIEWED: Command from workspace root after review:

    forgemind-ai/.venv/Scripts/python.exe forgemind-ai/scripts/train_matcher.py --labels docs/evidence/DATA-AI-UI-1/prepared/pairs-review.csv

The default output is models/candidates/matcher_reviewed.joblib. Existing active/candidate models are protected against overwrite. No deployment is automatic. --bootstrap is an explicit rule-copy experiment, not independently learned ground truth, and uses a separate candidate filename. Training on today's zero reviewed rows is refused.

EXECUTED-VERIFIED LIMIT: Importing the existing scikit-learn ensemble dependencies fails because Windows Application Control blocks _liblinear. No package was installed and no operating-system policy was changed. Actual candidate training remains unverified even after labels become available; this environment issue must be resolved through the owner's normal environment support process. Dataset preparation/scoring tests do not require that training dependency.

## Measure the 75?85% target

1. Prepare a separate set of at least 20 permitted cosplay reference images with at least 50 visible pieces. These are preliminary minimums for this task, not statistical proof of general accuracy.
2. Have an independent person label what is actually visible. Use specific piece names and explicit acceptable aliases. Do not copy the AI answer into the expected labels. Record image SHA-256 hashes and reviewer provenance in recognition-test-template.json. Keep training images/duplicates out.
3. Collect permitted inference results separately. This session made no external AI calls. Predictions use {images:[{image_sha256,pieces:[{name}]}]}.
4. Run score_attire_recognition.py LABELS.json PREDICTIONS.json --output NEW-RESULT.json.
5. Precision measures how many returned pieces are supported. Recall measures how many expected visible pieces were found. Invented/duplicate pieces count as false positives; missing pieces and missing image predictions count as misses. Repeated garments are matched one-to-one using the reviewed names/aliases.
6. The preliminary gate requires at least 75% precision AND recall, not just one attractive average. 85% is the stretch target. Larger representative tests and per-category/domain reporting are still needed. Material usefulness needs a crafter review; a drawing cannot establish exact fabric or price.

EXECUTED-VERIFIED: recognition-status.json correctly reports NOT_RUN, null metrics, target_met=false for the empty review template. Unit-test examples are synthetic and do not establish model accuracy.

## Sources and restrictions

REVIEWED: Source links checked 16 November 2026:

- https://github.com/cvdfoundation/fashionpedia ? original images/annotation schema and download links.
- https://fashionpedia.github.io/home/data_license.html ? CC BY 4.0 annotation/ontology terms; source image rights remain separate.
- https://huggingface.co/datasets/detection-datasets/fashionpedia/tree/main/data ? shard list, sizes and public LFS hashes.

Other collections remain UNVERIFIED for runtime indexing until their source, licence, schema and domain suitability are established. Do not execute downloaded repositories, load downloaded checkpoints, or treat metadata repositories as complete training sets merely because they are present. The existing working models were retained.

## Completed official annotation downloads

EXECUTED-VERIFIED: Official training annotations also completed after resumable retries: 542193045 bytes, 45623 images, 333401 annotations. Both train and validation JSON parse successfully; local SHA-256 hashes and source URLs are in docs/evidence/DATA-AI-UI-1/annotation-verification.json. These are dataset download/parse checks, not model recognition scores. One unused 84,790,269-byte retry partial is retained, ignored by Git and not used for training. No original file or duplicate was deleted.
