/**
 * ForgeMind Navigation - Project List Stack (Projects Tab)
 * Simple stack for Projects tab: shows AllProjectsScreen as entry point
 * On project selection, jumps to Plan tab with that project selected
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AllProjectsScreen } from '../screens/cosplayer/AllProjectsScreen';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';

export type ProjectListStackParamList = {
  AllProjects: undefined;
};

const Stack = createNativeStackNavigator<ProjectListStackParamList>();

export const ProjectListStackNavigator: React.FC = () => {
  const { themeColors } = useTheme();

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
        name="AllProjects"
        options={{ title: 'Projects', headerShown: false }}
      >
        {({ navigation }) => (
          <AllProjectsScreen
            onStartProject={() => navigation.getParent()?.navigate('Home', { screen: 'NewBrief' })}
            onOpenProject={(projectId) =>
              // Jump to Plan tab with the selected project
              navigation.getParent()?.navigate('Plan', {
                screen: 'ProjectDashboard',
                params: { projectId },
              })
            }
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};
