"""Pinned model verification shared by runtime loaders. Never downloads."""
import hashlib
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get('FORGEMIND_MODEL_CACHE', ROOT / 'models/reference'))

def verified_model(name):
    lock = json.loads((ROOT / 'models.lock').read_text(encoding='utf-8'))
    model = next(m for m in lock['models'] if m['name'] == name)
    for entry in model['files']:
        path = CACHE / entry['path']
        if not path.is_file():
            raise FileNotFoundError(f'{path}; run scripts/fetch_models.py once')
        if path.stat().st_size != entry['size'] or hashlib.sha256(path.read_bytes()).hexdigest() != entry['sha256']:
            raise RuntimeError(f'Model SHA-256/size mismatch: {path}')
    return model
