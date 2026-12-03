"""Derive searchable attributes and aggregate reviewed observations only. No dataset writes."""
import json,re,csv
from collections import Counter
from pathlib import Path
from review import PALETTE
from build_catalog import write_csv
O=Path(__file__).resolve().parent
inv=json.loads((O/'inventory.json').read_text(encoding='utf-8'))
cat=json.loads((O/'character_catalog.json').read_text(encoding='utf-8'))
assert len(cat)==len(inv)==202

def first(s,terms,default='uncertain'):
    return next((label for words,label in terms if any(w in s for w in words)),default)

def colors(s):
    matches=[]
    for name,hexval in PALETTE.items():
        m=re.search(r'\b'+name+r'\b',s)
        if m: matches.append((m.start(),dict(name=name,hex=hexval,accuracy='approx')))
    # Original hand-authored values take precedence over palette where provided.
    for name,hexval in re.findall(r'([A-Za-z]+)\s+(#[0-9a-fA-F]{6})\s+approx',s):
        for _,c in matches:
            if c['name']==name.lower(): c['hex']=hexval
    return [c for _,c in sorted(matches,key=lambda x:x[0])]

hemterms=[(['cropped'],'cropped'),(['floor'],'floor'),(['ankle'],'ankle'),(['calf'],'calf'),(['knee'],'knee'),(['thigh'],'thigh'),(['hip'],'hip'),(['short'],'short')]
wigterms=[(['no hair','bald'],'bald'),(['uncertain'],'uncertain'),(['twin braids','twin braid'],'twin braids'),(['single braid','long braid'],'single braid'),(['crown braid'],'crown braid'),(['braid extensions','braided extensions'],'bob with braided extensions'),(['twin tails'],'twin tails'),(['twin loop buns','twin buns','twin loop'],'twin buns'),(['twin thin braids'],'bob with twin braids'),(['pompadour'],'pompadour'),(['buzz cut'],'buzz cut'),(['bowl cut'],'bowl cut'),(['topknot'],'topknot'),(['half bun'],'half bun'),(['bun'],'bun'),(['ponytail','pony tail'],'ponytail'),(['nape tail','nape-tail'],'nape tail'),(['radial'],'radial spikes'),(['spik','large spikes','tall crest'],'spiky'),(['twists'],'twists'),(['mane'],'mane'),(['bob'],'bob'),(['shag','layered'],'layered shag'),(['wavy','waves','curly','curled'],'wavy/curly loose'),(['swept-back','swept back','slicked'],'swept back'),(['straight'],'straight loose'),(['tousled'],'tousled loose')]
garmentterms=[(['uncertain'],'uncertain'),(['bare chest'],'bare chest'),(['bodysuit','catsuit'],'bodysuit/catsuit'),(['corset'],'corset'),(['blazer'],'blazer'),(['waistcoat','vest'],'vest/waistcoat'),(['kimono'],'kimono'),(['gi ','martial tunic'],'martial top'),(['wrap top','wrap tunic'],'wrap top'),(['robe'],'robe'),(['tunic'],'tunic'),(['jersey'],'sports jersey'),(['shirt','blouse'],'shirt/blouse'),(['tank'],'tank'),(['jacket','uniform'],'jacket/uniform'),(['armored','armor'],'armor'),(['bodice'],'bodice'),(['top'],'top')]
footterms=[(['uncertain'],'uncertain'),(['bare feet','tentacle feet'],'bare feet/nonhuman'),(['boots'],'boots'),(['cleats'],'cleats'),(['sandals'],'sandals'),(['sneakers'],'sneakers'),(['loafers'],'loafers'),(['slippers','slip-on'],'slip-on/slippers'),(['heels'],'heels'),(['shoes'],'shoes')]
for r in cat:
    s=r['slots']
    if r['folder'].startswith('Jay jo'):
        s['footwear'].update(description='Dark gray low cycling shoes with visible straps; gray #55565a approx',closest_existing_piece='none',gap='Low cycling shoe shape and straps')
        s['hands_arms'].update(description='Gray fingerless cycling gloves; gray #626368 approx',closest_existing_piece='Accessory_Gloves',gap='Open fingers and cycling padding')
        s['accessories'].update(description='Bicycle, held helmet, thin necklace; black #242424 approx',closest_existing_piece='none',gap='Bicycle, helmet and necklace')
    for key,v in s.items():
        desc=v['description'].lower().split(';')[0]
        v['colors']=colors(v['description'])
        v['main_color']=v['colors'][0] if v['colors'] else 'uncertain' if 'uncertain' in desc else 'none'
        v['secondary_or_trim_color']=v['colors'][1:] or ('uncertain' if 'uncertain' in desc else 'none visible')
        if key=='wig_hair':
            v.update(style=first(desc,wigterms),length=first(desc,[(['very long'],'very long'),(['long'],'long'),(['shoulder'],'shoulder'),(['chin'],'chin'),(['short'],'short'),(['medium'],'medium'),(['bald','no hair'],'none')]),bangs=first(desc,[(['no bangs','no hanging bangs'],'none'),(['blunt','straight bangs'],'blunt/straight'),(['side bangs','side fringe','swept','side-part'],'side/swept'),(['parted','center bangs'],'parted'),(['pointed','fringe'],'pointed/fringe')]),volume=first(desc,[(['very high volume'],'very high'),(['high volume'],'high'),(['medium volume'],'medium'),(['low volume'],'low')]))
            v['gradient']='visible gradient/tips/streak noted' if any(x in desc for x in ['gradient','tips','streak','split-color','split color']) else 'none visible; hidden portions uncertain'
        elif key=='top':
            v.update(type=first(desc,garmentterms),sleeve_length=first(desc,[(['sleeveless'],'none'),(['three-quarter'],'three-quarter'),(['long-sleeve','long sleeve','long wide-sleeve','long bell-sleeve'],'long'),(['short-sleeve','short sleeve'],'short'),(['bare chest'],'none')]),collar=first(desc,[(['sweetheart'],'sweetheart'),(['off-shoulder'],'off-shoulder'),(['pointed-collar','pointed collar'],'pointed'),(['high-neck','high-collar','high collar','high neck','stand-collar'],'high/stand'),(['scoop'],'scoop'),(['crew'],'crew'),(['hal ter','halter'],'halter'),(['deep v',' v ','v-neck'],'V/wrap'),(['no collar','collarless'],'collarless')]),fit=first(desc,[(['fitted'],'fitted'),(['loose'],'loose')]),length=first(desc,hemterms))
        elif key=='bottom':
            v.update(type=first(desc,[(['uncertain'],'uncertain'),(['shorts','bloomers'],'shorts/bloomers'),(['pants','jeans'],'pants'),(['skirt'],'skirt'),(['dress','kimono'],'dress'),(['robe'],'robe'),(['briefs'],'briefs')]),length=first(desc,hemterms),fit=first(desc,[(['pleated'],'pleated'),(['wide'],'wide'),(['flared'],'flared'),(['straight'],'straight'),(['fitted'],'fitted'),(['loose'],'loose')]))
        elif key=='footwear': v.update(type=first(desc,footterms),height=first(desc,[(['thigh'],'thigh'),(['knee'],'knee'),(['calf'],'calf'),(['ankle'],'ankle'),(['bare feet'],'none')]))
    r['picked_image_paths']=[r['best_image_path']] if r['full_body'] else []
    r['observed_image_paths']=[r['best_image_path']] if r['best_image_path'] else []
    r['review_status']='reviewed' if r['image_count'] else 'empty_folder'
    # Coverage here concerns visible core attire, excluding wigs, props, jewelry and surface colors.
    clothing=' '.join(s[k]['description'].lower().split(';')[0] for k in ['top','bottom','outer_layers','footwear','hands_arms'])
    core=[s[k] for k in ['top','bottom','footwear','hands_arms']]
    mapped=sum(v['closest_existing_piece']!='none' for v in core)
    r['coverage']='partly' if mapped else 'not at all'
    if r['folder'] in ['Haruka nanase - free','Ohma tokita - kengan ashura']:
        r['coverage']='well'
        r['coverage_notes']='Core visible apparel is plain shorts with bare chest and feet. Surface details and wig excluded; gender-specific mesh fit uncertain.'
    else: r['coverage_notes']='Name-based base-shape estimate only. Distinctive construction or footwear remains missing; hidden details uncertain. Wigs, props and jewelry excluded from this rating.'

# Retain explicitly observed eye/footwear corrections without adding unviewed detail.
jay=next(r for r in cat if r['folder'].startswith('Jay jo'))
jay['uncertainty_notes']=[n for n in jay['uncertainty_notes'] if not n.startswith('Selected bicycle reference')]
jay['uncertainty_notes'].append('Selected bicycle reference has fingerless gloves and dark low cycling shoes with straps; glasses are not clearly visible.')

assert all(isinstance(r['full_body'],bool) for r in cat)
assert all(len(r['picked_image_paths'])<=3 for r in cat)
for r in cat:
    if r['best_image_path']: assert Path(r['best_image_path']).is_file()
    assert Path(r['reviewed_contact_sheet']).is_file()
    if r['image_count']: assert Path(r['reviewed_detail_image']).is_file()
(O/'character_catalog.json').write_text(json.dumps(cat,indent=2,ensure_ascii=False),encoding='utf-8')
byfolder={r['folder']:r for r in cat}
for r in inv: r.update(full_body=byfolder[r['folder']]['full_body'],best_image_path=byfolder[r['folder']]['best_image_path'])
write_csv(inv)

# Count each character once per label; broad family rollups complement exact build needs.
needs=Counter(x for r in cat for x in set(r['missing_types']))
families={
 'Short spiky / tousled wig': lambda x: 'wig' in x.lower() and any(t in x.lower() for t in ['short spik','short tousled','tall spik','tall crest']),
 'Long loose straight / wavy / layered wig': lambda x: 'wig' in x.lower() and any(t in x.lower() for t in ['long straight','long wavy','long layered','long gradient','long loose']),
 'Ponytail / topknot / bun wig': lambda x: 'wig' in x.lower() and any(t in x.lower() for t in ['ponytail','topknot','bun','nape-tail']),
 'Bob / short straight / shag wig': lambda x: 'wig' in x.lower() and any(t in x.lower() for t in ['bob','short straight','short shag','layered shag','bowl']),
 'Collared button shirt / blouse': lambda x: 'collared shirt' in x.lower() or 'collared blouse' in x.lower(),
 'Long coat / tailcoat': lambda x: any(t in x.lower() for t in ['long coat','tailcoat','military coat','long uniform coat','sleeveless long coat']),
 'Cape / shoulder mantle': lambda x: any(t in x.lower() for t in ['cape','mantle','stole','shoulder drape','fur stole']),
 'Bracers / rigid arm guards': lambda x:'bracer' in x.lower() or 'armored cuff' in x.lower(),
 'Sandals (including heeled / platform)': lambda x:'sandal' in x.lower(),
 'Armor components / powered armor': lambda x:'armor' in x.lower() and 'gloves' not in x.lower(),
 'Sneakers / sports footwear':lambda x:any(t in x.lower() for t in ['sneakers','cleats','boxing boots']),
 'Dress shoes / loafers':lambda x:any(t in x.lower() for t in ['dress shoes','loafers','slip-on']),
 'Wrap tunic / robe / kimono / haori':lambda x:any(t in x.lower() for t in ['wrap tunic','robe','kimono','haori','martial tunic']),
 'Wide / balloon / hakama pants':lambda x:any(t in x.lower() for t in ['balloon pants','hakama pants','wide pleated pants','wide cropped pants','wide martial pants']),
 'Bodysuit / catsuit':lambda x:any(t in x.lower() for t in ['bodysuit','catsuit']),
 'Waistcoat / vest':lambda x:'waistcoat' in x.lower() or 'vest' in x.lower(),
 'Detached sleeves':lambda x:'detached' in x.lower(),
 'Corset / structured bodice':lambda x:'corset' in x.lower() or 'bodice' in x.lower(),
 'Waist sash / obi / wrap':lambda x:any(t in x.lower() for t in ['waist sash','obi','waist wrap','rope sash']),
 'School blazer / suit jacket':lambda x:'blazer' in x.lower() or 'suit jacket' in x.lower(),
 'Stockings / tights / leggings':lambda x:any(t in x.lower() for t in ['stockings','tights','leggings','thigh socks']),
 'Twin tails / twin braid wig':lambda x:'wig' in x.lower() and any(t in x.lower() for t in ['twin tails','twin braid']),
}
family_counts=Counter({k:sum(any(fn(x) for x in r['missing_types']) for r in cat) for k,fn in families.items()})
lines=['# Garment and wig catalog tally','',f'202 character folders; 1,092 images; {sum(r["full_body"] for r in cat)} qualifying full-body references; 0 unreadable image files; 1 empty folder.','',
'All 202 contact sheets and 201 selected detail images were opened for visual review. Detail copies have a 1,200 px long side; enlargement does not create detail. One outfit/reference is selected per folder. Alternate skins are noted but are not combined into invented outfits. Folder names are retained, including duplicate characters and uncertain labels. A false full_body value means no clear standing, uncropped head-to-both-feet reference was confirmed, even where an action image shows most or all of the body.','',
'Colors are visual approximate hex values, not sampled fabric specifications. Unknown or hidden attributes remain uncertain. Counts use reviewed observations only. Garment meshes were not inspected; closest_existing_piece is a name-based starting shape.','', '## A. Counts across characters']
def table(title,counter):
    lines.extend(['',f'### {title}','','| Type | Characters |','|---|---:|'])
    lines.extend(f'| {k} | {v} |' for k,v in counter.most_common())
for title,key,attr in [('Top garment type','top','type'),('Bottom garment type','bottom','type'),('Top sleeve length','top','sleeve_length'),('Top hem length','top','length'),('Bottom hem length','bottom','length'),('Top collar / neckline','top','collar'),('Wig style','wig_hair','style'),('Footwear type','footwear','type')]:
    table(title,Counter(r['slots'][key][attr] for r in cat))
garment_labels=['bodysuit','catsuit','shirt','blouse','tank','vest','waistcoat','blazer','jacket','uniform','tunic','robe','kimono','haori','poncho','corset','bodice','pants','shorts','skirt','dress','cape','coat','mantle','sash','obi','armor','boots','sneakers','sandals','heels','loafers','gloves','bracers','gaiters','stockings','tights','leggings','apron','scarf']
all_types=Counter()
outer_hems=Counter()
for r in cat:
    observed=' '.join(r['slots'][k]['description'].lower().split(';')[0] for k in ['top','bottom','outer_layers','footwear','hands_arms'])
    for label in garment_labels:
        if re.search(r'\b'+label+r'\b',observed) and not re.search(r'\bno '+label+r'\b',observed): all_types[label]+=1
    outer=r['slots']['outer_layers']['description'].lower().split(';')[0]
    outer_hems['none' if outer=='none' else first(outer,hemterms)]+=1
table('All visible garment types, all apparel slots (nonexclusive)',all_types)
table('Outer-layer primary hem length',outer_hems)
table('Outer layer / construction needs (nonexclusive families)',family_counts)
lines.extend(['','Hem counts apply to the primary top and bottom description. Coats, capes and other secondary layers are counted separately by build family. Uncertain means the attribute is obscured or not explicitly resolved in the visual description.','', '## B. Coverage by the ten existing garments','',
'Coverage measures core visible apparel, excluding wigs, jewelry and props. Well = the visible main garment shapes can be represented with listed basics, allowing color/texture changes; partly = useful starting shapes exist but distinctive construction or footwear is absent; not at all = no supported visible core shape can be established. Body/gender fit remains uncertain because only garment names were provided. All characters needing visible hair still require a wig asset.'])
coverage=Counter(r['coverage'] for r in cat)
table('Whole core outfit coverage',Counter({k:coverage[k] for k in ['well','partly','not at all']}))
pieces=['Top_LongSleeve','Top_TShirt','Top_Tank','Bottom_Pants','Bottom_Shorts','Bottom_Skirt','Bottom_LongSkirt','Dress_Long','Footwear_Boots','Accessory_Gloves']
table('Characters with a closest-piece match (partial matches included)',Counter({p:sum(any(v['closest_existing_piece']==p for v in r['slots'].values()) for r in cat) for p in pieces}))
lines.extend(['','## C. Ranked build priorities','', 'Broad families below combine compatible needs; counts are distinct character folders, not image counts. Families overlap and must not be added together. They represent visible missing forms, not assertions about the existing meshes.'])
table('Ranked garment / wig families',family_counts)
table('Exact observed build needs',needs)
lines.extend(['','## D. Fifteen clear, distinctive full-body references','', 'Editorial shortlist balancing visible costume detail, distinctive silhouettes, and uncluttered standing views. This is a qualitative ranking, not a measured image-quality score.','', '| Rank | Character folder | Distinctive visible attire | Original reference |','|---:|---|---|---|'])
chosen=[(168,'Multi-view gothic bell-sleeve dress, apron, lace stockings and bonnet'),(202,'Ornate fitted tailcoat, waistcoat and structured cuffs'),(181,'Buckle-fastened split coat and asymmetric mechanical arm'),(183,'Embroidered long coat and tall boots'),(192,'Radial multicolor wig, gold collar, cape and balloon pants'),(35,'Long dark coat and combat boots'),(36,'Fur-collared calf coat and wrapped boot straps'),(38,'Spiky wig, shoulder armor and harness'),(180,'Double-breasted military coat and bow'),(161,'Ragged sleeveless martial gi and padded gloves'),(18,'Armored bodice and flowing split white dress panels'),(33,'Crown braid, high-collar tunic and blue shoulder drapes'),(198,'Wide-sleeve tunic, balloon pants, harness and waist apron'),(177,'Sleeveless vest, jeans, cap and ponytail'),(166,'Long blunt-bang wig, hakama and contrasting haori')]
for rank,(idx,why) in enumerate(chosen,1):
    r=byfolder[inv[idx-1]['folder']]
    assert r['full_body']
    lines.append(f'| {rank} | {r["folder"]} | {why} | {r["best_image_path"]} |')
(O/'garment_tally.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
(O/'progress.txt').write_text(f'COMPLETE\nCharacters reviewed: 202/202\nImages inventoried: 1092\nSheets generated and opened: 202\nSelected detail images opened: 201 (one empty folder)\nQualifying full-body characters: {sum(r["full_body"] for r in cat)}\nUnreadable image files: 0\nBatches committed: 20 batches of 10 plus final batch of 2\nFinal aggregate tally and qualitative shortlist written.\nDataset read-only; no git commands, network calls or app-code edits.\n',encoding='utf-8')
manifest=O/'written_files.txt'
files=sorted(set([p.resolve() for p in O.rglob('*') if p.is_file()]+[manifest.resolve()]),key=str)
manifest.write_text('\n'.join(map(str,files))+'\n',encoding='utf-8')
print(json.dumps(dict(total_characters=len(cat),full_body=sum(r['full_body'] for r in cat),top_10_missing=family_counts.most_common(10),coverage=coverage,written_files=len(files),manifest=str(manifest)),indent=2))
