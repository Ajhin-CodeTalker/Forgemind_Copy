"""Bounded data-only starter corrections; original presets/builds retained."""
import copy,json
from forge_wig_data import APP,SHARED,write_new
for attempt in (1,2):
    for id in ('spiky_short','bob','ponytail','long_straight'):
        preset=json.loads((APP/'tools/wigs'/f'{id}_v2.json').read_text())
        if id=='spiky_short':
            preset['attributes']['overallLength']=.8 if attempt==1 else 1.0
            preset['attributes']['volume']=1.2 if attempt==1 else .75
        if id=='ponytail':preset['attributes']['overallLength']=1.8 if attempt==1 else 2.4
        overall=preset['attributes']['overallLength']
        for layer in preset['layers']:
            if layer['name'] in ('Wig_Top','Wig_Fringe'):
                layer['length']/=overall
            if layer['name']=='Wig_Fringe':layer['width']=1.05 if attempt==1 else 1.15
            if id=='long_straight' and layer['name']=='Wig_Mid':layer['length']/=overall
        for target in (APP/'tools/wigs'/f'{id}_attempt{attempt}.json',SHARED/f'{id}_attempt{attempt}.json'):
            write_new(target,preset)
print('WIG_PRESET_FIXES two bounded data revisions each')
