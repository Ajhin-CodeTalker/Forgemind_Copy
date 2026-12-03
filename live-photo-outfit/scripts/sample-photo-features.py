import cv2, json
import numpy as np
from pathlib import Path
samples=[]
for path in sorted(Path('test_inventory_images').glob('*.jpg')):
 if len(samples) >= 5: break
 img=cv2.imread(str(path));
 if img is None: continue
 h,w=img.shape[:2]; img=cv2.resize(img[int(h*.2):int(h*.8),int(w*.2):int(w*.8)],(80,80)); rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB).reshape(-1,3).astype('int32'); mask=(rgb.max(axis=1)-rgb.min(axis=1)>=24)&(rgb.max(axis=1)>=32); px=rgb[mask]; features=[]
 if not len(px): continue
 for j in range(3): features.extend([float(((px[:,j]//64)==i).sum()/len(px)) for i in range(4)])
 features.append(float(len(px)/len(rgb))); edge=np.abs(rgb.reshape(80,80,3)[:,1:,:]-rgb.reshape(80,80,3)[:,:-1,:]).sum(axis=2); features.append(float((edge>90).mean())); bins={}
 for r,g,b in px:
  key=(int(r)//32,int(g)//32,int(b)//32); entry=bins.setdefault(key,[0,0,0,0]); entry[0]+=1;entry[1]+=int(r);entry[2]+=int(g);entry[3]+=int(b)
 v=max(bins.values(),key=lambda entry:entry[0]); color='#'+''.join(f'{round(n/v[0]):02X}' for n in v[1:]); samples.append({'file':path.name,'color':color,'features':features})
print(json.dumps(samples))
