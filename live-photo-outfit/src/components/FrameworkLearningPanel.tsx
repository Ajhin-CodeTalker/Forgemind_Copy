import React, { useEffect, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from './buttons/Button';
import { useTheme } from '../contexts/ThemeContext';
import type { ReferenceReview } from '../types/referenceExtraction';
import { frameworkLearning, type LearningPolicy, type MaterialSuggestions } from '../services/FrameworkLearningService';
import { correctionFromReview, materialPiecesFromReview, newLearningReferenceId } from '../utils/frameworkLearning';
import { CONSENT_TEXT } from '../constants/consentText';

export function FrameworkLearningPanel({ review, onMaterial, consent, onConsentChange }: {
  review: ReferenceReview; onMaterial: (componentId: string, material: string) => Promise<boolean>;
  consent: boolean; onConsentChange: (value: boolean) => void;
}) {
  const { themeColors: c } = useTheme();
  const [suggestions, setSuggestions] = useState<MaterialSuggestions>();
  const [policy, setPolicy] = useState<LearningPolicy>();
  const previousLabels = useRef<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [exportText, setExportText] = useState<string>();
  const referenceId = useRef(newLearningReferenceId());
  const mounted = useRef(true);
  const lock = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  // Changed labels require fresh consent. Confirmation alone keeps the same choice.
  useEffect(() => {
    const labels = JSON.stringify([review.components, review.deletedComponents]);
    if (previousLabels.current !== null && previousLabels.current !== labels) onConsentChange(false);
    previousLabels.current = labels;
    setSuggestions(undefined);
  }, [review, onConsentChange]);
  const run = async (task: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setMessage(''); setError('');
    try { await task(); }
    catch (e) { if (mounted.current) setError((e as Error).message); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <View style={{ borderWidth: 1, borderColor: c.border, padding: 16, gap: 12 }}>
    <Text style={{ color: c.text, fontSize: 18 }}>Materials and learning</Text>
    <Text style={{ color: c.textSecondary }}>Material options are draft construction suggestions from a small catalog. They do not identify the fabric in the image. A crafter should review them.</Text>
    <Button title="Suggest draft materials" disabled={busy || !review.components.length} onPress={() => { void run(async () => {
      const result = await frameworkLearning.materials(materialPiecesFromReview(review));
      if (mounted.current) setSuggestions(result);
    }); }} />
    {suggestions?.pieces.map((piece, index) => <View key={piece.id} style={{ gap: 8 }}>
      <Text style={{ color: c.text }}>{review.components[index]?.value.name}</Text>
      {piece.suggestions.map(option => <View key={option.material_id} style={{ gap: 4 }}>
        <Text style={{ color: c.text }}>{option.name} · {option.confidence} confidence · relative cost: {option.relative_cost}</Text>
        <Text style={{ color: c.textSecondary }}>{option.reason} {option.craft_note}</Text>
        {!review.confirmed ? <Button title={`Use ${option.name}`} variant="secondary" disabled={busy} onPress={() => { void run(async () => {
          const component = review.components[index];
          if (component) await onMaterial(component.id, option.material_id);
        }); }} /> : null}
      </View>)}
    </View>)}
    <Text style={{ color: c.textSecondary }}>{CONSENT_TEXT.learning.info}</Text>
    {!policy ? <Button title={CONSENT_TEXT.learning.review} variant="secondary" disabled={busy} onPress={() => { void run(async () => {
      const result = await frameworkLearning.policy();
      if (result.consent_version !== 'labels-only-v1' || result.stores_photos !== false || result.trains_automatically !== false || result.retention_days !== 90) throw new Error(CONSENT_TEXT.errors.policy);
      if (mounted.current) setPolicy(result);
    }); }} /> : <>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={CONSENT_TEXT.learning.checkbox} accessibilityState={{ checked: consent, disabled: busy || !review.confirmed }} disabled={busy || !review.confirmed} onPress={() => onConsentChange(!consent)} style={{ padding: 12, borderWidth: 1, borderColor: c.border }}>
        <Text style={{ color: c.text }}>{consent ? '☑' : '☐'} {CONSENT_TEXT.learning.checkbox}</Text>
      </TouchableOpacity>
      <Text style={{ color: c.textSecondary }}>{CONSENT_TEXT.learning.note}</Text>
      <Button title={CONSENT_TEXT.learning.save} disabled={busy || !review.confirmed || !consent} onPress={() => { void run(async () => {
        if (!consent) return;
        const result = await frameworkLearning.save(correctionFromReview(review, referenceId.current));
        if (mounted.current) { onConsentChange(false); setMessage(`Learning labels saved. Expire ${result.expires_at.slice(0, 10)}. No training was started.`); }
      }); }} />
    </>}
    <Button title="Export my learning labels" variant="secondary" disabled={busy} onPress={() => { void run(async () => {
      const text = await frameworkLearning.export();
      if (mounted.current) { setExportText(text); setMessage(text ? 'Your export is below. Select and copy it to an .ndjson file.' : 'No current learning labels to export.'); }
    }); }} />
    {exportText ? <TextInput accessibilityLabel="Learning labels NDJSON export" value={exportText} editable={false} multiline style={{ color: c.text, borderColor: c.border, borderWidth: 1, padding: 12, maxHeight: 250 }} /> : null}
    <Button title={deleteConfirm ? 'Confirm delete all my learning labels' : 'Delete all my learning labels'} variant="secondary" disabled={busy} onPress={() => {
      if (!deleteConfirm) { setDeleteConfirm(true); return; }
      void run(async () => {
        const result = await frameworkLearning.removeAll();
        if (mounted.current) { setDeleteConfirm(false); setExportText(undefined); onConsentChange(false); setMessage(`Deleted ${result.deleted} learning records. Your project review is retained.`); }
      });
    }} />
    {deleteConfirm ? <Button title="Cancel deletion" variant="secondary" disabled={busy} onPress={() => setDeleteConfirm(false)} /> : null}
    {message ? <Text accessibilityLiveRegion="polite" style={{ color: c.success }}>{message}</Text> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
  </View>;
}
