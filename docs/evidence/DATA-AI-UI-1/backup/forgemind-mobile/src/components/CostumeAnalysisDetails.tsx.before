import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './buttons/Button';
import type { CostumeAnalysis, CostumePiece } from '../utils/costumeAnalysis';
export function CostumeOverview({ analysis }: { analysis: CostumeAnalysis }) {
  const {themeColors:c}=useTheme();
  return <View style={{gap:8}}>
    <Text style={{color:c.text,fontSize:22,fontWeight:'700'}}>AI Costume Overview</Text>
    <Text style={{color:c.text}}>{analysis.overall_description}</Text>
    <Text style={{color:c.textSecondary}}>Style: {analysis.style} · Colors: {analysis.color_palette.join(', ')||'unknown'}</Text>
    <Text style={{color:c.textSecondary}}>Layering: {analysis.layering}</Text>
    <Text style={{color:c.textSecondary}}>Distinctive features: {analysis.distinctive_features.join('; ')||'unknown'}</Text>
    <Text style={{color:c.textSecondary}}>Uncertain: {analysis.missing_or_uncertain_details.join('; ')||'No additional details supplied'}</Text>
    <Text style={{color:c.textSecondary}}>Questions: {analysis.user_questions.join('; ')||'Review every piece before confirming'}</Text>
  </View>;
}
export function CostumePieceDetails({piece,onSelectMaterial}:{piece:CostumePiece;onSelectMaterial?:(name:string)=>void}) {
  const {themeColors:c}=useTheme();const line=(label:string,value:string)=><Text style={{color:c.textSecondary}}>{label}: {value||'unknown'}</Text>;
  return <View style={{gap:8}}>
    {line('AI visual description',piece.visual_description)}
    {line('Category',piece.category)}{line('Colors',[piece.primary_color,...piece.secondary_colors].join(', '))}
    {line('Texture / silhouette',`${piece.texture} / ${piece.silhouette}`)}{line('Layering',piece.layering)}
    {line('Observed',piece.observed_details.join('; '))}{line('Inferred',piece.inferred_details.join('; '))}
    {line('Visible construction',piece.construction_features.join('; '))}{line('Visible closures',piece.visible_closures.join('; '))}
    {line('Confidence',`${piece.confidence} — uncalibrated model judgment`)}{line('Uncertainty',piece.uncertainties.join('; '))}
    {piece.materials.map((m,i)=><View key={i} style={{borderWidth:1,borderColor:c.border,borderRadius:12,padding:12,gap:8}}>
      <Text style={{color:c.text,fontWeight:'700'}}>AI material suggestion: {m.material_name}</Text>
      {line('Purpose',m.purpose)}{line('Why it fits',m.reason)}{line('Properties',m.properties.join('; '))}
      {line('Alternatives',m.alternatives.join(', '))}
      <Text style={{color:c.textSecondary}}>Catalog match, supplier, availability, quantity and verified price: unknown. This is not a verified original fabric.</Text>
      {onSelectMaterial?[m.material_name,...m.alternatives].map(name=><Button key={name} sentenceCase title={`Choose material: ${name}`} variant="secondary" onPress={()=>onSelectMaterial(name)}/>):null}
    </View>)}
    {line('Suggested construction',piece.construction_methods.join('; '))}{line('Suggested tools / fasteners',piece.required_tools.join(', '))}
    {line('Difficulty',`${piece.difficulty}: ${piece.difficulty_reason}`)}
  </View>;
}
