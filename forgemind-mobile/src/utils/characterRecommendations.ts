import type { VariantSpecification } from '../data/variantSpecifications';
import type { SharedProjectContext } from './sharedProjectContext';
import { manilaToday, dateDay } from './componentPlanning';
import palette from '../data/outfitPalette.json';
const skill = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
/** Explainable matching against existing specifications. Scores are rule scores, not probabilities. */
export function rankCharacters(context: SharedProjectContext, catalog: VariantSpecification[], query = '', today = manilaToday()) {
  dateDay(today);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  return catalog.filter(v => {
    if (seen.has(v.id)) return false; seen.add(v.id);
    return words.every(w => `${v.characterName} ${v.variantName} ${v.description} ${v.tags.join(' ')}`.toLowerCase().includes(w));
  }).map(v => {
    const used = new Set<string>();
    const usedPieces = new Set<string>();
    const resources = v.components.filter(c => c.required).map(c => {
      const candidates = context.inventory.filter(i => !i.reserved_trade_id && !used.has(i.attire_id) && (i.availability_status === 'free' || i.committed_to_project_id === context.project.project_id) && i.auto_categorized_type === c.type);
      const found = candidates.find(i => (i.auto_categorized_color ?? '').toLowerCase() === c.color.toLowerCase());
      if (found) used.add(found.attire_id);
      const targetColor=palette.colors.find(color=>color.name.toLowerCase()===c.color.toLowerCase())?.hex.toLowerCase();
      const pieces=(context.confirmed_components??[]).filter(piece=>!usedPieces.has(piece.id)&&(piece.value.type==='shoes'?'footwear':piece.value.type)===c.type);
      const exact=targetColor?pieces.find(piece=>piece.value.colors.some(color=>color.toLowerCase()===targetColor)):undefined;
      const piece=exact??pieces[0];if(piece)usedPieces.add(piece.id);
      const alternative=found?undefined:candidates[0];
      return { component: c.description, slot: c.slot, attire_id: found?.attire_id ?? null,
        confirmed_component_id:piece?.id??null,confirmed_color_match:!!exact,
        component_note:piece?`Confirmed component: ${piece.value.name}; ${exact?'target color matches':'broad category only; color/style compatibility requires review'}. Approach: ${piece.value.plan.toUpperCase()}. This is user-reviewed project information, not an inventory assignment.`:null,
        possible_substitute:alternative?.attire_id??null,
        status: found ? 'needs_confirmation' as const : 'missing' as const,
        reason: found ? `Inventory category and color match (${c.color}); fit, condition and exact shape need confirmation.` : alternative?`Possible substitute: same category with a different or unknown color. Recoloring/customization requires material compatibility, fit and condition review; no exact match is claimed.`:`No available ${c.color} ${c.type} match. ${piece?.value.plan==='own'?'A project piece is declared OWN; verify its compatibility before assigning inventory.':'Review purchase, construction or customization options.'}` };
    });
    const matches = resources.filter(r => r.attire_id).length;
    const skillGap = Math.max(0, skill[v.difficulty] - skill[context.project.stated_skill_level]);
    const days = context.project.target_completion_date ? Math.floor((Date.parse(context.project.target_completion_date) - Date.parse(today)) / 86400000) : null;
    const timeGap = days === null ? 0 : Math.max(0, v.estimatedDays - days);
    // Existing specification costs have no source/verification date. Do not treat them as budget evidence.
    const normalize = (s: string) => s.trim().toLowerCase();
    const preferences = context.preferences.map(normalize).filter(Boolean);
    const tags = [...v.tags, ...(v.comfortTags ?? []), ...(v.mobilityTags ?? [])].map(normalize);
    const preferenceMatches = preferences.filter(p => tags.includes(p));
    const toolEvidence=v.toolEvidence;
    const toolWorkflow=context.preferences.some(p=>normalize(p)==='make eva foam');
    const sourcedTools=!!toolEvidence&&/^https:\/\//.test(toolEvidence.source_url)&&toolEvidence.verified_on<=today&&toolEvidence.workflow==='make_eva_foam'&&toolWorkflow;
    const requiredTools = sourcedTools ? toolEvidence!.tools : v.requiredTools ?? [];
    const missingTools = requiredTools.filter(t => !context.tools.some(owned => normalize(owned) === normalize(t)));
    const price = v.verifiedCost;
    const priceApplicable=price?.coverage!=='listed_costume_only'||context.preferences.some(p=>normalize(p)==='buy costume');
    const validPrice = !!price && priceApplicable && price.currency === 'PHP' && !!price.source.trim() &&
      Number.isSafeInteger(price.min_centavos) && price.min_centavos >= 0 &&
      Number.isSafeInteger(price.max_centavos) && price.max_centavos >= price.min_centavos &&
      /^\d{4}-\d{2}-\d{2}$/.test(price.verified_on) && Number.isFinite(Date.parse(price.verified_on)) &&
      new Date(price.verified_on).toISOString().slice(0,10) === price.verified_on && price.verified_on <= today;
    const budget = context.budget.plan?.state.budget_total ?? (context.project.stated_budget == null ? null : Math.round(context.project.stated_budget * 100));
    const budgetStatus = !validPrice || budget === null ? 'unknown' : price.min_centavos > budget ? 'exceeds' : price.coverage==='listed_costume_only'?'total_unknown':price.max_centavos <= budget ? 'within' : 'stretch';
    const factors = { base:50, inventory:resources.length ? matches / resources.length * 40 : 0,
      confirmed_components:resources.length?resources.reduce((sum,r)=>sum+(r.confirmed_color_match?10:r.confirmed_component_id?2:0),0)/resources.length:0,
      skill:-skillGap * 10, deadline:-Math.min(30,timeGap),
      preferences:preferences.length ? preferenceMatches.length/preferences.length*10 : 0,
      tools:-Math.min(20,missingTools.length*5), budget:budgetStatus === 'exceeds' ? -20 : budgetStatus === 'stretch' ? -10 : 0 };
    const score = Math.max(0, Math.min(100, Math.round(Object.values(factors).reduce((sum,n)=>sum+n,0))));
    return { id: v.id, character: v.characterName, variant: v.variantName, score, difficulty: v.difficulty,
      estimated_days: v.estimatedDays, time_basis: 'Existing catalog estimate; not measured work availability',
      deadline_status: days === null ? 'unknown' : timeGap > 0 ? 'at_risk' : 'catalog_estimate_fits',
      budget_status: budgetStatus, estimated_cost: validPrice ? price : null, resources, scoring_factors: factors,
      evidence:{price:v.verifiedCost??null,tools:toolEvidence??null,price_applies:validPrice,tools_apply:sourcedTools},
      tools_status: sourcedTools||v.requiredTools ? missingTools.length ? 'missing_tools' : 'requirements_met' : 'unknown',
      reasons: [`${matches}/${resources.length} required pieces have candidate inventory matches.`,
        `${resources.filter(r=>r.confirmed_component_id).length}/${resources.length} required categories have confirmed project pieces; ${resources.filter(r=>r.confirmed_color_match).length} match the target color. Component compatibility contributes ${factors.confirmed_components.toFixed(1)} rule points; fit and style still require review.`,
        skillGap ? `This specification is above your stated skill; consider help or a simpler variant.` : 'Difficulty is within your stated skill bucket.',
        days === null ? 'Add a deadline to compare the catalog time estimate.' : timeGap ? 'The catalog time estimate exceeds the remaining calendar days.' : 'The catalog calendar estimate fits; your actual availability is still unknown.',
        preferences.length ? `${preferenceMatches.length}/${preferences.length} stated preferences match curated tags (including comfort/mobility tags when supplied).` : 'No preferences supplied.',
        sourcedTools||v.requiredTools ? `Missing tools for the documented method: ${missingTools.join(', ') || 'none'}. Availability is user-provided, not independently verified.` : 'Required tools are unknown for the current workflow.',
        validPrice ? `BUY option comparison uses ${price.source}, accessed ${price.verified_on}: ${budgetStatus}. ${price.limitation??''}` : 'Budget suitability is unknown: no applicable verified price evidence. Legacy catalog costs are excluded.'],
      alternatives: [...(skillGap ? ['Choose a less complex variant or review BUY/COMMISSION for difficult pieces.'] : []), ...(timeGap ? ['Prioritize owned pieces and confirm delivery dates before purchasing.'] : [])] };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
