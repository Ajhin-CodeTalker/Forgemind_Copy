import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './index';
import { Collapsible } from './reference/Collapsible';
import { projectWorkflow, type WorkflowAction } from '../utils/projectWorkflow';
import type { SharedProjectContext } from '../utils/sharedProjectContext';

export function ProjectWorkflowPanel({ context, loading, error, onOpen, onReload }: {
  context: SharedProjectContext | null; loading: boolean; error?: string;
  onOpen: (action: WorkflowAction) => void; onReload: () => void;
}) {
  const { themeColors: c } = useTheme();
  const flow = context && !loading ? projectWorkflow(context) : null;
  const next = flow?.steps.find(step => step.id === flow.next);
  return <View style={{ padding: 18, borderWidth: 1, borderColor: c.border, borderRadius: 18, gap: 12, backgroundColor: c.card }}>
    <Text accessibilityRole="header" style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>Your project guide</Text>
    <Text style={{ color: c.textSecondary }}>Follow your saved progress through the four planning tools. Every recommendation is yours to review before saving.</Text>
    {loading ? <Text accessibilityLiveRegion="polite" style={{ color: c.textSecondary }}>Loading current project progress...</Text> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
    {!loading && !context ? <Button sentenceCase title="Reload project guide" onPress={onReload} /> : null}
    {flow ? <>
      <Text style={{ color: c.textSecondary }}>{flow.inventoryNote}</Text>
      {flow.sourceErrors.map(warning => <Text key={warning} accessibilityRole="alert" style={{ color: c.error }}>{warning}</Text>)}
      <Button sentenceCase title={flow.next ? `Continue: ${next?.title ?? 'Reload project information'}` : 'Review your saved task plan'} onPress={() => flow.next === 'context' ? onReload() : onOpen(flow.next ?? 'build')} />
      {next ? <View style={{padding:14,borderRadius:12,backgroundColor:c.background,gap:8}}><Text style={{color:c.text,fontWeight:'600'}}>Next step</Text><Text style={{color:c.textSecondary}}>{next.detail}</Text></View> : <Text style={{color:c.textSecondary}}>Your saved plan is available. Review it whenever project details change.</Text>}
      <Collapsible title={`All project steps (${flow.steps.length})`} framed={false}>
      {flow.steps.map((step, index) => <View key={step.id} style={{ gap: 6, paddingVertical: 8, borderTopWidth: 1, borderColor: c.border }}>
        <Text style={{ color: c.text, fontWeight: '600' }}>{index + 1}. {step.title}</Text>
        <Text style={{ color: c.primary }}>{step.status === 'ready' ? 'Saved information available' : step.status === 'optional' ? 'Optional review' : step.status === 'waiting' ? 'Needs earlier information' : 'Needs your review'}</Text>
        <Text style={{ color: c.textSecondary }}>{step.detail}</Text>
        <Button sentenceCase title={`Open: ${step.title}`} variant="tertiary" onPress={() => onOpen(step.id)} />
      </View>)}
      </Collapsible>
    </> : null}
  </View>;
}
