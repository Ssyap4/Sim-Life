import * as THREE from 'three';
import {part,trim,type LocationResources} from './LocationArt';
import {batchRigidParts} from './ArtKit';
import {marketCashier} from './MarketArt';
import type {CharacterId} from '../shared/protocol';
import type {ClinicAction,VetAction} from '../shared/health';
export type MedicalVisual={action:ClinicAction|VetAction;station:string;started:number};
export type MedicalVisuals=Partial<Record<CharacterId,MedicalVisual>>;
type Rig={head:THREE.Group;arms:THREE.Group[]};
export function medicalTools(actor:THREE.Group){
 const rig=actor.userData.motion as Rig;
 const tools=new THREE.Group();tools.position.set(.172,-.236,.274);rig.arms[1].add(tools);
 const clipboard=new THREE.Group(),scanner=new THREE.Group(),kit=new THREE.Group(),box=new THREE.Group();
 tools.add(clipboard,scanner,kit,box);
 trim(clipboard,[.135,.018,.19],[0,0,.06],0x819f9a);
 part(clipboard,[.113,.009,.155],[0,.014,.06],0xf4f3e8);
 for(let i=0;i<3;i++)part(clipboard,[.073,.003,.008],[0,.02,.012+i*.034],0x829c99);
 trim(scanner,[.055,.10,.045],[0,0,.045],0xe8edeb);
 trim(scanner,[.072,.036,.055],[0,.05,.058],0x5d858b);
 trim(kit,[.11,.075,.09],[0,0,.05],0xe3eae3);
 part(kit,[.07,.014,.01],[0,.005,.099],0x70a19a);
 trim(box,[.095,.055,.13],[0,0,.065],0xf1f1e7);
 part(box,[.082,.014,.01],[0,0,.135],0x639591);
 for(const g of tools.children){batchRigidParts(g,true);g.visible=false;}
 return (time:number,visual?:MedicalVisual)=>{
  const phase=visual?Math.floor(Math.max(0,time-visual.started)/4)%2:0;
  const action=visual?.action??'';
  const active=action.endsWith('Medicine')?box:action.endsWith('Diagnosis')?scanner:action.endsWith('Procedure')||action.endsWith('Treatment')||action.endsWith('Vaccination')?kit:phase?scanner:clipboard;
  for(const g of tools.children)g.visible=!!visual&&g===active;
  rig.head.rotation.x=visual?.11:Math.sin(time*.7)*.025;
  rig.head.rotation.y=visual?Math.sin(time*1.1)*.065:Math.sin(time*.55)*.12;
  rig.arms.forEach((arm,i)=>{arm.rotation.x=visual?-.30+Math.sin(time*2.4+i)*.14:Math.sin(time*.8+i)*.035;arm.rotation.z=visual?(i?-.08:.08):0;});
 };
}
export function clinicStaff(root:THREE.Group,resources:LocationResources){
 const specs=[
  ['clinic-reception',-3.8,1.75,'Регистратор',0x6b9b9b],
  ['clinic-doctor',-3.7,-4.1,'Терапевт',0x467c88],
  ['clinic-diagnostics',0,-4.1,'Диагност',0x558a9d],
  ['clinic-procedure',3.7,-4.1,'Медсестра',0x649d91],
  ['clinic-pharmacy',3.7,-.57,'Фармацевт',0x8c9f84]
 ] as const;
 const staff=specs.map(([id,x,z,title,color],i)=>{
  const actor=marketCashier(resources,{title,color,shirt:0xf2f5ee,skin:[0xd0a28b,0xb98973,0xd3ab92,0xb9836b,0xd5a88e][i],animated:true,medical:true});
  actor.name='medical-'+id;actor.position.set(x,0,z);actor.rotation.y=0;root.add(actor);
  return {id,update:medicalTools(actor)};
 });
 return (time:number)=>{
  const actions=Object.values((root.userData.healthActions??{}) as MedicalVisuals);
  for(const s of staff)s.update(time,actions.find(a=>a?.station===s.id));
  root.userData.healthStaffQA=staff.map(s=>({id:s.id,active:actions.some(a=>a?.station===s.id)}));
 };
}
