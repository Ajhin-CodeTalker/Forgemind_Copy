import csv, json
from pathlib import Path
import cv2
root=Path('../forgemind-ai/datasets/Simple Clothing Images (Public Domain)/clothing-dataset-master/clothing-dataset-master')
allowed={'T-Shirt','Longsleeve','Pants','Shoes','Shirt','Dress','Outwear','Shorts','Skirt','Polo','Hoodie','Top','Blouse','Blazer'}
counts={}; entries=[]
with (root/'images.csv').open(encoding='utf8',newline='') as f:
 for row in csv.DictReader(f):
  label=row['label']
  if label not in allowed or counts.get(label,0)>=25: continue
  img=cv2.imread(str(root/'images'/f"{row['image']}.jpg"))
  if img is None: continue
  h,w=img.shape[:2]; img=cv2.resize(img[int(h*.2):int(h*.8),int(w*.2):int(w*.8)],(80,80),interpolation=cv2.INTER_LINEAR)
  rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB).reshape(-1,3).astype('int32')
  mask=(rgb.max(axis=1)-rgb.min(axis=1)>=24)&(rgb.max(axis=1)>=32); px=rgb[mask]
  if not len(px): continue
  features=[]
  for j in range(3): features.extend([round(float(((px[:,j]//64)==i).sum()/len(px)),5) for i in range(4)])
  features.append(round(float(len(px)/len(rgb)),5)); entries.append({'label':label,'features':features}); counts[label]=counts.get(label,0)+1
Path('src/data/photoFeatureIndex.json').write_text(json.dumps(entries,separators=(',',':')),encoding='utf8')
print(json.dumps({'total':len(entries),'counts':counts}))
