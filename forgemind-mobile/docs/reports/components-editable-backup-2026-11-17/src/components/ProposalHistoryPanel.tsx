import { buildLabel } from '../utils/buildLabels';
import { Button } from './index';
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { getProposalHistory, type ProposalDecision } from '../utils/proposalHistory';
import { Collapsible } from './reference/Collapsible';
import type { Project } from '../types/projects';

export function ProposalHistoryPanel({ projectId, accountId, decisions, pieces = [] }: { projectId: string; accountId: string; decisions?: Project['change_history']; pieces?: {id:string;name:string}[] }) {
  const { themeColors: c } = useTheme();
  const [all,setAll] = useState(false);
  const [history, setHistory] = useState<ProposalDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        // This history is saved atomically with tasks; the separate cache can fail.
        const entries: ProposalDecision[] = decisions?.length ? [...decisions].reverse().map(d => ({
          project_id: projectId, account_id: accountId, component_ids: d.component_ids,
          decided_at: d.at, decision: d.status, approaches: [], summary: d.reason, proposal_id: d.proposal_id,
        })) : await getProposalHistory(projectId, accountId);
        if (active) setHistory(entries);
      } catch (e) {
        if (active) { setError('Could not load history. Open this project again to try once more.'); setHistory([]); }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [projectId, accountId, decisions]);

  const formatDate = (iso: string): string => {
    try {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return 'Date not available';
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Manila'
      });
    } catch {
      return 'Date not available';
    }
  };

  const getComponentName = (componentId: string): string => {
    return buildLabel(pieces.find(piece=>piece.id===componentId)?.name,'name');
  };

  if (loading) {
    return (
      <View style={{ gap: 12 }}>
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Planning Decision History</Text>
        <ActivityIndicator size="small" color={c.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ gap: 12 }}>
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Planning Decision History</Text>
        <Text style={{ color: c.error, fontSize: 12 }}>{error}</Text>
      </View>
    );
  }

  if (history.length === 0) {
    return (
      <View style={{ gap: 12 }}>
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Planning Decision History</Text>
        <Text style={{ color: c.textSecondary, fontSize: 12 }}>No planning decisions yet.</Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Planning Decision History</Text>
      <View style={{ gap: 8 }}>
        {[...history].sort((a,b)=>Date.parse(b.decided_at)-Date.parse(a.decided_at)).slice(0,all?history.length:3).map((entry, idx) => (
          <Collapsible
            key={`${entry.decided_at}-${idx}`}
            title={`Plan for ${entry.component_ids.length} pieces: ${buildLabel(entry.decision)}`}
            initialExpanded={false}
          >
            <View style={{ gap: 8 }}>
              <Text style={{color:c.textSecondary,fontSize:12}}>{formatDate(entry.decided_at)}</Text>
              <Text style={{color:c.textSecondary,fontSize:12}}>{Object.entries(entry.component_ids.reduce<Record<string,number>>((counts,id)=>{const name=getComponentName(id);counts[name]=(counts[name]??0)+1;return counts;},{})).map(([name,count])=>count>1?`${name} (${count})`:name).join(', ')}</Text>
              <Text style={{color:c.textSecondary,fontSize:12}}>Schedule unknown. Costs unknown until priced. Budget not changed.</Text>
            </View>
          </Collapsible>
        ))}
      </View>
      {history.length>3 ? <Button sentenceCase title={all?'Show fewer':`See all (${history.length})`} variant="tertiary" onPress={()=>setAll(value=>!value)} /> : null}
    </View>
  );
}
