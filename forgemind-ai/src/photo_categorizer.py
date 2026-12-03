"""
ForgeMind Photo Categorization
Baseline color extraction + optional vision model
"""

import io
import os
import json
from pathlib import Path
from typing import Dict, List, Tuple, Optional
from PIL import Image
import numpy as np
from collections import Counter
from dispatch_policy import assert_cloud_dispatch_allowed


# Category keywords for baseline categorization
CATEGORY_KEYWORDS = {
    'wig': ['wig', 'hair', 'spiky', 'hairpiece', 'peruca'],
    'footwear': ['boot', 'shoe', 'sneaker', 'sandal', 'footwear', 'sapatos'],
    'fabric': ['fabric', 'cloth', 'meter', 'roll', 'tela'],
    'top': ['jacket', 'shirt', 'coat', 'blazer', 'uniform', 'suit', 'hoodie', 
            'sweater', 'vest', 'blouse', 'dress', 'damit'],
    'bottom': ['skirt', 'pants', 'shorts', 'trousers', 'jeans', 'leggings'],
    'accessory': ['accessory', 'necklace', 'ring', 'glove', 'belt', 'bag', 
                  'armor', 'plate', 'pauldron', 'prop', 'shield', 'staff', 
                  'wand', 'sword', 'weapon', 'headband', 'hat', 'scarf', 'mask'],
    'material': ['foam', 'eva', 'plastic', 'glue', 'resin', 'materyal'],
}


def extract_dominant_colors(image: Image.Image, num_colors: int = 3) -> List[str]:
    """
    Extract dominant colors from image using RGB histogram analysis.
    Returns list of hex color codes.
    """
    # Resize for faster processing
    img = image.copy()
    img.thumbnail((150, 150))
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Get pixel data
    pixels = np.array(img).reshape(-1, 3)
    
    # Remove near-white and near-black pixels (likely background)
    mask = ~((pixels > 240).all(axis=1) | (pixels < 15).all(axis=1))
    filtered_pixels = pixels[mask]
    
    if len(filtered_pixels) == 0:
        filtered_pixels = pixels
    
    # Quantize colors to reduce variations
    quantized = (filtered_pixels // 32) * 32
    
    # Count color frequencies
    colors_tuple = [tuple(c) for c in quantized]
    color_counts = Counter(colors_tuple)
    
    # Get most common colors
    most_common = color_counts.most_common(num_colors)
    
    # Convert to hex
    hex_colors = []
    for (r, g, b), count in most_common:
        hex_colors.append(f"#{r:02x}{g:02x}{b:02x}")
    
    return hex_colors


def rgb_to_color_name(hex_color: str) -> str:
    """Convert hex color to approximate color name."""
    # Remove # if present
    hex_color = hex_color.lstrip('#')
    
    # Parse RGB
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    
    # Simple color name mapping
    if max(r, g, b) < 50:
        return 'black'
    if min(r, g, b) > 200 and max(r, g, b) - min(r, g, b) < 30:
        return 'white'
    
    if r > g and r > b:
        if r - max(g, b) > 50:
            return 'red'
        elif g > 100:
            return 'orange'
        else:
            return 'pink'
    elif g > r and g > b:
        if g - max(r, b) > 50:
            return 'green'
        else:
            return 'yellow'
    elif b > r and b > g:
        if b - max(r, g) > 50:
            return 'blue'
        else:
            return 'purple'
    elif r > 150 and g > 100 and b < 100:
        return 'brown'
    else:
        return 'gray'


def categorize_from_filename(filename: str) -> str:
    """Guess category from filename keywords."""
    lower = filename.lower()
    
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in lower for kw in keywords):
            return category
    
    return 'other'


def baseline_categorization(image_data: bytes, filename: str = '') -> Dict:
    """
    Baseline categorization using only color extraction and filename analysis.
    No API calls needed.
    """
    try:
        # Load image
        img = Image.open(io.BytesIO(image_data))
        
        # Extract colors
        dominant_colors = extract_dominant_colors(img)
        primary_color_name = rgb_to_color_name(dominant_colors[0]) if dominant_colors else 'unclear'
        
        # Guess category from filename
        category = 'other'  # A filename is not evidence of image content.
        
        # Determine slot based on category
        slot_mapping = {
            'wig': 'hair',
            'top': 'upper_body',
            'bottom': 'lower_body',
            'footwear': 'footwear',
            'accessory': 'accessory',
            'fabric': 'material',
            'material': 'material',
            'other': 'accessory'
        }
        slot = slot_mapping.get(category, 'accessory')
        
        return {
            'category': category,
            'slot': slot,
            'dominant_colors': dominant_colors,
            'style_tags': ['color-extracted'],
            'confidence': 0.5,
            'source': 'baseline',
            'kind': 'unsure',
            'pieces': [],
            'accessories': [],
            'overall_confidence': 0.0,
        }
    except Exception as e:
        print(f"Baseline categorization error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            'category': 'other',
            'slot': 'accessory',
            'dominant_colors': ['#808080'],
            'style_tags': ['extraction-failed'],
            'confidence': 0.0,
            'source': 'baseline'
        }


def categorize_with_openai(image_data: bytes, api_key: str, model: str) -> Dict:
    """
    Categorize photo using OpenAI Vision API.
    """
    import base64
    import requests
    
    # Encode image
    b64_image = base64.b64encode(image_data).decode('utf-8')
    
    prompt = """Analyze this cosplay item photo and return ONLY valid JSON with these fields:
{
  "category": "wig" | "top" | "bottom" | "footwear" | "accessory" | "fabric" | "material" | "other",
  "slot": "hair" | "upper_body" | "lower_body" | "footwear" | "accessory" | "material",
  "dominant_colors": ["#hex1", "#hex2", "#hex3"],
  "style_tags": ["tag1", "tag2", "tag3"],
  "confidence": 0.0-1.0
}

Also include "kind" ("single", "set", or "unsure"), "pieces" as an array
of {"slot", "type", "colors", "style_tags", "confidence"}, "accessories"
as an array of {"type", "note"}, and "overall_confidence". Allowed piece
slots: top, bottom, skirt, outer, cape, feet, hands, head, hair, armor, band,
prop. Describe visible garments only. If unclear whether multiple garments
belong together, choose unsure. Do not infer identity or hidden clothing.

Categories:
- wig: wigs, hairpieces
- top: jackets, shirts, upper body clothing
- bottom: pants, skirts, lower body clothing
- footwear: shoes, boots
- accessory: props, armor pieces, small wearables, weapons
- fabric: fabric rolls, cloth
- material: craft materials (foam, resin, etc.)
- other: unclear or mixed

Return ONLY the JSON, no explanation."""
    
    try:
        assert_cloud_dispatch_allowed()
        response = requests.post(
            'https://api.openai.com/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            json={
                'model': model,
                'messages': [
                    {
                        'role': 'user',
                        'content': [
                            {'type': 'text', 'text': prompt},
                            {
                                'type': 'image_url',
                                'image_url': {
                                    'url': f'data:image/jpeg;base64,{b64_image}'
                                }
                            }
                        ]
                    }
                ],
                'max_tokens': 1200
            },
            timeout=30
        )
        
        if response.status_code != 200:
            raise Exception(f"OpenAI API error: {response.status_code} {response.text}")
        
        result = response.json()
        content = result['choices'][0]['message']['content']
        
        # Parse JSON from response
        parsed = json.loads(content)
        slots = {'top', 'bottom', 'skirt', 'outer', 'cape', 'feet', 'hands', 'head', 'hair', 'armor', 'band', 'prop'}
        pieces = parsed.get('pieces', [])
        if not isinstance(pieces, list) or any(not isinstance(p, dict) or p.get('slot') not in slots for p in pieces):
            raise ValueError('Invalid garment pieces returned')
        if parsed.get('kind') not in ('single', 'set', 'unsure'):
            parsed['kind'] = 'unsure'
        if parsed['kind'] == 'set' and len(pieces) < 2:
            parsed['kind'] = 'unsure'
        parsed['pieces'] = pieces
        parsed['accessories'] = parsed.get('accessories', []) if isinstance(parsed.get('accessories'), list) else []
        parsed['overall_confidence'] = parsed.get('overall_confidence', parsed.get('confidence', 0))
        parsed['source'] = 'openai_vision'
        
        return parsed
        
    except Exception as e:
        print(f"OpenAI vision error: {e}")
        raise


class PhotoCategorizer:
    """Main photo categorization class with vision model + baseline fallback."""
    
    def __init__(self, config: Dict):
        self.config = config
        self.vision_vendor = config.get('photo_categorization', {}).get('vision_vendor', 'openai')
        self.vision_model = config.get('photo_categorization', {}).get('vision_model', 'gpt-4-vision-preview')
        self.fallback_enabled = config.get('photo_categorization', {}).get('fallback_to_baseline', True)
        
        # Get API key from environment
        self.api_key = os.environ.get('OPENAI_API_KEY', '').strip()
        
        if not self.api_key and self.fallback_enabled:
            print("Warning: No OPENAI_API_KEY found, will use baseline categorization only")
        elif not self.api_key:
            print("Error: No OPENAI_API_KEY found and fallback disabled")
    
    def categorize(self, image_data: bytes, filename: str = '', allow_cloud: bool = False) -> Dict:
        """
        Categorize photo, trying vision model first, falling back to baseline on failure.
        """
        # Try vision model if API key is available
        if self.api_key and allow_cloud:
            try:
                if self.vision_vendor == 'openai':
                    result = categorize_with_openai(image_data, self.api_key, self.vision_model)
                    print(f"OpenAI vision categorization successful (confidence: {result.get('confidence', 0):.2f})")
                    return result
                else:
                    print(f"Warning: Vision vendor '{self.vision_vendor}' not implemented, using baseline")
            except Exception as e:
                print(f"Vision model failed: {e}")
                if not self.fallback_enabled:
                    raise
        
        # Fallback to baseline
        print(f"Using baseline categorization (color extraction only)")
        return baseline_categorization(image_data, filename)
