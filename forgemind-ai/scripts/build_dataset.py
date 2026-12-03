"""STEP 2: Build processed dataset with slicing, synthetic, hard negatives."""
import pandas as pd
import numpy as np
import hashlib
import re
import random
from pathlib import Path
from sklearn.model_selection import train_test_split

random.seed(42)
np.random.seed(42)

base = Path('marketplace_datasets')
out = Path('marketplace_datasets/processed')
out.mkdir(exist_ok=True)

print('STEP 2: Building processed dataset')
print('='*60)

# Load and map Jigsaw data
print('\n1. Loading Jigsaw data...')
df = pd.read_csv(base / 'train.csv')
df['vulgar'] = ((df['obscene'] == 1) | (df['insult'] == 1) | 
                (df['severe_toxic'] == 1) | (df['threat'] == 1)).astype(int)
df['hate'] = df['identity_hate']
df['clean'] = ((df[['toxic', 'severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']].sum(axis=1) == 0)).astype(int)

# Exclude toxic-only
toxic_only = (df['toxic'] == 1) & (df[['severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']].sum(axis=1) == 0)
df = df[~toxic_only].copy()

# Clean text
df['text'] = df['comment_text'].str.strip()
df = df[df['text'].str.len() > 0]

# Remove exact duplicates
before = len(df)
df = df.drop_duplicates(subset=['text']).reset_index(drop=True)
print(f'Removed {before - len(df):,} exact duplicates')

# Near-duplicate removal (lowercase normalized)
df['text_norm'] = df['text'].str.lower().str.replace(r'[^\w\s]', '', regex=True)
before = len(df)
df = df.drop_duplicates(subset=['text_norm']).reset_index(drop=True)
print(f'Removed {before - len(df):,} near-duplicates')
df = df.drop(columns=['text_norm'])

# Add source ID for grouping
df['source_id'] = 'jigsaw_' + df.index.astype(str)
df['source'] = 'jigsaw'
df['field'] = 'description'  # Long comments act as descriptions

print(f'Clean Jigsaw rows: {len(df):,}')

# 2. Slice to listing lengths (title: <=80, description: <=400)
print('\n2. Slicing to listing lengths...')
rows = []

for _, row in df.iterrows():
    text = row['text']
    labels = {c: row[c] for c in ['clean', 'vulgar', 'hate']}
    source_id = row['source_id']
    
    # Keep original if it fits description length
    if len(text) <= 400:
        rows.append({
            'id': source_id,
            'text': text,
            'field': 'description',
            'source': 'jigsaw',
            'clean': labels['clean'],
            'vulgar': labels['vulgar'],
            'hate': labels['hate'],
            'adult': 0,
            'prohibited': 0,
            'unrelated': 0
        })
    else:
        # Slice into windows
        sentences = re.split(r'[.!?]+\s+', text)
        current = ''
        for sent in sentences:
            if len(current) + len(sent) <= 400:
                current += sent + ' '
            else:
                if len(current.strip()) > 20:
                    rows.append({
                        'id': source_id + f'_s{len(rows)}',
                        'text': current.strip(),
                        'field': 'description',
                        'source': 'jigsaw_slice',
                        **labels,
                        'adult': 0,
                        'prohibited': 0,
                        'unrelated': 0
                    })
                current = sent + ' '
        if len(current.strip()) > 20:
            rows.append({
                'id': source_id + f'_s{len(rows)}',
                'text': current.strip(),
                'field': 'description',
                'source': 'jigsaw_slice',
                **labels,
                'adult': 0,
                'prohibited': 0,
                'unrelated': 0
            })
    
    # Create title-length slices (first 80 chars)
    if len(text) > 30:
        title_text = text[:80].strip()
        if len(title_text) >= 20:
            rows.append({
                'id': source_id + '_title',
                'text': title_text,
                'field': 'title',
                'source': 'jigsaw_title_slice',
                **labels,
                'adult': 0,
                'prohibited': 0,
                'unrelated': 0
            })

df_sliced = pd.DataFrame(rows)
print(f'Sliced dataset: {len(df_sliced):,} rows')

# 3. Add hard negatives (clean cosplay listings with scary substrings)
print('\n3. Adding hard negatives...')
hard_negatives = [
    "Attack on Titan armor set with shoulder plates",
    "Assassin's Creed hood costume handmade",
    "Kill la Kill school uniform cosplay",
    "Chainsaw Man cosplay wig blonde spiky",
    "Death Note prop notebook replica",
    "Dead by Daylight mask horror cosplay",
    "Peacock feather wig hand dyed",
    "Classic Lolita dress costume petticoat",
    "Cocktail dress costume for gala event",
    "Scunthorpe cosplay convention scarf",
    "EVA foam sword prop lightweight",
    "Replica prop gun foam non-functional",
    "Latex fake blood makeup kit safe",
    "Skull mask halloween horror cosplay",
    "Heat gun for foam EVA crafting",
    "Sewing machine portable cosplay",
    "Photography session at convention",
    "Demon Slayer sword prop replica",
    "Tokyo Ghoul mask kaneki cosplay",
    "Assassination Classroom wig yellow",
]

for text in hard_negatives:
    rows.append({
        'id': f'hard_neg_{len(rows)}',
        'text': text,
        'field': 'title' if len(text) <= 80 else 'description',
        'source': 'hard_negative',
        'clean': 1,
        'vulgar': 0,
        'hate': 0,
        'adult': 0,
        'prohibited': 0,
        'unrelated': 0
    })

# 4. Add clean cosplay synthetics
print('4. Adding clean cosplay synthetics...')
cosplay_terms = ['wig', 'costume', 'prop', 'armor', 'EVA foam', 'fabric', 
                 'makeup', 'contacts', 'photography', 'commission']
conditions = ['new', 'like new', 'good condition', 'handmade', 'unused']
categories = ['Genshin Impact', 'Naruto', 'One Piece', 'My Hero Academia']

for _ in range(200):
    term = random.choice(cosplay_terms)
    cond = random.choice(conditions)
    cat = random.choice(categories)
    text = f"{cat} {term} {cond}"
    rows.append({
        'id': f'clean_syn_{len(rows)}',
        'text': text,
        'field': 'title',
        'source': 'synthetic_clean',
        'clean': 1,
        'vulgar': 0,
        'hate': 0,
        'adult': 0,
        'prohibited': 0,
        'unrelated': 0
    })

df_final = pd.DataFrame(rows)
print(f'Dataset with hard negatives + clean synthetics: {len(df_final):,} rows')

# 5. Split BEFORE any training (group by source_id for Jigsaw)
print('\n5. Splitting train/val/test (80/10/10)...')

# Group split for jigsaw to prevent leakage
jigsaw_rows = df_final[df_final['source'].str.contains('jigsaw')].copy()
other_rows = df_final[~df_final['source'].str.contains('jigsaw')].copy()

# Get unique source IDs from jigsaw
source_ids = jigsaw_rows['id'].str.extract(r'(jigsaw_\d+)')[0].unique()
train_ids, temp_ids = train_test_split(source_ids, test_size=0.2, random_state=42)
val_ids, test_ids = train_test_split(temp_ids, test_size=0.5, random_state=42)

train_jigsaw = jigsaw_rows[jigsaw_rows['id'].str.contains('|'.join(train_ids), regex=True)]
val_jigsaw = jigsaw_rows[jigsaw_rows['id'].str.contains('|'.join(val_ids), regex=True)]
test_jigsaw = jigsaw_rows[jigsaw_rows['id'].str.contains('|'.join(test_ids), regex=True)]

# Split other rows randomly
train_other, temp_other = train_test_split(other_rows, test_size=0.2, random_state=42)
val_other, test_other = train_test_split(temp_other, test_size=0.5, random_state=42)

# Combine
train_df = pd.concat([train_jigsaw, train_other], ignore_index=True)
val_df = pd.concat([val_jigsaw, val_other], ignore_index=True)
test_df = pd.concat([test_jigsaw, test_other], ignore_index=True)

print(f'Train: {len(train_df):,} | Val: {len(val_df):,} | Test: {len(test_df):,}')

# 6. Save
print('\n6. Saving processed datasets...')
train_df.to_csv(out / 'train.csv', index=False)
val_df.to_csv(out / 'val.csv', index=False)
test_df.to_csv(out / 'test.csv', index=False)

# Summary stats
print('\n' + '='*60)
print('SUMMARY')
print('='*60)
for name, df_split in [('train', train_df), ('val', val_df), ('test', test_df)]:
    print(f'\n{name.upper()}:')
    print(f'  Total rows: {len(df_split):,}')
    print(f'  clean: {df_split["clean"].sum():,}')
    print(f'  vulgar: {df_split["vulgar"].sum():,}')
    print(f'  hate: {df_split["hate"].sum():,}')
    print(f'  Sources: {df_split["source"].value_counts().to_dict()}')

print('\nFiles saved to marketplace_datasets/processed/')
