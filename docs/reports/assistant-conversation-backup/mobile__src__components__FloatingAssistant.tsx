import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useProjects } from '../contexts/ProjectsContext';
import { ConfirmationModal } from './ConfirmationModal';
import { AssistantFeedbackSettings } from './AssistantFeedbackSettings';
import { CONSENT_TEXT } from '../constants/consentText';
import { AI_OFF, assistantHealth, assistantRequest, sendAssistantFeedback, type AssistantAnswer, type AssistantHelp, type AssistantQuestion } from '../services/AssistantService';
type Entry = AssistantAnswer & { id: number; state: 'draft' | 'applied' | 'undone'; reason?: string; thumb?: number };
export function FloatingAssistant({ projectId, account, onChanged }: { projectId: string; account: string; onChanged: () => void }) {
  const { themeColors: c } = useTheme(), insets = useSafeAreaInsets(), { applyAssistantAnswer } = useProjects();
  const [open,setOpen]=useState(false),[keyboard,setKeyboard]=useState(false),[busy,setBusy]=useState(false),[settings,setSettings]=useState(false),[consent,setConsent]=useState(false);
  const [help,setHelp]=useState<AssistantHelp>({facts:[],questions:[],provider:'rules'}),[selected,setSelected]=useState<AssistantQuestion|null>(null),[text,setText]=useState(''),[message,setMessage]=useState('');
  const [answers,setAnswers]=useState<Entry[]>([]),[provider,setProvider]=useState<'gemini'|'groq'|null>(null),[attempts,setAttempts]=useState(0);
  const lock=useRef(false),input=useRef<React.ElementRef<typeof TextInput>>(null),active=useRef(true),sequence=useRef(0);
  const path=`/${encodeURIComponent(projectId)}`;
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  useEffect(()=>{const show=Keyboard.addListener('keyboardDidShow',()=>setKeyboard(true)),hide=Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false));return()=>{show.remove();hide.remove();};},[]);
  const run=async(action:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);try{await action();}catch(e){if(active.current)setMessage((e as Error).message);}finally{lock.current=false;if(active.current)setBusy(false);}};
  const load=async()=>{
    let data: AssistantHelp;
    try { data=await assistantRequest(path); }
    catch { data={facts:['Unknown. Saved project data could not be read. Save and sync your brief and confirmed pieces in Project information, then tap Refresh.'],questions:[],provider:'rules'}; }
    if(active.current){setHelp(data);setSelected(data.questions[0]??null);setAnswers(old=>[...old,{message:data.facts.join('\n'),answer:'',draft:null,provider:'rules',id:++sequence.current,state:'draft'}]);}
  };
  const show=()=>void run(async()=>{setOpen(true);setMessage('');await load();const status=await assistantHealth();if(active.current)setProvider(status?.provider??null);});
  const close=()=>{if(busy)return;Keyboard.dismiss();setOpen(false);setAnswers([]);setText('');setMessage('');setSelected(null);};
  const send=(answer=text,question=selected)=>void run(async()=>{if(!answer.trim())return;const response=await assistantRequest(`${path}/answer`,'POST',{question_id:question?.id,answer:answer.trim()});if(active.current){setAnswers(old=>[...old,{...response,answer:answer.trim(),id:++sequence.current,state:'draft'}]);setText('');setMessage('');}});
  const apply=(entry:Entry,undo=false)=>void run(async()=>{if(!entry.draft)return;if(undo&&entry.state==='draft'){setAnswers(old=>old.map(a=>a.id===entry.id?{...a,state:'undone'}:a));return;}await applyAssistantAnswer(projectId,entry.draft,undo);if(active.current){setAnswers(old=>old.map(a=>a.id===entry.id?{...a,state:undo?'undone':'applied'}:a));setMessage(undo?'Change undone.':'Applied from your answer.');onChanged();}});
  const askAI=()=>void run(async()=>{const status=await assistantHealth();if(!status||attempts>=3){setProvider(null);setMessage(AI_OFF);return;}setProvider(status.provider);setConsent(true);});
  const explain=()=>{setConsent(false);void run(async()=>{if(!provider||attempts>=3)return;setAttempts(n=>n+1);const response=await assistantRequest(`${path}/explain`,'POST',{consent:true,provider});if(active.current){setAnswers(old=>[...old,{id:++sequence.current,state:'draft',message:response.message,answer:'Rank saved project questions',draft:null,provider:response.provider}]);if(response.provider==='rules')setMessage(AI_OFF);else if(response.question_ids)setHelp(old=>({...old,questions:[...old.questions].sort((a,b)=>{const ai=response.question_ids.indexOf(a.id),bi=response.question_ids.indexOf(b.id);return(ai<0?999:ai)-(bi<0?999:bi);})}));}});};
  const vote=(entry:Entry,thumb:1|-1)=>void run(async()=>{const saved=await sendAssistantFeedback(account,entry,thumb,entry.reason);setAnswers(old=>old.map(a=>a.id===entry.id?{...a,thumb}:a));setMessage(saved?'Feedback saved for human review.':'Feedback is off. Nothing was saved.');});
  const action=(label:string,onPress:()=>void,disabled=busy)=><TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[styles.action,{borderColor:c.border,opacity:disabled?0.5:1}]}><Text style={{color:c.primary,flexShrink:1}}>{label}</Text></TouchableOpacity>;
  const copy=provider?CONSENT_TEXT.assistant(provider):null;
  return <>
    {!keyboard&&!open?<TouchableOpacity accessibilityRole="button" accessibilityLabel="Talk to assistant" onPress={show} style={[styles.fab,{backgroundColor:c.primary}]}><Ionicons name="chatbubble-ellipses-outline" size={26} color="#fff"/></TouchableOpacity>:null}
    <Modal visible={open&&!consent} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS==='ios'?'padding':'height'}>
        <View accessibilityLabel="ForgeMind assistant panel" style={[styles.sheet,{backgroundColor:c.background,paddingBottom:Math.max(insets.bottom,12)}]}>
          <View style={styles.row}><Text accessibilityRole="header" style={{color:c.text,fontSize:20,fontWeight:'700',flex:1}}>ForgeMind assistant</Text>{action('Close',close)}</View>
          <ScrollView style={{flexShrink:1,minHeight:0}} contentContainerStyle={{gap:12,paddingBottom:12}} keyboardShouldPersistTaps="handled">
            {!provider||message===AI_OFF?<Text style={{color:c.textSecondary}}>{AI_OFF}</Text>:null}
            <Text style={{color:c.textSecondary}}>Uses saved project data. Apply saves only the change you choose. Closing clears this chat.</Text>
            <View style={styles.row}>{action('Refresh',()=>void run(load))}{action('AI: rank next steps',askAI,busy||!provider||attempts>=3)}{action('Feedback settings',()=>setSettings(v=>!v))}</View>
            {settings?<AssistantFeedbackSettings account={account}/>:null}
            {help.questions.map(q=><View key={q.id} style={[styles.card,{borderColor:selected?.id===q.id?c.primary:c.border}]}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={q.text} onPress={()=>setSelected(q)}><Text style={{color:c.text,fontWeight:'600'}}>{q.text}</Text></TouchableOpacity>
              <View style={styles.row}>{q.choices.map(choice=><TouchableOpacity key={choice} accessibilityRole="button" accessibilityLabel={`${q.text} ${choice}`} disabled={busy} style={[styles.action,{borderColor:c.border}]} onPress={()=>{setSelected(q);send(choice,q);}}><Text style={{color:c.primary}}>{choice}</Text></TouchableOpacity>)}</View>
            </View>)}
            {answers.map(entry=><View key={entry.id} style={[styles.card,{borderColor:c.border}]}>
              <Text style={{color:c.text}}>{entry.message}</Text><Text style={{color:c.textSecondary}}>Answered by {entry.provider}</Text>
              {entry.draft?<><Text style={{color:c.text}}>Your draft: {entry.draft.value} ({entry.state})</Text><View style={styles.row}>{entry.state==='draft'?action(`Apply answer ${entry.id}`,()=>apply(entry)):null}{entry.state!=='undone'?action(`Undo answer ${entry.id}`,()=>apply(entry,true)):null}</View></>:null}
              <View style={styles.row}>{action(`Thumbs up answer ${entry.id}`,()=>vote(entry,1))}{action(`Thumbs down answer ${entry.id}`,()=>vote(entry,-1))}</View>
              <View style={styles.row}>{['Wrong','Unclear','Missing info'].map(reason=><TouchableOpacity key={reason} accessibilityRole="checkbox" accessibilityLabel={`${reason} answer ${entry.id}`} accessibilityState={{checked:entry.reason===reason}} style={[styles.action,{borderColor:entry.reason===reason?c.primary:c.border}]} onPress={()=>setAnswers(old=>old.map(a=>a.id===entry.id?{...a,reason:a.reason===reason?undefined:reason}:a))}><Text style={{color:c.text}}>{reason}</Text></TouchableOpacity>)}</View>
            </View>)}
          {message&&message!==AI_OFF?<Text accessibilityRole="status" style={{color:c.text,paddingVertical:6}}>{message}</Text>:null}
          <Text style={{color:c.textSecondary}}>{selected?.text??'Choose a question above, or type what you need.'}</Text>
          </ScrollView>
          <TextInput ref={input} accessibilityLabel="Assistant answer" value={text} onChangeText={setText} maxLength={1000} multiline placeholder="Type English or Taglish" placeholderTextColor={c.textSecondary} style={[styles.input,{color:c.text,borderColor:c.border}]}/>
          <View style={styles.row}>{action('Voice input',()=>{input.current?.focus();setMessage(Platform.OS==='web'?'Use device dictation (Windows: Win + H). Review and edit the transcript here, then tap Send.':'Tap the microphone on your keyboard and speak English or Taglish. Review and edit the transcript here, then tap Send.');})}{action('Send',()=>send(),busy||!text.trim())}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
    <ConfirmationModal visible={consent} title={copy?.title??'Allow this request?'} message={copy?.message??''} confirmText="Yes, send this request" cancelText="No" onConfirm={explain} onCancel={()=>setConsent(false)}/>
  </>;
}
const styles=StyleSheet.create({fab:{position:'absolute',right:16,bottom:16,width:56,height:56,borderRadius:28,alignItems:'center',justifyContent:'center',elevation:8,zIndex:10},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.45)'},sheet:{maxHeight:'90%',width:'100%',maxWidth:640,alignSelf:'center',borderTopLeftRadius:20,borderTopRightRadius:20,padding:16,gap:10,flexShrink:1},row:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8},action:{borderWidth:1,borderRadius:10,paddingHorizontal:12,paddingVertical:10,minHeight:44,justifyContent:'center',maxWidth:'100%'},card:{borderWidth:1,borderRadius:12,padding:12,gap:10},input:{borderWidth:1,borderRadius:10,padding:10,minHeight:48,maxHeight:96}});
