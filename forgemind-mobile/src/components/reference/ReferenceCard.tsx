import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { borderRadius, spacing } from '../../theme';
import { StandardCard } from '../cards/Card';

/** Use the existing card with one quiet, border-only treatment. */
export function ReferenceCard({ children, selected = false }: { children: React.ReactNode; selected?: boolean }) {
  const { themeColors: c } = useTheme();
  return <StandardCard style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: selected ? c.primary : c.border,
    borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, shadowOpacity: 0, elevation: 0 }}>
    {children}
  </StandardCard>;
}
