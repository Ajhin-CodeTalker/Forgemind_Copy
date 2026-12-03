import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, ConfirmationModal } from './index';
import { useTheme } from '../contexts/ThemeContext';
import { useProjects } from '../contexts/ProjectsContext';
import { proposeTaskChange, type ProjectChangeProposal } from '../utils/projectChangeProposals';
import type { SharedProjectContext } from '../utils/sharedProjectContext';

export function ProjectFoundationPanel({ context, error, reload }: { context: SharedProjectContext | null; error: string; reload: () => void }) {
  const { themeColors: c } = useTheme(), { decideProposal } = useProjects();
  const [proposal, setProposal] = useState<ProjectChangeProposal | null>(null);
  const [message, setMessage] = useState(''), [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const prepare = (componentId: string) => {
    try {
      if (!context) throw new Error('Reload project information first.');
      const next = proposeTaskChange(context.project, context.review, context.planning.tasks, [componentId], new Date().toISOString());
      if (!next.changes.length) { setMessage('Tasks already match this component.'); return; }
      setProposal(next); setMessage('Pending proposal. Nothing has changed yet.');
    } catch (e) { setMessage((e as Error).message); }
  };
  const decide = async (accept: boolean) => {
    if (!proposal || lock.current) return;
    lock.current = true; setBusy(true);
    try { await decideProposal(proposal, accept); setProposal(null); setMessage(accept ? 'Approved task changes saved.' : 'Proposal rejected. Tasks unchanged.'); reload(); }
    catch (e) { setMessage((e as Error).message); }
    finally { lock.current = false; setBusy(false); }
  };
  return <View style={{ gap: 12 }}>
    <Text style={{ color: c.text, fontSize: 20 }}>Project information and task proposals</Text>
    <Text style={{color:c.textSecondary}}>These existing component task proposals use local rules. Provider-generated contextual plans are reviewed separately in Build &amp; tasks.</Text>
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
    {!context && !error ? <Text style={{ color: c.textSecondary }}>Loading shared project information…</Text> : null}
    {context?.warnings.map(w => <Text key={w} style={{ color: c.textSecondary }}>{w}</Text>)}
    {context ? <Text style={{ color: c.textSecondary }}>{context.confirmed_components.length} confirmed components · {context.inventory.length} owned resources · {context.planning.tasks.length} tasks. Tools and quantities stay unknown unless supplied.</Text> : null}
    {context?.confirmed_components.map(component => <View key={component.id} style={{ gap: 8 }}>
      <Text style={{ color: c.text }}>{component.value.name || component.value.type} · {component.value.plan}</Text>
      <Button sentenceCase title="Review task changes" disabled={busy} onPress={() => prepare(component.id)} />
    </View>)}
    {context ? [...new Set(context.planning.tasks.filter(t => t.generated && t.component_id && !t.superseded_at &&
      !context.confirmed_components.some(c => c.id === t.component_id)).map(t => t.component_id!))].map(id =>
      <Button key={id} sentenceCase title={`Review removed component tasks: ${id}`} disabled={busy || !context.review?.confirmed} onPress={() => prepare(id)} />) : null}
    {context?.planning.tasks.filter(t => t.superseded_at).map(task => <Text key={task.task_id} style={{ color: c.textSecondary }}>History: {task.task_description} — {task.superseded_reason}</Text>)}
    {message ? <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{message}</Text> : null}
    <Button sentenceCase title="Reload project information" disabled={busy} onPress={reload} />
    <ConfirmationModal visible={!!proposal} title="Review task changes" message={proposal?.reason ?? ''} busy={busy}
      confirmText="Accept changes" cancelText="Reject changes" onConfirm={() => { void decide(true); }} onCancel={() => { void decide(false); }}>
      {proposal?.changes.map(change => <Text key={change.task_id} style={{ color: c.text }}>{change.previous ? 'Update' : 'Add'}: {change.proposed.task_description} ({change.previous?.status ?? 'new'} → {change.proposed.status})</Text>)}
      <Text style={{ color: c.textSecondary }}>Completed tasks, manual tasks, and other components stay unchanged. No budget changes are included.</Text>
      {message ? <Text style={{ color: c.text }}>{message}</Text> : null}
    </ConfirmationModal>
  </View>;
}
