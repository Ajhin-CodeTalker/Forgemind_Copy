"""Score saved predictions against independently reviewed visible-piece labels.

No model/network calls. This scores recognition, not fabric truth or construction.
Names/aliases are human labels. Repeated pieces are matched one-to-one.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

def canonical(name):
    if not isinstance(name, str) or not name.strip():
        raise ValueError('Piece names must be nonempty strings')
    return ' '.join(name.casefold().split())

def score(labels, predictions):
    if labels.get('version') != 1 or labels.get('split') != 'test':
        raise ValueError('Expected a version 1 held-out test set')
    images = labels.get('images')
    if not isinstance(images, list):
        raise ValueError('images must be a list')
    if not images:
        return {'status':'NOT_RUN','reason':'No independently labelled images','images':0,
            'precision':None,'recall':None,'f1':None,'target_met':False}
    if not labels.get('reviewed_by', '').strip():
        raise ValueError('Independent human review is required')
    training = set(labels.get('training_image_hashes', []))
    truth = {}
    for image in images:
        key = image['image_sha256']
        if not re.fullmatch(r'[0-9a-f]{64}', key) or key in truth or key in training:
            raise ValueError('Invalid, duplicate or training-overlapping test image hash')
        groups = []
        for piece in image['pieces']:
            groups.append({canonical(piece['name']), *(canonical(a) for a in piece.get('aliases', []))})
        truth[key] = groups
    predicted = {}
    for image in predictions.get('images', []):
        key = image['image_sha256']
        if key in predicted or key not in truth:
            raise ValueError('Duplicate or unlabelled prediction image')
        predicted[key] = [canonical(p['name']) for p in image['pieces']]
    counts, per_image = Counter(), []
    for key, expected in truth.items():
        names = predicted.get(key, [])
        # Maximum bipartite matching prevents overlapping aliases / repeated items
        # from inflating true positives or making the metric depend on list order.
        matched = {}
        def assign(index, seen):
            for j, aliases in enumerate(expected):
                if names[index] not in aliases or j in seen:
                    continue
                seen.add(j)
                if j not in matched or assign(matched[j], seen):
                    matched[j] = index
                    return True
            return False
        correct = sum(assign(i, set()) for i in range(len(names)))
        row = {'image_sha256':key,'tp':correct,'fp':len(names)-correct,'fn':len(expected)-correct,
            'prediction_missing':key not in predicted}
        counts.update({k:row[k] for k in ('tp','fp','fn')})
        per_image.append(row)
    precision = counts['tp'] / (counts['tp']+counts['fp']) if counts['tp']+counts['fp'] else 0
    recall = counts['tp'] / (counts['tp']+counts['fn']) if counts['tp']+counts['fn'] else 0
    f1 = 2*precision*recall/(precision+recall) if precision+recall else 0
    enough = len(images) >= 20 and sum(len(v) for v in truth.values()) >= 50
    return {'status':'SCORED','images':len(images),'counts':dict(counts),
        'precision':precision,'recall':recall,'f1':f1,
        'minimum_evaluation_size_met':enough,
        'target_met':enough and precision >= .75 and recall >= .75,
        'target':'At least 75% precision AND recall; 85% stretch target, no penalty for better results',
        'limits':'Exact human names/aliases only; scores saved predictions, not proof of live inference or material accuracy',
        'per_image':per_image}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('labels', type=Path)
    parser.add_argument('predictions', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    result = score(json.loads(args.labels.read_text()),json.loads(args.predictions.read_text()))
    with args.output.open('x', encoding='utf-8') as stream:
        json.dump(result,stream,indent=2)
    print(json.dumps({k:v for k,v in result.items() if k!='per_image'},indent=2))

if __name__ == '__main__':
    main()
