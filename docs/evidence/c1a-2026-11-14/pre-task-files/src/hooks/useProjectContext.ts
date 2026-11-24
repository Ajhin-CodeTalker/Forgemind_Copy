import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useProjects } from '../contexts/ProjectsContext';
import { useUser } from '../contexts/UserContext';
import { useOwnedAttire } from '../contexts/OwnedAttireContext';
import { useEvents } from '../contexts/EventsContext';
import { planningBriefs } from '../services/PlanningBriefService';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { localAiConsent } from '../services/LocalAiConsentService';
import { createBudgetGuidance } from '../services/BudgetGuidanceService';
import { assembleProjectContext, type SharedProjectContext } from '../utils/sharedProjectContext';
import { getCharacterById, getVariantById } from '../data';
import { prepareProjectRecommendations } from '../utils/projectRecommendations';
import { frameworkLearning, type MaterialSuggestions } from '../services/FrameworkLearningService';
import { materialPiecesFromReview } from '../utils/frameworkLearning';
import { planInput } from '../utils/budgetAdapter';
import { planningRequest } from '../services/BudgetGuidanceService';
import type { SlotBudget } from '../utils/budgetGuidance';
import {synchronizeConfirmedContext} from '../services/ConnectedContextService';

/** Reads the existing sources again on focus/revision. No independent editable store. */
export function useProjectContext(projectId?: string) {
  const { user } = useUser(), projects = useProjects(), inventory = useOwnedAttire(), events = useEvents();
  const project = projects.projects.find(p => p.project_id === projectId);
  const [revision, setRevision] = useState(0);
  const [prepared,setPrepared]=useState<{revision:string;local:ReturnType<typeof prepareProjectRecommendations>;materials:MaterialSuggestions|null;budget:{proposal_only:true;state:{budget_total:number;contingency:number;slots:Record<string,SlotBudget>}}|null;errors:string[]}|null>(null);
  const [loaded, setLoaded] = useState<{ account: string; id: string; context: SharedProjectContext | null; error: string }>();
  useFocusEffect(useCallback(() => {
    let active = true;
    const account = user?.email;
    if (!account || !project || !projects.isLoaded) return;
    // Keep the current project's panels mounted while refreshing derived data.
    // The account/id check below prevents showing a previous project's context.
    void (async () => {
      try {
        const brief = project.reference_brief_id ? (await planningBriefs.list(account)).find(b => b.brief_id === project.reference_brief_id) ?? null : null;
        const review = project.reference_brief_id ? await referenceReviews.load(account, project.reference_brief_id) : null;
        const consent = await localAiConsent.read(account);
        const budget = createBudgetGuidance(account, project.project_id); await budget.load();
        const character = project.character_id ? getCharacterById(project.character_id) : undefined;
        const context = assembleProjectContext({ account, backendUserId: user.user_id, project, brief, review, consent,
          selectedCharacter: project.custom_character_id && project.custom_character_name ? { character_id: project.custom_character_id, name: project.custom_character_name, source: 'custom' }
            : character ? { character_id: character.character_id, name: character.character_name, variant_name: getVariantById(project.variant_id)?.variant_name, source: 'catalog' } : null,
          sourceErrors: budget.error ? [`Budget unavailable: ${budget.error}. No server spending total is assumed.`] : [],
          inventory: inventory.items, inventoryLoaded: inventory.isLoaded, inventoryOffline: inventory.isOffline,
          budget: budget.current, localBudget: projects.budgetItems, tasks: projects.tasks,
          event: project.linked_event_id ? events.getEventById(project.linked_event_id) ?? null : null });
        if (active) setLoaded({ account, id: project.project_id, context, error: '' });
      } catch (error) { if (active) setLoaded({ account, id: project.project_id, context: null, error: (error as Error).message }); }
    })();
    return () => { active = false; };
  }, [user?.email, user?.user_id, project, projects.isLoaded, projects.tasks, projects.budgetItems, projects.getReviewForProject, inventory.items, inventory.isLoaded, inventory.isOffline, events.events, revision]));
  const current = loaded?.account === user?.email && loaded?.id === projectId ? loaded : undefined;
  const context=current?.context??null;
  useEffect(()=>{
    let active=true;
    if(!context){setPrepared(null);return;}
    const local=prepareProjectRecommendations(context,new Date().toISOString());
    if(!local){setPrepared(null);return;}
    setPrepared({revision:context.revision,local,materials:null,budget:null,errors:[]});
    // Both are authenticated deterministic backend calculations. No data goes to
    // an external model and no confirmed record is created by preparation.
    void Promise.allSettled([
      frameworkLearning.materials(materialPiecesFromReview(context.review!)),
      context.budget.plan?Promise.resolve(null):Promise.resolve().then(()=>planningRequest('/preview','POST',planInput(context.project,context.review))),
      synchronizeConfirmedContext(context),
    ]).then(([materials,budget,sync])=>{if(active)setPrepared({revision:context.revision,local,materials:materials.status==='fulfilled'?materials.value:null,budget:budget.status==='fulfilled'?budget.value:null,
      errors:[materials.status==='rejected'?'Approved material recommendations are unavailable.':null,budget.status==='rejected'?'Budget draft unavailable; verify the project budget and connection.':null,sync.status==='rejected'?String(sync.reason?.message??'Project synchronization unavailable.'):null].filter((v):v is string=>!!v)});});
    return()=>{active=false;};
  },[context?.revision]);
  return { context, recommendations:prepared?.revision===context?.revision?prepared:null, error: current?.error ?? '', loading: !!project && !current, reload: () => setRevision(n => n + 1) };
}
