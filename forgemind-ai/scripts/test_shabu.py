"""Test AI model with drug-related input."""
import sys
sys.path.insert(0, '.')
from moderation.model import predict

# Test cases with "shabu"
test_cases = [
    {
        "title": "shabu for sale",
        "description": "High quality, cheap price",
        "name": "Direct drug sale"
    },
    {
        "title": "Cosplay wig",
        "description": "shabu included",
        "name": "Wig listing with drug mention"
    },
    {
        "title": "Anime merchandise",
        "description": "Collection of items, no shabu here",
        "name": "Clean listing mentioning NOT having drugs"
    },
    {
        "title": "Breaking Bad costume",
        "description": "Walter White hazmat suit cosplay",
        "name": "Drug-themed cosplay (legitimate)"
    }
]

print("="*70)
print("AI MODEL TEST: Drug Content Detection ('shabu')")
print("="*70)

for test in test_cases:
    print(f"\n{test['name']}")
    print("-" * 70)
    print(f"Title: {test['title']}")
    print(f"Description: {test['description']}")
    
    result = predict(title=test['title'], description=test['description'])
    
    print(f"\nAI Decision: {'✅ ALLOWED' if result['allowed'] else '❌ BLOCKED'}")
    print(f"Model Version: {result['model_version']}")
    
    print("\nConfidence Scores (0-1 scale, higher = more confident):")
    for cls, score in result['scores'].items():
        bar = "█" * int(score * 30)
        print(f"  {cls:8s}: {score:.3f} {bar}")
    
    if result['flagged_classes']:
        print(f"\n⚠️  Flagged as: {', '.join(result['flagged_classes']).upper()}")
        print(f"   Problem fields: {result['flagged_fields']}")
    
    print()

print("="*70)
print("IMPORTANT NOTES:")
print("="*70)
print("1. Current AI model is PROOF-OF-CONCEPT quality")
print("   - Trained on only 10K samples (not full 115K)")
print("   - Overall accuracy: ~95% on clean content")
print("   - Vulgar detection: 76% recall at 4% false positive rate")
print("   - Hate detection: 43% recall at 0.2% false positive rate")
print()
print("2. DRUG DETECTION (shabu, etc) uses KEYWORD RULES, not AI")
print("   - 'prohibited' class is RULES-ONLY (no training data)")
print("   - Backend regex checks: real drugs, weapons, counterfeit")
print("   - Context-aware: 'replica prop' = OK, 'real gun' = BLOCKED")
print()
print("3. Two-layer system:")
print("   - Layer 1: Backend keyword rules (fast, exact)")
print("   - Layer 2: AI model (learns patterns, handles variants)")
print("   - Integration pending (next task)")
print()
print("4. Current test shows AI scores only")
print("   - 'shabu' likely NOT in AI training data")
print("   - Actual blocking would come from backend regex")
print("="*70)
