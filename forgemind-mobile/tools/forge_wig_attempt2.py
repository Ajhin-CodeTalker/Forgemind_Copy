"""Final bounded template correction. New JSON files, originals retained."""
import json,copy
from forge_wig_data import APP,SHARED,write_new
p=json.loads((APP/'tools/wigs/preset_template_attempt1.json').read_text())
for l in p['layers']:
    if l['name']=='Wig_Fringe':l['width']=.95
    if l['name']=='Wig_Top':l.update(azimuthStart=0,azimuthEnd=6.283185307)
c=json.loads((APP/'tools/wigs/wig_config.json').read_text())
c['mesh'].update(centerPartSpread=.25,bluntTipWidth=.8,sharpTipWidth=.008,roundTipPower=.35)
for name,value in [('preset_template_attempt2.json',p),('wig_config_attempt2.json',c)]:
    for path in (APP/'tools/wigs'/name,SHARED/name):write_new(path,value)
print('WIG_ATTEMPT2 new config/preset')
