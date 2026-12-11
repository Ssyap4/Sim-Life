import type {CharacterId,GameState} from './protocol';
import type {CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {LIFE_STORIES_138} from './lifeStoryContent138';
import {advanceLifeStory,chooseLifeStory,startLifeStory,validLifeStoryRun,type LifeStoryRun} from './lifeStories138';

export type LifeStoryBook={version:1;beganAt:number;runs:LifeStoryRun[]};
export type LifeStoryCommand={type:'contact_story_answer';id:string;node:string;choice:number};
const MINUTE=1440;
const clock=(s:GameState)=>Math.floor(gameMinutes(s.clock));
const defs=LIFE_STORIES_138;
const definition=(id:string)=>defs.find(d=>d.id===id);
const owner=(contact:CloseContactId):CharacterId=>['kuzya','yura','vityok','vanya'].includes(contact)?'vlad':'alina';
const runId=(id:string)=>'story138:'+id;
const time=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function validLifeStoryBook(value:unknown):value is LifeStoryBook{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const b=value as LifeStoryBook;
 if(b.version!==1||!time(b.beganAt)||!Array.isArray(b.runs)||b.runs.length>defs.length)return false;
 const ids=new Set<string>();
 return b.runs.every(r=>{
  if(!r||typeof r.story!=='string')return false;
  const d=definition(r.story);
  if(!d||ids.has(r.id)||r.id!==runId(d.id)||r.owner!==owner(d.contact)||r.startedAt<b.beganAt||!validLifeStoryRun(r,d))return false;
  ids.add(r.id);return true;
 });
}
// Server clock, one canonical run per authored event, never duplicate on reconnect.
export function advanceLifeStoryBook(s:GameState){
 const at=clock(s);if(!time(at))return;
 const mail=s.contactMailbox??={nextId:1,items:{vlad:[],alina:[]}};
 const book=mail.lifeStories??={version:1,beganAt:at,runs:[]};
 if(at<book.beganAt)return;
 book.runs=book.runs.map(r=>{const d=definition(r.story);return d?advanceLifeStory(r,d,at):r;});
 // At most one new event per simulated day even after a long pause/time jump.
 if(book.runs.some(r=>Math.floor(r.startedAt/MINUTE)===Math.floor(at/MINUTE)))return;
 for(const [index,d] of defs.entries()){
  if(at<book.beganAt+index*MINUTE||book.runs.some(r=>r.story===d.id))continue;
  // Do not fabricate a missed story from a calendar jump.
  book.runs.push(startLifeStory(d,owner(d.contact),runId(d.id),at));break;
 }
}
export function applyLifeStoryAnswer(source:GameState,role:CharacterId,c:Record<string,unknown>){
 const fail=(reason:string)=>({ok:false as const,reason});
 if(typeof c.id!=='string'||typeof c.node!=='string'||typeof c.choice!=='number')return fail('Выберите ответ');
 const r=source.contactMailbox?.lifeStories?.runs.find(r=>r.id===c.id&&r.owner===role),d=r&&definition(r.story);
 if(!r||!d||c.type==='contact_story_visit'&&c.contact!==d.contact)return fail('Разговор недоступен');
 const updated=chooseLifeStory(r,d,role,c.node,c.choice,clock(source));
 if(!updated)return fail('Тема изменилась или ответ уже принят');
 const s=structuredClone(source),runs=s.contactMailbox!.lifeStories!.runs;
 runs[runs.findIndex(x=>x.id===r.id)]=updated;
 s.revision++;
 return {ok:true as const,state:s};
}
export function contactLifeStories(s:GameState,role:CharacterId,id:CloseContactId){
 const at=clock(s);
 return (s.contactMailbox?.lifeStories?.runs??[]).flatMap(r=>{
  const d=definition(r.story);
  if(!d||d.contact!==id||r.owner!==role)return [];
  const node=r.node!==null&&at>=r.readyAt&&at<r.readyAt+d.nodes[r.node].timeout?d.nodes[r.node]:undefined;
  const history=r.history.map(t=>({at:t.at,text:d.nodes[t.node].text,answer:t.actor==='player'?d.nodes[t.node].choices[t.choice].label:undefined,reply:d.nodes[t.node].choices[t.choice].reply}));
  return [{id:r.id,nodeId:r.node,node,history,finished:r.node===null,waiting:r.node!==null&&!node}];
 });
}

export function readyLifeStoryNews(s:GameState,role:CharacterId){
 const at=clock(s);
 return (s.contactMailbox?.lifeStories?.runs??[]).flatMap(r=>{
  const d=definition(r.story);
  if(!d||r.owner!==role||r.node===null||at<r.readyAt||at>=r.readyAt+d.nodes[r.node].timeout)return [];
  return [{id:r.id,contact:d.contact,node:r.node,key:'contact-story:'+r.id+':'+r.node,text:d.nodes[r.node].text}];
 });
}
export function newLifeStoryNews(before:GameState|undefined,after:GameState,role:CharacterId){
 const seen=new Set(before?readyLifeStoryNews(before,role).map(n=>n.key):[]);
 return readyLifeStoryNews(after,role).filter(n=>!seen.has(n.key));
}
