import type {CharacterId,GameState} from './protocol';
import {CLOSE_CONTACT_IDS,contactProfile,isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {storyNearbyReady} from './storyVisit138';
import {residentialTalkReady} from './residentialLife134';
import {outingHostSeated} from './guestOutings125';
import {guestSeat,guestStation,guestAwayFromSeat,guestDiceActive,guestVisits} from './guestVisits125';
import {activeCarRide} from './carRide';
import {ENCOUNTER_TOPICS} from './encounterTopics138';

export type EncounterPrompt={id:string;contact:CloseContactId;at:number;until:number;place:string;topic:number;choice?:number;closed?:true};
export type EncounterPrompts=Partial<Record<CharacterId,EncounterPrompt[]>>;
export type EncounterCommand={type:'contact_encounter_answer';id:string;choice:number};
export const ENCOUNTER_REPLY_MINUTES=30;
const at=(s:GameState)=>Math.floor(gameMinutes(s.clock));
const promptId=(p:Pick<EncounterPrompt,'contact'|'at'>)=>p.contact+'@'+p.at;
export function validEncounterPrompts(value:unknown):value is EncounterPrompts{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 return Object.entries(value).every(([role,items])=>['vlad','alina'].includes(role)&&Array.isArray(items)&&items.length<=32&&items.every((p,i)=>{
  if(!p||!isCloseContactId(p.contact)||!Number.isSafeInteger(p.at)||p.at<0||p.id!==promptId(p)||!Number.isSafeInteger(p.until)||![12,ENCOUNTER_REPLY_MINUTES].includes(p.until-p.at)||typeof p.place!=='string'||p.place.length>60||!Number.isInteger(p.topic)||!ENCOUNTER_TOPICS[p.contact as CloseContactId][p.topic]||p.closed!==undefined&&p.closed!==true||p.choice!==undefined&&(!Number.isInteger(p.choice)||p.choice<0||p.choice>=6||p.closed!==true))return false;
  return i===0||items[i-1].at<p.at;
 }));
}
function near(s:GameState,role:CharacterId,id:CloseContactId){
 const actor=s.characters[role];
 if(actor.pose==='sleep'||actor.pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift||activeCarRide(s,role))return false;
 if(storyNearbyReady(s,role,id)||residentialTalkReady(s,role,id)||outingHostSeated(s,role,id))return true;
 if(s.world.places[role]!=='home')return false;
 const now=at(s),v=guestVisits(s).items.find(g=>g.contact===id&&g.phase==='visiting'&&now>=g.arriveAt+1&&now<g.endAt&&!g.overnight&&!g.media&&!g.hookah&&!guestAwayFromSeat(g,now)&&!guestDiceActive(g,now));
 if(!v)return false;
 const p=guestSeat(v.slot,guestStation(v)).position;
 return Math.hypot(actor.x-p.x,actor.z-p.z)<=2.2;
}
export function activeEncounterPrompt(s:GameState,role:CharacterId){
 const p=s.contactMailbox?.encounterPrompts?.[role]?.at(-1);
 return p&&!p.closed&&at(s)>=p.at&&at(s)<p.until&&s.world.places[role]===p.place&&near(s,role,p.contact)?p:undefined;
}
export function encounterContent(p:EncounterPrompt){return ENCOUNTER_TOPICS[p.contact][p.topic];}
// Only called after actual town update by the authoritative server. No tasks, rewards,
// forced invitations or motion. A declined/expired question never penalizes friendship.
export function advanceEncounterPrompts(s:GameState,available:readonly CharacterId[]){
 const now=at(s);
 for(const role of ['vlad','alina'] as const){
  const existing=s.contactMailbox?.encounterPrompts?.[role],last=existing?.at(-1);
  if(last&&!last.closed&&(now>=last.until||s.world.places[role]!==last.place||!near(s,role,last.contact)))last.closed=true;
  if(!available.includes(role)||s.clock.minute<540||s.clock.minute>=1260||last&&!last.closed||last&&now-last.at<180)continue;
  const items=existing??[];
  if(items.filter(p=>Math.floor(p.at/1440)===Math.floor(now/1440)).length>=2)continue;
  const candidates=CLOSE_CONTACT_IDS.filter(id=>!items.some(p=>p.contact===id&&now-p.at<1440)&&near(s,role,id));
  const id=candidates.sort((a,b)=>(contactProfile(b).circle===role?1:0)-(contactProfile(a).circle===role?1:0)||(items.map(p=>p.contact).lastIndexOf(a)-items.map(p=>p.contact).lastIndexOf(b)))[0];
  if(!id)continue;
  const previous=items.filter(p=>p.contact===id).at(-1),topic=previous?(previous.topic+1)%ENCOUNTER_TOPICS[id].length:0;
  const p:EncounterPrompt={id:id+'@'+now,contact:id,at:now,until:now+ENCOUNTER_REPLY_MINUTES,place:s.world.places[role],topic};
  const mail=s.contactMailbox??={nextId:1,items:{vlad:[],alina:[]}};
  (mail.encounterPrompts??={})[role]=[...items,p].slice(-32);
 }
}
export function answerEncounterPrompt(source:GameState,role:CharacterId,c:Record<string,unknown>,available:boolean){
 const p=activeEncounterPrompt(source,role);
 if(!available||!p||c.id!==p.id||typeof c.choice!=='number'||!Number.isInteger(c.choice)||c.choice<0||c.choice>=6)return {ok:false as const,reason:'Разговор уже закончился или друг ушёл'};
 const s=structuredClone(source),stored=s.contactMailbox!.encounterPrompts![role]!.at(-1)!;
 stored.choice=c.choice;stored.closed=true;s.revision++;
 return {ok:true as const,state:s};
}
