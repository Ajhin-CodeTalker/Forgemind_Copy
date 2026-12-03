import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { borderRadius, spacing, typography } from '../../theme';
import { StatusBadge } from '../badges/StatusBadge';

export function StatusChip({ text, tone = 'neutral' }: { text: string; tone?: 'neutral' | 'warning' | 'success' }) {
  const { themeColors: c } = useTheme();
  return <View style={{ alignSelf: 'flex-start', maxWidth: '100%', borderRadius: borderRadius.full,
    backgroundColor: tone === 'warning' ? c.warningTint : tone === 'success' ? c.successTint : c.raised }}>
    {tone === 'neutral' ? <Text style={{ ...typography.caption, color: c.textSecondary, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm }}>{text}</Text>
      : <StatusBadge status={tone === 'success' ? 'completed' : 'pending'} label={text} />}
  </View>;
}
