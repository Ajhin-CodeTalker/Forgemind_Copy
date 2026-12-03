import React,{useEffect,useRef,useState} from 'react';
import { ActivityIndicator,Text,TextInput,View } from 'react-native';
import { OutfitAnalysisError } from '../utils/outfitPhoto';
import { Button,ConfirmationModal } from './index';
import { Collapsible } from './reference/Collapsible';
import { CostumeOverview,CostumePieceDetails } from './CostumeAnalysisDetails';
import { useTheme } from '../contexts/ThemeContext';
import { CONSENT_TEXT } from '../constants/consentText';
import { getCostumeAvailability, type CostumeAvailability, type AiProvider } from '../services/AiProviderService';
import { createSendConsent } from '../utils/photoConsent';
import {ArtworkDeclaration} from './ArtworkDeclaration';
import { requestCostumeAnalysis } from '../services/CostumeAnalysisService';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { planningBriefs } from '../services/PlanningBriefService';
import { appendCostumeProposal } from '../utils/costumeReview';
import { correctComponent } from '../utils/referenceReviews';
import { buildLabel } from '../utils/buildLabels';
import type { CostumeAnalysis } from '../utils/costumeAnalysis';
import type { SharedProjectContext } from '../utils/sharedProjectContext';

export function CostumeIntelligencePanel({context,reload,onReview,onBrief}:{context:SharedProjectContext;reload:()=>void;onReview:()=>void;onBrief:()=>void}) {
  const {themeColors:c}=useTheme();const [consent,setConsent]=useState(false),[art,setArt]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[apply,setApply]=useState(false);
  const [proposal,setProposal]=useState<{analysis:CostumeAnalysis;provider:'gemini'|'groq';model:string|null;revision:string;image:string}|null>(null),[selected,setSelected]=useState<number[]>([]);
  const [rejected,setRejected]=useState<number[]>([]),[editingSuggestion,setEditingSuggestion]=useState<number|null>(null);
  const [suggestionName,setSuggestionName]=useState(''),[suggestionNote,setSuggestionNote]=useState(''),[suggestionMaterial,setSuggestionMaterial]=useState('');
  const [suggestionEdits,setSuggestionEdits]=useState<Record<number,{name:string;notes:string;material:string}>>({});
  const controller=useRef<AbortController|null>(null),alive=useRef(true),lock=useRef(false),latest=useRef(context);latest.current=context;
  const consentOpen=useRef(false);
  const operation=useRef<object|null>(null);
  const [availability,setAvailability]=useState<CostumeAvailability|null>(null),[checkingAvailability,setCheckingAvailability]=useState(true);
  const availabilityRequest=useRef<AbortController|null>(null);
  const refreshAvailability=async()=>{
    availabilityRequest.current?.abort();
    const request=new AbortController();availabilityRequest.current=request;setCheckingAvailability(true);
    try{const next=await getCostumeAvailability(request.signal);if(alive.current&&availabilityRequest.current===request&&!request.signal.aborted)setAvailability(next);}
    catch{if(alive.current&&availabilityRequest.current===request&&!request.signal.aborted)setAvailability({state:'temporarily_unavailable',provider:'unknown',canAnalyze:false,message:'Analysis availability could not be checked. Refresh later or continue with manual entry.'});}
    finally{if(alive.current&&availabilityRequest.current===request)setCheckingAvailability(false);}
  };
  const [errorCode,setErrorCode]=useState('');
  const [stage,setStage]=useState<'checking'|'sending'|'analyzing'|'saving'|null>(null),[retryable,setRetryable]=useState(false);
  const closeConsent=()=>{consentOpen.current=false;setConsent(false);setArt(false);};
  const currentContext=(base:SharedProjectContext)=>latest.current.revision===base.revision&&latest.current.project.user_id===base.project.user_id&&latest.current.project.project_id===base.project.project_id&&latest.current.reference.image===base.reference.image;
  const cancel=()=>{operation.current=null;controller.current?.abort();lock.current=false;setBusy(false);setStage(null);closeConsent();};
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;operation.current=null;consentOpen.current=false;controller.current?.abort();availabilityRequest.current?.abort();};},[]);
  useEffect(()=>{void refreshAvailability();},[context.project.user_id,context.project.project_id]);
  useEffect(()=>{cancel();setProposal(null);setError('');setErrorCode('');setRetryable(false);setApply(false);},[context.project.user_id,context.project.project_id,context.reference.image]);
  const [provider,setProvider]=useState<AiProvider>('unknown');
  const consentText=provider==='groq'?CONSENT_TEXT.groq:CONSENT_TEXT.gemini;
  const providerName=provider==='groq'?'Groq':'Google Gemini';
  const saved=context.review?.costumeAnalysisHistory?.filter(h=>h.referenceImage===context.reference.image).at(-1)?.analysis;
  const begin=async()=>{
    if(lock.current||consentOpen.current||!context.reference.image||checkingAvailability||!availability?.canAnalyze)return;
    const token={};operation.current=token;lock.current=true;setBusy(true);setStage('checking');setError('');setRetryable(false);
    const base=context;
    try{
      const status=await getCostumeAvailability();
      if(!alive.current||operation.current!==token||!currentContext(base))return;
      setAvailability(status);setProvider(status.provider);setArt(false);
      if(!status.canAnalyze){setError(status.message);setRetryable(status.state==='temporarily_unavailable');}
      else {consentOpen.current=true;setConsent(true);}
    }catch{
      if(alive.current&&operation.current===token&&currentContext(base)){setError('Cannot reach the analysis service. Try again or enter pieces manually.');setRetryable(true);}
    }finally{if(alive.current&&operation.current===token){operation.current=null;lock.current=false;setBusy(false);setStage(null);}}
  };
  const run=async()=>{
    const choice=createSendConsent({artOnlyTicked:art,agreed:true});if(!choice||!consentOpen.current||lock.current)return;
    const token={};operation.current=token;lock.current=true;setBusy(true);setStage('sending');setRetryable(false);closeConsent();setError('');const base=context;controller.current?.abort();controller.current=new AbortController();
    const signal=controller.current.signal;
    try{
      if(!base.reference.image)throw Error('Choose a saved reference first.');
      const result=await requestCostumeAnalysis({image:base.reference.image,skill:base.project.stated_skill_level,tools:base.tools,consent:choice,signal,onStage:value=>{if(alive.current&&operation.current===token&&currentContext(base))setStage(value);}});
      if(!alive.current||operation.current!==token||!currentContext(base)||signal.aborted)return;
      setProposal({analysis:result.analysis,provider:result.provider,model:result.model,revision:base.revision,image:base.reference.image});setSelected([]);setRejected([]);setSuggestionEdits({});
    }catch(e){if(alive.current&&operation.current===token&&currentContext(base)){
      setError(e instanceof Error?e.message:'Analysis could not finish. Enter pieces manually.');
      setErrorCode(e instanceof OutfitAnalysisError?e.code:'');
      setRetryable(e instanceof OutfitAnalysisError&&e.retryable);
    }}
    finally{if(alive.current&&operation.current===token){operation.current=null;lock.current=false;setBusy(false);setStage(null);}}
  };
  return <View style={{gap:10,padding:18,borderWidth:1,borderColor:c.border,borderRadius:18,minWidth:0}}>
    <Text style={{color:c.text,fontSize:18,fontWeight:'700'}}>Attire analysis</Text>
    <Text style={{color:c.textSecondary}}>Find the pieces in your reference. Review suggestions before saving.</Text>
    <Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{checkingAvailability?'Checking analysis availability...':availability?.canAnalyze?'Online analysis is available.':'Online analysis is unavailable. Add pieces manually.'}</Text>

    <Button sentenceCase fullWidth title={busy?'Analysis in progress':'Analyze attire'} loading={busy} disabled={busy||consent||checkingAvailability||!availability?.canAnalyze||!context.reference.image} onPress={()=>{void begin();}}/>
    {busy?<View accessibilityLiveRegion="polite" style={{flexDirection:'row',gap:8,alignItems:'center'}}><ActivityIndicator color={c.primary}/><Text style={{color:c.textSecondary,flexShrink:1}}>{stage==='checking'?'Checking analysis service…':stage==='sending'?'Sending reference…':stage==='saving'?'Saving draft for review…':'Analyzing attire…'}</Text></View>:null}
    <Button sentenceCase fullWidth title="Manual entry and component review" variant="tertiary" disabled={stage==='saving'} onPress={()=>{cancel();onReview();}}/>
    <Collapsible title="More options" framed={false}>
      <Button sentenceCase fullWidth title="Refresh analysis availability" variant="secondary" disabled={busy||checkingAvailability||consent} onPress={()=>{void refreshAvailability();}}/>
      <Button sentenceCase fullWidth title="Choose or replace reference" variant="secondary" onPress={onBrief}/>
    </Collapsible>
    <Collapsible title="About this analysis" framed={false}><Text style={{color:c.textSecondary}}>{availability?.message}</Text><Text style={{color:c.textSecondary}}>Optional online analysis suggests attire, materials and construction. Each send needs your permission. Materials are visual approximations, not exact identification. Add armor, belts and props as separate accessory pieces.</Text></Collapsible>
    {busy&&stage!=='saving'?<Button title="Cancel costume analysis" variant="secondary" onPress={()=>{cancel();setError('Analysis canceled. Your saved pieces are unchanged.');setRetryable(false);}}/>:null}
    {error ? <View accessibilityRole="alert" style={{padding:18,borderRadius:18,borderWidth:1,borderColor:c.border,gap:12,backgroundColor:c.card}}>
      <Text style={{color:c.text}}>We could not read this image. Try again, or add the pieces yourself.</Text>
      <Button sentenceCase fullWidth title="Try again" variant="secondary" disabled={busy||checkingAvailability||!availability?.canAnalyze||!context.reference.image} onPress={()=>{void begin();}}/>
      <Button sentenceCase fullWidth title="Add pieces myself" variant="secondary" onPress={()=>{cancel();onReview();}}/>
      {errorCode ? <Text selectable style={{color:c.textSecondary,fontSize:12}}>Error code: {errorCode}</Text> : null}
    </View> : null}
    {proposal?<>
      <Text accessibilityRole="header" style={{color:c.text,fontSize:18,fontWeight:'700'}}>Suggested</Text>
      <Text style={{color:c.textSecondary}}>Review each suggestion. Approve or edit it before saving; reject removes it from this list. Existing pieces stay unchanged.</Text>
      <Text style={{color:c.textSecondary}}>Analyzed by {proposal.provider==='groq'?'Groq':'Google Gemini'}{proposal.model?' ? '+proposal.model:''}</Text>
      <CostumeOverview analysis={proposal.analysis}/>
      {proposal.analysis.components.map((p,i)=>rejected.includes(i)?null:<Collapsible key={i} title={`${selected.includes(i)?'Approved':'Suggested'}: ${buildLabel(suggestionEdits[i]?.name??p.component_name,'name')}`}>
        <Button sentenceCase title="Approve" variant="secondary" onPress={()=>{setSelected([i]);setApply(true);}}/>
        <Button sentenceCase title="Edit suggestion" variant="secondary" onPress={()=>{setEditingSuggestion(i);setSuggestionName(suggestionEdits[i]?.name??p.component_name);setSuggestionNote(suggestionEdits[i]?.notes??p.visual_description);setSuggestionMaterial(suggestionEdits[i]?.material??'');}}/>
        <Button sentenceCase title="Reject" variant="tertiary" onPress={()=>{setRejected(xs=>[...xs,i]);setSelected(xs=>xs.filter(x=>x!==i));}}/>
        <CostumePieceDetails piece={p}/>
      </Collapsible>)}
      <Button sentenceCase title="Review adding proposed pieces" variant="secondary" disabled={busy||!selected.length||proposal.revision!==context.revision} onPress={()=>setApply(true)}/>
      <Button title="Discard proposal" variant="secondary" onPress={()=>setProposal(null)}/>
    </>:saved?<><Text style={{color:c.textSecondary}}>Saved AI proposal provenance; current user-confirmed values are in the component list. This overview is not a replacement for your edits.</Text><CostumeOverview analysis={saved}/></>:null}
    <ConfirmationModal visible={consent} title={consentText.title} message={`${consentText.body}\n\nThis request sends the saved illustration plus your skill level and available tool names to ${providerName} for costume description/material/construction proposals. Do not include personal or confidential information. No financial prices or construction times are requested. Decline keeps manual entry available.`} confirmText="Send costume reference" cancelText="Decline" busy={busy} confirmDisabled={!art} scrollable stackedActions onCancel={closeConsent} onConfirm={()=>{void run();}}>
      <ArtworkDeclaration checked={art} onChange={setArt} disabled={busy}/>
    </ConfirmationModal>
    <ConfirmationModal visible={editingSuggestion!==null} title="Edit suggestion" message="These are your edits. Approve them here, then confirm adding the piece. Nothing is saved by typing." confirmText="Approve edits" confirmDisabled={!suggestionName.trim()} scrollable stackedActions onCancel={()=>setEditingSuggestion(null)} onConfirm={()=>{if(editingSuggestion===null)return;const i=editingSuggestion;setSuggestionEdits(xs=>({...xs,[i]:{name:suggestionName.trim(),notes:suggestionNote.trim(),material:suggestionMaterial.trim()}}));setSelected([i]);setEditingSuggestion(null);setApply(true);}}>
      <Text style={{color:c.text}}>Piece name</Text><TextInput accessibilityLabel="Suggestion piece name" value={suggestionName} onChangeText={setSuggestionName} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}}/>
      <Text style={{color:c.text}}>Material</Text><TextInput accessibilityLabel="Suggestion material" value={suggestionMaterial} onChangeText={setSuggestionMaterial} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}}/>
      <Text style={{color:c.text}}>Note</Text><TextInput accessibilityLabel="Suggestion note" value={suggestionNote} onChangeText={setSuggestionNote} multiline style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}}/>
    </ConfirmationModal>
    <ConfirmationModal visible={apply} title="Add selected proposals for review?" message="Add these as new draft pieces without changing existing components or their IDs. Similar pieces can be excluded above or removed in review. Your list will be unlocked; edit names, materials and notes, then explicitly confirm the whole list. Tasks and expenses are not changed." confirmText="Add to draft review" busy={busy} onCancel={()=>setApply(false)} onConfirm={()=>{
      if(lock.current||!proposal)return;const token={};operation.current=token;const base=context;lock.current=true;setBusy(true);setStage('saving');setError('');setRetryable(false);
      void(async()=>{try{
        if(proposal.revision!==latest.current.revision)throw Error('Project changed. Request a fresh analysis.');
        const b=context.briefing;if(!b)throw Error('Save a valid brief first.');
        const currentBrief=(await planningBriefs.list(context.project.user_id)).find(x=>x.brief_id===b.brief_id);
        if(!alive.current||operation.current!==token||!currentContext(base))return;
        if(currentBrief?.reference_image!==proposal.image)throw Error('Reference changed. Reload first.');
        const next=appendCostumeProposal(context.review,b.brief_id,proposal.image,proposal.analysis,selected,new Date().toISOString());
        const oldCount=context.review?.components.length??0;
        next.components=next.components.map((piece,index)=>index<oldCount?(context.review?.confirmed?{...piece,userApproved:true}:piece):{...(suggestionEdits[selected[index-oldCount]]?correctComponent(piece,{...piece.value,...suggestionEdits[selected[index-oldCount]]}):piece),userApproved:true});
        await referenceReviews.save(context.project.user_id,next,context.review);if(!alive.current||operation.current!==token||!currentContext(base))return;setApply(false);setProposal(null);reload();onReview();
      }catch(e){if(alive.current&&operation.current===token&&currentContext(base))setError((e as Error).message);}finally{if(alive.current&&operation.current===token){operation.current=null;lock.current=false;setBusy(false);setStage(null);}}})();
    }}/>
  </View>;
}
