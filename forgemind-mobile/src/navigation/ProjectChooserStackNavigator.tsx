/**
 * ForgeMind Navigation - Project Chooser Stack (Plan Tab)
 * New stack for Plan tab: project selection -> project dashboard -> planning tools
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProjectChooserScreen } from '../screens/cosplayer/ProjectChooserScreen';
import { ProjectDashboardScreen } from '../screens/cosplayer/ProjectDashboardScreen';
import { CreateProjectScreen } from '../screens/cosplayer/CreateProjectScreen';
import { PlanningBriefScreen } from '../screens/cosplayer/PlanningBriefScreen';
import { ReferenceReviewProjectScreen } from '../screens/cosplayer/ReferenceReviewProjectScreen';
import { CharacterBrowseScreen } from '../screens/cosplayer/CharacterBrowseScreen';
import CreateCharacterScreen from '../screens/cosplayer/CreateCharacterScreen';
import { useProjects } from '../contexts/ProjectsContext';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import ProjectPlanningScreen from '../screens/cosplayer/ProjectPlanningScreen';

export type ProjectChooserStackParamList = {
  ProjectChooser: { initialProjectId?: string } | undefined;
  ProjectDashboard: { projectId: string };
  ProjectPlanning: { projectId: string; tool?: string };
  PlanningBrief: { briefId?: string; projectId?: string } | undefined;
  ReferenceReview: { projectId: string };
  CharacterCatalog: { projectId: string; projectName: string };
  CreateCharacter: undefined;
};

const Stack = createNativeStackNavigator<ProjectChooserStackParamList>();

export const ProjectChooserStackNavigator: React.FC = () => {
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
      <Stack.Screen
        name="ProjectChooser"
        component={ProjectChooserScreen}
        options={{
          title: 'Select a Project',
          headerBackVisible: false,
        }}
      />

      <Stack.Screen
        name="ProjectDashboard"
        getId={({ params }) => params.projectId}
        options={({ route }) => ({
          title: 'Project overview',
        })}
      >
        {({ route, navigation }) => (
          <ProjectDashboardScreen
            projectId={route.params.projectId}
            onDeleted={()=>navigation.getParent()?.navigate('Projects',{screen:'AllProjects'})}
            onEditProject={() =>
              navigation.navigate('PlanningBrief', {
                projectId: route.params.projectId,
              })
            }
            onOpenPlanning={(toolKey) =>
              toolKey
                ? navigation.navigate('ProjectPlanning', {
                    projectId: route.params.projectId,
                    tool: toolKey,
                  })
                : navigation.navigate('ProjectPlanning', {
                    projectId: route.params.projectId,
                  })
            }
            onOpenMeetups={(eventId) => {
              navigation.getParent()?.navigate('Home', { screen: 'EventMeetups', params: { eventId } });
            }}
            onChooseCharacter={(projectId, projectName) =>
              navigation.navigate('CharacterCatalog', { projectId, projectName })
            }
            onCheckPieces={(projectId) =>
              navigation.navigate('ReferenceReview', { projectId })
            }
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="ProjectPlanning"
        component={ProjectPlanningScreen}
        options={{ title: 'Planning' }}
      />

      <Stack.Screen
        name="PlanningBrief"
        options={{ title: 'Project Brief' }}
      >
        {({ route, navigation }) => (
          <PlanningBriefScreen
            projectId={route.params?.projectId}
            briefId={route.params?.briefId}
            onSaved={(_briefId, projectId) => {
              navigation.navigate('ProjectDashboard', { projectId });
            }}
            onAnalyze={(briefId, linkedProjectId) => {
              const projectId =
                linkedProjectId ??
                projects.find((p) => p.reference_brief_id === briefId)?.project_id;
              if (projectId)
                navigation.navigate('ReferenceReview', { projectId });
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="CharacterCatalog"
        options={({ route }) => ({
          title: `Choosing for: ${route.params.projectName}`,
        })}
      >
        {({ route, navigation }) => {
          const { setProjectCharacter, setProjectCustomCharacter } =
            useProjects();
          const { getCharacterById, getVariantsByCharacterId } =
            require('../data');

          return (
            <CharacterBrowseScreen
              mode="project-picker"
              navigation={navigation}
              onSelectCharacter={(characterId: string) => {
                // Get first variant for selected catalog character
                const variants = getVariantsByCharacterId(characterId);
                if (variants && variants.length > 0) {
                  setProjectCharacter(
                    route.params.projectId,
                    characterId,
                    variants[0].variant_id
                  );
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

      <Stack.Screen
        name="ReferenceReview"
        options={{ title: 'Reference components' }}
      >
        {({ route, navigation }) => (
          <ReferenceReviewProjectScreen
            projectId={route.params.projectId}
            onSaved={() => {
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};
