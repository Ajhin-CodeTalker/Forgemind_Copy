"""STEP 1: Define label schema and check learnability."""
import pandas as pd
from pathlib import Path

base = Path('marketplace_datasets')

print('='*60)
print('LABEL SCHEMA MAPPING')
print('='*60)

df = pd.read_csv(base / 'train.csv')

# Target schema
print('\nTarget classes:')
print('  - clean: no violations')
print('  - vulgar: obscene language, insults')
print('  - hate: identity-based hate speech')
print('  - adult: sexual content')
print('  - prohibited: weapons, drugs, illegal items')
print('  - unrelated: non-cosplay marketplace items')

# Mapping from Jigsaw
print('\nJigsaw -> Target mapping:')
print('  obscene OR insult OR severe_toxic OR threat -> vulgar')
print('  identity_hate -> hate')
print('  toxic-only (no subtypes) -> EXCLUDED (ambiguous)')
print('  all zero -> clean')

# Apply mapping
df['vulgar'] = ((df['obscene'] == 1) | (df['insult'] == 1) | 
                (df['severe_toxic'] == 1) | (df['threat'] == 1)).astype(int)
df['hate'] = df['identity_hate']
df['clean'] = ((df['toxic'] == 0) & (df['severe_toxic'] == 0) & 
               (df['obscene'] == 0) & (df['threat'] == 0) & 
               (df['insult'] == 0) & (df['identity_hate'] == 0)).astype(int)

# Exclude toxic-only
toxic_only = (df['toxic'] == 1) & (df[['severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate']].sum(axis=1) == 0)
df_filtered = df[~toxic_only].copy()

print(f'\nRows EXCLUDED (toxic-only, no subtype): {toxic_only.sum():,}')
print(f'Rows KEPT: {len(df_filtered):,}')

# Count mapped labels
print('\nMapped label counts (after exclusion):')
print(f'  clean: {df_filtered["clean"].sum():,}')
print(f'  vulgar: {df_filtered["vulgar"].sum():,}')
print(f'  hate: {df_filtered["hate"].sum():,}')

# Multi-label check
multi = ((df_filtered['vulgar'] == 1) & (df_filtered['hate'] == 1)).sum()
print(f'\nMulti-label (vulgar + hate): {multi:,}')

# Learnability check (300 train + 60 val/test)
# Assume 80/10/10 split
from sklearn.model_selection import train_test_split

train_df, temp_df = train_test_split(df_filtered, test_size=0.2, random_state=42, 
                                       stratify=df_filtered['vulgar'])
val_df, test_df = train_test_split(temp_df, test_size=0.5, random_state=42,
                                     stratify=temp_df['vulgar'])

print('\n' + '='*60)
print('LEARNABILITY CHECK (300 train + 60 val/test threshold)')
print('='*60)

for label in ['clean', 'vulgar', 'hate']:
    train_count = train_df[label].sum()
    val_test_count = val_df[label].sum() + test_df[label].sum()
    learnable = (train_count >= 300) and (val_test_count >= 60)
    status = 'LEARNABLE' if learnable else 'RULES-ONLY'
    print(f'{label:12s}: train={train_count:6,} | val+test={val_test_count:5,} | {status}')

# Classes without data
print(f'\nadult:       train=     0 | val+test=    0 | RULES-ONLY (no data)')
print(f'prohibited:  train=     0 | val+test=    0 | RULES-ONLY (no data)')
print(f'unrelated:   train=     0 | val+test=    0 | RULES-ONLY (no data)')

print('\n' + '='*60)
print('DECISION')
print('='*60)
print('Learnable classes: clean, vulgar, hate')
print('Rules-only classes: adult, prohibited, unrelated')
print('Note: These will use keyword rules from backend moderation module')
