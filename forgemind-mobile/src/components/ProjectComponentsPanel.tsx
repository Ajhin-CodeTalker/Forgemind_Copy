import React, { useRef, useState } from 'react';
import { Text, TextInput, View, StyleSheet } from 'react-native';
import { Button, ConfirmationModal } from './index';
import { useTheme } from '../contexts/ThemeContext';
import { useProjects } from '../contexts/ProjectsContext';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { planningBriefs } from '../services/PlanningBriefService';
import { createBudgetGuidance } from '../services/BudgetGuidanceService';
import { buildLabel } from '../utils/buildLabels';
import { componentDraft, componentField, editPiece, isSuggested, removePiece } from '../utils/componentEditing';
import { componentTypes, newComponent, newReview } from '../utils/referenceReviews';
import { toCentavos } from '../utils/budgetAdapter';
import { referenceReviewCurrent } from '../utils/referenceRecovery';
import { presentPiece } from '../utils/pieceSearch';
import { PieceSearchSummary } from './PieceSearchSummary';
import type { SharedProjectContext } from '../utils/sharedProjectContext';
import type { ComponentValue, ReferenceReview, ReviewedComponent } from '../types/referenceExtraction';

type Field = 'name' | 'material' | 'notes' | 'tools' | 'price' | 'approach' | 'add' | 'suggestion';
const labels = { name: 'Piece name', material: 'Material', notes: 'Note', tools: 'Project tools', price: 'Confirmed price (PHP)', approach: 'Approach', add: 'New piece name', suggestion: 'Piece name' };
export function ProjectComponentsPanel({ context, review, onChanged, onBrief, onReview, onBudget }: {
  context: SharedProjectContext; review: ReferenceReview | null; onChanged: () => void;
  onBrief?: () => void; onReview?: () => void; onBudget?: () => void;
}) {
  const { themeColors: c } = useTheme();
  const projects = useProjects();
  const [editor, setEditor] = useState<{ field: Field; piece?: ReviewedComponent } | null>(null);
  const [text, setText] = useState(''), [material, setMaterial] = useState(''), [note, setNote] = useState('');
  const [type, setType] = useState<ComponentValue['type']>('accessory'), [approach, setApproach] = useState<ComponentValue['plan']>('buy');
  const [action, setAction] = useState<{ kind: 'delete' | 'approve' | 'reject' | 'confirm' | 'piece'; piece?: ReviewedComponent } | null>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const lock = useRef(false);
  const account = context.project.user_id, briefId = context.project.reference_brief_id;
  const suggested = review?.components.filter(piece => isSuggested(review, piece)) ?? [];
  const pieces = review?.components.filter(piece => !isSuggested(review, piece)) ?? [];
  const budget = context.budget.plan;
  const open = (field: Field, piece?: ReviewedComponent) => {
    setError(''); setMessage(''); setEditor({ field, piece });
    setMaterial(componentField(piece?.value.material)); setNote(componentField(piece?.value.notes));
    setType(piece?.value.type ?? 'accessory'); setApproach(piece?.value.plan ?? 'buy');
    const price = piece ? budget?.state.slots[`component:${piece.id}`]?.planned : null;
    setText(field === 'tools' ? context.tools.map(tool => componentField(tool)).filter(Boolean).join(', ') : field === 'price' ? price == null ? '' : String(price / 100)
      : field === 'material' ? componentField(piece?.value.material) : field === 'notes' ? componentField(piece?.value.notes)
        : field === 'add' ? '' : piece?.value.name ?? '');
  };
  const run = async (operation: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setMessage('');
    try { await operation(); setEditor(null); setAction(null); onChanged(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save. Please try again.'); }
    finally { lock.current = false; setBusy(false); }
  };
  const readCurrent = async () => {
    if (!briefId) throw Error('Save your project brief before adding pieces.');
    const current = await referenceReviews.load(account, briefId);
    if (JSON.stringify(current) !== JSON.stringify(review)) throw Error('Pieces changed. Reload before saving.');
    return current ?? newReview(briefId, context.briefing?.reference_image ?? '', null);
  };
  const saveReview = async (next: ReferenceReview) => { await referenceReviews.save(account, next, review); };
  const saveEditor = () => { if (!editor) return; void run(async () => {
    if (editor.field === 'tools') {
      if (!briefId || !context.briefing) throw Error('Save a project brief first.');
      const current = await planningBriefs.get(account, briefId);
      if (JSON.stringify(current) !== JSON.stringify(context.briefing)) throw Error('Brief changed. Reload before saving.');
      // Same brief and image; only the user-entered tools change. Never replace a missing image.
      if (!current || current.reference_issue) throw Error('Repair the reference in your brief before editing its tools.');
      await planningBriefs.save(account, { ...current, available_tools: text.split(',').map(value => value.trim()).filter(Boolean) }, current.target_date, briefId, current.status, current.project_id);
    } else if (editor.field === 'price') {
      if (!editor.piece || !/^\d+(?:\.\d{1,2})?$/.test(text.trim())) throw Error('Enter a price of zero or more pesos, with up to two decimals.');
      const controller = createBudgetGuidance(account, context.project.project_id); await controller.load();
      if (controller.error) throw Error(controller.error);
      const current = controller.current, slot = `component:${editor.piece.id}`;
      if (!current?.state.slots[slot]) throw Error('Open Budget to create or sync this piece allocation first.');
      if (current.version !== budget?.version || current.plan.id !== budget.plan.id) throw Error('Budget changed. Reload before saving a price.');
      controller.propose({ path: `/${current.plan.id}/set_confirmed_price`, body: { expected_version: current.version, slot_id: slot, amount: toCentavos(Number(text)) }, title: 'Save your confirmed price' });
      await controller.confirm(); if (controller.error) throw Error(controller.error);
    } else {
      const current = await readCurrent();
      let next: ReferenceReview;
      if (editor.field === 'add') {
        if (!text.trim()) throw Error('Enter a piece name.');
        const piece = newComponent(type);
        next = { ...componentDraft(current), components: [...componentDraft(current).components, { ...piece, userApproved: true, value: { ...piece.value, name: text.trim(), plan: approach } }] };
      } else {
        if (!editor.piece) throw Error('Choose a piece.');
        const changes: Partial<ComponentValue> = editor.field === 'suggestion' ? { name: text.trim(), material: material.trim(), notes: note.trim(), plan: approach }
          : editor.field === 'approach' ? { plan: approach } : { [editor.field]: text.trim() };
        next = editPiece(current, editor.piece.id, changes);
      }
      await saveReview(next);
    }
    setMessage('Your changes were saved. Confirm edited pieces before using them in planning.');
  }); };
  const confirmAction = () => { if (!action) return; void run(async () => {
    const current = await readCurrent();
    if (action.kind === 'confirm') {
      if (!context.briefing?.character_name.trim() || !referenceReviewCurrent(context.briefing, current)) throw Error('Save the current brief and review its pieces first.');
      if (!current.components.length || current.components.some(piece => isSuggested(current, piece))) throw Error('Approve, edit or reject each suggestion before confirming.');
      await saveReview({ ...current, confirmed: true });
      await projects.confirmProjectReview(context.project.project_id);
      setMessage('Pieces confirmed and saved to your project.');
    } else if (action.piece) {
      const confirming = action.kind === 'approve' || action.kind === 'piece';
      await saveReview(confirming ? editPiece(current, action.piece.id, {}) : removePiece(current, action.piece.id));
      setMessage(confirming ? 'Piece confirmed and saved. Confirm the full list when ready.' : 'Piece removed from the list. Its saved history is retained.');
    }
  }); };
  const inputStyle = [styles.input, { borderColor: c.border, color: c.text }];
  const field = (piece: ReviewedComponent, key: 'material' | 'notes' | 'tools' | 'price', value: string) => <View style={styles.field} accessibilityLabel={`${labels[key]} for ${buildLabel(piece.value.name, 'name')}`}>
    {value ? <Text style={{ color: c.text, flexShrink: 1 }}>{key === 'price' ? 'Confirmed price' : key === 'notes' ? 'Note' : labels[key]}: {value}</Text> : null}
    <Button sentenceCase title={value ? 'Edit' : `+ Add ${key === 'notes' ? 'note' : key}`} variant="tertiary" disabled={busy} onPress={() => open(key, piece)} />
  </View>;
  return <View style={{ gap: 12, minWidth: 0 }}>
    <Text style={{ color: c.textSecondary }}>{review?.confirmed ? 'Confirmed pieces' : 'Review your pieces'} · {pieces.length} pieces · {pieces.filter(piece => piece.value.plan === 'own').length} owned</Text>
    <Text style={{ color: c.textSecondary }}>Your entries and approved suggestions appear here. Edits stay in review until you confirm the list.</Text>
    {!briefId ? <><Text style={{ color: c.textSecondary }}>Save a brief and character or outfit first, then add your pieces.</Text>{onBrief ? <Button sentenceCase title="Save project brief" onPress={onBrief} /> : null}</> : null}
    {pieces.map(piece => {
      const price = budget?.state.slots[`component:${piece.id}`]?.planned;
      return <View key={piece.id} testID="project-piece-card" style={[styles.card, { borderColor: c.border, backgroundColor: c.card }]}>
        <Text accessibilityRole="header" style={{ color: c.text, fontWeight: '700', fontSize: 18 }}>{presentPiece(piece).name}</Text>
        <PieceSearchSummary piece={piece} characterName={context.selected_character?.name || context.briefing?.character_name || ''} />
        <Button sentenceCase title="Edit name" variant="tertiary" disabled={busy} onPress={() => open('name', piece)} />
        <Text style={{ color: c.textSecondary }}>{piece.value.plan === 'own' ? 'I own it' : `Still needed · ${buildLabel(piece.value.plan, 'choice')}`}</Text>
        <Button sentenceCase title="Edit approach" variant="tertiary" disabled={busy} onPress={() => open('approach', piece)} />
        {field(piece, 'material', componentField(piece.value.material))}
        {field(piece, 'tools', context.tools.map(tool => componentField(tool)).filter(Boolean).join(', '))}
        {field(piece, 'price', price == null ? '' : `PHP ${(price / 100).toFixed(2)}`)}
        {field(piece, 'notes', componentField(piece.value.notes))}
        <View style={styles.wrap}>
          <Button sentenceCase title="Confirm" disabled={busy} onPress={() => { setError(''); setAction({ kind: 'piece', piece }); }} />
          <Button sentenceCase title="Edit" variant="secondary" disabled={busy} onPress={() => open('suggestion', piece)} />
          <Button sentenceCase title="Remove" variant="tertiary" disabled={busy} onPress={() => { setError(''); setAction({ kind: 'delete', piece }); }} />
        </View>
      </View>;
    })}
    {suggested.length ? <View style={{ gap: 12 }}><Text accessibilityRole="header" style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>Suggested</Text>
      <Text style={{ color: c.textSecondary }}>These proposals are separate from your pieces. Nothing is approved automatically.</Text>
      {suggested.map(piece => <View key={piece.id} style={[styles.card, { borderColor: c.border }]}>
        <Text style={{ color: c.text, fontWeight: '600' }}>{presentPiece(piece).name}</Text>
        <PieceSearchSummary piece={piece} characterName={context.selected_character?.name || context.briefing?.character_name || ''} />
        <Button sentenceCase title="Confirm" disabled={busy} onPress={() => { setError(''); setAction({ kind: 'approve', piece }); }} />
        <Button sentenceCase title="Edit" variant="secondary" disabled={busy} onPress={() => open('suggestion', piece)} />
        <Button sentenceCase title="Remove" variant="tertiary" disabled={busy} onPress={() => { setError(''); setAction({ kind: 'reject', piece }); }} />
      </View>)}
    </View> : null}
    <Button sentenceCase title="Add piece" disabled={busy || !briefId} onPress={() => open('add')} />
    <Button sentenceCase title="Confirm pieces and save" disabled={busy || !pieces.length || !!suggested.length || !briefId} onPress={() => { setError(''); setAction({ kind: 'confirm' }); }} />
    {suggested.length ? <Text style={{ color: c.textSecondary }}>Review each suggestion before confirming your list.</Text> : null}
    {onReview ? <Button sentenceCase title="Full component review" variant="secondary" onPress={onReview} /> : null}
    {error && !editor && !action ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
    {message ? <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{message}</Text> : null}
    <ConfirmationModal visible={!!editor} title={editor ? `Edit ${labels[editor.field].toLowerCase()}` : 'Edit piece'} message="Review your entry, then confirm to save. Cancel keeps the saved value. Tools apply to the whole project; a confirmed price uses the existing budget ledger." confirmText={editor?.field === 'suggestion' ? 'Confirm piece' : 'Confirm entry'} busy={busy} scrollable stackedActions
      confirmDisabled={editor?.field === 'price' ? !text.trim() || !budget?.state.slots[`component:${editor.piece?.id}`] : ['name', 'add', 'suggestion'].includes(editor?.field ?? '') ? !text.trim() : false}
      onCancel={() => { if (!busy) { setEditor(null); setError(''); } }} onConfirm={saveEditor}>
      {editor ? <View style={{ gap: 10 }}>
        {editor.field !== 'approach' ? <><Text style={{ color: c.text }}>{labels[editor.field]}</Text><TextInput accessibilityLabel={labels[editor.field]} value={text} onChangeText={setText} keyboardType={editor.field === 'price' ? 'decimal-pad' : 'default'} multiline={editor.field === 'notes'} style={inputStyle} maxLength={editor.field === 'notes' ? 1600 : 500} /></> : null}
        {editor.field === 'add' ? <View style={styles.wrap}>{componentTypes.map(value => <Button key={value} sentenceCase title={buildLabel(value, 'name')} variant={type === value ? 'primary' : 'tertiary'} onPress={() => setType(value)} />)}</View> : null}
        {['approach', 'add', 'suggestion'].includes(editor.field) ? <View style={styles.wrap}>{(['own', 'buy', 'make', 'alter', 'commission'] as const).map(value => <Button key={value} sentenceCase title={buildLabel(value, 'choice')} variant={approach === value ? 'primary' : 'tertiary'} onPress={() => setApproach(value)} />)}</View> : null}
        {editor.field === 'suggestion' ? <><Text style={{ color: c.text }}>Material</Text><TextInput accessibilityLabel="Suggested material" value={material} onChangeText={setMaterial} style={inputStyle} /><Text style={{ color: c.text }}>Note</Text><TextInput accessibilityLabel="Suggested note" value={note} onChangeText={setNote} multiline style={inputStyle} /></> : null}
        {editor.field === 'price' && !budget?.state.slots[`component:${editor.piece?.id}`] ? <><Text style={{ color: c.textSecondary }}>Create or sync this piece allocation in Budget first. No price is assumed.</Text>{onBudget ? <Button sentenceCase title="Open budget setup" onPress={() => { setEditor(null); onBudget(); }} /> : null}</> : null}
        {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
      </View> : null}
    </ConfirmationModal>
    <ConfirmationModal visible={!!action} title={action?.kind === 'confirm' ? 'Confirm your pieces?' : action?.kind === 'approve' || action?.kind === 'piece' ? 'Confirm this piece?' : 'Remove this piece?'}
      message={action?.kind === 'confirm' ? 'Save this reviewed list to your project? Brief, character or outfit, and pieces must be reviewed first. Saved tasks and expenses are unchanged.' : action?.kind === 'approve' || action?.kind === 'piece' ? 'Save this reviewed piece. You can edit it before confirming the full list.' : 'Remove it from the active list? Its saved history is retained. Tasks, expenses and inventory items are unchanged.'}
      confirmText={action?.kind === 'confirm' ? 'Confirm and save pieces' : action?.kind === 'approve' || action?.kind === 'piece' ? 'Confirm piece' : 'Confirm remove'} busy={busy} stackedActions scrollable
      onCancel={() => { if (!busy) { setAction(null); setError(''); } }} onConfirm={confirmAction}>
      {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
    </ConfirmationModal>
  </View>;
}
const styles = StyleSheet.create({ card: { padding: 14, borderWidth: 1, borderRadius: 14, gap: 8, minWidth: 0 }, field: { gap: 3, minWidth: 0 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, input: { borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 46, minWidth: 0 } });
