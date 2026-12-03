# SegFormer B2 Clothes Class → ForgeMind Component Mapping

## Model: mattmdjaga/segformer_b2_clothes
Dataset: ATR (18-class human parsing)

## Class Index Table

| Class ID | Class Name | ForgeMind Component | Rationale |
|----------|-----------|---------------------|-----------|
| 0 | Background | IGNORED | Non-person pixels |
| 1 | Hat | accessory | Head accessories (hats, headbands, tiaras) |
| 2 | Hair | wig | Hair/wig component |
| 3 | Sunglasses | accessory | Face accessories (if present in model) |
| 4 | Upper-clothes | top | Shirts, jackets, upper garments |
| 5 | Skirt | bottom | Lower garment - skirt specifically |
| 6 | Pants | bottom | Lower garment - pants/trousers |
| 7 | Dress | **SPECIAL CASE** | See below |
| 8 | Belt | accessory | Waist accessories |
| 9 | Left-shoe | shoes | Left footwear |
| 10 | Right-shoe | shoes | Right footwear |
| 11 | Face | IGNORED | Face/skin, not clothing |
| 12 | Left-leg | IGNORED | Body part, not clothing |
| 13 | Right-leg | IGNORED | Body part, not clothing |
| 14 | Left-arm | IGNORED | Body part, not clothing |
| 15 | Right-arm | IGNORED | Body part, not clothing |
| 16 | Bag | accessory | Carried accessories |
| 17 | Scarf | accessory | Neck/shoulder accessories |
| 18 | Gloves | gloves | Hand coverings |

## ForgeMind Component Definitions

1. **wig**: Hair/wigs (class 2)
2. **top**: Upper body garments (classes 4)
3. **gloves**: Hand coverings (class 18)
4. **bottom**: Lower body garments (classes 5, 6, and dress-bottom)
5. **shoes**: Footwear (classes 9, 10)
6. **accessory**: Non-body accessories (classes 1, 8, 16, 17)

## Special Case: Class 7 (Dress)

**Problem**: A "dress" spans both upper and lower body. SegFormer labels it as one class, but ForgeMind needs separate top/bottom components.

**Solution**: SPATIAL SPLIT
- Dress pixels above waist → **top** component
- Dress pixels below waist → **bottom** component
- Waist line estimated from vertical distribution of dress mask (around 0.5-0.6 of body height)

**Luck Voltia Robe Case**:
The character wears a long robe/cape that may be labeled as "dress" (class 7) or split between "upper-clothes" (class 4) and "skirt" (class 5). 

- If labeled as dress → split at waist
- If labeled as upper-clothes + skirt → keep as-is
- The robe is functionally ONE garment but may need separate top/bottom pieces for cosplay fabrication
- Visual inspection required per image

## Classes Explicitly IGNORED

- **0 (Background)**: Non-person pixels
- **11 (Face)**: Skin, not clothing
- **12-15 (Body parts)**: Arms and legs, not clothing
- Any pixels outside the main connected body region (see post-processing)

## Post-Processing Rules

1. **Remove small islands**: Discard regions < 1% of component's total pixels
2. **Keep main connected regions**: Use morphological operations to clean edges
3. **Prop/effect filtering**: Regions with high saturation (>0.8) and not touching body hull → flagged Low confidence
4. **Spatial constraints**: Accessories must be within body bounding box expanded by 20%

## Config Location

Implementation: `forgemind-ai/src/segmentation_config.py`
Mapping used by: `src/segmentation.py`, `src/reference_extraction.py`
