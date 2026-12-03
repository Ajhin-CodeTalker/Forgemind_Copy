import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { borderRadius, spacing, typography } from '../../theme';

/** Shared, wrapping section heading for project forms and overview content. */
export function PlanningSection({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  const { themeColors: c } = useTheme();
  return <View style={[styles.section, { backgroundColor: c.background, borderColor: c.border }]}>
    <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>{title}</Text>
    {description ? <Text style={[styles.description, { color: c.textSecondary }]}>{description}</Text> : null}
    {children}
  </View>;
}
const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, minWidth: 0 },
  title: { ...typography.h3, flexShrink: 1 },
  description: { ...typography.body, flexShrink: 1 },
});
