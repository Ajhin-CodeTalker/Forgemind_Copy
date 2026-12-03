"""Create final starter JSON revisions from bounded template attempt 2."""
import json,copy
from forge_wig_data import APP,SHARED,write_new
template=json.loads((APP/'tools/wigs/preset_template_attempt2.json').read_text())
for id in ('spiky_short','bob','ponytail','long_straight'):
    old=json.loads((APP/'tools/wigs'/f'{id}.json').read_text())
    new=copy.deepcopy(template);new['id']=id;new['attributes']=old['attributes']
    for path in (APP/'tools/wigs'/f'{id}_v2.json',SHARED/f'{id}_v2.json'):write_new(path,new)
print('WIG_FINAL_DATA four data-only starter revisions')
