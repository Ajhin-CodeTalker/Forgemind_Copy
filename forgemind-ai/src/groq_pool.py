"""Groq vision key rotation. Secrets never leave this process."""
import json
import os
from pathlib import Path
import re
import threading
import time
from urllib.request import Request, urlopen

VISION_MODELS = ('qwen/qwen3.8-27b',)


def load_keys():
    values = {}
    try:
        path = Path(__file__).resolve().parents[2] / 'forgemind-backend' / '.env'
        for line in path.read_text(encoding='utf-8-sig').splitlines():
            name, sep, value = line.partition('=')
            if sep and re.fullmatch(r'(?:FORGEMIND_)?GROQ_[A-Z0-9_]*KEYS?(?:_\d+)?', name.strip()):
                values[name.strip()] = value.strip().strip('"\'')
    except OSError:
        pass
    for name, value in os.environ.items():
        if re.fullmatch(r'(?:FORGEMIND_)?GROQ_[A-Z0-9_]*KEYS?(?:_\d+)?', name):
            values[name] = value
    keys = []
    for name in sorted(values, key=lambda n: (n != 'GROQ_API_KEY', n)):
        for value in values[name].split(','):
            value = value.strip().strip('"\'')
            if value and value not in keys:
                keys.append(value)
    return keys


class GroqPool:
    def __init__(self, keys, cooldown=30, cache_seconds=300):
        self.keys = keys
        self.cooldown = cooldown
        self.cache_seconds = cache_seconds
        self.states = [{'until': 0, 'models': None, 'expires': 0} for _ in keys]
        self.next = 0
        self.lock = threading.Lock()

    def _models(self, key, timeout):
        req = Request('https://api.groq.com/openai/v1/models', headers={'Authorization': 'Bearer ' + key})
        with urlopen(req, timeout=timeout) as response:
            available = {item['id'] for item in json.load(response)['data']}
        return [model for model in VISION_MODELS if model in available]

    def _generate(self, key, model, image_url, prompt, timeout):
        payload = {'model': model, 'messages': [{'role': 'user', 'content': [
            {'type': 'text', 'text': prompt}, {'type': 'image_url', 'image_url': {'url': image_url}}]}],
            'response_format': {'type': 'json_object'}, 'temperature': 0, 'max_completion_tokens': 400}
        req = Request('https://api.groq.com/openai/v1/chat/completions', data=json.dumps(payload).encode(),
                      headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
        with urlopen(req, timeout=timeout) as response:
            return json.loads(json.loads(response.read(65536))['choices'][0]['message']['content'])

    def describe(self, image_url, prompt, validate, deadline):
        with self.lock:
            if not self.keys:
                return None
            start = self.next
            self.next = (start + 1) % len(self.keys)
        for offset in range(len(self.keys)):
            index = (start + offset) % len(self.keys)
            with self.lock:
                state = self.states[index]
                if state['until'] > time.monotonic():
                    continue
                models = state['models'] if state['expires'] > time.monotonic() else None
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                break
            try:
                if models is None:
                    models = self._models(self.keys[index], min(remaining, 1.0))
                    with self.lock:
                        state['models'], state['expires'] = models, time.monotonic() + self.cache_seconds
                if not models:
                    continue
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    break
                for _ in range(2):
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        break
                    result = validate(self._generate(self.keys[index], models[0], image_url, prompt, remaining))
                    if result is not None:
                        # Slots and model IDs are safe metadata, never a credential.
                        print('Groq vision succeeded: slot', index + 1, 'model', models[0], flush=True)
                        return result
            except Exception:
                with self.lock:
                    state['until'] = time.monotonic() + self.cooldown
        return None
