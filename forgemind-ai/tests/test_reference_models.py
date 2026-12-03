import json
from pathlib import Path
import sys
import pytest
import hashlib
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
import reference_models
from reference_extraction import ReferencePipeline

@pytest.mark.parametrize('name', ['MediaPipe pose_landmarker_lite', 'openai/clip-vit-base-patch32', 'mattmdjaga/segformer_b2_clothes'])
def test_missing_model_is_clear_and_does_not_download(tmp_path, monkeypatch, name):
    monkeypatch.setattr(reference_models, 'CACHE', tmp_path)
    with pytest.raises(FileNotFoundError, match='fetch_models.py'):
        reference_models.verified_model(name)

def test_missing_models_remain_warned_low():
    from PIL import Image
    pipeline = ReferencePipeline(False)
    result = pipeline.extract(Image.new('RGB', (40, 100), '#123456'))
    assert result['method'] == 'fallback'
    assert all(c['band'] == 'low' and c['warnings'] for c in result['components'])
    assert all(not m['loaded'] for m in pipeline.health()['model_status'].values())

def test_manifest_pins_all_artifacts():
    lock = json.loads((reference_models.ROOT / 'models.lock').read_text())
    assert len(lock['models']) == 3
    for model in lock['models']:
        assert model['version'] and model['license']
        for file in model['files']:
            assert len(file['sha256']) == 64 and file['size'] > 0
            assert '/main/' not in file['url'] and '/latest/' not in file['url']

def test_corrupt_cached_weights_are_rejected(tmp_path, monkeypatch):
    monkeypatch.setattr(reference_models, 'ROOT', tmp_path)
    monkeypatch.setattr(reference_models, 'CACHE', tmp_path)
    (tmp_path/'weights').write_bytes(b'corrupt!')
    (tmp_path/'models.lock').write_text(json.dumps({'models':[{'name':'synthetic-test','files':[{'path':'weights','size':8,'sha256':hashlib.sha256(b'expected').hexdigest()}]}]}))
    with pytest.raises(RuntimeError,match='SHA-256/size mismatch'):
        reference_models.verified_model('synthetic-test')
