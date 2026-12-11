import type {CharacterId,GameState} from './protocol';
import type {NoticeInput} from './notices';
import {gameMinutes} from './life';
import {planPlace,SOCIAL_PLAN_NAMES} from './socialPlans130';
import {contactProfile,type CloseContactId} from './closeContacts125';
import {guestOutings} from './guestOutings125';

export const SOCIAL_REMINDER=15;
export type MeetingGuestStatus={contact:CloseContactId;place:keyof typeof SOCIAL_PLAN_NAMES;host:CharacterId;startAt:number;arriveAt:number;endAt:number;status:'expected'|'walking'|'present'|'leaving'};
export function meetingGuests(s:GameState,role:CharacterId):MeetingGuestStatus[]{
 const at=gameMinutes(s.clock);
 return [
 ...(s.coffeehouse?.guests??[]).filter(g=>g.host===role).map(g=>({contact:g.contact,place:'coffeehouse' as const,host:g.host,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt,status:g.leaving?'leaving' as const:at>=g.arriveAt?'present' as const:at>=g.startAt?'walking' as const:'expected' as const})),
 ...(s.pub?.guests??[]).filter(g=>g.host===role).map(g=>({contact:g.contact,place:'pub' as const,host:g.host,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt,status:g.leaving?'leaving' as const:at>=g.arriveAt?'present' as const:at>=g.startAt?'walking' as const:'expected' as const})),
 ...guestOutings(s).filter(g=>g.role===role).map(g=>({contact:g.contact,place:g.place,host:g.role,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt,status:g.phase==='meeting'?'present' as const:g.phase})),
 ];
}
export const MEETING_STATUS_LABELS={expected:'Собирается',walking:'В пути',present:'На месте',leaving:'Уходит'} as const;
export function socialNotices(before:GameState,after:GameState,role:CharacterId):NoticeInput[]{
 const at=gameMinutes(after.clock),prev=gameMinutes(before.clock),p=before.pubPlan,n=after.pubPlan,notices:NoticeInput[]=[];
 if(at<prev)return notices;
 const add=(message:string,key:string,kind:NoticeInput['kind']='info')=>notices.push({title:'Встречи с друзьями',message,key:'meeting:'+key,kind,target:'contacts'});
 if(n&&n.host===role&&at<n.expiresAt){
  const name=SOCIAL_PLAN_NAMES[planPlace(n)],key=role+':'+n.startAt,same=p?.startAt===n.startAt&&p.host===role;
  if(!same)add('Встреча запланирована · '+name,key+':planned','success');
  else if(prev<n.startAt&&at>=n.startAt)add('Пора встречаться · '+name,key+':due');
  else if(prev<n.startAt-SOCIAL_REMINDER&&at>=n.startAt-SOCIAL_REMINDER&&at<n.startAt)add('До встречи осталось '+Math.ceil(n.startAt-at)+' мин · '+name,key+':reminder');
 }
 const old=meetingGuests(before,role),guests=meetingGuests(after,role);
 if(p?.host===role&&(!n||n.startAt!==p.startAt)){
  const began=p.contacts.every(id=>guests.some(g=>g.contact===id&&g.place===planPlace(p)));
  const key=role+':'+p.startAt;
  if(began)add('Компания собирается · '+SOCIAL_PLAN_NAMES[planPlace(p)],key+':started','success');
  else if(at>=p.expiresAt)add('Время встречи прошло · '+SOCIAL_PLAN_NAMES[planPlace(p)],key+':expired','warning');
  else add('Встреча отменена · '+SOCIAL_PLAN_NAMES[planPlace(p)],key+':cancelled');
 }
 for(const g of guests){const b=old.find(x=>x.contact===g.contact&&x.place===g.place),name=contactProfile(g.contact).name,key=role+':'+g.place+':'+g.contact+':'+g.arriveAt;
  if(g.status==='present'&&b?.status!=='present'&&(!b||b.status==='expected'||b.status==='walking'&&b.startAt===g.startAt))add(name+' — на месте',key+':arrived','success');
  else if(g.status==='leaving'&&b?.status!=='leaving')add(name+' — уходит домой',key+':leaving');
 }
 return notices;
}
