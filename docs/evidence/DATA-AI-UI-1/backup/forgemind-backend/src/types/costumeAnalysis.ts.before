/** Versioned, provider-neutral proposal. IDs and financial facts never come from a model. */
export interface CostumeMaterial {
  material_name: string; purpose: string; reason: string; properties: string[];
  alternatives: string[]; suitability: 'high' | 'medium' | 'low'; source_status: 'suggested';
}
export interface CostumePiece {
  component_name: string; category: string;
  review_type: 'wig' | 'top' | 'bottom' | 'gloves' | 'shoes' | 'accessory';
  visual_description: string; observed_details: string[]; inferred_details: string[];
  primary_color: string; secondary_colors: string[]; texture: string; silhouette: string;
  layering: string; construction_features: string[]; visible_closures: string[];
  confidence: 'high' | 'medium' | 'low'; uncertainties: string[];
  materials: CostumeMaterial[]; construction_methods: string[]; required_tools: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'unknown'; difficulty_reason: string;
  estimated_cost: null;
}
export interface CostumeAnalysis {
  schema_version: 1; analysis_status: 'completed' | 'uncertain' | 'no_costume';
  overall_description: string; style: string; color_palette: string[]; layering: string;
  distinctive_features: string[]; components: CostumePiece[];
  missing_or_uncertain_details: string[]; user_questions: string[];
}
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function keys(v: unknown, expected: string): asserts v is Record<string, unknown> {
  if (!record(v) || Object.keys(v).sort().join(',') !== expected.split(' ').sort().join(',')) throw Error('Unreadable costume analysis fields.');
}
function text(v: unknown) { if (typeof v !== 'string' || !v.trim() || v.length > 1600 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v) || /https?:\/\/|javascript:|<\/?[a-z][^>]*>|(?:[$₱€£]|\b(?:PHP|USD|EUR)\s*)\s*\d|\b\d+(?:\.\d+)?\s*(?:pesos|dollars|hours?|days?|weeks?)\b/i.test(v)) throw Error('Unreadable or unverified costume description.'); }
function list(v: unknown, max = 20) { if (!Array.isArray(v) || v.length > max) throw Error('Too many costume details.'); v.forEach(text); }
function choice(v: unknown, allowed: string[]) { if (!allowed.includes(v as string)) throw Error('Unreadable costume confidence or category.'); }
export function validateCostumeAnalysis(value: unknown): CostumeAnalysis {
  if (JSON.stringify(value)?.length > 100000) throw Error('Costume analysis is too large.');
  keys(value, 'schema_version analysis_status overall_description style color_palette layering distinctive_features components missing_or_uncertain_details user_questions');
  if (value.schema_version !== 1) throw Error('Unsupported costume analysis.');
  choice(value.analysis_status, ['completed', 'uncertain', 'no_costume']);
  for (const k of ['overall_description', 'style', 'layering']) text(value[k]);
  for (const k of ['color_palette', 'distinctive_features', 'missing_or_uncertain_details', 'user_questions']) list(value[k]);
  if (!Array.isArray(value.components) || value.components.length > 24 || value.analysis_status === 'completed' && !value.components.length || value.analysis_status === 'no_costume' && value.components.length) throw Error('Unreadable costume pieces.');
  for (const p of value.components) {
    keys(p, 'component_name category review_type visual_description observed_details inferred_details primary_color secondary_colors texture silhouette layering construction_features visible_closures confidence uncertainties materials construction_methods required_tools difficulty difficulty_reason estimated_cost');
    for (const k of ['component_name','category','visual_description','primary_color','texture','silhouette','layering','difficulty_reason']) text(p[k]);
    for (const k of ['observed_details','inferred_details','secondary_colors','construction_features','visible_closures','uncertainties','construction_methods','required_tools']) list(p[k]);
    choice(p.review_type, ['wig','top','bottom','gloves','shoes','accessory']);
    choice(p.confidence, ['high','medium','low']); choice(p.difficulty, ['beginner','intermediate','advanced','unknown']);
    if (p.estimated_cost !== null || !Array.isArray(p.materials) || p.materials.length > 6 || !(p.observed_details as unknown[]).length && !(p.confidence==='low'&&(p.uncertainties as unknown[]).length)) throw Error('Unverified financial value or incomplete observations.');
    for (const m of p.materials) {
      keys(m, 'material_name purpose reason properties alternatives suitability source_status');
      for (const k of ['material_name','purpose','reason']) text(m[k]);
      list(m.properties); list(m.alternatives, 6); choice(m.suitability, ['high','medium','low']);
      if (m.source_status !== 'suggested') throw Error('AI cannot verify catalog material.');
    }
  }
  return structuredClone(value) as unknown as CostumeAnalysis;
}
