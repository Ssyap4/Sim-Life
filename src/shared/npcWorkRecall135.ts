import type {GameState,CharacterId} from './protocol';
import type {CloseContactId} from './closeContacts125';
import {npcStory} from './npcWorkStories135';

export type NpcWorkRecall={story:string;eventAt:number;choice:0|1};
export function validNpcWorkRecall(v:unknown,id:CloseContactId,eventAt:number):v is NpcWorkRecall{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const r=v as NpcWorkRecall;
 return !!npcStory(id,r.story)&&Number.isSafeInteger(r.eventAt)&&r.eventAt>=0&&r.eventAt<eventAt&&(r.choice===0||r.choice===1);
}
// Only the addressed player's own answers can be recalled, never the partner's
// private conversation. An acknowledgement is used once per prior event.
export function npcWorkRecall(s:GameState,role:CharacterId,id:CloseContactId,eventAt:number):NpcWorkRecall|undefined{
 const sent=(s.contactMailbox?.items[role]??[]).filter(e=>e.contact===id);
 const received=(s.contactInbox?.items[role]??[]).filter(e=>e.contact===id);
 const candidates:NpcWorkRecall[]=[];
 for(const e of sent)if(e.workEventAt!==undefined&&e.followup&&(e.followup.choice===0||e.followup.choice===1)&&e.at<eventAt)
  candidates.push({story:e.topic,eventAt:e.workEventAt,choice:e.followup.choice});
 for(const e of received)if(e.workStory&&e.workEventAt!==undefined&&e.status==='answered'&&(e.choice===0||e.choice===1)&&e.at<eventAt)
  candidates.push({story:e.workStory,eventAt:e.workEventAt,choice:e.choice});
 const used=new Set([...sent,...received].flatMap(e=>e.workRecall?[e.workRecall.eventAt]:[]));
 return candidates.filter(r=>validNpcWorkRecall(r,id,eventAt)&&eventAt-r.eventAt<=7*1440&&!used.has(r.eventAt)).sort((a,b)=>b.eventAt-a.eventAt)[0];
}
export function npcRecallPrefix(id:CloseContactId,r:NpcWorkRecall|undefined){
 if(!r)return '';
 const words=npcStory(id,r.story)?.branches[r.choice]?.[0];if(!words)return '';
 return 'Кстати, помню твои слова: «'+words+'». Спасибо за тот разговор. ';
}
