/** Shared controls. An empty slot cannot manufacture a costume piece. */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Button } from './buttons/Button';
import { useTheme } from '../contexts/ThemeContext';
import { getSlotDefinitions, getSlotDefaultColor, getColorFromName } from '../utils/outfitStore';
import pieces from '../data/costumePieces.json';
import costumeStyles from '../data/costumeStyles.json';
import { garmentManifest } from '../utils/blenderGarments';
import { wigManifest } from '../utils/blenderWigs';
import wigConfig from '../data/wigConfig.json';
import { spacing, borderRadius, layout, typography } from '../theme';
import { ColorWheel } from './ColorWheel';
import { getColorName } from '../utils/colorNames';

interface Props {
  bodyType: string;
  enabledPieces: Set<string>;
  pieceColors: Map<string, string>;
  pieceStyles?: Map<string, Record<string, string>>;
  assignedItems?: Record<string, string | undefined>;
  togglePiece: (slot: string, on: boolean) => void;
  setColor: (slot: string, color: string) => void;
  setStyle?: (slot: string, key: string, value: string) => void;
  wearFull: () => void;
  removeAll: () => void;
  targetColorSwatches?: string[];
  targetColorsBySlot?: Record<string, string[]>;
  disabled?: boolean;
  onlySlot?: string;
  showBulkActions?: boolean;
  showPieceToggle?: boolean;
}

function CustomColor({ slot, onChange, disabled }: { slot: string; onChange: (value: string) => void; disabled?: boolean }) {
  const { themeColors: c } = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  return <View style={{ gap: spacing.xs }}>
    <View style={styles.row}>
      <TextInput accessibilityLabel={`Custom ${slot} color`} value={value} onChangeText={setValue} placeholder="#RRGGBB or color name" placeholderTextColor={c.textSecondary} autoCapitalize="none" editable={!disabled} style={[styles.input, { color: c.text, borderColor: c.border }]} />
      <Button sentenceCase title="Apply color" disabled={disabled} variant="secondary" onPress={() => {
        const color = getColorFromName(value);
        if (!color) { setError('Enter a hex color such as #34A7B2.'); return; }
        setError(''); onChange(color);
      }} />
    </View>
    {error ? <Text accessibilityRole="alert" style={{ ...typography.body, color: c.error }}>{error}</Text> : null}
  </View>;
}

export function OutfitControls({ bodyType, enabledPieces, pieceColors, pieceStyles = new Map(), assignedItems = {},
  togglePiece, setColor, setStyle, wearFull, removeAll, targetColorSwatches = [], targetColorsBySlot = {}, disabled,
  onlySlot, showBulkActions = true, showPieceToggle = true }: Props) {
  const { themeColors: c } = useTheme();
  return <View style={styles.controls}>
    {showBulkActions ? <View style={styles.row}>
      <Button sentenceCase title="Wear full costume" variant="secondary" onPress={wearFull} disabled={disabled} />
      <Button sentenceCase title="Remove all" variant="secondary" onPress={removeAll} disabled={disabled} />
    </View> : null}
    {getSlotDefinitions().filter(definition => !onlySlot || definition.id === onlySlot).map(definition => {
      const slot = definition.id;
      const on = enabledPieces.has(slot);
      const targets = [...new Set((targetColorsBySlot[slot] ?? targetColorSwatches).map(getColorFromName).filter((color): color is string => !!color))];
      const swatches = [...new Set([...targets, ...pieces.colorPresets])].slice(0, 8);
      const current = getColorFromName(pieceColors.get(slot)) ?? getSlotDefaultColor(slot);
      const styleDefinitions = (costumeStyles as Record<string, any>)[slot];
      const garmentOptions = garmentManifest.filter(entry => entry.gender === bodyType && entry.slot === slot && entry.status === 'ready' && !!entry.file);
      return <View key={slot} style={[styles.slot, { borderColor: c.border }]}>
        {showPieceToggle ? <TouchableOpacity accessibilityRole="switch" accessibilityLabel={`Show ${definition.label}`} accessibilityState={{ checked: on, disabled: disabled || !assignedItems[slot] }} disabled={disabled || !assignedItems[slot]} onPress={() => togglePiece(slot, !on)} style={[styles.toggle, { backgroundColor: on ? c.primary : c.card }]}>
          <Text style={{ ...typography.body, color: on ? c.textOnPrimary : c.text }}>{definition.label}: {on ? 'Shown' : assignedItems[slot] ? 'Hidden' : 'Empty'}</Text>
        </TouchableOpacity> : null}
        {on ? <>
          {setStyle && slot === 'wig' ? <View style={styles.row}>
            <Text style={{ ...typography.body, color: c.textSecondary }}>Wig</Text>
            {[{ presetId: wigConfig.proceduralId, label: 'Procedural', labelStatus: '' }, ...wigManifest.filter(entry => entry.status === 'ready' && entry.gender === bodyType)].map(option => <TouchableOpacity key={option.presetId} accessibilityRole="button" accessibilityLabel={`Wig ${option.label}`} accessibilityState={{ selected: (pieceStyles.get(slot)?.[wigConfig.selectionKey] ?? wigConfig.proceduralId) === option.presetId }} disabled={disabled} onPress={() => setStyle(slot, wigConfig.selectionKey, option.presetId)} style={[styles.toggle, { borderWidth: 1, borderColor: c.border }]}>
              <Text style={{ ...typography.body, color: c.text }}>{option.label}{option.labelStatus ? ` (${option.labelStatus} / UNVERIFIED)` : ''}</Text>
            </TouchableOpacity>)}
            <TouchableOpacity accessibilityRole="switch" accessibilityLabel="Wig sway" accessibilityState={{ checked: (pieceStyles.get(slot)?.sway ?? (wigConfig.sway.defaultOn ? 'on' : 'off')) === 'on' }} disabled={disabled} onPress={() => setStyle(slot, 'sway', (pieceStyles.get(slot)?.sway ?? (wigConfig.sway.defaultOn ? 'on' : 'off')) === 'on' ? 'off' : 'on')} style={styles.toggle}>
              <Text style={{ ...typography.body, color: c.text }}>Sway: {(pieceStyles.get(slot)?.sway ?? (wigConfig.sway.defaultOn ? 'on' : 'off'))}</Text>
            </TouchableOpacity>
          </View> : null}
          {setStyle && garmentOptions.length ? <View style={styles.row}>
            <Text style={{ ...typography.body, color: c.textSecondary }}>Garment</Text>
            {[{ id: 'auto', label: 'Use style' }, ...garmentOptions].map(option => <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityLabel={`Garment ${option.label}`} disabled={disabled} onPress={() => setStyle(slot, 'garment', option.id)} style={[styles.toggle, { borderWidth: 1, borderColor: c.border, backgroundColor: (pieceStyles.get(slot)?.garment ?? 'auto') === option.id ? c.primaryTint : c.card }]}>
              <Text style={{ ...typography.body, color: c.text }}>{option.label}</Text>
            </TouchableOpacity>)}
          </View> : null}
          <Text style={{ ...typography.body, color: c.textSecondary }}>Color: {getColorName(undefined, current)}</Text>
          {definition.recolor ? <>
            <View style={styles.row}>
              {swatches.map(hex => <TouchableOpacity key={hex} accessibilityRole="button" accessibilityLabel={`${definition.label} color ${getColorName(undefined, hex)}`} accessibilityState={{ selected: current === hex }} disabled={disabled} onPress={() => setColor(slot, hex)} style={[styles.swatch, { backgroundColor: hex, borderColor: current === hex ? c.primary : c.border, borderWidth: current === hex ? 3 : 1 }]} />)}
            </View>
            {targets.includes(current) ? <Text style={{ ...typography.body, color: c.success }}>Matches character color</Text> : null}
            {!disabled ? <ColorWheel color={current} onChange={color => setColor(slot, color)} /> : null}
          </> : null}
          {setStyle && styleDefinitions ? Object.entries(styleDefinitions).map(([key, raw]) => {
            const definition = raw as { label?: string; options?: { id: string; label: string }[] };
            return definition.options ? <View key={key} style={styles.row}>
              <Text style={{ ...typography.body, color: c.text }}>{definition.label}:</Text>
              {definition.options.map(option => <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityLabel={`${definition.label}: ${option.label}`} disabled={disabled} onPress={() => setStyle(slot, key, option.id)} style={[styles.toggle, { borderWidth: 1, borderColor: c.border, backgroundColor: pieceStyles.get(slot)?.[key] === option.id ? c.primaryTint : c.card }]}>
                <Text style={{ ...typography.body, color: c.text }}>{option.label}</Text>
              </TouchableOpacity>)}
            </View> : null;
          }) : null}
        </> : null}
      </View>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  controls: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  slot: { borderTopWidth: 1, paddingTop: spacing.md, gap: spacing.sm },
  toggle: { minHeight: layout.tapTargetMin, alignSelf: 'flex-start', padding: spacing.md, borderRadius: borderRadius.md },
  swatch: { width: layout.tapTargetMin, height: layout.tapTargetMin, borderRadius: borderRadius.md },
  input: { ...typography.body, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm, minWidth: 150, flexGrow: 1 },
});
