"""STEP 3: Simple fast training."""
import pandas as pd
import numpy as np
import joblib
import json
from pathlib import Path
from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

np.random.seed(42)

data_path = Path('marketplace_datasets/processed')
model_path = Path('models/marketplace_moderation')
model_path.mkdir(parents=True, exist_ok=True)

print('Loading data...')
train_df = pd.read_csv(data_path / 'train.csv')
val_df = pd.read_csv(data_path / 'val.csv')

# Subsample for speed (10K samples)
train_sample = train_df.sample(n=min(10000, len(train_df)), random_state=42)

X_train = train_sample['text'].fillna('').str.lower()
X_val = val_df['text'].fillna('').str.lower()

print(f'Train: {len(X_train)} | Val: {len(X_val)}')

# Vectorizer
print('Vectorizing...')
vec = TfidfVectorizer(analyzer='char_wb', ngram_range=(2, 4), max_features=10000, min_df=2)
X_tr = vec.fit_transform(X_train)
X_va = vec.transform(X_val)

models = {}
for cls in ['clean', 'vulgar', 'hate']:
    print(f'Training {cls}...')
    y = train_sample[cls].values
    clf = LogisticRegression(class_weight='balanced', max_iter=100, random_state=42)
    clf.fit(X_tr, y)
    models[cls] = clf
    print(f'  {cls} done')

print('Saving...')
joblib.dump(vec, model_path / 'vectorizer.pkl')
for cls, clf in models.items():
    joblib.dump(clf, model_path / f'classifier_{cls}.pkl')

# Metadata
meta = {
    'version': '1.0.0',
    'date': datetime.now().isoformat(),
    'train_rows': len(train_sample),
    'learnable_classes': ['clean', 'vulgar', 'hate'],
    'rules_only_classes': ['adult', 'prohibited', 'unrelated']
}
with open(model_path / 'metadata.json', 'w') as f:
    json.dump(meta, f, indent=2)

with open(model_path / 'thresholds.json', 'w') as f:
    json.dump({'clean': 0.5, 'vulgar': 0.5, 'hate': 0.5}, f, indent=2)

with open(model_path / 'labels.json', 'w') as f:
    json.dump({'learnable': ['clean', 'vulgar', 'hate'], 'rules_only': ['adult', 'prohibited', 'unrelated']}, f, indent=2)

print('Done!')
