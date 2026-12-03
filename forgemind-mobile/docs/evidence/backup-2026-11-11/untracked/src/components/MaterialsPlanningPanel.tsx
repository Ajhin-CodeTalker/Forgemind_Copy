import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Button, ConfirmationModal } from './index';
import { Collapsible } from './reference/Collapsible';
import { frameworkLearning, type MaterialSuggestions } from '../services/FrameworkLearningService';
import { materialPiecesFromReview } from '../utils/frameworkLearning';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { correctComponent } from '../utils/referenceReviews';
import type { SharedProjectContext } from '../utils/sharedProjectContext';
import { getColorName } from '../utils/colorNames';
import { CostumeIntelligencePanel } from './CostumeIntelligencePanel';
import { CostumePieceDetails } from './CostumeAnalysisDetails';

export function MaterialsPlanningPanel({ context, onReview, onBrief, reload }: { context: SharedProjectContext; onReview: () => void; onBrief: () => void; reload: () => void }) {
  const { themeColors:c } = useTheme();
  const [result,setResult] = useState<{ data:MaterialSuggestions;revision:string } | null>(null), [error,setError] = useState(''), [busy,setBusy] = useState(false);
  const [choice,setChoice] = useState<{ component:string; material:string; revision:string } | null>(null);
  return <View style={{gap:12}}>
    <Text style={{color:c.text,fontSize:22,fontWeight:'700'}}>From reference to materials</Text>
    {context.reference.image?<Image source={{uri:context.reference.image}} accessibilityLabel="Saved costume reference" style={{width:'100%',height:220,borderRadius:16}} resizeMode="contain" />:<Text style={{color:c.textSecondary}}>No reference image. Manual components remain available.</Text>}
    <CostumeIntelligencePanel context={context} reload={reload} onReview={onReview}/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}><Button sentenceCase title="Choose or replace reference" variant="secondary" onPress={onBrief}/><Button sentenceCase title="Analyze, edit and confirm pieces" onPress={onReview}/></View>
    <Text style={{color:c.textSecondary}}>Image analysis uses the existing consent and review flow. Suggestions are visual approximations, not exact physical material identification. The current detector has six broad categories; add armor, belts and props by name as separate accessory pieces.</Text>
    <Button sentenceCase title="Recommend catalog materials" disabled={busy||!context.review?.confirmed} onPress={()=>{setBusy(true);setError('');void frameworkLearning.materials(materialPiecesFromReview(context.review!)).then(data=>setResult({data,revision:context.revision})).catch(e=>setError(e.message)).finally(()=>setBusy(false));}}/>
    {context.confirmed_components.map((piece,index)=><Collapsible key={piece.id} title={`${piece.value.name} · ${piece.costumeAI?.confidence??piece.originalAI?.band??'manual'} confidence`}>
      {piece.costumeAI?<CostumePieceDetails piece={piece.costumeAI} onSelectMaterial={name=>setChoice({component:piece.id,material:name,revision:context.revision})}/>:null}
      <Text style={{color:c.text}}>User-confirmed material: {piece.value.material||'not selected'}. Colors: {piece.value.colors.map(hex=>getColorName(undefined,hex)).join(', ')||'unknown'} · Material: {piece.value.material||'not selected'}</Text>
      <Text style={{color:c.textSecondary}}>Tools available: {context.tools.join(', ')||'unknown'} · Quantity / unit / verified price: unknown</Text>
      {result?.revision===context.revision?result.data.pieces.find(p=>p.id===`piece-${index}`)?.suggestions.map(option=><View key={option.material_id} style={{gap:8,padding:12,borderColor:c.border,borderWidth:1,borderRadius:12}}>
        <Text style={{color:c.text,fontWeight:'700'}}>{option.name} · {option.confidence} suggestion confidence</Text>
        <Text style={{color:c.textSecondary}}>{option.reason} {option.craft_note}</Text>
        <Text style={{color:c.textSecondary}}>Draft catalog · relative cost {option.relative_cost} · supplier, availability and verified price unknown. Confirm tool, comfort and durability suitability with a crafter.</Text>
        <Button sentenceCase title={`Review ${option.name}`} variant="secondary" onPress={()=>setChoice({component:piece.id,material:option.material_id,revision:context.revision})}/>
      </View>):null}
    </Collapsible>)}
    {error?<Text accessibilityRole="alert" style={{color:c.error}}>{error}</Text>:null}
    <ConfirmationModal visible={!!choice} title="Use this material suggestion?" message="Save this material on the selected component? Original AI suggestions and your correction history are retained. Costs remain unknown; review affected tasks and budget allocations separately." busy={busy} onCancel={()=>setChoice(null)} onConfirm={()=>{
      if(!choice||!context.review||busy)return;setBusy(true);setError('');
      void(async()=>{try{if(choice.revision!==context.revision)throw Error('Project changed. Review a fresh suggestion.');const current=await referenceReviews.load(context.project.user_id,context.review!.briefId);if(JSON.stringify(current)!==JSON.stringify(context.review))throw Error('Components changed. Reload first.');await referenceReviews.save(context.project.user_id,{...current!,components:current!.components.map(p=>p.id===choice.component?correctComponent(p,{...p.value,material:choice.material}):p)});setChoice(null);reload();}catch(e){setError((e as Error).message);}finally{setBusy(false);}})();
    }}/>
  </View>;
}
