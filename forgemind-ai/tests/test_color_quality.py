"""Synthetic pixel-selection regressions, never human evaluation labels."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
import numpy as np
import pytest
from PIL import Image
from color_quality import select_pixels,slot_colors,delta_e,primary_person

def rgb(value):
    return [int(value[i:i+2],16) for i in (1,3,5)]

def scene(garment,background='#00BB33',skin='#C98F70',class_id=4):
    image=np.array(Image.new('RGB',(100,160),background))
    raw=np.zeros((160,100),dtype=int)
    image[40:110,25:75]=rgb(garment)
    raw[40:110,25:75]=class_id
    image[10:35,35:65]=rgb(skin)
    raw[10:35,35:65]=11
    return Image.fromarray(image),raw

@pytest.mark.parametrize('background',['#00BB33','#3344DD','#FFFFFF','#C98F70','#58392A'])
@pytest.mark.parametrize('garment',['#162A49','#08080A','#E4E6E7','#805436'])
def test_color_under_varied_backgrounds(garment,background):
    image,raw=scene(garment,background)
    keep,_,_=select_pixels(image,raw,raw,'top')
    result=slot_colors(image,keep,'top')
    assert delta_e(rgb(result[0]['hex']),rgb(garment))<2

@pytest.mark.parametrize('hair',['#F58ABA','#B52A32','#143CC0','#EACB70','#F1F1F1','#B4B8C0','#080808'])
def test_hair_colors_and_eroded_edge(hair):
    image,raw=scene(hair,class_id=2)
    keep,_,_=select_pixels(image,raw,raw,'wig')
    assert 0<keep.sum()<(raw==2).sum()
    result=slot_colors(image,keep,'wig')
    assert delta_e(rgb(result[0]['hex']),rgb(hair))<2

@pytest.mark.parametrize('skin',['#C98F70','#58392A'])
@pytest.mark.parametrize('matching',[True,False])
def test_skin_near_preserves_valid_garment_and_warns(skin,matching):
    garment=skin if matching else '#174BC4'
    image,raw=scene(garment,skin=skin)
    keep,warnings,unsafe=select_pixels(image,raw,raw,'top')
    assert slot_colors(image,keep,'top')
    assert ('color close to skin; verify' in warnings)==matching
    assert unsafe==matching

def test_skin_exclusion_even_if_cleaned_mask_mislabels_it():
    image,raw=scene('#080808')
    semantic=raw.copy()
    semantic[raw==11]=4
    keep,_,_=select_pixels(image,semantic,raw,'top')
    assert not np.any(keep[raw==11])

@pytest.mark.parametrize('slot,class_id,upper_light',[('shoes',9,True),('bottom',6,False)])
def test_sock_band_does_not_replace_brown_clothing(slot,class_id,upper_light):
    pixels=np.zeros((160,100,3),dtype=np.uint8)
    raw=np.zeros((160,100),dtype=int)
    raw[20:140,30:70]=class_id
    pixels[20:140,30:70]=rgb('#704A30')
    pixels[20:80 if upper_light else 20,30:70]=rgb('#F4F4F4')
    if not upper_light:
        pixels[80:140,30:70]=rgb('#F4F4F4')
    image=Image.fromarray(pixels)
    keep,warnings,unsafe=select_pixels(image,raw,raw,slot)
    assert 'socks/leg wear may be mixed in' in warnings
    assert unsafe
    assert delta_e(rgb(slot_colors(image,keep,slot)[0]['hex']),rgb('#704A30'))<2

def test_missing_hair_mask_empty_with_warning():
    image,raw=scene('#080808')
    keep,warnings,unsafe=select_pixels(image,raw,raw,'wig')
    assert not keep.any() and 'no hair mask' in warnings and unsafe

def test_gray_shirt_is_not_turned_white():
    image,raw=scene('#888888')
    keep,_,_=select_pixels(image,raw,raw,'top')
    assert slot_colors(image,keep,'top')[0]['hex']=='#888888'

def test_blue_costume_on_blue_background_is_preserved():
    image,raw=scene('#596CB4',background='#283B90')
    keep,_,_=select_pixels(image,raw,raw,'top')
    assert slot_colors(image,keep,'top')[0]['hex']=='#596CB4'

def test_primary_person_two_blocks_excludes_other_costume():
    pixels=np.zeros((160,100,3),dtype=np.uint8)
    raw=np.zeros((160,100),dtype=int)
    pixels[20:140,30:70]=rgb('#CC2244');raw[20:140,30:70]=4
    pixels[50:130,80:95]=rgb('#2277DD');raw[50:130,80:95]=4
    masks=[]
    for left,right in [(30,70),(80,95)]:
        mask=np.zeros((160,100));mask[:,left:right]=1
        masks.append(mask)
    primary=primary_person(masks)
    keep,_,_=select_pixels(Image.fromarray(pixels),raw,raw,'top',primary)
    assert not keep[:,80:].any()
    assert slot_colors(Image.fromarray(pixels),keep,'top')[0]['hex']=='#CC2244'

def test_absent_slot_has_no_style_or_candidates():
    from reference_extraction import ReferencePipeline
    from types import SimpleNamespace
    pipeline=ReferencePipeline(False)
    image,raw=scene('#446688')
    pipeline.segformer=SimpleNamespace(parse=lambda _: {'zones':{'top':[0,0,1,1]},'mask':raw})
    result=pipeline.extract(image)
    gloves=next(c for c in result['components'] if c['type']=='gloves')
    assert not gloves['colors'] and gloves['style'] is None and not gloves['candidates'] and gloves['band']=='low'
