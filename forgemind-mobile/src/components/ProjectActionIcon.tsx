import React from 'react';
import {Platform} from 'react-native';
import Svg,{Circle,Path} from 'react-native-svg';
// Lucide geometry, license: docs/licenses/lucide.txt.
export function ProjectActionIcon({name,color,size=20}:{name:'more'|'open'|'edit'|'trash';color:string;size?:number}) {
 const paths={trash:'M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',edit:'M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z',open:'m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2'};
 return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...(Platform.OS === 'web' ? {} : {accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const})}>{name==='more'?<><Circle cx={5} cy={12} r={1}/><Circle cx={12} cy={12} r={1}/><Circle cx={19} cy={12} r={1}/></>:<Path d={paths[name]}/>}</Svg>;
}
