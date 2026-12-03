import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { useUserCharacters } from '../../contexts/UserCharactersContext';
import { useProjects } from '../../contexts/ProjectsContext';
import { useUser } from '../../contexts/UserContext';
import { useTheme } from '../../contexts/ThemeContext';
import { OwnedOutfitPanel } from '../../components/OwnedOutfitPanel';
import { BudgetGuidancePanel } from '../../components/BudgetGuidancePanel';
import { planningCapabilities } from '../../config/planningCapabilities';
import { spacing, typography } from '../../theme';
import { useProjectContext } from '../../hooks/useProjectContext';
import { ProjectFoundationPanel } from '../../components/ProjectFoundationPanel';
import { CharacterRecommendationsPanel } from '../../components/CharacterRecommendationsPanel';
import { MaterialsPlanningPanel } from '../../components/MaterialsPlanningPanel';
import { DynamicPlanPanel } from '../../components/DynamicPlanPanel';
import { ProjectWorkflowPanel } from '../../components/ProjectWorkflowPanel';
import type { WorkflowAction } from '../../utils/projectWorkflow';
import { reviewTargets, targetColorsBySlot } from '../../utils/referenceReviews';
import { FloatingAssistant } from '../../components/FloatingAssistant';

export default function ProjectPlanningScreen({ route, navigation }: { navigation?: any; route?: any }) {
  const { user } = useUser();
  const { themeColors: c } = useTheme();
  const { characters } = useUserCharacters();
  const { projects } = useProjects();
  const { items, isLoaded, isOffline } = useOwnedAttire();
  const [interacting, setInteracting] = useState(false);
  const [tool, setTool] = useState('flow');
  useEffect(()=>{ setTool(['flow','budget','character','attire','build','preview','context'].includes(route?.params?.tool) ? route.params.tool : 'flow'); },[route?.params?.tool,route?.params?.projectId]);
  const characterId = route?.params?.characterId;
  const character = characters.find(candidate => candidate.id === characterId);
  const project = projects.find(candidate => candidate.user_id === user?.email &&
    (route?.params?.projectId ? candidate.project_id === route.params.projectId : candidate.character_id === characterId));
  const shared = useProjectContext(project?.project_id);
  const openStep = (action: WorkflowAction) => {
    if (action === 'brief' || action === 'review') {
      navigation?.navigate(action === 'brief' ? 'PlanningBrief' : 'ReferenceReview', { projectId: project?.project_id });
      return;
    }
    setTool(action); navigation?.setParams({ tool: action });
  };
  if (!character && !project) return <View style={{ padding: spacing.xl }}><Text style={{ color: c.text }}>No character or project selected.</Text></View>;
  return <View style={{flex:1}}><ScrollView scrollEnabled={!interacting} style={{ backgroundColor: c.background }} contentContainerStyle={styles.content}>
    <View style={[styles.workspaceHeader, { backgroundColor: c.card, borderColor: c.border }]}>
    <View style={styles.workspaceLabel}><Ionicons name="sparkles-outline" size={17} color={c.primary} /><Text style={{color:c.primary,fontSize:11,fontWeight:'700',letterSpacing:1}}>PROJECT WORKSPACE</Text></View>
    <Text style={[styles.title, { color: c.text }]}>{project?.project_name ?? character?.name}</Text>
    {character ? <Text style={{ color: c.textSecondary }}>{character.series}</Text> : null}
    {!project ? <Text style={{ color: c.textSecondary }}>Outfit draft for this character. Project outfits are saved separately on their dashboards.</Text> : null}
    <Text style={{color:c.textSecondary}}>Your planning workspace · {project?.stated_skill_level??'Add your skill level'} · Target {project?.target_completion_date??'not set'}</Text>
    <Text style={{color:c.textSecondary,fontSize:12,lineHeight:18}}>Suggestions use this project's confirmed information. Review changes before saving.</Text>
    </View>
    <View accessibilityRole="tablist" style={styles.tools}>
      {[['flow','Project guide','list-outline'],['budget','Budget','wallet-outline'],['character','Character match','people-outline'],['attire','Attire & materials','shirt-outline'],['build','Build & tasks','construct-outline'],['preview','3D preview','cube-outline'],['context','Project information','information-circle-outline']].map(([id,label,icon])=><TouchableOpacity key={id} accessibilityRole="tab" accessibilityState={{selected:tool===id}} accessibilityLabel={label} onPress={()=>{setTool(id);navigation?.setParams({tool:id});}} style={[styles.tool,id==='flow'?{flexBasis:'100%'}:null,{borderColor:tool===id?c.primary:c.border,backgroundColor:tool===id?c.primary:c.card}]}><Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={18} color={tool===id?'#FFFFFF':c.primary}/><Text style={{color:tool===id?'#FFFFFF':c.text,fontWeight:'600',fontSize:12,flexShrink:1}}>{label}</Text></TouchableOpacity>)}
    </View>
    {shared.error?<Text accessibilityRole="alert" style={{color:c.error}}>{shared.error}</Text>:null}
    {tool === 'flow' && project ? <ProjectWorkflowPanel context={shared.context} loading={shared.loading || shared.referenceLoading} error={shared.error} onOpen={openStep} onReload={shared.reload} /> : null}
    {tool==='context'&&project ? <ProjectFoundationPanel key={project.project_id} context={shared.context} error={shared.error} reload={shared.reload} /> : null}
    {tool==='budget'&&project && user?.email && planningCapabilities.budgetPlanning ? <BudgetGuidancePanel key={`${user.email}:${project.project_id}`} account={user.email} project={project} shared={shared.context} referenceLoading={shared.referenceLoading} onChanged={shared.reload}
      onReplaceReference={()=>navigation?.navigate('PlanningBrief',{projectId:project.project_id})}
      onReviewComponents={()=>navigation?.navigate('ReferenceReview',{projectId:project.project_id})} /> : null}
    {tool==='character'&&shared.context?<CharacterRecommendationsPanel key={project?.project_id} context={shared.context} onBrief={()=>navigation?.navigate('PlanningBrief',{projectId:project?.project_id})} onReview={()=>navigation?.navigate('ReferenceReview',{projectId:project?.project_id})}/>:null}
    {tool==='attire'&&shared.context?<MaterialsPlanningPanel key={project?.project_id} context={shared.context} onBrief={()=>navigation?.navigate('PlanningBrief',{projectId:project?.project_id})} onReview={()=>navigation?.navigate('ReferenceReview',{projectId:project?.project_id})} reload={shared.reload}/>:null}
    {tool==='build'&&shared.context?<DynamicPlanPanel key={project?.project_id} context={shared.context} reload={shared.reload}/>:null}
    {!shared.context&&['character','attire','build'].includes(tool)?<Text style={{color:c.textSecondary}}>Loading saved project information. {shared.error?'Use Project information to reload.':''}</Text>:null}
    {tool==='preview'?<OwnedOutfitPanel accountId={user?.email} projectId={project?.project_id ?? `character:${characterId}`}
      items={items} inventoryLoaded={isLoaded} offline={isOffline} initialBody={user?.base_body_selection}
      targetColors={character?.targetColors} extractedOutfit={project?.extracted_outfit ?? character?.extracted_outfit}
      confirmedReview={shared.context?.review??undefined} referenceConfirmed={!!shared.context?.review?.confirmed}
      confirmedTargetColors={shared.context?.review?targetColorsBySlot(shared.context.review):undefined}
      onInteractionChange={setInteracting} />:null}
  </ScrollView>{project&&user?.is_cosplayer?<FloatingAssistant key={`${user.email}:${project.project_id}`} account={user.email} projectId={project.project_id} onChanged={shared.reload}/>:null}</View>;
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl, width: '100%', maxWidth: 960, alignSelf: 'center', minWidth: 0 },
  title: { ...typography.h2 },
  workspaceHeader: { padding: 18, borderWidth: 1, borderRadius: 18, gap: 10 },
  workspaceLabel: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tool: { minHeight: 52, padding: 12, flexGrow: 1, flexBasis: '45%', borderRadius: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
