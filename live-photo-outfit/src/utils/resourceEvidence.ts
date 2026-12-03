import type { ReviewedComponent, ResourceReviewDecision, ComponentValue } from '../types/referenceExtraction';
import type { OwnedAttire } from '../types/owned-attire';

export const resourceRequirementSignature=(value:ComponentValue)=>JSON.stringify([value.type,value.material,value.plan,value.resourceRequirements??null]);
const nullableNumber=(v:unknown)=>v===null||typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=1000000;
export function validateResourceRequirements(v:NonNullable<ComponentValue['resourceRequirements']>) {
  if(!v||typeof v.material!=='string'||!v.material.trim()||v.material.length>300||!nullableNumber(v.thickness_mm)||!nullableNumber(v.quantity)||!(v.unit===null||typeof v.unit==='string'&&!!v.unit.trim()&&v.unit.length<=30)||v.quantity!==null&&!v.unit)throw Error('Invalid resource requirements.');
}
export function validateResourceDecision(d:ResourceReviewDecision) {
  if(!d||typeof d.item_id!=='string'||!d.item_id||d.item_id.length>160||!Number.isSafeInteger(d.inventory_version)||d.inventory_version<1||typeof d.requirement_signature!=='string'||d.requirement_signature.length>2000||!Number.isFinite(Date.parse(d.at))||!['suitable','alternative','unsuitable','unknown'].includes(d.decision)||!(d.material===null||typeof d.material==='string'&&!!d.material.trim()&&d.material.length<=300)||!nullableNumber(d.thickness_mm)||!nullableNumber(d.quantity)||!(d.unit===null||typeof d.unit==='string'&&!!d.unit.trim()&&d.unit.length<=30)||d.quantity!==null&&!d.unit||typeof d.reason!=='string'||!d.reason.trim()||d.reason.length>600)throw Error('Invalid resource review.');
}
export function recordResourceDecision(piece:ReviewedComponent,item:OwnedAttire,project:{project_id:string;user_id:string},decision:Omit<ResourceReviewDecision,'item_id'|'inventory_version'|'requirement_signature'>,backendUserId?:string) {
  if(item.user_id?.toLowerCase()!==project.user_id.toLowerCase()&&!(backendUserId&&item.user_id===backendUserId))throw Error('Inventory belongs to another account.');
  if(item.reserved_trade_id||item.availability_status!=='free'&&item.committed_to_project_id!==project.project_id)throw Error('Inventory is unavailable to this project.');
  const next={...decision,item_id:item.attire_id,inventory_version:item.version,requirement_signature:resourceRequirementSignature(piece.value)};validateResourceDecision(next);
  return {...piece,resourceReviews:[...(piece.resourceReviews??[]),next]};
}
