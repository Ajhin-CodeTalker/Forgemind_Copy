"""SegFormer clothing parsing configuration and class mapping."""

# ATR dataset classes (mattmdjaga/segformer_b2_clothes)
# Verified from model config.json - classes 0-17 only
ATR_CLASSES = {
    0: 'Background',
    1: 'Hat',
    2: 'Hair',
    3: 'Sunglasses',
    4: 'Upper-clothes',
    5: 'Skirt',
    6: 'Pants',
    7: 'Dress',
    8: 'Belt',
    9: 'Left-shoe',
    10: 'Right-shoe',
    11: 'Face',
    12: 'Left-leg',
    13: 'Right-leg',
    14: 'Left-arm',
    15: 'Right-arm',
    16: 'Bag',
    17: 'Scarf'
    # Note: NO class 18 (Gloves) in this model
}

# ForgeMind component slots
FORGEMIND_COMPONENTS = ['wig', 'top', 'gloves', 'bottom', 'shoes', 'accessory']

# Class → Component mapping
# Each component maps to list of ATR class IDs
CLASS_TO_COMPONENT = {
    'wig': [2],           # Hair
    'top': [4],           # Upper-clothes (dress handled separately)
    'gloves': [],         # NOT SUPPORTED by this model (no gloves class 0-17)
    'bottom': [5, 6],     # Skirt, Pants (dress handled separately)
    'shoes': [9, 10],     # Left-shoe, Right-shoe
    'accessory': [1, 8, 16, 17]  # Hat, Belt, Bag, Scarf
}

# Special case: Dress (class 7) splits into top + bottom
# Handled with spatial split at waist (~ 0.55 of body height)
DRESS_CLASS = 7
DRESS_WAIST_RATIO = 0.55  # Split point for dress: pixels above → top, below → bottom

# Ignored classes (body parts, background)
IGNORED_CLASSES = [0, 11, 12, 13, 14, 15]  # Background, Face, Legs, Arms

# Post-processing parameters
POSTPROCESS_CONFIG = {
    'min_component_pixels': 100,      # Minimum pixels for a valid component region
    'small_island_threshold': 0.01,   # Remove islands < 1% of component total
    'morphology_kernel_size': 3,      # Kernel for morphological operations
    'prop_saturation_threshold': 0.8, # High saturation → likely effect/prop
    'body_bbox_expand': 0.2,          # Expand body box by 20% for accessory checks
    'min_connected_ratio': 0.1,       # Keep regions >= 10% of largest component
}

def get_component_classes(component):
    """Get ATR class IDs for a ForgeMind component."""
    return CLASS_TO_COMPONENT.get(component, [])

def get_class_name(class_id):
    """Get human-readable name for ATR class ID."""
    return ATR_CLASSES.get(class_id, f'Unknown-{class_id}')

def is_clothing_class(class_id):
    """Check if class ID represents actual clothing (not body/background)."""
    return class_id in [1, 2, 4, 5, 6, 7, 8, 9, 10, 16, 17]  # Model has 0-17, no gloves
