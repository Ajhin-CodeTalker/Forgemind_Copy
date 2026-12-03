"""Export final bounded starter revisions; keep initial exports and proofs."""
import sys,pathlib,importlib.util
APP=pathlib.Path(__file__).resolve().parents[1]
s=importlib.util.spec_from_file_location('wig_template',APP/'tools/wigs/wig_template.py')
m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for gender in ('Male','Female'):
    for id in ('spiky_short','bob','ponytail','long_straight'):
        sys.argv=['wig','--','--app-root',str(APP),'--stage','export','--gender',gender,
                  '--preset',str(APP/'tools/wigs'/f'{id}_attempt2.json'),
                  '--config','tools/wigs/wig_config_attempt2.json','--attempt','2']
        m.main()
print('WIG_FINAL_EXPORTS complete')
