import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {contractById,availableContracts} from './flagship';
import {CLIENTS,FOLLOWUPS,clientKey,clientSpec,type ClientRecord} from './flagshipClients';
import {isSalonCustomer,isSalonLead,isGeneratedSalonId,salonCustomerIds,salonClientRecord,salonCustomerSpec} from './salon';
import {salonRequestList,salonRequestDecision,SALON_REQUEST_SOURCES} from './salonInbox';
import {GENERATED_GOALS} from './salonGenerated';
import {isProductId,productSpec} from './ownProducts';
import {FOCUS_LABELS} from './productMarket';
import {DEV_STUDIO_TEAM,isDevStudioSpecialist} from './devStudio';
import {SALON_STAFF,isSalonStaffRole,salonStaffOnDuty} from './salonStaff';
import {WORK_MESSAGE_SCENARIOS,workMessageScenario,type WorkScenarioGroup} from './workMessageContent';

export type WorkChannel='sms'|'mail';
export type WorkMessage={id:number;at:number;channel:WorkChannel;contact:string;source:'project'|'delivery'|'salon'|'offer'|'inquiry'|'review'|'staff';detail?:string;offer?:string;event:number;name:string;topic:string;group:WorkScenarioGroup;variant:number;read:boolean;parent?:number;answeredAt?:number;reply?:0|1|2;trustDelta?:number;reputationDelta?:number};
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
  let previous=0;const earlier=new Map<number,WorkMessage>();const children=new Set<number>();
  return box.items.every(m=>{
   if(!m||!int(m.id,previous+1,box.nextId-1)||!int(m.at,0,1e12)||!int(m.event,0,1e12)||!['sms','mail'].includes(m.channel)||!['project','delivery','salon','offer','inquiry','review','staff'].includes(m.source)||!safeText(m.contact,100)||!safeText(m.name,100)||!safeText(m.topic,150)||typeof m.group!=='string'||!Object.hasOwn(WORK_MESSAGE_SCENARIOS,m.group)||!int(m.variant,0,WORK_MESSAGE_SCENARIOS[m.group].length-1)||typeof m.read!=='boolean')return false;
   if(m.source==='inquiry'){if(role!=='alina'||!isGeneratedSalonId(m.contact)||!m.group.startsWith('salonInquiry')||m.channel!=='sms'||m.parent!==undefined||!safeText(m.detail,300))return false;}else if(m.source==='review'){if(role!=='vlad'||!isProductId(m.contact)||!m.group.startsWith('vladReview')||m.channel!=='mail'||m.parent!==undefined||!safeText(m.detail,300)||m.event<1)return false;}else if(m.source==='staff'){if(m.parent!==undefined||!safeText(m.detail,300)||(role==='vlad'?(!isDevStudioSpecialist(m.contact)||m.group!==(m.contact==='qa'?'vladStaffQA':'vladStaffFrontend')):(!isSalonStaffRole(m.contact)||m.group!==(m.contact==='administrator'?'alinaStaffAdministrator':'alinaStaffAssistant'))))return false;}else if(m.detail!==undefined|| (m.source==='salon'?(role!=='alina'||!['salonAfter','salonProblemAfter','salonContinueAfter','salonRepairAfter','salonThanksAfter','salonPersonalAfter'].includes(m.group)):(!m.group.startsWith(role)||!Object.hasOwn(CLIENTS,m.contact)||contractById(m.contact)?.owner!==role||m.parent===undefined&&(m.source==='delivery')!==m.group.endsWith('After'))))return false;
   if(['inquiry','review','staff'].includes(m.source)&&m.offer!==undefined)return false; if(m.source==='offer'){
    const f=FOLLOWUPS.find(x=>x.contract.id===m.offer);
    if(!f||f.source!==m.contact||f.contract.owner!==role||m.parent!==undefined||m.group!==role+(f.kind==='repeat'?'RepeatOffer':'ReferralOffer'))return false;
   }else if(m.offer!==undefined||m.group.endsWith('Offer'))return false;
   if(m.parent!==undefined){
    const parent=earlier.get(m.parent);
    if(!int(m.parent,1,m.id-1)||children.has(m.parent)||!parent||parent.parent!==undefined||parent.reply===undefined||parent.answeredAt===undefined||m.at<parent.answeredAt+120||m.source!==parent.source||m.contact!==parent.contact||m.event!==parent.event||m.channel!==parent.channel||m.group!==continuationGroup(role,parent))return false;
    children.add(m.parent);
   }else if(m.group.includes('ContinueAfter')||m.group.includes('RepairAfter'))return false;
   if(m.answeredAt!==undefined&&(m.reply===undefined||!int(m.answeredAt,m.at,m.at+WORK_REPLY_DAYS*1440-1)))return false;
   if(['inquiry','review','staff'].includes(m.source)&&m.reply!==undefined&&(m.trustDelta!==0||m.source!=='review'&&m.reputationDelta!==0))return false; if(m.reply===undefined?(m.trustDelta!==undefined||m.reputationDelta!==undefined):(!m.read||!int(m.reply,0,2)||!int(m.trustDelta,-4,3)||!int(m.reputationDelta,-1,1)))return false;
   previous=m.id;earlier.set(m.id,m);return true;
  });
 });
}
export function deliveryMessageGroup(role:CharacterId,training:boolean,quality:number,lastReview:string,event:number):WorkScenarioGroup{
 // These messages describe a recorded outcome, never an invented success or missed deadline.
 if(role==='alina'&&training)return quality<80?'alinaTrainingProblemAfter':lastReview.includes('срок был нарушен')?'alinaTrainingLateAfter':quality>=90&&Math.floor(event/60)%3===0?'alinaTrainingThanksAfter':'alinaTrainingAfter';
 if(quality<80)return role==='vlad'?'vladProblemAfter':'alinaProblemAfter';
 if(lastReview.includes('срок был нарушен'))return role==='vlad'?'vladLateAfter':'alinaLateAfter';
 if(lastReview.includes('учесть мои приоритеты'))return role==='vlad'?'vladPriorityAfter':'alinaPriorityAfter';
 if(quality>=90&&Math.floor(event/60)%3===0)return role==='vlad'?'vladThanksAfter':'alinaThanksAfter';
 return role==='vlad'?'vladAfter':'alinaAfter';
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
  items.push({contact:id,source:'salon',event:r.last.at,name:salonCustomerSpec(s.salon,id).name,topic:'После визита в салон',group:r.last.quality<75?'salonProblemAfter':r.last.quality>=90&&r.visits%3===0?'salonThanksAfter':r.visits>=2&&r.visits%2===0?'salonPersonalAfter':'salonAfter'});
 }
 for(const [id,r] of Object.entries(p.clients??{})){
  const contract=contractById(id);
  if(!r.completed||!r.lastQuality||r.lastReview.startsWith('Заказ отменён.')||!contract||contract.owner!==role||!Object.hasOwn(CLIENTS,id)||now<r.lastAt+120||now-r.lastAt>=7*1440)continue;
  items.push({contact:id,source:'delivery',event:r.lastAt,name:contract.client,topic:contract.title,group:deliveryMessageGroup(role,contract.stages.some(x=>x.job==='hairLesson'),r.lastQuality,r.lastReview,r.lastAt)});
 }
 if(!p.project&&p.clients&&Object.keys(p.clients).length)for(const c of availableContracts(s,role,now)){
  const f=FOLLOWUPS.find(x=>x.contract.id===c.id);if(!f)continue;
  const r=p.clients?.[f.source],base=contractById(f.source);
  if(!r||!base||now-r.lastAt>14*1440)continue;
  items.push({contact:f.source,source:'offer',offer:c.id,event:r.lastAt,name:base.client,topic:c.title,group:(role+(f.kind==='repeat'?'RepeatOffer':'ReferralOffer')) as WorkScenarioGroup});
 }
 if(role==='alina'){
  for(const r of salonRequestList(s)){
   const q=r.profile,priority=q.priority,group=('salonInquiry'+priority[0].toUpperCase()+priority.slice(1)) as WorkScenarioGroup;
   items.push({source:'inquiry',contact:r.id,event:r.day,name:q.first+' '+q.last,topic:'Новое обращение в салон',group,detail:SALON_REQUEST_SOURCES[r.source]+' · '+GENERATED_GOALS[q.goal].label+' · бюджет '+q.budget+' ₽'});
  }
  for(const id of ['administrator','assistant'] as const)if(salonStaffOnDuty(s.salon,id,s.clock.day)){
   const q=SALON_STAFF[id];items.push({source:'staff',contact:id,event:s.clock.day,name:q.name,topic:q.role,group:id==='administrator'?'alinaStaffAdministrator':'alinaStaffAssistant',detail:'Оплаченная смена · '+q.role});
  }
 }else{
  for(const [id,product] of Object.entries(p.products??{})){
   if(!isProductId(id)||product?.status!=='live')continue;
   const review=product.market?.reviews.slice().reverse().find(r=>r.version===product.version&&s.clock.day-r.day<=3&&s.clock.day>=r.day);
   if(!review)continue;
   const group=('vladReview'+review.focus[0].toUpperCase()+review.focus.slice(1)) as WorkScenarioGroup;
   items.push({source:'review',contact:id,event:product.version,name:review.author,topic:product.name??productSpec(id).title,group,detail:'Оценка '+review.stars+'/5 · версия '+review.version+' · '+FOCUS_LABELS[review.focus]+'. '+review.text});
  }
  const help=a?.studioHelp;
  if(a&&c&&help?.inHouse&&p.studio?.team?.[help.specialist]){
   const q=DEV_STUDIO_TEAM[help.specialist];items.push({source:'staff',contact:help.specialist,event:a.id,name:q.name,topic:q.role,group:help.specialist==='qa'?'vladStaffQA':'vladStaffFrontend',detail:c.title+' · '+c.stages[help.stage].title});
  }
 }
 return items;
}
function continuationGroup(role:CharacterId,m:WorkMessage):WorkScenarioGroup{
 const stem=m.source==='salon'?'salon':m.group.startsWith('alinaTraining')?'alinaTraining':role;
 return (stem+(m.reply===2?'RepairAfter':'ContinueAfter')) as WorkScenarioGroup;
}
function continuation(s:GameState,role:CharacterId,box:WorkMailbox,now:number){
 return box.items.find(m=>['project','delivery','salon'].includes(m.source)&&m.parent===undefined&&m.reply!==undefined&&m.answeredAt!==undefined&&now>=m.answeredAt+120&&now<m.answeredAt+3*1440&&!workMessageClosed(s,role,m)&&!box.items.some(x=>x.parent===m.id));
}
// Only show real, currently eligible repeat/referral offers. Acceptance remains in the existing career flow.
export function workRelatedOffers(s:GameState,role:CharacterId,m:WorkMessage){
 if(!['project','delivery','offer'].includes(m.source)||m.reply===undefined||m.reply===2||s.flagship[role].project)return [];
 return availableContracts(s,role,gameMinutes(s.clock)).filter(c=>(m.offer===undefined||m.offer===c.id)&&FOLLOWUPS.some(f=>f.source===m.contact&&f.contract.id===c.id));
}
// One new message per online resident per game day, including continuation.
// Work messages never grant money, reserve a booking, alter a deadline or require a response to progress.
export function advanceWorkMessages(s:GameState,online:readonly CharacterId[]){
 if(s.clock.minute<9*60||s.clock.minute>=21*60)return;
 const now=gameMinutes(s.clock),day=s.clock.day;
 for(const role of online){
  const box=workMailbox(s,role);if(box.lastDay>=day||box.items.filter(m=>m.reply===undefined&&!workMessageClosed(s,role,m)).length>=6)continue;
  const eligible=candidates(s,role,now).filter(c=>!box.items.some(m=>m.source===c.source&&m.contact===c.contact&&m.event===c.event&&m.offer===c.offer)&&!(c.source==='staff'&&box.items.some(m=>m.source==='staff'&&m.contact===c.contact&&now-m.at<3*1440)));
  const parent=continuation(s,role,box,now);
  // New work gets priority over routine follow-up; follow-up still uses the same daily budget.
  const candidate=(day%3===0?eligible.find(c=>c.source==='staff'):day%3===1?eligible.find(c=>c.source==='review'):undefined)??eligible.find(c=>c.source==='project')??eligible.find(c=>c.source==='inquiry')??eligible.find(c=>c.source==='offer')??eligible.find(c=>c.source==='review')??eligible.find(c=>c.source==='staff')??eligible[0]??(parent?{contact:parent.contact,source:parent.source,event:parent.event,name:parent.name,topic:parent.topic,group:continuationGroup(role,parent),parent:parent.id}:undefined);if(!candidate)continue;
  const target=(s.workMessages??=emptyWorkMessages())[role];target.lastDay=day;
  const n=WORK_MESSAGE_SCENARIOS[candidate.group].length;
  let variant=(target.nextId-1)%n;
  // Rotate by the actual previous occurrence of this topic instead of message ID alone.
  const prior=target.items.slice().reverse().find(m=>m.group===candidate.group&&m.contact===candidate.contact)??target.items.slice().reverse().find(m=>m.group===candidate.group);
  if(prior&&n>1)variant=(prior.variant+1)%n;
  // Training clients and individual consultations should not share inappropriate greetings.
  if(candidate.group==='alinaActiveQuality'){
   // New training projects have their own group; retain legacy third template for saved letters.
   variant=prior?(prior.variant+1)%2:(target.nextId-1)%2;
  }
  const channel:WorkChannel=candidate.source==='offer'||candidate.source==='review'?'mail':candidate.source==='inquiry'||candidate.source==='staff'?'sms':candidate.parent!==undefined&&parent?parent.channel:candidate.source==='salon'?'sms':role==='vlad'?(candidate.source==='project'||target.nextId%2===0?'mail':'sms'):(target.nextId%2===0?'mail':'sms');
  target.items.push({...candidate,id:target.nextId++,at:now,channel,variant,read:false});
  target.items=target.items.slice(-WORK_HISTORY_LIMIT);
  // Do not retain orphaned continuation rows when the bounded history drops a root.
  const retained=new Set(target.items.map(m=>m.id));target.items=target.items.filter(m=>m.parent===undefined||retained.has(m.parent));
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
 if(command.type!=='work_message_reply'||!int(command.choice,0,2)||current.reply!==undefined||workMessageClosed(source,role,current))return deny('Ответ уже отправлен или переписка завершена');
 // A cancelled or delivered active project cannot be used to give a stale progress promise.
 if(current.source==='project'&&(source.flagship[role].project?.id!==current.event||clientKey(source.flagship[role].project!.contract)!==current.contact))return deny('Этот проект уже завершён');
 const state=structuredClone(source),m=state.workMessages![role].items.find(x=>x.id===current.id)!;
 if(m.source==='inquiry'||m.source==='review'||m.source==='staff'){
  const choice=command.choice as 0|1|2;
  if(m.source==='inquiry'&&choice!==1){const reason=salonRequestDecision(state,role,m.contact,choice===0);if(reason)return deny(reason);}
  const rep=state.flagship[role].reputation;
  if(m.source==='review')state.flagship[role].reputation=clamp(rep+[1,0,-1][choice]);
  m.read=true;m.reply=choice;m.answeredAt=gameMinutes(state.clock);m.trustDelta=0;m.reputationDelta=state.flagship[role].reputation-rep;
  state.revision++;return {ok:true as const,state};
 }
 const record=targetRecord(state,role,m);
 if(!record)return deny('Контакт больше недоступен');
 const choice=command.choice as 0|1|2;
 const before=record.trust??55,rep=state.flagship[role].reputation;
 const trustEffects=m.parent===undefined?[3,0,-4]:[2,0,-2];
 record.trust=clamp(before+trustEffects[choice]);state.flagship[role].reputation=clamp(rep+(m.parent===undefined?[1,0,-1][choice]:0));
 m.read=true;m.reply=choice;m.answeredAt=gameMinutes(state.clock);m.trustDelta=record.trust-before;m.reputationDelta=state.flagship[role].reputation-rep;
 state.revision++;return {ok:true as const,state};
}
export function workMessageClosed(s:GameState,role:CharacterId,m:WorkMessage){return workMessageExpired(s,m)||m.source==='inquiry'&&!salonRequestList(s).some(r=>r.id===m.contact)||m.source==='review'&&(!isProductId(m.contact)||s.flagship.vlad.products?.[m.contact]?.status!=='live'||s.flagship.vlad.products[m.contact]?.version!==m.event)||m.source==='staff'&&(role==='vlad'?(!isDevStudioSpecialist(m.contact)||!s.flagship.vlad.studio?.team?.[m.contact]||s.flagship.vlad.project?.id!==m.event||s.flagship.vlad.project?.studioHelp?.specialist!==m.contact):(!isSalonStaffRole(m.contact)||!salonStaffOnDuty(s.salon,m.contact,s.clock.day)||m.event!==s.clock.day))||m.source==='project'&&s.flagship[role].project?.id!==m.event||m.source==='offer'&&(s.flagship[role].project?.contract===m.offer||s.flagship[role].history.some(h=>h.contract===m.offer&&h.finished>=m.at)||!availableContracts(s,role,gameMinutes(s.clock)).some(c=>c.id===m.offer));}
