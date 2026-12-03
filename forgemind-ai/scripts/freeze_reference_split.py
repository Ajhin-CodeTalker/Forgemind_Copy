"""Read-only export census and seeded, character/duplicate-disjoint split.

No model inference or human ground truth. Run before tuning; never rerun to
select a more favorable split. Existing split v2 is protected from overwrite.
"""
import argparse
from collections import Counter, defaultdict
import csv
import hashlib
import json
from pathlib import Path
import random
import re
import sys
from PIL import Image, ImageDraw, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from dataset_paths import dataset_paths

SEED = 20261102

def canonical(name):
    return re.sub(r' \(1\)$', '', name).strip().casefold()

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def write_json(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    if (out/'split-v2.json').exists():
        raise RuntimeError('Frozen split exists; refusing overwrite')
    roots = dataset_paths()
    rows, census, names = [], {}, {}
    for dataset, root in roots.items():
        extensions, bad, folders = Counter(), [], set()
        for path in sorted(root.rglob('*')):
            if not path.is_file():
                continue
            extensions[path.suffix.lower()] += 1
            relative = path.relative_to(root)
            if len(relative.parts) < 3:
                raise ValueError(f'Unexpected export layout: {relative}')
            folders.add(relative.parts[1])
            try:
                with Image.open(path) as image:
                    image.load()  # Includes WEBP, actual decode rather than header-only verify.
            except Exception as error:
                bad.append({'path':relative.as_posix(), 'error':str(error)})
                continue
            rows.append({'dataset':dataset, 'path':relative.as_posix(),
                         'character':canonical(relative.parts[1]), 'sha256':digest(path)})
        names[dataset] = folders
        census[dataset] = {'extensions':dict(extensions), 'files':sum(extensions.values()),
                           'readable':sum(r['dataset']==dataset for r in rows),
                           'unreadable':bad, 'character_folders':sorted(folders)}
    rng = random.Random(SEED)
    sample = rng.sample(rows, 30)
    before = [{k:r[k] for k in ('dataset','path','sha256')} for r in sample]
    write_json(out/'sample-before.json', before)
    groups = defaultdict(list)
    for row in rows:
        groups[row['sha256']].append(row)
    duplicates = [g for g in groups.values() if len(g)>1]
    parent = {r['character']:r['character'] for r in rows}
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for group in duplicates:
        for row in group[1:]:
            a,b = find(group[0]['character']),find(row['character'])
            parent[max(a,b)] = min(a,b)
    units = defaultdict(list)
    for char in sorted(parent):
        units[find(char)].append(char)
    # Prior observations and the required failing set must remain DEV. This is
    # exposure control, not selection by expected model performance.
    exposed_prefixes = ('amber_', 'ahri ', 'akaza ', 'makima_', 'nezuko ',
                        'batman_', 'aira ', 'aki_', 'alucard_', 'luck_', 'aalto_')
    exposed = {c for c in parent if c.startswith(exposed_prefixes)}
    eligible = [u for u,chars in units.items() if not exposed.intersection(chars)]
    rng.shuffle(eligible)
    def franchise(char):
        return re.split(r'_| - ',char)[-1].strip()
    franchise_chars = defaultdict(set)
    for char in parent:
        franchise_chars[franchise(char)].add(char)
    target = round(len(parent)*.2)
    held_chars = set()
    for unit in eligible:
        proposed = held_chars | set(units[unit])
        consumes_stratum = any(len(chars)>1 and chars <= proposed for chars in franchise_chars.values())
        if len(held_chars) < target and not consumes_stratum:
            held_chars = proposed
    split = {'version':2,'seed':SEED,
             'policy':'Seeded character units merged by exact SHA-256 duplicates. Previously observed failing characters reserved DEV. No calibration performed. Coverage viewing before freeze is disclosed; this is not a never-seen external test set. Near-duplicates not measured.',
             'regression_fixtures':'Four older Luck files outside the export roots; excluded.',
             'reserved_dev_characters':sorted(exposed),
             'DEV':[], 'HELD-OUT':[]}
    for row in rows:
        group = 'HELD-OUT' if row['character'] in held_chars else 'DEV'
        split[group].append(row)
    membership = {(r['dataset'],r['path']):s for s in ('DEV','HELD-OUT') for r in split[s]}
    leakage = [g[0]['sha256'] for g in duplicates if len({membership[(r['dataset'],r['path'])] for r in g})>1]
    assert not leakage
    assert not ({r['character'] for r in split['DEV']} & {r['character'] for r in split['HELD-OUT']})
    # Lightweight franchise strata from the explicit separators in folder names.
    strata = defaultdict(Counter)
    for char in parent:
        strata[franchise(char)]['HELD-OUT' if char in held_chars else 'DEV'] += 1
    all_held = [f for f,c in strata.items() if c['HELD-OUT'] and not c['DEV']]
    # Single-character franchises cannot occur in both partitions. Report them.
    split['franchise_strata'] = {f:dict(c) for f,c in sorted(strata.items())}
    split['held_only_franchises'] = all_held
    write_json(out/'split-v2.json', split)
    with (out/'labels_template-v2.csv').open('w',newline='',encoding='utf-8') as stream:
        writer = csv.DictWriter(stream,fieldnames=['dataset','path','split','slot','present','color','style','annotator'])
        writer.writeheader()
        for group in ('DEV','HELD-OUT'):
            for row in split[group]:
                for slot in ('wig','top','gloves','bottom','shoes','accessory'):
                    writer.writerow({'dataset':row['dataset'],'path':row['path'],'split':group,'slot':slot})
    plan = []
    for group,n in [('DEV',40),('HELD-OUT',20)]:
        by_char = defaultdict(list)
        for row in split[group]:
            by_char[row['character']].append(row)
        chars = sorted(by_char)
        rng.shuffle(chars)
        assert len(chars)>=n
        for char in chars[:n]:
            row = rng.choice(by_char[char])
            plan.append({'dataset':row['dataset'],'path':row['path'],'split':group,'character':char})
    with (out/'labeling_plan.csv').open('w',newline='',encoding='utf-8') as stream:
        writer = csv.DictWriter(stream,fieldnames=['dataset','path','split','character'])
        writer.writeheader()
        writer.writerows(plan)
    # Coverage viewing is DEV only; held-out pixels are never opened after freeze.
    chars = sorted({r['character'] for r in split['DEV']})
    rng.shuffle(chars)
    coverage = [rng.choice([r for r in split['DEV'] if r['character']==c]) for c in chars[:60]]
    write_json(out/'coverage-sample.json', coverage)
    for page in range(6):
        sheet = Image.new('RGB',(1250,640),'#eeeeee')
        draw = ImageDraw.Draw(sheet)
        for i,row in enumerate(coverage[page*10:(page+1)*10]):
            with Image.open(roots[row['dataset']]/row['path']) as source:
                thumb = ImageOps.contain(ImageOps.exif_transpose(source).convert('RGB'),(242,265))
            x,y=(i%5)*250,(i//5)*320
            sheet.paste(thumb,(x,y))
            draw.text((x,y+266),f'{page*10+i+1}: '+row['character'][:30],fill='black')
        sheet.save(out/f'coverage-{page+1}.jpg')
    after = [{'dataset':r['dataset'],'path':r['path'],'sha256':digest(roots[r['dataset']]/r['path'])} for r in sample]
    write_json(out/'sample-after.json',after)
    assert before == after
    counts = {s:{'images':len(split[s]),'characters':len({r['character'] for r in split[s]})} for s in ('DEV','HELD-OUT')}
    summary = {'status':'RAN','seed':SEED,'census':census,'normalized_characters':len(parent),'merged_units':len(units),
               'duplicates_total':len(duplicates),'duplicates_cross_export':sum(len({r['dataset'] for r in g})>1 for g in duplicates),
               'only_characters':sorted({canonical(n) for n in names['characters']}-{canonical(n) for n in names['matches']}),
               'only_matches':sorted({canonical(n) for n in names['matches']}-{canonical(n) for n in names['characters']}),
               'counts':counts,'duplicate_groups_spanning_splits':len(leakage),'sample_30_unchanged':before==after,
               'split_sha256':digest(out/'split-v2.json'),'held_only_franchises':all_held}
    write_json(out/'freeze-proof.json',summary)
    print(json.dumps({k:v for k,v in summary.items() if k!='census'},indent=2))

if __name__ == '__main__':
    main()
