import React from 'react';
import { Text, useWindowDimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CharacterStackNavigator } from './CharacterStackNavigator';
import { ProjectStackNavigator } from './ProjectStackNavigator';
import { OwnedItemStackNavigator } from './OwnedItemStackNavigator';
import { MarketplaceStackNavigator } from './MarketplaceStackNavigator';
import { ProfileStackNavigator } from './ProfileStackNavigator';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';

const Tab = createBottomTabNavigator();

const ICON_SIZE = 22;
const tabLabels: Record<string, string> = { Projects: 'Home', Characters: 'Characters', OwnedItems: 'My Items', Marketplace: 'Marketplace', Profile: 'Profile' };

const iconMap: Record<string, { focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap }> = {
  Projects:   { focused: 'folder',       unfocused: 'folder-outline' },
  Characters: { focused: 'people',       unfocused: 'people-outline' },
  OwnedItems: { focused: 'shirt',        unfocused: 'shirt-outline' },
  Marketplace:{ focused: 'cart',         unfocused: 'cart-outline' },
  Profile:    { focused: 'person',       unfocused: 'person-outline' },
};

export const CosplayerTabNavigator: React.FC = () => {
  const { themeColors } = useTheme();
  const { width } = useWindowDimensions();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textSecondary,
        tabBarAccessibilityLabel: tabLabels[route.name],
        tabBarLabel: ({ color }) => <Text style={{ color, fontSize: 11, lineHeight: 14, textAlign: 'center', maxWidth: '100%', flexShrink: 1 }}>{route.name === 'Marketplace' && width < 375 ? 'Market\nplace' : tabLabels[route.name]}</Text>,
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
      <Tab.Screen
        name="Projects"
        component={ProjectStackNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Characters"
        component={CharacterStackNavigator}
        options={{ title: 'Characters', headerShown: false }}
      />
      <Tab.Screen
        name="OwnedItems"
        component={OwnedItemStackNavigator}
        options={{ title: 'My Items', headerShown: false }}
      />
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceStackNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
};
