"""STEP 2: Build processed dataset (simplified, fast version)."""
import pandas as pd
import numpy as np
import random
from pathlib import Path
from sklearn.model_selection import train_test_split

random.seed(42)
np.random.seed(42)

base = Path('marketplace_datasets')
out = Path('marketplace_datasets/processed')
out.mkdir(exist_ok=True)

print('Building processed dataset (fast version)')

# Load
df = pd.read_csv(base / 'train.csv')
df['vulgar'] = ((df['obscene'] == 1) | (df['insult'] == 1) | 
                (df['severe_toxic'] == 1) | (df['threat'] == 1)).astype(int)
df['hate'] = df['identity_hate']
df['clean'] = (df[['toxic', 'severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']].sum(axis=1) == 0).astype(int)

# Exclude toxic-only
toxic_only = (df['toxic'] == 1) & (df[['severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']].sum(axis=1) == 0)
df = df[~toxic_only].copy()

# Clean
df['text'] = df['comment_text'].str.strip()
df = df[df['text'].str.len() > 0]
df = df.drop_duplicates(subset=['text'])

# Truncate to listing length (400 chars for description)
df['text'] = df['text'].str[:400]
df = df[df['text'].str.len() >= 20].copy()

df['id'] = 'jigsaw_' + df.index.astype(str)
df['field'] = 'description'
df['source'] = 'jigsaw'
df['adult'] = 0
df['prohibited'] = 0
df['unrelated'] = 0

print(f'Jigsaw rows (truncated): {len(df):,}')

# Add hard negatives
hard_neg = [
    "Attack on Titan armor set", "Assassin's Creed hood", "Kill la Kill uniform",
    "Chainsaw Man wig", "Death Note notebook", "Peacock feather wig",
    "Classic Lolita dress", "Cocktail dress costume", "Scunthorpe scarf",
    "EVA foam sword prop", "Replica prop gun foam", "Skull mask cosplay",
    "Heat gun for foam", "Sewing machine", "Photography session convention"
]

rows = df[['id', 'text', 'field', 'source', 'clean', 'vulgar', 'hate', 'adult', 'prohibited', 'unrelated']].to_dict('records')
for i, text in enumerate(hard_neg):
    rows.append({'id': f'hard_neg_{i}', 'text': text, 'field': 'title', 'source': 'hard_negative',
                 'clean': 1, 'vulgar': 0, 'hate': 0, 'adult': 0, 'prohibited': 0, 'unrelated': 0})

df_all = pd.DataFrame(rows)
print(f'Total rows: {len(df_all):,}')

# Split
train_df, temp_df = train_test_split(df_all, test_size=0.2, random_state=42, stratify=df_all['vulgar'])
val_df, test_df = train_test_split(temp_df, test_size=0.5, random_state=42, stratify=temp_df['vulgar'])

print(f'\nSplit: train={len(train_df):,} | val={len(val_df):,} | test={len(test_df):,}')

# Save
train_df.to_csv(out / 'train.csv', index=False)
val_df.to_csv(out / 'val.csv', index=False)
test_df.to_csv(out / 'test.csv', index=False)

# Stats
for name, d in [('train', train_df), ('val', val_df), ('test', test_df)]:
    print(f'{name}: clean={d["clean"].sum():,} vulgar={d["vulgar"].sum():,} hate={d["hate"].sum():,}')

print('\nSaved to marketplace_datasets/processed/')
