import {OCCASIONS,PERSONAL_OCCASIONS,HOBBIES,HOBBY_LEVELS,HOBBY_RESULTS,LIFE_EVENTS,occasionsAhead,familyLife,currentLifeEvent,isGoalEvent,eventStatus,type FamilyLifeCommand,type Hobby} from './shared/familyLife';
import type {GameState,CharacterId} from './shared/protocol';
import {displayDate} from './shared/life';
import {DECOR_IDS,HOLIDAY_GOODS,holidayDecor,holidayOwned,installedTree,isTree,decorDenial,holidayActionId} from './shared/holidayDecor124';
import {HOLIDAY_PLANS} from './shared/holidayPlans124';
import {holidayProgressFor} from './shared/familyLife';
import {isGift,giftCount,FAMILY_GIFTS} from './shared/gifts';
import {FAMILY_EVENT_ACTIONS,isFamilyEvent124} from './shared/familyEvents124';
import {SOCIAL_BY_ID,socialRestriction,activityItems,needsItem} from './shared/socialLife';
const make=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const el=document.createElement(tag);el.textContent=text;return el;};
export function createFamilyLifeUI(info:HTMLElement,send:(c:FamilyLifeCommand)=>boolean,suggest?:(action:string,item?:string)=>void){
 let key='';
 function card(title:string,description:string){const a=make('article');a.append(make('strong',title),make('p',description));return a;}
 function button(label:string,action:()=>void){const b=make('button',label);b.type='button';b.onclick=action;return b;}
 function render(s:GameState,role:CharacterId,view:'holidays'|'hobbies'|'events'){
  const f=familyLife(s),e=currentLifeEvent(s),signature=JSON.stringify([view,role,s.clock.day,view==='holidays'?[f.dates,f.celebrated,f.holidayProgress,f.decor,s.world.places,s.activeShifts,s.characters.vlad.pose,s.characters.alina.pose,s.pantry,s.readyFood,s.gifts]:view==='hobbies'?f.hobbies[role]:[e,s.money,f.eventHistory,f.event,s.world.places,s.activeShifts,s.characters.vlad.pose,s.characters.alina.pose,s.relationship.bond?.values,s.pantry,s.readyFood,s.dirtyDishes]]);
  if(signature===key)return;key=signature;
  const scroll=info.scrollTop,nodes:HTMLElement[]=[];
  if(view==='holidays'){
   nodes.push(card('🎉 Семейные праздники','Праздники по семейному календарю. Отметьте их совместным занятием: праздничные возможности доступны все игровые сутки, в которые попадает дата.'));
   const decor=card('🎄 Украшения дома','Купите товары в отделе «Подарки и праздники» или через доставку. Установка в готовые места, хранение бесплатно. С наступлением весны ёлка, игрушки и зимние гирлянды автоматически убираются; обычные праздничные украшения можно оставить.');
   decor.classList.add('holiday-decor-card');
   for(const id of DECOR_IDS){
    const row=make('div');row.className='holiday-step';row.dataset.decorId=id;const installed=!!holidayDecor(s).installed[id],owned=holidayOwned(s,id);
    row.append(make('strong',HOLIDAY_GOODS[id].emoji+' '+HOLIDAY_GOODS[id].name));
    row.append(make('small',installed?'Установлено':owned?'В запасе':'Не куплено · '+HOLIDAY_GOODS[id].price+' ₽'));
    if(owned){
      const b=button(installed?'Убрать на хранение':isTree(id)&&installedTree(s)?'Заменить ёлку':'Установить',()=>send({type:'holiday_decor',id,install:!installed}));
            const why=decorDenial(s,role,id,!installed);b.disabled=!!why;row.append(b);if(why)row.append(make('small',why));
      const action=holidayActionId(id,!installed),activity=SOCIAL_BY_ID.get(action);
      if(suggest&&activity){const together=button(installed?'Убрать вдвоём':'Украсить вдвоём',()=>suggest(action));together.disabled=!!socialRestriction(activity,s,role);row.append(together);}
    }
    decor.append(row);
   }
   for(const id of ['poppers','sparklers'] as const){
    const row=make('div');row.className='holiday-step';row.dataset.decorId=id;row.append(make('strong',HOLIDAY_GOODS[id].emoji+' '+HOLIDAY_GOODS[id].name),make('small','В запасе: '+holidayOwned(s,id)+' · расход 2 шт. за совместный запуск'));
    const action='holiday:'+id,a=SOCIAL_BY_ID.get(action)!;
    if(suggest){const b=button(a.title,()=>suggest(action)),why=socialRestriction(a,s,role);b.disabled=!!why;row.append(b);if(why)row.append(make('small',why));}
    decor.append(row);
   }
   const fold=make('details');fold.className='holiday-decor-fold';fold.append(make('summary','🎄 Украшения дома и праздничный инвентарь'),decor);fold.open=info.querySelector<HTMLDetailsElement>('.holiday-decor-fold')?.open??false;nodes.push(fold);
   for(const o of occasionsAhead(s)){
    const c=card(OCCASIONS[o.id].title,o.date+'.'+String(o.month).padStart(2,'0')+' · '+(o.inDays===0?o.celebrated?'Уже отметили':'Можно праздновать!':'Через '+o.inDays+' игр. дн.'));
    if(o.id==='easter')c.append(make('small','В этот день на кухне: блинчики с ягодами и сливками, с мёдом и яблоками.'));
    if(o.id==='vladBirthday'||o.id==='alinaBirthday')c.append(make('small','На кухне: именинный торт. Подарки можно заказать в доставке и вручить дома.'));
    if(o.inDays===0){
     const steps=HOLIDAY_PLANS[o.id],p=holidayProgressFor(s,o.id),count=steps.filter(step=>p.done[step.id]!==undefined).length;
     c.classList.add('holiday-plan-card');
     c.append(make('strong','Праздничный план · '+count+'/'+steps.length));
     const bar=make('progress');bar.max=steps.length;bar.value=count;bar.setAttribute('aria-label','Праздничный план');c.append(bar);
     const birthday=o.id==='vladBirthday'?'vlad':o.id==='alinaBirthday'?'alina':undefined;
     for(const step of steps){
      const row=make('div');row.className='holiday-step';const done=p.done[step.id]!==undefined;row.dataset.done=String(done);
      row.append(make('strong',(done?'✓ ':'○ ')+step.title),make('small',step.description));
      if(!done&&suggest){
       const ownBirthday=birthday===role;
       const ids=step.id==='gift'?Object.keys(FAMILY_GIFTS).filter(id=>isGift(id)&&giftCount(s,id)>0):step.actions;
       const actions=ids.map(id=>SOCIAL_BY_ID.get(id)).filter(a=>a&&(!ownBirthday||!['gift','greeting'].includes(step.id))&&!socialRestriction(a,s,role)&&(!needsItem(a)||activityItems(a,s,role).some(i=>!step.recipes||step.recipes.some(r=>r===i.id))));
       if(ownBirthday&&['gift','greeting'].includes(step.id))row.append(make('small','Этот шаг может выполнить партнёр.'));
       else if(step.id==='gift'&&actions.length)row.append(button('Выбрать купленный подарок',()=>suggest('gift-picker')));
              else for(const a of actions.slice(0,2))if(a){
        if(step.recipes){for(const item of activityItems(a,s,role).filter(i=>step.recipes!.some(r=>r===i.id)))row.append(button(a.title+' · '+item.label,()=>suggest(a.id,item.id)));}
        else row.append(button(a.title,()=>suggest(a.id)));
       }
       if(!actions.length&&!ownBirthday)row.append(make('small',step.id==='gift'?'Пока нет доступного подарка. Можно приобрести его в магазине или доставке.':'Подготовьте продукты или освободитесь от дел. Можно выполнить позже.'));
      }
      c.append(row);
     }
     c.append(make('small',p.finishedAt!==undefined?'Праздничный план завершён! Воспоминание сохранено.':'Все шаги добровольные. Незавершённый план не штрафуется.'));
    }
    if(o.id==='christmas')c.append(make('small','В этот день на кухне: рождественские яблоки с мёдом и ягодами.'));
    nodes.push(c);
   }
   for(const id of PERSONAL_OCCASIONS){
    const c=card(OCCASIONS[id].title,'Дата праздника (день и месяц).');
    const row=make('div');row.className='family-date-row';
    const day=make('input'),month=make('select');day.type='number';day.min='1';day.max='31';day.value=String(f.dates[id]?.day??1);day.setAttribute('aria-label','День · '+OCCASIONS[id].title);
    for(let i=1;i<=12;i++){const o=make('option',String(i).padStart(2,'0'));o.value=String(i);month.append(o);}month.value=String(f.dates[id]?.month??1);month.setAttribute('aria-label','Месяц · '+OCCASIONS[id].title);
    row.append(day,month,button('Сохранить',()=>send({type:'family_date',id,day:Number(day.value),month:Number(month.value)})));c.append(row);nodes.push(c);
   }
  }else if(view==='hobbies'){
   nodes.push(card('Мои увлечения','Занимайтесь любимыми делами. Один зачёт за каждое хобби в игровые сутки; новые завершённые работы пополняют коллекцию.'));
   for(const id of Object.keys(HOBBIES) as Hobby[]){
    const h=HOBBIES[id],p=f.hobbies[role][id],n=p?.sessions??0,level=HOBBY_LEVELS.filter(x=>n>=x).length;
    const c=card(h.icon+' '+h.name,h.hint);c.append(make('small',(level?h.milestones[level-1]:'Начало пути')+' · Занятий: '+n+' · Разновидностей: '+(p?.unique.length??0)));
    if(id==='modeling'){
      const collection=make('div');collection.className='hobby-collection';
      for(const [key,work] of Object.entries(HOBBY_RESULTS)){
        const done=p?.unique.includes(key)??false;const tile=make('div');tile.className='hobby-work';tile.dataset.done=String(done);tile.append(make('strong',done?work.icon:'🔒'),make('span',work.title),make('small',done?'В коллекции':'Не завершено'));collection.append(tile);
      }c.append(collection);
    }
    const track=make('progress');track.max=HOBBY_LEVELS[level]??15;track.value=Math.min(n,track.max);track.setAttribute('aria-label','Прогресс '+h.name);c.append(track,make('p',p?.lastDay===s.clock.day?'Сегодня зачтено':level===3?'Все основные этапы пройдены':'Следующий этап: '+track.max+' занятий'));nodes.push(c);
   }
  }else{
   nodes.push(card('✨ Жизненные события','Небольшие общие возможности появляются время от времени. Решение одного игрока действует для всей семьи; пропуск не штрафуется.'));
   if(!e)nodes.push(card('Пока спокойно','Новых событий сегодня нет.'));
   else{
    const v=LIFE_EVENTS[e.id],c=card(v.title,v.description);
    if(e.status==='open')c.append(button(v.accept,()=>send({type:'family_event',day:e.day,id:e.id,accept:true})),button(v.decline,()=>send({type:'family_event',day:e.day,id:e.id,accept:false})));
    else {const status=make('small',eventStatus(e,s.clock.day));status.className='family-event-status';status.dataset.status=e.status;c.append(status);}
        if(e.status==='accepted'&&isGoalEvent(e.id)){
     c.append(make('p','Выполните занятие до конца игровых суток. За завершение: +8 настроения.'));
     if(isFamilyEvent124(e.id)){
      const permitted=e.id==='supportVlad'?role==='alina':e.id==='supportAlina'?role==='vlad':true;
      const available=FAMILY_EVENT_ACTIONS[e.id].map(id=>SOCIAL_BY_ID.get(id)).filter(a=>a&&!a.id.startsWith('nearTalk:')&&permitted&&!socialRestriction(a,s,role)&&(!needsItem(a)||activityItems(a,s,role).length>0));
      if(!permitted)c.append(make('small','Предложить поддержку должен второй игрок.'));
      else if(!available.length)c.append(make('small','Сначала освободитесь от дел или подготовьте нужные предметы.'));
      else if(suggest)for(const a of available)if(a)c.append(button(a.title,()=>suggest(a.id)));
      c.append(make('small','Приглашение требует согласия партнёра. Покупки не совершаются автоматически.'));
     }
    }
    nodes.push(c);
   }
   const past=[...(f.eventHistory??[]),...(f.event&&f.event.day<s.clock.day?[f.event]:[])].slice(-6).reverse();
   if(past.length){nodes.push(card('Недавние события','История последних событий семьи.'));for(const old of past)nodes.push(card(LIFE_EVENTS[old.id].title,eventStatus(old,s.clock.day)+' · '+displayDate({day:old.day,minute:600}).day+'.'+String(displayDate({day:old.day,minute:600}).month).padStart(2,'0')));}
  }
  info.replaceChildren(...nodes);info.scrollTop=scroll;
 }
 return {render,reset:()=>{key='';}};
}
