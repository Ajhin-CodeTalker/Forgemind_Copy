"""Human labels only. Baseline and models on the same frozen split; no tuning."""
import argparse
import csv
import json
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
from dataset_paths import resolve_photo
from reference_extraction import ReferencePipeline, lab
from PIL import Image

SLOTS = ('wig','top','gloves','bottom','shoes','accessory')
FIELDS = ('dataset','path','slot','present','color','style','annotator')

def hex_lab(value):
    if len(value) != 7 or not value.startswith('#'):
        raise ValueError('Human colors must be #RRGGBB')
    return lab([int(value[i:i+2],16) for i in (1,3,5)])

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--split', type=Path, required=True)
    parser.add_argument('--labels', type=Path)
    parser.add_argument('--template', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    split = json.loads(args.split.read_text(encoding='utf-8'))
    membership = {}
    for group in ('DEV','HELD-OUT'):
        for entry in split[group]:
            key = (entry['dataset'],entry['path'])
            if key in membership:
                raise ValueError('Split contains repeated photo')
            membership[key] = group
    if args.template:
        args.template.parent.mkdir(parents=True, exist_ok=True)
        with args.template.open('w',newline='',encoding='utf-8') as stream:
            writer = csv.DictWriter(stream,fieldnames=FIELDS)
            writer.writeheader()
            for dataset,path in membership:
                for slot in SLOTS:
                    writer.writerow({'dataset':dataset,'path':path,'slot':slot})
    rows = []
    if args.labels:
        with args.labels.open(encoding='utf-8-sig',newline='') as stream:
            rows = list(csv.DictReader(stream))
    labeled = []
    seen = set()
    for row in rows:
        if not row.get('present','').strip():
            continue
        key = (row['dataset'],row['path'])
        if key not in membership or row['slot'] not in SLOTS:
            raise ValueError('Label is outside frozen export split or uses unknown slot')
        if row['present'] not in ('Y','N') or not row.get('annotator','').strip():
            raise ValueError('Human labels require present Y/N and annotator')
        rowkey = (*key,row['slot'])
        if rowkey in seen:
            raise ValueError('Duplicate human slot label')
        seen.add(rowkey)
        if row.get('color'):
            hex_lab(row['color'])
        labeled.append(row)
    args.out.mkdir(parents=True, exist_ok=True)
    if not labeled:
        (args.out/'RESULTS.md').write_text('# Extraction evaluation\n\nNOT RUN: no human labels supplied. Labeled photos n=0. No accuracy, color error, style accuracy, calibration, or model advantage established.\n\nDEV and HELD-OUT metrics NOT RUN. Four Luck regression fixtures are excluded from this split and from all metrics. Empty held-out set cannot support generalization claims.\n',encoding='utf-8')
        print('NOT RUN: no human labels; template generated if requested.')
        return
    import torch
    torch.set_num_threads(4)
    pipeline = ReferencePipeline()
    health = pipeline.health()
    if not all(health[k] for k in ('pose_loaded','segmentation_loaded','style_loaded')):
        raise RuntimeError('Model comparison BLOCKED: '+json.dumps(health))
    predictions = {}
    for row in labeled:
        key = (row['dataset'],row['path'])
        if key not in predictions:
            with Image.open(resolve_photo(*key)) as source:
                image = source.convert('RGB')
            predictions[key] = {mode:{c['type']:c for c in pipeline.extract(image,baseline=(mode=='rule'),timeout=180)['components']} for mode in ('rule','model')}
    report = ['# Extraction evaluation','', 'RAN: pretrained models vs rule baseline. No training or threshold tuning performed. Presence prediction means nonempty extracted colors; pipeline has no independent slot-presence head. dE is CIE76. Confidence correctness means presence agreement, not calibrated probability.','', '| Split | Mode | Slot | photos n | P | R | F1 | color n / mean dE | style n / accuracy | band presence correctness |','|---|---|---|---:|---:|---:|---:|---|---|---|']
    failures = []
    summaries = []
    for group in ('DEV','HELD-OUT'):
        for mode in ('rule','model'):
            for slot in SLOTS:
                selected = [r for r in labeled if membership[(r['dataset'],r['path'])] == group and r['slot']==slot]
                tp=fp=fn=0
                errors=[]
                styles=[]
                bands={}
                for row in selected:
                    pred = predictions[(row['dataset'],row['path'])][mode][slot]
                    present = bool(pred['colors'])
                    truth = row['present']=='Y'
                    tp += present and truth
                    fp += present and not truth
                    fn += not present and truth
                    correct = present==truth
                    bands.setdefault(pred['band'],[]).append(correct)
                    if truth and row.get('color') and present:
                        error=float(np.linalg.norm(hex_lab(pred['colors'][0]['hex'])-hex_lab(row['color'])))
                        errors.append(error)
                        if error>10:
                            failures.append({**row,'mode':mode,'issue':'color dE >10','dE':error})
                    if truth and row.get('style'):
                        styles.append(pred['style']==row['style'])
                    if not correct:
                        failures.append({**row,'mode':mode,'issue':'presence mismatch'})
                precision=tp/(tp+fp) if tp+fp else 0
                recall=tp/(tp+fn) if tp+fn else 0
                f1=2*precision*recall/(precision+recall) if precision+recall else 0
                fmt=lambda x:f'{x:.3f}'
                report.append(f'| {group} | {mode} | {slot} | {len(selected)} | {fmt(precision) if selected else "NOT RUN"} | {fmt(recall) if selected else "NOT RUN"} | {fmt(f1) if selected else "NOT RUN"} | {len(errors)} / {fmt(np.mean(errors)) if errors else "NOT RUN"} | {len(styles)} / {fmt(np.mean(styles)) if styles else "NOT RUN"} | '+', '.join(f'{b} n={len(v)} {np.mean(v):.3f}' for b,v in bands.items())+' |')
                summaries.append({'split':group,'mode':mode,'slot':slot,'n':len(selected),'F1':f1 if selected else None,'color_dE':float(np.mean(errors)) if errors else None,'style_accuracy':float(np.mean(styles)) if styles else None})
    report += ['', f'Labeled photos n={len(predictions)}. '+('Indicative only (n<30).' if len(predictions)<30 else ''), '', '## Where the model loses to baseline']
    for model in [r for r in summaries if r['mode']=='model']:
        rule=next(r for r in summaries if r['mode']=='rule' and r['slot']==model['slot'] and r['split']==model['split'])
        for metric in ('F1','color_dE','style_accuracy'):
            a,b=model[metric],rule[metric]
            if a is not None and b is not None and ((a>b) if metric=='color_dE' else (a<b)):
                report.append(f'- OBSERVED: model loses on {model["split"]} {model["slot"]} {metric}: model {a:.3f}, rule {b:.3f}.')
    report += ['', 'Failure cases (relative image references; no images copied):','```json',json.dumps(failures,indent=2),'```']
    (args.out/'RESULTS.md').write_text('\n'.join(report)+'\n',encoding='utf-8')
    (args.out/'metrics.json').write_text(json.dumps({'summaries':summaries,'failures':failures,'images':[{'dataset':k[0],'path':k[1]} for k in predictions]},indent=2),encoding='utf-8')

if __name__=='__main__':
    main()
