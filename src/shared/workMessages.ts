import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {contractById} from './flagship';
import {CLIENTS,clientKey,clientSpec,type ClientRecord} from './flagshipClients';
import {isSalonCustomer,isSalonLead,isGeneratedSalonId,salonCustomerIds,salonClientRecord,salonCustomerSpec} from './salon';
import {WORK_MESSAGE_SCENARIOS,workMessageScenario,type WorkScenarioGroup} from './workMessageContent';

export type WorkChannel='sms'|'mail';
export type WorkMessage={id:number;at:number;channel:WorkChannel;contact:string;source:'project'|'delivery'|'salon';event:number;name:string;topic:string;group:WorkScenarioGroup;variant:number;read:boolean;reply?:0|1|2;trustDelta?:number;reputationDelta?:number};
export type WorkMailbox={nextId:number;lastDay:number;items:WorkMessage[]};
export type WorkMessages=Record<CharacterId,WorkMailbox>;
export type WorkMessageCommand={type:'work_message_read';id:number}|{type:'work_message_reply';id:number;choice:number};
export const WORK_HISTORY_LIMIT=80,WORK_REPLY_DAYS=7;
const roles=['vlad','alina'] as const;
const empty=():WorkMailbox=>({nextId:1,lastDay:0,items:[]});
export const emptyWorkMessages=():WorkMessages=>({vlad:empty(),alina:empty()});
export const workMailbox=(s:GameState,role:CharacterId)=>s.workMessages?.[role]??empty();
export const unreadWorkMessages=(s:GameState,role:CharacterId,channel?:WorkChannel)=>workMailbox(s,role).items.filter(m=>!m.read&&(!channel||m.channel===channel));
export const workMessageExpired=(s:GameState,m:WorkMessage)=>gameMinutes(s.clock)>=m.at+WORK_REPLY_DAYS*1440;
export const workContent=(m:WorkMessage)=>workMessageScenario(m.group,m.variant);
const int=(n:unknown,min:number,max:number):n is number=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const safeText=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length>0&&v.length<=max&&!/[\u0000-\u001f]/.test(v);
const clamp=(x:number)=>Math.max(0,Math.min(100,x));
export function validWorkMessages(value:unknown):value is WorkMessages{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const all=value as WorkMessages;
 return roles.every(role=>{
  const box=all[role];if(!box||!int(box.nextId,1,1e12)||!int(box.lastDay,0,1e9)||!Array.isArray(box.items)||box.items.length>WORK_HISTORY_LIMIT)return false;
  let previous=0;
  return box.items.every(m=>{
   if(!m||!int(m.id,previous+1,box.nextId-1)||!int(m.at,0,1e12)||!int(m.event,0,1e12)||!['sms','mail'].includes(m.channel)||!['project','delivery','salon'].includes(m.source)||!safeText(m.contact,100)||!safeText(m.name,100)||!safeText(m.topic,150)||typeof m.group!=='string'||!Object.hasOwn(WORK_MESSAGE_SCENARIOS,m.group)||!int(m.variant,0,WORK_MESSAGE_SCENARIOS[m.group].length-1)||typeof m.read!=='boolean')return false;
   if(m.source==='salon'?(role!=='alina'||!m.group.startsWith('salon')):(!m.group.startsWith(role)||!Object.hasOwn(CLIENTS,m.contact)||contractById(m.contact)?.owner!==role||(m.source==='delivery')!==m.group.endsWith('After')))return false;
   if(m.reply===undefined?(m.trustDelta!==undefined||m.reputationDelta!==undefined):(!m.read||!int(m.reply,0,2)||!int(m.trustDelta,-4,3)||!int(m.reputationDelta,-1,1)))return false;
   previous=m.id;return true;
  });
 });
}
type Candidate=Omit<WorkMessage,'id'|'at'|'read'|'variant'|'channel'>;
function candidates(s:GameState,role:CharacterId,now:number):Candidate[]{
 const p=s.flagship[role],items:Candidate[]=[];
 const a=p.project,c=contractById(a?.contract);
 if(a&&c&&c.owner===role&&now>=a.accepted+30&&now-a.accepted<7*1440&&Object.hasOwn(CLIENTS,clientKey(c.id))){
  const preference=clientSpec(c.id).preference,group=role==='alina'&&c.stages.some(x=>x.job==='hairLesson')?'alinaTraining':(role+'Active'+(preference==='quality'?'Quality':preference==='budget'?'Budget':'Speed')) as WorkScenarioGroup;
  items.push({contact:clientKey(c.id),source:'project',event:a.id,name:c.client,topic:c.title,group});
 }
 if(role==='alina')for(const id of salonCustomerIds(s.salon)){
  const r=salonClientRecord(s.salon,id);
  if(!r||now<r.last.at+120||now-r.last.at>=7*1440)continue;
  if(!isSalonLead(id)&&!isGeneratedSalonId(id)&&!p.clients?.[id])continue;
  items.push({contact:id,source:'salon',event:r.last.at,name:salonCustomerSpec(s.salon,id).name,topic:'После визита в салон',group:r.last.quality<75?'salonProblemAfter':'salonAfter'});
 }
 for(const [id,r] of Object.entries(p.clients??{})){
  const contract=contractById(id);
  if(!r.completed||!r.lastQuality||!contract||contract.owner!==role||!Object.hasOwn(CLIENTS,id)||now<r.lastAt+120||now-r.lastAt>=7*1440)continue;
  items.push({contact:id,source:'delivery',event:r.lastAt,name:contract.client,topic:contract.title,group:role==='vlad'?(r.lastQuality<80?'vladProblemAfter':'vladAfter'):contract.stages.some(x=>x.job==='hairLesson')?'alinaTrainingAfter':r.lastQuality<80?'alinaProblemAfter':'alinaAfter'});
 }
 return items;
}
// One message per online resident per game day, no backlog replay. Every project/delivery/visit has one opportunity.
// Work messages never grant money, reserve a booking, alter a deadline or require a response to progress.
export function advanceWorkMessages(s:GameState,online:readonly CharacterId[]){
 if(s.clock.minute<9*60||s.clock.minute>=21*60)return;
 const now=gameMinutes(s.clock),day=s.clock.day;
 for(const role of online){
  const box=workMailbox(s,role);if(box.lastDay>=day||box.items.filter(m=>m.reply===undefined&&!workMessageExpired(s,m)).length>=6)continue;
  const eligible=candidates(s,role,now).filter(c=>!box.items.some(m=>m.source===c.source&&m.contact===c.contact&&m.event===c.event));
  const candidate=eligible[0];if(!candidate)continue;
  const target=(s.workMessages??=emptyWorkMessages())[role];target.lastDay=day;
  const n=WORK_MESSAGE_SCENARIOS[candidate.group].length;
  let variant=(target.nextId-1)%n;
  // Training clients and individual consultations should not share inappropriate greetings.
  if(candidate.group==='alinaActiveQuality'){
   // New training projects have their own group; retain legacy third template for saved letters.
   variant=(target.nextId-1)%2;
  }
  const channel:WorkChannel=candidate.source==='salon'?'sms':role==='vlad'?(candidate.source==='project'||target.nextId%2===0?'mail':'sms'):(target.nextId%2===0?'mail':'sms');
  target.items.push({...candidate,id:target.nextId++,at:now,channel,variant,read:false});
  target.items=target.items.slice(-WORK_HISTORY_LIMIT);
 }
}
function targetRecord(s:GameState,role:CharacterId,m:WorkMessage):ClientRecord|{trust?:number}|undefined{
 if(m.source==='salon'){
  if(role!=='alina'||!isSalonCustomer(s.salon,m.contact))return;
  const r=salonClientRecord(s.salon,m.contact);if(!r)return;
  return isSalonLead(m.contact)||isGeneratedSalonId(m.contact)?r:s.flagship.alina.clients?.[m.contact];
 }
 if(!Object.hasOwn(CLIENTS,m.contact)||contractById(m.contact)?.owner!==role)return;
 const p=s.flagship[role],old=p.clients?.[m.contact];if(old)return old;
 // First accepted project already represents a real contact; do not unlock completed-client rewards.
 if(m.source==='project'&&p.project?.id===m.event&&clientKey(p.project.contract)===m.contact){
  return (p.clients??={})[m.contact]={trust:50,completed:0,cancelled:0,totalPaid:0,lastAt:0,lastQuality:0,lastReview:''};
 }
}
export function applyWorkMessage(source:GameState,role:CharacterId,command:Record<string,unknown>){
 const current=workMailbox(source,role).items.find(m=>m.id===command.id);
 const deny=(reason:string)=>({ok:false as const,reason});
 if(!current)return deny('Сообщение недоступно');
 if(command.type==='work_message_read'){
  if(current.read)return {ok:true as const,state:source};
  const state=structuredClone(source);state.workMessages![role].items.find(m=>m.id===current.id)!.read=true;state.revision++;return {ok:true as const,state};
 }
 if(command.type!=='work_message_reply'||!int(command.choice,0,2)||current.reply!==undefined||workMessageExpired(source,current))return deny('Ответ уже отправлен или переписка завершена');
 // A cancelled or delivered active project cannot be used to give a stale progress promise.
 if(current.source==='project'&&(source.flagship[role].project?.id!==current.event||clientKey(source.flagship[role].project!.contract)!==current.contact))return deny('Этот проект уже завершён');
 const state=structuredClone(source),m=state.workMessages![role].items.find(x=>x.id===current.id)!,record=targetRecord(state,role,m);
 if(!record)return deny('Контакт больше недоступен');
 const choice=command.choice as 0|1|2;
 const before=record.trust??55,rep=state.flagship[role].reputation;
 record.trust=clamp(before+[3,0,-4][choice]);state.flagship[role].reputation=clamp(rep+[1,0,-1][choice]);
 m.read=true;m.reply=choice;m.trustDelta=record.trust-before;m.reputationDelta=state.flagship[role].reputation-rep;
 state.revision++;return {ok:true as const,state};
}
export function workMessageClosed(s:GameState,role:CharacterId,m:WorkMessage){return workMessageExpired(s,m)||m.source==='project'&&s.flagship[role].project?.id!==m.event;}
