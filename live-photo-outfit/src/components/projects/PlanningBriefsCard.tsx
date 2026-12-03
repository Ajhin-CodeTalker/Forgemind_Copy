import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button } from '../buttons/Button';
import { useUser } from '../../contexts/UserContext';
import { useTheme } from '../../contexts/ThemeContext';
import { planningBriefs } from '../../services/PlanningBriefService';
import type { PlanningBrief } from '../../types/planningBrief';
import type { ReferenceReview } from '../../types/referenceExtraction';
import { referenceReviews } from '../../services/ReferenceExtractionService';
import { projectNextSteps } from '../../utils/projectNextSteps';
import { planningCapabilities } from '../../config/planningCapabilities';
import { borderRadius, layout, spacing, typography } from '../../theme';

export function PlanningBriefsCard({ onOpen, onReview, onBudget, focusBriefId }: { onOpen: (briefId?: string) => void; onReview?: (briefId: string) => void; onBudget?: (briefId: string) => void; focusBriefId?: string }) {
  const { user } = useUser();
  const { themeColors: c } = useTheme();
  const account = user?.email;
  const [state, setState] = useState<{ account?: string; briefs: PlanningBrief[]; reviews?: Record<string, ReferenceReview | null>; error?: string }>({ briefs: [] });
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [deleteId, setDeleteId] = useState<string>();
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<{ account: string; text: string; failed?: boolean }>();
  const currentAccount = useRef(account);
  currentAccount.current = account;

  const deleteBrief = async (briefId: string) => {
    if (!account || deleting) return;
    setDeleting(true);
    setDeleteMessage(undefined);
    try {
      await planningBriefs.delete(account, briefId);
      if (currentAccount.current !== account) return;
      setState(previous => previous.account === account ? { ...previous, briefs: previous.briefs.filter(brief => brief.brief_id !== briefId) } : previous);
      setDeleteId(undefined);
      setDeleteMessage({ account, text: 'Brief deleted.' });
      setReload(value => value + 1);
    } catch {
      if (currentAccount.current === account) setDeleteMessage({ account, text: 'Could not delete. Try again.', failed: true });
    } finally {
      setDeleting(false);
    }
  };

  useFocusEffect(useCallback(() => {
    let active = true;
    setDeleteId(undefined);
    setLoading(true);
    if (!account) {
      setState({ briefs: [] }); setLoading(false);
      return;
    }
    planningBriefs.list(account).then(async briefs => {
      const reviews = Object.fromEntries(await Promise.all(briefs.map(async brief => [brief.brief_id, await referenceReviews.load(account, brief.brief_id)])));
      if (active) setState({ account, briefs, reviews });
    }).catch((err: Error) => {
      if (active) setState({ account, briefs: [], error: err.message });
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [account, reload, focusBriefId]));

  // Hide a previous account's records immediately, before the focus effect completes.
  const briefs = state.account === account ? [...state.briefs].sort((a, b) => Number(b.brief_id === focusBriefId) - Number(a.brief_id === focusBriefId)) : [];
  const error = state.account === account ? state.error : undefined;
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Text style={[styles.heading, { color: c.text }]}>My project briefs</Text>
      <Text style={[styles.body, { color: c.textSecondary }]}>Start with your character, reference image, skill, budget and deadline.</Text>
      <Button sentenceCase title="New project brief" onPress={() => onOpen()} disabled={!account} fullWidth />
      {loading ? <ActivityIndicator color={c.primary} /> : null}
      {!loading && error ? <>
        <Text accessibilityRole="alert" style={{ color: c.error }}>Could not load your saved briefs. Try again when your connection and device storage are available.</Text>
        <Button sentenceCase title="Retry" variant="tertiary" onPress={() => setReload(value => value + 1)} />
      </> : null}
      {!loading && !error && !briefs.length ? <Text style={[styles.body, { color: c.textSecondary }]}>No saved briefs yet. Create a project brief to get started.</Text> : null}
      {briefs.length ? <Text style={[styles.label, { color: c.textSecondary }]}>Saved briefs · {briefs.length}</Text> : null}
      {!loading && !error && briefs.map(brief => {
        const steps = projectNextSteps(brief, state.reviews?.[brief.brief_id] ?? null, planningCapabilities);
        const next = steps.find(step => step.complete !== true && step.action && (step.action !== 'budget' || onBudget));
        return <View key={brief.brief_id} style={[styles.row, { borderColor: brief.brief_id === focusBriefId ? c.primary : c.border, borderWidth: brief.brief_id === focusBriefId ? 2 : 1 }]}>
          {brief.brief_id === focusBriefId ? <Text accessibilityLiveRegion="polite" style={{ color: c.primary }}>Brief saved</Text> : null}
          <View style={styles.briefRow}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Open brief for ${brief.character_name}`} accessibilityState={{ disabled: deleting }} disabled={deleting} onPress={() => onOpen(brief.brief_id)} style={styles.openBrief}>
              <View style={styles.briefText}>
                <Text style={[styles.label, { color: c.text }]}>{brief.character_name}</Text>
                <Text style={[styles.body, { color: c.textSecondary }]}>Budget: ₱{brief.budget.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · {brief.target_date}</Text>
              </View>
              <Text accessibilityElementsHidden importantForAccessibility="no" style={[typography.h3, { color: c.textSecondary }]}>›</Text>
            </TouchableOpacity>
            {deleteId !== brief.brief_id ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete brief for ${brief.character_name}`} accessibilityState={{ disabled: deleting }} disabled={deleting} style={[styles.deleteButton, { opacity: deleting ? 0.5 : 1 }]} onPress={() => { setDeleteMessage(undefined); setDeleteId(brief.brief_id); }}>
              <Text style={[typography.buttonText, { color: c.error }]}>Delete</Text>
            </TouchableOpacity> : null}
          </View>
        <Text style={[styles.label, { color: c.text }]}>What's next</Text>
        {steps.map(step => <Text key={step.id} style={[styles.body, { color: c.textSecondary }]}>{step.complete === true ? '✓ ' : step.complete === false ? '○ ' : ''}{step.label}</Text>)}
        {next ? <Button sentenceCase title={next.action === 'budget' ? 'Open budget plan' : 'Confirm attire components'} disabled={deleting} onPress={() => next.action === 'budget' ? onBudget?.(brief.brief_id) : onReview ? onReview(brief.brief_id) : onOpen(brief.brief_id)} fullWidth /> : null}
        {deleteId === brief.brief_id ? <>
          <Text style={[typography.body, { color: c.text }]}>Delete this brief? This cannot be undone.</Text>
          <Button sentenceCase title="Yes, delete" variant="secondary" disabled={deleting} onPress={() => { void deleteBrief(brief.brief_id); }} />
          <Button sentenceCase title="Cancel" variant="tertiary" disabled={deleting} onPress={() => setDeleteId(undefined)} />
        </> : null}
        </View>;
      })}
      {deleteMessage && deleteMessage.account === account ? <Text accessibilityRole={deleteMessage.failed ? 'alert' : undefined} accessibilityLiveRegion="polite" style={[typography.body, { color: deleteMessage.failed ? c.error : c.success }]}>{deleteMessage.text}</Text> : null}
      <Text style={[styles.body, { color: c.textSecondary }]}>Briefs and component reviews stay on this device.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, marginBottom: spacing.xl },
  heading: { ...typography.h3 },
  label: { ...typography.body, fontWeight: '600' },
  body: { ...typography.caption },
  row: { borderTopWidth: 1, paddingTop: spacing.md, gap: spacing.xs },
  briefRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  openBrief: { flex: 1, minWidth: 0, minHeight: layout.tapTargetMin, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  briefText: { flex: 1, minWidth: 0, gap: spacing.xs },
  deleteButton: { minHeight: layout.tapTargetMin, minWidth: layout.tapTargetMin, padding: spacing.sm, justifyContent: 'center', alignItems: 'center' },
});
