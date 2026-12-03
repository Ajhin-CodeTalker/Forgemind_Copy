"""Read-only dataset resolution; env, gitignored config, then relative defaults."""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def dataset_paths():
    config = ROOT / 'dataset_paths.json'
    settings = json.loads(config.read_text(encoding='utf-8')) if config.exists() else {}
    folders = {'characters': 'character_images-20261102T020538Z-1-001', 'matches': 'cosplay_matches-20261102T021118Z-1-001'}
    paths = {}
    for key, folder in folders.items():
        path = Path(os.environ.get('FORGEMIND_DS_'+key.upper()) or settings.get(key) or ROOT / 'chracters_datasets' / folder)
        if not path.is_dir():
            raise FileNotFoundError(f'Dataset {key} missing: {path}. Set FORGEMIND_DS_{key.upper()} or {config}.')
        paths[key] = path.resolve()
    return paths

def resolve_photo(dataset, relative):
    root = dataset_paths()[dataset]
    path = (root / relative).resolve()
    if not path.is_relative_to(root):
        raise ValueError('Photo path must stay inside selected dataset')
    return path


def collection_paths():
    """New raw collection is explicit and separate; never replaces working exports."""
    root = Path(os.environ.get('FORGEMIND_DS_COLLECTION') or ROOT / 'datasets').resolve()
    if not root.is_dir():
        raise FileNotFoundError('Raw dataset collection is missing')
    return {folder.name: folder for folder in sorted(root.iterdir()) if folder.is_dir()}
