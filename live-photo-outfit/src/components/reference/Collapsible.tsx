import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { layout, spacing, typography } from '../../theme';
import { ReferenceCard } from './ReferenceCard';

export function Collapsible({ title, children, initialExpanded = false, framed = true }: {
  title: string; children: React.ReactNode; initialExpanded?: boolean; framed?: boolean;
}) {
  const { themeColors: c } = useTheme();
  const [expanded, setExpanded] = useState(initialExpanded);
  const content = <>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={title}
      accessibilityState={{ expanded }} onPress={() => setExpanded(previous => !previous)}
      style={{ minHeight: layout.tapTargetMin, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <Text style={{ ...typography.buttonText, color: c.text, flex: 1 }}>{title}</Text>
      <Text accessibilityElementsHidden importantForAccessibility="no" style={{ ...typography.body, color: c.textSecondary }}>{expanded ? '⌃' : '⌄'}</Text>
    </TouchableOpacity>
    <View accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      style={{ display: expanded ? 'flex' : 'none', gap: spacing.md }}>{children}</View>
  </>;
  return framed ? <ReferenceCard>{content}</ReferenceCard> : <View style={{ gap: spacing.sm }}>{content}</View>;
}
