import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { borderRadius, layout, spacing, typography } from '../../theme';

export type ReferenceStep = 'pieces' | 'model' | 'learning';

export function SegmentedControl({ label, options, selected, onChange, tabs = false }: {
  label: string;
  options: { id: string; label: string; hint?: string }[];
  selected: string;
  onChange: (id: string) => void;
  tabs?: boolean;
}) {
  const { themeColors: c } = useTheme();
  return <View accessibilityRole={tabs ? 'tablist' : 'radiogroup'} accessibilityLabel={label}
    style={{ flexDirection: 'row', borderWidth: 1, borderColor: c.border, borderRadius: borderRadius.md, padding: spacing.xs, gap: spacing.xs }}>
    {options.map(option => <TouchableOpacity key={option.id}
      accessibilityRole={tabs ? 'tab' : 'radio'} accessibilityLabel={`${option.label}${option.hint ? `, ${option.hint}` : ''}`}
      accessibilityState={tabs ? { selected: selected === option.id } : { checked: selected === option.id }}
      onPress={() => onChange(option.id)}
      style={{ flex: 1, minWidth: 0, minHeight: layout.tapTargetMin, justifyContent: 'center', alignItems: 'center', padding: spacing.xs, borderRadius: borderRadius.sm, backgroundColor: selected === option.id ? c.primaryTint : c.surface }}>
      <Text style={{ ...typography.buttonText, color: selected === option.id ? c.primary : c.textSecondary, textAlign: 'center' }}>{option.label}</Text>
      {option.hint ? <Text style={{ ...typography.caption, color: c.textSecondary }}>{option.hint}</Text> : null}
    </TouchableOpacity>)}
  </View>;
}

export function StepTabs({ selected, onChange }: { selected: ReferenceStep; onChange: (step: ReferenceStep) => void }) {
  return <SegmentedControl tabs label="Reference steps" selected={selected} onChange={id => onChange(id as ReferenceStep)} options={[
    { id: 'pieces', label: 'Check pieces' },
    { id: 'model', label: 'See on model' },
    { id: 'learning', label: 'Help improve', hint: 'Optional' },
  ]} />;
}
