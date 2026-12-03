/**
 * ForgeMind Navigation - Project Stack (FE-4)
 * Home tab hosts this stack: projects list -> project dashboard -> create project.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProjectsScreen } from '../screens/cosplayer/ProjectsScreen';
import { ProjectDashboardScreen } from '../screens/cosplayer/ProjectDashboardScreen';
import { CreateProjectScreen } from '../screens/cosplayer/CreateProjectScreen';
import { PlanningBriefScreen } from '../screens/cosplayer/PlanningBriefScreen';
import { NewBriefScreen } from '../screens/cosplayer/NewBriefScreen';
import { ReferenceReviewScreen } from '../screens/cosplayer/ReferenceReviewScreen';
import { ReferenceReviewProjectScreen } from '../screens/cosplayer/ReferenceReviewProjectScreen';
import { ContestsListScreen } from '../screens/cosplayer/ContestsListScreen';
import { CalendarBrowseScreen } from '../screens/cosplayer/CalendarBrowseScreen';
import { EventMeetupsScreen } from '../screens/cosplayer/EventMeetupsScreen';
import { InviteMeetupsHomeScreen } from '../screens/cosplayer/InviteMeetupsHomeScreen';
import { CreateInviteMeetupScreen } from '../screens/cosplayer/CreateInviteMeetupScreen';
import { InviteMeetupDetailScreen } from '../screens/cosplayer/InviteMeetupDetailScreen';
import { JoinInviteMeetupScreen } from '../screens/cosplayer/JoinInviteMeetupScreen';
import { AllProjectsScreen } from '../screens/cosplayer/AllProjectsScreen';
import { CharacterBrowseScreen } from '../screens/cosplayer/CharacterBrowseScreen';
import CreateCharacterScreen from '../screens/cosplayer/CreateCharacterScreen';
import { useProjects } from '../contexts/ProjectsContext';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import ProjectPlanningScreen from '../screens/cosplayer/ProjectPlanningScreen';
import { Button } from '../components';

export type ProjectStackParamList = {
  ProjectsList: undefined;
  AllProjects: undefined;
  ProjectDashboard: { projectId: string };
  ProjectPlanning: { projectId: string; tool?: string };
  CreateProject: undefined;
  NewBrief: undefined;
  PlanningBrief: { briefId?: string; projectId?: string } | undefined;
  CharacterCatalog: { projectId: string; projectName: string };
  CreateCharacter: undefined;
  ReferenceReview: { projectId: string };
  ContestsList: undefined;
  CalendarBrowse: undefined;
  EventMeetups: { eventId: string };
  InviteMeetupsHome: undefined;
  CreateInviteMeetup: undefined;
  InviteMeetupDetail: { meetupId: string };
  JoinInviteMeetup: undefined;
};

const Stack = createNativeStackNavigator<ProjectStackParamList>();

export const ProjectStackNavigator: React.FC = () => {
  const { themeColors } = useTheme();
  const { projects } = useProjects();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: themeColors.primary },
        headerTintColor: themeColors.background,
        headerTitleStyle: { ...typography.h3, color: themeColors.background },
        headerBackTitle: 'Back',
        contentStyle: { backgroundColor: themeColors.background },
      }}
    >
      <Stack.Screen name="ProjectsList" options={{ title: 'Projects' }}>
        {({ navigation }) => (
          <ProjectsScreen
            onStartProject={() => navigation.navigate('CreateProject')}
            onBrowseCharacters={() => navigation.getParent()?.navigate('Characters')}
            onOpenProject={(projectId) => navigation.navigate('ProjectDashboard', { projectId })}
            onOpenMeetups={(eventId) => navigation.navigate('EventMeetups', { eventId })}
            onOpenContests={() => navigation.navigate('ContestsList')}
            onOpenCalendar={() => navigation.navigate('CalendarBrowse')}
            onOpenInviteMeetups={() => navigation.navigate('InviteMeetupsHome')}
            onStartBrief={() => navigation.navigate('NewBrief')}
            onSeeAllProjects={() => navigation.navigate('AllProjects')}
            onOpenItems={() => navigation.getParent()?.navigate('OwnedItems')}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="NewBrief" options={{ title: 'New Project Brief' }}>
        {({ navigation }) => (
          <NewBriefScreen onSaved={(projectId) => navigation.replace('ProjectDashboard', { projectId })} />
        )}
      </Stack.Screen>

      <Stack.Screen name="AllProjects" options={{ title: 'My Projects' }}>
        {({ navigation }) => (
          <AllProjectsScreen onStartProject={() => navigation.navigate('NewBrief')} onOpenProject={(projectId) => navigation.navigate('ProjectDashboard', { projectId })} />
        )}
      </Stack.Screen>

      <Stack.Screen name="ContestsList" options={{ title: 'Contests' }}>
        {() => <ContestsListScreen />}
      </Stack.Screen>

      <Stack.Screen name="CalendarBrowse" options={{ title: 'Community Calendar' }}>
        {() => <CalendarBrowseScreen />}
      </Stack.Screen>

      <Stack.Screen
        name="ProjectDashboard"
        getId={({ params }) => params.projectId}
        options={({ route, navigation }) => ({
          title: 'Project overview',
        })}
      >
        {({ route, navigation }) => (
          <ProjectDashboardScreen
            projectId={route.params.projectId}
            onDeleted={()=>navigation.navigate('AllProjects')}
            onEditProject={() => navigation.navigate('PlanningBrief', { projectId: route.params.projectId })}
            onOpenPlanning={(toolKey) => 
              toolKey 
                ? navigation.navigate('ProjectPlanning', { projectId: route.params.projectId, tool: toolKey }) 
                : navigation.navigate('ProjectPlanning', { projectId: route.params.projectId })
            }
            onOpenMeetups={(eventId) => navigation.navigate('EventMeetups', { eventId })}
            onChooseCharacter={(projectId, projectName) => navigation.navigate('CharacterCatalog', { projectId, projectName })}
            onCheckPieces={(projectId) => navigation.navigate('ReferenceReview', { projectId })}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="ProjectPlanning" component={ProjectPlanningScreen} options={{ title: 'Planning' }} />

      <Stack.Screen name="EventMeetups" options={{ title: 'Meetups' }}>
        {({ route }) => <EventMeetupsScreen eventId={route.params.eventId} />}
      </Stack.Screen>

      <Stack.Screen name="PlanningBrief" options={{ title: 'Project Brief' }}>
        {({ route, navigation }) => (
          <PlanningBriefScreen projectId={route.params?.projectId} briefId={route.params?.briefId} onSaved={(_briefId, projectId) => navigation.popTo('ProjectDashboard', { projectId })} onAnalyze={(briefId, linkedProjectId) => {
            const projectId = linkedProjectId ?? projects.find(p => p.reference_brief_id === briefId)?.project_id;
            if (projectId) navigation.navigate('ReferenceReview', { projectId });
          }} />
        )}
      </Stack.Screen>

      <Stack.Screen name="CharacterCatalog" options={({ route }) => ({ title: `Choosing for: ${route.params.projectName}` })}>
        {({ route, navigation }) => {
          const { setProjectCharacter, setProjectCustomCharacter } = useProjects();
          const { getCharacterById, getVariantsByCharacterId } = require('../data');
          
          return (
            <CharacterBrowseScreen
              mode="project-picker"
              navigation={navigation}
              onSelectCharacter={(characterId: string) => {
                // Get first variant for selected catalog character
                const variants = getVariantsByCharacterId(characterId);
                if (variants && variants.length > 0) {
                  setProjectCharacter(route.params.projectId, characterId, variants[0].variant_id);
                  navigation.goBack();
                }
              }}
              onSelectCustomCharacter={(customCharacter) => {
                // Store custom character snapshot
                setProjectCustomCharacter(
                  route.params.projectId,
                  customCharacter.id,
                  customCharacter.name,
                  customCharacter.series,
                  customCharacter.image
                );
                navigation.goBack();
              }}
            />
          );
        }}
      </Stack.Screen>

      <Stack.Screen name="CreateCharacter" component={CreateCharacterScreen} options={{ title: 'Add My Character' }} />

      <Stack.Screen name="ReferenceReview" options={{ title: 'Reference components' }}>
        {({ route, navigation }) => (
          <ReferenceReviewProjectScreen 
            projectId={route.params.projectId} 
            onSaved={() => {
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="CreateProject" options={{ title: 'New Project' }}>
        {({ navigation }) => (
          <CreateProjectScreen
            onCreated={(projectId) =>
              navigation.replace('ProjectDashboard', { projectId })
            }
            onBrowseCharacters={() => navigation.getParent()?.navigate('Characters')}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="InviteMeetupsHome" component={InviteMeetupsHomeScreen} options={{ title: 'Invite Meetups' }} />

      <Stack.Screen name="CreateInviteMeetup" component={CreateInviteMeetupScreen} options={{ title: 'Create Meetup' }} />

      <Stack.Screen name="InviteMeetupDetail" component={InviteMeetupDetailScreen} options={{ title: 'Meetup Details' }} />

      <Stack.Screen name="JoinInviteMeetup" component={JoinInviteMeetupScreen} options={{ title: 'Join Meetup' }} />
    </Stack.Navigator>
  );
};
