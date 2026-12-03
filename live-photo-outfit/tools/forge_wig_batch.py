"""C7/C10 batch uses one generator and only data preset differences."""
import bpy,sys,pathlib,json,importlib.util
APP=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('wig_template',APP/'tools/wigs/wig_template.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
configs=json.loads((APP/'tools/forge_paths.json').read_text())
stage=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'apply'
for gender in ('Male','Female'):
    for id in ('template','spiky_short','bob','ponytail','long_straight'):
        preset=APP/'tools/wigs'/('preset_template_attempt2.json' if id=='template' else id+'_v2.json')
        evidence=APP/'docs/evidence/wig-template'/f'{id}-{gender.lower()}-attempt-0-apply-check.json'
        if stage=='apply' and evidence.exists():continue
        sys.argv=['wig_template','--','--app-root',str(APP),'--stage',stage,'--gender',gender,
                  '--preset',str(preset),'--config','tools/wigs/wig_config_attempt2.json','--attempt','2' if id=='template' else '0']
        if stage=='apply' and id=='template':continue
        module.main()
print('WIG_BATCH',stage,'complete')
