"""Trains a light text classifier for the marketplace screener's second layer.

    python forgemind-ai/scripts/train_screener_classifier.py

WHY THIS EXISTS
The screener's first layer is a term list. It cannot tell that a listing is
undesirable without using any of the words on its list. This model is the smallest
thing that can: TF-IDF over the text, then logistic regression. It exists to answer
one question, which is whether a second layer is worth wiring into the backend at
all. It is deliberately NOT wired in. The backend's second-layer hook stays a no-op.

WHAT IT READS
The labeled set built by forgemind-backend/scripts/build-moderation-data.ts:
forgemind-backend/data/labeled_listings.jsonl, one {text, label} object per line.
Regenerate that file before running this; the script refuses to run without it.

WHAT IT PRINTS
Row counts, precision, recall and the confusion matrix. Never a row body, never a
term, never a per-class vocabulary. A model report that quotes examples is a report
that republishes the corpus it was trained on.

WHAT IT WRITES
forgemind-ai/models/marketplace_screener_lr.joblib: the fitted pipeline plus the
split seed and the metrics, so the run can be reproduced exactly.
"""

import json
import os
import sys

from joblib import dump
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LABELED_PATH = os.path.join(REPO_ROOT, "forgemind-backend", "data", "labeled_listings.jsonl")
MODEL_PATH = os.path.join(REPO_ROOT, "forgemind-ai", "models", "marketplace_screener_lr.joblib")

TEST_SIZE = 0.2
RANDOM_STATE = 42

# The gate from the task: nothing is trained until both classes are properly sized.
MIN_ROWS = 500
MIN_ROWS_PER_CLASS = 100


def load_rows(path):
    texts = []
    labels = []
    with open(path, "r", encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            texts.append(row["text"])
            labels.append(1 if row["label"] == "blocked" else 0)
    return texts, labels


def build_pipeline():
    return Pipeline(
        [
            (
                "tfidf",
                TfidfVectorizer(
                    lowercase=True,
                    strip_accents="unicode",
                    ngram_range=(1, 2),
                    min_df=5,
                    max_df=0.9,
                    sublinear_tf=True,
                ),
            ),
            (
                "clf",
                LogisticRegression(
                    C=4.0,
                    max_iter=2000,
                    class_weight="balanced",
                    solver="liblinear",
                ),
            ),
        ]
    )


def main():
    if not os.path.exists(LABELED_PATH):
        print("labeled set not found: run forgemind-backend/scripts/build-moderation-data.ts first")
        return 1

    texts, labels = load_rows(LABELED_PATH)
    blocked = sum(labels)
    allowed = len(labels) - blocked

    print(f"rows total={len(labels)} blocked={blocked} allowed={allowed}")

    if len(labels) < MIN_ROWS or blocked < MIN_ROWS_PER_CLASS or allowed < MIN_ROWS_PER_CLASS:
        print(
            f"skipped rows_below_{MIN_ROWS}={len(labels) < MIN_ROWS} "
            f"blocked_below_{MIN_ROWS_PER_CLASS}={blocked < MIN_ROWS_PER_CLASS} "
            f"allowed_below_{MIN_ROWS_PER_CLASS}={allowed < MIN_ROWS_PER_CLASS}"
        )
        return 0

    train_texts, test_texts, train_labels, test_labels = train_test_split(
        texts, labels, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=labels
    )

    pipeline = build_pipeline()
    pipeline.fit(train_texts, train_labels)
    predicted = pipeline.predict(test_texts)

    precision, recall, _, _ = precision_recall_fscore_support(
        test_labels, predicted, average="binary", zero_division=0
    )
    tn, fp, fn, tp = confusion_matrix(test_labels, predicted, labels=[0, 1]).ravel()

    print(f"split train={len(train_labels)} test={len(test_labels)} test_fraction={TEST_SIZE} seed={RANDOM_STATE}")
    print(f"test confusion_matrix allowed_allowed={tn} allowed_blocked={fp} blocked_allowed={fn} blocked_blocked={tp}")
    print(f"test precision={precision * 100:.2f}% recall={recall * 100:.2f}%")
    print(
        f"test features={len(pipeline.named_steps['tfidf'].vocabulary_)} "
        f"blocked_recall={tp / (tp + fn) * 100:.2f}% allowed_recall={tn / (tn + fp) * 100:.2f}%"
    )

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    dump(
        {
            "pipeline": pipeline,
            "test_size": TEST_SIZE,
            "random_state": RANDOM_STATE,
            "precision": float(precision),
            "recall": float(recall),
            "confusion_matrix": {
                "allowed_allowed": int(tn),
                "allowed_blocked": int(fp),
                "blocked_allowed": int(fn),
                "blocked_blocked": int(tp),
            },
            "rows": len(labels),
        },
        MODEL_PATH,
    )
    print(f"summary saved={os.path.relpath(MODEL_PATH, REPO_ROOT)} precision={precision * 100:.2f}% recall={recall * 100:.2f}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())