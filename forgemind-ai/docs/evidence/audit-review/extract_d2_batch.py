"""Batch extract D2 samples."""
import requests
import json
import time
from pathlib import Path

samples = [
    ("Aki_Chainsaw_Man", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Aki_Chainsaw Man (1)\images (1).jpg"),
    ("Aira_Shiratori", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Aira Shiratori_Dandadan (1)\images (1).jpg"),
    ("Akaza", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Akaza - demon slayer (1)\download (1).jpg"),
    ("Batman", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Batman_Batman (1)\images (1).jpg"),
    ("Ahri", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Ahri - wild rift (1)\images (1).jpg"),
    ("Amber", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Amber_Genshin (1)\images (1).jpg"),
    ("Alucard", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Alucard_hellsing (1)\images (1).jpg"),
    ("Aalto", r"chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\Aalto_Wuthering Waves (1)\images (1).jpg"),
]

for name, path in samples:
    output = f"docs\\evidence\\audit-review\\extraction-d2-{name}.json"
    print(f"\n{'='*60}")
    print(f"Extracting: {name}")
    print(f"{'='*60}")
    
    try:
        with open(path, 'rb') as f:
            resp = requests.post(
                'http://127.0.0.1:5055/api/extract-reference',
                files={'image': f},
                timeout=60
            )
        
        if resp.status_code == 200:
            result = resp.json()
            with open(output, 'w', encoding='utf-8') as out:
                json.dump(result, out, indent=2)
            
            print(f"✓ Success - {len(result.get('components', []))} components")
            for comp in result.get('components', []):
                color = comp.get('colors', [{}])[0].get('hex', 'NO COLOR') if comp.get('colors') else 'NO COLOR'
                print(f"  {comp['type']:12s}: {color:8s} | {comp['style']:15s} | {comp['band']}")
        else:
            print(f"✗ Error: {resp.status_code}")
    except Exception as e:
        print(f"✗ Exception: {e}")
    
    time.sleep(2)  # Avoid busy errors

print(f"\n{'='*60}")
print("Batch extraction complete")
