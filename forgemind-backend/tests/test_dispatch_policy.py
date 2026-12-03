"""Local-only Python dispatch tests. Load endpoint AST without booting models or Flask."""
import ast
import contextlib
import io
import os
from pathlib import Path
import sys
import types
import unittest
from unittest.mock import patch, mock_open

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'forgemind-ai/src'))
from dispatch_policy import assert_cloud_dispatch_allowed, dispatch_policy


def load_nodes(filename, names, namespace):
    tree = ast.parse((ROOT / 'forgemind-ai/src' / filename).read_text(encoding='utf-8-sig'))
    nodes = [n for n in tree.body if isinstance(n, (ast.FunctionDef, ast.ClassDef)) and n.name in names]
    for node in nodes:
        node.decorator_list = []
    exec(compile(ast.Module(body=nodes, type_ignores=[]), filename, 'exec'), namespace)
    return namespace


class DispatchTests(unittest.TestCase):
    def test_defaults(self):
        self.assertEqual(dispatch_policy({}), dict(allow_paid=False, allow_paid_fallback=False, require_approval=True))
        for value in ['TRUE', '1', 'yes', '', ' true ']:
            with self.assertRaisesRegex(RuntimeError, 'ai_dispatch_blocked'):
                assert_cloud_dispatch_allowed('paid', {'AI_ALLOW_PAID_PROVIDERS': value})

    def test_unknown_cannot_be_enabled(self):
        env = dict(AI_ALLOW_PAID_PROVIDERS='true', AI_ALLOW_PAID_FALLBACK='true', AI_PAID_REQUESTS_REQUIRE_APPROVAL='false')
        for billing in ['unknown', 'invalid']:
            with self.assertRaisesRegex(RuntimeError, 'ai_dispatch_blocked'):
                assert_cloud_dispatch_allowed(billing, env)

    def test_paid_approval_and_fallback_gates(self):
        env = dict(AI_ALLOW_PAID_PROVIDERS='true')
        with self.assertRaises(RuntimeError):
            assert_cloud_dispatch_allowed('paid', env)
        env['AI_PAID_REQUESTS_REQUIRE_APPROVAL'] = 'false'
        with self.assertRaises(RuntimeError):
            assert_cloud_dispatch_allowed('paid', env, fallback=True)
        env['AI_ALLOW_PAID_FALLBACK'] = 'true'
        assert_cloud_dispatch_allowed('paid', env, fallback=True)
        assert_cloud_dispatch_allowed('free', {})

    def test_photo_cloud_block_and_existing_baseline_fallback(self):
        calls = []
        fake_requests = types.SimpleNamespace(post=lambda *a, **k: calls.append(1))
        ns = load_nodes('photo_categorizer.py', {'categorize_with_openai', 'PhotoCategorizer'}, {
            'Dict': dict, 'os': os, 'assert_cloud_dispatch_allowed': assert_cloud_dispatch_allowed,
            'baseline_categorization': lambda *a: {'source': 'baseline'},
        })
        with patch.dict(sys.modules, requests=fake_requests), patch.dict(os.environ, OPENAI_API_KEY='SYNTHETIC'), contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaisesRegex(RuntimeError, 'ai_dispatch_blocked'):
                ns['categorize_with_openai'](b'synthetic', 'SYNTHETIC', 'synthetic')
            self.assertEqual(ns['PhotoCategorizer']({}).categorize(b'synthetic')['source'], 'baseline')
        self.assertEqual(calls, [])

    def test_whisper_endpoint_blocked_with_controlled_error(self):
        calls = []
        fake_requests = types.SimpleNamespace(post=lambda *a, **k: calls.append(1), exceptions=types.SimpleNamespace(Timeout=TimeoutError))
        ns = load_nodes('api.py', {'transcribe_audio'}, {
            'request': types.SimpleNamespace(files={'audio': types.SimpleNamespace(filename='synthetic.webm', read=lambda: b'synthetic')}),
            'jsonify': lambda value: value, 'os': os,
            'load_ai_config': lambda: {}, 'assert_cloud_dispatch_allowed': assert_cloud_dispatch_allowed,
        })
        with patch.dict(sys.modules, requests=fake_requests), patch.dict(os.environ, OPENAI_API_KEY='SYNTHETIC'), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            result, status = ns['transcribe_audio']()
        self.assertEqual(status, 503)
        self.assertEqual(result['error'], 'transcription_failed')
        self.assertEqual(calls, [])
        self.assertNotIn('SYNTHETIC', str(result))

    def test_legacy_sdk_transcriber_blocked(self):
        calls = []
        fake_openai = types.SimpleNamespace(Audio=types.SimpleNamespace(transcribe=lambda **k: calls.append(1)))
        ns = load_nodes('transcriber.py', {'VoiceTranscriber'}, {
            'Dict': dict, 'openai': fake_openai, 'assert_cloud_dispatch_allowed': assert_cloud_dispatch_allowed,
        })
        instance = ns['VoiceTranscriber'].__new__(ns['VoiceTranscriber'])
        instance.model = 'synthetic'
        instance.fallback_enabled = True
        with patch('builtins.open', mock_open(read_data=b'synthetic')), contextlib.redirect_stdout(io.StringIO()):
            result = instance._transcribe_with_api('synthetic.wav', 'en')
        self.assertEqual(result['source'], 'baseline')
        self.assertEqual(calls, [])


if __name__ == '__main__':
    unittest.main()
