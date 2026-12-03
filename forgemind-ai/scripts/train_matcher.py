"""
Train learned matcher model
Reads labeled CSV, trains classifier, saves model, prints accuracy vs rule baseline
"""

import sys
import argparse
import hashlib
import csv
import json
from pathlib import Path
from typing import List, Dict, Tuple
import joblib



def load_labeled_pairs(csv_path: Path) -> Tuple[List[List[float]], List[str], List[Dict]]:
    """Load labeled pairs from CSV and extract features + labels"""
    features = []
    labels = []
    rows = []
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            label = row.get('label', '').strip()
            labeler_id = row.get('labeler_id', '').strip()
            
            # Only independently reviewed labels qualify as human evidence.
            if not label or not labeler_id or row.get('label_source') != 'human' or row.get('review_status') != 'confirmed':
                continue
            
            # Validate label
            if label not in ['exact', 'close', 'loose', 'none']:
                continue
            
            # Extract features
            feature_vec = [
                float(row.get('color_similarity', 0)),
                float(row.get('keyword_overlap', 0)),
                float(row.get('category_match', 0)),
                float(row.get('slot_match', 0))
            ]
            
            features.append(feature_vec)
            labels.append(label)
            rows.append(row)
    
    return features, labels, rows


def rule_scorer_predict(features: List[List[float]]) -> List[str]:
    """Rule-based scorer predictions (mimic attire_matcher logic)"""
    predictions = []
    
    for feat in features:
        color_sim, keyword_overlap, category_match, slot_match = feat
        
        # Same weights as attire_matcher
        score = (color_sim * 0.7) + (keyword_overlap * 0.2) + (category_match * 0.1)
        
        # Map score to label (same thresholds as _score_to_confidence)
        if score >= 0.9:
            pred = 'exact'
        elif score >= 0.75:
            pred = 'close'
        elif score >= 0.6:
            pred = 'loose'
        else:
            pred = 'none'
        
        predictions.append(pred)
    
    return predictions


def generate_pseudo_labels(features: List[List[float]]) -> List[str]:
    """Generate pseudo-labels using rule scorer for bootstrap mode"""
    return rule_scorer_predict(features)


def main():
    base_path = Path(__file__).parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--labels', type=Path, default=base_path / 'datasets' / 'labels' / 'pairs_to_label.csv')
    parser.add_argument('--bootstrap', action='store_true', help='Explicit rule-copy experiment only; never evidence of learning')
    parser.add_argument('--output', type=Path, default=base_path / 'models' / 'candidates' / 'matcher_reviewed.joblib')
    args = parser.parse_args()
    csv_path = args.labels
    model_output = args.output
    active_model = (base_path / 'models' / 'matcher_v1.joblib').resolve()
    if model_output.resolve() == active_model or model_output.exists() or model_output.with_suffix('.json').exists():
        print('Refusing to overwrite an active or existing model. Choose a new candidate output.')
        return 2
    
    print("=" * 60)
    print("ForgeMind AI - Matcher Training")
    print("=" * 60)
    
    # Check if CSV exists
    if not csv_path.exists():
        print(f"ERROR: {csv_path} not found!")
        print("Run make_pairs.py first to generate the pairs CSV.")
        return 1
    
    # Load labeled pairs
    print(f"Loading pairs from {csv_path}...")
    features, labels, rows = load_labeled_pairs(csv_path)
    
    human_label_count = len(labels)
    print(f"Found {human_label_count} labeled pairs")
    
    # Check if bootstrap mode needed
    bootstrap_mode = args.bootstrap
    if human_label_count < 100 and not bootstrap_mode:
        print("NOT TRAINED: need at least 100 confirmed human labels with labeler_id and label_source=human. Use the review worksheet.")
        print("Existing models are unchanged. --bootstrap is an explicit experiment only.")
        return 2
    if bootstrap_mode and model_output.name == "matcher_reviewed.joblib":
        model_output = model_output.with_name("matcher_bootstrap_experiment.joblib")
        if model_output.exists() or model_output.with_suffix(".json").exists():
            print("Refusing to overwrite an existing bootstrap experiment.")
            return 2
    
    if bootstrap_mode:
        print()
        print("!" * 60)
        print("BOOTSTRAP MODE ACTIVATED")
        print("!" * 60)
        print(f"Only {human_label_count} human labels found (need 100+)")
        print("Training on rule-scorer pseudo-labels to get pipeline working.")
        print("THIS IS NOT EVIDENCE OF IMPROVED PERFORMANCE.")
        print("Replace with real human labels for valid evaluation.")
        print("!" * 60)
        print()
        
        # Load all pairs (including unlabeled) for bootstrap
        all_features = []
        all_rows = []
        
        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                feature_vec = [
                    float(row.get('color_similarity', 0)),
                    float(row.get('keyword_overlap', 0)),
                    float(row.get('category_match', 0)),
                    float(row.get('slot_match', 0))
                ]
                all_features.append(feature_vec)
                all_rows.append(row)
        
        # Generate pseudo-labels
        print(f"Generating pseudo-labels for {len(all_features)} pairs...")
        pseudo_labels = generate_pseudo_labels(all_features)
        
        features = all_features
        labels = pseudo_labels
        rows = all_rows
        print(f"Bootstrap dataset size: {len(features)} pairs")
    
    # Check minimum data
    if len(features) < 20:
        print(f"ERROR: Not enough data to train ({len(features)} samples)")
        print("Need at least 20 samples")
        return 1
    
    # Load optional training dependencies only after labels pass the gate.
    try:
        from sklearn.ensemble import GradientBoostingClassifier
        from sklearn.model_selection import GroupShuffleSplit
        from sklearn.metrics import accuracy_score, classification_report
    except ImportError:
        print('NOT TRAINED: existing scikit-learn dependencies are unavailable or incompatible. No package was installed.')
        return 2

    # Split train/test
    print("Splitting train/test (80/20)...")
    groups = [row.get('split_group') or row.get('variant_slug') or '' for row in rows]
    if any(not group for group in groups) or len(set(groups)) < 2:
        print('NOT TRAINED: at least two character/variant split groups are needed.')
        return 2
    if len(set(labels)) < 2:
        print('NOT TRAINED: at least two reviewed label classes are needed.')
        return 2
    splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train_ids, test_ids = next(splitter.split(features, labels, groups=groups))
    X_train, X_test = [features[i] for i in train_ids], [features[i] for i in test_ids]
    y_train, y_test = [labels[i] for i in train_ids], [labels[i] for i in test_ids]
    if len(set(y_train)) < 2:
        print('NOT TRAINED: training groups contain fewer than two label classes.')
        return 2
    
    print(f"Train: {len(X_train)}, Test: {len(X_test)}")
    
    # Train model
    print("Training Gradient Boosting classifier...")
    model = GradientBoostingClassifier(n_estimators=100, max_depth=3, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate learned model
    y_pred = model.predict(X_test)
    learned_acc = accuracy_score(y_test, y_pred)
    
    # Evaluate rule scorer on same test set
    rule_pred = rule_scorer_predict(X_test)
    rule_acc = accuracy_score(y_test, rule_pred)
    
    # Print results
    print()
    print("=" * 60)
    print("RESULTS")
    print("=" * 60)
    print(f"Test set size: {len(X_test)} pairs")
    print()
    print(f"Learned Model Accuracy:  {learned_acc:.3f} ({learned_acc*100:.1f}%)")
    print(f"Rule Scorer Accuracy:    {rule_acc:.3f} ({rule_acc*100:.1f}%)")
    print()
    
    if bootstrap_mode:
        print("⚠️  BOOTSTRAP MODE: Trained on rule-scorer pseudo-labels")
        print("   These numbers are NOT evidence of improvement.")
        print("   Add 100+ human labels and retrain for valid evaluation.")
    else:
        diff = learned_acc - rule_acc
        if diff > 0.01:
            print(f"✓ Learned model improved by {diff*100:.1f} percentage points")
        elif diff < -0.01:
            print(f"⚠ Learned model worse by {abs(diff)*100:.1f} percentage points")
        else:
            print(f"→ Performance similar (within 1 percentage point)")
    
    print()
    print("Classification Report (Learned Model):")
    print(classification_report(y_test, y_pred, zero_division=0))
    
    # Save model
    print(f"Saving model to {model_output}...")
    model_output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, model_output)
    
    # Save metadata
    metadata = {
        'bootstrap_mode': bootstrap_mode,
        'deployment_approved': False,
        'source_sha256': hashlib.sha256(csv_path.read_bytes()).hexdigest(),
        'split_method': 'character/variant group-disjoint; seed 42',
        'train_groups': sorted(set(groups[i] for i in train_ids)),
        'test_groups': sorted(set(groups[i] for i in test_ids)),
        'human_label_count': human_label_count,
        'train_size': len(X_train),
        'test_size': len(X_test),
        'learned_accuracy': float(learned_acc),
        'rule_accuracy': float(rule_acc),
        'features': ['color_similarity', 'keyword_overlap', 'category_match', 'slot_match'],
        'labels': ['exact', 'close', 'loose', 'none']
    }
    
    metadata_path = model_output.with_suffix('.json')
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"Saved metadata to {metadata_path}")
    print()
    print("=" * 60)
    print("✓ Training complete")
    print(f"  Model: {model_output}")
    print(f"  Metadata: {metadata_path}")
    print("=" * 60)
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
