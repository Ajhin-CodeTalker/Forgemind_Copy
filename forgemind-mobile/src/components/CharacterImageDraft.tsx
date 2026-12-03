import React, { useEffect, useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button } from './buttons/Button';
import { PhotoSendConsentModal } from './PhotoSendConsentModal';
import { getAiProvider, type AiProvider } from '../services/AiProviderService';
import { requestCostumeAnalysis } from '../services/CostumeAnalysisService';
import { checkedImageData } from '../utils/referenceImage';
import { MAX_REFERENCE_BYTES } from '../utils/planningBriefs';
import type { PhotoSendConsent } from '../types/outfitPhoto';

/** Local draft only. Sending and applying suggestions are separate user actions. */
export function CharacterImageDraft({ disabled, onImage, onSuggestions }: {
  disabled: boolean; onImage: (image: string) => void;
  onSuggestions: (colors: string[], tags: string[]) => void;
}) {
  const [image, setImage] = useState(''), [error, setError] = useState('');
  const [provider, setProvider] = useState<AiProvider>('unknown');
  const [consent, setConsent] = useState(false), [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<{ colors: string[]; tags: string[] } | null>(null);
  const pending = useRef<AbortController | null>(null), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; pending.current?.abort(); }; }, []);
  const pick = async () => {
    setError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.6 });
      if (result.canceled || !alive.current) return;
      const next = checkedImageData(result.assets[0].base64 ?? '', MAX_REFERENCE_BYTES);
      if (!/^data:image\/(jpeg|png);/.test(next)) throw Error('Choose a JPEG or PNG illustration.');
      setImage(next); setDraft(null); onImage(next);
    } catch (e) { if (alive.current) setError((e as Error).message); }
  };
  const send = async (choice: PhotoSendConsent) => {
    if (pending.current || !image) return;
    const controller = new AbortController(); pending.current = controller; setConsent(false); setBusy(true); setError('');
    try {
      const { analysis } = await requestCostumeAnalysis({ image, skill: 'unknown', tools: [], consent: choice, signal: controller.signal });
      if (!controller.signal.aborted && alive.current) setDraft({ colors: analysis.color_palette, tags: [...new Set([analysis.style, ...analysis.distinctive_features])].filter(x => x !== 'UNKNOWN') });
    } catch (e) { if (alive.current && !controller.signal.aborted) setError((e as Error).message); }
    finally { pending.current = null; if (alive.current) setBusy(false); }
  };
  return <View style={{ gap: 10 }}>
    <Text>Optional fictional character illustration. The name and series are entered by you.</Text>
    <Button title={image ? 'Replace reference illustration' : 'Choose reference illustration'} disabled={disabled || busy} onPress={() => { void pick(); }} />
    {image ? <>
      <Image source={{ uri: image }} accessibilityLabel="Character reference draft" style={{ height: 180, width: '100%' }} resizeMode="contain" />
      <Button title="Suggest colors and style tags" disabled={disabled || busy} onPress={() => {
        setError(''); void getAiProvider().then(value => { if (!alive.current) return; setProvider(value); if (value === 'unknown') setError('AI unavailable. Enter colors and tags manually.'); else setConsent(true); });
      }} />
    </> : null}
    {busy ? <Button title="Cancel analysis" onPress={() => pending.current?.abort()} /> : null}
    {draft ? <>
      <Text>Proposed colors: {draft.colors.join(', ') || 'unknown'}. Proposed tags: {draft.tags.join(', ') || 'unknown'}. Review these before using them.</Text>
      <Button title="Use proposed colors and tags in form" disabled={disabled || busy} onPress={() => { onSuggestions(draft.colors, draft.tags); setDraft(null); }} />
      <Button title="Discard suggestions" variant="secondary" onPress={() => setDraft(null)} />
    </> : null}
    {error ? <Text accessibilityRole="alert">{error} Manual entry remains available.</Text> : null}
    {provider !== 'unknown' ? <PhotoSendConsentModal visible={consent} provider={provider} onCancel={() => setConsent(false)} onConfirm={choice => { void send(choice); }} /> : null}
  </View>;
}
