import json
from pathlib import Path
from PIL import Image, ImageOps
O=Path(__file__).resolve().parent
v=json.loads((O/'inventory.json').read_text(encoding='utf-8'))
extra={1:2,2:2,18:1,30:6,31:5,37:0,26:2,40:5,107:0,176:1,197:11}
for n,j in extra.items():
    p=Path(v[n-1]['files'][j])
    with Image.open(p) as im:
        im=ImageOps.exif_transpose(im).convert('RGB')
        im.thumbnail((1200,1200))
        im.save(O/'details'/f'{n:03}_supplement.jpg',quality=92)
(O/'supplement_selections.json').write_text(json.dumps(extra,indent=2),encoding='utf-8')
print('Prepared',len(extra),'supplements')
