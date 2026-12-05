import type {GameState,CharacterId} from './protocol';
import type {SocialActivity} from './socialLife';
import {gameMinutes} from './life';
export const BOND_AXES=['love','closeness','harmony'] as const;
export type BondAxis=typeof BOND_AXES[number];
export type BondValues=Record<BondAxis,number>;
export const BOND_LABELS:Record<BondAxis,string>={love:'Любовь и романтика',closeness:'Эмоциональная близость',harmony:'Бытовая гармония'};
export type BondChange={at:number;label:string;delta:Partial<BondValues>};
export type BondState={values:BondValues;neglect:BondValues;day:number;earned:BondValues;seen:Record<string,number>;history:BondChange[]};
const zero=():BondValues=>({love:0,closeness:0,harmony:0});
export const initialBond=(day:number):BondState=>({values:{love:80,closeness:80,harmony:80},neglect:zero(),day,earned:zero(),seen:{},history:[]});
export const bondFor=(s:GameState)=>s.relationship.bond??initialBond(s.clock.day);
export const bondScore=(b:BondState)=>Math.round(BOND_AXES.reduce((n,k)=>n+b.values[k],0)/3);
export const bondLabel=(n:number)=>n>=90?'Идеальная гармония':n>=75?'Крепкие отношения':n>=60?'Хорошие отношения':n>=40?'Некоторое отдаление':n>=20?'Напряжённые отношения':'Кризис отношений';
export function weakestBond(b:BondState):BondAxis{return [...BOND_AXES].sort((a,c)=>b.values[a]-b.values[c])[0];}
const integer=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const mapValid=(v:unknown,max:number)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===3&&BOND_AXES.every(k=>integer((v as BondValues)[k],0,max));
export function validBond(v:unknown):v is BondState{
 if(!v||typeof v!=='object')return false;
 const b=v as BondState;
 return mapValid(b.values,100)&&mapValid(b.neglect,960)&&mapValid(b.earned,6)&&integer(b.day,1,1e9)&&!!b.seen&&typeof b.seen==='object'&&!Array.isArray(b.seen)&&Object.keys(b.seen).length<=256&&Object.entries(b.seen).every(([k,n])=>k.length<=100&&integer(n,0,1e12))&&Array.isArray(b.history)&&b.history.length<=24&&b.history.every(h=>h&&integer(h.at,0,1e12)&&typeof h.label==='string'&&h.label.length<=140&&h.delta&&typeof h.delta==='object'&&!Array.isArray(h.delta)&&Object.keys(h.delta).length>0&&Object.entries(h.delta).every(([k,n])=>BOND_AXES.includes(k as BondAxis)&&integer(n,-6,6)&&n!==0));
}
function mutable(s:GameState){return s.relationship.bond??=initialBond(s.clock.day);}
function record(s:GameState,b:BondState,label:string,delta:Partial<BondValues>){
 if(!Object.keys(delta).length)return;
 b.history.push({at:gameMinutes(s.clock),label:label.slice(0,140),delta});
 b.history=b.history.slice(-24);
}
const GROUP_GAIN:Record<SocialActivity['group'],Partial<BondValues>>={romance:{love:3,closeness:1},care:{closeness:3,love:1},talk:{closeness:2},home:{harmony:3,closeness:1},fun:{closeness:2,love:1}};
const household=new Set(['cook','dishes','unpack','serve','eat','takeout','grill','breakfastCare','breakfastBed','bring','petFeed','shareLoad','nearTalk:shareLoad','moneyReview','ourSavings','goalPriorities']);
const greetings=new Set(['nearTalk:goodMorning','nearTalk:goodNight','nearTalk:welcomeHome','eveningPlan']);
/** Called on completed two-person interactions, never on proposals, cancellation or single-player completion. */
export function creditBond(s:GameState,a:SocialActivity){
 const b=mutable(s),now=gameMinutes(s.clock);
 if(b.day!==s.clock.day){b.day=s.clock.day;b.earned=zero();}
 if(greetings.has(a.id))return;
 for(const [id,at] of Object.entries(b.seen))if(now-at>=1440)delete b.seen[id];
 if(Object.hasOwn(b.seen,a.id))return;
 if(Object.keys(b.seen).length>=256)return;
 b.seen[a.id]=now;
 const gain=household.has(a.id)?{harmony:3,closeness:1,...(['breakfastCare','breakfastBed','bring'].includes(a.id)?{love:1}:{})}:GROUP_GAIN[a.group];
 const delta:Partial<BondValues>={};
 for(const k of BOND_AXES){
  const n=gain[k]??0;if(!n)continue;
  const amount=Math.max(0,Math.min(n,6-b.earned[k],100-b.values[k]));
  if(amount){b.values[k]+=amount;b.earned[k]+=amount;delta[k]=amount;}
  b.neglect[k]=Math.max(0,b.neglect[k]-n*180);
 }
 record(s,b,a.title,delta);
}
export function bothFree(s:GameState,online:readonly CharacterId[]){
 return (['vlad','alina'] as const).every(r=>online.includes(r)&&s.characters[r].pose!=='sleep'&&s.characters[r].pose!=='work'&&!s.activeShifts[r]&&!s.careers.residents[r].shift)&&s.world.places.vlad===s.world.places.alina;
}
/** Only mutually available game time counts. No calendar/offline catch-up, no penalty for refusal. */
export function advanceBond(s:GameState,before:GameState,minutes:number,online:readonly CharacterId[]){
 if(!bothFree(before,online))return;
 const b=mutable(s),delta:Partial<BondValues>={};
 if(b.day!==s.clock.day){b.day=s.clock.day;b.earned=zero();}
 for(const k of BOND_AXES){
  const accumulated=b.neglect[k]+minutes;
  const loss=Math.floor(accumulated/960);
  b.neglect[k]=accumulated%960;
  const actual=Math.min(b.values[k],loss);
  if(actual){b.values[k]-=actual;delta[k]=-actual;}
 }
 record(s,b,'Давно не уделяли времени друг другу',delta);
 // Very gentle ongoing mood effect, only while both are available.
 if(bondScore(b)<40)for(const r of ['vlad','alina'] as const)s.characters[r].mood=Math.max(0,s.characters[r].mood-minutes/600);
}
export const bondNeedsAttention=(s:GameState)=>BOND_AXES.some(k=>bondFor(s).values[k]<65);
