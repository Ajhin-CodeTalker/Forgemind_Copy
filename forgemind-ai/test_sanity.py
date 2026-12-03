#!/usr/bin/env python3
"""
Flask Matcher Sanity Tests
Run standalone Flask tests without starting server
"""

import sys
import json
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent / 'src'))

from attire_matcher import AttireMatcher

def main():
    matcher = AttireMatcher(datasets_path="chracters_datasets")
    
    test_cases = [
        {
            "name": "Clearly matching items",
            "items": [
                {
                    "id": "item001",
                    "name": "White Spiky Wig",
                    "category": "wig",
                    "subcategory": "wig",
                    "color": "#FFFFFF",
                    "tags": ["white", "spiky", "short", "anime"]
                },
                {
                    "id": "item002",
                    "name": "Black Dress Pants",
                    "category": "bottom",
                    "subcategory": "pants",
                    "color": "#000000",
                    "tags": ["black", "pants", "formal", "dress"]
                },
                {
                    "id": "item003",
                    "name": "Black High-Collar Jacket",
                    "category": "top",
                    "subcategory": "jacket",
                    "color": "#000000",
                    "tags": ["black", "jacket", "formal", "high-collar"]
                }
            ]
        },
        {
            "name": "Clearly wrong items",
            "items": [
                {
                    "id": "item004",
                    "name": "Red Dress",
                    "category": "top",
                    "subcategory": "dress",
                    "color": "#FF0000",
                    "tags": ["red", "dress", "formal"]
                },
                {
                    "id": "item005",
                    "name": "Green Hat",
                    "category": "wig",
                    "subcategory": "hat",
                    "color": "#00FF00",
                    "tags": ["green", "hat", "casual"]
                }
            ]
        },
        {
            "name": "Empty list",
            "items": []
        }
    ]
    
    print("=== Flask Matcher Sanity Tests ===\n")
    print("Character: gojo-satoru_season-2-uniform\n")
    
    for case in test_cases:
        print(f"--- Test: {case['name']} ---")
        result = matcher.match_outfit("gojo-satoru_season-2-uniform", case['items'])
        
        if 'error' in result:
            print(f"ERROR: {result['error']}")
            continue
        
        print(f"Character: {result.get('character_name', 'N/A')}")
        print(f"Variant: {result.get('variant_name', 'N/A')}")
        print(f"Overall: {result['match_quality']['quality_label']} ({result['match_quality']['overall_score']:.2f})")
        print(f"\nSuggested outfit ({len(result['suggested_outfit'])} items):")
        
        for slot, item in result['suggested_outfit'].items():
            print(f"  {slot}: {item['name']}")
            print(f"    Score: {item['score']:.3f} | Confidence: {item['confidence']}")
            print(f"    Breakdown: color={item['breakdown']['color']:.3f}, keywords={item['breakdown']['keywords']:.3f}, category={item['breakdown']['category']:.3f}")
        
        print(f"\nMissing items: {len(result['missing_items'])}")
        for missing in result['missing_items']:
            print(f"  {missing['category']}: {', '.join(missing['keywords'][:3])}")
        
        print()
    
    # Print confidence thresholds
    print("\n=== Confidence Thresholds (attire_matcher.py:196-205) ===")
    print("excellent: score >= 0.9")
    print("good:      score >= 0.75")
    print("fair:      score >= 0.6")
    print("poor:      score >= 0.4")
    print("no-match:  score < 0.4")
    
    print("\n=== Quality Label Thresholds (attire_matcher.py:331-339) ===")
    print("excellent:   overall_score >= 0.85")
    print("good:        overall_score >= 0.7")
    print("acceptable:  overall_score >= 0.5")
    print("incomplete:  overall_score < 0.5")

if __name__ == "__main__":
    main()
