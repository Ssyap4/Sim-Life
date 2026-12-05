import type {CharacterId,GameState} from './shared/protocol';
import {workMailbox,unreadWorkMessages,workContent,workMessageClosed,workRelatedOffers,type WorkChannel,type WorkMessageCommand} from './shared/workMessages';
import {clockAt,clockLabel} from './shared/life';
import {contractById} from './shared/flagship';
import {formatRub} from './shared/economy';

export function createWorkMessageUI(root:HTMLElement,send:(c:WorkMessageCommand)=>boolean,navigate:(channel:WorkChannel)=>void,openCareer:(section?:'products'|'salon'|'studio')=>void){
 let selected:number|undefined,key='',pending:number|undefined,readPending:number|undefined,channel:WorkChannel='sms',role:CharacterId='vlad',state:GameState|undefined;
 let filter:'all'|'open'='all';
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;x.className=cls;return x;};
 const button=(text:string,action:()=>void,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=action;return b;};
 const draw=()=>{
  if(!state)return;const s=state,items=workMailbox(s,role).items.filter(m=>m.channel===channel);
  const current=items.find(m=>m.id===selected),offers=current?workRelatedOffers(s,role,current):[],next=JSON.stringify([role,channel,selected,filter,unreadWorkMessages(s,role,'sms').length,unreadWorkMessages(s,role,'mail').length,items,items.map(m=>workMessageClosed(s,role,m)),offers.map(c=>c.id),pending]);
  if(next===key&&root.querySelector('.work-mailbox'))return;
  key=next;const oldScroll=root.scrollTop,panel=el('section','','work-mailbox');
  const tabs=el('div','','work-mail-tabs');
  for(const id of ['sms','mail'] as const){const count=unreadWorkMessages(s,role,id).length;const tab=button((id==='sms'?'СМС':'Почта')+(count?' · '+count:''),()=>navigate(id));tab.setAttribute('aria-pressed',String(channel===id));tabs.append(tab);}panel.append(tabs);
  if(current){
   const spec=workContent(current),closed=workMessageClosed(s,role,current);
   panel.append(button('← Входящие',()=>{selected=undefined;pending=undefined;key='';draw();root.scrollTop=0;},'work-mail-back'));
   const card=el('article','','work-mail-detail');
   card.append(el('strong',current.name),el('small',current.topic+' · '+clockLabel(clockAt(current.at))));
   if(current.parent!==undefined){
    const previous=items.find(m=>m.id===current.parent);
    if(previous&&previous.reply!==undefined){
     const history=el('details','','work-thread-history');
     const prev=workContent(previous);
     history.append(el('summary','Предыдущий разговор'),el('p',prev[1],'work-incoming'),el('p',prev[2][previous.reply],'work-outgoing'),el('p',prev[3][previous.reply],'work-incoming'));
     card.append(history);
    }
   }
   card.append(el('h3',spec[0]));
   if(current.detail)card.append(el('div',current.detail,'work-message-context'));
   card.append(el('p',spec[1],'work-incoming'));
   if(current.offer){
    const contract=contractById(current.offer);
    if(contract){const offer=el('div','','work-offer-card');offer.append(el('strong',contract.title),el('small',contract.client+' · '+contract.brief),el('small','Базовая оплата '+formatRub(contract.pay)+' · срок '+contract.days+' игр. дн.'));card.append(offer);}
   }
   if(current.reply!==undefined){
    card.append(el('small','Ваш ответ'),el('p',spec[2][current.reply],'work-outgoing'),el('small',current.source==='staff'?'Ответ сотрудника':current.source==='review'?'Ответ покупателя':'Ответ клиента'),el('p',spec[3][current.reply],'work-incoming'));
    const signed=(n:number)=>n>0?'+'+n:String(n);
    const message=current.source==='inquiry'?['Контакт сохранён · запись не создана','Обращение оставлено в заявках','Обращение отклонено'][current.reply]:current.source==='review'?'Репутация '+signed(current.reputationDelta??0)+' · оценка отзыва не изменена':current.source==='staff'?'Ответ передан · оплата и задания не изменены':'Доверие '+signed(current.trustDelta??0)+' · Репутация '+signed(current.reputationDelta??0);
    const delta=el('div',message,'work-mail-effect');
    delta.dataset.effect=current.source==='inquiry'&&current.reply===0||(current.trustDelta??0)>0||(current.reputationDelta??0)>0?'positive':(current.trustDelta??0)<0||(current.reputationDelta??0)<0?'negative':'neutral';card.append(delta);
   }else if(closed){card.append(el('small','Переписка завершена. Отвечать необязательно — штрафа за пропуск нет.'));}
   else{
    card.append(el('small',current.source==='inquiry'?'Можно сохранить контакт, отложить или отклонить обращение. Время визита и оплата согласуются отдельно.':current.source==='review'?'Ответ влияет только на профессиональную репутацию. Оценка покупателя и состояние продукта не меняются.':current.source==='staff'?'Рабочее обсуждение. Ответ не оплачивает смену и не меняет назначенные задания.':current.parent===undefined?'Выбери ответ. От него зависят доверие и репутация. Можно пропустить.':'Продолжение разговора · влияет только на доверие. Можно пропустить.'));
    // Rotate display order without changing stable server-side choice IDs.
    const order=[0,1,2].map(i=>(i+current.id)%3);
    for(const choice of order){const b=button(spec[2][choice],()=>{if(pending!==undefined)return;if(send({type:'work_message_reply',id:current.id,choice})){pending=current.id;key='';draw();}},'work-reply');b.dataset.workReply=String(choice);b.disabled=pending!==undefined;card.append(b);}
   }
   if(offers.length){
    const offer=el('div','','work-offer-card');offer.append(el('strong','Доступные предложения'));
    for(const c of offers)offer.append(el('small',c.title+' · '+formatRub(c.pay)));
    offer.append(button('К заказам',()=>openCareer()),el('small','Ответ на сообщение не принимает заказ автоматически.'));card.append(offer);
   }
   if(current.source==='inquiry'||current.source==='staff'&&role==='alina')card.append(button('Мой салон',()=>openCareer('salon')));
   if(current.source==='review')card.append(button('Мои продукты',()=>openCareer('products')));
   if(current.source==='staff'&&role==='vlad')card.append(button('Моя студия',()=>openCareer('studio')));
   const child=items.find(m=>m.parent===current.id);
   if(child)card.append(button('Продолжение разговора →',()=>{selected=child.id;key='';draw();root.scrollTop=0;}));
   panel.append(card);
   if(!current.read&&readPending!==current.id&&send({type:'work_message_read',id:current.id}))readPending=current.id;
  }else{
   const open=items.filter(m=>m.reply===undefined&&!workMessageClosed(s,role,m));
   const summary=el('small','Новых: '+unreadWorkMessages(s,role,channel).length+' · Ждут ответа: '+open.length);
   panel.append(el('h3',channel==='sms'?'Рабочие СМС':'Рабочая почта'),summary);
   const filters=el('div','','work-mail-tabs');
   for(const f of ['all','open'] as const){const b=button(f==='all'?'Все':'Ждут ответа',()=>{filter=f;key='';draw();});b.setAttribute('aria-pressed',String(filter===f));filters.append(b);}panel.append(filters);
   const rows=(filter==='open'?open:items).slice().reverse();
   if(!rows.length)panel.append(el('p',filter==='open'?'Нет сообщений, ожидающих ответа.':'Здесь появятся сообщения от заказчиков и клиенток после начала или завершения работы.','work-mail-empty'));
   for(const m of rows){
    const spec=workContent(m),b=button('',()=>{selected=m.id;key='';draw();root.scrollTop=0;},'work-mail-row');b.dataset.workMessage=String(m.id);b.dataset.unread=String(!m.read);
    const heading=el('strong',m.name),meta=el('small',clockLabel(clockAt(m.at))+' · '+(m.reply!==undefined?'Ответ отправлен':workMessageClosed(s,role,m)?'Завершено':!m.read?'Новое':'Ждёт ответа'));
    b.append(heading,meta,el('span',(m.parent!==undefined?'↳ ':m.offer?'✉ ':m.source==='inquiry'?'Заявка · ':m.source==='review'?'Отзыв · ':m.source==='staff'?'Команда · ':'')+spec[0]),el('small',spec[1].slice(0,85)+(spec[1].length>85?'…':'')));panel.append(b);
   }
  }
  root.replaceChildren(panel);root.scrollTop=oldScroll;
 };
 return {
  reset(){selected=undefined;pending=undefined;readPending=undefined;filter='all';key='';},
  render(s:GameState,r:CharacterId,c:WorkChannel){if(role!==r||channel!==c){selected=undefined;pending=undefined;readPending=undefined;filter='all';key='';}state=s;role=r;channel=c;
   if(pending!==undefined&&workMailbox(s,r).items.some(m=>m.id===pending&&m.reply!==undefined))pending=undefined;
   if(readPending!==undefined&&workMailbox(s,r).items.some(m=>m.id===readPending&&m.read))readPending=undefined;
   draw();
  },
  reject(){pending=undefined;key='';if(root.querySelector('.work-mailbox'))draw();},
 };
}
