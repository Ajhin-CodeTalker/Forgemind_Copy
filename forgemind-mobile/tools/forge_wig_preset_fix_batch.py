"""Apply/check every bounded starter correction, continuing independent presets."""
import bpy,sys,pathlib,json,importlib.util,traceback
APP=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('wig_template',APP/'tools/wigs/wig_template.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
errors=[]
for attempt in (1,2):
    for gender in ('Male','Female'):
        for id in ('spiky_short','bob','ponytail','long_straight'):
            sys.argv=['wig','--','--app-root',str(APP),'--stage','apply','--gender',gender,
                      '--preset',str(APP/'tools/wigs'/f'{id}_attempt{attempt}.json'),
                      '--config','tools/wigs/wig_config_attempt2.json','--attempt',str(attempt)]
            try:module.main()
            except Exception as e:errors.append(dict(id=id,gender=gender,attempt=attempt,error=str(e)));traceback.print_exc()
(APP/'docs/evidence/wig-template/preset-fix-errors.json').write_text(json.dumps(errors,indent=2))
print('WIG_PRESET_FIX_BATCH',len(errors),'errors')
