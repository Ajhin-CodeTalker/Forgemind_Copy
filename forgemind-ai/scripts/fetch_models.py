"""Explicit network setup; runtime only reads the verified cache."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parents[1]

def verify(path, entry):
    return path.is_file() and path.stat().st_size == entry['size'] and hashlib.sha256(path.read_bytes()).hexdigest() == entry['sha256']

def fetch(cache, check_only=False):
    lock = json.loads((ROOT / 'models.lock').read_text(encoding='utf-8'))
    for model in lock['models']:
        for entry in model['files']:
            path = cache / entry['path']
            if verify(path, entry):
                print('RAN: verified', entry['path'])
                continue
            if check_only:
                raise RuntimeError(f'Missing or invalid cached model: {path}')
            path.parent.mkdir(parents=True, exist_ok=True)
            temporary = path.with_suffix(path.suffix + '.download')
            urllib.request.urlretrieve(entry['url'], temporary)
            if not verify(temporary, entry):
                raise RuntimeError(f'Hash/size mismatch; retained failed download: {temporary}')
            temporary.replace(path)
            print('RAN: downloaded and verified', entry['path'])

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--cache', type=Path, default=Path(os.environ.get('FORGEMIND_MODEL_CACHE', ROOT / 'models/reference')))
    parser.add_argument('--check-only', action='store_true')
    args = parser.parse_args()
    fetch(args.cache, args.check_only)
