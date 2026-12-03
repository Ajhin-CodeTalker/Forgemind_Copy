import base64
import io
import sys
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from reference_api import create_app
from reference_extraction import ReferencePipeline, hair_mask_data


def test_mask_geometry_and_bitset():
    classes = np.zeros((100, 50), dtype=np.uint8)
    classes[10:40, 10:30] = 2
    classes[40:90, 10:30] = 4
    data = hair_mask_data(classes)
    assert data['bbox'] == [.2, .1, .6, .4]
    assert data['coverage'] == .12
    assert data['height_ratio_body'] == 30/80
    assert data['height_ratio_head'] == 1
    bits = np.unpackbits(np.frombuffer(base64.b64decode(data['data']), dtype=np.uint8))
    assert len(bits) == 64*64 and bits.sum() > 0
    assert hair_mask_data(np.zeros((10, 10))) is None
    assert hair_mask_data(classes, np.zeros_like(classes)) is None


def test_inventory_endpoint_uses_same_class_mask_and_handles_missing_hair():
    pipeline = ReferencePipeline(False)
    classes = np.zeros((32, 32), dtype=np.uint8)
    classes[4:24, 8:20] = 2
    pipeline.segformer = SimpleNamespace(parse=lambda image: {'mask': classes})
    client = create_app(pipeline).test_client()
    image = io.BytesIO()
    Image.new('RGB', (32, 32), 'blue').save(image, 'PNG')
    response = client.post('/api/extract-inventory-hair', data={'image': (io.BytesIO(image.getvalue()), 'wig.png')})
    assert response.status_code == 200
    assert response.json['hair_mask'] == hair_mask_data(classes)
    assert client.post('/api/extract-inventory-hair', data={'image': (io.BytesIO(b'broken'), 'bad.png')}).status_code == 400
    pipeline.segformer = None
    response = client.post('/api/extract-inventory-hair', data={'image': (io.BytesIO(image.getvalue()), 'wig.png')})
    assert response.json['hair_mask'] is None
    assert response.json['method'] == 'unavailable'
