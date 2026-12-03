"""Run a real regression against a temporary mutant, then clean it up."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root=Path(__file__).resolve().parents[1]
env=dict(os.environ,FORGEMIND_VOCAB_DIR=str(root.parent/'forgemind-mobile/src/data'))
with tempfile.TemporaryDirectory(prefix='forgemind-mutation-') as directory:
    temporary=Path(directory).resolve()
    (temporary/'src').mkdir()
    (temporary/'tests').mkdir()
    for name in ['color_quality.py','color_quality.json','reference_extraction.py','reference_models.py','segmentation_config.py']:
        shutil.copyfile(root/'src'/name,temporary/'src'/name)
    shutil.copyfile(root/'tests/test_color_quality.py',temporary/'tests/test_color_quality.py')
    path=temporary/'src/color_quality.py'
    original=path.read_text(encoding='utf-8')
    needle='keep &= ~np.isin(raw,[11,12,13,14,15])'
    assert original.count(needle)==1
    path.write_text(original.replace(needle,'keep &= np.ones_like(raw,dtype=bool)'),encoding='utf-8')
    result=subprocess.run([sys.executable,'-m','pytest','tests/test_color_quality.py','-q','-k','skin_exclusion'],cwd=temporary,env=env,text=True,capture_output=True)
    print(result.stdout)
    print(result.stderr)
    assert result.returncode==1 and '1 failed' in result.stdout,'Mutation did not trigger expected assertion failure'
    print(json.dumps({'status':'RAN','mutation':'remove raw semantic skin exclusion','expected_failure_observed':True,'temporary_copy_only':True}))
