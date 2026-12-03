import React,{useEffect,useRef,useState} from 'react';
import {Modal,Pressable,StyleSheet,Text,TouchableOpacity,useWindowDimensions,View,type ViewInstance} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ConfirmationModal} from './ConfirmationModal';
import {ProjectActionIcon} from './ProjectActionIcon';
import {useProjects} from '../contexts/ProjectsContext';
import {useTheme} from '../contexts/ThemeContext';
import type {Project} from '../types/projects';
/** Shared project menu. Modal portal escapes scrolling and card clipping. */
export function DeleteProjectAction({project,onDeleted,onOpen,onEdit}:{project:Project;onDeleted?:()=>void;onOpen?:()=>void;onEdit?:()=>void}) {
 const {deleteProject}=useProjects(),{themeColors:c}=useTheme();
 const [open,setOpen]=useState(false),[menu,setMenu]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [anchor,setAnchor]=useState({x:0,y:0,width:44,height:44});
 const trigger=useRef<ViewInstance>(null),inFlight=useRef(false);const dimensions=useWindowDimensions(),insets=useSafeAreaInsets();
 useEffect(()=>{setMenu(false);},[dimensions.width,dimensions.height]);
 const close=()=>{setMenu(false);trigger.current?.focus?.();};
 const width=Math.min(224,dimensions.width-24),height=16+48*(1+Number(!!onOpen)+Number(!!onEdit))+17;
 const left=Math.max(12,Math.min(anchor.x+anchor.width-width,dimensions.width-width-12));
 const bottom=dimensions.height-insets.bottom-12;
 const top=Math.max(insets.top+12,anchor.y+anchor.height+height+6<=bottom?anchor.y+anchor.height+6:Math.min(anchor.y-height-6,bottom-height));
 const action=(label:string,icon:'open'|'edit'|'trash',run:()=>void,destructive=false)=><TouchableOpacity accessibilityRole="button" accessibilityLabel={label} style={[styles.action,destructive?{borderTopWidth:1,borderTopColor:c.border,marginTop:8,paddingTop:12}:null]} onPress={event=>{event.stopPropagation();setMenu(false);run();}}><ProjectActionIcon name={icon} color={destructive?c.error:c.primary}/><Text style={{color:destructive?c.error:c.textPrimary,fontSize:14,fontWeight:'600'}}>{label}</Text></TouchableOpacity>;
 return <View>
  <View ref={trigger} collapsable={false}><TouchableOpacity accessibilityRole="button" accessibilityLabel={'Project actions for '+project.project_name} accessibilityHint="Open project actions" accessibilityState={{expanded:menu,disabled:busy}} disabled={busy} onPress={event=>{event.stopPropagation();trigger.current?.measureInWindow((x,y,w,h)=>{setAnchor({x,y,width:w,height:h});setMenu(true);});}} style={[styles.trigger,{backgroundColor:menu?c.primaryTint:'transparent'}]}><ProjectActionIcon name="more" color={c.primary}/></TouchableOpacity></View>
  {error&&!open?<Text accessibilityRole="alert" style={{color:c.error,maxWidth:240}}>{error}</Text>:null}
  <Modal visible={menu} transparent animationType="none" onRequestClose={close}>
   <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
    <Pressable accessibilityRole="button" accessibilityLabel="Close project actions" onPress={close} style={StyleSheet.absoluteFill}/>
    <View testID="project-actions-menu" style={[styles.menu,{left,top,width,backgroundColor:c.card,borderColor:c.border}]}>
     {onOpen?action('Open Project','open',onOpen):null}
     {onEdit?action('Edit Project','edit',onEdit):null}
     {action('Delete Project','trash',()=>{setError('');setOpen(true);},true)}
    </View>
   </View>
  </Modal>
  <ConfirmationModal visible={open} title="Delete Project?" icon="trash-outline" message={'Delete "'+project.project_name+'"? This removes its project-specific brief, reference-image copies, components, material selections, budget, expenses, tasks and local decision history from active projects. This action cannot be undone in the app. Private server audit history is retained but hidden from project access. Shared catalogs, owned items and other projects remain.'} confirmText="Delete Project" cancelText="Cancel" confirmStyle="destructive" busy={busy} stackedActions scrollable onCancel={()=>{if(!inFlight.current)setOpen(false);}} onConfirm={()=>{if(inFlight.current)return;inFlight.current=true;setBusy(true);setError('');void deleteProject(project.project_id).then(()=>{setOpen(false);onDeleted?.();}).catch(e=>setError(e.message)).finally(()=>{inFlight.current=false;setBusy(false);});}}>
   {error?<Text accessibilityRole="alert" style={{color:c.error,paddingHorizontal:20}}>{error}</Text>:null}
  </ConfirmationModal>
 </View>;
}
const styles=StyleSheet.create({trigger:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:12},menu:{position:'absolute',padding:8,borderRadius:16,borderWidth:1,shadowColor:'#24123D',shadowOffset:{width:0,height:8},shadowOpacity:0.16,shadowRadius:24,elevation:12},action:{minHeight:48,flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:12,borderRadius:8}});
