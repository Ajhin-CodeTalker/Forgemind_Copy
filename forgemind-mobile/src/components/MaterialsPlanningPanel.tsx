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
import { MaterialCatalogReviewPanel } from './MaterialCatalogReviewPanel';

export function MaterialsPlanningPanel({ context, onReview, onBrief, reload }: { context: SharedProjectContext; onReview: () => void; onBrief: () => void; reload: () => void }) {
  const { themeColors:c } = useTheme();
  const [result,setResult] = useState<{ data:MaterialSuggestions;revision:string } | null>(null), [error,setError] = useState(''), [busy,setBusy] = useState(false);
  const [choice,setChoice] = useState<{ component:string; material:string; revision:string } | null>(null);
  return <View style={{gap:12}}>
    <MaterialCatalogReviewPanel onChanged={()=>{setResult(null);reload();}}/>
    <Text style={{color:c.text,fontSize:18,fontWeight:'700'}}>From reference to materials</Text>
    {context.reference.image?<Image source={{uri:context.reference.image}} accessibilityLabel="Saved costume reference" style={{width:'100%',height:180,borderRadius:16}} resizeMode="contain" />:<Text style={{color:c.textSecondary}}>No reference image. Manual components remain available.</Text>}
    <CostumeIntelligencePanel context={context} reload={reload} onReview={onReview} onBrief={onBrief}/>
    <Button sentenceCase title="Recommend approved catalog materials" disabled={busy||!context.review?.confirmed} onPress={()=>{setBusy(true);setError('');void frameworkLearning.materials(materialPiecesFromReview(context.review!)).then(data=>setResult({data,revision:context.revision})).catch(e=>setError(e.message)).finally(()=>setBusy(false));}}/>
    {result?.revision===context.revision&&result.data.pieces.every(p=>!p.suggestions.length)?<Text style={{color:c.textSecondary}}>No approved materials match these pieces. Draft entries need authorized review before recommendation.</Text>:null}
    {context.confirmed_components.map((piece,index)=><Collapsible key={piece.id} title={piece.value.name}>
      {piece.costumeAI?<CostumePieceDetails piece={piece.costumeAI}/>:null}
      <Text style={{color:c.textSecondary,alignSelf:'flex-start',padding:8,borderRadius:12,backgroundColor:c.background}}>{({low:'Low',medium:'Medium',high:'High'} as Record<string,string>)[piece.costumeAI?.confidence??piece.originalAI?.band??'']??'Unknown'} confidence</Text>
      <View style={{gap:10}}>
        <Text style={{color:c.textSecondary}}>Colors: {piece.value.colors.map(hex=>getColorName(undefined,hex)).join(', ')||'Unknown'}</Text>
        <Text style={{color:c.textSecondary}}>Material: {piece.value.material||'not chosen yet'}</Text>
        <Text style={{color:c.textSecondary}}>Suggested tools: {piece.costumeAI?.required_tools.length ? piece.costumeAI.required_tools.join(', ') : 'No tool recommendation is saved for this piece. Review its construction method first.'}</Text>
        <Text style={{color:c.textSecondary}}>Your available tools: {context.tools.join(', ')||'Not recorded in your project brief.'}</Text>
        {!piece.value.material ? <Text style={{color:c.textSecondary}}>{piece.costumeAI?.materials.length ? 'Material suggestions above are proposals. Review them before choosing a material.' : 'No material recommendation is saved for this piece. The image description alone does not confirm its fabric.'}</Text> : null}
        <Text style={{color:c.textSecondary}}>Quantity: Unknown. Choose a material and construction method before recording how much you need.</Text>
        <Text style={{color:c.textSecondary}}>Price: Unknown. Add a verified supplier price or your actual purchase cost in Budget.</Text>
      </View>
      {result?.revision===context.revision?result.data.pieces.find(p=>p.id===`piece-${index}`)?.suggestions.map(option=><View key={option.material_id} style={{gap:8,padding:12,borderColor:c.border,borderWidth:1,borderRadius:12}}>
        <Text style={{color:c.text,fontWeight:'700'}}>{option.name} · {option.confidence} suggestion confidence</Text>
        <Text style={{color:c.textSecondary}}>{option.reason} {option.craft_note}</Text>
        <Text style={{color:c.textSecondary}}>Approved catalog entry · relative cost {option.relative_cost} · supplier, availability and verified price Unknown. Confirm project suitability with a crafter.</Text>
        <Button sentenceCase title={`Review ${option.name}`} variant="secondary" onPress={()=>setChoice({component:piece.id,material:option.material_id,revision:context.revision})}/>
      </View>):null}
    </Collapsible>)}
    {error?<Text accessibilityRole="alert" style={{color:c.error}}>{error}</Text>:null}
    <ConfirmationModal visible={!!choice} title="Use this material suggestion?" message="Save this material on the selected component? Original AI suggestions and your correction history are retained. Costs remain unknown; review affected tasks and budget allocations separately." busy={busy} onCancel={()=>setChoice(null)} onConfirm={()=>{
      if(!choice||!context.review||busy)return;setBusy(true);setError('');
      void(async()=>{try{
        if(choice.revision!==context.revision)throw Error('Project changed. Review a fresh suggestion.');
        const index=context.confirmed_components.findIndex(p=>p.id===choice.component);
        const option=result?.revision===context.revision?result.data.pieces.find(p=>p.id===`piece-${index}`)?.suggestions.find(s=>s.material_id===choice.material):undefined;
        if(!option)throw Error('Choose a material from the current catalog recommendations.');
        const catalog=await frameworkLearning.catalog();
        if(!catalog.entries.some(e=>e.material_id===option.material_id&&e.status==='approved'))throw Error('This material is no longer approved. Refresh the recommendations.');
        const current=await referenceReviews.load(context.project.user_id,context.review!.briefId);
        if(JSON.stringify(current)!==JSON.stringify(context.review))throw Error('Components changed. Reload first.');
        await referenceReviews.save(context.project.user_id,{...current!,components:current!.components.map(p=>p.id===choice.component?correctComponent(p,{...p.value,material:option.material_id}):p)});
        setChoice(null);reload();
      }catch(e){setError((e as Error).message);}finally{setBusy(false);}})();
    }}/>
  </View>;
}
