import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { spacing } from '../../theme';

export function Swatch({ hex, name }: { hex: string; name: string }) {
  const { themeColors: c } = useTheme();
  return <View accessible accessibilityRole="image" accessibilityLabel={name}
    style={{ width: spacing.xl, height: spacing.xl, backgroundColor: hex, borderWidth: 1, borderColor: c.border }} />;
}
