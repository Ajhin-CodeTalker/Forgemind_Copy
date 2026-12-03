"""DEV/regression only: real inference, derived pixel overlays, no raw copies."""
import argparse
import hashlib
import json
from pathlib import Path
import socket
import sys
import time
import os
os.environ['HF_HUB_OFFLINE'] = '1'
os.environ['TRANSFORMERS_OFFLINE'] = '1'
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
import numpy as np
from PIL import Image, ImageDraw, ImageOps
import torch
from reference_extraction import ReferencePipeline
from dataset_paths import dataset_paths
from segmentation_config import CLASS_TO_COMPONENT

def no_network(*args, **kwargs):
    raise RuntimeError('Trace proof disables Python socket connections/DNS')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--split',type=Path,required=True)
    parser.add_argument('--only',nargs='*')
    args=parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    socket.socket.connect=socket.socket.connect_ex=socket.create_connection=socket.getaddrinfo=no_network
    torch.set_num_threads(4)
    pipeline=ReferencePipeline()
    health=pipeline.health()
    (args.out/'health.json').write_text(json.dumps(health,indent=2),encoding='utf-8')
    assert all(health[k] for k in ('segmentation_loaded','pose_loaded','style_loaded')),health
    roots=dataset_paths()
    split=json.loads(args.split.read_text(encoding='utf-8'))
    dev={(r['dataset'],r['path']) for r in split['DEV']}
    samples=[('Aki','Aki_Chainsaw Man (1)/images (1).jpg'),
             ('Aira','Aira Shiratori_Dandadan (1)/images (1).jpg'),
             ('Akaza','Akaza - demon slayer (1)/download (1).jpg'),
             ('Batman','Batman_Batman (1)/images (1).jpg'),
             ('Ahri','Ahri - wild rift (1)/images (1).jpg'),
             ('Amber','Amber_Genshin (1)/images (1).jpg'),
             ('Alucard','Alucard_hellsing (1)/images (1).jpg')]
    # Remaining named characters: deterministic first image; identity recorded.
    for name,prefix in [('Makima','Makima_Chainsaw'),('Nezuko','Nezuko Kamado')]:
        row=next(r for r in split['DEV'] if r['dataset']=='matches' and r['path'].startswith('cosplay_matches/'+prefix))
        samples.append((name,row['path'].removeprefix('cosplay_matches/')))
    work=[]
    for name,rel in samples:
        assert ('matches','cosplay_matches/'+rel) in dev
        work.append((name,roots['matches']/'cosplay_matches'/rel,'DEV'))
    fixture_root=Path(__file__).resolve().parents[1]/'chracters_datasets/cosplay_matches/luck voltia - black clover'
    for name,rel in [('Luck-standard1','variant-1-standard-uniform/cosplay-1.jpg'),('Luck-standard3','variant-1-standard-uniform/cosplay-3.jpg'),('Luck-battle','variant-2-battle-ready/cosplay-1.jpg'),('Luck-casual','variant-3-casual-look/cosplay-1.jpg')]:
        work.append((name,fixture_root/rel,'REGRESSION ONLY'))
    original_parse=pipeline.segformer.parse
    captured={}
    def trace_parse(image):
        result=original_parse(image)
        captured['image']=image.copy()
        captured['result']=result
        return result
    pipeline.segformer.parse=trace_parse
    for name,path,group in work:
        if args.only and name not in args.only:
            continue
        before=hashlib.sha256(path.read_bytes()).hexdigest()
        with Image.open(path) as source:
            image=ImageOps.exif_transpose(source).convert('RGB')
        started=time.monotonic()
        result=pipeline.extract(image,timeout=180)
        elapsed=time.monotonic()-started
        mask=captured['result']['mask']
        rgb=np.asarray(captured['image'])
        # Every panel shows only pixels actually used for that slot, with dark
        # gray elsewhere. This is derived evidence, never a full-size copy.
        sheet=Image.new('RGB',(960,720),'#222222')
        draw=ImageDraw.Draw(sheet)
        for i,component in enumerate(result['components']):
            slot=component['type']
            z=component['zone']; h,w=mask.shape
            x0,y0,x1,y1=int(z[0]*w),int(z[1]*h),max(int(z[0]*w)+1,int(z[2]*w)),max(int(z[1]*h)+1,int(z[3]*h))
            used=np.zeros_like(mask,dtype=bool)
            used[y0:y1,x0:x1]=np.isin(mask[y0:y1,x0:x1],CLASS_TO_COMPONENT[slot])
            if hasattr(pipeline,'last_color_masks'):
                used=pipeline.last_color_masks.get(slot,used)
            overlay=np.full_like(rgb,35)
            overlay[used]=rgb[used]
            panel=ImageOps.contain(Image.fromarray(overlay),(315,310))
            x,y=(i%3)*320,(i//3)*360
            sheet.paste(panel,(x,y))
            draw.text((x,y+312),slot+' '+str([c['hex'] for c in component['colors']]),fill='white')
            draw.text((x,y+329),'sampled pixels: '+str(int(used.sum())),fill='white')
        sheet.save(args.out/(name+'-pixels.jpg'))
        # Raw and postprocessed semantic maps retained as derived indexed PNGs.
        Image.fromarray(captured['result']['mask_raw'].astype('uint8')).save(args.out/(name+'-classes.png'))
        after=hashlib.sha256(path.read_bytes()).hexdigest()
        assert before==after
        record={'status':'RAN','group':group,'source':str(path.relative_to(Path(__file__).resolve().parents[1])),
                'source_sha256':before,'unchanged':True,'elapsed_seconds':elapsed,'result':result}
        (args.out/(name+'.json')).write_text(json.dumps(record,indent=2),encoding='utf-8')
        print(name,round(elapsed,2),[(c['type'],[v['hex'] for v in c['colors']]) for c in result['components']],flush=True)

if __name__=='__main__':
    main()
