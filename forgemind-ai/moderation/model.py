"""STEP 5: Inference module for marketplace moderation."""
import joblib
import json
from pathlib import Path
from typing import Dict, List, Optional

class ModerationModel:
    """Lazy-loaded moderation model singleton."""
    _instance = None
    _loaded = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def load(self):
        if self._loaded:
            return
        
        model_path = Path(__file__).parent.parent / 'models' / 'marketplace_moderation'
        
        self.vectorizer = joblib.load(model_path / 'vectorizer.pkl')
        self.models = {}
        for cls in ['clean', 'vulgar', 'hate']:
            self.models[cls] = joblib.load(model_path / f'classifier_{cls}.pkl')
        
        with open(model_path / 'thresholds.json') as f:
            self.thresholds = json.load(f)
        
        with open(model_path / 'metadata.json') as f:
            self.metadata = json.load(f)
        
        with open(model_path / 'labels.json') as f:
            labels_data = json.load(f)
            self.learnable_classes = labels_data['learnable']
            self.rules_only_classes = labels_data['rules_only']
        
        self._loaded = True
    
    def _normalize(self, text: str) -> str:
        """Basic text normalization."""
        import unicodedata
        text = unicodedata.normalize('NFKD', text)
        text = ''.join(c for c in text if not unicodedata.combining(c))
        return text.lower()
    
    def _predict_field(self, text: str) -> Dict[str, float]:
        """Predict scores for one text field."""
        if not text or len(text) == 0:
            return {cls: 0.0 for cls in self.learnable_classes}
        
        # Truncate
        text = text[:2000]
        text_norm = self._normalize(text)
        
        # Vectorize
        X = self.vectorizer.transform([text_norm])
        
        # Predict
        scores = {}
        for cls in self.learnable_classes:
            proba = self.models[cls].predict_proba(X)[0, 1]
            scores[cls] = float(proba)
        
        return scores
    
    def predict(self, title: Optional[str] = None, 
                description: Optional[str] = None,
                category: Optional[str] = None) -> dict:
        """
        Predict moderation scores.
        
        Returns:
            {
                'scores': {'clean': 0.95, 'vulgar': 0.02, 'hate': 0.01},
                'flagged_classes': ['vulgar'],  # classes above threshold
                'flagged_fields': {'title': ['vulgar'], 'description': []},
                'allowed': bool,
                'model_version': '1.0.0',
                'rules_only_classes': ['adult', 'prohibited', 'unrelated']
            }
        """
        self.load()
        
        title = title or ''
        description = description or ''
        
        # Predict for each field
        title_scores = self._predict_field(title) if title else {}
        desc_scores = self._predict_field(description) if description else {}
        
        # Combined scores (max per class)
        combined_scores = {}
        for cls in self.learnable_classes:
            t_score = title_scores.get(cls, 0.0)
            d_score = desc_scores.get(cls, 0.0)
            combined_scores[cls] = max(t_score, d_score)
        
        # Check thresholds
        flagged_classes = []
        flagged_fields = {'title': [], 'description': []}
        
        for cls in ['vulgar', 'hate']:  # Skip 'clean' for flagging
            threshold = self.thresholds.get(cls, 0.5)
            if combined_scores[cls] >= threshold:
                flagged_classes.append(cls)
                # Determine which field
                if title and title_scores.get(cls, 0) >= threshold:
                    flagged_fields['title'].append(cls)
                if description and desc_scores.get(cls, 0) >= threshold:
                    flagged_fields['description'].append(cls)
        
        allowed = len(flagged_classes) == 0
        
        return {
            'scores': combined_scores,
            'flagged_classes': flagged_classes,
            'flagged_fields': flagged_fields,
            'allowed': allowed,
            'model_version': self.metadata.get('version', 'unknown'),
            'rules_only_classes': self.rules_only_classes
        }

# Singleton instance
_model = ModerationModel()

def predict(title: Optional[str] = None, description: Optional[str] = None, 
            category: Optional[str] = None) -> dict:
    """Public prediction function."""
    return _model.predict(title, description, category)
