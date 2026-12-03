import type { VariantSpecification } from '../data/variantSpecifications';
import type { SharedProjectContext } from './sharedProjectContext';
const skill = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
/** Explainable matching against existing specifications. Scores are rule scores, not probabilities. */
export function rankCharacters(context: SharedProjectContext, catalog: VariantSpecification[], query = '', today = new Date().toISOString().slice(0, 10)) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  return catalog.filter(v => {
    if (seen.has(v.id)) return false; seen.add(v.id);
    return words.every(w => `${v.characterName} ${v.variantName} ${v.description} ${v.tags.join(' ')}`.toLowerCase().includes(w));
  }).map(v => {
    const used = new Set<string>();
    const resources = v.components.filter(c => c.required).map(c => {
      const candidates = context.inventory.filter(i => !used.has(i.attire_id) && (i.availability_status === 'free' || i.committed_to_project_id === context.project.project_id) && i.auto_categorized_type === c.type);
      const found = candidates.find(i => i.auto_categorized_color.toLowerCase() === c.color.toLowerCase());
      if (found) used.add(found.attire_id);
      return { component: c.description, slot: c.slot, attire_id: found?.attire_id ?? null,
        status: found ? 'needs_confirmation' as const : 'missing' as const,
        reason: found ? `Inventory category and color match (${c.color}); fit, condition and exact shape need confirmation.` : `No available ${c.color} ${c.type} match.` };
    });
    const matches = resources.filter(r => r.attire_id).length;
    const skillGap = Math.max(0, skill[v.difficulty] - skill[context.project.stated_skill_level]);
    const days = context.project.target_completion_date ? Math.floor((Date.parse(context.project.target_completion_date) - Date.parse(today)) / 86400000) : null;
    const timeGap = days === null ? 0 : Math.max(0, v.estimatedDays - days);
    // Existing specification costs have no source/verification date. Do not treat them as budget evidence.
    const score = Math.max(0, Math.min(100, Math.round(50 + (resources.length ? matches / resources.length * 40 : 0) - skillGap * 10 - Math.min(30, timeGap))));
    return { id: v.id, character: v.characterName, variant: v.variantName, score, difficulty: v.difficulty,
      estimated_days: v.estimatedDays, time_basis: 'Existing catalog estimate; not measured work availability',
      deadline_status: days === null ? 'unknown' : timeGap > 0 ? 'at_risk' : 'catalog_estimate_fits',
      budget_status: 'unknown', estimated_cost: null, resources,
      reasons: [`${matches}/${resources.length} required pieces have candidate inventory matches.`,
        skillGap ? `This specification is above your stated skill; consider help or a simpler variant.` : 'Difficulty is within your stated skill bucket.',
        days === null ? 'Add a deadline to compare the catalog time estimate.' : timeGap ? 'The catalog time estimate exceeds the remaining calendar days.' : 'The catalog calendar estimate fits; your actual availability is still unknown.',
        'Budget, tool and material compatibility need verified requirements and prices.'],
      alternatives: [...(skillGap ? ['Choose a less complex variant or review BUY/COMMISSION for difficult pieces.'] : []), ...(timeGap ? ['Prioritize owned pieces and confirm delivery dates before purchasing.'] : [])] };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
