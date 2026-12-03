import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useProjects } from '../contexts/ProjectsContext';
import { ConfirmationModal } from './ConfirmationModal';
import { AssistantFeedbackSettings } from './AssistantFeedbackSettings';
import { CONSENT_TEXT } from '../constants/consentText';
import { AI_OFF, assistantHealth, assistantRequest, sendAssistantFeedback, type AssistantHelp, type AssistantQuestion } from '../services/AssistantService';
import { draftLabel, nextQuestion, rememberedAnswers, reviewEntries, type ConversationEntry as Entry } from '../utils/assistantConversation';
import { validateAssistantDraft } from '../utils/assistantDrafts';

export function FloatingAssistant({ projectId, account, onChanged }: { projectId: string; account: string; onChanged: () => void }) {
  const { themeColors: c } = useTheme(), insets = useSafeAreaInsets(), { applyAssistantAnswer } = useProjects();
  const [open,setOpen]=useState(false),[keyboard,setKeyboard]=useState(false),[busy,setBusy]=useState(false),[settings,setSettings]=useState(false),[consent,setConsent]=useState(false);
  const [help,setHelp]=useState<AssistantHelp>({facts:[],questions:[],provider:'rules'}),[selected,setSelected]=useState<AssistantQuestion|null>(null),[text,setText]=useState(''),[message,setMessage]=useState('');
  const [answers,setAnswers]=useState<Entry[]>([]),[provider,setProvider]=useState<'gemini'|'groq'|null>(null),[attempts,setAttempts]=useState(0),[editing,setEditing]=useState(false);
  const lock=useRef(false),input=useRef<React.ElementRef<typeof TextInput>>(null),scroll=useRef<React.ElementRef<typeof ScrollView>>(null),active=useRef(true),sequence=useRef(0),session=useRef(0);
  const path=`/${encodeURIComponent(projectId)}`;
  const current=(token:number)=>active.current&&session.current===token;
  useEffect(()=>{active.current=true;lock.current=false;setBusy(false);reset();setOpen(false);setAttempts(0);return()=>{active.current=false;session.current++;};},[projectId,account]);
  useEffect(()=>{const show=Keyboard.addListener('keyboardDidShow',()=>{setKeyboard(true);scroll.current?.scrollToEnd({animated:true});}),hide=Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false));return()=>{show.remove();hide.remove();};},[]);
  const run=async(action:(token:number)=>Promise<void>)=>{if(lock.current)return;const token=session.current;lock.current=true;setBusy(true);try{await action(token);}catch(e){if(current(token))setMessage((e as Error).message);}finally{if(current(token)){lock.current=false;setBusy(false);}}};
  const reset=()=>{setAnswers([]);setHelp({facts:[],questions:[],provider:'rules'});setSelected(null);setText('');setMessage('');setSettings(false);setEditing(false);setConsent(false);setProvider(null);};
  const load=async(token:number,initial=false)=>{
    let data:AssistantHelp;
    try{data=await assistantRequest(path);}catch{data={facts:['Unknown. Saved project data could not be read. Save and sync your brief and confirmed pieces in Project information, then tap Refresh.'],questions:[],provider:'rules'};}
    if(!current(token))return;
    setHelp(data);setSelected(null);
    if(initial)setAnswers([{message:data.facts.join('\n'),answer:'',draft:null,provider:'rules',id:++sequence.current,state:'draft'}]);
    setMessage(initial?'':'Saved project questions refreshed. Your drafts are still available for review.');
  };
  const show=()=>{session.current++;reset();setOpen(true);void run(async token=>{await load(token,true);const status=await assistantHealth();if(current(token))setProvider(status?.provider??null);});};
  const close=()=>{session.current++;lock.current=false;setBusy(false);Keyboard.dismiss();setOpen(false);reset();};
  const question=selected??nextQuestion(help.questions,answers);
  const pending=reviewEntries(answers);
  const lastBatch=Math.max(0,...answers.filter(e=>e.state==='applied').map(e=>e.batch??0));
  const applied=answers.filter(e=>e.draft&&e.state==='applied'&&e.batch===lastBatch);
  const send=(answer=text,q=question)=>void run(async token=>{
    if(!answer.trim()||!q)return;
    const history=rememberedAnswers(answers,help.questions).filter(a=>a.question_id!==q.id);
    const response=await assistantRequest(`${path}/answer`,'POST',{question_id:q.id,answer:answer.trim(),answers:history});
    if(response.draft)validateAssistantDraft(response.draft);
    if(!current(token))return;
    const entry:Entry={...response,answer:answer.trim(),question:q,accepted:response.accepted??!!response.draft,id:++sequence.current,state:'draft'};
    setAnswers(old=>[...old.map(a=>a.question?.id===q.id&&a.state==='draft'?{...a,state:'discarded' as const}:a),entry]);setSelected(null);setText('');setMessage('');setEditing(false);
  });
  const applyAll=(undo=false)=>void run(async token=>{
    const entries=undo?applied:pending;if(!entries.length)return;
    const drafts=(undo?[...entries].reverse():entries).filter(e=>e.draft).map(e=>e.draft!);
    if(drafts.length)await applyAssistantAnswer(projectId,drafts,undo);
    if(current(token)){const ids=new Set(entries.map(e=>e.id)),batch=++sequence.current;setAnswers(old=>old.map(e=>ids.has(e.id)?{...e,state:undo?'undone':'applied',batch}:e));setMessage(undo?'Changes undone.':'All reviewed answers applied.');onChanged();}
  });
  const askAI=()=>void run(async token=>{const status=await assistantHealth();if(!current(token))return;if(!status||attempts>=3){setProvider(null);setMessage(AI_OFF);return;}setProvider(status.provider);Keyboard.dismiss();setConsent(true);});
  const explain=()=>{setConsent(false);void run(async token=>{
    if(!provider||attempts>=3)return;setAttempts(n=>n+1);
    const response=await assistantRequest(`${path}/explain`,'POST',{consent:true,provider,answers:rememberedAnswers(answers,help.questions)});
    if(!current(token))return;
    setAnswers(old=>[...old,{id:++sequence.current,state:'draft',message:response.message,answer:'',draft:null,provider:response.provider}]);
    if(response.provider==='rules')setMessage(AI_OFF);
    else if(response.question_ids){const ids=response.question_ids;if(!Array.isArray(ids)||ids.some(id=>!help.questions.some(q=>q.id===id)))throw Error('Unknown. Ranking could not be checked.');setHelp(old=>({...old,questions:[...old.questions].sort((a,b)=>(ids.includes(a.id)?ids.indexOf(a.id):999)-(ids.includes(b.id)?ids.indexOf(b.id):999))}));setSelected(null);}
  });};
  const vote=(entry:Entry,thumb:1|-1)=>void run(async token=>{const saved=await sendAssistantFeedback(account,entry,thumb,entry.reason);if(current(token)){setAnswers(old=>old.map(a=>a.id===entry.id?{...a,thumb}:a));setMessage(saved?'Feedback saved for human review.':'Feedback is off. Nothing was saved.');}});
  const action=(label:string,onPress:()=>void,disabled=busy)=><TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[styles.action,{borderColor:c.border,opacity:disabled?0.5:1}]}><Text style={{color:c.primary,flexShrink:1}}>{label}</Text></TouchableOpacity>;
  const copy=provider?CONSENT_TEXT.assistant(provider):null;
  return <>
    {!keyboard&&!open?<TouchableOpacity accessibilityRole="button" accessibilityLabel="Talk to assistant" onPress={show} style={[styles.fab,{backgroundColor:c.primary}]}><Ionicons name="chatbubble-ellipses-outline" size={26} color="#fff"/></TouchableOpacity>:null}
    <Modal visible={open&&!consent} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS==='ios'?'padding':'height'}>
        <View accessibilityLabel="ForgeMind assistant panel" style={[styles.sheet,{backgroundColor:c.background,paddingBottom:Math.max(insets.bottom,12)}]}>
          <View style={styles.row}><Text accessibilityRole="header" style={{color:c.text,fontSize:20,fontWeight:'700',flex:1}}>ForgeMind assistant</Text>{action('Close',close,false)}</View>
          {!provider||message===AI_OFF?<Text style={{color:c.textSecondary}}>{AI_OFF}</Text>:null}
          <ScrollView ref={scroll} testID="assistant-thread" style={{flex:1,minHeight:0}} contentContainerStyle={{gap:12,paddingBottom:12}} keyboardShouldPersistTaps="handled" onContentSizeChange={()=>scroll.current?.scrollToEnd({animated:true})}>
            <Text style={{color:c.textSecondary}}>Answers stay here until Apply all. Closing clears this conversation and unsaved answers.</Text>
            <View style={styles.row}>{action('Refresh',()=>void run(token=>load(token)))}{action('AI: rank next steps',askAI,busy||!provider||attempts>=3)}{action('Feedback settings',()=>setSettings(v=>!v))}</View>
            {settings?<AssistantFeedbackSettings account={account}/>:null}
            {answers.map(entry=><View key={entry.id} style={{gap:8}}>
              {entry.answer?<View testID="assistant-user-bubble" style={[styles.bubble,{alignSelf:'flex-end',backgroundColor:c.primaryTint,borderColor:c.border}]}><Text style={{color:c.text,fontWeight:'600'}}>You</Text><Text style={{color:c.text}}>{entry.answer}</Text></View>:null}
              <View testID="assistant-reply-bubble" style={[styles.bubble,{alignSelf:'flex-start',borderColor:c.border}]}>
                <Text style={{color:c.text,fontWeight:'600'}}>Assistant</Text><Text style={{color:c.text}}>{entry.message}</Text><Text style={{color:c.textSecondary}}>Answered by {entry.provider}</Text>
                <View style={styles.row}>{action(`Thumbs up answer ${entry.id}`,()=>vote(entry,1))}{action(`Thumbs down answer ${entry.id}`,()=>vote(entry,-1))}</View>
                <View style={styles.row}>{['Wrong','Unclear','Missing info'].map(reason=><TouchableOpacity key={reason} accessibilityRole="checkbox" accessibilityLabel={`${reason} answer ${entry.id}`} accessibilityState={{checked:entry.reason===reason}} aria-checked={entry.reason===reason} disabled={busy} style={[styles.action,{borderColor:entry.reason===reason?c.primary:c.border}]} onPress={()=>setAnswers(old=>old.map(a=>a.id===entry.id?{...a,reason:a.reason===reason?undefined:reason}:a))}><Text style={{color:c.text}}>{reason}</Text></TouchableOpacity>)}</View>
              </View>
            </View>)}
            {pending.length?<View testID="assistant-answer-review" style={[styles.card,{borderColor:c.border}]}>
              <Text accessibilityRole="header" style={{color:c.text,fontSize:18,fontWeight:'700'}}>Review your answers</Text>
              {pending.map(e=><View key={e.id} style={{gap:4}}><Text style={{color:c.text}}>{e.question?.text}</Text><Text style={{color:c.text,fontWeight:'600'}}>{draftLabel(e)}</Text>{editing?action(`Edit answer ${e.id}`,()=>{setSelected(e.question??null);setText(e.answer);input.current?.focus();}):null}</View>)}
              <View style={styles.row}>{action('Apply all',()=>applyAll())}{action('Edit',()=>setEditing(v=>!v))}{action('Clear',()=>{setAnswers(old=>old.map(e=>e.state==='draft'&&e.question?{...e,state:'discarded'}:e));setSelected(null);setText('');setEditing(false);setMessage('Unsaved answers cleared. Your project was kept.');})}</View>
            </View>:null}
            {applied.length?action('Undo',()=>applyAll(true)):null}
            {message&&message!==AI_OFF?<Text accessibilityRole="status" style={{color:c.text,paddingVertical:6}}>{message}</Text>:null}
            <View testID="assistant-follow-up" style={{gap:8}}>
              <Text style={{color:c.text,fontWeight:'600'}}>{question?.text??'No more unanswered questions. Review your answers or refresh saved project data.'}</Text>
              {question?<View style={styles.row}>{question.choices.map(choice=><TouchableOpacity key={choice} accessibilityRole="button" accessibilityLabel={`Answer ${choice}`} disabled={busy} style={[styles.action,{borderColor:c.border}]} onPress={()=>send(choice)}><Text style={{color:c.primary}}>{choice}</Text></TouchableOpacity>)}</View>:null}
            </View>
          </ScrollView>
          <TextInput ref={input} accessibilityLabel="Assistant answer" value={text} onChangeText={setText} editable={!busy&&!!question} maxLength={1000} multiline placeholder="Type English or Taglish" placeholderTextColor={c.textSecondary} style={[styles.input,{color:c.text,borderColor:c.border}]}/>
          <View style={styles.row}>{action('Voice input',()=>{input.current?.focus();setMessage(Platform.OS==='web'?'Use device dictation (Windows: Win + H). Review and edit the transcript here, then tap Send.':'Tap the microphone on your keyboard and speak English or Taglish. Review and edit the transcript here, then tap Send.');},busy||!question)}{action('Send',()=>send(),busy||!text.trim()||!question)}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
    <ConfirmationModal visible={consent} title={copy?.title??'Allow this request?'} message={copy?.message??''} confirmText="Yes, send this request" cancelText="No" stackedActions scrollable onConfirm={explain} onCancel={()=>setConsent(false)}/>
  </>;
}
const styles=StyleSheet.create({fab:{position:'absolute',right:16,bottom:16,width:56,height:56,borderRadius:28,alignItems:'center',justifyContent:'center',elevation:8,zIndex:10},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.45)'},sheet:{height:'90%',width:'100%',maxWidth:640,alignSelf:'center',borderTopLeftRadius:20,borderTopRightRadius:20,padding:16,gap:10,minHeight:0},row:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8},action:{borderWidth:1,borderRadius:10,paddingHorizontal:12,paddingVertical:10,minHeight:44,justifyContent:'center',maxWidth:'100%'},card:{borderWidth:1,borderRadius:12,padding:12,gap:10},bubble:{borderWidth:1,borderRadius:12,padding:12,gap:8,maxWidth:'94%',minWidth:0},input:{borderWidth:1,borderRadius:10,padding:10,minHeight:48,maxHeight:80}});
