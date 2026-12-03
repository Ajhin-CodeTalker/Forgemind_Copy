import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { getProposalHistory, type ProposalDecision } from '../utils/proposalHistory';
import { Collapsible } from './reference/Collapsible';

export function ProposalHistoryPanel({ projectId, accountId }: { projectId: string; accountId: string }) {
  const { themeColors: c } = useTheme();
  const [history, setHistory] = useState<ProposalDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const entries = await getProposalHistory(projectId, accountId);
        setHistory(entries);
      } catch (e) {
        setError(`Could not load history: ${(e as Error).message}`);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [projectId, accountId]);

  const formatDate = (iso: string): string => {
    try {
      const date = new Date(iso);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  const getComponentName = (componentId: string): string => {
    return componentId.split(':').pop() ?? componentId;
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
        {history.map((entry, idx) => (
          <Collapsible
            key={`${entry.decided_at}-${idx}`}
            title={`${formatDate(entry.decided_at)} · ${entry.component_ids.length > 1 ? `${entry.component_ids.length} components` : getComponentName(entry.component_ids[0] ?? '')} · ${entry.decision.toUpperCase()}`}
            initialExpanded={false}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: c.textSecondary, fontSize: 12 }}>
                Decision: {entry.decision === 'accepted' ? '✓ Accepted' : '✗ Rejected'}
              </Text>
              <Text style={{ color: c.textSecondary, fontSize: 12 }}>
                Components: {entry.component_ids.map(id => getComponentName(id)).join(', ')}
              </Text>
              {entry.approaches && entry.approaches.length > 0 && (
                <View style={{ gap: 4 }}>
                  <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '500' }}>Approaches:</Text>
                  {entry.approaches.map((app, i) => (
                    <Text key={i} style={{ color: c.textSecondary, fontSize: 11, marginLeft: 8 }}>
                      • {getComponentName(app.component_id)}: {app.approach}
                    </Text>
                  ))}
                </View>
              )}
              {entry.summary && (
                <Text style={{ color: c.textSecondary, fontSize: 11, fontStyle: 'italic', marginTop: 4 }}>
                  {entry.summary}
                </Text>
              )}
            </View>
          </Collapsible>
        ))}
      </View>
    </View>
  );
}
