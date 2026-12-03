from pathlib import Path
import csv, json
from PIL import Image, ImageOps, ImageDraw

OUT = Path(__file__).resolve().parent
SOURCE = OUT.parent / 'chracters_datasets' / 'character_images-20261102T020538Z-1-001' / 'character_images'

def inventory():
    (OUT/'sheets').mkdir(exist_ok=True)
    records, errors = [], []
    for index, folder in enumerate(sorted(SOURCE.iterdir(), key=lambda p:p.name.casefold())):
        if not folder.is_dir(): continue
        files = sorted([p for p in folder.rglob('*') if p.suffix.lower() in ('.jpg','.jpeg','.png','.webp')], key=lambda p:str(p).casefold())
        name, sep, game = folder.name.partition('_')
        if not sep:
            name, sep, game = folder.name.partition(' - ')
        if not sep:
            name, game = folder.name, 'uncertain'
        rec = dict(folder=folder.name, name=name.strip(), game=game.strip(), image_count=len(files), full_body='uncertain', best_image_path='', review_status='pending', files=[str(p) for p in files])
        thumbs=[]
        for p in files:
            try:
                with Image.open(p) as im:
                    im=ImageOps.exif_transpose(im).convert('RGB')
                    thumb=ImageOps.contain(im,(256,256))
                    tile=Image.new('RGB',(280,310),'#e8e8e8')
                    tile.paste(thumb,((280-thumb.width)//2,0))
                    d=ImageDraw.Draw(tile)
                    label=p.name
                    for line in range(3): d.text((4,260+line*15), label[line*36:(line+1)*36], fill='black')
                    thumbs.append(tile)
            except Exception as exc: errors.append(f'{p}\t{type(exc).__name__}: {exc}')
        cols=min(6,max(1,len(thumbs)))
        rows=max(1,(len(thumbs)+cols-1)//cols)
        sheet=Image.new('RGB',(cols*280,rows*310+35),'white')
        ImageDraw.Draw(sheet).text((8,8),folder.name,fill='black')
        for i,tile in enumerate(thumbs): sheet.paste(tile,((i%cols)*280,35+(i//cols)*310))
        sheet_path=OUT/'sheets'/f'{index+1:03d}.jpg'
        sheet.save(sheet_path,quality=85)
        rec['sheet']=str(sheet_path)
        records.append(rec)
        print(f'{index+1}: {folder.name}: {len(files)}',flush=True)
        (OUT/'inventory.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
    (OUT/'errors.txt').write_text('\n'.join(errors) if errors else 'No unreadable image files.\n',encoding='utf-8')
    write_csv(records)
    (OUT/'character_catalog.json').write_text('[]\n',encoding='utf-8')
    (OUT/'progress.txt').write_text(f'Inventory and contact sheets complete: {len(records)} characters, {sum(r["image_count"] for r in records)} images.\nVisual review pending. full_body=uncertain means not yet reviewed.\n',encoding='utf-8')

def write_csv(records):
    with (OUT/'characters.csv').open('w',newline='',encoding='utf-8-sig') as f:
        w=csv.DictWriter(f,fieldnames=['name','game','image_count','full_body','best_image_path'])
        w.writeheader()
        w.writerows({k:r[k] for k in w.fieldnames} for r in records)

if __name__=='__main__': inventory()
