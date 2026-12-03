import type { AssistantAnswer, AssistantQuestion } from '../services/AssistantService';
export type ConversationEntry = AssistantAnswer & { id: number; question?: AssistantQuestion; accepted?: boolean; state: 'draft'|'applied'|'undone'|'discarded'; reason?: string; thumb?: number; batch?: number };
export function rememberedAnswers(entries: ConversationEntry[], questions: AssistantQuestion[]) {
  const latest = new Map<string, {question_id:string;answer:string}>();
  for (const entry of entries) if (entry.accepted && entry.question && entry.state !== 'discarded' && entry.state !== 'undone' && questions.some(q=>q.id===entry.question!.id)) latest.set(entry.question.id,{question_id:entry.question.id,answer:entry.answer});
  return [...latest.values()];
}
export function nextQuestion(questions: AssistantQuestion[], entries: ConversationEntry[]) {
  const answered = new Set(rememberedAnswers(entries,questions).map(a=>a.question_id));
  return questions.find(q=>!answered.has(q.id)) ?? null;
}
export function reviewEntries(entries: ConversationEntry[]) { return entries.filter(e=>(e.draft || e.accepted) && e.state==='draft'); }
export function draftLabel(entry: ConversationEntry) {
  const d=entry.draft;if(!d)return 'Unknown';
  if(d.kind==='project_tools')return JSON.parse(d.value).join(', ');
  return ({pending:'Not started','in-progress':'In progress',completed:'Done',skipped:'Skip',own:'I own it',make:'I will make it',buy:'I will buy it',alter:'I will alter it',commission:'I will commission it'} as Record<string,string>)[d.value]??d.value;
}
