"""Read-only image and asset inventory for the user's dataset directories."""
import json,os
from pathlib import Path
base=Path('../forgemind-ai'); roots=[base/'datasets'/'Simple Clothing Images (Public Domain)',base/'chracters_datasets'/'character_images',base/'chracters_datasets'/'character_images-20261102T020538Z-1-001',base/'chracters_datasets'/'cosplay_matches',base/'chracters_datasets'/'cosplay_matches-20261102T021118Z-1-001',base/'chracters_datasets'/'owned_attire',base/'chracters_datasets'/'ForgeMind_Female_Runtime_Assets_V3',base/'chracters_datasets'/'ForgeMind_Male_Runtime_Assets_V9',base/'chracters_datasets'/'Wigs_V2_Shared',base/'chracters_datasets'/'Both_Model']
result=[]
for root in roots:
 counts={'images':0,'glb':0,'blend':0};subs=[]
 for current,dirs,files in os.walk(root):
  if Path(current)==root:subs=sorted(dirs)
  for filename in files:
   ext=Path(filename).suffix.lower()
   if ext in {'.jpg','.jpeg','.png','.webp'}:counts['images']+=1
   elif ext=='.glb':counts['glb']+=1
   elif ext=='.blend':counts['blend']+=1
 result.append({'path':str(root),'subfolders':subs,**counts})
Path('docs/reports').mkdir(parents=True,exist_ok=True)
Path('docs/reports/WEAR-UI-2-dataset-audit.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
print(json.dumps(result,indent=2))
