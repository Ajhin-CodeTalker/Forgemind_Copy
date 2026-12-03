/** Shared by planning and dashboard; inventory and project records remain the source. */
import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { targetLook } from '../utils/targetLook';
import { ownedItemLabel } from '../utils/itemIdentity';
import { getColorName } from '../utils/colorNames';
import { Collapsible } from './reference/Collapsible';
import { ReferenceCard } from './reference/ReferenceCard';
import { SegmentedControl } from './reference/StepTabs';
import type { ReferenceReview } from '../types/referenceExtraction';
import { useProjects } from '../contexts/ProjectsContext';
import { planningBriefs } from '../services/PlanningBriefService';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { compareLooks } from '../utils/savedLooks';
import Preview3D from './Preview3D';
import PosePanel from './PosePanel';
import { Button } from './buttons/Button';
import { useOutfit } from '../hooks/useOutfit';
import { useTheme } from '../contexts/ThemeContext';
import type { BaseBodySelection } from '../constants/bodyType';
import type { OwnedAttire } from '../types/owned-attire';
import type { ExtractedOutfit, OutfitSlot } from '../types/extractedOutfit';
import { getSlotDefinitions, getSlotForItem, getColorFromName, getItemColor } from '../utils/outfitStore';
import { NOT_SHOWN_YET_SLOTS } from '../constants/slots';
import { borderRadius, layout, spacing, typography } from '../theme';
import { femaleDemoTemplates, maleDemoTemplates } from '../data/demoTemplates.generated';
import { matchInventoryTemplate, type MatchPiece } from '../utils/inventoryTemplateMatcher';
import { CrossPlatformImage } from './CrossPlatformImage';
import { getOwnedItemPhotoUri } from '../utils/photoUtils';
import { projectLook, referenceColor } from '../utils/projectLook';
import { ColorWheel } from './ColorWheel';
import { ItemCheck } from './ItemCheck';
import { readPhotoColor } from '../services/readPhotoColor';


interface Props {
  accountId?: string;
  projectId: string;
  items: OwnedAttire[];
  inventoryLoaded: boolean;
  offline?: boolean;
  initialBody?: BaseBodySelection;
  targetColors?: string[];
  extractedOutfit?: ExtractedOutfit;
  confirmedTargetColors?: Partial<Record<OutfitSlot, string[]>>;
  referenceConfirmed?: boolean;
  confirmedReview?: ReferenceReview;
  onReviewChange?: (review: ReferenceReview) => void;
  onInteractionChange?: (active: boolean) => void;
}

export function OwnedOutfitPanel(props: Props) {
  return <OwnedOutfitContent key={`${props.accountId}:${props.projectId}`} {...props} />;
}

function OwnedOutfitContent({ accountId, projectId, items, inventoryLoaded, offline, initialBody = 'female', targetColors = [], extractedOutfit, confirmedTargetColors, referenceConfirmed, confirmedReview, onReviewChange, onInteractionChange }: Props) {
  const { themeColors: c } = useTheme();
  const navigation = useNavigation<any>();
  const projectState = useProjects();
  const project = projectState.projects.find(p => p.project_id === projectId && p.user_id === accountId);
  const referenceId = project?.reference_brief_id ?? (project ? `project:${projectId}` : projectId);
  const [availableReferences, setAvailableReferences] = useState<{ id: string; name: string }[]>([]);
  const [savedReview, setSavedReview] = useState<ReferenceReview | null>(null);
  const [reviewError, setReviewError] = useState('');
  const [compareSlot, setCompareSlot] = useState<string | null>(null);
  const [compareView, setCompareView] = useState<'a' | 'b'>('a');
  const [lookName, setLookName] = useState('');
  useFocusEffect(useCallback(() => {
    let active = true;
    setSavedReview(null); setReviewError('');
    if (accountId) void referenceReviews.load(accountId, referenceId).then(value => {
      if (active) setSavedReview(value);
    }).catch(error => { if (active) setReviewError(`Saved reference could not be read. ${error.message}`); });
    if (accountId && project) void planningBriefs.list(accountId).then(async briefs => {
      const candidates = await Promise.all(briefs.map(async brief => {
        try { return (await referenceReviews.load(accountId, brief.brief_id))?.confirmed ? { id: brief.brief_id, name: brief.character_name } : null; }
        catch { return null; }
      }));
      if (active) setAvailableReferences(candidates.filter((value): value is { id: string; name: string } => value !== null));
    }).catch(() => { if (active) setAvailableReferences([]); });
    return () => { active = false; };
  }, [accountId, referenceId, confirmedReview, !!project]));
  const review = reviewError ? null : confirmedReview ?? savedReview;
  const targetPieces = useMemo(() => targetLook(review), [review]);
  const wearing = useOutfit(initialBody, projectId, accountId, items);
  const body = wearing.outfit?.body ?? initialBody;
  const targetOn = wearing.outfit?.showReferenceLook ?? false;
  const [pose, setPose] = useState({ arm: { left: false, right: false }, head: false });
  const [poseOpen, setPoseOpen] = useState(false);
  const [itemCheckOpen, setItemCheckOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'items' | 'reference'>('items');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [expandedReference, setExpandedReference] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const templateSelections = wearing.outfit?.templateSelections ?? {};
  const [templateError, setTemplateError] = useState('');
  const [swapSlot, setSwapSlot] = useState<string | null>(null);
  const reportTemplateError = useCallback((message: string) => setTemplateError(message), []);
  const catalog = body === 'female' ? femaleDemoTemplates : maleDemoTemplates;
  const automaticSelections = Object.fromEntries(Object.entries(wearing.outfit?.pieces ?? {}).flatMap(([slot, piece]) => {
    const item = piece.on && piece.itemId ? items.find(candidate => candidate.attire_id === piece.itemId) : undefined;
    if (!item) return [];
    const match = matchInventoryTemplate({ slot, type: item.auto_categorized_type, color: piece.color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, body);
    return match.slot ? [[match.slot, { itemId: item.attire_id, piece: { slot, type: item.auto_categorized_type, color: piece.color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, color: piece.color, template: undefined as string | undefined }]] : [];
  }));
  const suggestions = Object.entries({ ...automaticSelections, ...Object.fromEntries(Object.entries(templateSelections).filter(([, selection]) => selection.on !== false)) }).map(([slot, selected]) => {
    const match = matchInventoryTemplate(selected.piece, body);
    const key = selected.template && catalog.some(entry => `${entry.category}/${entry.id}` === selected.template) ? selected.template : match.template_key;
    return { slot, selected, match, entry: catalog.find(entry => `${entry.category}/${entry.id}` === key) };
  });
  const look = useMemo(() => projectLook(body, wearing.outfit, review, items, catalog), [body, wearing.outfit, review, items, catalog]);
  const renderedTemplates = look.entries;
  const wearTemplates = async (item: OwnedAttire) => {
    const hasPieces = item.kind === 'set' && !!item.pieces?.length;
    const incoming: MatchPiece[] = hasPieces ? (item.pieces ?? []).map(piece => ({ slot: piece.slot, type: piece.type, color: piece.colors[0], style: piece.style_tags.join(' ') })) : [{ type: item.auto_categorized_type, color: item.auto_categorized_color, style: `${item.original_input_text} ${item.auto_categorized_style}` }];
    
    // If it's a set with 0 pieces, treat as single item
    if (item.kind === 'set' && (!item.pieces || item.pieces.length === 0)) {
      incoming.push({ type: item.auto_categorized_type, color: item.auto_categorized_color, style: `${item.original_input_text} ${item.auto_categorized_style}` });
    }
    
    const next: typeof templateSelections = {};
    for (const piece of incoming) {
      const match = matchInventoryTemplate(piece, body);
      if (match.slot) next[match.slot] = { itemId: item.attire_id, piece, source: 'auto' };
    }
    if (!Object.keys(next).length) { setTemplateError('No 3D piece for this item yet.'); return; }
    setTemplateError('');
    setBusy(true);
    try {
      if (hasPieces || !getSlotForItem(item)) {
        await wearing.setTemplateSelections(current => { const result = { ...current }; for (const [slot, selection] of Object.entries(next)) result[slot] = result[slot]?.itemId === selection.itemId && result[slot]?.source === 'user' ? { ...result[slot], on: true } : selection; return result; });
      } else await wearing.wearItem(item);
      const uri = getOwnedItemPhotoUri(item.photo_urls?.[0]);
      if (!hasPieces && uri) {
        // Sample photo color and shape for all items unless user has manually set them
        const sampled = await Promise.race([readPhotoColor(uri).catch(() => null), new Promise<null>(resolve => setTimeout(() => resolve(null), 7000))]);
        if (sampled?.color || sampled?.cutout) {
          if (sampled.cutout?.topColor && sampled.cutout.bottomColor && getColorName(undefined, sampled.cutout.topColor) !== getColorName(undefined, sampled.cutout.bottomColor)) setMessage(`Photo colors: ${getColorName(undefined, sampled.cutout.topColor)} / ${getColorName(undefined, sampled.cutout.bottomColor)}. Second color not supported on this shape.`);
          // Re-match with cutout data for better template selection
          const rematched = Object.fromEntries(Object.entries(next).map(([slot, selection]) => {
            const betterMatch = matchInventoryTemplate({ ...selection.piece, cutout: sampled.cutout ?? undefined }, body);
            return [slot, { ...selection, color: sampled.color ?? selection.color, piece: { ...selection.piece, cutout: sampled.cutout ?? undefined } }];
          }));
          await wearing.setTemplateSelections(current => {
            const result = { ...current };
            for (const [slot, selection] of Object.entries(rematched)) {
              const saved = Object.entries(wearing.outfit?.itemSelections ?? {}).some(([key, value]) => key === `${item.attire_id}:${slot}` && value.source === 'user');
              if (!saved && (result[slot]?.source !== 'user' || result[slot]?.itemId !== item.attire_id)) {
                const betterTemplate = matchInventoryTemplate(selection.piece, body);
                result[slot] = { ...selection, template: betterTemplate.template_key ?? result[slot]?.template, color: selection.color, source: 'auto', on: true };
              }
            }
            return result;
          });
        }
      }
    } catch (error) { setTemplateError(`Outfit could not be saved: ${(error as Error).message}`); }
    finally { setBusy(false); }
  };
  const [actionError, setActionError] = useState('');
  const pieces = wearing.outfit?.pieces ?? {};
  const enabled = useMemo(() => new Set(Object.entries(pieces).filter(([, p]) => p.on && !!p.itemId).map(([id]) => id)), [wearing.outfit]);
  const colors = useMemo(() => new Map(Object.entries(pieces).map(([id, p]) => [id, p.color])), [wearing.outfit]);
  const stylesBySlot = useMemo(() => new Map(Object.entries(pieces).map(([id, p]) => [id, p.style ?? {}])), [wearing.outfit]);
  const ghosts = useMemo(() => new Set(compareSlot && compareView === 'b' && !enabled.has(compareSlot) ? [compareSlot] : []), [compareSlot, compareView, enabled]);
  const comparison = wearing.outfit ? compareLooks(wearing.outfit, new Set(items.map(item => item.attire_id)), compareSlot ?? undefined) : null;
  const displayEnabled = useMemo(() => {
    if (targetOn && review?.confirmed) {
      // When target look is ON: show owned items + target pieces as solid (not ghosts)
      return new Set([...enabled, ...targetPieces.filter(p => !enabled.has(p.id)).map(p => p.id)]);
    }
    // When target is OFF or in compare mode: show only enabled + ghosts
    return new Set([...enabled, ...ghosts]);
  }, [enabled, ghosts, targetOn, targetPieces, review]);
  const displayColors = useMemo(() => {
    const map = new Map(colors);
    // Add target colors for pieces not owned
    targetPieces.filter(p => (targetOn && review?.confirmed) || ghosts.has(p.id)).forEach(p => {
      if (!enabled.has(p.id)) map.set(p.id, p.color);
    });
    return map;
  }, [colors, targetPieces, ghosts, enabled, targetOn, review]);
  const displayStyles = useMemo(() => {
    const map = new Map(stylesBySlot);
    // Add target styles for pieces not owned
    targetPieces.filter(p => (targetOn && review?.confirmed) || ghosts.has(p.id)).forEach(p => {
      if (!enabled.has(p.id)) map.set(p.id, p.style);
    });
    return map;
  }, [stylesBySlot, targetPieces, ghosts, enabled, targetOn, review]);
  const targets = useMemo(() => Object.fromEntries(getSlotDefinitions().map(slot => {
    const extracted = extractedOutfit?.slots[slot.id as OutfitSlot];
    return [slot.id, confirmedTargetColors ? confirmedTargetColors[slot.id as OutfitSlot] ?? [] : extracted?.present && extracted.color ? [getColorFromName(extracted.color) ?? extracted.color] : targetColors];
  })), [extractedOutfit, targetColors, confirmedTargetColors]);
  const unsupported = items.filter(item => !getSlotForItem(item));
  const run = async (action: () => Promise<unknown>, success?: string) => {
    setBusy(true); setMessage(''); setActionError('');
    try {
      const result = await action();
      setMessage(typeof result === 'string' ? result : success ?? 'Outfit updated.');
    } catch (error) { setActionError((error as Error).message); }
    finally { setBusy(false); }
  };
  const disabled = busy || !accountId || !inventoryLoaded || wearing.isLoading || !!wearing.error;
  const unsupportedNames = [
    ...(review?.confirmed ? review.components.filter(component => component.value.type === 'accessory').map(component => component.value.name) : referenceConfirmed ? extractedOutfit?.unmapped ?? [] : []),
    ...unsupported.map(item => item.original_input_text || item.auto_categorized_type),
  ];
  const otherCount = unsupportedNames.filter(name => name.trim().toLowerCase() === 'other').length;
  const notShownNames = [...new Map([...NOT_SHOWN_YET_SLOTS, ...unsupportedNames.filter(name => name.trim().toLowerCase() !== 'other')]
    .map(name => [name.trim().toLowerCase(), name.trim()[0]?.toUpperCase() + name.trim().slice(1)])).values()];
  return <View style={[styles.panel, { backgroundColor: c.background }]}>
    <View style={styles.viewer}>
      <Preview3D bodyType={body} demoMode demoEntries={renderedTemplates} onTestError={reportTemplateError} testPose={pose} />
    </View>
    <SegmentedControl label="Body shape" selected={body} options={[{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }]} onChange={next => { void wearing.setBody(next as BaseBodySelection); setPose({ arm: { left: false, right: false }, head: false }); }} />
    <Button title={poseOpen ? 'Close Pose' : 'Pose'} variant="secondary" onPress={() => setPoseOpen(value => !value)} />
    {poseOpen ? <PosePanel pose={pose} bodyType={body} onPoseChange={(action, arm) => setPose(previous => {
      if (action === 'reset') return { arm: { left: false, right: false }, head: false };
      if (action === 'turn') return { ...previous, head: !previous.head };
      return arm ? { ...previous, arm: { ...previous.arm, [arm]: action === 'raise' } } : previous;
    })} /> : null}
    <TouchableOpacity accessibilityRole="switch" accessibilityLabel="Show reference look" accessibilityState={{ checked: !!review?.confirmed && targetOn, disabled: !review?.confirmed }} disabled={!review?.confirmed} onPress={() => { void run(() => wearing.setReferenceLook(!targetOn)); }} style={[styles.switchRow, { borderColor: c.border }]}>
      <Text style={[styles.body, { color: c.text, flex: 1 }]}>Show reference look</Text>
      <Text style={[styles.body, { color: c.textSecondary }]}>{review?.confirmed && targetOn ? 'On' : 'Off'}</Text>
    </TouchableOpacity>
    <Text style={[styles.caption, { color: c.textSecondary }]}>Pieces are close matches in the right colours, not exact copies.</Text>
    <Text style={[styles.caption, { color: c.textSecondary }]}>Drag to rotate. Pinch to zoom.</Text>
    {reviewError ? <Text accessibilityRole="alert" style={[styles.body, { color: c.error }]}>{reviewError}</Text> : null}
    {wearing.isLoading || !inventoryLoaded ? <ActivityIndicator color={c.primary} /> : null}
    {wearing.error || actionError ? <>
      <Text accessibilityRole="alert" style={[styles.body, { color: c.error }]}>{wearing.error || actionError}</Text>
      <Button sentenceCase title="Retry loading outfit" variant="secondary" onPress={wearing.reload} />
    </> : null}
    {message ? <Text accessibilityLiveRegion="polite" style={[styles.body, { color: c.success }]}>{message.replace(/\bslot\b/g, 'piece')}</Text> : null}
    {offline ? <Text style={[styles.caption, { color: c.textSecondary }]}>Showing your cached inventory.</Text> : null}
    {inventoryLoaded && items.length === 0 ? <Text style={[styles.body, { color: c.text }]}>You have no items yet. Add some in My Items.</Text> : null}
﻿    <SegmentedControl label="Outfit" selected={tab} options={[{ id: 'items', label: 'My items' }, { id: 'reference', label: 'Reference look' }]} onChange={value => setTab(value as 'items' | 'reference')} />
    {tab === 'items' ? <View style={styles.group}>
      <Text style={[styles.label, { color: c.text }]}>Worn now</Text>
      <View style={styles.row}>{[['wig','Hair'], ['top','Top'], ['bottom','Bottom'], ['shoes','Shoes'], ['accessory','Accessory']].map(([slot, label]) => {
        const wornItem = items.find(item => pieces[slot]?.on && pieces[slot]?.itemId === item.attire_id) ?? items.find(item => suggestions.some(s => s.selected.itemId === item.attire_id && (s.slot === slot || slot === 'wig' && s.slot === 'hair' || slot === 'shoes' && s.slot === 'feet' || slot === 'accessory' && ['hands','prop','band'].includes(s.slot))));
        return <View key={slot} style={{ borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 6, minHeight: 44, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Filter ${label}`} onPress={() => setFilter(slot)} style={{ minHeight: 44, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 4 }}><Text style={{ color: c.text }}>{label}</Text>{wornItem ? <CrossPlatformImage uri={getOwnedItemPhotoUri(wornItem.photo_urls?.[0])} style={{ width: 28, height: 28, borderRadius: 5 }} /> : <Text style={{ color: c.textSecondary }}>Empty</Text>}</TouchableOpacity>
          {wornItem ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Remove ${label}`} onPress={() => { void (async () => { await wearing.setTemplateSelections(current => Object.fromEntries(Object.entries(current).map(([key, selection]) => [key, selection.itemId === wornItem.attire_id ? { ...selection, on: false } : selection]))); for (const [key, piece] of Object.entries(pieces)) if (piece.on && piece.itemId === wornItem.attire_id) await wearing.togglePiece(key, false); })(); }} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: c.text }}>×</Text></TouchableOpacity> : null}
        </View>;
      })}</View>
      <Text style={[styles.label, { color: c.text }]}>Wear from my items</Text>
      <TextInput accessibilityLabel="Search my items" value={search} onChangeText={setSearch} placeholder="Search my items" placeholderTextColor={c.textSecondary} style={[styles.input, { color: c.text, borderColor: c.border }]} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{[['all','All'],['wig','Hair'],['top','Top'],['bottom','Bottom'],['shoes','Shoes'],['accessory','Accessory']].map(([id,label]) => <TouchableOpacity key={id} accessibilityRole="button" accessibilityState={{ selected: filter === id }} onPress={() => setFilter(id)} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 18, borderWidth: 1, borderColor: c.border, backgroundColor: filter === id ? c.primaryTint : c.surface }}><Text style={{ color: c.text }}>{label}</Text></TouchableOpacity>)}</ScrollView>
      {(() => {
        const slotFor = (item: OwnedAttire) => { const slot = getSlotForItem(item); if (slot === 'gloves' || (!slot && item.auto_categorized_type === 'accessory')) return 'accessory'; return slot; };
        const shown = items.filter(item => (filter === 'all' || slotFor(item) === filter || filter === 'gloves' && getSlotForItem(item) === 'gloves') && ownedItemLabel(item).toLowerCase().includes(search.trim().toLowerCase()));
        return <><Text style={{ color: c.textSecondary }}>Showing {shown.length} of {items.length} items</Text><ScrollView nestedScrollEnabled style={{ maxHeight: 500 }} keyboardShouldPersistTaps="handled">{shown.map(item => {
          const worn = suggestions.some(suggestion => suggestion.selected.itemId === item.attire_id) || Object.values(pieces).some(piece => piece.on && piece.itemId === item.attire_id);
          const match = matchInventoryTemplate({ type: item.auto_categorized_type, color: item.auto_categorized_color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, body);
          const preference = Object.entries(wearing.outfit?.itemSelections ?? {}).find(([, value]) => value.itemId === item.attire_id);
          const savedEntry = preference?.[1].template ? catalog.find(option => `${option.category}/${option.id}` === preference[1].template) : undefined;
          const supported = !!match.template_key || !!savedEntry;
          const saved = suggestions.find(s => s.selected.itemId === item.attire_id);
          const slot = saved?.slot ?? (preference ? preference[0].slice(`${item.attire_id}:`.length) : match.slot);
          const selected = saved?.selected ?? preference?.[1] ?? (slot ? { itemId: item.attire_id, piece: { type: item.auto_categorized_type, color: item.auto_categorized_color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, color: match.color } : null);
          const entry = saved?.entry ?? savedEntry ?? catalog.find(candidate => `${candidate.category}/${candidate.id}` === match.template_key);
          const options = (match.alternatives ?? []).map(key => catalog.find(candidate => `${candidate.category}/${candidate.id}` === key)).filter((option): option is typeof catalog[number] => !!option);
          return <View key={item.attire_id} style={{ borderWidth: 1, borderColor: c.border, borderRadius: 8, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 72, gap: 8, padding: 8 }}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Details for ${ownedItemLabel(item)}`} onPress={() => setExpandedItem(expandedItem === item.attire_id ? null : item.attire_id)} style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <CrossPlatformImage uri={getOwnedItemPhotoUri(item.photo_urls?.[0])} resizeMode="cover" style={{ width: 56, height: 56, borderRadius: 8 }} fallbackIcon={<View style={{ width: 56, height: 56, justifyContent: 'center', alignItems: 'center', backgroundColor: c.surface }}><Text style={{ color: c.textSecondary, fontSize: 10 }}>Photo missing</Text></View>} />
                <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: c.text }}>{ownedItemLabel(item)}</Text><Text numberOfLines={2} style={{ color: c.textSecondary, flexShrink: 1 }}>{!supported ? (match.reasons[0] ?? 'Not wearable yet') : worn ? 'On the model' : 'Not worn'}</Text></View>
              </TouchableOpacity>
              <Button sentenceCase title={worn ? 'Remove' : 'Wear'} variant="secondary" disabled={disabled || (!supported && !worn)} onPress={() => { if (!worn) wearTemplates(item); else void (async () => { await wearing.setTemplateSelections(current => Object.fromEntries(Object.entries(current).map(([key, selection]) => [key, selection.itemId === item.attire_id ? { ...selection, on: false } : selection]))); for (const [key, piece] of Object.entries(pieces)) if (piece.on && piece.itemId === item.attire_id) await wearing.togglePiece(key, false); })(); }} />
            </View>
            {expandedItem === item.attire_id ? <View style={{ padding: 12, gap: 8 }}>
              <Text style={{ color: c.text }}>Close match: {entry?.id.replace(/_/g, ' ') ?? 'No 3D shape yet'} · {match.tier === 'close' ? 'Close' : 'Suggested'} · {slot && templateSelections[slot]?.source === 'user' ? 'Changed by you' : 'Auto'}</Text>
              <Text style={{ color: c.textSecondary }}>Color: {getColorName(undefined, selected?.color ?? match.color)}</Text>
              {!getItemColor(item.auto_categorized_color, item.original_input_text || '') ? <Text style={{ color: c.textSecondary }}>Color not read. Using gray.</Text> : null}
              {slot && selected && entry ? <>
                <TouchableOpacity accessibilityRole="button" onPress={() => setSwapSlot(swapSlot === slot ? null : slot)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: c.primary }}>Not right? Change</Text></TouchableOpacity>
                {swapSlot === slot ? options.slice(0, 3).map(option => <Button key={option.id} title={option.id.replace(/_/g, ' ')} variant="secondary" onPress={() => { void wearing.setTemplateSelections(current => ({ ...current, [slot]: { ...selected, ...current[slot], template: `${option.category}/${option.id}`, source: 'user', on: worn } })); setSwapSlot(null); }} />) : null}
                <ColorWheel color={selected.color ?? match.color} onInteractionChange={onInteractionChange} onDone={() => setExpandedItem(null)} onReset={() => { void wearing.setTemplateSelections(current => ({ ...current, [slot]: { ...selected, ...current[slot], color: match.color, source: 'user', on: worn } })); }} onChange={color => { void wearing.setTemplateSelections(current => ({ ...current, [slot]: { ...selected, ...current[slot], color, source: 'user', on: worn } })); }} />
              </> : null}
            </View> : null}
          </View>;
        })}</ScrollView></>;
      })()}
    </View> : <View style={styles.group}>
      {!review?.confirmed ? <Text style={{ color: c.textSecondary }}>Confirm your reference pieces to show the reference look.</Text> : null}
      {review?.confirmed && !review.components.some(component => component.value.type === 'gloves' && (component.value.colors.length || component.value.style)) ? <View><Text style={{ color: c.textSecondary }}>Gloves: not detected in the reference</Text><Button title="Add from my items" variant="secondary" onPress={() => { setTab('items'); setFilter('gloves'); }} /></View> : null}
      {review?.confirmed ? review.components.map(component => {
        const match = matchInventoryTemplate({ slot: component.value.type, type: component.value.type, color: referenceColor(component.value.colors[0] ?? component.costumeAI?.primary_color), style: `${component.value.name} ${component.value.style}` }, body);
        const choice = wearing.outfit?.referenceSelections?.[component.id];
        const entry = catalog.find(option => `${option.category}/${option.id}` === (choice?.template ?? match.template_key));
        const options = (match.alternatives ?? []).map(key => catalog.find(option => `${option.category}/${option.id}` === key)).filter((option): option is typeof catalog[number] => !!option);
        const color = choice?.color ?? match.color; const id = `reference:${component.id}`;
        return <ReferenceCard key={id}><TouchableOpacity accessibilityRole="button" onPress={() => setExpandedReference(expandedReference === id ? null : id)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: c.text }}>{component.value.name} · {entry?.id.replace(/_/g, ' ') ?? 'No 3D shape yet'}</Text><Text style={{ color: c.textSecondary }}>{getColorName(undefined, color)} · {match.tier === 'close' ? 'Close' : 'Suggested'} · {choice ? 'Changed by you' : 'Auto'}</Text></TouchableOpacity>
          {expandedReference === id ? <><TouchableOpacity accessibilityRole="button" onPress={() => setSwapSlot(swapSlot === id ? null : id)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: c.primary }}>Not right? Change</Text></TouchableOpacity>{swapSlot === id ? options.slice(0, 3).map(option => <Button key={option.id} title={option.id.replace(/_/g, ' ')} variant="secondary" onPress={() => { void wearing.setReferenceSelection(component.id, { template: `${option.category}/${option.id}` }); setSwapSlot(null); }} />) : null}<ColorWheel color={color} onInteractionChange={onInteractionChange} onDone={() => setExpandedReference(null)} onReset={() => { void wearing.setReferenceSelection(component.id, { color: match.color }); }} onChange={next => { void wearing.setReferenceSelection(component.id, { color: next }); }} /></> : null}
        </ReferenceCard>;
      }) : null}
    </View>}
    {templateError ? <Text accessibilityRole="alert" style={{ color: c.error }}>{templateError}</Text> : null}
    <Collapsible title="More tools">
      <Button title={itemCheckOpen ? 'Close item check' : 'Item check'} variant="secondary" onPress={() => setItemCheckOpen(value => !value)} />
      {itemCheckOpen ? <ItemCheck items={items} body={body} /> : null}
      {review?.confirmed ? <View style={styles.group}>
        <Text style={[styles.label, { color: c.text }]}>Compare with a missing piece</Text>
        <Text style={[styles.body, { color: c.textSecondary }]}>Before: what you wear now. After: adds the reference piece.</Text>
        <View style={styles.row}>{targetPieces.filter(piece => !enabled.has(piece.id)).map(piece => <Button sentenceCase key={piece.id} title={piece.label ?? piece.id} variant="secondary" style={styles.smallButton} onPress={() => { setCompareSlot(piece.id); setCompareView('b'); }} />)}</View>
        {compareSlot && comparison ? <>
          <Text testID="compare-a" style={[styles.caption, { color: c.text }]}>Before: {comparison.a.count} of 5 pieces ({comparison.a.percent}%)</Text>
          <Text testID="compare-b" style={[styles.caption, { color: c.text }]}>After: {comparison.b.count} of 5 pieces ({comparison.b.percent}%) with {targetPieces.find(piece => piece.id === compareSlot)?.label}</Text>
          <SegmentedControl label="Compare views" selected={compareView} options={[{ id: 'a', label: 'Before' }, { id: 'b', label: 'After' }]} onChange={next => setCompareView(next as 'a' | 'b')} />
          <Button sentenceCase title="Keep after view" variant="secondary" onPress={() => { setCompareView('b'); setMessage('Preview kept. Your items, budget and readiness are unchanged.'); }} />
          <Button sentenceCase title="Keep before view" variant="secondary" onPress={() => { setCompareSlot(null); void wearing.setReferenceLook(false); }} />
        </> : null}
      </View> : <View style={styles.group}>
        <Text style={[styles.body, { color: c.textSecondary }]}>Confirm your reference pieces to show a reference look.</Text>
        <Button sentenceCase title="Back to analyze" variant="secondary" onPress={() => { void run(async () => {
          if (!accountId) throw new Error('Sign in to analyze a saved brief.');
          const exists = (await planningBriefs.list(accountId)).some(brief => brief.brief_id === referenceId);
          navigation.navigate('Projects', { screen: 'PlanningBrief', params: exists ? { briefId: referenceId } : undefined });
        }); }} />
      </View>}
      <Text style={[styles.label, { color: c.text }]}>Saved looks</Text>
      <Text style={[styles.caption, { color: c.textSecondary }]}>Saved per project.</Text>
      <TextInput accessibilityLabel="Look name" value={lookName} onChangeText={setLookName} placeholder="Con day look" placeholderTextColor={c.textSecondary} style={[styles.input, { color: c.text, borderColor: c.border }]} />
      <Button sentenceCase title="Save current look" disabled={disabled} onPress={() => { void run(() => wearing.saveLook(lookName), 'Look saved.'); }} />
      {(wearing.outfit?.savedLooks ?? []).map(look => <View key={look.id} style={styles.group}>
        <Button sentenceCase title={`Switch to ${look.name}`} disabled={disabled} variant="secondary" onPress={() => { void run(() => wearing.switchLook(look.id), `Switched to ${look.name}.`); }} />
        {Object.values(look.pieces).some(piece => piece.itemId && !items.some(item => item.attire_id === piece.itemId)) ? <Text style={[styles.caption, { color: c.textSecondary }]}>An item in {look.name} was deleted from inventory. Its place will be empty.</Text> : null}
      </View>)}
      <Button sentenceCase title="Undo" variant="secondary" disabled={disabled || !wearing.outfit?.history?.length} onPress={() => { void run(wearing.undo, 'Outfit change undone.'); }} />
      <Button sentenceCase title="Wear full costume" variant="secondary" disabled={disabled} onPress={() => { void run(wearing.wearFull, 'Your available inventory pieces are now shown.'); }} />
      <Button sentenceCase title="Remove all" variant="secondary" disabled={disabled} onPress={() => { void run(wearing.removeAll, 'All pieces removed.'); }} />
      {project && availableReferences.length ? <View style={styles.group}>
        <Text style={[styles.label, { color: c.text }]}>Reference for this project</Text>
        {availableReferences.map(reference => <Button sentenceCase key={reference.id} title={`Use reference: ${reference.name}`} variant="secondary" disabled={reference.id === project.reference_brief_id} onPress={() => projectState.setReferenceBrief(projectId, reference.id)} />)}
        {projectState.storageError ? <Text accessibilityRole="alert" style={[styles.body, { color: c.error }]}>{projectState.storageError}</Text> : null}
      </View> : null}
    </Collapsible>
    <ReferenceCard>
      <Text style={[styles.label, { color: c.text }]}>Not shown in 3D yet</Text>
      <Text style={[styles.body, { color: c.textSecondary }]}>{notShownNames.join(', ')}{otherCount ? ` and ${otherCount} other items` : ''}. These still count in the checklist and budget.</Text>
    </ReferenceCard>
  </View>;
}

const styles = StyleSheet.create({
  panel: { gap: spacing.md, minWidth: 0 },
  viewer: { height: 480, width: '100%', minWidth: 0, overflow: 'hidden', borderRadius: borderRadius.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  group: { gap: spacing.sm },
  body: { ...typography.body },
  caption: { ...typography.caption },
  label: { ...typography.body, fontWeight: '600' },
  pieceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pieceSummary: { flex: 1, minWidth: 0, minHeight: layout.tapTargetMin, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  smallButton: { minHeight: layout.tapTargetMin, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  switchRow: { minHeight: layout.tapTargetMin, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  item: { minHeight: layout.tapTargetMin, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.md, gap: spacing.sm, flexDirection: 'row', alignItems: 'center' },
  photo: { width: layout.tapTargetMin, height: layout.tapTargetMin, borderRadius: borderRadius.sm },
  input: { ...typography.body, minHeight: layout.tapTargetMin, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm },
});
