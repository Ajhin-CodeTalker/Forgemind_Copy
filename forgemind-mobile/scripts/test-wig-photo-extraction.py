"""Read-only six-image smoke of the existing local extraction service; no source images are modified."""
import json
from pathlib import Path
import requests
root=Path('../forgemind-ai/chracters_datasets/character_images-20261102T020538Z-1-001/character_images')
results=[]
for directory in sorted(root.iterdir()):
 if len(results)>=6:break
 if not directory.is_dir():continue
 files=[p for p in sorted(directory.iterdir()) if p.suffix.lower() in {'.jpg','.jpeg','.png','.webp'} and p.stat().st_size<=1024*1024]
 if not files:continue
 path=files[0]; record={'folder':directory.name,'photo':path.name}
 try:
  with path.open('rb') as f:r=requests.post('http://127.0.0.1:5055/api/extract-reference',files={'image':(path.name,f,'image/jpeg')},timeout=55)
  record['status']=r.status_code
  if r.ok:
   data=r.json(); hair=next((c for c in data.get('components',[]) if c.get('type')=='wig'),None)
   record.update({'method':data.get('method'),'wig_style':hair.get('style') if hair else None,'confidence':hair.get('band') if hair else None,'colors':[c.get('palette_id','unknown') for c in hair.get('colors',[])] if hair else []})
 except Exception as e:record['error']=type(e).__name__
 results.append(record);print(json.dumps(record),flush=True)
Path('docs/reports/WEAR-UI-2-wig-extraction.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf8')
