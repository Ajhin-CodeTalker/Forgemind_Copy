import React from 'react';
import {useTheme} from '../contexts/ThemeContext';
import type {ArtworkDeclarationProps} from './ArtworkDeclaration';
const label='I confirm that this is drawn character artwork and not a photograph of a real person.';
export function ArtworkDeclaration({checked,onChange,disabled=false}:ArtworkDeclarationProps){
 const {themeColors:c}=useTheme();
 return <label style={{display:'flex',alignItems:'center',gap:12,minHeight:48,padding:'8px 0',cursor:disabled?'default':'pointer',color:c.text,fontFamily:'system-ui, sans-serif',fontSize:15,lineHeight:'21px'}}>
  <input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={event=>onChange(event.currentTarget.checked)} style={{accentColor:c.primary,width:26,height:26,flexShrink:0,margin:0}}/>
  <span>{label}</span>
 </label>;
}
