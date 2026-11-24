"""
Create a tiny 64x64 test PNG and test Gemini API calls.
DO NOT print API keys.
"""
import os
import sys
import time
import json
import base64
from PIL import Image, ImageDraw

# Create a tiny 64x64 red square PNG
img = Image.new('RGB', (64, 64), color='red')
draw = ImageDraw.Draw(img)
draw.rectangle([16, 16, 48, 48], fill='blue')
img.save('test_tiny.png', 'PNG')
print(f"Created test_tiny.png ({os.path.getsize('test_tiny.png')} bytes)")

# Read the API key from .env
env_path = 'forgemind-backend/.env'
api_key = None
vlm_enabled = None
with open(env_path, 'r') as f:
    for line in f:
        if line.startswith('FORGEMIND_VLM_API_KEY='):
            api_key = line.split('=', 1)[1].strip()
        if line.startswith('FORGEMIND_VLM_ENABLED='):
            vlm_enabled = line.split('=', 1)[1].strip()

if not api_key:
    print("ERROR: FORGEMIND_VLM_API_KEY not found in .env")
    sys.exit(1)

print(f"API key: present (length: {len(api_key)})")
print(f"VLM enabled: {vlm_enabled}")

# Encode image
with open('test_tiny.png', 'rb') as f:
    image_bytes = f.read()
    image_b64 = base64.b64encode(image_bytes).decode('utf-8')

# Test 1: Text-only request
print("\n=== TEST 1: Text-only request ===")
import urllib.request
import urllib.error

url_text = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent'
headers = {
    'Content-Type': 'application/json',
    'x-goog-api-key': api_key
}
payload_text = {
    "contents": [{"parts": [{"text": "Say 'hello' in one word."}]}]
}

start = time.time()
try:
    req = urllib.request.Request(
        url_text,
        data=json.dumps(payload_text).encode('utf-8'),
        headers=headers,
        method='POST'
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        status = response.status
        body = response.read().decode('utf-8')
        elapsed = time.time() - start
        print(f"Status: {status}")
        print(f"Time: {elapsed:.2f}s")
        if status == 200:
            print("SUCCESS: Text request worked")
        else:
            print(f"Response: {body[:500]}")
except urllib.error.HTTPError as e:
    elapsed = time.time() - start
    print(f"Status: {e.code}")
    print(f"Error: {e.reason}")
    print(f"Time: {elapsed:.2f}s")
    try:
        body = e.read().decode('utf-8')
        print(f"Body: {body[:500]}")
    except:
        pass
except Exception as e:
    elapsed = time.time() - start
    print(f"Exception: {type(e).__name__}: {e}")
    print(f"Time: {elapsed:.2f}s")

time.sleep(20)

# Test 2: Image request with gemini-3.5-flash (the model the app uses)
print("\n=== TEST 2: Image with gemini-3.5-flash (app model) ===")
url_img = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent'
payload_img = {
    "contents": [{
        "parts": [
            {"text": "What color is this square?"},
            {"inline_data": {"mime_type": "image/png", "data": image_b64}}
        ]
    }]
}

start = time.time()
try:
    req = urllib.request.Request(
        url_img,
        data=json.dumps(payload_img).encode('utf-8'),
        headers=headers,
        method='POST'
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        status = response.status
        body = response.read().decode('utf-8')
        elapsed = time.time() - start
        print(f"Status: {status}")
        print(f"Time: {elapsed:.2f}s")
        if status == 200:
            print("SUCCESS: Image request worked with gemini-3.5-flash")
        else:
            print(f"Response: {body[:500]}")
except urllib.error.HTTPError as e:
    elapsed = time.time() - start
    print(f"Status: {e.code}")
    print(f"Error: {e.reason}")
    print(f"Time: {elapsed:.2f}s")
    try:
        body = e.read().decode('utf-8')
        data = json.loads(body)
        print(f"Error detail: {json.dumps(data, indent=2)[:500]}")
    except:
        pass
except Exception as e:
    elapsed = time.time() - start
    print(f"Exception: {type(e).__name__}: {e}")
    print(f"Time: {elapsed:.2f}s")

time.sleep(20)

# Test 3: Image request with gemini-3.6-flash (fallback candidate)
print("\n=== TEST 3: Image with gemini-3.6-flash (fallback) ===")
url_img2 = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent'

start = time.time()
try:
    req = urllib.request.Request(
        url_img2,
        data=json.dumps(payload_img).encode('utf-8'),
        headers=headers,
        method='POST'
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        status = response.status
        body = response.read().decode('utf-8')
        elapsed = time.time() - start
        print(f"Status: {status}")
        print(f"Time: {elapsed:.2f}s")
        if status == 200:
            print("SUCCESS: Image request worked with gemini-3.6-flash")
        else:
            print(f"Response: {body[:500]}")
except urllib.error.HTTPError as e:
    elapsed = time.time() - start
    print(f"Status: {e.code}")
    print(f"Error: {e.reason}")
    print(f"Time: {elapsed:.2f}s")
    try:
        body = e.read().decode('utf-8')
        data = json.loads(body)
        print(f"Error detail: {json.dumps(data, indent=2)[:500]}")
    except:
        pass
except Exception as e:
    elapsed = time.time() - start
    print(f"Exception: {type(e).__name__}: {e}")
    print(f"Time: {elapsed:.2f}s")

print("\n=== TESTS COMPLETE ===")
print("Test image created: test_tiny.png (64x64 red square with blue center)")
