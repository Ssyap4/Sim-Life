import {parsePairMeal144,mealLabel144,isPersonalTableCourse144} from './shared/pairMeal144';
import {NEARBY_PAGE_SIZE,nearbyTopicsFor,nearbyRecommendations,nearbyMatches,type NearbyFilter} from './shared/nearbyMenu139';
import {relationshipBondCard} from './relationshipBondUI';
import {JOURNAL_FILTERS,JOURNAL_PAGE_SIZE,journalEntries,journalSummary,familyTraditions,familyHighlights,type JournalFilter} from './shared/familyJournal';
import { familyMoments, type FamilyMomentId } from './shared/familyMoments';
import {
  activityItems, contextAvailable, eveningDishId, eveningDinnerAction, eveningMealName, needsItem, otherPerson, SOCIAL_ACTIVITIES, SOCIAL_BY_ID, SOCIAL_GROUPS, socialRestriction, socialText,
  type SocialActivity, type SocialCommand, type SocialGroup, type SocialOffer,
} from './shared/socialLife';
import {isGrillRecipe,type RecipeId} from './shared/food';
import {isGift,giftCount,FAMILY_GIFTS} from './shared/gifts';
import { clockAt, clockLabel, gameMinutes } from './shared/life';
import { names, type CharacterId, type GameState } from './shared/protocol';

const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',style='')=>{
  const item=document.createElement(tag);
  if(text)item.textContent=text;
  if(style)item.className=style;
  return item;
};
function button(text:string,click:()=>void,disabled=false){
  const control=node('button',text,'social-button');
  control.type='button';control.disabled=disabled;
  control.addEventListener('click',click);
  return control;
}
export type SocialSend=(message:SocialCommand)=>boolean;
/** Two compact selectors rather than a list of every possible pairing. The
 * hidden canonical select still supplies the existing invitation protocol. */
function appendPairMealPicker144(card:HTMLElement,picker:HTMLSelectElement,drink=false){
 const rows=Array.from(picker.options).flatMap(o=>{
  const parsed=parsePairMeal144(o.value,drink);
  return parsed?[{id:o.value,v:o.value.split('|')[0],a:o.value.split('|')[1],vLabel:mealLabel144(parsed.vlad),aLabel:mealLabel144(parsed.alina)}]:[];
 });
 const v=node('select'),a=node('select');v.setAttribute('aria-label',drink?'Напиток Влада':'Блюдо Влада');a.setAttribute('aria-label',drink?'Напиток Алины':'Блюдо Алины');
 v.dataset.pairMealRole='vlad';a.dataset.pairMealRole='alina';
 const options=(select:HTMLSelectElement,list:Map<string,string>,old:string)=>{
  select.replaceChildren();for(const [id,label] of list){const opt=node('option',label);opt.value=id;select.append(opt);}
  if(list.has(old))select.value=old;
 };
 options(v,new Map(rows.map(r=>[r.v,r.vLabel])),picker.value.split('|')[0]);
 const update=()=>{
  options(a,new Map(rows.filter(r=>r.v===v.value).map(r=>[r.a,r.aLabel])),a.value||picker.value.split('|')[1]);
  picker.value=v.value+'|'+a.value;picker.dispatchEvent(new Event('change'));
 };
 v.onchange=update;a.onchange=()=>{picker.value=v.value+'|'+a.value;picker.dispatchEvent(new Event('change'));};
 picker.hidden=true;
 const vl=node('label','Влад'),al=node('label','Алина');vl.append(v);al.append(a);card.append(vl,al,picker);update();
}

const contextOrder=(a:SocialActivity,state:GameState,role:CharacterId)=>{
  const evening=state.relationship.evening;
  if(evening?.phase==='prepare'&&a.id==='cook'||
    evening?.phase==='dine'&&a.id===eveningDinnerAction(evening)||
    evening?.phase==='unwind'&&['film','tv','cuddle','eveningHeartTalk','petPlay'].includes(a.id))return 0;
  if(a.id==='eveningPlan'&&state.clock.minute>=17*60)return 0;
  if(state.relationship.recent.slice(-3).some(e=>e.action===a.id))return 6;
  if(socialRestriction(a,state,role))return 4;
  if(a.context)return 0;
  if(a.object==='eat'&&[role,otherPerson(role)].some(id=>state.characters[id].hunger<54))return 0;
  if(a.object==='dishes'&&state.dirtyDishes.table+state.dirtyDishes.yardTable>0)return 0;
  if(a.object==='unpack'&&state.world.tableBags>0)return 0;
  if(state.clock.minute>=17*60&&['evening','eveningTea','sofaTalk','film'].includes(a.id))return 0;
  return a.object?2:1;
};

export function showSocialMenu(root:HTMLElement,state:GameState,role:CharacterId,online:boolean,busy:string|undefined,
  send:SocialSend,preferred:SocialGroup='talk',activity?:string,preferredItem?:string){
  let group=preferred,expanded=activity==='gift-picker'?undefined:activity,more=false,query='',giftsOpen=activity==='gift-picker';
  const panel=node('section','','social-menu');
  const search=node('input','','social-search');search.type='search';search.placeholder='Найти совместное действие';search.setAttribute('aria-label','Поиск совместных действий');
  search.addEventListener('input',()=>{query=search.value.trim().toLocaleLowerCase('ru');expanded=undefined;more=false;render();root.scrollTop=0;});
  const content=node('div','','social-menu');panel.append(search,content);
  const denial=(a:SocialActivity)=>!online?'Партнёр пока не в сети':busy??socialRestriction(a,state,role);
  function renderGiftPicker(){
    const section=node('section','','social-gift-picker');
    const owned=Object.entries(FAMILY_GIFTS).filter(([id])=>isGift(id)&&giftCount(state,id)>0);
    const toggle=button('🎁 Подарить подарок'+(owned.length?' · '+owned.length:'')+(giftsOpen?' ▴':' ▾'),()=>{
      giftsOpen=!giftsOpen;render();
      if(giftsOpen)panel.querySelector<HTMLElement>('.social-gift-picker')?.scrollIntoView({block:'nearest'});
    });
    toggle.dataset.giftPicker='';toggle.setAttribute('aria-expanded',String(giftsOpen));section.append(toggle);
    if(!giftsOpen)return section;
    section.append(node('p',owned.length?'Выбери купленный подарок. Деньги повторно не списываются.':'Подарков пока нет. Купи их в супермаркете или закажи через доставку и получи у двери.','social-list-info'));
    for(const [id,gift] of owned){
      if(!isGift(id))continue;
      const a=SOCIAL_BY_ID.get(id);if(!a)continue;
      const reason=denial(a);
      const give=button(gift.emoji+' '+gift.label+' · '+giftCount(state,id)+' шт.',()=>{
        if(send({type:'social_propose',action:id}))root.hidden=true;
      },!!reason);
      give.dataset.giftChoice=id;section.append(give);
      if(reason)section.append(node('small',reason,'social-reason'));
    }
    return section;
  }
  function render(reveal?:string){
    const scroll=root.scrollTop;
    const tabs=node('nav','','social-tabs');
    tabs.setAttribute('aria-label','Категории совместных действий');
    for(const [id,[icon,label]] of Object.entries(SOCIAL_GROUPS)){
      const tab=button(icon+' '+label,()=>{group=id as SocialGroup;expanded=undefined;more=false;query='';search.value='';render();root.scrollTop=0;});
      tab.dataset.socialGroup=id;
      tab.setAttribute('aria-current',!query&&group===id?'true':'false');
      tabs.append(tab);
    }
    const list=SOCIAL_ACTIVITIES.filter(a=>(query||a.group===group)&&(a.object!=='resortMedia'||a.id===expanded)&&(a.object!=='unpack'||a.id===expanded)&&!a.id.startsWith('nearTalk:')&&!a.id.startsWith('parkTalk:')&&!a.id.startsWith('picnicTalk:')&&
      (!a.context||contextAvailable(a,state,role))&&(!isGift(a.id)||giftCount(state,a.id)>0||a.id===expanded)&&(!query||a.title.toLocaleLowerCase('ru').includes(query)))
      .sort((a,b)=>Number(!!denial(a))-Number(!!denial(b))||contextOrder(a,state,role)-contextOrder(b,state,role));
    // Opening a card must never change its position in the list. A direct
    // shortcut to an action outside the first page opens the full list.
    if(expanded&&list.findIndex(a=>a.id===expanded)>=7)more=true;
    const cards=node('div','','social-cards');
    for(const a of list.slice(0,more?list.length:7)){
      const reason=denial(a);
      const card=node('article','','social-card');
      const toggler=button(a.title,()=>{expanded=expanded===a.id?undefined:a.id;render(a.id);});
      toggler.dataset.socialAction=a.id;
      toggler.setAttribute('aria-expanded',expanded===a.id?'true':'false');
      card.append(toggler);
      if(reason){card.dataset.unavailable='true';if(!busy&&online&&expanded!==a.id)card.append(node('small',reason,'social-reason social-card-reason'));}
      if(expanded===a.id){
        card.append(node('p',socialText(a,state,role)));
        if(reason)card.append(node('small',reason,'social-reason'));
        else {
          const picker=needsItem(a)?node('select'):undefined;
          if(picker){
            picker.setAttribute('aria-label','Выбор для приглашения');
            picker.dataset.socialItem=a.id;
            for(const {id,label} of activityItems(a,state,role)){
              const option=node('option',label);option.value=id;picker.append(option);
            }
            const planned=state.relationship.evening;
            const selected=planned&&eveningDishId(planned);
            if(selected&&['cook','eat','takeout'].includes(a.id)&&
              Array.from(picker.options).some(option=>option.value===selected))picker.value=selected;
            if(a.id===activity&&preferredItem&&Array.from(picker.options).some(option=>option.value===preferredItem))picker.value=preferredItem;
            picker.onchange=()=>{if(a.id===activity)preferredItem=picker.value;};
            if(isPersonalTableCourse144(a.id))appendPairMealPicker144(card,picker,a.id==='tableDrink144');else card.append(picker);
          }
          const offer=button('Пригласить партнёра',()=>{
            if(send({type:'social_propose',action:a.id,item:picker?.value,...(['venueDarts','venueGallery','venueArchery','venueDance','venueGladiator'].includes(a.id)?{manual:true}:{})}))root.hidden=true;
          });
          offer.dataset.socialPropose=a.id;card.append(offer);
          card.append(node('small',a.object?'Оба игрока подходят к объекту после согласия.':'Короткая сцена с ответом партнёра.'));
        }
      }
      cards.append(card);
    }
    content.replaceChildren(...(!query?[renderGiftPicker()]:[]),tabs,...(busy||!online?[node('p',busy??'Партнёр пока не в сети','social-reason')]:[]),node('p',query?'Найдено: '+list.length:'Доступно сейчас: '+list.filter(a=>!denial(a)).length+' из '+list.length,'social-list-info'),cards);
    if(!list.length)cards.append(node('p','Нет подходящих действий. Попробуйте другую категорию или запрос.','social-reason'));
    if(!query&&group==='romance')content.append(node('p','Подарки можно купить в супермаркете или заказать через доставку. Вручение — через кнопку «Подарить подарок».','social-reason'));
    if(list.length>7){const toggle=button(more?'Свернуть список':'Ещё варианты · '+(list.length-7),()=>{more=!more;if(!more&&list.findIndex(a=>a.id===expanded)>=7)expanded=undefined;render();});toggle.dataset.socialMore='';content.append(toggle);}
    root.scrollTop=scroll;
    if(reveal)revealAction(reveal);
  }
  function revealAction(id:string){
    const card=Array.from(panel.querySelectorAll<HTMLElement>('[data-social-action]')).find(el=>el.dataset.socialAction===id)?.parentElement;
    if(!card||!panel.isConnected||root.hidden)return;
    const offer=card.querySelector<HTMLElement>('[data-social-propose]');
    const visibleHeight=root.clientHeight;
    // Show the entire card when it fits; on a tiny viewport, prioritize the
    // confirmation control. Nearest scrolling never jumps to the menu top.
    const target=offer&&visibleHeight>0&&card.getBoundingClientRect().height>visibleHeight-12?offer:card;
    target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
  }
  render();
  root.append(panel);
  if(activity)revealAction(activity);
}

/** Nearby speech is an independent overlay, not a queued joint action. */
export function showNearbyTalkMenu(root:HTMLElement,state:GameState,role:CharacterId,send:SocialSend){
  const panel=node('section','','social-menu nearby-talk-menu');
  const topics=nearbyTopicsFor(state,role);
  const groups=[['recommended','Сейчас'],['talk','Общение'],['care','Забота'],['romance','Романтика'],['fun','Шутки'],['home','Дом']] as const;
  let group:NearbyFilter='recommended',query='',limit=NEARBY_PAGE_SIZE;
  const search=node('input','','social-search');search.type='search';search.placeholder='Найти тему разговора';search.setAttribute('aria-label','Найти тему разговора');
  const tabs=node('nav','','social-tabs');tabs.setAttribute('aria-label','Темы разговора рядом');
  const info=node('p','','social-list-info');info.setAttribute('aria-live','polite');
  const list=node('div','','social-cards');
  const pagination=node('div','','nearby-pagination');
  search.addEventListener('input',()=>{query=search.value.trim();limit=NEARBY_PAGE_SIZE;render();});
  function render(){
    tabs.replaceChildren();
    for(const [id,title] of groups){
      const count=id==='recommended'?nearbyRecommendations(topics,state,role).length:topics.filter(a=>a.group===id).length;
      if(!count)continue;
      const b=button(id==='recommended'?'✦ '+title:title+' · '+count,()=>{group=id;query='';search.value='';limit=NEARBY_PAGE_SIZE;render();tabs.scrollIntoView({block:'nearest'});});b.dataset.nearGroup=id;b.setAttribute('aria-current',String(!query&&group===id));tabs.append(b);
    }
    const matching=nearbyMatches(topics,state,role,group,query);
    info.textContent=query?'Найдено: '+matching.length+' · по всем категориям':group==='recommended'?'Подходящие темы · всего '+topics.length:'Тем в категории: '+matching.length;
    list.replaceChildren();pagination.replaceChildren();
    if(!matching.length)list.append(node('p','Подходящих тем пока нет.','social-list-info'));
    for(const topic of matching.slice(0,limit)){
      const b=button(topic.title,()=>{if(send({type:'social_propose',action:topic.id}))root.hidden=true;});
      b.dataset.nearTalk=topic.id;list.append(b);
    }
    if(matching.length>limit){
      const more=button('Ещё темы · '+(matching.length-limit),()=>{
        const previous=limit;limit+=NEARBY_PAGE_SIZE;render();
        list.children[previous]?.scrollIntoView({block:'nearest'});
      });more.dataset.nearMore='';pagination.append(more);
    }
    if(limit>NEARBY_PAGE_SIZE){
      const less=button('Свернуть',()=>{limit=NEARBY_PAGE_SIZE;render();tabs.scrollIntoView({block:'nearest'});});less.dataset.nearLess='';pagination.append(less);
    }
  }
  panel.append(search,tabs,info,list,pagination);root.append(panel);render();
}

/** A furniture menu never opens the full relationship catalogue. */
export type ObjectSocialChoice={action:string;label?:string;item?:string;manual?:true;section?:string};
export function showObjectSocialMenu(root:HTMLElement,state:GameState,role:CharacterId,online:boolean,busy:boolean,choices:readonly ObjectSocialChoice[],send:SocialSend,furnitureId?:number){
 const panel=node('section','','social-menu object-social-menu');
 const cards=node('div','','social-cards');let selected=-1;
 const sections=[...new Set(choices.map(c=>c.section).filter((v):v is string=>!!v))];let section=sections[0];const tabs=node('nav','','social-tabs');tabs.setAttribute('aria-label','Разделы действий на мебели');
 function render(){
  cards.replaceChildren();tabs.replaceChildren();
  for(const name of sections){const b=button(name,()=>{section=name;selected=-1;render();});b.dataset.objectSocialSection=name;b.setAttribute('aria-current',String(section===name));tabs.append(b);}
  choices.forEach((choice,index)=>{
   if(choice.section&&choice.section!==section)return;
   const a=SOCIAL_BY_ID.get(choice.action);if(!a)return;
   const options=activityItems(a,state,role).filter(o=>choice.item===undefined||o.id===choice.item).filter(o=>furnitureId===undefined||a.object!=='eat'||!isGrillRecipe(o.id as RecipeId));
   const reason=!online?'Партнёр не в сети':busy?'Сначала завершите текущие занятия':socialRestriction(a,state,role,false,furnitureId)??(needsItem(a)&&!options.length?'Нет подходящих запасов или предметов':undefined);
   const card=node('article','','social-card');
   const b=button(choice.label??a.title,()=>{selected=selected===index?-1:index;render();if(selected===index){const card=cardFor(index),invite=card?.querySelector<HTMLElement>('[data-object-social-invite]');(card&&card.getBoundingClientRect().height>root.clientHeight-12?invite??card:card)?.scrollIntoView({block:'nearest'});}});
   b.dataset.objectSocialAction=choice.action;b.setAttribute('aria-expanded',String(selected===index));card.dataset.objectIndex=String(index);card.append(b);
   if(reason){card.dataset.unavailable='true';card.append(node('small',reason,'social-reason social-card-reason'));}
   if(selected===index&&!reason){
    card.append(node('p',socialText(a,state,role)));
    const picker=needsItem(a)&&choice.item===undefined?node('select'):undefined;
    if(picker){picker.setAttribute('aria-label','Выбор для приглашения');for(const opt of options){const o=node('option',opt.label);o.value=opt.id;picker.append(o);}if(isPersonalTableCourse144(a.id))appendPairMealPicker144(card,picker,a.id==='tableDrink144');else card.append(picker);}
    const invite=button('Пригласить партнёра',()=>{if(send({type:'social_propose',action:a.id,item:choice.item??picker?.value,...(choice.manual?{manual:true}:{}),...(furnitureId!==undefined?{furnitureId}:{})}))root.hidden=true;});
    invite.dataset.objectSocialInvite=a.id;card.append(invite);
   }
   cards.append(card);
  });
 }
 function cardFor(index:number){return cards.querySelector<HTMLElement>('[data-object-index="'+index+'"]');}
 if(sections.length>1)panel.append(tabs);panel.append(cards);root.append(panel);render();
}

const journalViews=new WeakMap<HTMLElement,{filter:JournalFilter;limit:number}>();
export function renderRelationship(root:HTMLElement,state:GameState,role:CharacterId,suggest:(group:SocialGroup,id?:string)=>void,
  onOffer:()=>void,offered:boolean,current:string|undefined,
  offerMoment:(id:FamilyMomentId)=>void,partnerOnline:boolean){
  const p=state.relationship, now=gameMinutes(state.clock);
  const pane=node('section','','relationship');
  const cover=node('header','','relationship-hero');
  cover.append(node('small','ДОМ, КОТОРЫЙ МЫ ДЕЛИМ'),node('h2','Влад и Алина'),
    node('p',p.lastTogether!==undefined&&now-p.lastTogether<=1440?'Сегодня уже нашли время друг для друга.':'Вместе можно прожить даже самый обычный день.'));
  cover.append(button('Семейный дневник ↓',()=>pane.querySelector('.family-journal')?.scrollIntoView({block:'start'})));
  pane.append(cover,relationshipBondCard(state,root.querySelector<HTMLDetailsElement>('.bond-history')?.open??false));
  const evening=p.evening;
  const story=node('article','','relationship-event');
  story.append(node('strong','💛 Наш домашний вечер'));
  if(!evening||evening.phase==='complete'){
    story.append(node('p',evening?.phase==='complete'
      ? 'Прошлый вечер удался! Попробуйте новый способ ужина или другое совместное занятие.'
      : 'Выберите: приготовить вдвоём, разделить готовый ужин или доставку. Затем побудьте вместе.'));
    story.append(button('Спланировать вечер вдвоём',()=>suggest('home','eveningPlan')));
  } else {
    const phaseLabel=evening.phase==='prepare'?'1 из 3 · Готовим':
      evening.phase==='dine'?'2 из 3 · Ужинаем':'3 из 3 · Отдыхаем';
    const occasion=evening.occasion==='comfort'?'Сегодня особенно важна поддержка.':
      evening.occasion==='rest'?'Усталость заметна — хорошо бы отдохнуть вместе.':
      'Проведите этот вечер так, как нравится вам обоим.';
    story.append(node('p',phaseLabel+' · '+eveningMealName(evening)));
    story.append(node('p',evening.phase==='prepare'
      ? 'Выбранное блюдо нужно приготовить вместе. Продукты спишутся после готовки.'
      : evening.phase==='dine'
        ? 'Две настоящие порции ждут на столе. Пригласите друг друга поужинать.'
        : occasion));
    if(evening.phase==='prepare'){
      story.append(button('🍳 Приготовить вместе',()=>suggest('home','cook')));
    } else if(evening.phase==='dine'){
      const delivery=eveningDinnerAction(evening)==='takeout';
      story.append(button(delivery?'🍕 Разделить доставку':'🍽️ Позвать к столу',
        ()=>suggest('home',delivery?'takeout':'eat')));
    } else {
      story.append(button('📺 Посмотреть ТВ вдвоём',()=>suggest('fun','tv')));
      story.append(button('💛 Поговорить по душам',()=>suggest('care','eveningHeartTalk')));
      for(const id of ['film','sofaHug','slowDance','teaTogether']){
        const a=SOCIAL_BY_ID.get(id)!;
        if(!socialRestriction(a,state,role))story.append(button(a.title,()=>suggest(a.group,id)));
      }
      if(activityItems(SOCIAL_BY_ID.get('petPlay')!,state,role).length)
        story.append(button('🐾 Поиграть с питомцем',()=>suggest('home','petPlay')));
    }
    story.append(button('Выбрать другой план',()=>suggest('home','eveningPlan')));
  }
  pane.append(node('h3','Планы на вечер'),story);
  const moments=familyMoments(state,role);
  if(moments.length){
    const momentCards=node('section','','relationship-moments');
    momentCards.append(node('p','Сегодня есть повод сделать что-нибудь друг для друга.','relationship-moment-intro'));
    for(const moment of moments){
      const card=node('article','','relationship-event relationship-moment');
      card.append(node('strong',moment.emoji+' '+moment.title),node('p',moment.description));
      const action=button('Предложить вдвоём',()=>offerMoment(moment.id),!partnerOnline||!!current||offered);
      action.setAttribute('aria-label','Предложить семейный момент: '+moment.title);
      card.append(action);
      if(!partnerOnline)card.append(node('small','Партнёр пока не в сети','social-reason'));
      momentCards.append(card);
    }
    pane.append(node('h3','Поводы дня'),momentCards);
  }
  if(current)pane.append(node('h3','Сейчас вместе'),node('p',current));
  if(offered)pane.append(button('Открыть приглашение',onOffer));
  const readyGift=SOCIAL_ACTIVITIES.find(a=>isGift(a.id)&&giftCount(state,a.id)>0);
  if(readyGift){
    const giftButton=button('🎁 Подарить подарок',()=>suggest('romance','gift-picker'),!partnerOnline||!!current||offered);
    giftButton.dataset.giftShortcut='';pane.append(giftButton);
  }
  const available=SOCIAL_ACTIVITIES.filter(a=>!a.id.startsWith('nearTalk:')&&!['eveningPlan','evening','eveningTea'].includes(a.id)&&!socialRestriction(a,state,role))
    .sort((a,b)=>contextOrder(a,state,role)-contextOrder(b,state,role));
  const suggestions=node('div','','relationship-suggestions');
  for(const a of [...new Map(available.map(a=>[a.group,a])).keys()].slice(0,4).map(group=>available.find(a=>a.group===group)!)) {
    suggestions.append(button(SOCIAL_GROUPS[a.group][0]+' '+a.title,()=>suggest(a.group,a.id)));
  }
  if(suggestions.childElementCount)pane.append(node('h3','Что сделать вместе'),suggestions);
  const traditions=familyTraditions(p.memories),highlights=familyHighlights(p.memories);
  const heritage=node('details','','family-heritage');
  heritage.open=root.querySelector<HTMLDetailsElement>('.family-heritage')?.open??false;
  const summary=node('summary','Наши традиции и памятные дни');
  heritage.append(summary,node('p','История по сохранённым записям. Никаких обязательных целей и наград.'));
  if(!traditions.length)heritage.append(node('p','Проводите время вместе — здесь появятся любимые занятия.'));
  for(const t of traditions){
    const c=node('article','','relationship-event');
    c.append(node('strong',t.icon+' '+t.title),node('p',t.established?'Уже стало вашей традицией':'Маленькая семейная привычка'),node('small','Отмечено в '+t.days+' разных игровых днях · последний раз '+clockLabel(clockAt(t.last!))));
    heritage.append(c);
  }
  if(highlights.length){
    heritage.append(node('h3','Первые памятные моменты в архиве'));
    for(const h of highlights){
      const c=node('article','','relationship-event');c.append(node('strong',h.title),node('small',clockLabel(clockAt(h.memory.at))),node('p',h.memory.title));heritage.append(c);
    }
  }
  pane.append(heritage);
  const recent=node('ul','','relationship-recent');
  const memories=new Set(p.memories.map(m=>m.at+'|'+m.action));
  for(const e of p.recent.slice().reverse()){
    if(memories.has(e.at+'|'+e.action))continue;
    const activity=SOCIAL_BY_ID.get(e.action);
    if(activity)recent.append(node('li',activity.title+' · '+clockLabel(clockAt(e.at))));
    if(recent.childElementCount===3)break;
  }
  if(recent.childElementCount)pane.append(node('h3','Недавно вместе'),recent);
  const journal=node('section','','family-journal');
  const view=journalViews.get(root)??{filter:'all' as JournalFilter,limit:JOURNAL_PAGE_SIZE};
  journalViews.set(root,view);
  const labels:Record<JournalFilter,string>={all:'Все',story:'Особенные',talk:'Разговоры',care:'Забота',home:'Дом',romance:'Нежность',fun:'Отдых'};
  function renderJournal(){
    const stats=journalSummary(p.memories),entries=journalEntries(p.memories,view.filter);
    const heading=node('article','','journal-heading');
    heading.append(node('small','НАША СЕМЕЙНАЯ ИСТОРИЯ'),node('h3','Семейный дневник'),node('p',stats.entries+' записей · '+stats.days+' игровых дней · '+stats.stories+' особенных моментов'));
    const filters=node('nav','','journal-filters');filters.setAttribute('aria-label','Раздел дневника');
    for(const filter of JOURNAL_FILTERS){
      const b=button(labels[filter],()=>{view.filter=filter;view.limit=JOURNAL_PAGE_SIZE;renderJournal();});
      b.setAttribute('aria-current',String(view.filter===filter));filters.append(b);
    }
    const list=node('div','','journal-list');
    let day=-1;
    for(const m of entries.slice(0,view.limit)){
      const clock=clockAt(m.at);
      if(clock.day!==day){day=clock.day;list.append(node('h4','Игровой день '+day,'journal-day'));}
      const entry=node('article','','relationship-event');
      entry.append(node('small',clockLabel(clock)),node('strong',SOCIAL_GROUPS[m.group][0]+' '+m.title),node('p',m.description));
      list.append(entry);
    }
    if(!entries.length)list.append(node('p',p.memories.length?'В этом разделе пока нет записей.':'Ваши настоящие совместные события будут появляться здесь.'));
    journal.replaceChildren(heading,filters,list);
    if(entries.length>view.limit)journal.append(button('Показать ещё · '+(entries.length-view.limit),()=>{view.limit+=JOURNAL_PAGE_SIZE;renderJournal();}));
  }
  renderJournal();pane.append(journal);
  root.replaceChildren(pane);
}

export function createSocialOffer(root:HTMLElement,send:SocialSend, now:()=>number=Date.now){
  let offer:SocialOffer|null=null, self:CharacterId|null=null, folded=false;
  let deadline = 0;
  let timer:number|undefined;
  function render(){
    root.hidden=!offer;
    if(!offer){root.replaceChildren();return;}
    const current=offer, outgoing=current.from===self;
    const heading=node('strong',current.coupleRound===2?(outgoing?'Ответ отправлен':names[current.from]+' отвечает · твой ход'):(outgoing?'Приглашение отправлено':names[current.from]+' предлагает'));
    const title=node('h3',current.title);
    const clock=node('small','','social-clock');
    const tick=()=>{clock.textContent=Math.max(0,Math.ceil((deadline-now())/1000))+' с';};
    tick();
    window.clearInterval(timer);timer=window.setInterval(tick,500);
    const top=node('header');top.append(heading,clock);
    root.replaceChildren(top,title);root.dataset.expanded=String(!folded);root.scrollTop=0;
    if(folded){root.replaceChildren(top);const open=button('Открыть · '+current.title,()=>{folded=false;render();});open.dataset.socialUnfold='';root.append(open);return;}
    root.append(node('p','«'+current.text+'»'));
    if(outgoing)root.append(button('Отозвать',()=>send({type:'social_withdraw',inviteId:current.id})));
    else{
      const replies=node('div','','social-offer-replies');replies.setAttribute('role','group');replies.setAttribute('aria-label','Варианты ответа');
      for(const [choice,reply] of current.replies.entries()){
        const b=button(reply,()=>send({type:'social_reply',inviteId:current.id,choice}));
        b.dataset.socialReply=String(choice); replies.append(b);
      }
      root.append(replies);
      const controls=node('footer');
      controls.append(button(current.coupleRound===2?'Закончить разговор':'Отказаться',()=>send({type:'social_reply',inviteId:current.id,choice:null})),
        button('Ответить позже',()=>{folded=true;render();}));
      root.append(controls);
    }
  }
  return {
    set(next:SocialOffer,role:CharacterId,preferFolded=false){
      const same=offer?.id===next.id&&self===role;
      const unchanged=same&&offer?.title===next.title&&offer?.text===next.text&&JSON.stringify(offer?.replies)===JSON.stringify(next.replies);
      offer=next;self=role;if(!same)folded=preferFolded;
      // Use a local, pause-aware countdown. Server expiry remains authoritative;
      // wall clocks across two phones may differ substantially.
      deadline=now()+(next.remainingMs??Math.max(0,next.expiresAt-Date.now()));
      if(!unchanged)render();
    },
    clear(id?:number){if(id!==undefined&&offer?.id!==id)return;window.clearInterval(timer);timer=undefined;offer=null;render();},
    get pending(){return !!offer;},
    unfold(){folded=false;render();},
  };
}
