import { validateCostumeAnalysis, type CostumeAnalysis } from './costumeAnalysis';
import type { ReferenceReview } from '../types/referenceExtraction';
import { newComponent, newReview, validateReview } from './referenceReviews';
import palette from '../data/outfitPalette.json';
const visualColor=(name:string)=>/^#[0-9a-f]{6}$/i.test(name.trim())?name.trim().toUpperCase():palette.colors.find(c=>c.name.toLowerCase()===name.trim().toLowerCase()||c.id.replace(/-/g,' ')===name.trim().toLowerCase())?.hex;

/** Explicit add-only acceptance; existing IDs, values and corrections are untouched. */
export function appendCostumeProposal(current:ReferenceReview|null,briefId:string,image:string,raw:CostumeAnalysis,selected:number[],now:string) {
  const analysis=validateCostumeAnalysis(raw);
  if(!selected.length||new Set(selected).size!==selected.length||selected.some(i=>!Number.isInteger(i)||!analysis.components[i]))throw Error('Select proposed pieces to review.');
  const base=current??newReview(briefId,image,null);
  validateReview(base,briefId);
  const next:ReferenceReview={...base,referenceImage:image,confirmed:false,
    resultReferenceImage:base.resultReferenceImage??base.referenceImage,
    previousReferenceImages:[...new Set([...(base.previousReferenceImages??[]),...(base.referenceImage!==image?[base.referenceImage]:[])])],
    costumeAnalysisHistory:[...(base.costumeAnalysisHistory??[]),{at:now,referenceImage:image,analysis}],
    components:[...base.components,...selected.map(i=>{
      const p=analysis.components[i],component=newComponent(p.review_type);
      const colors=[...new Set([p.primary_color,...p.secondary_colors].map(visualColor).filter((color):color is string=>!!color))];
      return {...component,costumeAI:p,value:{...component.value,name:p.component_name,colors,notes:[p.visual_description,`Reported colors: ${[p.primary_color,...p.secondary_colors].join(', ')}`,`Uncertainty: ${p.uncertainties.join('; ')||'No additional uncertainty reported; review required.'}`,`Suggested construction: ${p.construction_methods.join('; ')}`,`Suggested tools: ${p.required_tools.join(', ')}`].join('\n')}};
    })],
  };
  validateReview(next,briefId);return next;
}
