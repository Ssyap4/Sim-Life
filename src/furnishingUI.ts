import {DOG_STAIRS} from './shared/dogBed';
import { FURNITURE_BY_ID, PURCHASABLE_FURNITURE, FURNITURE_CATEGORIES,
  FURNITURE_STYLES, furnitureStyle, FURNITURE_GROUP_LABELS,
  SORTED_FURNITURE_CATALOG, furnitureDisplayGroup, compareFurnitureSkus,
  STATIC_FURNITURE, STATIC_FURNITURE_IDS,
  type FurnitureStyle,
  FURNITURE_FINISHES, FINISH_IDS, FURNITURE_DELIVERY, type FurnitureCategory,
  type FurnitureFinish, type FurnitureInstance, type PlacedFurniture, type Rotation,
  furniturePosition,sameFurniturePosition,type FurnishingCommand } from './shared/furniture';
import {isSurfaceDevice} from './shared/consoleCatalog';
import {speakerMountAt} from './shared/speakerPlacement';
import { formatRub } from './shared/economy';
import type { GameState } from './shared/protocol';
import { furnitureComfort } from './shared/furnitureComfort';
import { checkFurniturePlacement, suggestFurnitureSnap,findDogStairPlacement } from './shared/furnishingPlacement';

import { furnitureActionList } from './shared/furnitureUse';

type Tab = 'catalog'|'delivery'|'storage'|'placed';
type Callbacks = {
  read():GameState|null;
  minute():number;
  send(command:FurnishingCommand):boolean;
  start(item:FurnitureInstance|PlacedFurniture,rotation:Rotation):void;
  rotate(rotation:Rotation):void;
  cameraMode?(pan:boolean):void;
  cameraView?(top:boolean):void;
  zoom?(direction:number):void;
  movePreview?(x:number,z:number,rotation:Rotation):void;
  preview(valid:boolean):void;
  cancel():void;
  message(message:string):void;
  /** Opens actual interactions of an installed bed, not inventory management. */
  useBed(id:number):void;
  useFurniture(id:number):void;
};

export function createFurnishingUI(root:HTMLElement,controls:HTMLElement,callbacks:Callbacks) {
  root.innerHTML=`<section class="furnish-case" role="dialog" aria-modal="true" aria-label="Мебель и обустройство">
    <header class="furnish-head"><div><small>SimOurHome · НАШ ДОМ</small><h2>🛋️ Мебель и интерьер</h2></div>
      <button type="button" data-furnish-close aria-label="Закрыть">×</button></header>
    <nav class="furnish-tabs" aria-label="Разделы магазина">
      <button data-tab="catalog">🛍️ Каталог</button>
      <button data-tab="delivery">📦 Доставка</button>
      <button data-tab="storage">🗄️ Склад</button>
      <button data-tab="placed">🏠 Установлено</button>
    </nav>
    <div class="furnish-topline"></div><div class="furnish-body"></div>
  </section>`;
  controls.innerHTML=`<section class="furnish-placebox" role="group" aria-label="Размещение мебели">
    <strong data-place-title>Расстановка</strong>
    <small data-place-hint>Выбери место на полу.</small>
    <div class="build111-modes"><button data-build-move aria-pressed="true">Мебель</button><button data-build-pan aria-pressed="false">Камера</button><button data-build-view aria-pressed="true">Сверху</button></div>
    <div class="build111-tools"><button data-build-zoom-out aria-label="Отдалить">−</button><button data-build-zoom-in aria-label="Приблизить">+</button><button data-build-snap aria-pressed="true">Привязка</button><button data-build-reset>Исходное</button></div>
    <div class="build111-nudge" aria-label="Точное перемещение на 10 сантиметров"><span>10 см</span><button data-nudge="-1,0" aria-label="Влево">←</button><button data-nudge="0,-1" aria-label="Вверх">↑</button><button data-nudge="0,1" aria-label="Вниз">↓</button><button data-nudge="1,0" aria-label="Вправо">→</button></div>
    <button type="button" data-stair-auto hidden>🐾 Подобрать место у кровати</button>
    <div class="furnish-place-buttons">
      <button type="button" data-turn-left aria-label="Повернуть против часовой стрелки">↶ Повернуть</button>
      <button type="button" data-turn-right aria-label="Повернуть по часовой стрелке">Повернуть ↷</button>
      <button type="button" class="furnish-apply" data-place-apply disabled>✓ Установить</button>
      <button type="button" data-place-cancel>Отмена</button>
    </div></section>`;
  const body=root.querySelector<HTMLElement>('.furnish-body')!;
  const status=root.querySelector<HTMLElement>('.furnish-topline')!;
  const tabs=root.querySelectorAll<HTMLButtonElement>('[data-tab]');
  const placeTitle=controls.querySelector<HTMLElement>('[data-place-title]')!;
  const placeHint=controls.querySelector<HTMLElement>('[data-place-hint]')!;
  const apply=controls.querySelector<HTMLButtonElement>('[data-place-apply]')!;
  const auto=controls.querySelector<HTMLButtonElement>('[data-stair-auto]')!;
  let tab:Tab='catalog';
  let category:FurnitureCategory|'all'='all';
  let style:FurnitureStyle|'all'='all';
  let search='';
  let groupFilter='all';
  let affordableOnly=false;
  let finish:FurnitureFinish='oak';
  let quantity=1;
  let filtersExpanded=false;
  let previewObserver:IntersectionObserver|null=null;
  let previewGeneration=0;
  function invalidatePreviews(){previewGeneration++;previewObserver?.disconnect();previewObserver=null;}
  // Network snapshots arrive often, but an unchanged catalogue must retain
  // its real DOM buttons, focus and lazy-loaded thumbnails. Recreating cards
  // mid-click can drop taps on slower phones and older desktop machines.
  let lastViewKey='';
  let stairSeen:PlacedFurniture[]=[];
  let snap=true,pan=false,top=true;
  let lastCheckKey='',lastTarget:ReturnType<typeof setTarget>|null=null;
  let origin:{x:number;z:number;rotation:Rotation}|null=null;
  let lastMove:{before:PlacedFurniture;after:PlacedFurniture}|null=null;
  let undoing=false;
  let draft:{item:FurnitureInstance|PlacedFurniture;rotation:Rotation;
    target:{x:number;z:number}|null;
    pending:{x:number;z:number;rotation:Rotation}|null;
    submitted:boolean}|null=null;
  const node=(tag:keyof HTMLElementTagNameMap,cls:string,text:string)=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  const button=(label:string,onClick:()=>void,cls='furnish-button')=>{
    const control=document.createElement('button');control.type='button';
    control.className=cls;control.textContent=label;control.addEventListener('click',onClick);
    return control;
  };
  function refresh(){
    if(root.hidden)return;
    const state=callbacks.read();if(!state)return;
    tabs.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tab===tab)));
    const {orders,stored,placed}=state.furnishing;
    const ready=orders.filter(item=>item.readyAt<=callbacks.minute()).length;
    const starterCount=STATIC_FURNITURE_IDS.filter(id=>!state.furnishing.soldFixtures?.includes(id)).length;
    const counts={catalog:PURCHASABLE_FURNITURE.filter(p=>p.category!=='lighting').length,delivery:orders.length,storage:stored.length,placed:placed.length+starterCount};
    tabs.forEach(button=>{
      const t=button.dataset.tab as Tab;
      button.textContent=({catalog:'🛍️ Каталог',delivery:'📦 Доставка',storage:'🗄️ Склад',placed:'🏠 Установлено'}[t])+' · '+counts[t];
    });
    status.textContent='💳 Баланс: '+formatRub(state.money)+
      ' · 📦 Готово посылок: '+ready;
    const viewKey=JSON.stringify(tab==='catalog'?['catalog',state.money]:
      tab==='delivery'?['delivery',orders,Math.floor(callbacks.minute())]:
      tab==='storage'?['storage',stored]:
      ['placed',placed,state.furnishing.soldFixtures??[],lastMove]);
    if(viewKey===lastViewKey)return;
    lastViewKey=viewKey;
    const scroll=body.scrollTop;
    if(tab!=='catalog')invalidatePreviews();
    if(tab==='catalog')renderCatalog(state);
    else if(tab==='delivery')renderDeliveries(state);
    else if(tab==='storage')renderItems(stored,false);
    else renderItems(placed,true);
    body.scrollTop=scroll;
  }
  function renderCatalog(state:GameState){
    const focused=body.contains(document.activeElement) ?
      (document.activeElement as HTMLElement).getAttribute('aria-label') : null;
    const selection=focused==='Поиск мебели' ? (document.activeElement as HTMLInputElement).selectionStart : null;
    body.replaceChildren();
    const filters=node('div','furnish-filters furnish-filters-design','');
    const searchInput=document.createElement('input');
    searchInput.type='search';searchInput.placeholder='Поиск мебели с первой буквы…';
    searchInput.setAttribute('aria-label','Поиск мебели');searchInput.value=search;
    searchInput.addEventListener('input',()=>{search=searchInput.value;renderCards(state);});
    const select=document.createElement('select');
    select.setAttribute('aria-label','Категория мебели');
    for(const [id,label] of [['all','Все категории'],...Object.entries(FURNITURE_CATEGORIES).filter(([id])=>id!=='decor'&&id!=='lighting')]){
      const option=document.createElement('option');option.value=id;option.textContent=label;
      select.append(option);
    }
    select.value=category;select.addEventListener('change',()=>{category=select.value as typeof category;renderCards(state);});
    const design=document.createElement('select');
    design.setAttribute('aria-label','Стиль мебели');
    for(const [id,label] of [['all','Все стили'],...Object.entries(FURNITURE_STYLES)]){
      const option=document.createElement('option');option.value=id;option.textContent=label;
      design.append(option);
    }
    design.value=style;
    design.addEventListener('change',()=>{style=design.value as typeof style;renderCards(state);});
    filters.append(searchInput);
    const quick=node('div','furnish-catalog-quick','');
    const groupSelect=document.createElement('select');groupSelect.setAttribute('aria-label','Тип мебели');
    for(const [id,label] of [['all','Все типы'],...Object.entries(FURNITURE_GROUP_LABELS).filter(([id])=>SORTED_FURNITURE_CATALOG.some(p=>p.category!=='decor'&&p.category!=='lighting'&&furnitureDisplayGroup(p)===id))]){
      const option=document.createElement('option');option.value=id;option.textContent=label;groupSelect.append(option);
    }
    groupSelect.value=groupFilter;
    groupSelect.addEventListener('change',()=>{groupFilter=groupSelect.value;renderCards(state);});
    const affordable=button('По бюджету',()=>{affordableOnly=!affordableOnly;affordable.setAttribute('aria-pressed',String(affordableOnly));renderCards(state);});
    affordable.setAttribute('aria-pressed',String(affordableOnly));quick.append(groupSelect,affordable);
    const tint=document.createElement('select');tint.setAttribute('aria-label','Цвет и материал мебели');
    for(const id of FINISH_IDS){
      const option=document.createElement('option');option.value=id;option.textContent=FURNITURE_FINISHES[id].name;
      tint.append(option);
    }
    tint.value=finish;tint.addEventListener('change',()=>{finish=tint.value as FurnitureFinish;renderCards(state);});
    const qty=document.createElement('select');qty.setAttribute('aria-label','Количество одного товара');
    for(let amount=1;amount<=5;amount++){
      const option=document.createElement('option');option.value=String(amount);option.textContent='Количество: '+amount;
      qty.append(option);
    }
    qty.value=String(quantity);qty.addEventListener('change',()=>{quantity=Number(qty.value);renderCards(state);});
    const extra=document.createElement('details');
    extra.className='furnish-filter-details';
    extra.open=window.matchMedia('(max-width:640px) and (orientation:portrait)').matches
      ? filtersExpanded : true;
    const toggle=document.createElement('summary');
    toggle.textContent='Дополнительные фильтры · цвет и количество';
    const secondary=node('div','furnish-filter-options','');
    secondary.append(select,design,tint,qty);
    extra.append(toggle,secondary);
    extra.addEventListener('toggle',()=>{filtersExpanded=extra.open;});
    const list=node('div','furnish-grid','');
    list.dataset.furnishCards='';
    body.append(filters,quick,extra,node('p','furnish-results',''),list);
    renderCards(state);
    if(focused){
      const elements=Array.from(body.querySelectorAll<HTMLInputElement|HTMLSelectElement>('input,select'));
      const restore=elements.find(element=>element.getAttribute('aria-label')===focused);
      restore?.focus({preventScroll:true});
      if(selection!==null&&restore instanceof HTMLInputElement)
        restore.setSelectionRange(selection,selection);
    }
  }
  function renderCards(state:GameState){
    const list=body.querySelector<HTMLElement>('[data-furnish-cards]');if(!list)return;
    invalidatePreviews();
    const generation=previewGeneration;
    list.replaceChildren();
    const staged=new Map<Element,()=>void>();
    previewObserver=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const load=staged.get(entry.target);
        if(load){staged.delete(entry.target);previewObserver?.unobserve(entry.target);load();}
      }
    },{root:body,rootMargin:'220px'});
    const query=search.trim().toLocaleLowerCase('ru-RU');
    const matching=SORTED_FURNITURE_CATALOG.filter(info=>info.category!=='decor'&&info.category!=='lighting'&&
      (category==='all'||category===info.category)&&
      (style==='all'||furnitureStyle(info.id)===style)&&
      (groupFilter==='all'||furnitureDisplayGroup(info)===groupFilter)&&
      (!affordableOnly||info.price*quantity+Math.min(FURNITURE_DELIVERY.regular.fee,FURNITURE_DELIVERY.express.fee)<=state.money)&&
      (!query||(info.name+' '+info.description+' '+FURNITURE_CATEGORIES[info.category]).toLocaleLowerCase('ru-RU').includes(query)));
    const result=body.querySelector<HTMLElement>('.furnish-results');if(result)result.textContent='Найдено: '+matching.length+' · '+FURNITURE_FINISHES[finish].name+' · ×'+quantity;
    if(!matching.length){list.append(node('p','furnish-empty','Ничего не найдено. Попробуй другое название.'));return;}
    const groupTotals=new Map<string,number>();
    for(const info of matching){
      const group=furnitureDisplayGroup(info);
      groupTotals.set(group,(groupTotals.get(group)??0)+1);
    }
    let lastGroup='';
    for(const info of matching){
      const group=furnitureDisplayGroup(info);
      if(group!==lastGroup){
        const heading=node('h3','furnish-group-title',
          FURNITURE_GROUP_LABELS[group]+' · '+groupTotals.get(group));
        heading.dataset.furnitureGroup=group;
        list.append(heading);
        lastGroup=group;
      }
      const card=node('article','furnish-card','');
      const image=node('div','furnish-card-icon',info.emoji);
      image.style.background='#'+FURNITURE_FINISHES[finish].light.toString(16).padStart(6,'0');
      image.setAttribute('aria-label','3D-превью: '+info.name);
      const previewFinish=finish;
      const picture=document.createElement('img');
      picture.alt='3D-модель '+info.name+' · '+FURNITURE_FINISHES[previewFinish].name;
      // IntersectionObserver already schedules visible/nearby cards. Decode
      // before replacing the fallback, so a failed image never leaves a blank tile.
      picture.loading='eager';
      const live=()=>generation===previewGeneration&&!root.hidden&&tab==='catalog'&&image.isConnected;
      const load=()=>import('./game/FurnitureThumbnails').then(({furnitureThumbnail})=>furnitureThumbnail(info.id,previewFinish,live)).then(async uri=>{
        if(!uri||!live())return;
        picture.src=uri;
        await picture.decode();
        if(live())image.replaceChildren(picture);
      }).catch(()=>{});
      if(previewObserver){staged.set(image,load);previewObserver.observe(image);}
      else void load();
      const desc=node('div','furnish-card-copy','');
      desc.append(node('strong','',info.name),
        node('small','furnish-style',FURNITURE_STYLES[furnitureStyle(info.id)]),
        node('strong','furnish-price',formatRub(info.price*quantity)));
      const details=document.createElement('details');details.className='furnish-item-details';
      details.append(node('summary','','Характеристики'),node('p','',info.description),
        node('p','furnish-dimensions',info.width+' × '+info.depth+' м · '+info.height+' м высота'));
      const grade=furnitureComfort(info.id);
      if(grade){
        const quality=node('small','furnish-comfort','Комфорт '+grade+'/5 · '+'★'.repeat(grade)+'☆'.repeat(5-grade));
        desc.insertBefore(quality,desc.lastElementChild);
      }
      const purchase=node('div','furnish-card-actions','');
      for(const shipping of ['regular','express'] as const){
        const config=FURNITURE_DELIVERY[shipping];
        const total=info.price*quantity+config.fee;
        const buy=button(shipping==='regular'?'🚚 '+config.minutes+' мин · '+formatRub(total):
          '⚡ '+config.minutes+' мин · '+formatRub(total),()=>{
          if(!confirm('Заказать '+info.name+' ×'+quantity+' ('+
            FURNITURE_FINISHES[finish].name+') за '+formatRub(total)+'?'))return;
          if(callbacks.send({type:'furniture_order',sku:info.id,finish,shipping,quantity}))
            callbacks.message('Заказ отправлен. Посмотри вкладку «Доставка».');
        });
        buy.disabled=state.money<total;
        buy.title='С учётом стоимости доставки '+formatRub(config.fee);
        purchase.append(buy);
      }
      card.append(image,desc,details,purchase);list.append(card);
    }
  }
  function renderDeliveries(state:GameState){
    body.replaceChildren();
    if(!state.furnishing.orders.length){
      body.append(node('p','furnish-empty','Пока посылок нет. Выбери мебель в каталоге.'));
      return;
    }
    const now=callbacks.minute();
    for(const item of state.furnishing.orders){
      const info=FURNITURE_BY_ID.get(item.sku)!;
      const row=node('article','furnish-line','');
      row.append(node('strong','', '📦 '+info.name+' · '+FURNITURE_FINISHES[item.finish].name));
      if(item.readyAt>now){
        row.append(node('p','', 'В пути · осталось примерно '+Math.ceil(item.readyAt-now)+' игровых минут'));
      }else{
        row.append(node('p','', 'Курьер доставил посылку к дому. Готова к распаковке.'));
        row.append(button('📦 Распаковать → на склад',()=>{
          callbacks.send({type:'furniture_unbox',id:item.id});
        }));
      }
      body.append(row);
    }
  }
  function renderItems(items:readonly (FurnitureInstance|PlacedFurniture)[],isPlaced:boolean){
    body.replaceChildren();
    const state=callbacks.read();
    if(isPlaced&&lastMove&&state){const record=lastMove,current=state.furnishing.placed.find(p=>p.id===record.after.id);const available=!!current&&sameFurniturePosition(current,record.after);const card=node('div','build111-undo','');card.append(node('strong','','Последняя перестановка · '+FURNITURE_BY_ID.get(record.before.sku)!.name));if(available){card.append(button('↶ Вернуть прежнее место',()=>{begin(current!,current!.rotation);undoing=true;position(record.before.x,record.before.z,record.before.rotation);placeTitle.textContent='↶ Возврат: '+FURNITURE_BY_ID.get(record.before.sku)!.name;apply.textContent='✓ Вернуть';}));}else card.append(node('small','','Предмет уже изменён или убран. Возврат недоступен.'));body.append(card);}
    const starters=isPlaced ? STATIC_FURNITURE_IDS.filter(id=>!state?.furnishing.soldFixtures?.includes(id)) : [];
    if(!items.length&&!starters.length){
      body.append(node('p','furnish-empty',isPlaced?
        'В доме пока нет новой мебели. Распакуй посылку и установи предмет.':
        'На складе пусто. Распакованные заказы появятся здесь.'));
      return;
    }
    // Stored and installed objects follow the same grouping as the shop.
    // Sort a copy: the server-owned arrays and item IDs are never mutated.
    const sorted=[
      ...items.map(item=>({sku:item.sku,order:item.id,item})),
      ...starters.map(fixture=>({sku:STATIC_FURNITURE[fixture].sku,order:0,fixture})),
    ].sort((a,b)=>compareFurnitureSkus(a.sku,b.sku)||a.order-b.order);
    let lastGroup='';
    for(const entry of sorted){
      const info=FURNITURE_BY_ID.get(entry.sku)!;
      const group=furnitureDisplayGroup(info);
      if(group!==lastGroup){
        const heading=node('h3','furnish-group-title',FURNITURE_GROUP_LABELS[group]);
        heading.dataset.furnitureGroup=group;
        body.append(heading);
        lastGroup=group;
      }
      const row=node('article','furnish-line','');
      if('fixture'in entry && entry.fixture){
        const fixture=entry.fixture;
        const detail=STATIC_FURNITURE[fixture];
        const proceeds=Math.floor(info.price*.55);
        row.dataset.staticFurniture=fixture;
        row.append(node('strong','',info.emoji+' '+detail.label),
          node('small','','Уже была в доме • стартовая мебель'));
        if(fixture==='bed')
          row.append(node('small','','Купленные кровати поддерживают сон персонажей. После замены нажми на новую кровать и выбери «Спать».'));
        if(['desk','sofa','table','officeChair','bookcase'].includes(fixture))
          row.append(node('small','',
            'Важно: особые действия со стартовой мебелью пока не переносятся на новые предметы из каталога.'+
            (fixture==='desk'?' Вместе со столом исчезнет встроенный стационарный ПК; ноутбук останется.':'')));
        const choices=node('div','furnish-line-buttons','');
        choices.append(button('Продать за '+formatRub(proceeds),()=>{
          if(confirm('Продать '+detail.label+' за '+formatRub(proceeds)+
            '? Предмет исчезнет из дома, а деньги поступят на общий счёт.'+
            (['desk','sofa','table','officeChair','bookcase'].includes(fixture)
              ? '\nВнимание: его игровые действия пока не переходят на купленные аналоги.':'')))
            callbacks.send({type:'furniture_sell_static',fixture});
        },'furnish-button furnish-sell'));
        row.append(choices);body.append(row);
        continue;
      }
      if(!('item'in entry))continue;
      const item=entry.item;
      row.dataset.furnitureId=String(item.id);
      row.append(node('strong','',info.emoji+' '+info.name),
        node('small','',FURNITURE_FINISHES[item.finish].name+' · '+info.width+' × '+info.depth+' м'));
      if('x'in item)row.append(node('p','', 'Координаты: '+item.x.toFixed(1)+' / '+item.z.toFixed(1)+
        ' · поворот: '+item.rotation*90+'°'));
      const choices=node('div','furnish-line-buttons','');
      choices.append(button(isPlaced?'↔ Переставить':'↗ Разместить в доме',()=>{
        begin(item,'rotation'in item?item.rotation:0);
      }));
      if(isPlaced && (info.shape==='bed'||info.shape==='daybed'))
        choices.append(button('🌙 Спать на кровати',()=>{
          hideCatalog();
          callbacks.useBed(item.id);
        }));
      if(isPlaced && 'rotation' in item && (info.shape==='lamp'||furnitureActionList(item).length))
        choices.append(button('✋ Использовать',()=>{
          hideCatalog();
          callbacks.useFurniture(item.id);
        }));
      if(isPlaced)choices.append(button('📦 Убрать на склад',()=>{
        callbacks.send({type:'furniture_store',id:item.id});
      }));
      choices.append(button('Продать за '+formatRub(Math.floor(info.price*.55)),()=>{
        if(confirm('Продать '+info.name+' за '+formatRub(Math.floor(info.price*.55))+'?'))
          callbacks.send({type:'furniture_sell',id:item.id});
      },'furnish-button furnish-sell'));
      row.append(choices);body.append(row);
    }
  }
  function begin(item:FurnitureInstance|PlacedFurniture,rotation:Rotation){
    undoing=false;stairSeen=[];lastCheckKey='';lastTarget=null;origin=null;snap=true;pan=false;top=true;draft={item,rotation,target:null,pending:null,submitted:false};
    controls.querySelector('[data-build-move]')?.setAttribute('aria-pressed','true');controls.querySelector('[data-build-pan]')?.setAttribute('aria-pressed','false');controls.querySelector('[data-build-view]')?.setAttribute('aria-pressed','true');controls.querySelector('[data-build-view]')!.textContent='Сверху';controls.querySelector('[data-build-snap]')?.setAttribute('aria-pressed','true');
    hideCatalog();
    controls.hidden=false;
    const info=FURNITURE_BY_ID.get(item.sku)!;
    placeTitle.textContent='↔ '+info.name+' · '+FURNITURE_FINISHES[item.finish].name;
    placeHint.textContent='Перетаскивай мебель пальцем. Для обзора выбери «Камера».';
    apply.disabled=true;
    controls.dataset.valid='unknown';
    auto.hidden=item.sku!==DOG_STAIRS;for(const b of controls.querySelectorAll<HTMLButtonElement>('[data-turn-left],[data-turn-right]'))b.hidden=item.sku===DOG_STAIRS;auto.textContent='🐾 Подобрать место у кровати';
    callbacks.start(item,rotation);
    if(item.sku===DOG_STAIRS)autoPlace(false);
    if('x'in item)origin={x:item.x,z:item.z,rotation:item.rotation};else if(draft.target)origin={...draft.target,rotation:draft.rotation};
    apply.textContent='rotation'in item?'✓ Сохранить':'✓ Установить';
  }
  function setTarget(x:number,z:number,precise=false):{x:number;z:number;y?:number;rotation?:Rotation}|null{
    if(!draft||draft.submitted)return null;
    const state=callbacks.read();
    if(!state)return null;
    const step=snap&&!precise&&!isSurfaceDevice(draft.item.sku)&&draft.item.sku!==DOG_STAIRS?10:100;
    const original={...draft.item,x:Math.round(x*step)/step,z:Math.round(z*step)/step,rotation:draft.rotation};
    const key=JSON.stringify([original,snap,precise,state.furnishing.placed,state.furnishing.soldFixtures,state.garden?.installed]);
    if(key===lastCheckKey&&lastTarget)return lastTarget;
    const snapped=(snap&&!precise||isSurfaceDevice(original.sku)||original.sku===DOG_STAIRS)?suggestFurnitureSnap(original,state):original;
    const snappedCheck=checkFurniturePlacement(state,snapped);
    // Near a wall we use the magnet ONLY if the result is legal. The selected
    // location remains exact and visible if the proposed snap would block a door.
    const candidate=snappedCheck.valid?snapped:original;
    const result=snappedCheck.valid||snapped.x===original.x&&snapped.z===original.z&&snapped.rotation===original.rotation?snappedCheck:checkFurniturePlacement(state,original);
    draft.target={x:candidate.x,z:candidate.z};draft.rotation=candidate.rotation;
    callbacks.preview(result.valid);
    controls.dataset.valid=String(result.valid);controls.querySelector('.furnish-placebox')?.setAttribute('data-valid',String(result.valid));
    placeHint.textContent=(result.valid?'🟢 ':'🔴 ')+result.reason+' · '+draft.rotation*90+'°';
    apply.disabled=!result.valid;
    const surface=isSurfaceDevice(candidate.sku)&&speakerMountAt(state.furnishing,candidate);
    if(isSurfaceDevice(candidate.sku))placeHint.textContent=surface?'Можно поставить: '+surface.label:'Выбери свободное место на столе, тумбе или комоде';
    if(candidate.sku===DOG_STAIRS)placeHint.textContent=result.valid?'🟢 Верделл сможет подняться. Нажми «Установить».':'🔴 '+result.reason+' · воспользуйся подбором места';
    lastCheckKey=key;return lastTarget={...draft.target,y:surface?surface.y:undefined,rotation:candidate.rotation};
  }
  function autoPlace(next=true){
    if(!draft||draft.submitted||draft.item.sku!==DOG_STAIRS)return;
    const state=callbacks.read();if(!state)return;
    const previous=draft.target?{...draft.item,...draft.target,rotation:draft.rotation}:undefined;
    const base={...draft.item,x:previous?.x??0,z:previous?.z??0,rotation:draft.rotation};
    const target=findDogStairPlacement(state,base,'x'in draft.item?draft.item:undefined,next?previous:undefined,stairSeen);
    if(!target){stairSeen=[];placeHint.textContent=apply.disabled?'Нет свободного места у кровати. Освободи пол у её края.':'Других подходящих мест нет. Можно установить лесенку здесь или повторить подбор.';return;}
    stairSeen.push(target);
    draft.target={x:target.x,z:target.z};draft.rotation=target.rotation;callbacks.movePreview?.(target.x,target.z,target.rotation);callbacks.preview(true);controls.dataset.valid='true';controls.querySelector('.furnish-placebox')?.setAttribute('data-valid','true');apply.disabled=false;
    placeHint.textContent='🟢 Место проверено: ступеньки к кровати, проход свободен. Нажми «Установить».';
    auto.textContent='🐾 Другое подходящее место';
  }
  function turn(amount:number){
    if(!draft||draft.submitted)return;
    lastCheckKey='';
    if(draft.item.sku===DOG_STAIRS){autoPlace();return;}
    draft.rotation=((draft.rotation+amount+4)%4) as Rotation;
    callbacks.rotate(draft.rotation);
  }
  function cancel(){
    if(draft)callbacks.cancel();
    draft=null;controls.hidden=true;
    root.hidden=false;refresh();
  }
  function submit(){
    if(!draft||!draft.target||draft.submitted||apply.disabled)return;
    const state=callbacks.read();if(!state)return;
    const {item,rotation,target}=draft;
    if('rotation'in item){const current=state.furnishing.placed.find(p=>p.id===item.id);if(!current||!sameFurniturePosition(current,item)){apply.disabled=true;callbacks.preview(false);placeHint.textContent='Предмет изменён другим игроком. Отмени и открой заново.';return;}}
    const check=checkFurniturePlacement(state,{...item,...target,rotation});if(!check.valid){apply.disabled=true;callbacks.preview(false);placeHint.textContent=check.reason;return;}
    const command:FurnishingCommand='rotation'in item
      ?{type:'furniture_move',id:item.id,x:target.x,z:target.z,rotation,expected:furniturePosition(item)}
      :{type:'furniture_place',id:item.id,x:target.x,z:target.z,rotation};
    if(callbacks.send(command)){
      draft.pending={...target,rotation};draft.submitted=true;apply.disabled=true;
      placeHint.textContent='Проверяем проходимость комнат и сохраняем расположение…';
    }
  }
  function acknowledge(state:GameState){
    if(!draft)return;
    const {item}=draft;
    if(!draft.submitted||!draft.pending)return;
    const submitted=draft.pending;
    const placed=state.furnishing.placed.find(row=>row.id===item.id);
    if(placed&&Math.abs(placed.x-submitted.x)<.01&&
      Math.abs(placed.z-submitted.z)<.01&&placed.rotation===submitted.rotation&&
      !state.furnishing.stored.some(row=>row.id===item.id)&&(!('rotation'in item)||placed.layoutVersion!==item.layoutVersion)){
      if(undoing)lastMove=null;else if('rotation'in item&&(placed.x!==item.x||placed.z!==item.z||placed.rotation!==item.rotation))lastMove={before:{...item},after:{...placed}};
      lastViewKey='';cancel();
    }
  }
  function setPan(value:boolean){pan=value;controls.querySelector('[data-build-pan]')?.setAttribute('aria-pressed',String(pan));controls.querySelector('[data-build-move]')?.setAttribute('aria-pressed',String(!pan));callbacks.cameraMode?.(pan);}
  controls.querySelector('[data-build-move]')!.addEventListener('click',()=>setPan(false));
  controls.querySelector('[data-build-pan]')!.addEventListener('click',()=>setPan(true));
  controls.querySelector('[data-build-view]')!.addEventListener('click',()=>{top=!top;const b=controls.querySelector('[data-build-view]')!;b.setAttribute('aria-pressed',String(top));b.textContent=top?'Сверху':'3D-вид';callbacks.cameraView?.(top);});
  controls.querySelector('[data-build-zoom-in]')!.addEventListener('click',()=>callbacks.zoom?.(1));
  controls.querySelector('[data-build-zoom-out]')!.addEventListener('click',()=>callbacks.zoom?.(-1));
  controls.querySelector('[data-build-snap]')!.addEventListener('click',()=>{snap=!snap;controls.querySelector('[data-build-snap]')?.setAttribute('aria-pressed',String(snap));lastCheckKey='';});
  function position(x:number,z:number,rotation:Rotation){if(!draft||draft.submitted)return;draft.rotation=rotation;const p=setTarget(x,z,true);if(p)callbacks.movePreview?.(p.x,p.z,p.rotation??rotation);}
  controls.querySelector('[data-build-reset]')!.addEventListener('click',()=>{if(origin)position(origin.x,origin.z,origin.rotation);});
  controls.querySelectorAll<HTMLButtonElement>('[data-nudge]').forEach(b=>b.onclick=()=>{if(!draft?.target||draft.item.sku===DOG_STAIRS)return;const [dx,dz]=b.dataset.nudge!.split(',').map(Number);position(draft.target.x+dx*.1,draft.target.z+dz*.1,draft.rotation);});
  controls.querySelector('[data-turn-left]')!.addEventListener('click',()=>turn(-1));
  controls.querySelector('[data-turn-right]')!.addEventListener('click',()=>turn(1));
  controls.querySelector('[data-place-cancel]')!.addEventListener('click',cancel);
  apply.addEventListener('click',submit);auto.addEventListener('click',()=>autoPlace());
  function hideCatalog(){invalidatePreviews();lastViewKey='';root.hidden=true;}
  root.querySelector('[data-furnish-close]')!.addEventListener('click',hideCatalog);
  tabs.forEach(button=>button.addEventListener('click',()=>{
    tab=button.dataset.tab as Tab;body.scrollTop=0;refresh();
  }));
  root.addEventListener('click',event=>{if(event.target===root)hideCatalog();});
  return {
    open(next:Tab='catalog'){tab=next;root.hidden=false;controls.hidden=true;
      if(draft){callbacks.cancel();draft=null;}refresh();},
    close(){hideCatalog();controls.hidden=true;if(draft){callbacks.cancel();draft=null;}},
    refresh,acknowledge,setTarget,
    tick(){if(!root.hidden && tab==='delivery')refresh();},
    isPlacing:()=>draft!==null,
    reposition(id:number){const item=callbacks.read()?.furnishing.placed.find(row=>row.id===id);if(!item)return;tab='placed';begin(item,item.rotation);},
    selectPlaced(id:number){
      const state=callbacks.read();
      if(!state)return;
      const item=state.furnishing.placed.find(row=>row.id===id);
      if(!item)return;
      tab='placed';this.open('placed');
      const selected=body.querySelector<HTMLElement>('.furnish-line[data-furniture-id="'+id+'"]');
      selected?.classList.add('furnish-selected');
      selected?.scrollIntoView({block:'nearest'});
    },
    reject(reason:string){if(!draft)return;draft.submitted=false;draft.pending=null;lastCheckKey='';lastTarget=null;
      apply.disabled=true;controls.dataset.valid='false';callbacks.preview(false);
      placeHint.textContent='🔴 '+reason+' · Выбери новое место';},
  };
}
