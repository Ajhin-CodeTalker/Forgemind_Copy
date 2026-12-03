import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, Share, Text, View } from 'react-native';
import type { OwnedAttire } from '../types/owned-attire';
import type { BaseBodySelection } from '../constants/bodyType';
import { buildItemCheck, formatItemCheck } from '../utils/itemCheck';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './buttons/Button';
export function ItemCheck({ items, body }: { items: OwnedAttire[]; body: BaseBodySelection }) {
  const { themeColors: c } = useTheme(); const [status, setStatus] = useState('');
  const rows = useMemo(() => buildItemCheck(items, body), [items, body]);
  const report = formatItemCheck(rows);
  return <View style={{ gap: 10 }}><Text accessibilityRole="header" style={{ color: c.text, fontWeight: '700', fontSize: 18 }}>Item check</Text>
    <Text style={{ color: c.textSecondary }}>Names and saved scan results only; photo shape and 3D fit are not verified.</Text>
    <Button title="Copy report" variant="secondary" onPress={() => { void (async () => {
      try { if (Platform.OS === 'web' && navigator.clipboard) { await navigator.clipboard.writeText(report); setStatus('Report copied.'); } else { await Share.share({ message: report }); setStatus('Choose a copy or share option.'); } }
      catch { setStatus('Select the report text below to copy it.'); }
    })(); }} />
    {status ? <Text accessibilityLiveRegion="polite" style={{ color: c.textSecondary }}>{status}</Text> : null}
    <ScrollView nestedScrollEnabled style={{ maxHeight: 450 }}><Text selectable accessibilityLabel="Item check report" style={{ color: c.text, lineHeight: 22 }}>{report}</Text></ScrollView>
  </View>;
}
