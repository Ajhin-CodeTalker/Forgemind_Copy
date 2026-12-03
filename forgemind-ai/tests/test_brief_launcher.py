"""Launcher configuration without loading weights or opening a socket."""
import os
from pathlib import Path
import runpy
import sys
from types import SimpleNamespace
from unittest.mock import Mock, patch

LAUNCHER = Path(os.environ.get('BTW_TEST_LAUNCHER', Path(__file__).resolve().parents[2] / 'wear-extracted-worktree/tools/serve-brief-models.py'))

def test_launcher_honors_explicit_host_port_and_threads():
    app = Mock()
    pipeline = Mock()
    pipeline.health.return_value = {}
    torch = Mock()
    modules = {'torch': torch, 'reference_extraction': SimpleNamespace(ReferencePipeline=lambda: pipeline, __file__='mock'),
               'reference_api': SimpleNamespace(create_app=lambda _: app)}
    with patch.dict(sys.modules, modules), patch.dict(os.environ, {'EXTRACTION_HOST':'0.0.0.0', 'EXTRACTION_PORT':'5062', 'EXTRACTION_TORCH_THREADS':'2'}):
        runpy.run_path(str(LAUNCHER), run_name='__main__')
    app.run.assert_called_once_with(host='0.0.0.0', port=5062, debug=False)
    torch.set_num_threads.assert_called_once_with(2)
