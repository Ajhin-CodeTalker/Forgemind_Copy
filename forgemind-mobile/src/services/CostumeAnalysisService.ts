import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { sendHostedReference } from './OutfitPhotoService';
import { validateCostumeAnalysis } from '../utils/costumeAnalysis';
import { checkedImageData } from '../utils/referenceImage';
import { MAX_REFERENCE_BYTES } from '../utils/planningBriefs';
import { assertSendConsent } from '../utils/outfitPhoto';
import type { PhotoSendConsent } from '../types/outfitPhoto';

export async function requestCostumeAnalysis(input: { image:string; skill:string; tools:string[]; consent:PhotoSendConsent; signal:AbortSignal; onStage?:(stage:'sending'|'analyzing')=>void }) {
  assertSendConsent(input.consent);
  if(input.signal.aborted)throw Error('Analysis canceled.');
  const parts=/^data:(image\/(?:jpeg|png));base64,(.+)$/.exec(input.image);
  if(!parts||checkedImageData(parts[2],MAX_REFERENCE_BYTES)!==input.image)throw Error('Choose a JPEG or PNG reference.');
  const token=await AsyncStorage.getItem('@forgemind:session_token');
  if(!token)throw Error('Sign in to request a costume description.');
  const data=new FormData(),name=parts[1]==='image/png'?'reference.png':'reference.jpg';
  if(Platform.OS==='web')data.append('image',await(await fetch(input.image,{signal:input.signal})).blob(),name);
  else data.append('image',{uri:input.image,name,type:parts[1]} as any);
  data.append('consent','true');data.append('characterArtOnly','true');
  data.append('context',JSON.stringify({skill:input.skill,tools:input.tools.slice(0,20).map(x=>x.slice(0,120))}));
  return sendHostedReference('/api/outfit/costume-analysis',data,input.signal,value=>{
    const response=value as {status?:string;provider?:string;model?:unknown;analysis?:unknown};
    if(response?.status==='fallback_to_manual')throw Error('AI busy or unavailable. Enter pieces manually.');
    if(response?.status!=='available')throw Error('Costume analysis unavailable. Enter pieces manually.');
    if(response.provider!=='gemini'&&response.provider!=='groq')throw Error('Costume analysis unavailable. Enter pieces manually.');
    return {analysis:validateCostumeAnalysis(response.analysis),provider:response.provider as 'gemini'|'groq',model:typeof response.model==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9/._-]{0,119}$/.test(response.model)?response.model:null};
  },input.onStage,token);
}
