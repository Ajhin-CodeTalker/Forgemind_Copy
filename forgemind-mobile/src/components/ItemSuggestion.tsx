import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './buttons/Button';

export interface SuggestionOption { key: string; label: string }
interface Props {
  category: string;
  name: string;
  colorName: string;
  color: string;
  options: SuggestionOption[];
  lowConfidence?: boolean;
  tipUnsupported?: boolean;
  onChoose: (key: string) => void;
  onEdit: () => void;
  onSkip?: () => void;
}

/** One presentation for suggestions regardless of where the photo came from. */
export function ItemSuggestion({ category, name, colorName, color, options, lowConfidence, tipUnsupported, onChoose, onEdit, onSkip }: Props) {
  const { themeColors: c } = useTheme();
  // Avoid duplicate label: if name already starts with category, skip redundant prefix
  const displayName = name.toLowerCase().startsWith(category.toLowerCase()) ? name : `${category} · ${name}`;
  return <View style={{ padding: 12, gap: 6 }}>
    <Text style={{ color: c.text }}>We think: {displayName}</Text>
    {lowConfidence ? <Text style={{ color: c.textSecondary }}>Closest available shape; shape is low confidence.</Text> : null}
    <View accessibilityLabel={`Suggested color ${colorName}`} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: color, borderWidth: 1, borderColor: c.border }} />
    {tipUnsupported ? <Text style={{ color: c.textSecondary }}>Tip color is not supported on this shape.</Text> : null}
    {options.slice(0, 3).map((option, index) => <Button key={option.key} title={`${index === 0 ? 'Confirm: ' : 'Choose: '}${option.label}`} variant="secondary" onPress={() => onChoose(option.key)} />)}
    <TouchableOpacity accessibilityRole="button" onPress={onEdit}><Text style={{ color: c.primary }}>Edit color or style</Text></TouchableOpacity>
    {onSkip ? <TouchableOpacity accessibilityRole="button" onPress={onSkip}><Text style={{ color: c.primary }}>Skip</Text></TouchableOpacity> : null}
  </View>;
}
