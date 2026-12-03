"""Render all generated preset drafts. No source blend saves."""
import pathlib,sys,runpy,json
APP=pathlib.Path(__file__).resolve().parents[1]
paths=json.loads((APP/'tools/forge_paths.json').read_text())
for gender in ('Male','Female'):
    for id in ('spiky_short','bob','ponytail','long_straight'):
        blend=(APP/paths['wigOutputs'][gender.lower()]/f'{id}-{gender.lower()}-attempt-0.blend').resolve()
        sys.argv=['preview','--','--gender',gender,'--blend',str(blend),'--id',id]
        runpy.run_path(str(APP/'tools/forge_wig_preview.py'),run_name='__main__')
print('WIG_PREVIEWS batch complete')
