"""Optional server-only vision descriptions. Pixel color remains the caller's job."""
import threading
import time

CATEGORIES = ('top', 'bottom', 'shoes', 'accessory', 'wig')
LENGTHS = ('short', 'medium', 'long', 'unknown')
STYLES = ('straight', 'bob', 'ponytail', 'short', 'spiky', 'messy', 'unknown')
BANGS = ('yes', 'no', 'unknown')
PROMPT = ('Describe the primary cosplay item in the image. Return JSON only: category, '
          'colorName, tipColorName (or null), hair (or null), confidence (0 to 1). '
          'Categories: top, bottom, shoes, accessory, wig. Hair has length (short, medium, '
          'long, unknown), style (straight, bob, ponytail, short, spiky, messy, unknown), '
          'and bangs (yes, no, unknown). Available hair shapes: long straight, medium bob, '
          'ponytail, short cap, spiky short. Use words for colors, never hex. '
          'Describe the actual hair, not a character identity. If uncertain say unknown.')


def validate(value):
    if not isinstance(value, dict) or set(value) - {'category', 'colorName', 'tipColorName', 'hair', 'confidence'}:
        return None
    category, color, confidence = value.get('category'), value.get('colorName'), value.get('confidence')
    if category not in CATEGORIES or not isinstance(color, str) or not color.strip() or len(color) > 40 or not all(c.isalpha() or c in ' -' for c in color):
        return None
    if isinstance(confidence, bool) or not isinstance(confidence, (int, float)) or not 0 <= confidence <= 1:
        return None
    tip = value.get('tipColorName')
    if tip is not None and (not isinstance(tip, str) or not tip.strip() or len(tip) > 40 or not all(c.isalpha() or c in ' -' for c in tip)):
        return None
    hair = value.get('hair')
    if category == 'wig':
        if not isinstance(hair, dict) or set(hair) != {'length', 'style', 'bangs'} or hair['length'] not in LENGTHS or hair['style'] not in STYLES or hair['bangs'] not in BANGS:
            return None
    elif hair is not None:
        return None
    return value


def describe_photo(image):
    """Retired: hosted item descriptions use the authenticated backend route."""
    return None


class RateLimiter:
    def __init__(self, limit=12, window=60):
        self.limit, self.window = limit, window
        self.calls = {}
        self.lock = threading.Lock()

    def allow(self, client):
        now = time.monotonic()
        with self.lock:
            self.calls = {k: [t for t in v if now - t < self.window] for k, v in self.calls.items()}
            self.calls = {k: v for k, v in self.calls.items() if v}
            calls = self.calls.setdefault(client, [])
            if len(calls) >= self.limit:
                return False
            calls.append(now)
            return True
