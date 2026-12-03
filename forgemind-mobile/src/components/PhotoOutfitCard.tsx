import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from './buttons/Button';
import { PhotoSendConsentModal } from './PhotoSendConsentModal';
import { useTheme } from '../contexts/ThemeContext';
import type { BaseBodySelection } from '../constants/bodyType';
import { requestOutfitFromPhoto } from '../services/OutfitPhotoService';
import { OUTFIT_SLOTS } from '../types/outfitPhoto';
import type { OutfitPhotoResult, PhotoSendConsent } from '../types/outfitPhoto';
import { getAiProvider, type AiProvider } from '../services/AiProviderService';

interface Props {
  image: string;
  body: BaseBodySelection;
  disabled: boolean;
}

export function PhotoOutfitCard({ image, body, disabled }: Props) {
  const { themeColors: c } = useTheme();
  const [consentVisible, setConsentVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<OutfitPhotoResult>();
  const [error, setError] = useState('');
  const [provider, setProvider] = useState<AiProvider>('unknown');
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    setConsentVisible(false);
    setResult(undefined);
    setError('');
    setSending(false);
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [image, body]);

  const openConsent = async () => {
    const detectedProvider = await getAiProvider('photo');
    setProvider(detectedProvider);
    
    if (detectedProvider === 'unknown') {
      setError('AI unavailable. Enter pieces manually.');
      return;
    }
    
    setConsentVisible(true);
  };

  const send = async (consent: PhotoSendConsent) => {
    if (pending.current || disabled || !image) return;
    setConsentVisible(false);
    const controller = new AbortController();
    pending.current = controller;
    setSending(true);
    setError('');
    setResult(undefined);
    try {
      const response = await requestOutfitFromPhoto({ image, body, consent, signal: controller.signal });
      if (!controller.signal.aborted) setResult(response);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Analysis failed. Try again.');
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setSending(false);
      }
    }
  };

  return (
    <View style={styles.card}>
      <Button variant="secondary" title="Describe with external AI"
        disabled={disabled || !image || sending} onPress={openConsent} fullWidth />
      {provider !== 'unknown' && (
        <PhotoSendConsentModal 
          visible={consentVisible} 
          provider={provider}
          onCancel={() => setConsentVisible(false)}
          onConfirm={consent => { void send(consent); }} 
        />
      )}
      {sending ? <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>Sending...</Text> : null}
      {error ? <>
        <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text>
        <Button variant="secondary" title="Retry" disabled={disabled || !image || sending}
          onPress={openConsent} />
      </> : null}
      {result ? <View style={styles.card}>
        <Text accessibilityRole="header" style={{ color: c.text, fontWeight: '700' }}>Photo outfit result</Text>
        <Text style={{ color: c.text }}>Body: {result.body}</Text>
        <Text style={{ color: c.text }}>Suggestion only. Check it before use.</Text>
        <Text style={{ color: c.textSecondary }}>Confidence is a fixed band, not measured accuracy.</Text>
        {OUTFIT_SLOTS.map(slot => {
          const piece = result.slots[slot];
          return <View key={slot} style={styles.row}>
            <Text style={{ color: c.text }}>{slot} | Tier: {piece?.tier ?? 'N/A'} | Confidence: {piece?.confidence ?? 'N/A'}</Text>
            {piece?.color ? <View accessibilityLabel={`Main color ${piece.color}`} style={[styles.swatch, { backgroundColor: piece.color }]} /> : null}
            <Text style={{ color: c.text }}>{piece?.color ?? 'Color not provided'}{!piece ? ' | No piece' : ''}</Text>
          </View>;
        })}
        {result.notes.map((note, index) => <Text key={index} style={{ color: c.text }}>{note}</Text>)}
        {result.hidden.length ? <Text style={{ color: c.text }}>Hidden slots: {result.hidden.join(', ')}</Text> : null}
      </View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  swatch: { width: 24, height: 24, borderWidth: 1, borderColor: '#777777' },
});
