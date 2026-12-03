import type { ReferenceReview } from '../types/referenceExtraction';
import type { PlanningBrief } from '../types/planningBrief';
import type { Task } from '../types/projects';
export type AssistantDraft = { kind: 'task_status' | 'wig_material' | 'piece_material' | 'project_tools' | 'piece_approach'; target: string; previous: string; value: string };
export function applyTaskAnswer(tasks: Task[], projectId: string, draft: AssistantDraft, undo: boolean, at: string) {
  if (draft.kind !== 'task_status' || !['pending','in-progress','completed','skipped'].includes(draft.value)) throw Error('Invalid task answer.');
  const task = tasks.find(t => t.task_id === draft.target && t.project_id === projectId);
  if (!task || task.superseded_at || task.locked || task.status !== (undo ? draft.value : draft.previous)) throw Error('Task changed. Reload the assistant before applying.');
  const status = (undo ? draft.previous : draft.value) as Task['status'];
  if (!['pending','in-progress','completed','skipped'].includes(status)) throw Error('Invalid task status.');
  return tasks.map(t => t === task ? { ...t, status, user_edited: true, updated_at: at, history: [...(t.history ?? []), { at, status: t.status, reason: undo ? 'Undo from your answer' : 'from your answer' }] } : t);
}

export function validateAssistantDraft(draft: AssistantDraft) {
  if (!draft || Object.keys(draft).sort().join(',') !== 'kind,previous,target,value' || !['task_status','wig_material','piece_material','project_tools','piece_approach'].includes(draft.kind) || !draft.target || [draft.target,draft.previous,draft.value].some(v=>typeof v!=='string'||v.length>500)) throw Error('Invalid draft.');
  if (draft.kind==='wig_material' && !['Synthetic','Real hair'].includes(draft.value)) throw Error('Invalid wig material.');
  if (draft.kind==='piece_approach' && !['own','make','buy','alter','commission'].includes(draft.value)) throw Error('Invalid approach.');
  if (draft.kind==='piece_material' && (!draft.value.trim() || draft.value.length>300 || /[\u0000-\u001f]|https?:|[<>]|(?:PHP|USD|pesos|price|quantity)\b|[$\u20b1]/i.test(draft.value))) throw Error('Invalid material answer.');
  if (draft.kind==='project_tools') for (const field of [draft.previous,draft.value]) { const tools:unknown=JSON.parse(field); if (!Array.isArray(tools)||tools.length>128||tools.some(t=>typeof t!=='string'||!t.trim()||t.length>500)) throw Error('Invalid tools.'); }
  return draft;
}
export function applyPieceAnswer(review: ReferenceReview, draft: AssistantDraft, undo: boolean, at: string): ReferenceReview {
  validateAssistantDraft(draft);
  if (!['wig_material','piece_material','piece_approach'].includes(draft.kind)) throw Error('Invalid piece answer.');
  const piece=review.components.find(c=>c.id===draft.target), field=draft.kind==='piece_approach'?'plan':'material';
  if (!review.confirmed || !piece || draft.kind==='wig_material'&&piece.value.type!=='wig' || piece.value[field] !== (undo?draft.value:draft.previous)) throw Error('Piece changed. Refresh before applying.');
  const restored=undo?draft.previous:draft.value;
  if (field==='plan'&&!['own','make','buy','alter','commission'].includes(restored)) throw Error('Invalid approach.');
  const value={...piece.value,[field]:restored};
  return {...review,components:review.components.map(c=>c===piece?{...c,value,userApproved:true,userCorrections:[...c.userCorrections,{at,previous:c.value,value}]}:c)};
}
export function applyToolsAnswer(brief: PlanningBrief, draft: AssistantDraft, undo: boolean): PlanningBrief {
  validateAssistantDraft(draft);
  if (draft.kind!=='project_tools'||brief.brief_id!==draft.target||JSON.stringify(brief.available_tools??[])!==(undo?draft.value:draft.previous)) throw Error('Tools changed. Refresh before applying.');
  return {...brief,available_tools:JSON.parse(undo?draft.previous:draft.value)};
}
