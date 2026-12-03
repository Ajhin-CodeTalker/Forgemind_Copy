"""Synthetic metadata fixtures only; never dataset ground truth."""
import csv
import json
from pathlib import Path
import subprocess
import sys

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/eval_extraction.py'

def test_no_labels_generates_blank_template_and_no_metrics(tmp_path):
    split = tmp_path/'split.json'
    split.write_text(json.dumps({'DEV':[{'dataset':'characters','path':'synthetic-test.png'}],'HELD-OUT':[]}))
    result=subprocess.run([sys.executable,str(SCRIPT),'--split',str(split),'--template',str(tmp_path/'labels.csv'),'--out',str(tmp_path/'report')],capture_output=True,text=True)
    assert result.returncode==0,result.stderr
    rows=list(csv.DictReader((tmp_path/'labels.csv').open()))
    assert len(rows)==6 and all(not r['present'] and not r['annotator'] for r in rows)
    assert 'NOT RUN' in (tmp_path/'report/RESULTS.md').read_text()
    assert not (tmp_path/'report/metrics.json').exists()

def test_labels_outside_frozen_split_are_rejected_before_inference(tmp_path):
    split=tmp_path/'split.json'
    split.write_text(json.dumps({'DEV':[],'HELD-OUT':[]}))
    labels=tmp_path/'labels.csv'
    labels.write_text('dataset,path,slot,present,color,style,annotator\ncharacters,regression-fixture.png,wig,Y,#FFFFFF,short,synthetic-test\n')
    result=subprocess.run([sys.executable,str(SCRIPT),'--split',str(split),'--labels',str(labels),'--out',str(tmp_path/'report')],capture_output=True,text=True)
    assert result.returncode!=0
    assert 'outside frozen export split' in result.stderr
