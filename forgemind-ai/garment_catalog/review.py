import json, csv
from pathlib import Path
from collections import Counter
from PIL import Image, ImageOps
from build_catalog import write_csv
O=Path(__file__).resolve().parent
PALETTE={'black':'#222329','white':'#e6e4df','gray':'#85858b','silver':'#bec3c9','gold':'#b69b59','red':'#a6383e','burgundy':'#702c42','pink':'#d287a5','purple':'#74548c','navy':'#29354d','blue':'#3d6a9e','teal':'#367e85','green':'#44745e','mint':'#c6d9ca','brown':'#695044','auburn':'#a75d41','blonde':'#dcc795','orange':'#d57537','yellow':'#ddbe4a','cream':'#dcd3b6'}
def compact(start, data):
    rows=[]
    for line in data.strip().splitlines():
        fields=line.split(' ~ ')
        full=fields[0]=='Y'
        descriptions=fields[1:8]
        vals=[]
        for slot,desc in enumerate(descriptions):
            piece='none'; gap='No corresponding existing piece'
            if desc in ('none','bare feet','bare hands'): gap='none'
            if slot==1:
                if 'long-sleeve' in desc: piece='Top_LongSleeve'; gap='Collar, closure, trim and silhouette details specified in description'
                elif 'short-sleeve' in desc: piece='Top_TShirt'; gap='Collar, closure and trim specified in description'
                elif 'sleeveless' in desc: piece='Top_Tank'; gap='Neckline, trim and silhouette specified in description'
            if slot==2:
                if 'pants' in desc: piece='Bottom_Pants'; gap='Fit, hem and decorative details specified in description'
                elif 'shorts' in desc: piece='Bottom_Shorts'; gap='Fit and decorative details specified in description'
                elif 'dress' in desc: piece='Dress_Long'; gap='Bodice, sleeve, hem and slit details specified in description'
                elif 'skirt' in desc: piece='Bottom_LongSkirt' if any(x in desc for x in ['ankle','floor','long skirt']) else 'Bottom_Skirt'; gap='Pleats, layers, hem and decorative details specified in description'
            if slot==4 and 'boots' in desc: piece='Footwear_Boots'; gap='Height, toe, heel and trim specified in description'
            if slot==5 and 'gloves' in desc: piece='Accessory_Gloves'; gap='Length, openings, armor and trim specified in description'
            import re
            colors=[{'name':k,'hex':v,'accuracy':'approx'} for k,v in PALETTE.items() if re.search(r'\b'+k+r'\b',desc)]
            desc += ''.join(f'; {c["name"]} {c["hex"]} approx' for c in colors)
            vals.append('|'.join([desc,piece,gap]))
        notes=[fields[8]] if fields[8]!='-' else []
        notes+=['Unspecified or obscured construction, secondary hair color, and hidden layers: uncertain. Colors approximate from visible reference.']
        rows.append([full,*vals,notes,fields[9].split(';') if fields[9]!='-' else []])
    commit(start,rows)
def prepare(start, picks):
    inv=json.loads((O/'inventory.json').read_text(encoding='utf-8'))
    ss=json.loads((O/'selections.json').read_text()) if (O/'selections.json').exists() else []
    for n,k in enumerate(picks,start):
        r=inv[n-1]
        if k is None: continue
        p=r['files'][k]
        with Image.open(p) as im:
            im=ImageOps.exif_transpose(im).convert('RGB')
            scale=1200/max(im.size)
            im=im.resize((round(im.width*scale),round(im.height*scale)))
            im.save(O/'details'/f'{n:03d}.jpg',quality=92)
        ss=[x for x in ss if x['index']!=n]+[dict(index=n,file=p)]
    (O/'selections.json').write_text(json.dumps(ss,indent=2),encoding='utf-8')

def commit(start, rows):
    inv=json.loads((O/'inventory.json').read_text(encoding='utf-8'))
    cat=json.loads((O/'character_catalog.json').read_text(encoding='utf-8'))
    ss={x['index']:x for x in json.loads((O/'selections.json').read_text())}
    for n,row in enumerate(rows,start):
        r=inv[n-1]
        # Each row explicitly authored after opening sheet and resized reference.
        full, hair, top, bottom, outer, feet, arms, acc, notes, needs = row
        slots={}
        for key,value in zip(['wig_hair','top','bottom','outer_layers','footwear','hands_arms','accessories'],[hair,top,bottom,outer,feet,arms,acc]):
            desc,piece,gap=value.split('|')
            slots[key]=dict(description=desc,closest_existing_piece=piece,gap=gap)
        p=ss[n]['file'] if n in ss else ''
        rec=dict(name=r['name'],game=r['game'],folder=r['folder'],image_count=r['image_count'],full_body=full,best_image_path=p,picked_image_paths=[p] if full else [],best_partial_image_path=p if not full else '',reviewed_contact_sheet=r['sheet'],reviewed_detail_image=str(O/'details'/f'{n:03d}.jpg') if p else '',slots=slots,uncertainty_notes=notes,missing_types=needs,coverage='partly' if any(x['closest_existing_piece']!='none' for x in slots.values()) else 'not at all')
        cat=[x for x in cat if x['folder']!=r['folder']]+[rec]
        r.update(full_body=full,best_image_path=p,review_status='reviewed')
    cat.sort(key=lambda x:x['folder'].casefold())
    (O/'character_catalog.json').write_text(json.dumps(cat,indent=2,ensure_ascii=False),encoding='utf-8')
    (O/'inventory.json').write_text(json.dumps(inv,indent=2,ensure_ascii=False),encoding='utf-8')
    write_csv(inv)
    (O/'progress.txt').write_text(f'Characters: {len(inv)}; images: {sum(r["image_count"] for r in inv)}\nReviewed: {len(cat)}; next character index: {len(cat)+1}\nFull body confirmed: {sum(x["full_body"] for x in cat)}\nPending: {len(inv)-len(cat)}\nAll reviewed records based on opened contact sheet and opened 1200px detail. Empty folders have no detail.\n',encoding='utf-8')
    tally(cat,len(inv))

def tally(cat,total):
    needs=Counter(v for r in cat for v in set(r['missing_types']))
    lines=['# Garment and wig tally',f'Visual review: {len(cat)}/{total} characters. Counts concern the selected outfit per folder; variants are not merged. Colors are visual approximations. Garment coverage is inferred from supplied names only; existing meshes were not inspected. Wig absence prevents complete character coverage.','', '## Build priorities (characters requiring type)']
    lines += [f'{i}. {k}: {v}' for i,(k,v) in enumerate(needs.most_common(),1)]
    lines += ['', '## Coverage',str(dict(Counter(r['coverage'] for r in cat))), '', '## Descriptive counts','Slot descriptions below retain sleeve, hem, collar, footwear and wig attributes without silently merging uncertain categories.']
    for key in ['top','bottom','outer_layers','wig_hair','footwear']:
        lines += ['',f'### {key}']+[f'- {k}: {v}' for k,v in Counter(r['slots'][key]['description'] for r in cat).most_common()]
    lines += ['','## Clearest distinctive full-body candidates','Pending final comparative ranking after all characters are reviewed.']
    (O/'garment_tally.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
