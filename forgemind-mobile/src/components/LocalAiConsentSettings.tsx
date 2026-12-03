import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '../contexts/UserContext';
import { Button } from './buttons/Button';
import { localAiConsent } from '../services/LocalAiConsentService';
import { CONSENT_TEXT } from '../constants/consentText';
import { getAiProvider, type AiProvider } from '../services/AiProviderService';
import type { AiChoice } from '../utils/localAiConsent';

function AccountSettings({ account }: { account: string }) {
  const { themeColors: c } = useTheme();
  const focused = useIsFocused();
  const [choice, setChoice] = useState<AiChoice>();
  const [provider, setProvider] = useState<AiProvider>('unknown');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const mounted = useRef(false);
  const lock = useRef(false);
  
  useEffect(() => {
    mounted.current = true;
    let active = true;
    setChoice(undefined); setError(''); setMessage('');
    
    // Get provider
    void getAiProvider().then(p => {
      if (active) setProvider(p);
    });
    
    // Get consent choice
    void localAiConsent.read(account)
      .then(value => { if (active) setChoice(value); })
      .catch(e => { if (active) setError((e as Error).message); });
    return () => { active = false; mounted.current = false; };
  }, [account, focused]);
  const change = async (next: AiChoice) => {
    if (lock.current || choice === undefined) return;
    lock.current = true; setBusy(true); setError(''); setMessage('');
    try {
      await localAiConsent.write(account, next);
      if (mounted.current) { setChoice(next); setMessage(CONSENT_TEXT.profile.saved); }
    } catch (e) { if (mounted.current) setError((e as Error).message); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <View style={{ padding: 16, gap: 12, borderWidth: 1, borderColor: c.border, borderRadius: 12 }}>
    <Text accessibilityRole="header" style={{ fontSize: 18, color: c.text }}>{CONSENT_TEXT.profile.title}</Text>
    <Text style={{ color: c.textSecondary }}>{provider === 'unknown' ? 'Choose how the local image service uses references. External AI asks permission for every request. Its provider is currently unavailable.' : CONSENT_TEXT.profile.description(provider)}</Text>
    <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{choice === undefined ? CONSENT_TEXT.profile.loading : `${CONSENT_TEXT.profile.current}: ${CONSENT_TEXT.profile.choices[choice]}`}</Text>
    {(['ask', 'allowed', 'declined'] as const).map(value => <View key={value} style={{ gap: 4 }}>
      <Button title={CONSENT_TEXT.profile.choices[value]} variant={choice === value ? 'primary' : 'secondary'} disabled={busy || choice === undefined} onPress={() => { void change(value); }} />
      <Text style={{ color: c.textSecondary }}>{CONSENT_TEXT.profile.details[value]}</Text>
    </View>)}
    {busy ? <Text style={{ color: c.text }}>{CONSENT_TEXT.profile.saving}</Text> : null}
    {message ? <Text accessibilityLiveRegion="polite" style={{ color: c.success }}>{message}</Text> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
  </View>;
}

export function LocalAiConsentSettings() {
  const { user } = useUser();
  return user?.email ? <AccountSettings key={user.email} account={user.email} /> : null;
}
