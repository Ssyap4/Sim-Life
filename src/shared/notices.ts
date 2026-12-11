import type {CloseContactId} from './closeContacts125';
export type ContactNoticeLink={id:CloseContactId;channel:'sms'|'call'|'visit';storyId?:string};
export type NoticeKind='info'|'success'|'warning'|'urgent';
export type NoticeTarget='finance'|'health'|'pets'|'needs'|'events'|'holidays'|'delivery'|'autonomy'|'messages'|'contacts'|'workSms'|'workMail'|'skills'|'education'|'career'|'map';
export type NoticeInput={message:string;title?:string;kind?:NoticeKind;target?:NoticeTarget;contact?:ContactNoticeLink;key?:string;important?:boolean};
export type Notice=Required<Pick<NoticeInput,'message'|'title'|'kind'|'key'>>&{id:number;time:number;target?:NoticeTarget;contact?:ContactNoticeLink;important?:boolean};
const priority=(n:Notice)=>n.kind==='urgent'?4:n.kind==='warning'?3:n.important?2:n.kind==='success'?1:0;
export const noticeDuration=(n:Notice)=>Math.max(n.kind==='urgent'?12000:n.kind==='warning'?8500:n.important?8500:5500,Math.min(16000,n.message.length*52));
export function classifyNotice(message:string):Pick<Notice,'title'|'kind'|'target'>{
 if(/плохо себя чувствует|недомогание|заболел|критическ/i.test(message))return {title:'Требуется внимание',kind:'urgent',target:/Верделл|Симба/.test(message)?'pets':'health'};
 if(/долг|задолженность|не хватило|не оплачен|отключ[её]н/i.test(message))return {title:'Семейный бюджет',kind:'warning',target:'finance'};
 if(/🎉 Сегодня:/.test(message))return {title:'Праздник',kind:'success',target:'holidays'};
 if(/Телефон → События/.test(message))return {title:'Новое семейное событие',kind:'success',target:'events'};
 if(/испортилась|испортились|просрочен/i.test(message))return {title:'Запасы еды',kind:'warning'};
 if(/желание исполнено|награда|повышение|выздоровел/i.test(message))return {title:'Достижение',kind:'success'};
 return {title:'Событие',kind:'info'};
}
export class NoticeQueue{
 private serial=0;
 private recent=new Map<string,number>();
 readonly history:Notice[]=[];
 readonly pending:Notice[]=[];
 unread=0;
 add(input:NoticeInput,now:number):Notice|undefined{
  const message=input.message.trim();if(!message)return;
  const key=input.key??message;
  const last=this.recent.get(key);if(last!==undefined&&now-last<4000)return;
  for(const [k,t] of this.recent)if(now-t>=4000)this.recent.delete(k);
  this.recent.set(key,now);
  const preset=classifyNotice(message);
  const item:Notice={...preset,...input,message,key,id:++this.serial,time:now};
  this.history.unshift(item);if(this.history.length>80){let i=this.history.length-1;while(i>=0&&(this.history[i].important||this.history[i].kind==='urgent'||this.history[i].kind==='warning'))i--;this.history.splice(i>=0?i:this.history.length-1,1);}
  this.unread=Math.min(80,this.unread+1);
  this.requeue(item);
  return item;
 }
 requeue(item:Notice){this.pending.push(item);this.pending.sort((a,b)=>priority(b)-priority(a)||a.id-b.id);if(this.pending.length>80)this.pending.pop();}
 // A resolved condition is no longer a live warning; preserve its history.
 resolve(key:string){for(let i=this.pending.length-1;i>=0;i--)if(this.pending[i].key===key)this.pending.splice(i,1);this.recent.delete(key);}
 take(){return this.pending.shift();}
 outranks(a:Notice,b:Notice){return priority(a)>priority(b);}
 read(){this.unread=0;}
 clear(){this.pending.length=0;this.history.length=0;this.recent.clear();this.unread=0;}
}
