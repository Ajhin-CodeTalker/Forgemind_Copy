"""Train a small kNN index from public clothing labels. Dataset inputs are read-only."""
import csv, json, random
from pathlib import Path
import cv2
import numpy as np
root=Path('../forgemind-ai/datasets/Simple Clothing Images (Public Domain)/clothing-dataset-master/clothing-dataset-master')
label_slots={'T-Shirt':'top','Longsleeve':'top','Pants':'bottom','Shoes':'shoes','Shirt':'top','Dress':'top','Outwear':'top','Shorts':'bottom','Skirt':'bottom','Polo':'top','Hoodie':'top','Top':'top','Blouse':'top','Blazer':'top'}
rows={}
with (root/'images.csv').open(encoding='utf8',newline='') as f:
 for row in csv.DictReader(f):
  label=row['label']
  if label not in label_slots or len(rows.get(label,[]))>=25: continue
  img=cv2.imread(str(root/'images'/f"{row['image']}.jpg"))
  if img is None: continue
  h,w=img.shape[:2]; img=cv2.resize(img[int(h*.2):int(h*.8),int(w*.2):int(w*.8)],(80,80),interpolation=cv2.INTER_LINEAR)
  rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB).reshape(-1,3).astype('int32'); mask=(rgb.max(axis=1)-rgb.min(axis=1)>=24)&(rgb.max(axis=1)>=32); px=rgb[mask]
  if not len(px): continue
  features=[]
  for j in range(3): features.extend([round(float(((px[:,j]//64)==i).sum()/len(px)),5) for i in range(4)])
  edge=np.abs(rgb.reshape(80,80,3)[:,1:,:]-rgb.reshape(80,80,3)[:,:-1,:]).sum(axis=2)
  features.extend([round(float(len(px)/len(rgb)),5),round(float((edge>90).mean()),5)])
  rows.setdefault(label,[]).append({'label':label,'features':features})
rng=random.Random(42); train=[]; test=[]
for label,entries in sorted(rows.items()):
 rng.shuffle(entries); cut=int(len(entries)*.8); train.extend(entries[:cut]);test.extend(entries[cut:])
def predict(item):
 f=np.asarray(item['features']); ranked=sorted(((float(np.sqrt(np.mean((f-np.asarray(x['features']))**2))),x['label']) for x in train),key=lambda x:x[0])[:5]
 votes={}
 for distance,label in ranked: votes.setdefault(label,[]).append(distance)
 return sorted(votes,key=lambda label:(-len(votes[label]),sum(votes[label])/len(votes[label])))[0]
metrics={}
for item in test:
 actual=item['label']; prediction=predict(item)
 for key,correct in [('label:'+actual,prediction==actual),('slot:'+label_slots[actual],label_slots[prediction]==label_slots[actual])]:
  stat=metrics.setdefault(key,{'correct':0,'total':0}); stat['total']+=1;stat['correct']+=int(correct)
report={'seed':42,'train_count':len(train),'test_count':len(test),'metrics':metrics,'style_accuracy':'not measurable: style labels unavailable','wig_accuracy':'not measurable: wig attribute labels unavailable','limitations':'Evaluation is a small image-level split; it does not isolate photographers and does not measure 3D fit.'}
Path('src/data/photoFeatureIndex.json').write_text(json.dumps(train,separators=(',',':')),encoding='utf8')
Path('src/data/attireTrainingReport.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,indent=2))
