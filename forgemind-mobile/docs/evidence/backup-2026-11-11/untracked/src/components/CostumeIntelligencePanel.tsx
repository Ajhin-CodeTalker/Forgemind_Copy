import React,{useEffect,useRef,useState} from 'react';
import { Text,TouchableOpacity,View } from 'react-native';
import { Button,ConfirmationModal } from './index';
import { Collapsible } from './reference/Collapsible';
import { CostumeOverview,CostumePieceDetails } from './CostumeAnalysisDetails';
import { useTheme } from '../contexts/ThemeContext';
import { CONSENT_TEXT } from '../constants/consentText';
import { createSendConsent } from '../utils/photoConsent';
import { requestCostumeAnalysis } from '../services/CostumeAnalysisService';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { planningBriefs } from '../services/PlanningBriefService';
import { appendCostumeProposal } from '../utils/costumeReview';
import type { CostumeAnalysis } from '../utils/costumeAnalysis';
import type { SharedProjectContext } from '../utils/sharedProjectContext';

export function CostumeIntelligencePanel({context,reload,onReview}:{context:SharedProjectContext;reload:()=>void;onReview:()=>void}) {
  const {themeColors:c}=useTheme();const [consent,setConsent]=useState(false),[art,setArt]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[apply,setApply]=useState(false);
  const [proposal,setProposal]=useState<{analysis:CostumeAnalysis;revision:string;image:string}|null>(null),[selected,setSelected]=useState<number[]>([]);
  const controller=useRef<AbortController|null>(null),alive=useRef(true),lock=useRef(false),latest=useRef(context);latest.current=context;
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;controller.current?.abort();};},[]);
  useEffect(()=>{controller.current?.abort();setProposal(null);setConsent(false);setApply(false);},[context.project.user_id,context.project.project_id,context.reference.image]);
  const saved=context.review?.costumeAnalysisHistory?.filter(h=>h.referenceImage===context.reference.image).at(-1)?.analysis;
  const run=async()=>{
    const choice=createSendConsent({artOnlyTicked:art,agreed:true});if(!choice||lock.current)return;
    lock.current=true;setBusy(true);setConsent(false);setError('');const base=context;controller.current?.abort();controller.current=new AbortController();
    try{
      if(!base.reference.image)throw Error('Choose a saved reference first.');
      const analysis=await requestCostumeAnalysis({image:base.reference.image,skill:base.project.stated_skill_level,tools:base.tools,consent:choice,signal:controller.current.signal});
      if(!alive.current||latest.current.revision!==base.revision)return;
      setProposal({analysis,revision:base.revision,image:base.reference.image});setSelected(analysis.components.map((_,i)=>i));
    }catch(e){if(alive.current)setError(`${(e as Error).message} Manual entry remains available.`);}
    finally{lock.current=false;if(alive.current)setBusy(false);}
  };
  return <View style={{gap:12,padding:12,borderWidth:1,borderColor:c.border,borderRadius:16}}>
    <Text style={{color:c.text,fontSize:22,fontWeight:'700'}}>AI Costume Breakdown and Material Intelligence</Text>
    <Text style={{color:c.textSecondary}}>Optional Gemini vision analysis explains visible attire, proposed materials and construction. Each send needs separate permission. Local analysis and manual review remain available below.</Text>
    <Button sentenceCase title={saved?'Analyze attire again':'Analyze attire'} disabled={busy||!context.reference.image} onPress={()=>{setArt(false);setConsent(true);setError('');}}/>
    <Button sentenceCase title="Manual entry and component review" variant="secondary" onPress={onReview}/>
    {busy?<Button title="Cancel costume analysis" variant="secondary" onPress={()=>controller.current?.abort()}/>:null}
    {error?<Text accessibilityRole="alert" style={{color:c.error}}>{error}</Text>:null}
    {proposal?<>
      <Text style={{color:c.textSecondary}}>New AI proposal — not saved or confirmed. Existing pieces will not be replaced.</Text>
      <CostumeOverview analysis={proposal.analysis}/>
      {proposal.analysis.components.map((p,i)=><Collapsible key={i} title={`Proposed ${i+1}: ${p.component_name}`}>
        <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={`Include ${p.component_name}`} accessibilityState={{checked:selected.includes(i)}} onPress={()=>setSelected(xs=>xs.includes(i)?xs.filter(x=>x!==i):[...xs,i])} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.text}}>{selected.includes(i)?'Included':'Excluded'} from draft</Text></TouchableOpacity>
        <CostumePieceDetails piece={p}/>
      </Collapsible>)}
      <Button sentenceCase title="Review adding proposed pieces" disabled={busy||!selected.length||proposal.revision!==context.revision} onPress={()=>setApply(true)}/>
      <Button title="Discard proposal" variant="secondary" onPress={()=>setProposal(null)}/>
    </>:saved?<><Text style={{color:c.textSecondary}}>Saved AI proposal provenance; current user-confirmed values are in the component list. This overview is not a replacement for your edits.</Text><CostumeOverview analysis={saved}/></>:null}
    <ConfirmationModal visible={consent} title={CONSENT_TEXT.gemini.title} message={`${CONSENT_TEXT.gemini.body}\n\nThis request sends the saved illustration plus your skill level and available tool names to Google Gemini for costume description/material/construction proposals. Do not include personal or confidential information. No financial prices or construction times are requested. Decline keeps manual entry available.`} confirmText="Send costume reference" cancelText="Decline" busy={busy} scrollable stackedActions onCancel={()=>setConsent(false)} onConfirm={()=>{void run();}}>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={CONSENT_TEXT.gemini.artOnly} accessibilityState={{checked:art}} onPress={()=>setArt(x=>!x)} style={{minHeight:48}}><Text style={{color:c.text}}>{art?'Checked: ':'Not checked: '}{CONSENT_TEXT.gemini.artOnly}</Text></TouchableOpacity>
    </ConfirmationModal>
    <ConfirmationModal visible={apply} title="Add selected proposals for review?" message="Add these as new draft pieces without changing existing components or their IDs. Similar pieces can be excluded above or removed in review. Your list will be unlocked; edit names, materials and notes, then explicitly confirm the whole list. Tasks and expenses are not changed." confirmText="Add to draft review" busy={busy} onCancel={()=>setApply(false)} onConfirm={()=>{
      if(lock.current||!proposal)return;lock.current=true;setBusy(true);setError('');
      void(async()=>{try{
        if(proposal.revision!==latest.current.revision)throw Error('Project changed. Request a fresh analysis.');
        const b=context.briefing;if(!b)throw Error('Save a valid brief first.');
        const currentBrief=(await planningBriefs.list(context.project.user_id)).find(x=>x.brief_id===b.brief_id);
        if(currentBrief?.reference_image!==proposal.image)throw Error('Reference changed. Reload first.');
        const next=appendCostumeProposal(context.review,b.brief_id,proposal.image,proposal.analysis,selected,new Date().toISOString());
        await referenceReviews.save(context.project.user_id,next,context.review);if(!alive.current)return;setApply(false);setProposal(null);reload();onReview();
      }catch(e){if(alive.current)setError((e as Error).message);}finally{lock.current=false;if(alive.current)setBusy(false);}})();
    }}/>
  </View>;
}
