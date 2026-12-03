import type { ReferenceReview, AIComponent, ComponentValue } from '../types/referenceExtraction';

interface SnapshotPiece { on: boolean; color: string; colorTip?: string; source: 'user' | 'suggestion'; style?: Record<string, string> }
interface Snapshot { version: 2; pieces: Record<string, SnapshotPiece> }
const slotFor = (type: string) => type === 'shoes' ? 'footwear' : type;
function append(snapshot: Snapshot, value: Pick<ComponentValue, 'type' | 'colors' | 'style' | 'material'>, source: 'user' | 'suggestion') {
  if (!value.colors.length) throw new Error(`Choose a target color for ${value.type} before saving learning labels.`);
  const slot = slotFor(value.type);
  if (snapshot.pieces[slot]) throw new Error(`Learning export currently supports one ${value.type} component per review.`);
  if (value.colors.some(color => !/^#[0-9a-f]{6}$/i.test(color))) throw new Error(`Check the colors for ${value.type}.`);
  if ([value.style, value.material].some(word => !/^[a-zA-Z0-9 _-]{0,80}$/.test(word))) {
    throw new Error('For learning labels, use a short style and material name with letters, numbers, spaces or hyphens.');
  }
  snapshot.pieces[slot] = { on: true, color: value.colors[0], source,
    ...(value.colors[1] ? { colorTip: value.colors[1] } : {}),
    style: { ...(value.style ? { description: value.style } : {}), ...(value.material ? { material: value.material } : {}) } };
}
export function correctionFromReview(review: ReferenceReview, referenceId: string) {
  if (!review.confirmed) throw new Error('Confirm your components before saving learning labels.');
  const predicted: Snapshot = { version: 2, pieces: {} }, corrected: Snapshot = { version: 2, pieces: {} };
  // Include deleted originals, so removals remain visible in the before/after pair.
  const originals: AIComponent[] = [...review.components, ...review.deletedComponents].flatMap(c => c.originalAI ? [c.originalAI] : []);
  for (const original of originals) {
    if (!original.colors.length) continue;
    append(predicted, { type: original.type, colors: original.colors.map(c => c.hex), style: original.style ?? '', material: '' }, 'suggestion');
  }
  for (const component of review.components) append(corrected, component.value, 'user');
  // Minimum band avoids averaging away uncertainty. Manual-only reviews are unknown.
  const bands = originals.map(c => c.band);
  const confidence = !bands.length ? 'unknown' : bands.includes('low') ? 'low' : bands.includes('medium') ? 'medium' : 'high';
  return { schema_version: 1, project_id: review.briefId, reference_id: referenceId,
    predicted, corrected, confidence, confirmed: true, consent: true, consent_version: 'labels-only-v1' };
}
export function materialPiecesFromReview(review: ReferenceReview) {
  if (!review.confirmed) throw new Error('Confirm costume components before requesting material recommendations.');
  const allowed = ['matte', 'structured', 'folds', 'thick', 'soft', 'stretch', 'fitted', 'sheen', 'smooth', 'drape', 'shaggy', 'long-fibers', 'ragged', 'short-fibers', 'rigid', 'straps', 'woven', 'hair'];
  return review.components.map((component, index) => {
    const supplied = `${component.value.style} ${component.value.notes}`.toLowerCase().split(/[\s,;.]+/);
    return { id: `piece-${index}`, slot: slotFor(component.value.type), cues: allowed.filter(c => supplied.includes(c)) };
  });
}
/** Opaque correlation ID, never an authentication token or image path. */
export function newLearningReferenceId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const n = Math.floor(Math.random() * 16); return (c === 'x' ? n : (n & 3) | 8).toString(16);
  });
}
