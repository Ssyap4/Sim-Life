import {contactProfile,initialCloseContacts,type CloseContactId} from './shared/closeContacts125';
import {CONTACT_TOPICS,contactHistory,orderedContacts,type ContactCommand,type ContactChannel} from './shared/contactPhone125';
import type {CharacterId,GameState} from './shared/protocol';
import {clockAt,clockLabel} from './shared/life';

export function createContactPhone(root:HTMLElement,send:(c:ContactCommand)=>boolean){
 let selected:CloseContactId|undefined,channel:ContactChannel='sms',state:GameState|undefined,role:CharacterId='vlad',key='';
 const panel=document.createElement('section');panel.className='close-contact-phone';
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
 const button=(text:string,fn:()=>void,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
 const draw=()=>{
  if(!state)return;
  const s=state,bonds=(s.closeContacts??initialCloseContacts()).bonds;
  panel.replaceChildren();
  if(!selected){
   panel.append(el('h3','Контакты'),el('p','Близкие люди · личные сообщения и звонки','contact-subtitle'));
   for(const id of orderedContacts(role)){
    const p=contactProfile(id),b=button('',()=>{selected=id;channel='sms';key='';draw();},'contact-list-item');
    b.dataset.contactId=id;
    b.append(el('span',p.name[0],'contact-avatar'),el('strong',p.name),el('small',(p.kind==='family'?(role==='alina'?'Мама':'Тёща'):p.circle===role?'Близкий друг':'Друг семьи')+' · '+bonds[id][role].closeness+'%'));
    panel.append(b);
   }
  }else{
   const id=selected,p=contactProfile(id),header=el('div','','contact-header');
   header.append(button('‹ Контакты',()=>{selected=undefined;key='';draw();}),el('strong',p.name),el('small','Близость '+bonds[id][role].closeness+'%'));
   const tabs=el('div','','contact-tabs');
   for(const [mode,label] of [['sms','СМС'],['call','Звонок']] as const){const b=button(label,()=>{channel=mode;key='';draw();});b.dataset.contactChannel=mode;b.setAttribute('aria-pressed',String(channel===mode));tabs.append(b);}
   panel.append(header,tabs);
   if(channel==='call')panel.append(el('small','Звонок · текстовый разговор','contact-subtitle'));
   const history=el('div','','contact-history');
   history.setAttribute('role','log');
   const entries=contactHistory(s,role,id).filter(e=>e.channel===channel).slice(-20);
   if(!entries.length)history.append(el('p',channel==='sms'?'Начни переписку с выбранной темы.':'Выбери тему разговора.','contact-subtitle'));
   for(const e of entries){history.append(el('div',e.question,'contact-bubble mine'),el('div',e.reply,'contact-bubble theirs'),el('small',clockLabel(clockAt(e.at)),'contact-time'));}
   panel.append(history,el('h4','О чём поговорим?'));
   const options=el('div','','contact-topics');
   for(const t of CONTACT_TOPICS[id]){const b=button(t.question,()=>send({type:'contact_exchange',contact:id,channel,topic:t.id}));b.dataset.contactTopic=t.id;options.append(b);}
   panel.append(options);history.scrollTop=history.scrollHeight;
  }
  if(panel.parentElement!==root)root.replaceChildren(panel);
 };
 return {reset(){selected=undefined;channel='sms';key='';},back(){if(!selected)return false;selected=undefined;key='';draw();return true;},render(s:GameState,r:CharacterId){if(role!==r){role=r;selected=undefined;channel='sms';key='';}state=s;const next=JSON.stringify([r,s.closeContacts,s.contactMailbox]);if(key!==next||panel.parentElement!==root){key=next;draw();}}};
}
