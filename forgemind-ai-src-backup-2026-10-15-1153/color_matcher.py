"""
Color Matching Module
Compares colors between character requirements and owned attire items
"""

import numpy as np
from typing import Dict, Tuple, Optional


def hex_to_rgb(hex_color: str) -> Tuple[int, int, int]:
    """
    Convert hex color to RGB tuple
    
    Args:
        hex_color: Hex color string (e.g., "#FFFFFF" or "FFFFFF")
    
    Returns:
        Tuple of (R, G, B) values (0-255)
    """
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def rgb_to_hsv(r: int, g: int, b: int) -> Tuple[float, float, float]:
    """
    Convert RGB to HSV color space
    
    HSV is better for comparing perceived color similarity
    
    Args:
        r, g, b: RGB values (0-255)
    
    Returns:
        Tuple of (H, S, V) where H is 0-360, S and V are 0-1
    """
    r, g, b = r / 255.0, g / 255.0, b / 255.0
    max_c = max(r, g, b)
    min_c = min(r, g, b)
    diff = max_c - min_c
    
    # Hue calculation
    if max_c == min_c:
        h = 0
    elif max_c == r:
        h = (60 * ((g - b) / diff) + 360) % 360
    elif max_c == g:
        h = (60 * ((b - r) / diff) + 120) % 360
    elif max_c == b:
        h = (60 * ((r - g) / diff) + 240) % 360
    
    # Saturation
    s = 0 if max_c == 0 else (diff / max_c)
    
    # Value
    v = max_c
    
    return (h, s, v)


def color_distance(color1: str, color2: str) -> float:
    """
    Calculate perceptual distance between two colors
    
    Uses weighted Euclidean distance in HSV space
    
    Args:
        color1, color2: Hex color strings
    
    Returns:
        Distance score (0-1, where 0 is identical)
    """
    try:
        # Convert to RGB
        rgb1 = hex_to_rgb(color1)
        rgb2 = hex_to_rgb(color2)
        
        # Convert to HSV
        h1, s1, v1 = rgb_to_hsv(*rgb1)
        h2, s2, v2 = rgb_to_hsv(*rgb2)
        
        # Hue distance (circular, 0-180)
        h_dist = min(abs(h1 - h2), 360 - abs(h1 - h2)) / 180.0
        
        # Saturation and value distance
        s_dist = abs(s1 - s2)
        v_dist = abs(v1 - v2)
        
        # Weighted distance (hue is most important)
        distance = np.sqrt(
            (h_dist ** 2) * 0.6 +  # Hue: 60% weight
            (s_dist ** 2) * 0.2 +  # Saturation: 20% weight
            (v_dist ** 2) * 0.2    # Value (brightness): 20% weight
        )
        
        return min(distance, 1.0)  # Clamp to 0-1
        
    except (ValueError, IndexError):
        # Invalid color format
        return 1.0  # Maximum distance


def color_similarity(color1: str, color2: str) -> float:
    """
    Calculate color similarity score
    
    Args:
        color1, color2: Hex color strings
    
    Returns:
        Similarity score (0-1, where 1 is identical)
    """
    return 1.0 - color_distance(color1, color2)


def get_color_category(hex_color: str) -> str:
    """
    Categorize a color into basic color names
    
    Useful for keyword matching
    
    Args:
        hex_color: Hex color string
    
    Returns:
        Color category name (e.g., "red", "blue", "white", etc.)
    """
    try:
        r, g, b = hex_to_rgb(hex_color)
        h, s, v = rgb_to_hsv(r, g, b)
        
        # Check for grayscale colors first
        if s < 0.1:  # Low saturation = grayscale
            if v > 0.9:
                return "white"
            elif v < 0.1:
                return "black"
            elif v > 0.6:
                return "light-gray"
            elif v > 0.4:
                return "gray"
            else:
                return "dark-gray"
        
        # Categorize by hue
        if h < 15 or h >= 345:
            return "red"
        elif h < 45:
            return "orange"
        elif h < 75:
            return "yellow"
        elif h < 150:
            return "green"
        elif h < 210:
            return "cyan"
        elif h < 270:
            return "blue"
        elif h < 330:
            return "purple"
        else:
            return "pink"
            
    except (ValueError, IndexError):
        return "unknown"


def match_color_by_name(color_name: str, item_color: str) -> float:
    """
    Match colors by name comparison
    
    Fallback when hex colors aren't available
    
    Args:
        color_name: Target color name (e.g., "white")
        item_color: Item's color (hex or name)
    
    Returns:
        Similarity score (0-1)
    """
    color_name = color_name.lower().strip()
    
    # If item_color is hex, convert to category
    if item_color.startswith('#'):
        item_category = get_color_category(item_color)
    else:
        item_category = item_color.lower().strip()
    
    # Exact match
    if color_name == item_category:
        return 1.0
    
    # Similar colors mapping
    similar_colors = {
        "white": ["light-gray", "cream", "ivory", "silver"],
        "black": ["dark-gray", "charcoal"],
        "red": ["crimson", "scarlet", "burgundy", "maroon"],
        "blue": ["navy", "azure", "cyan", "teal"],
        "green": ["lime", "olive", "forest"],
        "yellow": ["gold", "lemon", "amber"],
        "orange": ["coral", "peach"],
        "purple": ["violet", "lavender", "indigo"],
        "pink": ["rose", "magenta", "fuchsia"],
        "gray": ["light-gray", "dark-gray", "silver"]
    }
    
    # Check if item is in similar colors list
    for base_color, variations in similar_colors.items():
        if color_name == base_color and item_category in variations:
            return 0.8
        if color_name in variations and item_category == base_color:
            return 0.8
    
    return 0.0  # No match


if __name__ == "__main__":
    # Test color matching
    print("Color Matching Tests")
    print("=" * 50)
    
    # Test 1: Identical colors
    print(f"White to White: {color_similarity('#FFFFFF', '#FFFFFF'):.2f}")
    
    # Test 2: Similar colors
    print(f"White to Light Gray: {color_similarity('#FFFFFF', '#EEEEEE'):.2f}")
    
    # Test 3: Different colors
    print(f"White to Black: {color_similarity('#FFFFFF', '#000000'):.2f}")
    
    # Test 4: Color categories
    print(f"Color category of #FF0000: {get_color_category('#FF0000')}")
    print(f"Color category of #FFFFFF: {get_color_category('#FFFFFF')}")
    print(f"Color category of #000000: {get_color_category('#000000')}")
    
    # Test 5: Name matching
    print(f"White name match to #FFFFFF: {match_color_by_name('white', '#FFFFFF'):.2f}")
