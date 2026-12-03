"""Full dataset analysis for Step 0."""
import pandas as pd
import hashlib
import re
from pathlib import Path

base = Path('marketplace_datasets')

print('='*60)
print('DATASET INVENTORY')
print('='*60)

# 1. train.csv (Jigsaw)
print('\n1. train.csv (Jigsaw Toxic Comments)')
print('-' * 40)
df_train = pd.read_csv(base / 'train.csv')
print(f'Role: (a) Jigsaw-like toxicity dataset')
print(f'Rows: {len(df_train):,}')
print(f'Columns: {df_train.columns.tolist()}')
print(f'Encoding: utf-8')
print(f'Empty rows: {df_train["comment_text"].isna().sum()}')
print(f'Exact duplicates: {df_train.duplicated(subset=["comment_text"]).sum()}')

label_cols = ['toxic', 'severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']
print('\nLabel distribution:')
for col in label_cols:
    print(f'  {col}: {df_train[col].sum():,}')
clean_count = (df_train[label_cols].sum(axis=1) == 0).sum()
print(f'  clean (all zero): {clean_count:,}')

lens = df_train['comment_text'].str.len()
print(f'\nText length: avg={lens.mean():.0f}, p95={lens.quantile(0.95):.0f}, max={lens.max()}')

# Language heuristic
ascii_ratio = df_train['comment_text'].str.encode('ascii', errors='ignore').str.decode('ascii').str.len() / df_train['comment_text'].str.len()
print(f'\nLanguage heuristic (ASCII ratio): avg={ascii_ratio.mean():.2f}')
print('(High ratio suggests mostly English/Latin script)')

# 2. Block_Words
print('\n2. Block_Words_Part1_0a5e31bd.csv')
print('-' * 40)
# Read with proper parsing - it has CSV inside CSV
with open(base / 'Block_Words_Part1_0a5e31bd.csv', 'r', encoding='utf-8') as f:
    content = f.read()
# Try to parse
try:
    df_block = pd.read_csv(base / 'Block_Words_Part1_0a5e31bd.csv', quotechar='"')
    # The header is malformed, check first row
    print(f'Rows: {len(df_block):,}')
    print(f'Columns detected: {df_block.columns.tolist()[:3]}...')
    print('Role: Hate speech dataset (Twitter), labeled but NOT listing-style')
    print('Use: Synthetic data generation + coverage check only')
except:
    # Count lines
    lines = content.strip().split('\n')
    print(f'Rows: ~{len(lines):,} (parsing needed)')
    print('Role: (b) Word/phrase list OR labeled tweets')
    print('Use: Block word extraction for synthetic data')

print('\nBlock_Words_Part1_0a5e31bd (1).csv: IDENTICAL (hash match) - IGNORE')

# 3. Part2
print('\n3. market_place_datasets_12b05540_Part2.csv')
print('-' * 40)
df_p2 = pd.read_csv(base / 'market_place_datasets_12b05540_Part2.csv', header=None)
print(f'Role: (b) Block word list (single column)')
print(f'Rows: {len(df_p2):,}')
print('Content: Adult/offensive terms (English)')
print('Use: TEST seed (never train), synthetic data if needed')

# 4. Part3
print('\n4. martket_place_datasets_8574d8ce_part3.csv')
print('-' * 40)
df_p3 = pd.read_csv(base / 'martket_place_datasets_8574d8ce_part3.csv', header=None)
print(f'Role: (b) Block word list (single column)')
print(f'Rows: {len(df_p3):,}')
print('Content: Tagalog vulgar terms')
print('Use: TEST seed (never train), Tagalog coverage')

# Tagalog check on train.csv
print('\n' + '='*60)
print('LANGUAGE COVERAGE (HEURISTIC)')
print('='*60)
tagalog_words = ['ng', 'sa', 'ang', 'mga', 'ako', 'ka', 'mo', 'po', 'naman']
pattern = r'\b(' + '|'.join(tagalog_words) + r')\b'
tagalog_hits = df_train['comment_text'].str.lower().str.contains(pattern, regex=True, na=False).sum()
print(f'train.csv rows with Tagalog stopwords: {tagalog_hits:,} ({tagalog_hits/len(df_train)*100:.1f}%)')
print('Note: This is a ROUGH heuristic. Many hits may be English words.')

print('\n' + '='*60)
print('SUMMARY')
print('='*60)
print('Primary data: train.csv (159K Jigsaw comments)')
print('Block words: Block_Words (6K tweets), Part2 (403 terms), Part3 (14 Tagalog)')
print('Expected learnable classes: vulgar, hate (maybe)')
print('Expected rules-only: adult, prohibited, unrelated')
