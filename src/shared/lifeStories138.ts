import type {CharacterId} from './protocol';
import type {CloseContactId} from './closeContacts125';

// Stage 138: authored, finite conversations with autonomous progression.
// Existing 125/135 mailbox choices are intentionally unchanged.
export type StoryChoice = {label:string;reply:string;next:string|null;delay:number};
export type StoryNode = {text:string;timeout:number;defaultChoice:number;choices:readonly StoryChoice[]};
export type LifeStory = {id:string;contact:CloseContactId;first:string;nodes:Readonly<Record<string,StoryNode>>};
export type StoryTurn = {node:string;at:number;choice:number;actor:'player'|'npc'};
export type LifeStoryRun = {id:string;owner:CharacterId;story:string;startedAt:number;node:string|null;readyAt:number;history:StoryTurn[]};
const time=(n:number)=>Number.isSafeInteger(n)&&n>=0;
const owns=(o:object,k:string)=>Object.hasOwn(o,k);

export function validStoryDefinition(story:LifeStory):boolean {
 if(!owns(story.nodes,story.first))return false;
 const seen=new Set<string>(), active=new Set<string>();
 const visit=(key:string):boolean=>{
  if(active.has(key))return false;
  if(seen.has(key))return true;
  if(!owns(story.nodes,key))return false;
  const n=story.nodes[key];
  if(!n.text.trim()||!time(n.timeout)||n.timeout===0||n.choices.length<5||n.choices.length>6||
    !Number.isInteger(n.defaultChoice)||n.defaultChoice<0||n.defaultChoice>=n.choices.length||
    new Set(n.choices.map(c=>c.label)).size!==n.choices.length)return false;
  active.add(key);
  for(const c of n.choices){
   if(!c.label.trim()||!c.reply.trim()||!time(c.delay)||c.next===null&&c.delay!==0||
      c.next!==null&&!visit(c.next))return false;
  }
  active.delete(key);seen.add(key);return true;
 };
 return visit(story.first)&&seen.size===Object.keys(story.nodes).length;
}
export function startLifeStory(story:LifeStory,owner:CharacterId,id:string,at:number):LifeStoryRun {
 if(!validStoryDefinition(story)||!time(at)||!id.trim())throw new Error('Invalid story start');
 return {id,owner,story:story.id,startedAt:at,node:story.first,readyAt:at,history:[]};
}
function transition(run:LifeStoryRun,story:LifeStory,choice:number,actor:StoryTurn['actor'],at:number):LifeStoryRun {
 const node=run.node!;
 const c=story.nodes[node].choices[choice];
 return {...run,node:c.next,readyAt:at+c.delay,history:[...run.history,{node,choice,actor,at}]};
}
export function advanceLifeStory(run:LifeStoryRun,story:LifeStory,at:number):LifeStoryRun {
 if(run.story!==story.id||!time(at))return run;
 let next=run;
 for(let i=0;next.node!==null&&i<Object.keys(story.nodes).length;i++){
  const n=story.nodes[next.node],due=next.readyAt+n.timeout;
  if(at<due)break;
  next=transition(next,story,n.defaultChoice,'npc',due);
 }
 return next;
}
export function chooseLifeStory(run:LifeStoryRun,story:LifeStory,role:CharacterId,expectedNode:string,choice:number,at:number):LifeStoryRun|undefined {
 if(run.owner!==role||run.story!==story.id||!time(at))return;
 const current=advanceLifeStory(run,story,at);
 if(current.node!==expectedNode||at<current.readyAt||current.node===null)return;
 const n=story.nodes[current.node];
 if(!Number.isInteger(choice)||choice<0||choice>=n.choices.length)return;
 return transition(current,story,choice,'player',at);
}
// Replaying the authoritative path catches forged node/timestamps, invalid choices,
// wrong default choices, duplicated turns, and malformed restored runs.
export function validLifeStoryRun(value:unknown,story:LifeStory):value is LifeStoryRun {
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const r=value as LifeStoryRun;
 if(!validStoryDefinition(story)||r.story!==story.id||typeof r.id!=='string'||!r.id.trim()||
   !['vlad','alina'].includes(r.owner)||!time(r.startedAt)||!time(r.readyAt)||
   !Array.isArray(r.history)||r.history.length>Object.keys(story.nodes).length)return false;
 let current=startLifeStory(story,r.owner,r.id,r.startedAt);
 for(const t of r.history){
  if(!t||current.node===null||t.node!==current.node||!time(t.at)||!Number.isInteger(t.choice))return false;
  const n=story.nodes[current.node],due=current.readyAt+n.timeout;
  if(t.choice<0||t.choice>=n.choices.length||
    (t.actor==='npc'?(t.at!==due||t.choice!==n.defaultChoice):
     t.actor!=='player'||t.at<current.readyAt||t.at>=due))return false;
  current=transition(current,story,t.choice,t.actor,t.at);
 }
 return current.node===r.node&&current.readyAt===r.readyAt;
}
