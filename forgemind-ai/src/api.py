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
from dispatch_policy import assert_cloud_dispatch_allowed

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

# Load AI config
def load_ai_config():
    """Load AI configuration from ai_config.json"""
    config_path = Path(__file__).parent.parent / "ai_config.json"
    if config_path.exists():
        try:
            with open(config_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError) as e:
            print(f"Warning: Could not load ai_config.json: {e}")
    return {
        'matcher_mode': 'rule',
        'matcher_thresholds': {'exact': 0.9, 'close': 0.75, 'loose': 0.6}
    }

ai_config = load_ai_config()
print(f"Matcher mode: {ai_config.get('matcher_mode', 'rule')}")

# Load learned model if in model mode
learned_model = None
if ai_config.get('matcher_mode') == 'model':
    model_path = Path(__file__).parent.parent / "models" / "matcher_v1.joblib"
    if model_path.exists():
        try:
            import joblib
            learned_model = joblib.load(model_path)
            print(f"✓ Loaded learned model from {model_path}")
        except Exception as e:
            print(f"Warning: Could not load learned model: {e}")
            print("Falling back to rule-based matcher")
            ai_config['matcher_mode'] = 'rule'
    else:
        print(f"Warning: Model file not found at {model_path}")
        print("Falling back to rule-based matcher")
        ai_config['matcher_mode'] = 'rule'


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
        },
        "matcher_mode": "rule"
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
        
        # Use model mode if configured and available
        if ai_config.get('matcher_mode') == 'model' and learned_model is not None:
            result = match_with_model(character_variant_id, owned_items, user_body_settings)
            result['matcher_mode'] = 'model'
            result['matcher_version'] = 'v1'
        else:
            # Run rule-based matching
            result = matcher.match_outfit(
                character_variant_id,
                owned_items,
                user_body_settings
            )
            result['matcher_mode'] = 'rule'
        
        # Check if character was found
        if 'error' in result:
            return jsonify(result), 404
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500


def match_with_model(character_variant_id: str, owned_items: list, user_body_settings=None):
    """Match using learned model"""
    # Load character requirements
    char_data = matcher.load_character_requirements(character_variant_id)
    
    if not char_data:
        return {
            'error': 'Character variant not found',
            'character_variant_id': character_variant_id
        }
    
    required_items = char_data.get('required_items', char_data.get('costume_requirements', {}))
    suggested_outfit = {}
    alternatives = {}
    missing_items = []
    
    # Match each category using learned model
    for category, requirements in required_items.items():
        is_required = requirements.get('required', False)
        
        # Filter items by category
        category_items = [
            item for item in owned_items
            if item.get('category', '').lower() == category.lower()
        ]
        
        if not category_items:
            if is_required:
                missing_items.append({
                    'category': category,
                    'requirements': requirements.get('attributes', {}),
                    'keywords': requirements.get('keywords', [])
                })
            continue
        
        # Score each item with learned model
        scored_items = []
        for item in category_items:
            # Extract features (same as make_pairs.py)
            features = extract_features(item, category, requirements)
            feature_vec = [
                features['color_similarity'],
                features['keyword_overlap'],
                features['category_match'],
                features['slot_match']
            ]
            
            # Predict with model (returns label: exact/close/loose/none)
            try:
                pred_label = learned_model.predict([feature_vec])[0]
                pred_proba = learned_model.predict_proba([feature_vec])[0]
                
                # Map label to score for ranking
                label_to_score = {'exact': 0.95, 'close': 0.80, 'loose': 0.65, 'none': 0.3}
                score = label_to_score.get(pred_label, 0.5)
                
                scored_items.append({
                    'item': item,
                    'score': score,
                    'confidence': pred_label,
                    'breakdown': features,
                    'model_confidence': float(max(pred_proba))
                })
            except Exception as e:
                print(f"Warning: Model prediction failed for {item.get('name')}: {e}")
                continue
        
        # Sort by score
        scored_items.sort(key=lambda x: x['score'], reverse=True)
        
        if scored_items:
            # Best match
            best_match = scored_items[0]
            suggested_outfit[category] = {
                'item_id': best_match['item'].get('id'),
                'name': best_match['item'].get('name', 'Unknown'),
                'score': best_match['score'],
                'confidence': best_match['confidence'],
                'breakdown': best_match['breakdown']
            }
            
            # Alternatives
            if len(scored_items) > 1:
                alternatives[category] = [
                    {
                        'item_id': m['item'].get('id'),
                        'name': m['item'].get('name', 'Unknown'),
                        'score': m['score'],
                        'confidence': m['confidence']
                    }
                    for m in scored_items[1:4]
                ]
        elif is_required:
            missing_items.append({
                'category': category,
                'requirements': requirements.get('attributes', {}),
                'keywords': requirements.get('keywords', [])
            })
    
    return {
        'character_variant_id': character_variant_id,
        'character_name': char_data.get('character_name', char_data.get('character', '')),
        'variant_name': char_data.get('variant_name', char_data.get('variant', '')),
        'suggested_outfit': suggested_outfit,
        'alternatives': alternatives,
        'missing_items': missing_items,
        'match_quality': matcher._calculate_overall_quality(suggested_outfit, required_items)
    }


def extract_features(item: dict, component: str, requirements: dict) -> dict:
    """Extract features for model prediction (same as make_pairs.py)"""
    from color_matcher import color_similarity
    
    features = {}
    
    # Color similarity
    req_color = requirements.get('primary_colors', [None])[0]
    item_color = item.get('color')
    if req_color and item_color:
        features['color_similarity'] = color_similarity(req_color, item_color)
    else:
        features['color_similarity'] = 0.0
    
    # Keyword overlap
    req_keywords = [kw.lower() for kw in requirements.get('keywords', [])]
    item_tags = [tag.lower() for tag in item.get('tags', [])]
    if req_keywords:
        matches = sum(1 for kw in req_keywords if any(kw in tag for tag in item_tags))
        features['keyword_overlap'] = matches / len(req_keywords)
    else:
        features['keyword_overlap'] = 0.0
    
    # Category match
    req_category = requirements.get('category', '').lower()
    item_subcategory = item.get('subcategory', '').lower()
    if req_category == item_subcategory:
        features['category_match'] = 1.0
    elif req_category in item_subcategory or item_subcategory in req_category:
        features['category_match'] = 0.7
    else:
        features['category_match'] = 0.0
    
    # Slot match
    features['slot_match'] = 1.0 if item.get('category', '').lower() == component.lower() else 0.0
    
    return features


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


@app.route('/api/screen-listing', methods=['POST'])
def screen_listing():
    """
    Screen listing text using the learned model
    
    Request body:
    {
        "text": "Combined listing text (title + description + extra fields)"
    }
    
    Response:
    {
        "allowed": true/false,
        "confidence": 0.95,
        "model_version": "v1"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({'error': 'text field is required'}), 400
        
        text = data['text']
        
        # Check if screener mode is enabled (reload config each time)
        screener_config = load_ai_config()
        screener_mode = screener_config.get('screener_mode', 'words_only')
        
        if screener_mode != 'words_plus_model':
            # Return allowed when model is not enabled (word list already checked)
            return jsonify({
                'allowed': True,
                'model_enabled': False,
                'current_mode': screener_mode
            }), 200
        
        # Load screener model
        screener_model_path = Path(__file__).parent.parent / "models" / "marketplace_screener_lr.joblib"
        
        if not screener_model_path.exists():
            return jsonify({
                'allowed': True,
                'error': 'Screener model not found',
                'path': str(screener_model_path)
            }), 200  # Return 200 with allowed=True (fallback)
        
        try:
            import joblib
            model_data = joblib.load(screener_model_path)
            pipeline = model_data['pipeline']
            
            # Predict: 1 = blocked, 0 = allowed
            prediction = pipeline.predict([text])[0]
            proba = pipeline.predict_proba([text])[0]
            
            # Get confidence for the predicted class
            confidence = float(proba[prediction])
            
            return jsonify({
                'allowed': prediction == 0,
                'blocked': prediction == 1,
                'confidence': confidence,
                'model_version': 'v1',
                'screener_mode': screener_mode
            }), 200
            
        except Exception as e:
            return jsonify({
                'allowed': True,
                'error': 'Model prediction failed',
                'message': str(e)
            }), 200  # Return 200 with allowed=True (fallback)
        
    except Exception as e:
        return jsonify({
            'allowed': True,
            'error': 'Internal server error',
            'message': str(e)
        }), 200  # Return 200 with allowed=True (fallback)


@app.route('/api/ai/categorize-photo', methods=['POST'])
def categorize_photo():
    """
    Categorize photo using vision model or baseline color extraction
    
    Request: multipart/form-data with 'photo' file
    
    Response:
    {
        "category": "wig" | "top" | "bottom" | "footwear" | "accessory" | "fabric" | "material" | "other",
        "slot": "hair" | "upper_body" | "lower_body" | "footwear" | "accessory" | "material",
        "dominant_colors": ["#hex1", "#hex2"],
        "style_tags": ["tag1", "tag2"],
        "confidence": 0.0-1.0,
        "source": "openai_vision" | "baseline"
    }
    """
    try:
        # Check if photo file is present
        if 'photo' not in request.files:
            return jsonify({'error': 'photo file is required'}), 400
        
        photo_file = request.files['photo']
        
        if photo_file.filename == '':
            return jsonify({'error': 'no file selected'}), 400
        
        # Read image data
        image_data = photo_file.read()
        
        if len(image_data) == 0:
            return jsonify({'error': 'empty file'}), 400
        
        # Load categorizer (lazy load)
        from photo_categorizer import PhotoCategorizer
        
        categorizer_config = load_ai_config()
        categorizer = PhotoCategorizer(categorizer_config)
        
        # Categorize
        result = categorizer.categorize(image_data, '', allow_cloud=request.form.get('external_consent') == 'true')
        
        return jsonify(result), 200
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': 'Categorization failed',
            'message': str(e),
            'source': 'error'
        }), 500


@app.route('/api/ai/transcribe', methods=['POST'])
def transcribe_audio():
    """
    Transcribe audio using Whisper API or return error for typed fallback
    
    Request: multipart/form-data with 'audio' file
    
    Response:
    {
        "transcript": "transcribed text here",
        "language": "en" | "tl",
        "confidence": 0.0-1.0,
        "source": "openai_whisper" | "error"
    }
    
    Error response (400/503):
    {
        "error": "api_key_missing" | "transcription_failed",
        "message": "Clear error message for fallback to typed entry"
    }
    """
    try:
        # Check if audio file is present
        if 'audio' not in request.files:
            return jsonify({
                'error': 'audio_file_required',
                'message': 'No audio file provided. Please type your entry instead.'
            }), 400
        
        audio_file = request.files['audio']
        
        if audio_file.filename == '':
            return jsonify({
                'error': 'no_file_selected',
                'message': 'No audio file selected. Please type your entry instead.'
            }), 400
        
        # Read audio data
        audio_data = audio_file.read()
        
        if len(audio_data) == 0:
            return jsonify({
                'error': 'empty_file',
                'message': 'Empty audio file. Please record again or type your entry.'
            }), 400
        
        # Load transcription config
        transcription_config = load_ai_config()
        voice_config = transcription_config.get('voice_transcription', {})
        vendor = voice_config.get('vendor', 'openai')
        model = voice_config.get('model', 'whisper-1')
        fallback_enabled = voice_config.get('fallback_enabled', True)
        
        # Get API key
        api_key = os.environ.get('OPENAI_API_KEY', '').strip()
        
        if not api_key:
            if fallback_enabled:
                return jsonify({
                    'error': 'api_key_missing',
                    'message': 'Voice transcription is not configured. Please type your entry instead.',
                    'source': 'error'
                }), 503
            else:
                return jsonify({
                    'error': 'api_key_missing',
                    'message': 'Voice transcription API key is missing',
                    'source': 'error'
                }), 503
        
        # Transcribe with OpenAI Whisper
        if vendor == 'openai':
            try:
                import requests
                
                # Determine file extension
                filename = audio_file.filename or 'audio.webm'
                
                # Call Whisper API
                assert_cloud_dispatch_allowed()
                response = requests.post(
                    'https://api.openai.com/v1/audio/transcriptions',
                    headers={
                        'Authorization': f'Bearer {api_key}'
                    },
                    files={
                        'file': (filename, audio_data, 'audio/webm')
                    },
                    data={
                        'model': model,
                        'language': 'en',  # Whisper auto-detects but we hint English/Taglish
                        'response_format': 'json'
                    },
                    timeout=30
                )
                
                if response.status_code != 200:
                    error_detail = response.text
                    print(f"Whisper API error: {response.status_code} {error_detail}")
                    return jsonify({
                        'error': 'transcription_failed',
                        'message': 'Voice transcription failed. Please type your entry instead.',
                        'source': 'error'
                    }), 503
                
                result = response.json()
                transcript = result.get('text', '').strip()
                
                if not transcript:
                    return jsonify({
                        'error': 'empty_transcript',
                        'message': 'Could not transcribe audio. Please speak clearly or type your entry.',
                        'source': 'error'
                    }), 400
                
                return jsonify({
                    'transcript': transcript,
                    'language': 'en',  # Whisper doesn't return language code in basic response
                    'confidence': 0.85,  # Whisper doesn't provide confidence, estimate
                    'source': 'openai_whisper',
                    'model': model
                }), 200
                
            except requests.exceptions.Timeout:
                return jsonify({
                    'error': 'transcription_timeout',
                    'message': 'Voice transcription timed out. Please try again or type your entry.',
                    'source': 'error'
                }), 503
            except Exception as e:
                print(f"Whisper transcription error: {e}")
                import traceback
                traceback.print_exc()
                return jsonify({
                    'error': 'transcription_failed',
                    'message': 'Voice transcription failed. Please type your entry instead.',
                    'source': 'error'
                }), 503
        else:
            return jsonify({
                'error': 'vendor_not_supported',
                'message': f"Transcription vendor '{vendor}' not implemented. Please type your entry instead.",
                'source': 'error'
            }), 503
        
    except Exception as e:
        print(f"Transcription endpoint error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': 'internal_error',
            'message': 'Voice transcription failed. Please type your entry instead.',
            'source': 'error'
        }), 500


if __name__ == '__main__':
    print("=" * 60)
    print("ForgeMind AI API Starting...")
    print("=" * 60)
    print("Endpoints:")
    print("  GET  /health                   - Health check")
    print("  POST /api/match                - Match attire to character")
    print("  GET  /api/characters           - List available characters")
    print("  POST /api/screen-listing       - Screen marketplace listing")
    print("  POST /api/ai/categorize-photo  - Categorize photo (vision/baseline)")
    print("  POST /api/ai/transcribe        - Transcribe audio (Whisper API)")
    print("  GET  /api/test                 - Test with mock data")
    print("=" * 60)
    print(f"Matcher mode: {ai_config.get('matcher_mode', 'rule')}")
    print(f"Screener mode: {ai_config.get('screener_mode', 'words_only')}")
    photo_config = ai_config.get('photo_categorization', {})
    print(f"Photo categorization: {photo_config.get('vision_vendor', 'baseline')} ({photo_config.get('vision_model', 'color-only')})")
    print("=" * 60)
    print("Server running on http://localhost:5000")
    print("Press Ctrl+C to stop")
    print("=" * 60)
    
    app.run(debug=True, host='127.0.0.1', port=5000)
