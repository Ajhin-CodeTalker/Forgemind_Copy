"""Create new data presets only; geometry is shared by every style."""
import pathlib,json,copy,sys
from forge_wig_data import APP,SHARED,write_new

template=json.loads((APP/'tools/wigs/preset_template.json').read_text())
fixed=copy.deepcopy(template)
for layer in fixed['layers']:
    if layer['name']=='Wig_Fringe':layer.update(length=1.0,spread=0)
    if layer['name']=='Wig_Top':layer.update(length=1.05,azimuthStart=.2,azimuthEnd=6.083185307)
    if layer['name']=='Wig_Back':layer.update(length=1.1)
for path in (APP/'tools/wigs/preset_template_attempt1.json',SHARED/'preset_template_attempt1.json'):write_new(path,fixed)
for id,attrs in {
    'spiky_short':{'overallLength':.6,'silhouette':'spiky','tipShape':'sharp'},
    'bob':{'overallLength':.85,'silhouette':'straight','tipShape':'soft-point'},
    'ponytail':{'overallLength':1.4,'structure':'ponytail'},
    'long_straight':{'overallLength':1.8,'silhouette':'straight'},
}.items():
    data=copy.deepcopy(fixed);data['id']=id;data['attributes'].update(attrs)
    for path in (APP/'tools/wigs'/f'{id}.json',SHARED/f'{id}.json'):write_new(path,data)
print('WIG_PRESETS template attempt 1 + four starter data presets')
