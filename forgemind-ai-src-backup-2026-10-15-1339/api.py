"""
ForgeMind AI API
Flask server for attire matching
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from attire_matcher import AttireMatcher
import json
import os
from pathlib import Path

app = Flask(__name__)
CORS(app)  # Enable CORS for React Native app

# Initialize matcher with auto-detected datasets path
# Try environment variable first, then auto-detect
def find_datasets_path():
    """Auto-detect datasets folder relative to api.py"""
    env_path = os.environ.get('FORGEMIND_DATASETS_PATH')
    if env_path:
        return env_path
    
    # Get directory containing api.py
    api_dir = Path(__file__).parent
    
    # Try ../chracters_datasets first (actual location)
    chracters_path = api_dir.parent / "chracters_datasets"
    if chracters_path.exists():
        return str(chracters_path)
    
    # Fallback to ../datasets (legacy path)
    datasets_path = api_dir.parent / "datasets"
    if datasets_path.exists():
        return str(datasets_path)
    
    # Default to ../chracters_datasets even if it doesn't exist yet
    return str(chracters_path)

datasets_path = find_datasets_path()
print(f"Using datasets path: {datasets_path}")
matcher = AttireMatcher(datasets_path=datasets_path)


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'forgemind-ai',
        'version': '1.0.0'
    })


@app.route('/api/match', methods=['POST'])
def match_attire():
    """
    Main matching endpoint
    
    Request body:
    {
        "character_variant_id": "gojo-satoru_season-2-uniform",
        "owned_items": [
            {
                "id": "item001",
                "name": "White Spiky Wig",
                "category": "wig",
                "subcategory": "wig",
                "color": "#FFFFFF",
                "tags": ["white", "spiky", "short"]
            },
            ...
        ],
        "user_body_settings": {
            "height": 170,
            "size": 0.5
        }
    }
    
    Response:
    {
        "suggested_outfit": {
            "wig": {
                "item_id": "item001",
                "name": "White Spiky Wig",
                "score": 0.95,
                "confidence": "excellent"
            },
            ...
        },
        "alternatives": {
            "wig": [...]
        },
        "missing_items": [],
        "match_quality": {
            "overall_score": 0.9,
            "quality_label": "excellent"
        }
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate required fields
        character_variant_id = data.get('character_variant_id')
        owned_items = data.get('owned_items', [])
        
        if not character_variant_id:
            return jsonify({'error': 'character_variant_id is required'}), 400
        
        # Optional body settings
        user_body_settings = data.get('user_body_settings')
        
        # Run matching
        result = matcher.match_outfit(
            character_variant_id,
            owned_items,
            user_body_settings
        )
        
        # Check if character was found
        if 'error' in result:
            return jsonify(result), 404
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500


@app.route('/api/characters', methods=['GET'])
def list_characters():
    """
    List available character variants
    
    Response:
    {
        "characters": [
            {
                "id": "luck-voltia_black-bulls",
                "slug": "luck-voltia_black-bulls",
                "character": "Luck Voltia",
                "series": "Black Clover",
                "variant": "Black Bulls Uniform",
                "origin": "canon",
                "reference_images_folder": "luck voltia - black clover",
                "difficulty": "medium",
                "tags": ["anime", "shonen"]
            },
            ...
        ]
    }
    """
    try:
        # Use the same datasets path as matcher
        base_path = Path(datasets_path)
        matches_dir = base_path / "cosplay_matches"
        custom_dir = base_path / "custom_variant_refs"
        
        characters = []
        
        # Search cosplay_matches for JSON files in character subfolders
        if matches_dir.exists():
            for char_folder in matches_dir.iterdir():
                if char_folder.is_dir():
                    for json_file in char_folder.glob("*.json"):
                        try:
                            with open(json_file, 'r', encoding='utf-8') as f:
                                data = json.load(f)
                                character_info = {
                                    'id': data.get('slug', json_file.stem),
                                    'slug': data.get('slug', json_file.stem),
                                    'character': data.get('character', ''),
                                    'series': data.get('series', ''),
                                    'variant': data.get('variant', ''),
                                    'origin': data.get('origin', 'canon'),  # NEW FIELD
                                    'reference_images_folder': data.get('reference_images_folder', ''),
                                    'primary_reference': data.get('primary_reference', ''),
                                    'description': data.get('description', ''),
                                    'difficulty': data.get('difficulty_rating', 'medium'),
                                    'required_items_count': len([v for v in data.get('costume_requirements', {}).values() if v.get('required', False)]),
                                    'tags': data.get('tags', [])
                                }
                                characters.append(character_info)
                        except (json.JSONDecodeError, IOError) as e:
                            print(f"Error loading {json_file}: {e}")
                            continue
        
        # Search custom_variant_refs for JSON files in character subfolders
        if custom_dir.exists():
            for char_folder in custom_dir.iterdir():
                if char_folder.is_dir():
                    for json_file in char_folder.glob("*.json"):
                        try:
                            with open(json_file, 'r', encoding='utf-8') as f:
                                data = json.load(f)
                                character_info = {
                                    'id': data.get('slug', json_file.stem),
                                    'slug': data.get('slug', json_file.stem),
                                    'character': data.get('character', ''),
                                    'series': data.get('series', ''),
                                    'variant': data.get('variant', ''),
                                    'origin': data.get('origin', 'fan-art-inspired'),  # NEW FIELD
                                    'reference_images_folder': data.get('reference_images_folder', ''),
                                    'primary_reference': data.get('primary_reference', ''),
                                    'description': data.get('description', ''),
                                    'difficulty': data.get('difficulty_rating', 'medium'),
                                    'required_items_count': len([v for v in data.get('costume_requirements', {}).values() if v.get('required', False)]),
                                    'tags': data.get('tags', [])
                                }
                                characters.append(character_info)
                        except (json.JSONDecodeError, IOError) as e:
                            print(f"Error loading {json_file}: {e}")
                            continue
        
        return jsonify({
            'characters': characters,
            'count': len(characters)
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500


@app.route('/api/test', methods=['GET'])
def test_match():
    """
    Test endpoint with mock data for Luck Voltia
    
    Useful for verifying the API works without frontend
    """
    # Test with Luck Voltia character
    character_id = request.args.get('character', 'luck-voltia_black-bulls')
    
    mock_items = [
        {
            'id': 'item001',
            'name': 'Silver Spiky Wig',
            'category': 'wig',
            'subcategory': 'wig',
            'color': '#C0C0C0',
            'tags': ['silver', 'white', 'spiky', 'short', 'anime']
        },
        {
            'id': 'item002',
            'name': 'Black Sleeveless Vest',
            'category': 'top',
            'subcategory': 'vest',
            'color': '#000000',
            'tags': ['black', 'sleeveless', 'vest', 'tunic', 'gray trim']
        },
        {
            'id': 'item003',
            'name': 'Black Combat Pants',
            'category': 'bottom',
            'subcategory': 'pants',
            'color': '#000000',
            'tags': ['black', 'pants', 'fitted', 'combat']
        },
        {
            'id': 'item004',
            'name': 'Black Knee-High Boots',
            'category': 'footwear',
            'subcategory': 'boots',
            'color': '#000000',
            'tags': ['black', 'boots', 'knee-high', 'combat']
        },
        {
            'id': 'item005',
            'name': 'Black Bulls Belt',
            'category': 'accessory',
            'subcategory': 'belt',
            'color': '#000000',
            'tags': ['black', 'belt', 'buckle', 'pouch']
        }
    ]
    
    result = matcher.match_outfit(
        character_id,
        mock_items
    )
    
    return jsonify({
        'test_data': mock_items,
        'character_tested': character_id,
        'result': result
    }), 200


if __name__ == '__main__':
    print("=" * 60)
    print("ForgeMind AI API Starting...")
    print("=" * 60)
    print("Endpoints:")
    print("  GET  /health           - Health check")
    print("  POST /api/match        - Match attire to character")
    print("  GET  /api/characters   - List available characters")
    print("  GET  /api/test         - Test with mock data")
    print("=" * 60)
    print("Server running on http://localhost:5000")
    print("Press Ctrl+C to stop")
    print("=" * 60)
    
    app.run(debug=True, host='0.0.0.0', port=5000)
