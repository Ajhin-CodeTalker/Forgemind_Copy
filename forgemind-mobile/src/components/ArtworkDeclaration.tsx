import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../contexts/ThemeContext';
export interface ArtworkDeclarationProps {checked:boolean;onChange:(checked:boolean)=>void;disabled?:boolean}
export const artworkDeclarationLabel='I confirm that this is drawn character artwork and not a photograph of a real person.';
export function ArtworkDeclaration({checked,onChange,disabled=false}:ArtworkDeclarationProps){
 const {themeColors:c}=useTheme();
 return <Pressable accessibilityRole="checkbox" accessibilityLabel={artworkDeclarationLabel} accessibilityState={{checked,disabled}} disabled={disabled} onPress={()=>onChange(!checked)} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:12,paddingVertical:8}}>
  <View accessible={false} style={{width:26,height:26,borderWidth:2,borderColor:c.primary,borderRadius:4,backgroundColor:checked?c.primary:c.background,alignItems:'center',justifyContent:'center'}}>{checked?<Ionicons name="checkmark" size={20} color="#FFFFFF"/>:null}</View>
  <Text style={{color:c.text,flex:1,fontSize:15,lineHeight:21}}>{artworkDeclarationLabel}</Text>
 </Pressable>;
}
