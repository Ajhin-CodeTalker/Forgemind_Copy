"""Offline preparation only. Never changes source datasets or active models.

python scripts/dataset_workbench.py --output ../docs/evidence/DATA-AI-UI-1/prepared
"""
import argparse
from collections import Counter, defaultdict
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'fashionpedia': {'source': 'https://github.com/cvdfoundation/fashionpedia',
        'license': 'Annotations CC BY 4.0; images retain individual source terms',
        'use': 'clothing categories/parts/attributes; not cosplay identity or prices',
        'runtime_enabled': False, 'reason': 'Preparation only; no model trained or installed'},
    'train2020': {'source': 'https://github.com/cvdfoundation/fashionpedia',
        'license': 'Individual source image terms; provenance review required',
        'use': 'photographic apparel examples; domain differs from drawings', 'runtime_enabled': False},
}

def sha256(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()

def inspect(root):
    collections, candidates = [], defaultdict(list)
    for folder in sorted(p for p in root.iterdir() if p.is_dir()):
        extensions, count, size = Counter(), 0, 0
        for path in folder.rglob('*'):
            if not path.is_file():
                continue
            stat = path.stat()
            count += 1
            size += stat.st_size
            extensions[path.suffix.lower() or '(none)'] += 1
            # Hash likely archive-copy duplicates only; never delete them.
            if path.suffix.lower() in {'.jpg', '.png', '.csv', '.parquet'}:
                candidates[(path.name.replace(' (1)', ''), stat.st_size)].append(path)
        source = SOURCES.get(folder.name, {'source': None, 'license': 'UNVERIFIED',
            'runtime_enabled': False, 'reason': 'Source/permissions and schema review required'})
        collections.append({'folder': folder.name, 'files': count, 'bytes': size,
            'extensions': dict(extensions), **source})
    duplicate_groups = []
    for paths in candidates.values():
        if len(paths) < 2:
            continue
        hashes = defaultdict(list)
        for path in paths:
            hashes[sha256(path)].append(path.relative_to(root).as_posix())
        duplicate_groups.extend({'sha256': digest, 'paths': group}
            for digest, group in hashes.items() if len(group) > 1)
    return {'version': 1, 'read_only': True, 'duplicate_scope': 'same normalized filename and size, then full SHA256; not exhaustive perceptual deduplication',
        'collections': collections, 'exact_duplicate_groups': duplicate_groups}

def prepare_labels(source, output):
    with source.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        fields = list(reader.fieldnames or [])
        rows = list(reader)
    for name in ['label_source', 'review_status', 'review_notes', 'split_group']:
        if name not in fields:
            fields.append(name)
    counts = Counter()
    for row in rows:
        counts[row.get('label', '').strip() or 'unlabelled'] += 1
        row.setdefault('label_source', '')
        row['review_status'] = 'needs_human_review'
        row.setdefault('review_notes', '')
        row['split_group'] = row.get('variant_slug', '')
    with output.open('x', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    return {'rows': len(rows), 'original_label_counts': dict(counts),
        'human_labels_created': 0, 'source_modified': False,
        'instruction': 'Inspect item and costume evidence. Set label, labeler_id, label_source=human and review_status=confirmed only after real review. Never label from estimated_score alone.'}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT / 'datasets')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    root, out = args.root.resolve(), args.output.resolve()
    if out == root or root in out.parents:
        parser.error('Output must be outside source datasets')
    if out.exists() and any(out.iterdir()):
        parser.error('Use a new output directory; existing preparation is preserved')
    out.mkdir(parents=True, exist_ok=True)
    manifest = inspect(root)
    labels = root / 'labels' / 'pairs_to_label.csv'
    if labels.exists():
        manifest['label_review'] = prepare_labels(labels, out / 'pairs-review.csv')
    for filename, fields in {
        'construction-review.csv': ['record_id','piece','visible_cues','suggested_material','construction_method','required_tools','quantity','unit','skill','source_url','accessed_on','license','reviewed_by','review_status'],
        'supplier-prices.csv': ['record_id','material','seller','source_url','accessed_on','price_php','quantity','unit','shipping_php','location','limitations','reviewed_by','review_status'],
    }.items():
        with (out / filename).open('x', newline='', encoding='utf-8') as stream:
            csv.writer(stream).writerow(fields)
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    (out / 'recognition-test-template.json').write_text(json.dumps({
        'version': 1, 'split': 'test', 'reviewed_by': '', 'training_image_hashes': [],
        'images': [], 'notes': 'Add independent human-reviewed image hashes and visible piece labels; do not use training images. No accuracy can be measured with this empty template.'}, indent=2), encoding='utf-8')
    print(json.dumps({'collections':len(manifest['collections']),
        'files':sum(c['files'] for c in manifest['collections']),
        'exact_duplicate_groups':len(manifest['exact_duplicate_groups']),
        'labels':manifest.get('label_review'), 'runtime_changes':False}, indent=2))

if __name__ == '__main__':
    main()
