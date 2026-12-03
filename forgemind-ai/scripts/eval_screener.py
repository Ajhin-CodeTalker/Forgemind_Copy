"""Evaluates the marketplace screener model with threshold sweep.

    python forgemind-ai/scripts/eval_screener.py

WHAT IT DOES
Loads the trained screener model and test data, sweeps through decision thresholds,
and prints a table showing precision, recall, and wrongly-blocked count at each
threshold. Shows which threshold matches the word list's wrongly-blocked count (582).

WHAT IT READS
- forgemind-ai/models/marketplace_screener_lr.joblib (trained model)
- forgemind-backend/data/labeled_listings.jsonl (test data, same split as training)

WHAT IT PRINTS
Table: threshold | precision | recall | wrongly_blocked
Highlights the threshold where wrongly_blocked = 582 (word list baseline)
"""

import json
import os
import sys
import numpy as np
from joblib import load
from sklearn.metrics import precision_recall_fscore_support

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_PATH = os.path.join(REPO_ROOT, "forgemind-ai", "models", "marketplace_screener_lr.joblib")
LABELED_PATH = os.path.join(REPO_ROOT, "forgemind-backend", "data", "labeled_listings.jsonl")

# From screener.ts comment: word list wrongly blocks 582
WORD_LIST_WRONGLY_BLOCKED = 582

def load_test_data(model_data):
    """Load the same test split used during training"""
    texts = []
    labels = []
    
    with open(LABELED_PATH, "r", encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            texts.append(row["text"])
            labels.append(1 if row["label"] == "blocked" else 0)
    
    # Use the same split parameters from training
    from sklearn.model_selection import train_test_split
    test_size = model_data.get('test_size', 0.2)
    random_state = model_data.get('random_state', 42)
    
    _, test_texts, _, test_labels = train_test_split(
        texts, labels, test_size=test_size, random_state=random_state, stratify=labels
    )
    
    return test_texts, test_labels


def evaluate_at_threshold(pipeline, test_texts, test_labels, threshold):
    """Evaluate model at a specific decision threshold"""
    # Get probability of blocked class (class 1)
    proba = pipeline.predict_proba(test_texts)
    blocked_proba = proba[:, 1]
    
    # Apply threshold
    predictions = (blocked_proba >= threshold).astype(int)
    
    # Calculate metrics
    # True positives: correctly identified blocked
    # False positives: wrongly blocked (allowed labeled as blocked)
    # False negatives: missed blocked (blocked labeled as allowed)
    # True negatives: correctly identified allowed
    
    tp = np.sum((predictions == 1) & (np.array(test_labels) == 1))
    fp = np.sum((predictions == 1) & (np.array(test_labels) == 0))  # wrongly blocked
    fn = np.sum((predictions == 0) & (np.array(test_labels) == 1))
    tn = np.sum((predictions == 0) & (np.array(test_labels) == 0))
    
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    wrongly_blocked = fp
    
    return {
        'precision': precision,
        'recall': recall,
        'wrongly_blocked': wrongly_blocked,
        'tp': tp,
        'fp': fp,
        'fn': fn,
        'tn': tn
    }


def main():
    if not os.path.exists(MODEL_PATH):
        print(f"ERROR: Model not found at {MODEL_PATH}")
        print("Run train_screener_classifier.py first")
        return 1
    
    if not os.path.exists(LABELED_PATH):
        print(f"ERROR: Labeled data not found at {LABELED_PATH}")
        print("Run forgemind-backend/scripts/build-moderation-data.ts first")
        return 1
    
    print("Loading model and test data...")
    model_data = load(MODEL_PATH)
    pipeline = model_data['pipeline']
    
    test_texts, test_labels = load_test_data(model_data)
    
    blocked_count = sum(test_labels)
    allowed_count = len(test_labels) - blocked_count
    
    print(f"\nTest set: {len(test_labels)} rows ({blocked_count} blocked, {allowed_count} allowed)")
    print(f"Word list baseline: wrongly blocks {WORD_LIST_WRONGLY_BLOCKED} listings")
    print("\nThreshold sweep:")
    print("=" * 80)
    print(f"{'Threshold':>10} | {'Precision':>10} | {'Recall':>10} | {'Wrongly Blocked':>16} | {'Note':>20}")
    print("-" * 80)
    
    # Sweep thresholds from 0.3 to 0.9
    thresholds = np.arange(0.3, 0.91, 0.05)
    target_threshold = None
    
    for threshold in thresholds:
        metrics = evaluate_at_threshold(pipeline, test_texts, test_labels, threshold)
        
        note = ""
        # Check if this threshold matches the word list's wrongly-blocked count
        if abs(metrics['wrongly_blocked'] - WORD_LIST_WRONGLY_BLOCKED) <= 10:  # within 10
            note = "← NEAR WORD LIST"
            if target_threshold is None:
                target_threshold = threshold
        
        print(
            f"{threshold:>10.2f} | "
            f"{metrics['precision']*100:>9.2f}% | "
            f"{metrics['recall']*100:>9.2f}% | "
            f"{metrics['wrongly_blocked']:>16} | "
            f"{note:>20}"
        )
    
    print("=" * 80)
    
    # Show model performance at default threshold (0.5)
    print("\nDefault threshold (0.5) performance:")
    default_metrics = evaluate_at_threshold(pipeline, test_texts, test_labels, 0.5)
    print(f"  Precision: {default_metrics['precision']*100:.2f}%")
    print(f"  Recall: {default_metrics['recall']*100:.2f}%")
    print(f"  Wrongly blocked: {default_metrics['wrongly_blocked']}")
    print(f"  True positives (caught): {default_metrics['tp']}")
    print(f"  False negatives (missed): {default_metrics['fn']}")
    
    if target_threshold:
        print(f"\nAt threshold {target_threshold:.2f} (near word list's wrongly-blocked count):")
        target_metrics = evaluate_at_threshold(pipeline, test_texts, test_labels, target_threshold)
        print(f"  Model recall: {target_metrics['recall']*100:.2f}%")
        print(f"  Model catches {target_metrics['tp']} vs word list catches ~{int(blocked_count * 0.4825)}")
        print(f"  (Word list recall from screener.ts: 48.25%)")
    
    print("\nSUMMARY:")
    print(f"  Word list: 48.25% recall, {WORD_LIST_WRONGLY_BLOCKED} wrongly blocked")
    print(f"  Model @ 0.5: {default_metrics['recall']*100:.2f}% recall, {default_metrics['wrongly_blocked']} wrongly blocked")
    if target_threshold:
        print(f"  Model @ {target_threshold:.2f}: {target_metrics['recall']*100:.2f}% recall, {target_metrics['wrongly_blocked']} wrongly blocked")
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
