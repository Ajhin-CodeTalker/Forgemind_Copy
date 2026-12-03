"""Apply manual visual framing and visibility review; writes only within this folder."""
import csv,json,re
from collections import Counter
from pathlib import Path
O=Path(__file__).resolve().parent
def read(name): return json.loads((O/name).read_text(encoding='utf-8'))
cat=read('character_catalog.json'); inv=read('inventory.json')
# Immutable starting point makes reruns and interrupted batches reproducible.
backup=O/'catalog_before_addendum.json'
if not backup.exists(): backup.write_text(json.dumps(cat,ensure_ascii=False,indent=2),encoding='utf-8')
cat=json.loads(backup.read_text(encoding='utf-8'))
def repair_text(value):
    if isinstance(value,dict): return {k:repair_text(v) for k,v in value.items()}
    if isinstance(value,list): return [repair_text(v) for v in value]
    if isinstance(value,str):
        try:
            fixed=value.encode('cp1252').decode('utf-8')
            return fixed
        except (UnicodeEncodeError,UnicodeDecodeError): return value
    return value
cat=repair_text(cat); inv=repair_text(inv)
prior_tally=O/'tally_before_addendum.md'
if not prior_tally.exists(): prior_tally.write_text((O/'garment_tally.md').read_text(encoding='utf-8'),encoding='utf-8')
frames={int(t.split()[0]):''.join(t.split()[1:]) for t in (O/'framing_review.txt').read_text().splitlines()}
labels=dict(F='full_body',H='half_body',P='portrait',O='other_partial')
extra={int(n):j for n,j in read('supplement_selections.json').items()}
keys=list(cat[0]['slots'])
hidden={17:['bottom','footwear','hands_arms'],48:['footwear','hands_arms'],108:['bottom','footwear'],170:['bottom','footwear','hands_arms'],185:['bottom','footwear'],89:['top','hands_arms'],152:['bottom'],171:['top','bottom'],181:['top'],36:['hands_arms'],127:['hands_arms'],124:['hands_arms']}
for n in [20,44,49,56,58,73,84,121,123,149,171]: hidden.setdefault(n,[]).append('wig_hair')
for n in [9,13,23,29,47,51,55,57,64,130,163]: hidden.setdefault(n,[]).append('footwear')
hidden[82]=keys
overrides={
 (1,'top'):'Dark fitted long sleeves; white high stand collar and front bib visible in supplementary front view; hip hem from primary rear view; dark #26272e approx; white #dddeda approx',
 (26,'bottom'):'Loose black ankle pants, gathered at the boot tops in the seated supplementary view; black #222329 approx',
 (26,'footwear'):'Black calf open-toe shin-high boots/sandals with low sole; black #222329 approx',
 (40,'bottom'):'Loose wide black ankle pants; black #222329 approx',
 (40,'footwear'):'Pale gray low ankle lace sneakers with pink shading; gray #d0c7c6 approx',
 (107,'bottom'):'Loose white knee basketball shorts with black side panels and red piping; white #e6e4df approx; black #222329 approx; red #a6383e approx',
 (107,'footwear'):'White blue ankle basketball sneakers with pale socks; white #e6e4df approx; blue #3d6a9e approx',
 (107,'accessories'):'Basketball in supplemental view; printed team name and number',
 (130,'hands_arms'):'Long black and orange sleeves visible; hands not_visible behind crossed arms; black #222329 approx; orange #d57537 approx',
 (162,'top'):'Fitted sleeveless red high-collar thigh zip tunic with white trim; red #a6383e approx; white #e6e4df approx',
 (176,'bottom'):'Loose navy balloon pants gathered below the knees in supplementary crouched view; navy #29354d approx',
 (176,'footwear'):'Dark ankle footwear with pale crossed straps; red calf wraps above; sole and exact boot construction uncertain; black #222329 approx; white #e6e4df approx; red #a6383e approx',
 (176,'hands_arms'):'Gold upper-arm cuffs and purple fingerless gloves with wrist bands; fingers visible in supplementary view; gold #b69b59 approx; purple #74548c approx',
 (197,'footwear'):'Brown low loafers and white calf socks in supplementary blood-stained school outfit; brown #695044 approx; white #e6e4df approx',
 (197,'hands_arms'):'Bare hands and forearms visible in supplementary view; one holds a small dark object, exact object uncertain',
}
extra_slots={1:['top','accessories'],2:['wig_hair','top','accessories'],18:['wig_hair','accessories'],30:['wig_hair','accessories'],31:['wig_hair','top'],37:['wig_hair'],26:['bottom','footwear'],40:['bottom','footwear'],107:['bottom','footwear','accessories'],176:['bottom','footwear','hands_arms'],197:['footwear','hands_arms']}
supp_visible={1:['wig_hair','top','outer_layers','hands_arms','accessories'],2:['wig_hair','top','outer_layers','accessories'],18:['wig_hair','top','outer_layers','accessories'],30:['wig_hair','top','hands_arms','accessories'],31:['wig_hair','top','outer_layers','hands_arms','accessories'],37:['wig_hair','top','hands_arms'],26:keys,40:keys,107:keys,176:keys,197:keys}
source_index=[]
for n,(r,v) in enumerate(zip(cat,inv),1):
    assert r['folder']==v['folder'] and len(frames[n])==len(v['files'])
    counts=Counter(labels[f] for f in frames[n])
    r['qualifying_standing_full_body']=r['full_body']
    r['has_full_body_framing']=counts['full_body']>0
    r['framing_count_scope']='all image files in folder; includes alternate outfits and uncertain folder labels'
    for name in labels.values(): r[name+'_count']=counts[name]
    for p,f in zip(v['files'],frames[n]): source_index.append(dict(folder=r['folder'],image_path=p,framing=labels[f],framing_confidence='medium' if f=='O' else 'high',reviewed_at='contact_sheet'))
    p=r['best_image_path']
    j=v['files'].index(p) if p else None
    primary_frame=labels[frames[n][j]] if p else None
    r['picked_image_paths']=[p] if p else []
    r['picked_images']=[]
    primary_visible=[]
    for k,s in list(r['slots'].items()):
        d=s['description']
        if k in hidden.get(n,[]) or d.lower().startswith('uncertain'):
            r['slots'][k]=dict(description='not_visible',visibility='not_visible',confidence='low',closest_existing_piece='none',gap='uncertain: slot not visible; no build need established',observed_from=[],inferred_from=None,visibility_note=d)
        else:
            primary_visible.append(k)
            s.update(visibility='partially_visible' if any(t in d.lower() for t in ['uncertain','cropped','obscured','hidden','partly','upper thighs','upper waist']) else 'visible',confidence='low' if 'uncertain' in d.lower() else 'medium' if any(t in d.lower() for t in ['cropped','obscured','hidden','partly']) else 'high',observed_from=[p],inferred_from=None)
        if (n,k) in overrides:
            s=r['slots'][k]
            s['description']=overrides[n,k]
            # Preserve attributes unless a newly visible attribute is supplied below.
    if p:
        r['picked_images'].append(dict(path=p,framing=primary_frame,standing_qualification=r['qualifying_standing_full_body'],visible_slots=primary_visible,reviewed_detail_image=r['reviewed_detail_image'],detail_opened=True,extent_note='Entire head and feet visible; pose may be seated or airborne.' if primary_frame=='full_body' else 'Head and shoulders.' if primary_frame=='portrait' else 'Waist-up view.' if primary_frame=='half_body' else 'Partial or occluded body; exact visible extent is recorded per slot.'))
    if n in extra:
        ep=v['files'][extra[n]]
        r['picked_image_paths'].append(ep)
        r['picked_images'].append(dict(path=ep,framing=labels[frames[n][extra[n]]],standing_qualification=False,visible_slots=supp_visible[n],reviewed_detail_image=str(O/'details'/f'{n:03}_supplement.jpg'),detail_opened=True,extent_note='Supplementary detail or alternate pose. Descriptions attributed per slot; outfit differences are not merged without uncertainty.'))
        for k in extra_slots[n]:
            s=r['slots'][k]
            if (n,k) in overrides:
                s['description']=overrides[n,k]
            s.update(visibility='visible',confidence='medium',observed_from=([p] if k in primary_visible else [])+[ep],inferred_from=Path(ep).name)
            if k not in primary_visible: s['visibility_note']='not_visible in primary image; visible in supplementary image'
        r['uncertainty_notes'].append('Supplementary observations are attributed using inferred_from even when directly seen there; this identifies evidence from a different image than the primary.')
    r['visible_slots']=[k for k in keys if r['slots'][k]['description']!='not_visible']
    r['confidence']={k:r['slots'][k]['confidence'] for k in keys}
    r['observed_image_paths']=r['picked_image_paths'][:]
    for k,s in r['slots'].items():
        if s['description']=='not_visible': continue
        s['evidence_framings']=sorted({im['framing'] for im in r['picked_images'] if im['path'] in s['observed_from'] and k in im['visible_slots']})
        # Unresolved attributes stay uncertain even where part of a slot is visible.
        if s['visibility']=='partially_visible':
            if k=='bottom' and any(t in s['description'] for t in ['hem uncertain','length uncertain','length fit uncertain','length and fit uncertain']): s['length']='uncertain'
        if (n,k) in overrides:
            colors=[dict(name=m[0],hex=m[1],accuracy='approx') for m in re.findall(r'([A-Za-z]+)\s+(#[0-9a-fA-F]{6})\s+approx',s['description'])]
            s.update(colors=colors,main_color=colors[0] if colors else 'uncertain',secondary_or_trim_color=colors[1:] or 'none visible')
    if n==1: r['slots']['top'].update(collar='high/stand',type='top')
    if n==162: r['slots']['top']['sleeve_length']='none'
    for z in [26,40]:
        if n==z: r['slots']['bottom'].update(type='pants',length='ankle',fit='loose')
    if n==26: r['slots']['footwear'].update(type='sandals',height='calf',closest_existing_piece='Footwear_Boots',gap='Open toes and sandal straps')
    if n in [40,107]: r['slots']['footwear'].update(type='sneakers',height='ankle',closest_existing_piece='none',gap='Laced athletic shoe shape')
    if n==107: r['slots']['bottom'].update(type='shorts/bloomers',length='knee',fit='loose')
    if n==176:
        r['slots']['bottom'].update(type='pants',length='calf',fit='wide',closest_existing_piece='Bottom_Pants',gap='Balloon volume and gathered cuffs')
        r['slots']['footwear'].update(type='uncertain',height='ankle',closest_existing_piece='Footwear_Boots',gap='Crossed straps and calf wraps; exact construction uncertain',confidence='low')
    if n==197: r['slots']['footwear'].update(type='loafers',height='ankle',closest_existing_piece='none',gap='Loafers and calf socks')
    r['confidence']={k:r['slots'][k]['confidence'] for k in keys}
    r['addendum_review_status']='rechecked'
    r['uncertainty_notes'].append('Rechecked against contact sheet for addendum. Framing counts cover every file, including alternate skins; per-slot evidence covers picked images only. full_body retains the original clear standing head-to-both-feet qualification; has_full_body_framing also accepts seated/action poses. other_partial includes thigh/knee/shin crops, clipped heads and occluded bodies.')
    if n==197: r['uncertainty_notes'].append('Supplement shows a blood-stained school-outfit variation. Its footwear and hands are separately attributed; do not assume the primary illustration has identical shoes.')
    if n%10==0 or n==len(cat):
        (O/'character_catalog.json').write_text(json.dumps(cat,indent=2,ensure_ascii=False),encoding='utf-8')
        (O/'progress.txt').write_text(f'ADDENDUM IN PROGRESS\nCharacters rechecked and committed: {n}/202\nLast batch: {(n-1)//10+1}\nOriginal review retained; addendum metadata present through record {n}.\n',encoding='utf-8')
        print(f'Committed addendum batch through {n}')

fields=['name','game','image_count','full_body','best_image_path','full_body_count','half_body_count','portrait_count','other_partial_count','has_full_body_framing']
(O/'inventory.json').write_text(json.dumps(inv,indent=2,ensure_ascii=False),encoding='utf-8')
with (O/'characters.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({k:r[k] for k in fields} for r in cat)
with (O/'image_framing.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(source_index[0]));w.writeheader();w.writerows(source_index)

lines=['# Garment and wig catalog tally — visibility addendum','',f'{len(cat)} folders; {sum(r["image_count"] for r in cat)} image files; {sum(r["full_body"] for r in cat)} clear standing full-body characters; {sum(r["has_full_body_framing"] for r in cat)} folders contain full-body framing (including action/seated poses and alternate skins).','',
'All 202 contact sheets were re-opened for this addendum. Original 201 selected detail images were opened during the initial review; 11 supplementary detail images were opened for this update. Empty folder has no selected image. No unseen slot is reconstructed from character identity.','',
'Framing counts cover all files and are listed individually in image_framing.csv. full_body means head-to-feet framing, regardless of pose; half_body means waist-up; portrait means head/shoulders. other_partial preserves thigh/shin crops, clipped heads, or occlusion that do not honestly fit those three classes. A folder can contain alternate skins or wrongly labelled subjects; framing counts do not validate identity. The characters.csv full_body flag retains the original stricter standing reference criterion.','',
'Slot counts below use selected, opened images only. Full-body evidence includes seated/action views. Half-body-only excludes any full-body source for that slot. Portrait-only and other-partial-only are separate, so partial references are retained without treating unseen legs or shoes as observed. An absence described as none/bare is a visible absence, not a missing observation. Low confidence applies to not_visible; it is never counted as a garment. Colors are approximate visual hex values. inferred_from identifies a supplementary source rather than an identity-based guess.','']
def bucket(s):
    if s['description']=='not_visible': return 'not_visible'
    fs=s.get('evidence_framings',[])
    return next((x for x in ['full_body','half_body','portrait','other_partial'] if x in fs),'not_visible')
def split_table(title,key,attr):
    counters={b:Counter() for b in ['full_body','half_body','portrait','other_partial','not_visible']}
    for r in cat:
        s=r['slots'][key];b=bucket(s);counters[b][s.get(attr,'not_visible' if b=='not_visible' else 'uncertain')]+=1
    terms=sorted({t for c in counters.values() for t in c})
    lines.extend([f'## {title}','','| Value | Full-body evidence | Half-body only | Portrait only | Other partial only | Not visible |','|---|---:|---:|---:|---:|---:|'])
    for t in terms: lines.append('| '+t+' | '+' | '.join(str(counters[b][t]) for b in counters)+' |')
    lines.append('')
for title,key,attr in [('Top garment type','top','type'),('Bottom garment type','bottom','type'),('Sleeve length','top','sleeve_length'),('Top hem','top','length'),('Bottom hem','bottom','length'),('Collar/neckline','top','collar'),('Wig style','wig_hair','style'),('Footwear type','footwear','type')]: split_table(title,key,attr)
types=['bodysuit','shirt','blouse','vest','waistcoat','blazer','jacket','tunic','robe','kimono','haori','corset','bodice','pants','shorts','skirt','dress','cape','coat','mantle','sash','obi','armor','boots','sneakers','sandals','heels','loafers','gloves','bracers','stockings','tights','scarf']
lines+=['## Garment types across all visible apparel slots','','Distinct folders per type; full-body evidence takes precedence for the same type. Categories overlap.','','| Type | Full-body evidence | Half-body only | Portrait only | Other partial only |','|---|---:|---:|---:|---:|']
for t in types:
    cs=Counter()
    for r in cat:
        found=[bucket(s) for k,s in r['slots'].items() if k!='wig_hair' and s['description']!='not_visible' and re.search(r'\b'+t+r'\b',s['description'].lower()) and not re.search(r'\bno '+t+r'\b',s['description'].lower())]
        b=next((b for b in ['full_body','half_body','portrait','other_partial'] if b in found),None)
        if b: cs[b]+=1
    lines.append('| '+t+' | '+' | '.join(str(cs[b]) for b in ['full_body','half_body','portrait','other_partial'])+' |')
coverage=Counter(r['coverage'] for r in cat)
lines+=['','## Coverage by the ten existing garments','',f'Well: {coverage["well"]}; partly: {coverage["partly"]}; not at all: {coverage["not at all"]}.','', 'Coverage concerns visible core apparel and excludes wigs, jewelry and props. Unseen slots are unassessed. Ratings are name-based base-shape estimates; actual meshes and fit were not inspected. Partial observation does not establish complete outfit coverage.','']
families={
 'Short spiky / tousled wig':lambda r: r['slots']['wig_hair'].get('length') in ['short','medium'] and r['slots']['wig_hair'].get('style') in ['spiky','tousled loose','radial spikes','mane'],
 'Long loose straight / wavy / layered wig':lambda r:r['slots']['wig_hair'].get('length') in ['long','very long'] and r['slots']['wig_hair'].get('style') in ['straight loose','wavy/curly loose','layered shag'],
 'Ponytail / bun / braid wig':lambda r:any(t in r['slots']['wig_hair'].get('style','') for t in ['ponytail','bun','braid','topknot']),
 'Bob / short straight / shag wig':lambda r:r['slots']['wig_hair'].get('style') in ['bob','bowl cut','swept back','layered shag','straight loose'] and r['slots']['wig_hair'].get('length') not in ['long','very long'],
 'Collared shirt / blouse':lambda r:r['slots']['top'].get('type')=='shirt/blouse' and r['slots']['top'].get('collar') in ['pointed','high/stand'],
 'Long coat / tailcoat':lambda r:bool(re.search(r'coat',r['slots']['outer_layers']['description'],re.I)),
 'Cape / mantle':lambda r:bool(re.search(r'cape|mantle|stole',r['slots']['outer_layers']['description'],re.I)),
 'Armor components':lambda r:any(re.search(r'armor|gauntlet|greaves|tassets|bracer',s['description'],re.I) for s in r['slots'].values() if s['description']!='not_visible'),
 'Sandals':lambda r:r['slots']['footwear'].get('type')=='sandals',
 'Sneakers / sports footwear':lambda r:r['slots']['footwear'].get('type') in ['sneakers','cleats'] or 'boxing boots' in r['slots']['footwear']['description'],
 'Dress shoes / loafers':lambda r:r['slots']['footwear'].get('type') in ['shoes','loafers','slip-on/slippers'],
 'Wrap robe / kimono / haori':lambda r:any(re.search(r'robe|kimono|haori|wrap tunic|martial',r['slots'][k]['description'],re.I) for k in ['top','bottom','outer_layers']),
 'Wide / balloon / hakama pants':lambda r:r['slots']['bottom'].get('type')=='pants' and (r['slots']['bottom'].get('fit')=='wide' or bool(re.search(r'balloon|hakama',r['slots']['bottom']['description']))),
 'Bodysuit / catsuit':lambda r:r['slots']['top'].get('type')=='bodysuit/catsuit',
 'Waistcoat / vest':lambda r:r['slots']['top'].get('type')=='vest/waistcoat' or bool(re.search(r'waistcoat|vest',r['slots']['outer_layers']['description'])),
 'Detached sleeves':lambda r:'detached' in r['slots']['hands_arms']['description'],
 'Corset / structured bodice':lambda r:r['slots']['top'].get('type') in ['corset','bodice'],
 'Twin-tail wig':lambda r:r['slots']['wig_hair'].get('style')=='twin tails',
}
ranking=Counter({name:sum(fn(r) for r in cat) for name,fn in families.items()})
lines+=['## Ranked next builds','','Broad missing construction/style families, based only on visible slots. A basic garment can partly match a family while lacking its construction; these are not exact mesh audits. Each family counts distinct folders. Wigs are absent from all ten existing assets.','','| Rank | Build family | Characters |','|---:|---|---:|']
for j,(name,count) in enumerate(ranking.most_common(),1): lines.append(f'| {j} | {name} | {count} |')
old=prior_tally.read_text(encoding='utf-8')
lines+=['','## Fifteen clear and distinctive standing full-body references','',old.split('## D. Fifteen clear, distinctive full-body references',1)[1].strip()]
(O/'garment_tally.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
for r in cat:
    assert len(r['picked_images'])<=3 and set(r['confidence'])==set(keys)
    for k,s in r['slots'].items():
        assert s['confidence'] in ['high','medium','low']
        assert (k in r['visible_slots'])==(s['description']!='not_visible')
        if s['description']=='not_visible': assert not s['observed_from']
        else: assert s.get('evidence_framings')
    assert sum(r[k+'_count'] for k in labels.values())==r['image_count']
    assert all(Path(im['path']).is_file() for im in r['picked_images']),r['folder']
(O/'progress.txt').write_text('COMPLETE — ORIGINAL REVIEW AND VISIBILITY ADDENDUM\n202/202 characters rechecked; 21 addendum batches committed (20 x 10 plus 2).\n1092 images framed; 202 sheets reopened for addendum.\n201 original selected detail images previously opened; 11 supplementary detail images opened in addendum.\nUnseen slots use not_visible; source and confidence recorded per slot.\n0 unreadable files. Dataset read-only; no git, network or app-code changes.\n',encoding='utf-8')
manifest=O/'written_files.txt'
files=sorted(set([p.resolve() for p in O.rglob('*') if p.is_file()]+[manifest.resolve()]),key=str)
manifest.write_text('\n'.join(map(str,files))+'\n',encoding='utf-8')
print(json.dumps(dict(characters=len(cat),standing_full_body=sum(r['full_body'] for r in cat),full_body_framing_folders=sum(r['has_full_body_framing'] for r in cat),framing_totals=Counter(z['framing'] for z in source_index),not_visible_slots=sum(s['description']=='not_visible' for r in cat for s in r['slots'].values()),top10=ranking.most_common(10),files=len(files)),indent=2))
