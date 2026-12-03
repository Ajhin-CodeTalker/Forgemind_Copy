import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './buttons/Button';
import { Collapsible } from './reference/Collapsible';
import { costumeCoverage } from '../utils/costumeCoverage';
import type { CostumeAnalysis, CostumePiece } from '../utils/costumeAnalysis';

const available = (value: string) => value.trim() && !/^(unknown|n\/a|not known)$/i.test(value.trim());

export function CostumeOverview({ analysis }: { analysis: CostumeAnalysis }) {
  const {themeColors:c}=useTheme();
  const groups=costumeCoverage(analysis);
  return <View style={{gap:12,minWidth:0}}>
    <Text accessibilityRole="header" style={{color:c.text,fontSize:20,fontWeight:'700'}}>AI Costume Overview</Text>
    <Text style={{color:c.primary,fontWeight:'600'}}>{analysis.components.length} proposed {analysis.components.length===1?'piece':'pieces'} - {analysis.analysis_status==='completed'?'Ready for your review':analysis.analysis_status==='no_costume'?'No costume identified':'Some details need checking'}</Text>
    <Text style={{color:c.text,lineHeight:22}}>{analysis.overall_description}</Text>
    <Text style={{color:c.textSecondary}}>These are image-based suggestions. Review the piece list against your reference before saving.</Text>
    <Collapsible title="Style, colors and layers" framed={false}>
      <Text style={{color:c.textSecondary}}>Style: {available(analysis.style)?analysis.style:'Not clear from this image'}</Text>
      <Text style={{color:c.textSecondary}}>Colors: {analysis.color_palette.join(', ')||'Not clear from this image'}</Text>
      <Text style={{color:c.textSecondary}}>Layering: {available(analysis.layering)?analysis.layering:'Review overlapping garments in the reference'}</Text>
      {analysis.distinctive_features.length ? <Text style={{color:c.textSecondary}}>Distinctive details: {analysis.distinctive_features.join('; ')}</Text> : null}
    </Collapsible>
    <Collapsible title="Check image coverage" framed={false}>
      <Text style={{color:c.textSecondary}}>Compare each area with the image. An unlisted area may be cropped, hidden or absent; this checklist does not detect additional pieces.</Text>
      {groups.map(group=><View key={group.name} style={{gap:4}}><Text style={{color:c.text,fontWeight:'600'}}>{group.name}</Text><Text style={{color:c.textSecondary}}>{group.pieces.join('; ')||'No separate piece listed. Check whether this area is visible.'}</Text></View>)}
    </Collapsible>
    {analysis.missing_or_uncertain_details.length || analysis.user_questions.length ? <Collapsible title="What needs your confirmation" framed={false}>
      {analysis.missing_or_uncertain_details.map((detail,i)=><Text key={'detail'+i} style={{color:c.textSecondary}}>{detail}</Text>)}
      {analysis.user_questions.map((question,i)=><Text key={'question'+i} style={{color:c.text}}>{question}</Text>)}
    </Collapsible> : null}
  </View>;
}

export function CostumePieceDetails({piece,onSelectMaterial}:{piece:CostumePiece;onSelectMaterial?:(name:string)=>void}) {
  const {themeColors:c}=useTheme();
  const line=(label:string,value:string)=><Text style={{color:c.textSecondary,lineHeight:21}}>{label}: {available(value)?value:'Not established from this image'}</Text>;
  return <View style={{gap:12,minWidth:0}}>
    <Text style={{color:c.text,lineHeight:22}}>{piece.visual_description}</Text>
    {line('Specific type',piece.category)}
    {line('Colors',[piece.primary_color,...piece.secondary_colors].join(', '))}
    <Text style={{color:c.textSecondary}}>Confidence: {piece.confidence.charAt(0).toUpperCase()+piece.confidence.slice(1)}. This is the model's judgment, not a measured accuracy score.</Text>
    <Collapsible title="Visible details and uncertainties" framed={false}>
      {line('Texture / silhouette',piece.texture+' / '+piece.silhouette)}{line('Layering',piece.layering)}
      {line('Observed',piece.observed_details.join('; '))}{line('Possible interpretation',piece.inferred_details.join('; '))}
      {line('Visible construction',piece.construction_features.join('; '))}{line('Visible closures',piece.visible_closures.join('; '))}
      {line('Needs checking',piece.uncertainties.join('; '))}
    </Collapsible>
    <Text accessibilityRole="header" style={{color:c.text,fontWeight:'700'}}>Material suggestions</Text>
    {!piece.materials.length ? <Text style={{color:c.textSecondary}}>No material suggestion was returned for this piece. The description does not establish its fabric. Add your choice after reviewing the reference and construction method.</Text> : null}
    {piece.materials.map((m,i)=><View key={i} style={{borderWidth:1,borderColor:c.border,borderRadius:18,padding:18,gap:10}}>
      <Text style={{color:c.text,fontWeight:'700'}}>AI material suggestion: {m.material_name}</Text>
      {line('Purpose',m.purpose)}{line('Why it fits',m.reason)}{line('Alternatives',m.alternatives.join(', '))}
      <Collapsible title={'More about '+m.material_name} framed={false}>
        {line('Useful properties',m.properties.join('; '))}
        <Text style={{color:c.textSecondary}}>A suggested way to recreate the appearance, not proof of the original fabric. Quantity and verified price remain Unknown until supported by a construction plan and supplier information.</Text>
      </Collapsible>
      {onSelectMaterial?[m.material_name,...m.alternatives].map(name=><Button key={name} sentenceCase title={'Choose material: '+name} variant="secondary" onPress={()=>onSelectMaterial(name)}/>):null}
    </View>)}
    <Collapsible title="Suggested construction and tools" framed={false}>
      {line('Possible methods',piece.construction_methods.join('; '))}{line('Suggested tools / fasteners',piece.required_tools.join(', '))}
      {line('Difficulty',piece.difficulty+': '+piece.difficulty_reason)}
    </Collapsible>
  </View>;
}
