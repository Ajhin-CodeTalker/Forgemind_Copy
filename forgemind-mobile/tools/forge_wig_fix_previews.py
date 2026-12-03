"""Preserve front/side/back/left evidence for both bounded starter attempts."""
import sys,pathlib,json,runpy
APP=pathlib.Path(__file__).resolve().parents[1]
paths=json.loads((APP/'tools/forge_paths.json').read_text())
for attempt in (1,2):
    for gender in ('Male','Female'):
        for id in ('spiky_short','bob','ponytail','long_straight'):
            blend=(APP/paths['wigOutputs'][gender.lower()]/f'{id}-{gender.lower()}-attempt-{attempt}.blend').resolve()
            if not blend.exists():continue
            sys.argv=['preview','--','--gender',gender,'--blend',str(blend),'--id',f'{id}-attempt{attempt}']
            runpy.run_path(str(APP/'tools/forge_wig_preview.py'),run_name='__main__')
print('WIG_FIX_PREVIEWS complete')
