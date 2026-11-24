"""
Attire Matching Algorithm
Matches user's owned items to character variant requirements
"""

import json
from typing import Dict, List, Optional, Tuple
from pathlib import Path
from color_matcher import color_similarity, match_color_by_name


class AttireMatcher:
    """
    Core AI matching engine for cosplay attire
    
    Phase 1: Rule-based matching using color, tags, and categories
    Phase 2: Visual similarity using image embeddings (future)
    """
    
    def __init__(self, datasets_path: str = "datasets"):
        self.datasets_path = Path(datasets_path)
        self.cosplay_matches_path = self.datasets_path / "cosplay_matches"
    
    def load_character_requirements(self, character_variant_id: str) -> Optional[Dict]:
        """
        Load character variant requirements from JSON
        
        Searches for {character_variant_id}.json in:
        1. cosplay_matches/{character_variant_id}.json (flat structure)
        2. cosplay_matches/*/{character_variant_id}.json (nested by character)
        
        Args:
            character_variant_id: e.g., "gojo-satoru_season-2-uniform"
        
        Returns:
            Dict with required_items, or None if not found
        """
        # Security: Reject path traversal attempts
        if '..' in character_variant_id or '/' in character_variant_id or '\\' in character_variant_id:
            return None
        
        # Try flat structure first
        flat_file = self.cosplay_matches_path / f"{character_variant_id}.json"
        
        if flat_file.exists():
            try:
                with open(flat_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except (json.JSONDecodeError, IOError):
                pass
        
        # Try nested structure (search subdirectories)
        if self.cosplay_matches_path.exists():
            for subdir in self.cosplay_matches_path.iterdir():
                if subdir.is_dir():
                    nested_file = subdir / f"{character_variant_id}.json"
                    
                    if nested_file.exists():
                        try:
                            with open(nested_file, 'r', encoding='utf-8') as f:
                                return json.load(f)
                        except (json.JSONDecodeError, IOError):
                            continue
        
        return None
    
    def calculate_item_score(
        self,
        required_attrs: Dict,
        item: Dict,
        required_keywords: List[str] = None,
        component_data: Dict = None
    ) -> Tuple[float, Dict[str, float]]:
        """
        Calculate how well an item matches requirements
        
        Scoring breakdown:
        - Color: 70% weight
        - Keywords: 20% weight
        - Category: 10% weight
        
        Args:
            required_attrs: Required attributes (color, style, type, etc.)
            item: User's owned item data
            required_keywords: Optional list of required keywords
            component_data: Full component data (for primary_colors, category fallbacks)
        
        Returns:
            Tuple of (total_score, score_breakdown)
        """
        scores = {
            'color': 0.0,
            'keywords': 0.0,
            'category': 0.0
        }
        
        # 1. Color similarity (70% weight)
        # Try attributes.color, fallback to primary_colors[0]
        req_color = required_attrs.get('color')
        if not req_color and component_data and 'primary_colors' in component_data:
            primary_colors = component_data['primary_colors']
            if primary_colors and len(primary_colors) > 0:
                req_color = primary_colors[0]
        
        if req_color and 'color' in item:
            item_color = item['color']
            
            # Try hex color matching first
            if req_color.startswith('#') and item_color.startswith('#'):
                scores['color'] = color_similarity(req_color, item_color)
            else:
                # Fallback to name matching
                scores['color'] = match_color_by_name(req_color, item_color)
        
        # 2. Keyword overlap (20% weight)
        if required_keywords and 'tags' in item:
            item_tags = [tag.lower() for tag in item['tags']]
            req_keywords = [kw.lower() for kw in required_keywords]
            
            # Count matching keywords
            matches = sum(1 for kw in req_keywords if any(kw in tag for tag in item_tags))
            scores['keywords'] = matches / len(req_keywords) if req_keywords else 0.0
        
        # 3. Category match (10% weight)
        # Try attributes.type, fallback to component.category
        req_type = required_attrs.get('type')
        if not req_type and component_data and 'category' in component_data:
            req_type = component_data['category']
        
        if req_type and 'subcategory' in item:
            req_type = req_type.lower()
            item_subcategory = item['subcategory'].lower()
            
            if req_type == item_subcategory:
                scores['category'] = 1.0
            elif req_type in item_subcategory or item_subcategory in req_type:
                scores['category'] = 0.7
        
        # Calculate weighted total
        total_score = (
            scores['color'] * 0.7 +
            scores['keywords'] * 0.2 +
            scores['category'] * 0.1
        )
        
        return total_score, scores
    
    def find_best_matches(
        self,
        category: str,
        requirements: Dict,
        owned_items: List[Dict],
        top_n: int = 3
    ) -> List[Dict]:
        """
        Find best matching items for a category
        
        Args:
            category: Item category (wig, top, bottom, etc.)
            requirements: Required attributes and keywords
            owned_items: List of user's owned items
            top_n: Number of top matches to return
        
        Returns:
            List of matched items with scores
        """
        # Filter items by category
        category_items = [
            item for item in owned_items
            if item.get('category', '').lower() == category.lower()
        ]
        
        if not category_items:
            return []
        
        # Score each item
        scored_items = []
        for item in category_items:
            score, breakdown = self.calculate_item_score(
                requirements.get('attributes', {}),
                item,
                requirements.get('keywords', []),
                requirements  # Pass full component data for fallback fields
            )
            
            scored_items.append({
                'item': item,
                'score': score,
                'breakdown': breakdown,
                'confidence': self._score_to_confidence(score)
            })
        
        # Sort by score (highest first)
        scored_items.sort(key=lambda x: x['score'], reverse=True)
        
        return scored_items[:top_n]
    
    def _score_to_confidence(self, score: float) -> str:
        """
        Convert numeric score to confidence label
        
        Args:
            score: Numeric score (0-1)
        
        Returns:
            Confidence label
        """
        if score >= 0.9:
            return "excellent"
        elif score >= 0.75:
            return "good"
        elif score >= 0.6:
            return "fair"
        elif score >= 0.4:
            return "poor"
        else:
            return "no-match"
    
    def match_outfit(
        self,
        character_variant_id: str,
        owned_items: List[Dict],
        user_body_settings: Optional[Dict] = None
    ) -> Dict:
        """
        Main matching function - returns complete outfit suggestion
        
        Args:
            character_variant_id: Character variant to match
            owned_items: User's owned attire items
            user_body_settings: Optional body measurements
        
        Returns:
            Dict with suggested_outfit, alternatives, missing_items
        """
        # Load character requirements
        char_data = self.load_character_requirements(character_variant_id)
        
        if not char_data:
            return {
                'error': 'Character variant not found',
                'character_variant_id': character_variant_id
            }
        
        required_items = char_data.get('required_items', char_data.get('costume_requirements', {}))
        suggested_outfit = {}
        alternatives = {}
        missing_items = []
        
        # Match each category
        for category, requirements in required_items.items():
            is_required = requirements.get('required', False)
            
            # Find best matches for this category
            matches = self.find_best_matches(
                category,
                requirements,
                owned_items,
                top_n=3
            )
            
            if matches:
                # Best match becomes the suggestion
                best_match = matches[0]
                suggested_outfit[category] = {
                    'item_id': best_match['item'].get('id'),
                    'name': best_match['item'].get('name', 'Unknown'),
                    'score': best_match['score'],
                    'confidence': best_match['confidence'],
                    'breakdown': best_match['breakdown']
                }
                
                # Other matches become alternatives
                if len(matches) > 1:
                    alternatives[category] = [
                        {
                            'item_id': m['item'].get('id'),
                            'name': m['item'].get('name', 'Unknown'),
                            'score': m['score'],
                            'confidence': m['confidence']
                        }
                        for m in matches[1:]
                    ]
            elif is_required:
                # Required item not found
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
            'match_quality': self._calculate_overall_quality(suggested_outfit, required_items)
        }
    
    def _calculate_overall_quality(
        self,
        suggested_outfit: Dict,
        required_items: Dict
    ) -> Dict:
        """
        Calculate overall outfit match quality
        
        Args:
            suggested_outfit: Matched items
            required_items: Required items
        
        Returns:
            Dict with overall_score and quality_label
        """
        if not required_items:
            return {'overall_score': 0.0, 'quality_label': 'no-data'}
        
        # Calculate average score of matched items
        matched_scores = [
            item.get('score', 0.0)
            for item in suggested_outfit.values()
        ]
        
        if not matched_scores:
            return {'overall_score': 0.0, 'quality_label': 'no-matches'}
        
        avg_score = sum(matched_scores) / len(matched_scores)
        
        # Calculate completeness (% of required items matched)
        required_count = sum(
            1 for req in required_items.values()
            if req.get('required', False)
        )
        matched_count = len(suggested_outfit)
        completeness = matched_count / required_count if required_count > 0 else 1.0
        
        # Combined score (70% match quality, 30% completeness)
        overall_score = (avg_score * 0.7) + (completeness * 0.3)
        
        # Quality label
        if overall_score >= 0.85:
            quality_label = "excellent"
        elif overall_score >= 0.7:
            quality_label = "good"
        elif overall_score >= 0.5:
            quality_label = "acceptable"
        else:
            quality_label = "incomplete"
        
        return {
            'overall_score': overall_score,
            'quality_label': quality_label,
            'completeness': completeness,
            'average_match_score': avg_score
        }


if __name__ == "__main__":
    # Test the matcher with mock data  
    matcher = AttireMatcher()
    
    print(f"DEBUG: Current directory: {Path.cwd()}")
    print(f"DEBUG: Datasets path: {matcher.datasets_path}")
    print(f"DEBUG: Cosplay matches path: {matcher.cosplay_matches_path}")
    
    # Mock owned items
    mock_items = [
        {
            'id': 'item001',
            'name': 'White Spiky Wig',
            'category': 'wig',
            'subcategory': 'wig',
            'color': '#FFFFFF',
            'tags': ['white', 'spiky', 'short', 'anime']
        },
        {
            'id': 'item002',
            'name': 'Black High-Collar Jacket',
            'category': 'top',
            'subcategory': 'jacket',
            'color': '#000000',
            'tags': ['black', 'jacket', 'high-collar', 'formal']
        },
        {
            'id': 'item003',
            'name': 'Black Dress Pants',
            'category': 'bottom',
            'subcategory': 'pants',
            'color': '#000000',
            'tags': ['black', 'pants', 'formal']
        }
    ]
    
    # Try matching (will fail without JSON file, but shows the structure)
    result = matcher.match_outfit('gojo-satoru_season-2-uniform', mock_items)
    
    print("Matching Result:")
    print(json.dumps(result, indent=2))
