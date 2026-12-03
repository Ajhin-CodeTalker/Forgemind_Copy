import React,{useEffect,useState} from 'react';
import {Text,TextInput,View} from 'react-native';
import {frameworkLearning,type CatalogEntry} from '../services/FrameworkLearningService';
import {useTheme} from '../contexts/ThemeContext';
import {Button,ConfirmationModal} from './index';
import {Collapsible} from './reference/Collapsible';
import {MAX_CARDS} from '../utils/budgetGuidance';

export function MaterialCatalogReviewPanel({onChanged}:{onChanged:()=>void}) {
  const {themeColors:c}=useTheme();
  const [entries,setEntries]=useState<CatalogEntry[]>([]),[allowed,setAllowed]=useState(false),[all,setAll]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [editing,setEditing]=useState<CatalogEntry|null>(null),[reason,setReason]=useState('');
  const [pending,setPending]=useState<{entry:CatalogEntry;action:'edit'|'approve'|'reject'}|null>(null);
  const load=async()=>{const permission=await frameworkLearning.catalog();setAllowed(permission.can_review);if(permission.can_review)setEntries((await frameworkLearning.catalog(true)).entries);};
  useEffect(()=>{let active=true;void frameworkLearning.catalog().then(async data=>{if(!active)return;setAllowed(data.can_review);if(data.can_review){const review=await frameworkLearning.catalog(true);if(active)setEntries(review.entries);}}).catch(()=>{if(active)setAllowed(false);});return()=>{active=false;};},[]);
  if(!allowed)return null;
  return <Collapsible title="Review materials catalog">
    <Text style={{color:c.text}}>DRAFT entries are for development and review only. Check uses and handling notes before approval. Editing an approved entry returns it to DRAFT.</Text>
    <TextInput accessibilityLabel="Material review reason" value={reason} onChangeText={setReason} placeholder="Reason for this decision (required)" style={{color:c.text,borderWidth:1,borderColor:c.border,padding:10}}/>
    {entries.slice(0,all?entries.length:MAX_CARDS).map(entry=><View key={entry.material_id} style={{gap:8,padding:12,borderWidth:1,borderColor:c.border}}>
      <Text style={{color:c.text,fontWeight:'700'}}>{entry.record.name} · {entry.status.toUpperCase()} · revision {entry.version}</Text>
      <Text style={{color:c.text}}>{entry.record.craft_note}</Text>
      <Button title="Edit material" sentenceCase onPress={()=>setEditing(structuredClone(entry))}/>
      <Button title="Review approval" sentenceCase disabled={!reason.trim()||busy||entry.status==='approved'} onPress={()=>setPending({entry,action:'approve'})}/>
      <Button title="Review rejection" sentenceCase variant="tertiary" disabled={!reason.trim()||busy||entry.status==='rejected'} onPress={()=>setPending({entry,action:'reject'})}/>
    </View>)}
    {entries.length>MAX_CARDS?<Button title={all?'Show fewer':`See all (${entries.length})`} sentenceCase onPress={()=>setAll(v=>!v)}/>:null}
    {editing?<View style={{gap:8}}>
      {(['name','craft_note','relative_cost','uses','cues'] as const).map(field=><TextInput key={field} accessibilityLabel={`Material ${field}`} value={Array.isArray(editing.record[field])?(editing.record[field] as string[]).join(', '):editing.record[field] as string} onChangeText={text=>setEditing({...editing,record:{...editing.record,[field]:field==='uses'||field==='cues'?text.split(',').map(x=>x.trim()).filter(Boolean):text}})} multiline={field==='craft_note'} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:10}}/>)}
      <Text style={{color:c.textSecondary}}>Relative cost: low, medium, or high. Separate uses and visual cues with commas. Price, seller and availability remain Unknown.</Text>
      <Button title="Review material edit" sentenceCase disabled={!reason.trim()||busy} onPress={()=>setPending({entry:editing,action:'edit'})}/>
      <Button title="Cancel edit" sentenceCase variant="tertiary" onPress={()=>setEditing(null)}/>
    </View>:null}
    {error?<Text accessibilityRole="alert" style={{color:c.error}}>{error}</Text>:null}
    <ConfirmationModal visible={!!pending} title="Confirm catalog review" message={`${pending?.action.toUpperCase()??''} ${pending?.entry.record.name??''}? ${reason}`} busy={busy} onCancel={()=>setPending(null)} onConfirm={()=>{if(!pending||busy)return;setBusy(true);setError('');void frameworkLearning.reviewMaterial(pending.entry,pending.action,reason,pending.action==='edit'?pending.entry.record:undefined).then(async()=>{setPending(null);setEditing(null);setReason('');await load();onChanged();}).catch(e=>setError(e.message)).finally(()=>setBusy(false));}}/>
  </Collapsible>;
}
