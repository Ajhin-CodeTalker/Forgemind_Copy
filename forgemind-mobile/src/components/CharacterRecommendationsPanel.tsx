import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { Button, ConfirmationModal } from './index';
import { useProjects } from '../contexts/ProjectsContext';
import { useUserCharacters } from '../contexts/UserCharactersContext';
import { variantSpecifications } from '../data/variantSpecifications';
import { rankCharacters } from '../utils/characterRecommendations';
import { MAX_CARDS } from '../utils/budgetGuidance';
import type { SharedProjectContext } from '../utils/sharedProjectContext';

export function CharacterRecommendationsPanel({ context, onBrief, onReview }: { context: SharedProjectContext; onBrief: () => void; onReview: () => void }) {
  const { themeColors: c } = useTheme();
  const { setProjectCustomCharacter } = useProjects();
  const { characters, addCharacter } = useUserCharacters();
  const [query, setQuery] = useState(''), [all, setAll] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<ReturnType<typeof rankCharacters>[number] | null>(null);
  const ranked = useMemo(() => rankCharacters(context, variantSpecifications, query), [context.revision, query]);
  return <View style={{ gap: 12 }}>
    <Text style={{ color: c.text, fontSize: 22, fontWeight: '700' }}>Find a character that fits your resources</Text>
    <Text style={{ color: c.textSecondary }}>Match your confirmed pieces with the local catalog.</Text>
    <Text style={{ color: c.textSecondary, alignSelf: 'flex-start', padding: 8, borderRadius: 12, backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}>{new Set(variantSpecifications.map(v => v.characterName)).size} characters in catalog</Text>
    <Text style={{color:c.text}}>Current selection: {context.selected_character?.name??context.briefing?.character_name??'not selected'}. Your stated brief and reference are preserved when you review alternatives.</Text>
    <TextInput accessibilityLabel="Search character recommendations" placeholder="Character, variant, style or description" placeholderTextColor={c.textSecondary} value={query} onChangeText={setQuery} style={{ color: c.text, padding: 14, borderColor: c.border, borderWidth: 1, borderRadius: 12 }} />
    <View style={{ gap: 12, width: '100%' }}><Button sentenceCase fullWidth title="Edit name, description or image" variant="secondary" onPress={onBrief} /><Button sentenceCase fullWidth title="Review image and customize pieces" variant="secondary" onPress={onReview} /></View>
    {!ranked.length ? <View style={{ padding: 18, borderRadius: 18, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, alignItems: 'center', gap: 12 }}>
      <View style={{ padding: 16, borderRadius: 40, backgroundColor: c.background }}><Ionicons name="search-outline" size={28} color={c.primary}/></View>
      <Text style={{color:c.text,fontSize:18,fontWeight:'700'}}>No catalog match</Text>
      <Text style={{color:c.textSecondary,textAlign:'center'}}>Try a different search, or add your costume pieces yourself.</Text>
      <Button sentenceCase fullWidth title="Add pieces myself" variant="secondary" onPress={onReview}/>
    </View> : null}
    {ranked.slice(0, all ? ranked.length : MAX_CARDS).map(r => <View key={r.id} style={{ padding: 18, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, borderRadius: 18, gap: 8 }}>
      <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{r.character} · {r.variant}</Text>
      <Text style={{ color: c.primary }}>{r.score}/100 rule score · {r.difficulty} · Deadline: {r.deadline_status.replace(/_/g, ' ')}</Text>
      <Text style={{ color: c.textSecondary }}>{r.estimated_cost?`Observed BUY listing: PHP ${(r.estimated_cost.min_centavos/100).toFixed(2)}–${(r.estimated_cost.max_centavos/100).toFixed(2)}; complete delivered cost unknown.`:'Complete cost: Unknown. Check current supplier quotes before choosing this costume.'} Catalog estimate: {r.estimated_days} calendar days; check this against your own available time</Text>
      {r.evidence.price?<Text selectable style={{color:c.textSecondary}}>Price source: {r.evidence.price.source_url} · Accessed {r.evidence.price.verified_on}. {r.evidence.price.limitation} {r.evidence.price_applies?'':'To compare this option, include “buy costume” in project preferences.'}</Text>:null}
      {r.evidence.tools?<Text selectable style={{color:c.textSecondary}}>Tool source: {r.evidence.tools.source_url} · Accessed {r.evidence.tools.verified_on}. {r.evidence.tools.limitation} {r.evidence.tools_apply?'':'Include “make eva foam” in project preferences only if you choose that construction workflow.'}</Text>:null}
      {r.reasons.map(reason => <Text key={reason} style={{ color: c.text }}>{reason}</Text>)}
      {r.resources.map((resource, i) => <View key={i}><Text style={{ color: c.textSecondary }}>{resource.component} · {resource.status.replace(/_/g, ' ')} · {resource.reason}</Text>{resource.component_note?<Text style={{color:c.textSecondary}}>{resource.component_note}</Text>:null}</View>)}
      {r.alternatives.map(text => <Text key={text} style={{ color: c.text }}>{text}</Text>)}
      <Button sentenceCase title="Review character selection" onPress={() => setSelected(r)} />
    </View>)}
    {ranked.length > MAX_CARDS ? <Button sentenceCase title={all ? 'Show fewer' : `See all (${ranked.length})`} variant="tertiary" onPress={() => setAll(v => !v)} /> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
    <ConfirmationModal visible={!!selected} title="Use this character?" message={`Select ${selected?.character} — ${selected?.variant}? This changes your project character only after approval. Existing brief text, image, components, expenses and tasks remain for you to review.`} busy={busy} onCancel={() => setSelected(null)} onConfirm={() => {
      if (!selected || busy) return; setBusy(true); setError('');
      void (async () => { try {
        const existing = characters.find(x => x.name === selected.character && x.variant === selected.variant);
        const saved = existing ?? await addCharacter({ name: selected.character, series: '', variant: selected.variant, targetColors: [], styleTags: [] });
        setProjectCustomCharacter(context.project.project_id, saved.id, saved.name, saved.series, saved.referencePhotoUrl); setSelected(null);
      } catch (e) { setError((e as Error).message); } finally { setBusy(false); } })();
    }} />
  </View>;
}
