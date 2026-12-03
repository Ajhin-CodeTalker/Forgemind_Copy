"""Dataset inspection for marketplace moderation training."""
import pandas as pd
import hashlib
from pathlib import Path
import re

base = Path('marketplace_datasets')

print('=== train.csv (Jigsaw) ===')
df = pd.read_csv(base / 'train.csv')
print(f'Rows: {len(df)}')
print(f'Columns: {df.columns.tolist()}')
label_cols = ['toxic', 'severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']
for col in label_cols:
    print(f'  {col}: {df[col].sum()}')
clean_count = (df[label_cols].sum(axis=1) == 0).sum()
print(f'Clean (all zero): {clean_count}')
lens = df['comment_text'].str.len()
print(f'Text length: avg={lens.mean():.0f}, p95={lens.quantile(0.95):.0f}, max={lens.max()}')
print()

# Block words files - check if identical
print('=== Block_Words files ===')
files = ['Block_Words_Part1_0a5e31bd.csv', 'Block_Words_Part1_0a5e31bd (1).csv']
hashes = []
for fname in files:
    with open(base / fname, 'rb') as f:
        h = hashlib.md5(f.read()).hexdigest()
    hashes.append(h)
    print(f'{fname}: {h[:8]}')
if hashes[0] == hashes[1]:
    print('IDENTICAL - will use only first file')
else:
    print('DIFFERENT - will check row diff')
print()

# Check Block_Words structure
print('=== Block_Words_Part1_0a5e31bd.csv structure ===')
with open(base / 'Block_Words_Part1_0a5e31bd.csv', 'r', encoding='utf-8') as f:
    for i in range(5):
        line = f.readline()
        print(f'Line {i}: {repr(line[:80])}')
print()

# Part2 and Part3
print('=== Part2 ===')
with open(base / 'market_place_datasets_12b05540_Part2.csv', 'r', encoding='utf-8') as f:
    for i in range(5):
        line = f.readline()
        print(f'Line {i}: {repr(line[:60])}')
print()

print('=== Part3 ===')
with open(base / 'martket_place_datasets_8574d8ce_part3.csv', 'r', encoding='utf-8') as f:
    for i in range(5):
        line = f.readline()
        print(f'Line {i}: {repr(line[:60])}')
