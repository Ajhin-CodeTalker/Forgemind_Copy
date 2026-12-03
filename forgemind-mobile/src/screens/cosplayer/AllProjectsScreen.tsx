import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useUser } from '../../contexts/UserContext';
import { useProjects } from '../../contexts/ProjectsContext';
import { getCharacterById, getVariantById } from '../../data';
import { computeReadiness } from '../../utils/readiness';
import type { ProjectStatus } from '../../types/projects';
import {DeleteProjectAction} from '../../components/DeleteProjectAction';

interface AllProjectsScreenProps {
  onOpenProject?: (projectId: string) => void;
  onStartProject?: () => void;
}
const filters = ['All', 'Active', 'Completed'] as const;
const statusLabels: Record<ProjectStatus, string> = {
  planning: 'Planning', 'in-progress': 'In progress', completed: 'Completed', abandoned: 'Archived',
};

export const AllProjectsScreen: React.FC<AllProjectsScreenProps> = ({ onOpenProject, onStartProject }) => {
  const { user } = useUser();
  const { projects, isLoaded, storageError, deletionNotice, getTasksForProject, getBudgetForProject, getReviewForProject,recoverProjects } = useProjects();
  const [recovering,setRecovering]=useState(false),[recoveryMessage,setRecoveryMessage]=useState('');
  const { themeColors: c } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('All');
  const mine = useMemo(() => projects.filter(p => !!user && p.user_id === user.email), [projects, user]);
  const activeCount = mine.filter(p => p.status === 'planning' || p.status === 'in-progress').length;
  const completedCount = mine.filter(p => p.status === 'completed').length;
  const visible = mine.filter(p => {
    const name = p.custom_character_name || getCharacterById(p.character_id)?.character_name || '';
    const matchesQuery = `${p.project_name} ${name}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (filter === 'All' || (filter === 'Completed' ? p.status === 'completed' : p.status === 'planning' || p.status === 'in-progress'));
  }).sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  return <ScrollView style={{ flex: 1, backgroundColor: c.background }} contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 20) }]} keyboardShouldPersistTaps="handled">
    {deletionNotice?<Text accessibilityLiveRegion="polite" style={{color:c.success,paddingVertical:12}}>{deletionNotice}</Text>:null}
    <View style={styles.brandRow}>
      <View style={[styles.brandIcon, { backgroundColor: c.primary }]}><Ionicons name="sparkles" size={19} color="#FFFFFF" /></View>
      <Text style={[styles.brand, { color: c.text }]}>ForgeMind</Text>
      <Text style={[styles.eyebrow, { color: c.textSecondary }]}>MY WORKSPACE</Text>
    </View>
    <View style={styles.headingRow}>
      <View style={{ flex: 1 }}><Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>My projects</Text><Text style={[styles.subtitle, { color: c.textSecondary }]}>From your next idea to convention ready.</Text></View>
      {onStartProject ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Start a new project" onPress={onStartProject} style={[styles.addButton, { backgroundColor: c.primary }]}><Ionicons name="add" size={26} color="#FFFFFF" /></TouchableOpacity> : null}
    </View>
    <View style={[styles.summary, { backgroundColor: c.card, borderColor: c.border }]}>
      {[[mine.length, 'Projects'], [activeCount, 'In progress'], [completedCount, 'Completed']].map(([value, label]) => <View key={label} style={styles.stat}><Text style={[styles.statValue, { color: c.text }]}>{value}</Text><Text style={[styles.statLabel, { color: c.textSecondary }]}>{label}</Text></View>)}
    </View>
    <View style={[styles.search, { backgroundColor: c.card, borderColor: c.border }]}>
      <Ionicons name="search-outline" size={20} color={c.textSecondary} />
      <TextInput accessibilityLabel="Search projects" placeholder="Search projects or characters" placeholderTextColor={c.textSecondary} value={query} onChangeText={setQuery} style={[styles.searchInput, { color: c.text }]} />
      {query ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Clear project search" onPress={() => setQuery('')} style={styles.clear}><Ionicons name="close-circle" size={20} color={c.textSecondary} /></TouchableOpacity> : null}
    </View>
    <View accessibilityRole="tablist" style={styles.filters}>{filters.map(label => <TouchableOpacity key={label} accessibilityRole="tab" accessibilityLabel={`${label} projects`} accessibilityState={{ selected: filter === label }} onPress={() => setFilter(label)} style={[styles.filter, { backgroundColor: filter === label ? c.primary : c.card, borderColor: filter === label ? c.primary : c.border }]}><Text style={{ fontSize: 13, fontWeight: '600', color: filter === label ? '#FFFFFF' : c.textSecondary }}>{label}</Text></TouchableOpacity>)}</View>
    {storageError ? <Text accessibilityRole="alert" style={{ color: c.error }}>{storageError}</Text> : null}
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Restore saved projects" disabled={!isLoaded||recovering} onPress={()=>{setRecovering(true);setRecoveryMessage('');void recoverProjects().then(count=>setRecoveryMessage(`${count} missing projects restored. Local projects were preserved. Reference images are device-local; attach them again if unavailable.`)).catch(error=>setRecoveryMessage(error.message)).finally(()=>setRecovering(false));}} style={{paddingVertical:12}}><Text style={{color:c.primary}}>{recovering?'Restoring saved projects…':'Restore saved projects'}</Text></TouchableOpacity>
    {recoveryMessage?<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{recoveryMessage}</Text>:null}
    {!isLoaded ? <ActivityIndicator accessibilityLabel="Loading projects" color={c.primary} /> : visible.length === 0 ? <View style={[styles.empty, { backgroundColor: c.card, borderColor: c.border }]}>
      <Ionicons name={mine.length ? 'search-outline' : 'folder-open-outline'} size={38} color={c.primary} />
      <Text style={[styles.emptyTitle, { color: c.text }]}>{mine.length ? 'No matching projects' : 'Your next cosplay starts here'}</Text>
      <Text style={[styles.subtitle, { color: c.textSecondary, textAlign: 'center' }]}>{mine.length ? 'Try another search or view all projects.' : 'Add your idea, budget and deadline. Build a plan around what you already own.'}</Text>
      {mine.length ? <TouchableOpacity accessibilityRole="button" onPress={() => { setQuery(''); setFilter('All'); }} style={styles.emptyAction}><Text style={{ color: c.primary, fontWeight: '700' }}>Reset filters</Text></TouchableOpacity> : onStartProject ? <TouchableOpacity accessibilityRole="button" onPress={onStartProject} style={styles.emptyAction}><Text style={{ color: c.primary, fontWeight: '700' }}>Start a new project</Text></TouchableOpacity> : null}
    </View> : visible.map(project => {
      const character = getCharacterById(project.character_id);
      const variant = getVariantById(project.variant_id);
      const tasks = getTasksForProject(project.project_id).filter(task => !task.superseded_at);
      const pct = Math.round(computeReadiness({ project, review: getReviewForProject(project.project_id), projectTasks: tasks, projectBudget: getBudgetForProject(project.project_id) }).readiness_score * 100);
      const done = tasks.filter(t => t.status === 'completed').length;
      const tint = project.status === 'completed' ? c.success : project.status === 'in-progress' ? c.primary : c.textSecondary;
      return <View key={project.project_id}><TouchableOpacity accessibilityRole="button" accessibilityLabel={`Open project ${project.project_name}`} onPress={() => onOpenProject?.(project.project_id)} disabled={!onOpenProject} activeOpacity={0.75} style={[styles.project, { backgroundColor: c.card, borderColor: c.border }]}>
        <View style={[styles.cardTop,{paddingRight:44}]}><View style={[styles.projectIcon, { backgroundColor: c.primaryTint }]}><Ionicons name="shirt-outline" size={24} color={c.primary} /></View><View style={[styles.badge, { borderColor: c.border }]}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tint }} /><Text style={{ color: tint, fontSize: 11, fontWeight: '600' }}>{statusLabels[project.status]}</Text></View></View>
        <Text style={[styles.projectName, { color: c.text }]}>{project.project_name}</Text>
        <Text style={[styles.character, { color: c.textSecondary }]}>{project.custom_character_name || character?.character_name || 'Character not chosen'}{variant ? ` · ${variant.variant_name}` : ''}</Text>
        <View style={styles.metadata}><View style={styles.metaItem}><Ionicons name="calendar-outline" size={14} color={c.textSecondary} /><Text style={[styles.metaText, { color: c.textSecondary }]}>{project.target_completion_date || 'No deadline set'}</Text></View><View style={styles.metaItem}><Ionicons name="wallet-outline" size={14} color={c.textSecondary} /><Text style={[styles.metaText, { color: c.textSecondary }]}>{project.stated_budget == null ? 'Budget not set' : `₱${project.stated_budget.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`}</Text></View></View>
        <View style={styles.progressLabels}><Text style={[styles.metaText, { color: c.textSecondary }]}>Readiness</Text><Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{pct}%</Text></View>
        <View accessibilityRole="progressbar" accessibilityLabel={`${project.project_name} readiness`} accessibilityValue={{ min: 0, max: 100, now: pct }} style={[styles.track, { backgroundColor: c.primaryTint }]}><View style={{ height: '100%', width: `${pct}%`, backgroundColor: c.primary, borderRadius: 4 }} /></View>
        <View style={[styles.footer, { borderTopColor: c.border }]}><Text style={[styles.metaText, { color: c.textSecondary }]}>{done}/{tasks.length} tasks complete</Text><View style={styles.metaItem}><Text style={{ color: c.primary, fontWeight: '600', fontSize: 12 }}>Open project</Text><Ionicons name="arrow-forward" size={16} color={c.primary} /></View></View>
      </TouchableOpacity><View style={{position:'absolute',right:8,top:8}}><DeleteProjectAction project={project} onOpen={onOpenProject?()=>onOpenProject(project.project_id):undefined}/></View></View>;
    })}
    <View style={styles.note}><Ionicons name="sparkles-outline" size={16} color={c.primary} /><Text style={[styles.metaText, { color: c.textSecondary, flex: 1 }]}>Plan your budget, character, materials and build in one connected workspace. You decide what to keep.</Text></View>
  </ScrollView>;
};
const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 760, alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  brandIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 17, fontWeight: '700' }, eyebrow: { fontSize: 9, fontWeight: '600', letterSpacing: 1, marginLeft: 'auto' },
  headingRow: { flexDirection: 'row', gap: 12, alignItems: 'center' }, title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { fontSize: 13, lineHeight: 20, marginTop: 4 }, addButton: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  summary: { flexDirection: 'row', borderWidth: 1, borderRadius: 16, paddingVertical: 16 }, stat: { flex: 1, alignItems: 'center', gap: 4 }, statValue: { fontSize: 23, fontWeight: '700' }, statLabel: { fontSize: 11 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, paddingLeft: 14, minHeight: 48 }, searchInput: { flex: 1, minWidth: 0, fontSize: 13, paddingVertical: 14 }, clear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  filters: { flexDirection: 'row', gap: 8 }, filter: { minHeight: 44, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  project: { padding: 18, borderWidth: 1, borderRadius: 20, gap: 10 }, cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, projectIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  projectName: { fontSize: 18, lineHeight: 25, fontWeight: '700' }, character: { fontSize: 12, lineHeight: 18, marginTop: -6 }, metadata: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 2 }, metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 }, metaText: { fontSize: 11, lineHeight: 17 }, progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }, track: { height: 6, borderRadius: 4, overflow: 'hidden' }, footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, marginTop: 4, paddingTop: 12 },
  empty: { alignItems: 'center', gap: 10, padding: 24, borderRadius: 20, borderWidth: 1 }, emptyTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' }, emptyAction: { minHeight: 44, justifyContent: 'center' }, note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 6 },
});
