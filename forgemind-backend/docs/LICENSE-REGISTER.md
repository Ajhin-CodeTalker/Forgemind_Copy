# Model license register - AI-ENV-1

EXECUTED-VERIFIED: inspected on 7 November 2026: model lock, existing artifact sizes, source/config references, and upstream sources linked below. Sizes are bytes. No AI files were edited or models downloaded. UNVERIFIED marks missing provenance, terms or inference evidence.

## Locked extraction models

| Name | Version | Source | License | Size |
| --- | --- | --- | --- | --- |
| MediaPipe pose_landmarker_lite | float16/1 | [Pinned weights](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task), [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf) | Apache-2.0 | 5,777,746 |
| openai/clip-vit-base-patch32 | 3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268 | [Pinned repository](https://huggingface.co/openai/clip-vit-base-patch32/tree/3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268), [license](https://github.com/openai/CLIP/blob/main/LICENSE) | MIT | 605,247,071 weights; 608,863,580 locked total |
| mattmdjaga/segformer_b2_clothes | 584abc1e1d260e23c0fc627c5217a09b2b461046 | [Pinned repository](https://huggingface.co/mattmdjaga/segformer_b2_clothes/tree/584abc1e1d260e23c0fc627c5217a09b2b461046), [model card](https://huggingface.co/mattmdjaga/segformer_b2_clothes), [license](https://github.com/NVlabs/SegFormer/blob/master/LICENSE) | NVIDIA Source Code License for SegFormer; non-commercial | 109,493,236 weights; 109,495,234 locked total |

EXECUTED-VERIFIED: table versions and totals come from `../forgemind-ai/models.lock`; local weight sizes were inspected. Totals include configuration/tokenizer files. Pose model card states Apache-2.0; CLIP license states MIT.

EXECUTED-VERIFIED warning: **SegFormer is non-commercial.** Its model card is labeled `other` and links the NVIDIA license. Section 3.3 restricts use to non-commercial research or evaluation. [NVIDIA license](https://github.com/NVlabs/SegFormer/blob/master/LICENSE).

## Hosted configuration

| Name | Version | Source | License | Size | Status |
| --- | --- | --- | --- | --- | --- |
| Gemini primary | gemini-3.5-flash | `src/ai/geminiConfig.json`; [provider terms](https://ai.google.dev/gemini-api/terms) | Proprietary hosted service; account-specific terms UNVERIFIED | N/A: hosted | EXECUTED-VERIFIED: configured ID and real text answer OK. UNVERIFIED: image success, immutable provider revision. |
| Gemini candidate | gemini-3.6-flash | Same config/provider | Proprietary hosted service; account-specific terms UNVERIFIED | N/A: hosted | EXECUTED-VERIFIED: configured ID. UNVERIFIED: availability/inference. |
| Legacy OpenAI vision | gpt-4-vision-preview | `../forgemind-ai/ai_config.json`, `src/photo_categorizer.py` in AI folder; [provider terms](https://openai.com/policies/service-terms/) | Proprietary hosted service; account-specific terms UNVERIFIED | N/A: hosted | EXECUTED-VERIFIED: source reference. UNVERIFIED: availability/inference. |
| Legacy OpenAI transcription | whisper-1 | `../forgemind-ai/ai_config.json`, `src/transcriber.py` in AI folder; same provider terms | Proprietary hosted API, distinct from downloadable Whisper weights | N/A: hosted | EXECUTED-VERIFIED: source reference. UNVERIFIED: inference/account-specific terms. |

## Existing local trained artifacts

EXECUTED-VERIFIED: these existing files were inventoried without deserializing pickle/joblib. All paths below are relative to `forgemind-ai`. Current `ai_config.json` selects rule matching and words-only screening; presence does not prove active use.

| Name | Version | Source | License | Size |
| --- | --- | --- | --- | --- |
| Attire matcher | matcher_v1 filename; training revision UNVERIFIED | `models/matcher_v1.joblib`; `scripts/train_matcher.py` | UNVERIFIED: project artifact/training-data rights | 396,329 |
| Marketplace LR screener | marketplace_screener_lr filename; training revision UNVERIFIED | `models/marketplace_screener_lr.joblib`; `scripts/train_screener_classifier.py` | UNVERIFIED: project artifact/training-data rights | 6,485,435 |
| Clean classifier | classifier_clean filename; training revision UNVERIFIED | `models/marketplace_moderation/classifier_clean.pkl`; `moderation/model.py` loader | UNVERIFIED | 80,863 |
| Hate classifier | classifier_hate filename; training revision UNVERIFIED | `models/marketplace_moderation/classifier_hate.pkl`; same loader | UNVERIFIED | 80,863 |
| Vulgar classifier | classifier_vulgar filename; training revision UNVERIFIED | `models/marketplace_moderation/classifier_vulgar.pkl`; same loader | UNVERIFIED | 80,863 |
| Vectorizer (supporting artifact) | vectorizer filename; training revision UNVERIFIED | `models/marketplace_moderation/vectorizer.pkl`; same loader | UNVERIFIED | 335,388 |

EXECUTED-VERIFIED: filenames, sizes and loader references above were read locally. UNVERIFIED: immutable training revisions, dataset permissions, redistribution/commercial approval and trained-model license declarations.

## Framework candidates; not installed by AI-ENV-1

| Name | Version | Source | License | Size |
| --- | --- | --- | --- | --- |
| Anime tagger SmilingWolf/wd-swinv2-tagger-v3 | v3 family; no project-pinned revision | [Upstream model card](https://huggingface.co/SmilingWolf/wd-swinv2-tagger-v3) | Apache-2.0 per upstream card | UNVERIFIED: no pinned artifact measured |
| rembg isnet-anime | No project-pinned checkpoint | Framework P2; [upstream](https://github.com/danielgatis/rembg) | UNVERIFIED: checkpoint-specific terms | UNVERIFIED: no artifact measured |
| rembg u2net_human_seg | No project-pinned checkpoint | Framework P2; same upstream | UNVERIFIED: checkpoint-specific terms | UNVERIFIED: no artifact measured |
| SAM 2 | No project-pinned checkpoint | Framework P4; [upstream](https://github.com/facebookresearch/sam2) | UNVERIFIED here: framework records Apache-2.0, no checkpoint selected | UNVERIFIED: no artifact measured |

EXECUTED-VERIFIED warning: **the anime tagger was trained on Danbooru images.** Its upstream card explicitly names that training provenance and labels the model Apache-2.0. The model license does not establish rights to copy the underlying artwork. [Upstream card](https://huggingface.co/SmilingWolf/wd-swinv2-tagger-v3).

UNVERIFIED: planned model integration/inference and any unknown sizes or checkpoint-specific licenses. No candidate was downloaded to complete this register.
