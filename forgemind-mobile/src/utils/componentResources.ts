import type { ReviewedComponent } from '../types/referenceExtraction';
import type { OwnedAttire } from '../types/owned-attire';
import { resourceRequirementSignature } from './resourceEvidence';
const words=(text:string)=>new Set(text.toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter(x=>x.length>2));
const identity=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ');
/** Typed observations and explicit decisions establish suitability; words only discover candidates. */
export function matchComponentResources(pieces:ReviewedComponent[],inventory:OwnedAttire[],projectId:string,availableTools:string[]) {
  const available=inventory.filter(i=>!i.reserved_trade_id&&(i.availability_status==='free'||i.committed_to_project_id===projectId));
  return pieces.map(piece=>{
    const material=piece.value.material.trim(),required=words(material||piece.value.name),requirements=piece.value.resourceRequirements;
    const category=piece.value.type==='shoes'?'footwear':piece.value.type;
    const candidates=available.flatMap(item=>{
      const supplied=words([item.original_input_text,item.auto_categorized_type,item.auto_categorized_color,item.auto_categorized_style].filter(Boolean).join(' '));
      const matches=[...required].filter(x=>supplied.has(x));
      const history=(piece.resourceReviews??[]).filter(d=>d.item_id===item.attire_id),decision=history.at(-1);
      const current=!!decision&&decision.inventory_version===item.version&&decision.requirement_signature===resourceRequirementSignature(piece.value);
      const categoryMatch=item.auto_categorized_type===category;
        // A shared color/name word cannot turn one garment category into another.
        // Explicit review history and raw fabric/material candidates remain eligible.
        if(!categoryMatch&&!history.length&&!['fabric','material'].includes(item.auto_categorized_type))return [];
      if(!matches.length&&!history.length&&!categoryMatch)return [];
      const evidence=current?decision:undefined;
      const materialMatches=!!evidence?.material&&identity(evidence.material)===identity(material);
      const thicknessMatches=requirements?.thickness_mm==null?null:evidence?.thickness_mm==null?null:requirements.thickness_mm===evidence.thickness_mm;
      const quantitySufficient=requirements?.quantity==null||!requirements.unit||evidence?.quantity==null||evidence.unit!==requirements.unit?null:evidence.quantity>=requirements.quantity;
      const suitable=evidence?.decision==='suitable'&&materialMatches&&thicknessMatches!==false&&quantitySufficient!==false;
      return [{item_id:item.attire_id,matched_words:matches,coverage:matches.length/Math.max(1,required.size),
        status:evidence?.decision==='unsuitable'?'unsuitable' as const:evidence?.decision==='alternative'?'possible_alternative' as const:suitable?'user_confirmed_suitable' as const:'needs_user_confirmation' as const,
        quantity_sufficient:quantitySufficient,thickness_matches:thicknessMatches,material_matches:materialMatches,
        evidence_status:current?'current_user_observation' as const:decision?'stale_observation' as const:'unknown' as const,
        customization_options:categoryMatch?[
          {kind:'possible_substitute' as const,reason:'Same broad category; confirm shape, fit and condition before use.'},
          {kind:'possible_recolor' as const,reason:'If colors differ, confirm material and dye/paint compatibility before recoloring.'},
          {kind:'possible_customization' as const,reason:'Review whether attachments, trim or alterations can achieve the target.'},
        ]:[],
        reason:evidence?.reason??'Name/category match only; material identity, dimensions, quantity and fit require confirmation.'}];
    }).sort((a,b)=>b.coverage-a.coverage||a.item_id.localeCompare(b.item_id));
    const usable=candidates.filter(c=>c.status==='user_confirmed_suitable');
    const complete=usable.some(c=>c.quantity_sufficient===true&&(requirements?.thickness_mm==null||c.thickness_matches===true));
    const proposedTools=piece.costumeAI?.required_tools??[];
    return {component_id:piece.id,selected_material:material||null,method:'evidence_and_candidates' as const,
      ownership:piece.value.plan==='own'?'user_declared_owned' as const:complete?'available_and_suitable' as const:candidates.some(c=>c.status!=='unsuitable')?'partially_matched_candidates' as const:'missing_or_unknown' as const,
      candidates,quantity_sufficient:complete?true:null,fit_confirmed:complete,
      tools:proposedTools.map(name=>({name,source:'suggested_requirement' as const,available:availableTools.some(t=>t.trim().toLowerCase()===name.trim().toLowerCase())})),
      note:'Suitability is user-reviewed evidence. Missing measurements/quantities stay unknown; changed requirements or inventory invalidate old observations.'};
  });
}
