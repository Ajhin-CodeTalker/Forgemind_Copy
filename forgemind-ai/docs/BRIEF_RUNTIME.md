# Brief image extraction runtime

November 2, 2026 (Asia/Manila). Windows / PowerShell.

Use `.venv`, the measured working environment. `venv` currently lacks extraction packages; the parent `..\venv` path does not exist. No reinstall was necessary. Existing cached models were loaded and inferred on CPU; CUDA is unavailable.

```powershell
# In forgemind-ai. Network needed only when artifacts are missing.
.\.venv\Scripts\python.exe scripts\fetch_models.py
# Verify cached SHA-256/size without network:
.\.venv\Scripts\python.exe scripts\fetch_models.py --check-only
# Start with offline flags, including warned fallback for missing models:
.\scripts\start_reference.ps1
```

`models.lock` pins source revisions/URLs, SHA-256, sizes and licenses. Hashes are observed from existing upstream cache files, not invented. SegFormer is copied from the existing upstream snapshot rather than locally reserialized weights. `FORGEMIND_MODEL_CACHE` or `fetch_models.py --cache <path>` selects another cache; runtime never downloads. Missing/corrupt models appear in `/api/health` with per-model reasons; service still starts and fallback bands stay Low. Do not use the legacy unpinned download scripts to reproduce this manifest.

Dataset resolution: `FORGEMIND_DS_CHARACTERS` / `FORGEMIND_DS_MATCHES`, then ignored `dataset_paths.json` with `characters` / `matches` keys, then the two provided Drive-export directory names under `chracters_datasets`. Missing directories report a clear error. No originals are modified. The exports have 2,517 images across many characters, not Luck only. Matches is not verified paired ground truth. Four older Luck regression fixtures are excluded from split, tuning and metrics.

Open `tools\label_helper.html` locally; select an export photo, enter its exact relative path from split.json, annotate manually and export labels.csv. No upload/network. `tools\labels_template.csv` has blank fields for all 2,517 export photos and six slots each. No labels have been filled by the agent.

```powershell
.\.venv\Scripts\python.exe scripts\eval_extraction.py `
  --split '..\wear-extracted-worktree\docs\evidence\dataset-audit\split.json' `
  --labels '.\tools\labels.csv' `
  --out '..\wear-extracted-worktree\docs\evidence\ai-eval'
```

The evaluator validates split membership and human annotator fields before inference. It compares rule baseline and models on the same labeled photos, separately by DEV/HELD-OUT. Presence is operationalized as nonempty color output because the pipeline has no independent presence head. Color uses CIE76 dE; style uses exact extracted vocabulary; band calibration reports presence agreement and sample counts. No labels means NOT RUN, not fabricated metrics. Current HELD-OUT n=0; no generalization claim is available. No DEV calibration or training has been performed.

Evidence and current limits: sibling `wear-extracted-worktree/docs/AI_COMPONENTS.md` and `docs/evidence/brief-runtime/OBSERVATIONS.md`. Four model-backed web regression fixtures, 29 checks, zero preview inventory/worn writes; separate skirt replay is not live inference. Colored simple shapes only, not exact replicas. Phone NOT RUN.
