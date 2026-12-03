"""Run extraction on fixture images and save results."""
import requests
import json
import sys
from pathlib import Path

def extract_image(image_path, output_path):
    """Extract from an image and save result."""
    try:
        with open(image_path, 'rb') as f:
            resp = requests.post(
                'http://127.0.0.1:5055/api/extract-reference',
                files={'image': f},
                timeout=60
            )
        
        print(f"Status: {resp.status_code}")
        print(f"Response text: {resp.text[:200]}")
        
        if resp.status_code == 200:
            result = resp.json()
            with open(output_path, 'w', encoding='utf-8') as out:
                json.dump(result, out, indent=2)
            print(f"✓ Saved to {output_path}")
            return result
        else:
            print(f"✗ Error: {resp.status_code} - {resp.text}")
            return None
    except Exception as e:
        print(f"✗ Exception: {e}")
        return None

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python run_extraction.py <image_path> <output_path>")
        sys.exit(1)
    
    image_path = sys.argv[1]
    output_path = sys.argv[2]
    
    result = extract_image(image_path, output_path)
    if result:
        print("\nExtraction components:")
        for comp in result.get('components', []):
            print(f"  {comp['type']}: {comp.get('colors', [])[0]['hex'] if comp.get('colors') else 'NO COLOR'} | {comp['style']} | {comp['band']}")
