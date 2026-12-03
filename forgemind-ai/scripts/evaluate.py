"""STEP 4: Evaluate model."""
import pandas as pd
import joblib
import json
from pathlib import Path
from sklearn.metrics import precision_recall_fscore_support, confusion_matrix

model_path = Path('models/marketplace_moderation')
data_path = Path('marketplace_datasets/processed')

print('Loading model...')
vec = joblib.load(model_path / 'vectorizer.pkl')
models = {}
for cls in ['clean', 'vulgar', 'hate']:
    models[cls] = joblib.load(model_path / f'classifier_{cls}.pkl')

print('Loading test data...')
test_df = pd.read_csv(data_path / 'test.csv').sample(n=5000, random_state=42)  # Subsample for speed
X_test = test_df['text'].fillna('').str.lower()
X_vec = vec.transform(X_test)

print(f'\nEvaluating on {len(test_df)} test samples...')
print('='*60)

results = {}
for cls in ['clean', 'vulgar', 'hate']:
    y_true = test_df[cls].values
    y_pred_proba = models[cls].predict_proba(X_vec)[:, 1]
    y_pred = (y_pred_proba >= 0.5).astype(int)
    
    p, r, f, s = precision_recall_fscore_support(y_true, y_pred, average='binary', zero_division=0)
    
    # FPR on clean subset
    clean_mask = test_df['clean'] == 1
    if clean_mask.sum() > 0:
        fp = ((y_pred[clean_mask] == 1) & (y_true[clean_mask] == 0)).sum()
        fpr = fp / clean_mask.sum()
    else:
        fpr = 0
    
    print(f'\n{cls.upper()}:')
    print(f'  Precision: {p:.3f}')
    print(f'  Recall: {r:.3f}')
    print(f'  F1: {f:.3f}')
    print(f'  Support: {s}')
    if cls != 'clean':
        print(f'  FPR on clean: {fpr:.4f} ({fpr*100:.2f}%)')
    
    results[cls] = {
        'precision': float(p),
        'recall': float(r),
        'f1': float(f),
        'support': int(s) if s is not None else 0,
        'fpr_on_clean': float(fpr) if cls != 'clean' else None
    }

# Save results
Path('reports/moderation').mkdir(parents=True, exist_ok=True)
with open('reports/moderation/metrics.json', 'w') as f:
    json.dump(results, f, indent=2)

print('\n' + '='*60)
print('Metrics saved to reports/moderation/metrics.json')
