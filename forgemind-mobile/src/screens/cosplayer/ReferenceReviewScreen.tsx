import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button, ConfirmationModal } from '../../components';
import { CONSENT_TEXT } from '../../constants/consentText';
import { localAiConsent } from '../../services/LocalAiConsentService';
import { LocalAiConsentSession } from '../../utils/localAiConsent';
import { useUser } from '../../contexts/UserContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { OwnedOutfitPanel } from '../../components/OwnedOutfitPanel';
import { planningBriefs } from '../../services/PlanningBriefService';
import { extractReference, referenceReviews } from '../../services/ReferenceExtractionService';
import { componentTypes, correctComponent, newComponent, newReview, reviewTargets, stylesFor, targetColorsBySlot } from '../../utils/referenceReviews';
import { getColorName, getColorSwatches } from '../../utils/colorNames';
import { groupWarnings } from '../../utils/warningMessages';
import { Collapsible } from '../../components/reference/Collapsible';
import { ReferenceCard } from '../../components/reference/ReferenceCard';
import { StepTabs, type ReferenceStep } from '../../components/reference/StepTabs';
import { StatusChip } from '../../components/reference/StatusChip';
import { Swatch } from '../../components/reference/Swatch';
import { borderRadius, layout, spacing, typography } from '../../theme';
import type { PlanningBrief } from '../../types/planningBrief';
import type { ComponentValue, ReferenceReview, ReviewedComponent } from '../../types/referenceExtraction';
import palette from '../../data/outfitPalette.json';
import { FrameworkLearningPanel } from '../../components/FrameworkLearningPanel';
import { SOURCE_LABELS } from '../../utils/componentPlanning';
import { CostumePieceDetails, CostumeOverview } from '../../components/CostumeAnalysisDetails';
import { manualReferenceDraft, referenceReviewCurrent } from '../../utils/referenceRecovery';
import { PieceSearchSummary } from '../../components/PieceSearchSummary';
import { presentPiece } from '../../utils/pieceSearch';
import { updateProjectOutfit } from '../../hooks/useOutfit';

function EditSheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  return <Modal visible={visible} onRequestClose={onClose} animationType="slide">{children}</Modal>;
}

interface ReviewProps { briefId?: string; projectId?: string; referenceImage?: string; onCancel: () => void }
export function ReferenceReviewScreen({ briefId, projectId, referenceImage, onCancel }: ReviewProps) {
  const { user } = useUser();
  // Remount on account change so another account never sees the previous account's review.
  return <ReviewContent key={`${user?.email}:${projectId}:${briefId}`} account={user?.email} linkedBriefId={briefId} briefId={briefId || `project:${projectId}`} projectId={projectId} referenceImage={referenceImage} onCancel={onCancel} />;
}
function ReviewContent({ account, linkedBriefId, briefId, projectId, referenceImage, onCancel }: { account?: string; linkedBriefId?: string; briefId: string; projectId?: string; referenceImage?: string; onCancel: () => void }) {
  const { themeColors: c } = useTheme();
  const { user } = useUser();
  const inventory = useOwnedAttire();
  const [brief, setBrief] = useState<PlanningBrief>();
  const [review, setReview] = useState<ReferenceReview>();
  const [stage, setStage] = useState('loading');
  const [referenceRetry, setReferenceRetry] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<ReviewedComponent>();
  const [value, setValue] = useState<ComponentValue>();
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<ReferenceStep>();
  const [showBoxes, setShowBoxes] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState<string>();
  const [message, setMessage] = useState('');
  const [consentVisible, setConsentVisible] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
  const [learningConsent, setLearningConsent] = useState(false);
  const [pendingAction, setPendingAction] = useState<'confirm' | 'delete' | 'unlock' | 'pieceConfirm' | 'pieceRemove'>();
  const [reviewPiece, setReviewPiece] = useState<ReviewedComponent | null>(null);
  const consentSession = useRef<LocalAiConsentSession | null>(null);
  const consentLock = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const alive = useRef(true);
  const requestId = useRef(0);
  useEffect(() => {
    let active = true;
    alive.current = true;
    void (async () => {
      try {
        if (!account) throw new Error('Sign in to analyze a saved brief.');
        const found = linkedBriefId ? await planningBriefs.get(account, linkedBriefId) : undefined;
        if (!active || !alive.current) return;
        if (!found) { await beginConsent(); return; }
        const saved = await referenceReviews.load(account, briefId);
        if (!active || !alive.current) return;
        setBrief(found);
        if (found.reference_issue && !referenceReviewCurrent(found, saved)) {
          setReview(saved ?? newReview(briefId, '', null));
          setError(`Reference image unavailable (${found.reference_issue.kind}) for brief ${found.brief_id}. Previous confirmations are not applied. Continue manually to review and confirm components; the image record is preserved.`);
          setStage('failed'); return;
        }
        if (saved && !referenceReviewCurrent(found, saved)) {
          setMessage('Reference changed. Previous components and their source image are retained. Review and explicitly save or confirm the updated list.');
          setReview({ ...saved, confirmed: false, referenceImage: found.reference_image, manualReferenceKey: undefined,
            resultReferenceImage: saved.resultReferenceImage ?? saved.referenceImage,
            previousReferenceImages: [...new Set([...(saved.previousReferenceImages ?? []), saved.referenceImage])] });
          setStage('done'); return;
        }
        if (saved) { setReview(saved); setStage('done'); }
        else if (!found.reference_image && found.reference_mode === 'manual') { setReview(newReview(briefId, '', null)); setStage('done'); }
        else await beginConsent(found);
      } catch (e) { if (active && alive.current) { setError((e as Error).message); setStage('failed'); } }
    })();
    return () => { active = false; alive.current = false; requestId.current++; consentSession.current?.close(); controller.current?.abort(); };
  }, [account, briefId, linkedBriefId, referenceRetry]);

  const enterManual = () => {
    consentSession.current?.close(); setConsentVisible(false); setError('');
    setReview(brief?.reference_issue ? manualReferenceDraft(brief, review ?? newReview(briefId, '', null)) : newReview(briefId, brief?.reference_image ?? referenceImage ?? '', null)); setStage('done');
  };
  const missingBrief = () => {
    if (!alive.current) return;
    setConsentVisible(false);
    setError('This project has no valid saved brief link. Enter pieces manually, or return and link a saved brief before AI analysis.');
    setStage('failed');
  };
  const beginConsent = async (selected?: PlanningBrief) => {
    if (!account) throw new Error(CONSENT_TEXT.errors.account);
    consentSession.current?.close();
    const session = new LocalAiConsentSession(localAiConsent, account, {
      ask: () => { if (alive.current) { setConsentVisible(true); setStage('consent'); } },
      manual: () => {
        if (!alive.current) return;
        if (!selected) { missingBrief(); return; }
        setConsentVisible(false); setError('');
        setReview(newReview(briefId, selected.reference_image, null)); setStage('done');
      },
      upload: async () => { if (alive.current) { setConsentVisible(false); if (selected) await analyze(selected); else missingBrief(); } },
    });
    consentSession.current = session;
    await session.start();
  };
  const chooseConsent = async (choice: 'allowed' | 'declined') => {
    if (consentLock.current || !consentSession.current) return;
    consentLock.current = true; setConsentBusy(true); setError('');
    try { await consentSession.current.choose(choice); }
    catch (e) { if (alive.current) setError((e as Error).message); }
    finally { consentLock.current = false; if (alive.current) setConsentBusy(false); }
  };

  const analyze = async (selected: PlanningBrief) => {
    const id = ++requestId.current;
    controller.current?.abort(); controller.current = new AbortController();
    setError(''); setMessage(''); setStage('sending');
    try {
      const result = await extractReference(selected.reference_image, controller.current.signal, next => { if (alive.current && id === requestId.current) setStage(next); });
      if (!alive.current || id !== requestId.current) return;
      setReview(newReview(briefId, selected.reference_image, result)); setStage('done');
    } catch (e) { if (alive.current && id === requestId.current) { setError((e as Error).message); setStage('failed'); } }
  };
  const save = async (next: ReferenceReview, success: string): Promise<boolean> => {
    setBusy(true); setError(''); setMessage('');
    try {
      if (!account) throw new Error('Sign in to save components.');
      await referenceReviews.save(account, next);
      if (!alive.current) return false;
      setReview(next); setMessage(success); return true;
    } catch (e) { if (alive.current) setError(`Could not save components. ${(e as Error).message}`); return false; }
    finally { if (alive.current) setBusy(false); }
  };
  const confirmReviewedComponents = async () => {
    if (busy || !review?.components.length) return;
    if (!await save({ ...review, confirmed: true }, 'Components confirmed and saved.')) return;
    try {
      if (account && projectId) await updateProjectOutfit({ type: 'project', accountId: account, projectId }, outfit => ({ outfit: { ...outfit, showReferenceLook: true }, value: undefined }));
      setPendingAction(undefined); openModel();
    } catch (e) { setError(`Components were saved, but the reference look could not be enabled. ${(e as Error).message}`); }
  };
  const edit = (component: ReviewedComponent) => { setEditing(component); setValue({ ...component.value, colors: [...component.value.colors] }); setMessage(''); };
  const activeTab = tab ?? (review?.confirmed || preview ? 'model' : 'pieces');
  const warnings = review ? groupWarnings(review.components) : [];
  const working = ['loading', 'sending', 'analyzing'].includes(stage);
  const openModel = () => { setPreview(true); setTab('model'); };
  const field = (label: string, key: 'name' | 'material' | 'notes') => <><Text style={[styles.body, { color: c.text }]}>{label}</Text><TextInput accessibilityLabel={label} style={[styles.input, { borderColor: c.border, color: c.text }]} value={value?.[key]} onChangeText={text => setValue(previous => previous ? { ...previous, [key]: text } : previous)} /></>;
  return <View style={[styles.screen, { backgroundColor: c.background }]}>
    <ConfirmationModal visible={consentVisible} title={CONSENT_TEXT.local.title}
      message={error ? `${CONSENT_TEXT.local.body}\n\n${error}` : CONSENT_TEXT.local.body}
      confirmText={CONSENT_TEXT.local.allow} cancelText={CONSENT_TEXT.local.decline}
      scrollable stackedActions busy={consentBusy}
      onConfirm={() => { void chooseConsent('allowed'); }} onCancel={() => { void chooseConsent('declined'); }}>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={CONSENT_TEXT.learning.checkbox}
        accessibilityState={{ checked: learningConsent, disabled: consentBusy }} disabled={consentBusy}
        onPress={() => setLearningConsent(previous => !previous)} style={{ paddingVertical: 12 }}>
        <Text style={{ color: c.text }}>{learningConsent ? '☑' : '☐'} {CONSENT_TEXT.learning.checkbox}</Text>
      </TouchableOpacity>
      <Text style={{ color: c.textSecondary, marginBottom: 12 }}>{CONSENT_TEXT.learning.note}</Text>
    </ConfirmationModal>
    <View style={styles.header}>
      <Text style={[styles.caption, { color: c.textSecondary }]}>{working ? 'Step 02 · Analyze reference' : 'Step 03 · Component breakdown'}</Text>
      <Text style={[styles.heading, { color: c.text }]}>Reference components</Text>
      <StepTabs selected={activeTab} onChange={next => { setTab(next); if (next === 'model') setPreview(true); }} />
    </View>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {stage !== 'done' ? <Text accessibilityLiveRegion="polite" style={[styles.body, { color: c.text }]}>{stage === 'sending' ? 'Sending image…' : stage === 'analyzing' ? 'Analyzing…' : stage === 'failed' ? 'Analysis failed' : 'Loading saved brief…'}</Text> : null}
      {working ? <><ActivityIndicator color={c.primary} /><Button sentenceCase title="Cancel" variant="secondary" onPress={() => { requestId.current++; controller.current?.abort(); onCancel(); }} /></> : null}
      {error ? <Text accessibilityRole="alert" style={[styles.body, { color: c.error }]}>{error}</Text> : null}
      {message ? <Text accessibilityLiveRegion="polite" style={[styles.body, { color: c.success }]}>{message}</Text> : null}
      {stage === 'failed' ? <>{brief?.reference_issue ? <Button title="Retry image loading" onPress={() => { setError(''); setStage('loading'); setReferenceRetry(n => n + 1); }} /> : <Button sentenceCase title={CONSENT_TEXT.local.retry} onPress={() => { void beginConsent(brief).catch(e => { if (alive.current) setError((e as Error).message); }); }} />}<Button sentenceCase variant="secondary" title={brief?.reference_issue ? 'Continue manually' : 'Enter pieces manually'} onPress={enterManual} /></> : null}
      {stage === 'done' && review ? <>
        <View style={[styles.section, { display: activeTab === 'pieces' ? 'flex' : 'none' }]}>
          {review.costumeAnalysisHistory?.length && review.costumeAnalysisHistory[review.costumeAnalysisHistory.length - 1].referenceImage === review.referenceImage ? <CostumeOverview analysis={review.costumeAnalysisHistory[review.costumeAnalysisHistory.length - 1].analysis} /> : null}
          {brief?.reference_image ? <>
            <View style={{ width: '100%', aspectRatio: review.result ? review.result.image.width / review.result.image.height : 0.7, maxHeight: 470 }}>
              <Image accessibilityLabel="Reference picture" source={{ uri: brief.reference_image }} style={{ width: '100%', height: '100%', borderRadius: borderRadius.md }} resizeMode="stretch" />
              {showBoxes && (!review.resultReferenceImage || review.resultReferenceImage === review.referenceImage) ? review.components.map((component, i) => component.originalAI ? <View pointerEvents="none" key={component.id} style={{ position: 'absolute', left: `${component.originalAI.zone[0] * 100}%`, top: `${component.originalAI.zone[1] * 100}%`, width: `${(component.originalAI.zone[2] - component.originalAI.zone[0]) * 100}%`, height: `${(component.originalAI.zone[3] - component.originalAI.zone[1]) * 100}%`, borderWidth: selectedPiece === component.id ? 3 : 1, borderColor: c.primary }}><Text style={{ ...typography.caption, backgroundColor: c.surface, color: c.text, alignSelf: 'flex-start', paddingHorizontal: spacing.xs }}>{i + 1}</Text></View> : null) : null}
            </View>
            <View style={styles.switchRow}>
              <Text style={[styles.body, { color: c.text }]}>Show boxes</Text>
              <Switch accessibilityRole="switch" accessibilityLabel="Show boxes" hitSlop={spacing.sm} value={showBoxes} onValueChange={setShowBoxes} trackColor={{ false: c.toggleTrackOff, true: c.toggleTrackOn }} thumbColor={showBoxes ? c.toggleKnobOn : c.toggleKnobOff} />
            </View>
          </> : null}
          {warnings.length ? <Collapsible key={`warnings-${warnings.length}`} title={`Things to check (${warnings.length})`} initialExpanded={warnings.length <= 3}>
            {warnings.map(group => <Text key={group.text} style={[styles.body, { color: c.textSecondary }]}>{group.pieces.map(piece => piece[0].toUpperCase() + piece.slice(1)).join(', ')}: {group.text}</Text>)}
          </Collapsible> : null}
          {review.components.map((component, i) => {
            const notDetected = component.value.type === 'gloves' && !component.value.colors.length && !component.value.style;
            const band = component.costumeAI?.confidence ?? component.originalAI?.band ?? 'low';
            return <ReferenceCard key={component.id} selected={selectedPiece === component.id}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Select piece ${i + 1}: ${component.value.name}`} accessibilityState={{ selected: selectedPiece === component.id }} onPress={() => setSelectedPiece(component.id)} style={styles.section}>
                <View style={styles.cardHeading}>
                  <Text style={[styles.pieceName, { color: c.text }]}>{i + 1}. {presentPiece(component).name}</Text>
                  <StatusChip text={notDetected ? 'Not detected' : band === 'high' ? 'Looks right' : band === 'medium' ? 'Probably right' : 'Not sure'} tone={notDetected || band === 'low' ? 'warning' : band === 'high' ? 'success' : 'neutral'} />
                </View>
                {notDetected ? <Text style={[styles.body, { color: c.textSecondary }]}>Add from your items if the character wears them.</Text> : component.value.colors.length ? <View style={styles.wrap}>
                  {getColorSwatches(component.value.colors.map(hex => ({ hex, share: component.originalAI?.colors.find(color => color.hex === hex)?.share }))).map(({ hex, name }) => <View key={name} style={styles.swatchLabel}><Swatch hex={hex} name={name} /><Text style={[styles.body, { color: c.text }]}>about {name}</Text></View>)}
                </View> : <Text style={[styles.body, { color: c.textSecondary }]}>No target colors</Text>}
                <Text style={[styles.caption, { color: c.textSecondary }]}>{component.value.style ? `${component.value.style} · ` : ''}Plan: {component.value.plan[0].toUpperCase() + component.value.plan.slice(1)}</Text>
                <Text style={[styles.body, { color: c.textSecondary }]}>Category: {component.value.type} · {component.value.plan === 'own' ? 'Owned' : 'Missing'}</Text>
                <Text style={[styles.body, { color: c.textSecondary }]}>Material: {component.value.material || 'Not specified'}</Text>
                <Text style={[styles.body, { color: c.textSecondary }]}>Project tools: {brief?.available_tools?.length ? brief.available_tools.join(', ') : 'Not specified'}</Text>
                <Text style={[styles.caption, { color: c.textSecondary }]}>Review costs in Budget planning. No price is assumed here.</Text>
                <Text style={[styles.body, { color: c.textSecondary }]}>{component.value.notes || 'No description added.'}</Text>
              </TouchableOpacity>
              <PieceSearchSummary piece={component} characterName={brief?.character_name??''} />
              <Collapsible title="Details" framed={false}>
                {component.value.colors.length ? <Text style={[styles.caption, { color: c.textSecondary }]}>Colors: {component.value.colors.map(hex => getColorName(undefined, hex)).join(', ')}</Text> : null}
                <Text style={[styles.caption, { color: c.textSecondary }]}>Original: {component.originalAI?.type ?? component.value.name}{component.originalAI?.style ? ` · ${component.originalAI.style}` : ''}</Text>
                {component.value.notes ? <Text style={[styles.caption, { color: c.textSecondary }]}>{component.value.notes}</Text> : null}
              </Collapsible>
              {component.value.type === 'accessory' ? <Text style={[styles.caption, { color: c.textSecondary }]}>Not shown in 3D yet</Text> : null}
              <View style={styles.wrap}>
                <Button sentenceCase title="Confirm" onPress={() => { setReviewPiece(component); setPendingAction('pieceConfirm'); }} disabled={busy}/>
                <Button sentenceCase title="Edit" variant="secondary" onPress={() => edit(component)} disabled={busy}/>
                <Button sentenceCase title="Remove" variant="tertiary" onPress={() => { setReviewPiece(component); setPendingAction('pieceRemove'); }} disabled={busy}/>
              </View>
            </ReferenceCard>;
          })}
          {!review.components.length ? <Text style={[styles.body, { color: c.text }]}>No pieces yet. Add a missed piece to begin.</Text> : null}
        </View>
        <View style={{ display: activeTab === 'model' ? 'flex' : 'none' }}>
          {review.confirmed ? <OwnedOutfitPanel accountId={account} projectId={projectId ?? briefId} initialBody={user?.base_body_selection} items={inventory.items} inventoryLoaded={inventory.isLoaded} offline={inventory.isOffline} extractedOutfit={reviewTargets(review)} confirmedTargetColors={targetColorsBySlot(review)} referenceConfirmed confirmedReview={review} onReviewChange={setReview} /> : <Text style={[styles.body, { color: c.textSecondary }]}>Confirm your pieces in Check pieces to see the reference look on the model.</Text>}
        </View>
        <View style={[styles.section, { display: activeTab === 'learning' ? 'flex' : 'none' }]}>
          <Text style={[styles.body, { color: c.textSecondary }]}>{CONSENT_TEXT.learning.optional}</Text>
          <Collapsible title="Help improve the app">
          <FrameworkLearningPanel review={review} consent={learningConsent} onConsentChange={setLearningConsent} onMaterial={async (id, material) => save({ ...review, components: review.components.map(component => component.id === id ? correctComponent(component, { ...component.value, material }) : component) }, 'Material saved.')} />
          </Collapsible>
        </View>
      </> : null}
    </ScrollView>
    {stage === 'done' && review && activeTab === 'pieces' ? <View style={[styles.footer, { backgroundColor: c.surface, borderColor: c.border }]}>
      {!review.confirmed ? <>
        <Button sentenceCase title="Confirm all" disabled={busy || !review.components.length} onPress={() => setPendingAction('confirm')} />
        <Button sentenceCase title="Add missed piece" variant="secondary" onPress={() => edit(newComponent('accessory'))} disabled={busy} />
      </> : <>
        <Text style={[styles.caption, { color: c.textSecondary }]}>Confirmed and locked</Text>
        <Button sentenceCase title="See it on the model" onPress={openModel} />
        <Button sentenceCase title="Edit confirmed pieces" variant="secondary" disabled={busy} onPress={() => setPendingAction('unlock')} />
      </>}
    </View> : null}
    <EditSheet visible={!!editing} onClose={() => { if (!busy) setEditing(undefined); }}>
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.editorContent} keyboardShouldPersistTaps="handled">
        <Text style={[styles.heading, { color: c.text }]}>Step 04 · Edit piece</Text>
        {editing && value && review ? <>
          {field('Name', 'name')}
          <Text style={[styles.body, { color: c.text }]}>Piece type</Text>
          <View style={styles.wrap}>{componentTypes.map(type => <Button sentenceCase key={type} title={type} variant="secondary" style={{ backgroundColor: value.type === type ? c.primaryTint : c.surface }} onPress={() => setValue({ ...value, type, style: '' })} />)}</View>
          <Collapsible title="Colors and style (optional)" initialExpanded={false}>
          <Text style={[styles.body, { color: c.text }]}>Target colors (detected first)</Text>
          <View style={styles.wrap}>{[...new Set([...(editing.originalAI?.colors.map(color => color.hex) ?? []), ...palette.colors.map(color => color.hex)])].map(hex => <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={`Target color ${getColorName(undefined, hex)}`} accessibilityState={{ checked: value.colors.includes(hex) }} key={hex} onPress={() => setValue({ ...value, colors: value.colors.includes(hex) ? value.colors.filter(color => color !== hex) : [...value.colors, hex] })} style={{ backgroundColor: hex, minHeight: layout.tapTargetMin, padding: spacing.sm, borderWidth: value.colors.includes(hex) ? 4 : 1, borderColor: value.colors.includes(hex) ? c.primary : c.border }}><Text style={{ ...typography.caption, color: c.text, backgroundColor: c.surface }}>{getColorName(undefined, hex)}{value.colors.includes(hex) ? ' Selected' : ''}</Text></TouchableOpacity>)}</View>
          <Text style={[styles.body, { color: c.text }]}>Style</Text>
          <View style={styles.wrap}>{['', ...stylesFor(value.type)].map(style => <Button sentenceCase key={style} title={style || 'No style'} variant="secondary" style={{ backgroundColor: value.style === style ? c.primaryTint : c.surface }} onPress={() => setValue({ ...value, style })} />)}</View>
          </Collapsible>
          {editing.costumeAI ? <CostumePieceDetails piece={editing.costumeAI} onSelectMaterial={material => setValue({ ...value, material })} /> : null}
          {field('Material', 'material')}{field('Description and notes', 'notes')}
          <Text style={[styles.body, { color: c.textSecondary }]}>Use an owned piece, buy, make, alter or commission it. Review task changes separately.</Text>
          <View style={styles.wrap}>{(['own', 'buy', 'make','alter','commission'] as const).map(plan => <Button sentenceCase key={plan} title={SOURCE_LABELS[plan]} variant="secondary" style={{ backgroundColor: value.plan === plan ? c.primaryTint : c.surface }} onPress={() => setValue({ ...value, plan })} />)}</View>
          <Text style={[styles.body, { color: c.textSecondary }]}>Own it records your plan only. Wear items from your inventory in the preview.</Text>
          {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
          <Button sentenceCase title="Confirm piece" disabled={busy || !value.name.trim()} onPress={() => { const corrected = { ...correctComponent(editing, value), userApproved: true }; const exists = review.components.some(c => c.id === editing.id); void save({ ...review, confirmed: false, components: exists ? review.components.map(c => c.id === editing.id ? corrected : c) : [...review.components, corrected] }, 'Component saved.').then(ok => { if (ok) setEditing(undefined); }); }} />
          <Button sentenceCase title="Delete piece" variant="secondary" disabled={busy} onPress={() => setPendingAction('delete')} />
          <Button sentenceCase title="Cancel edit" variant="secondary" disabled={busy} onPress={() => setEditing(undefined)} />
        </> : null}
      </ScrollView>
    </EditSheet>
    <ConfirmationModal visible={!!pendingAction} title={pendingAction === 'pieceConfirm' ? 'Confirm this piece?' : pendingAction === 'delete' || pendingAction === 'pieceRemove' ? 'Remove this component?' : pendingAction === 'unlock' ? 'Edit confirmed components?' : 'Confirm your components?'}
      message={pendingAction === 'pieceConfirm' ? 'Save this reviewed piece? Confirm the full list before planning.' : pendingAction === 'delete' || pendingAction === 'pieceRemove' ? 'This piece will leave the current list. Its saved history is retained.' : pendingAction === 'unlock' ? 'Your list will return to review. Confirm it again when your edits are ready. Task changes still need a separate review.' : 'Save this reviewed component list? You can return to edit it later.'}
      confirmText={pendingAction === 'pieceConfirm' ? 'Confirm piece' : pendingAction === 'pieceRemove' ? 'Confirm remove' : pendingAction === 'delete' ? 'Remove component' : pendingAction === 'unlock' ? 'Continue editing' : 'Confirm components'} cancelText="Keep reviewing" busy={busy} stackedActions
      onCancel={() => setPendingAction(undefined)} onConfirm={() => {
        if (!review) return;
        if (pendingAction === 'pieceConfirm' && reviewPiece) void save({ ...review, components: review.components.map(piece => piece.id === reviewPiece.id ? { ...piece, userApproved: true } : piece) }, 'Piece confirmed and saved.').then(ok => { if (ok) { setReviewPiece(null); setPendingAction(undefined); } });
        else if (pendingAction === 'pieceRemove' && reviewPiece) void save({ ...review, confirmed: false, components: review.components.filter(piece => piece.id !== reviewPiece.id), deletedComponents: [...review.deletedComponents, reviewPiece] }, 'Piece removed.').then(ok => { if (ok) { setReviewPiece(null); setPendingAction(undefined); } });
        else if (pendingAction === 'delete' && editing) void save({ ...review, components: review.components.filter(c => c.id !== editing.id), deletedComponents: [...review.deletedComponents, editing] }, 'Component deleted.').then(ok => { if (ok) { setEditing(undefined); setPendingAction(undefined); } });
        else if (pendingAction === 'unlock') { setPreview(false); void save({ ...review, confirmed: false }, 'Component list unlocked for review.').then(ok => { if (ok) setPendingAction(undefined); }); }
        else if (pendingAction === 'confirm') void confirmReviewedComponents();
      }} />

  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, width: '100%', maxWidth: 480, alignSelf: 'center' },
  scroll: { flex: 1 },
  header: { padding: spacing.lg, gap: spacing.sm },
  content: { padding: spacing.lg, gap: spacing.lg },
  editorContent: { padding: spacing.xl, gap: spacing.lg, width: '100%', maxWidth: 480, alignSelf: 'center' },
  section: { gap: spacing.md, minHeight: layout.tapTargetMin },
  heading: { ...typography.h2 },
  body: { ...typography.body },
  caption: { ...typography.caption },
  pieceName: { ...typography.body, fontWeight: '600', flexGrow: 1, flexShrink: 1 },
  cardHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  swatchLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: layout.tapTargetMin },
  footer: { borderTopWidth: 1, padding: spacing.lg, gap: spacing.sm },
  input: { ...typography.body, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.md, minHeight: layout.tapTargetMin },
});
