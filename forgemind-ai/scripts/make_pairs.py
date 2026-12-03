"""
Generate candidate item-component pairs for human labeling
Creates ~300 pairs (mix of good, bad, borderline matches)
"""

import sys
import json
import csv
from pathlib import Path
from typing import List, Dict, Tuple
import random

# Add parent directory to path to import attire_matcher
sys.path.insert(0, str(Path(__file__).parent.parent / "src"))
from attire_matcher import AttireMatcher
from color_matcher import color_similarity


def load_all_character_variants(datasets_path: Path) -> List[Tuple[str, Dict]]:
    """Load all character variant JSONs"""
    variants = []
    matches_dir = datasets_path / "cosplay_matches"
    
    if not matches_dir.exists():
        return variants
    
    for char_folder in matches_dir.iterdir():
        if char_folder.is_dir():
            for json_file in char_folder.glob("*.json"):
                try:
                    with open(json_file, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                        slug = data.get('slug', json_file.stem)
                        variants.append((slug, data))
                except (json.JSONDecodeError, IOError) as e:
                    print(f"Warning: Could not load {json_file}: {e}")
    
    return variants


def generate_mock_items() -> List[Dict]:
    """Generate diverse mock owned items for pair generation"""
    items = [
        # Good matches for various characters
        {'id': 'wig_001', 'name': 'White Spiky Wig', 'category': 'wig', 'subcategory': 'wig', 
         'color': '#FFFFFF', 'tags': ['white', 'spiky', 'short', 'anime']},
        {'id': 'wig_002', 'name': 'Silver Short Wig', 'category': 'wig', 'subcategory': 'wig',
         'color': '#C0C0C0', 'tags': ['silver', 'platinum', 'spiky', 'short']},
        {'id': 'wig_003', 'name': 'Black Long Wig', 'category': 'wig', 'subcategory': 'wig',
         'color': '#000000', 'tags': ['black', 'long', 'straight', 'female']},
        {'id': 'wig_004', 'name': 'Pink Bob Wig', 'category': 'wig', 'subcategory': 'wig',
         'color': '#FFC0CB', 'tags': ['pink', 'bob', 'short', 'anime']},
        {'id': 'wig_005', 'name': 'Red Wavy Wig', 'category': 'wig', 'subcategory': 'wig',
         'color': '#FF0000', 'tags': ['red', 'wavy', 'medium', 'curly']},
        {'id': 'wig_006', 'name': 'Blonde Ponytail Wig', 'category': 'wig', 'subcategory': 'wig',
         'color': '#FFD700', 'tags': ['blonde', 'yellow', 'ponytail', 'long']},
        
        # Tops - variety of colors and styles
        {'id': 'top_001', 'name': 'Black Sleeveless Vest', 'category': 'top', 'subcategory': 'vest',
         'color': '#000000', 'tags': ['black', 'sleeveless', 'vest', 'tunic', 'gray', 'trim']},
        {'id': 'top_002', 'name': 'White Button Shirt', 'category': 'top', 'subcategory': 'shirt',
         'color': '#FFFFFF', 'tags': ['white', 'shirt', 'button', 'formal', 'collar']},
        {'id': 'top_003', 'name': 'Black High-Collar Jacket', 'category': 'top', 'subcategory': 'jacket',
         'color': '#000000', 'tags': ['black', 'jacket', 'high-collar', 'formal', 'long-sleeve']},
        {'id': 'top_004', 'name': 'Red Hoodie', 'category': 'top', 'subcategory': 'hoodie',
         'color': '#DC143C', 'tags': ['red', 'hoodie', 'casual', 'zipper']},
        {'id': 'top_005', 'name': 'Blue T-Shirt', 'category': 'top', 'subcategory': 'shirt',
         'color': '#4169E1', 'tags': ['blue', 'tshirt', 'casual', 'cotton']},
        {'id': 'top_006', 'name': 'Green Combat Vest', 'category': 'top', 'subcategory': 'vest',
         'color': '#228B22', 'tags': ['green', 'vest', 'military', 'tactical']},
        
        # Bottoms
        {'id': 'bottom_001', 'name': 'Black Combat Pants', 'category': 'bottom', 'subcategory': 'pants',
         'color': '#000000', 'tags': ['black', 'pants', 'fitted', 'combat', 'tactical']},
        {'id': 'bottom_002', 'name': 'Blue Jeans', 'category': 'bottom', 'subcategory': 'pants',
         'color': '#1E90FF', 'tags': ['blue', 'jeans', 'denim', 'casual']},
        {'id': 'bottom_003', 'name': 'Black Dress Pants', 'category': 'bottom', 'subcategory': 'pants',
         'color': '#000000', 'tags': ['black', 'pants', 'formal', 'trousers']},
        {'id': 'bottom_004', 'name': 'Khaki Cargo Shorts', 'category': 'bottom', 'subcategory': 'shorts',
         'color': '#C3B091', 'tags': ['khaki', 'shorts', 'cargo', 'pockets']},
        {'id': 'bottom_005', 'name': 'Red Skirt', 'category': 'bottom', 'subcategory': 'skirt',
         'color': '#FF0000', 'tags': ['red', 'skirt', 'pleated', 'female']},
        
        # Footwear
        {'id': 'foot_001', 'name': 'Black Knee-High Boots', 'category': 'footwear', 'subcategory': 'boots',
         'color': '#000000', 'tags': ['black', 'boots', 'knee-high', 'combat', 'military', 'leather']},
        {'id': 'foot_002', 'name': 'White Sneakers', 'category': 'footwear', 'subcategory': 'sneakers',
         'color': '#FFFFFF', 'tags': ['white', 'sneakers', 'casual', 'athletic']},
        {'id': 'foot_003', 'name': 'Brown Sandals', 'category': 'footwear', 'subcategory': 'sandals',
         'color': '#8B4513', 'tags': ['brown', 'sandals', 'open-toe', 'summer']},
        {'id': 'foot_004', 'name': 'Red High Heels', 'category': 'footwear', 'subcategory': 'heels',
         'color': '#FF0000', 'tags': ['red', 'heels', 'formal', 'high-heel']},
        
        # Accessories
        {'id': 'acc_001', 'name': 'Black Bulls Belt', 'category': 'accessory', 'subcategory': 'belt',
         'color': '#000000', 'tags': ['black', 'belt', 'buckle', 'pouch', 'black-bulls']},
        {'id': 'acc_002', 'name': 'Silver Necklace', 'category': 'accessory', 'subcategory': 'necklace',
         'color': '#C0C0C0', 'tags': ['silver', 'necklace', 'chain', 'jewelry']},
        {'id': 'acc_003', 'name': 'Red Scarf', 'category': 'accessory', 'subcategory': 'scarf',
         'color': '#FF0000', 'tags': ['red', 'scarf', 'wrap', 'warm']},
        {'id': 'acc_004', 'name': 'Gold Watch', 'category': 'accessory', 'subcategory': 'watch',
         'color': '#FFD700', 'tags': ['gold', 'watch', 'jewelry', 'luxury']},
    ]
    
    return items


def calculate_pair_features(item: Dict, component: str, requirements: Dict) -> Dict:
    """Calculate features for an item-component pair (same as attire_matcher logic)"""
    features = {}
    
    # Color distance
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
    
    # Slot match (category == component)
    features['slot_match'] = 1.0 if item.get('category', '').lower() == component.lower() else 0.0
    
    return features


def generate_pairs(variants: List[Tuple[str, Dict]], items: List[Dict], target_count: int = 300) -> List[Dict]:
    """Generate candidate pairs with strategic sampling"""
    pairs = []
    
    # For each variant
    for variant_slug, variant_data in variants:
        requirements = variant_data.get('costume_requirements', {})
        
        # For each component in this variant
        for component, comp_reqs in requirements.items():
            # Match all items to this component
            component_pairs = []
            
            for item in items:
                features = calculate_pair_features(item, component, comp_reqs)
                
                # Estimate rule-based score (same weights as attire_matcher)
                estimated_score = (
                    features['color_similarity'] * 0.7 +
                    features['keyword_overlap'] * 0.2 +
                    features['category_match'] * 0.1
                )
                
                component_pairs.append({
                    'variant_slug': variant_slug,
                    'variant_name': f"{variant_data.get('character', '')} - {variant_data.get('variant', '')}",
                    'component': component,
                    'item_id': item['id'],
                    'item_name': item['name'],
                    'color_similarity': round(features['color_similarity'], 3),
                    'keyword_overlap': round(features['keyword_overlap'], 3),
                    'category_match': round(features['category_match'], 3),
                    'slot_match': round(features['slot_match'], 3),
                    'estimated_score': round(estimated_score, 3),
                    'label': '',  # Empty for human labeling
                    'labeler_id': ''
                })
            
            # Strategic sampling: top matches, bottom matches, and borderline
            component_pairs.sort(key=lambda p: p['estimated_score'], reverse=True)
            
            # Sample from different score ranges
            if len(component_pairs) >= 6:
                sampled = []
                sampled.extend(component_pairs[:2])  # Top 2 (good matches)
                sampled.extend(component_pairs[-2:])  # Bottom 2 (bad matches)
                # 2 borderline (middle range)
                mid_start = len(component_pairs) // 3
                mid_end = 2 * len(component_pairs) // 3
                sampled.extend(component_pairs[mid_start:mid_start+2] if mid_start < mid_end else [])
                
                pairs.extend(sampled)
            else:
                pairs.extend(component_pairs)
    
    # Shuffle and limit to target count
    random.shuffle(pairs)
    return pairs[:target_count]


def main():
    base_path = Path(__file__).parent.parent
    datasets_path = base_path / "chracters_datasets"
    output_path = base_path / "datasets" / "labels" / "pairs_to_label.csv"
    
    print("=" * 60)
    print("ForgeMind AI - Pair Generation for Matcher Training")
    print("=" * 60)
    
    # Load variants
    print(f"Loading character variants from {datasets_path}...")
    variants = load_all_character_variants(datasets_path)
    print(f"Found {len(variants)} character variants")
    
    if not variants:
        print("ERROR: No character variants found!")
        return 1
    
    # Generate mock items
    print("Generating mock owned items...")
    items = generate_mock_items()
    print(f"Generated {len(items)} mock items")
    
    # Generate pairs
    print(f"Generating ~300 candidate pairs...")
    pairs = generate_pairs(variants, items, target_count=300)
    print(f"Generated {len(pairs)} pairs")
    
    # Write to CSV
    print(f"Writing pairs to {output_path}...")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    fieldnames = [
        'variant_slug', 'variant_name', 'component', 'item_id', 'item_name',
        'color_similarity', 'keyword_overlap', 'category_match', 'slot_match',
        'estimated_score', 'label', 'labeler_id'
    ]
    
    with open(output_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(pairs)
    
    print("=" * 60)
    print(f"✓ Created {output_path}")
    print(f"  Total pairs: {len(pairs)}")
    print(f"  Columns: {', '.join(fieldnames)}")
    print()
    print("NEXT STEPS:")
    print("1. Open pairs_to_label.csv")
    print("2. Fill 'label' column with: exact, close, loose, or none")
    print("3. Fill 'labeler_id' with your name/id")
    print("4. Run train_matcher.py (will use bootstrap mode if <100 labels)")
    print("=" * 60)
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
