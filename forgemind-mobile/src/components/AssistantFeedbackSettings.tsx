import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ConfirmationModal } from './ConfirmationModal';
import { assistantRequest, feedbackEnabled, setFeedbackEnabled } from '../services/AssistantService';
export function AssistantFeedbackSettings({ account }: { account: string }) {
  const { themeColors: c } = useTheme();
  const [enabled, setEnabled] = useState(false), [loaded, setLoaded] = useState(false), [confirm, setConfirm] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  useEffect(() => { let active = true; setLoaded(false); setEnabled(false); void feedbackEnabled(account).then(value => { if (active) { setEnabled(value); setLoaded(true); } }).catch(() => { if(active) setMessage('Could not read feedback setting. Saving stays off.'); }); return () => { active = false; }; }, [account]);
  return <View style={{ padding: 12, gap: 10 }}>
    <Text style={{color:c.text,fontWeight:'700'}}>Assistant feedback settings</Text>
    <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{checked:enabled,disabled:!loaded||busy}} aria-checked={enabled} disabled={!loaded||busy} onPress={async () => { setBusy(true); try { await setFeedbackEnabled(account,!enabled); setEnabled(!enabled); setMessage('Feedback setting saved.'); } catch {setMessage('Setting could not be saved.');} finally {setBusy(false);} }} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.text}}>{enabled?'☑':'☐'} Help improve ForgeMind (saves my feedback)</Text></TouchableOpacity>
    <Text style={{color:c.textSecondary}}>Default off. Only your structured result, answer text, provider and thumb are saved for human review. No conversation is saved. Nothing trains automatically. Turning this off keeps earlier feedback until you delete it.</Text>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Delete my feedback" onPress={()=>setConfirm(true)} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.primary}}>Delete my feedback</Text></TouchableOpacity>
    {message ? <Text accessibilityRole="status" style={{color:c.text}}>{message}</Text> : null}
    <ConfirmationModal visible={confirm} title="Delete my feedback?" message="This deletes all assistant feedback saved for your account." confirmText="Delete my feedback" confirmStyle="destructive" busy={busy} onCancel={()=>setConfirm(false)} onConfirm={async()=>{setBusy(true);try{await assistantRequest('/feedback','DELETE');setMessage('Your feedback was deleted.');setConfirm(false);}catch(e){setMessage((e as Error).message);}finally{setBusy(false);}}}/>
  </View>;
}
