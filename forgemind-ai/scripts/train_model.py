"""STEP 3: Train baseline moderation model."""
import pandas as pd
import numpy as np
import joblib
import json
import hashlib
import time
from pathlib import Path
from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import classification_report, precision_recall_fscore_support

np.random.seed(42)

data_path = Path('marketplace_datasets/processed')
model_path = Path('models/marketplace_moderation')
model_path.mkdir(parents=True, exist_ok=True)

print('STEP 3: Training baseline model')
print('='*60)

# Load data
print('\nLoading datasets...')
train_df = pd.read_csv(data_path / 'train.csv')
val_df = pd.read_csv(data_path / 'val.csv')

X_train = train_df['text'].fillna('')
X_val = val_df['text'].fillna('')

# Classes to train
classes = ['clean', 'vulgar', 'hate']
print(f'Training classes: {classes}')

# Text normalization (basic)
def normalize(text):
    import unicodedata
    text = unicodedata.normalize('NFKD', text)
    text = ''.join(c for c in text if not unicodedata.combining(c))
    return text.lower()

print('\nNormalizing text...')
X_train_norm = X_train.apply(normalize)
X_val_norm = X_val.apply(normalize)

# TF-IDF features
print('\nBuilding TF-IDF vectorizer...')
start = time.time()
vectorizer = TfidfVectorizer(
    analyzer='char_wb',
    ngram_range=(2, 5),
    sublinear_tf=True,
    max_features=100000,  # Reduced for speed
    min_df=2
)
X_train_vec = vectorizer.fit_transform(X_train_norm)
X_val_vec = vectorizer.transform(X_val_norm)
print(f'Vectorization done in {time.time()-start:.1f}s')
print(f'Feature dimensions: {X_train_vec.shape}')

# Train models
models = {}
thresholds = {}

for cls in classes:
    print(f'\n{"-"*60}')
    print(f'Training {cls}...')
    y_train = train_df[cls].values
    y_val = val_df[cls].values
    
    print(f'  Train: {y_train.sum():,} positive / {len(y_train):,} total')
    print(f'  Val: {y_val.sum():,} positive / {len(y_val):,} total')
    
    start = time.time()
    clf = LogisticRegression(
        class_weight='balanced',
        C=1.0,
        solver='saga',
        max_iter=500,
        random_state=42
    )
    clf.fit(X_train_vec, y_train)
    
    # Calibrate
    clf_cal = CalibratedClassifierCV(clf, method='sigmoid', cv=3)
    clf_cal.fit(X_val_vec, y_val)
    
    elapsed = time.time() - start
    print(f'  Training done in {elapsed:.1f}s')
    
    # Val scores
    y_val_proba = clf_cal.predict_proba(X_val_vec)[:, 1]
    
    # Set threshold at 0.5 default
    thresholds[cls] = 0.5
    
    models[cls] = clf_cal
    print(f'  Model saved, threshold={thresholds[cls]}')

# Save artifacts
print(f'\n{"="*60}')
print('Saving artifacts...')

joblib.dump(vectorizer, model_path / 'vectorizer.pkl')
for cls in classes:
    joblib.dump(models[cls], model_path / f'classifier_{cls}.pkl')

# Metadata
with open('marketplace_datasets/train.csv', 'rb') as f:
    data_hash = hashlib.md5(f.read()).hexdigest()

metadata = {
    'version': '1.0.0',
    'date': datetime.now().isoformat(),
    'data_hash': data_hash,
    'random_seed': 42,
    'train_rows': len(train_df),
    'val_rows': len(val_df),
    'learnable_classes': classes,
    'rules_only_classes': ['adult', 'prohibited', 'unrelated'],
    'vectorizer': {
        'analyzer': 'char_wb',
        'ngram_range': [2, 5],
        'max_features': 100000
    }
}

with open(model_path / 'metadata.json', 'w') as f:
    json.dump(metadata, f, indent=2)

with open(model_path / 'thresholds.json', 'w') as f:
    json.dump(thresholds, f, indent=2)

with open(model_path / 'labels.json', 'w') as f:
    json.dump({'learnable': classes, 'rules_only': ['adult', 'prohibited', 'unrelated']}, f, indent=2)

print(f'Artifacts saved to {model_path}/')
print('\nDone!')
