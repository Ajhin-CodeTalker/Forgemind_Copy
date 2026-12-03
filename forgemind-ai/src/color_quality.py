"""Conservative semantic pixel selection. No learned or calibrated claims."""
import json
from pathlib import Path
import numpy as np
from scipy.ndimage import binary_erosion

CONFIG = json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))

def primary_person(person_masks):
    """Rank pose person masks by visible area with a mild centrality weight."""
    ranked=[]
    for index,source in enumerate(person_masks):
        mask=np.asarray(source).squeeze()>.5
        if mask.ndim!=2 or not mask.any():
            continue
        ys,xs=np.where(mask)
        offset=abs(xs.mean()/mask.shape[1]-.5)
        ranked.append((mask.sum()*(1-.25*offset),index,mask))
    return max(ranked,key=lambda row:row[0])[2] if ranked else None

def delta_e(first, second):
    """CIE76 on RGB values, shared with evaluation."""
    from reference_extraction import lab
    return np.linalg.norm(lab(first)-lab(second),axis=-1)

def select_pixels(image, semantic, raw, slot, primary=None):
    from reference_extraction import lab
    from segmentation_config import CLASS_TO_COMPONENT
    rgb=np.asarray(image)
    keep=np.isin(semantic,CLASS_TO_COMPONENT[slot])
    warnings=[]
    unsafe=False
    if primary is not None:
        keep &= primary
    # Raw skin identity must survive the parser's removal of ignored classes.
    keep &= ~np.isin(raw,[11,12,13,14,15])
    if slot=='wig':
        keep=binary_erosion(keep,iterations=CONFIG['hair_erosion_pixels'])
    if not keep.any():
        return keep, ['no hair mask' if slot=='wig' else 'No slot mask; presence is not established.'], True
    values=lab(rgb)
    selected=values[keep]
    # Trim only garment luminance extremes; no hue replacement/recoloring.
    if CONFIG['enable_luminance_trim'] and slot in ('top','bottom','shoes'):
        lo,hi=np.quantile(selected[:,0],[CONFIG['luminance_trim_fraction'],1-CONFIG['luminance_trim_fraction']])
        trimmed=keep & (values[:,:,0]>=lo) & (values[:,:,0]<=hi)
        if trimmed.any():
            keep=trimmed
    if slot=='wig':
        chroma=np.linalg.norm(values[:,:,1:],axis=-1)
        saturated=keep & (chroma>=CONFIG['hair_chroma_min'])
        if saturated.sum()/keep.sum()>=CONFIG['hair_chroma_area_min']:
            keep=saturated
    if slot in ('bottom','shoes'):
        # Spatially separate a light sock band from a darker garment/shoe;
        # never sample adjacent skin, clothing classes or background.
        light=keep & (values[:,:,0]>=CONFIG['sock_light_L'])
        dark=keep & ~light
        if min(light.sum(),dark.sum())/keep.sum()>=CONFIG['vertical_cluster_min_share']:
            extent=max(1,np.ptp(np.where(keep)[0]))
            ly=np.where(light)[0].mean()/extent
            dy=np.where(dark)[0].mean()/extent
            if ((slot=='shoes' and dy-ly>CONFIG['vertical_cluster_gap']) or
                    (slot=='bottom' and ly-dy>CONFIG['vertical_cluster_gap'])):
                keep=dark
                warnings.append('socks/leg wear may be mixed in')
                unsafe=True
    if slot=='top' and values[keep,0].mean()>=CONFIG['light_top_mean_L']:
        cutoff=np.percentile(values[keep,0],CONFIG['light_top_percentile'])
        keep &= values[:,:,0]>=cutoff
    skin=np.isin(raw,[11,14,15])
    if primary is not None:
        skin &= primary
    if skin.sum()>=25 and slot in ('top','bottom','shoes'):
        distance=float(np.linalg.norm(np.median(values[keep],axis=0)-np.median(values[skin],axis=0)))
        if distance<CONFIG['skin_delta_e']:
            warnings.append('color close to skin; verify')
            unsafe=True
            if slot=='top':
                # Broad warning avoids pretending body paint is solved.
                warnings.append('may be bare skin / body paint')
    border=np.concatenate([values[0],values[-1],values[:,0],values[:,-1]])
    cast=np.median(border[:,1:],axis=0)
    strength=np.linalg.norm(cast)
    if slot in ('top','bottom','shoes') and strength>=CONFIG['cast_background_chroma']:
        ab=values[keep,1:]
        norms=np.linalg.norm(ab,axis=1)
        similarity=(ab@cast)/(np.maximum(norms,1e-6)*strength)
        affected=(similarity>CONFIG['cast_cosine_min']) & (norms<CONFIG['cast_low_chroma_max'])
        if affected.mean()>.2:
            warnings.append('colored lighting may affect color')
            unsafe=True
            # Keep pixels: removing a hue here can erase a real blue costume.
    return keep,warnings,unsafe

def slot_colors(image,keep,slot):
    from reference_extraction import colors, lab
    result=colors(image,keep)
    dedup=[]
    for color in result:
        rgb=[int(color['hex'][i:i+2],16) for i in (1,3,5)]
        previous=next((c for c in dedup if delta_e(rgb,[int(c['hex'][i:i+2],16) for i in (1,3,5)])<CONFIG['dedup_delta_e']),None)
        if previous:
            previous['share']=round(previous['share']+color['share'],5)
        else:
            dedup.append(color)
    dedup.sort(key=lambda c:-c['share'])
    return dedup[:2] if slot=='wig' else dedup
