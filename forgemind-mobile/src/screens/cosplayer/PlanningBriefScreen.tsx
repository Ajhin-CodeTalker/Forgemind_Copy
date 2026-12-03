import { prepareReferenceImage } from '../../services/ReferenceImageService';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components';
import { PlanningSection } from '../../components/projects/PlanningSection';
import { PhotoOutfitCard } from '../../components/PhotoOutfitCard';
import { DateInput } from '../../components/inputs/DateInput';
import { useUser } from '../../contexts/UserContext';
import { useTheme } from '../../contexts/ThemeContext';
import { planningBriefs } from '../../services/PlanningBriefService';
import { useProjects } from '../../contexts/ProjectsContext';
import { createProject } from '../../utils/projectUpdates';
import type { Project } from '../../types/projects';
import type { PlanningBrief, PlanningSkill } from '../../types/planningBrief';
import { MAX_REFERENCE_BYTES, parsePlanningBudget } from '../../utils/planningBriefs';
import { getTodayLocal } from '../../utils/dateHelpers';
import { borderRadius, spacing, typography } from '../../theme';

interface Props {
  projectId?: string;
  briefId?: string;
  onSaved: (briefId: string, projectId: string) => void;
  onAnalyze?: (briefId: string, projectId?: string) => void;
}

export function PlanningBriefScreen({ briefId, projectId, onSaved, onAnalyze }: Props) {
  const { user } = useUser();
  const { projects, saveProjectBrief, isLoaded: projectsLoaded, storageError: projectStorageError } = useProjects();
  const draft = useRef<Project | null>(null);
  const saveLock = useRef(false);
  const [retry, setRetry] = useState(0);
  const { themeColors: c } = useTheme();
  const account = user?.email;
  const currentAccount = useRef(account);
  currentAccount.current = account;
  const [loadedAccount, setLoadedAccount] = useState<string>();
  const [name, setName] = useState('');
  const [reference, setReference] = useState('');
  const [skill, setSkill] = useState<PlanningSkill>('beginner');
  const [budget, setBudget] = useState('');
  const [date, setDate] = useState('');
  const [tools, setTools] = useState('');
  const [resources, setResources] = useState('');
  const [preferences, setPreferences] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [savedBrief, setSavedBrief] = useState<PlanningBrief>();
  const today = getTodayLocal();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadFailed(false);
    setError('');
    setName(''); setReference(''); setSkill('beginner'); setBudget(''); setDate(''); setTools(''); setResources(''); setPreferences(''); setSavedBrief(undefined);
    const load = async () => {
      try {
        if (!account) throw new Error('Sign in to create a project brief.');
        if (!projectsLoaded) return;
        const project = projectId ? projects.find(p => p.project_id === projectId) : briefId ? projects.find(p => p.reference_brief_id === briefId) : undefined;
        if (projectId && !project) throw new Error('This project could not be found for your account.');
        const linkedId = briefId ?? project?.reference_brief_id;
        if (linkedId) {
          const brief = await planningBriefs.get(account, linkedId);
          if (!brief) throw new Error('This project brief could not be found.');
          if (brief.project_id && project && brief.project_id !== project.project_id) throw new Error('This brief links to another project.');
          if (!active) return;
          applyBrief(brief);
          if (brief.reference_issue) setError(`Reference image unavailable (${brief.reference_issue.kind}) for brief ${brief.brief_id}. Choose a replacement or explicitly save a manual brief. Existing reference metadata is preserved.`);
        } else if (project && active) {
          setName(project.custom_character_name || project.project_name); setReference(project.reference_image ?? '');
          setSkill(project.stated_skill_level); setBudget(String(project.stated_budget ?? '')); setDate(project.target_completion_date ?? '');
          setResources(project.owned_items ?? '');
        }
        if (active) setLoadedAccount(account);
      } catch (err) {
        if (active) { setError((err as Error).message); setLoadFailed(true); }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [account, briefId, projectId, projectsLoaded, retry]);

  const applyBrief = (brief: PlanningBrief) => {
    setSavedBrief(brief);
    setName(brief.character_name); setReference(brief.reference_image);
    setSkill(brief.skill_level); setBudget(String(brief.budget)); setDate(brief.target_date);
    setTools((brief.available_tools ?? []).join('\n')); setResources((brief.available_resources ?? []).join('\n')); setPreferences((brief.preferences ?? []).join('\n'));
  };

  const pickImage = async () => {
    setError('');
    setBusy(true);
    try {
      // Launch directly from the press handler: web blocks pickers after permission awaits.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], base64: true, quality: 0.6, allowsEditing: false,
      });
      if (currentAccount.current !== account || result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.uri) throw new Error('The reference image could not be read. Try another image.');
      
      // Native ImagePicker URI vs web file
      setReference(await prepareReferenceImage(asset));
    } catch (err) {
      if (currentAccount.current === account) setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (saveLock.current) return;
    saveLock.current = true;
    setError('');
    setBusy(true);
    try {
      if (!account || account !== loadedAccount) throw new Error('Sign in to save your brief.');
      const amount = parsePlanningBudget(budget);
      if (amount === null) throw new Error('Enter a budget of zero or more pesos, with up to two decimal places.');
      const targetProjectId = projectId ?? savedBrief?.project_id, targetBriefId = savedBrief?.brief_id ?? briefId;
      const linkedProject = projects.find(p => targetProjectId && p.project_id === targetProjectId || targetBriefId && p.reference_brief_id === targetBriefId);
      if ((projectId || savedBrief?.project_id) && !linkedProject) throw new Error('The linked project is missing. Retry opening the project before saving.');
      const project = linkedProject ?? draft.current ?? createProject({ project_name: name.trim(), stated_budget: amount, stated_skill_level: skill,
        start_date: today, target_completion_date: date, opted_in_readiness_sharing: false }, account);
      draft.current = project;
      const saved = await saveProjectBrief({ ...project, reference_brief_id: project.reference_brief_id ?? savedBrief?.brief_id ?? briefId }, {
        character_name: name, reference_image: reference, skill_level: skill,
        budget: amount, target_date: date,
        ...(reference ? {} : { reference_mode: 'manual' as const }),
        preferences: preferences.split('\n').map(v => v.trim()).filter(Boolean), available_tools: tools.split('\n').map(v => v.trim()).filter(Boolean), available_resources: resources.split('\n').map(v => v.trim()).filter(Boolean),
      }, today);
      if (currentAccount.current === account) onSaved(saved.reference_brief_id!, saved.project_id);
    } catch (err) {
      if (currentAccount.current === account) setError(`Could not save brief. ${(err as Error).message}`);
    } finally {
      saveLock.current = false; setBusy(false);
    }
  };

  if (!projectsLoaded && projectStorageError) return <View style={[styles.center, { backgroundColor: c.background }]}><Text accessibilityRole="alert" style={{ color: c.error }}>{projectStorageError}</Text></View>;
  if (!projectsLoaded || loading || account !== loadedAccount && !loadFailed) {
    return <View style={[styles.center, { backgroundColor: c.background }]}><ActivityIndicator color={c.primary} /></View>;
  }
  if (loadFailed) return <View style={[styles.center, { backgroundColor: c.background }]}><Text style={{ color: c.error }}>{error}</Text><Button title="Retry loading brief" onPress={() => setRetry(n => n + 1)} /></View>;

  const inputStyle = [styles.input, { backgroundColor: c.raised, borderColor: c.border, color: c.text }];
  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={[styles.eyebrow, { color: c.primary }]}>PROJECT BRIEF</Text>
      <Text style={[styles.title, { color: c.text }]}>Start with a clear brief</Text>
      <Text style={[styles.body, { color: c.textSecondary }]}>Add the look you want to build and the time and budget you have.</Text>
      <PlanningSection title="Project details" description="Name the character or describe your original costume in the name field.">
      <Text style={[styles.label, { color: c.text }]}>Character and outfit name</Text>
      <TextInput accessibilityLabel="Character and outfit name" style={inputStyle} value={name} onChangeText={setName} maxLength={200} placeholder="e.g. Gojo Satoru — Season 2 Uniform" placeholderTextColor={c.textSecondary} editable={!busy} />

      </PlanningSection>
      <PlanningSection title="References" description="A picture is optional. You can build and review a component list manually.">
      <Text style={[styles.label, { color: c.text }]}>Reference image</Text>
      <Text style={[styles.body, { color: c.textSecondary }]}>Optional. Without an image, enter costume components manually.</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={reference ? 'Replace reference image' : 'Choose reference image'} style={[styles.imageBox, { borderColor: c.border, backgroundColor: c.card }]} onPress={pickImage} disabled={busy}>
        {reference ? <Image source={{ uri: reference }} style={styles.image} resizeMode="contain" /> : <Text style={{ color: c.primary }}>+ Choose reference image</Text>}
      </TouchableOpacity>
      <Text style={[styles.body, { color: c.textSecondary }]}>Use a clear view of the whole outfit. JPEG, PNG or WebP. Large images will be resized to 1024px (longest side). {reference ? 'Tap the image to replace it.' : ''}</Text>

      <Text style={[styles.body, { color: c.textSecondary }]}>Choosing an image does not analyze it. Reference analysis asks for your image consent separately.</Text>
      </PlanningSection>
      <PlanningSection title="Budget and deadline">
      <Text style={[styles.label, { color: c.text }]}>Skill level</Text>
      <View style={styles.skills}>
        {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map(option => (
          <TouchableOpacity key={option} accessibilityRole="radio" accessibilityState={{ selected: skill === option }} disabled={busy} onPress={() => setSkill(option)} style={[styles.skill, { borderColor: skill === option ? c.primary : c.border, backgroundColor: skill === option ? c.primaryTint : c.card }]}>
            <Text style={{ color: skill === option ? c.primary : c.text, textTransform: 'capitalize' }}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[styles.label, { color: c.text }]}>Budget (₱)</Text>
      <TextInput accessibilityLabel="Budget in Philippine pesos" style={inputStyle} value={budget} onChangeText={setBudget} placeholder="e.g. 5000.00" placeholderTextColor={c.textSecondary} keyboardType="decimal-pad" editable={!busy} />
      <DateInput label="Target date" value={date} onChange={setDate} minDate={today} />
      </PlanningSection>
      <PlanningSection title="Available resources" description="List what you already have. Use one item per line.">
      <Text style={[styles.label, { color: c.text }]}>Available tools (optional, one per line)</Text>
      <TextInput accessibilityLabel="Available tools" style={inputStyle} value={tools} onChangeText={setTools} multiline editable={!busy} />
      <Text style={[styles.label, { color: c.text }]}>Clothing and materials available (optional, one per line)</Text>
      <TextInput accessibilityLabel="Available resources" style={inputStyle} value={resources} onChangeText={setResources} multiline editable={!busy} />
      <Text style={[styles.label, { color: c.text }]}>Preferences (optional, one per line)</Text>
      <TextInput accessibilityLabel="Project preferences" style={inputStyle} value={preferences} onChangeText={setPreferences} multiline editable={!busy} />
      </PlanningSection>
      {error ? <Text accessibilityRole="alert" style={[styles.body, { color: c.error }]}>{error}</Text> : null}
      <Button title="Save project brief" onPress={save} loading={busy} disabled={!account || account !== loadedAccount} fullWidth />
      {onAnalyze ? <Button title="Analyze with AI →" disabled={busy || !savedBrief || !name.trim() || !reference || savedBrief.character_name !== name || savedBrief.reference_image !== reference || savedBrief.skill_level !== skill || String(savedBrief.budget) !== budget || savedBrief.target_date !== date} onPress={() => {
        const linkedProjectId = projectId ?? savedBrief?.project_id ?? projects.find(p => p.reference_brief_id === savedBrief?.brief_id)?.project_id;
        if (!linkedProjectId) { setError('Save this briefing to link it to a project before analysis.'); return; }
        if (savedBrief) onAnalyze(savedBrief.brief_id, linkedProjectId);
      }} fullWidth /> : null}
      <Text style={[styles.body, { color: c.textSecondary }]}>Saved on this device. Reference analysis and component review are the next planning stage.</Text>
      {user ? <PhotoOutfitCard key={`${account}:${briefId ?? 'new'}`} image={reference} body={user.base_body_selection} disabled={busy} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, maxWidth: 760, width: '100%', alignSelf: 'center', paddingBottom: spacing.xxxl },
  center: { flex: 1, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  eyebrow: { ...typography.caption, fontWeight: '700' },
  title: { ...typography.h2 },
  body: { ...typography.caption },
  label: { ...typography.body, fontWeight: '600', marginTop: spacing.sm },
  input: { ...typography.body, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.md, minHeight: 48, minWidth: 0 },
  imageBox: { height: 250, borderWidth: 1, borderStyle: 'dashed', borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  skill: { borderWidth: 1, borderRadius: borderRadius.full, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
});
