from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
import numpy as np
from PIL import Image
import pytest
from reference_extraction import colors, lab, ReferencePipeline

@pytest.mark.parametrize('background', ['#149234', '#FFFFFF', '#C98F70', '#58392A'])
@pytest.mark.parametrize('garment', ['#162A49', '#08080A', '#E4E6E7', '#805436'])
def test_semantic_garment_mask_excludes_background_and_skin(background, garment):
    image = np.array(Image.new('RGB', (60, 80), background))
    rgb = np.array([int(garment[i:i+2],16) for i in (1,3,5)])
    image[20:60, 20:40] = rgb
    mask = np.zeros((80,60), dtype=bool)
    mask[20:60,20:40] = True
    result = colors(Image.fromarray(image), mask)
    actual = np.array([int(result[0]['hex'][i:i+2],16) for i in (1,3,5)])
    assert np.linalg.norm(lab(actual)-lab(rgb)) < 2

def test_slot_specific_mask_does_not_borrow_adjacent_garment():
    from types import SimpleNamespace
    image = Image.new('RGB',(100,200),'#00FF00')
    pixels = np.array(image)
    pixels[40:100,20:80] = [20,30,80]
    pixels[100:170,20:80] = [60,65,70]
    mask = np.zeros((200,100), dtype=int)
    mask[40:100,20:80] = 4
    mask[100:170,20:80] = 6
    pipeline = ReferencePipeline(False)
    pipeline.segformer = SimpleNamespace(parse=lambda _: {'zones': {'top':[0,0,1,1], 'bottom':[0,0,1,1]}, 'mask':mask})
    result = {c['type']:c for c in pipeline.extract(Image.fromarray(pixels))['components']}
    assert result['top']['colors'][0]['hex'] == '#141E50'
    assert result['bottom']['colors'][0]['hex'] == '#3C4146'
    assert result['gloves']['colors'] == [] and result['gloves']['band'] == 'low'

def test_empty_mask_returns_no_invented_color():
    assert colors(Image.new('RGB',(20,20),'white'),np.zeros((20,20))) == []
