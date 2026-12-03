/**
 * ForgeMind Navigation - Cosplayer Tab Navigator v2 (Figma + Restored Features)
 * 5-tab navigation structure: Home / Projects / Plan / Marketplace / You
 * 
 * Tab Layout:
 * 1. Home: ProjectsScreen (dashboard with greeting, shortcuts)
 * 2. Projects: AllProjectsScreen (full project list with search)
 * 3. Plan: ProjectChooserScreen (project selector, planning tools)
 * 4. Marketplace: MarketplaceStackNavigator (buy/sell/trade)
 * 5. You: ProfileScreen (profile, settings, organizer admin)
 * 
 * Version: 2.1.0 - 2026-11-22 - Bug F: Home tab press resets to Home root
 */

import React from 'react';
import { Text } from 'react-native';
import { BottomTabBar, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ProjectStackNavigator } from './ProjectStackNavigator';
import { ProjectChooserStackNavigator } from './ProjectChooserStackNavigator';
import { ProjectListStackNavigator } from './ProjectListStackNavigator';
import { CharacterStackNavigator } from './CharacterStackNavigator';
import { OwnedItemStackNavigator } from './OwnedItemStackNavigator';
import { MarketplaceStackNavigator } from './MarketplaceStackNavigator';
import { ProfileStackNavigator } from './ProfileStackNavigator';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import type { NavigationProp } from '@react-navigation/native';

const Tab = createBottomTabNavigator();

const ICON_SIZE = 22;
const visibleTabs = ['Home', 'Projects', 'Plan', 'Marketplace', 'You'];

const tabLabels: Record<string, string> = {
  Home: 'Home',
  Projects: 'Projects',
  Plan: 'Plan',
  You: 'You',
  // Keep old routes accessible for backward compatibility (but not in tab bar)
  Characters: 'Characters',
  OwnedItems: 'My Items',
  Marketplace: 'Marketplace',
  Profile: 'Profile',
};

const iconMap: Record<
  string,
  { focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap }
> = {
  Home: { focused: 'home', unfocused: 'home-outline' },
  Projects: { focused: 'folder', unfocused: 'folder-outline' },
  Plan: { focused: 'pencil', unfocused: 'pencil-outline' },
  You: { focused: 'person', unfocused: 'person-outline' },
  // Keep old routes for backward compatibility
  Characters: { focused: 'people', unfocused: 'people-outline' },
  OwnedItems: { focused: 'shirt', unfocused: 'shirt-outline' },
  Marketplace: { focused: 'cart', unfocused: 'cart-outline' },
  Profile: { focused: 'person', unfocused: 'person-outline' },
};

export const CosplayerTabNavigator: React.FC = () => {
  const { themeColors } = useTheme();

  return (
    <Tab.Navigator
      tabBar={({ state, ...props }) => {
        const routes = state.routes.filter(route => visibleTabs.includes(route.name));
        const activeKey = state.routes[state.index].key;
        return <BottomTabBar {...props} state={{ ...state, routes, index: Math.max(0, routes.findIndex(route => route.key === activeKey)) }} />;
      }}
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textSecondary,
        tabBarAccessibilityLabel: tabLabels[route.name],
        tabBarLabel: ({ color }) => (
          <Text
            numberOfLines={1}
            style={{
              color,
              fontSize: 11,
              lineHeight: 14,
              textAlign: 'center',
              maxWidth: '100%',
              flexShrink: 1,
            }}
          >
            {route.name === 'Marketplace' ? 'Market' : tabLabels[route.name]}
          </Text>
        ),
        tabBarItemStyle: { minWidth: 0, paddingHorizontal: 0 },
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: themeColors.background,
          borderTopColor: themeColors.border,
          paddingBottom: 6,
          paddingTop: 4,
          height: 70,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontWeight: '600',
          fontSize: 11,
        },
        headerStyle: { backgroundColor: themeColors.primary },
        headerTintColor: themeColors.background,
        headerTitleStyle: { ...typography.h3, color: themeColors.background },
        tabBarIcon: ({ focused, color }) => {
          const names = iconMap[route.name];
          const iconName = focused ? names.focused : names.unfocused;
          return <Ionicons name={iconName} size={ICON_SIZE} color={color} />;
        },
      })}
    >
      {/* Tab 1: Home (ProjectsScreen with greeting & shortcuts) */}
      <Tab.Screen
        name="Home"
        component={ProjectStackNavigator}
        options={{ headerShown: false }}
        listeners={({ navigation }: { navigation: NavigationProp<any> }) => ({
          tabPress: (e) => {
            // Bug F fix: Reset Home stack to root on tab press
            e.preventDefault();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          },
        })}
      />

      {/* Tab 2: Projects (AllProjectsScreen full list, can jump to Plan tab) */}
      <Tab.Screen
        name="Projects"
        component={ProjectListStackNavigator}
        options={{ headerShown: false }}
      />

      {/* Tab 3: Plan (ProjectChooserScreen → ProjectDashboard → planning) */}
      <Tab.Screen
        name="Plan"
        component={ProjectChooserStackNavigator}
        options={{ headerShown: false }}
      />

      {/* Tab 4: Marketplace (buy/sell/trade) */}
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceStackNavigator}
        options={{
          headerShown: false,
        }}
      />

      {/* Tab 5: You (ProfileScreen with settings, diary, portfolio) */}
      <Tab.Screen
        name="You"
        component={ProfileStackNavigator}
        options={{ headerShown: false }}
      />

      {/* BACKWARD COMPATIBILITY ROUTES (accessible but not in tab bar) */}
      {/* These remain navigable via parent.navigate() for shortcuts */}
      <Tab.Screen
        name="Characters"
        component={CharacterStackNavigator}
        options={{
          title: 'Characters',
          headerShown: false,
          tabBarStyle: { display: 'none' },
          tabBarButton: () => null,
        }}
      />

      <Tab.Screen
        name="OwnedItems"
        component={OwnedItemStackNavigator}
        options={{
          title: 'My Items',
          headerShown: false,
          tabBarStyle: { display: 'none' },
          tabBarButton: () => null,
        }}
      />

      {/* Old Profile route for backward compatibility */}
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
          tabBarButton: () => null,
        }}
      />
    </Tab.Navigator>
  );
};
