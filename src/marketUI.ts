import {prependIcon,type UiIcon} from './uiIcons';
import {favoriteProduct,productTaste,favoriteRecipeIngredients} from './shared/tasteShopping';
import {favoriteFood} from './shared/foodTastes';
import {tasteButton,tasteLabel,tastePair,type TasteSubmit} from './foodTasteUI';
import {isGift,giftCount,pendingGifts,GIFT_LIMIT,FAMILY_GIFTS} from './shared/gifts';
import {HOLIDAY_GOODS,isHolidayGood,holidayOwned,pendingHoliday} from './shared/holidayDecor124';
import { serviceAvailable, SERVICE_MESSAGES } from './shared/services';
import { findMarketProducts } from './marketSearch';
import { clockMinutes } from './shared/locations';
import { DELIVERY_FEE } from './shared/locations';
import { GROCERIES, RECIPES, TAKEOUT, ingredientList, recipePortionCost, type TakeoutId } from './shared/food';
import { MARKET_PRODUCTS, MARKET_CATEGORIES, marketProduct, basketPrice, type BasketLine, type MarketCategory, type MarketProduct } from './shared/market';
import { formatRub } from './shared/economy';
import { PETS, PET_BOWL_CAPACITY, PET_FOOD_MAX_REFILLS } from './shared/pets';
import { GROCERY_DETAILS, TAKEOUT_DESCRIPTIONS, RECIPE_DESCRIPTIONS,
  FRIDGE_CAPACITY, CUPBOARD_CAPACITY, storageUsage, storageCanFit } from './shared/storageSpace';
import type { CharacterId,GameState } from './shared/protocol';
import { qualitySuffix } from './shared/foodQuality';
import { addReadyFood, readyFoodName, readyFoodRemaining, readyFoodTableUsage, TABLE_READY_CAPACITY } from './shared/readyFood';

import {plannedRecipeAccess,actionableCookingPlan,cookingShopping,harvestForecast,mealPlannerView,initialMealPlan,MAX_PLANNED_RECIPES,MAX_PLANNED_BATCHES,type MealPlanCommand} from './shared/mealPlanning';
import {recipeAvailability} from './shared/recipeAvailability';
import {COOKING_ORDER} from './shared/cookingProgression';
import {skillRank} from './shared/education';
import {CROPS} from './shared/garden';
import type {RecipeId} from './shared/food';
type Tab = 'shop' | 'cart' | 'stock' | 'ledger' | 'plan';
type Filter = 'all' | 'favorite' | 'partner' | 'ingredients' | MarketCategory;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
function button(text: string, action: () => void, className = '', disabled = false): HTMLButtonElement {
  const node = el('button', className, text);
  node.type = 'button';
  node.disabled = disabled;
  node.addEventListener('click', action);
  return node;
}
function owned(state: GameState, p: MarketProduct): number {
  if (p.kind === 'grocery') return state.pantry[p.stockKey as keyof GameState['pantry']];
  if (p.kind === 'takeout') return state.takeout[p.stockKey as keyof GameState['takeout']];
  if(p.kind==='holiday'&&isHolidayGood(p.stockKey))return holidayOwned(state,p.stockKey)+pendingHoliday(state,p.stockKey);
  if(p.kind==='gift'&&isGift(p.stockKey))return giftCount(state,p.stockKey)+pendingGifts(state,p.stockKey);
  return state.petFood[p.stockKey as keyof GameState['petFood']];
}
function limit(p: MarketProduct): number { return p.kind==='holiday'&&isHolidayGood(p.stockKey)?HOLIDAY_GOODS[p.stockKey].limit:p.kind === 'grocery' ? 99 : p.kind === 'takeout' ? 40 : p.kind==='gift'?GIFT_LIMIT:PET_FOOD_MAX_REFILLS; }

export function createMarketUI(
  root: HTMLElement,
  sendCheckout: (lines: BasketLine[]) => boolean,
  openMobile: () => void,
  onClose?: () => void,
  tastes?:{role:()=>CharacterId|null;submit:TasteSubmit},
  sendPlan?:(command:MealPlanCommand)=>boolean,
): { open: (household: GameState) => void; refresh: (household: GameState) => void;
     close: () => void; acknowledge: () => void; reject: () => void } {
  let state: GameState | null = null;
  let currentTab: Tab = 'shop';
  let category: Filter = 'all';
  let searchQuery = '';
  let planRecipe:RecipeId='omelette';
  let planNotice='';
  let stockSections=new Set<string>();
  let lastHouseholdView = '';
  let lastRole:CharacterId|null=null;
  const cart = new Map<string, number>();let pending=false;
  // Frequent position/need snapshots must not replace a touch target while
  // someone is tapping +, scrolling, or typing into the mobile catalogue.
  const householdView=(household:GameState)=>JSON.stringify([
    household.money,household.pantry,household.meals,household.takeout,
    household.petFood,household.petBowls,household.readyFood,household.ledger,household.gifts,household.familyLife?.decor,household.world.deliveries,
    mealPlannerView(household),
    household.billing,household.foodTastes?.vlad?.favorites,household.foodTastes?.alina?.favorites,tastes?.role(),Math.floor(clockMinutes(household.clock)/30),
  ]);
  function cartFit(id?:string,delta=0):boolean {
    if(!state)return false;
    const choices=new Map(cart);
    if(id)choices.set(id,(choices.get(id)??0)+delta);
    const petStock={...state.petFood};
    for(const [key,qty] of choices){const p=marketProduct(key);if(qty>0&&p?.kind==='pet'){const pet=p.stockKey as keyof GameState['petFood'];petStock[pet]+=p.quantity*qty;if(petStock[pet]>PET_FOOD_MAX_REFILLS)return false;}}
    const fits=(storage:'fridge'|'table')=>{
      const simulated={clock:state!.clock,pantry:{...state!.pantry},meals:{...state!.meals},
        takeout:{...state!.takeout},readyFood:state!.readyFood.map(batch=>({...batch}))};
      for(const [key,qty] of choices) {
        if(qty<=0)continue;
        const product=marketProduct(key);
        if(!product)continue;
        const amount=product.quantity*qty;
        if(product.kind==='grocery')simulated.pantry[product.stockKey as keyof GameState['pantry']]+=amount;
        if(product.kind==='takeout') {
          simulated.takeout[product.stockKey as keyof GameState['takeout']]+=amount;
          addReadyFood(simulated,'takeout',product.stockKey,amount,storage);
        }
      }
      return storageCanFit(state!,simulated).ok;
    };
    return fits('fridge') || fits('table');
  }
  const close = () => { root.hidden = true; root.replaceChildren(); onClose?.(); };
  function redraw(): void {
    if (!state || root.hidden) return;
    const role=tastes?.role()??null,partner=role==='vlad'?'alina':'vlad';
    if(lastRole!==role){lastRole=role;category='all';searchQuery='';}
    const missing=role?favoriteRecipeIngredients(state,role):new Set<string>();
    const oldScroll = root.querySelector<HTMLElement>('.market-scroll')?.scrollTop ?? 0;
    const oldFilterScroll=root.querySelector<HTMLElement>('.market-filters')?.scrollLeft??0;
    const activeSearch = root.querySelector<HTMLInputElement>('.market-search-input');
    const keepFocus = document.activeElement === activeSearch;
    const caret = keepFocus ? activeSearch?.selectionStart ?? searchQuery.length : 0;
    root.replaceChildren();
    const panel = el('div','market-card');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','Магазин и семейные запасы');
    const header = el('div','market-header');
    const title = el('div','market-title');
    title.append(el('strong','', '🛍️ Продукты и доставка'),
      el('small','', 'Семейный бюджет: '+formatRub(state.money)));
    header.append(title,button('✕',close,'market-close'));
    panel.append(header);
    const mobile = serviceAvailable(state.billing, 'mobile', clockMinutes(state.clock));
    if (!mobile) {
      const alert = el('div','market-service-alert');
      alert.append(el('small','',SERVICE_MESSAGES.mobile),button('Мобильная связь',openMobile,'billing-button'));
      panel.append(alert);
    }
    const tabs = el('div','market-tabs'+(sendPlan?' market-tabs-with-plan':''));
    for (const [tab,label] of [['shop','Каталог'],['cart','Корзина · '+[...cart.values()].reduce((a,b)=>a+b,0)],['stock','Запасы'],['ledger','История']] as const) {
      const b=button(label,()=>{currentTab=tab;redraw();root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:0});},'market-tab'+(currentTab===tab?' selected':''));b.dataset.marketTab=tab;b.setAttribute('aria-current',currentTab===tab?'page':'false');tabs.append(b);
    }
    if(sendPlan){const b=button('План еды',()=>{currentTab='plan';planNotice='';redraw();root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:0});},'market-tab'+(currentTab==='plan'?' selected':''));b.dataset.marketTab='plan';b.setAttribute('aria-current',currentTab==='plan'?'page':'false');tabs.append(b);}
    panel.append(tabs);
    const scroll = el('div','market-scroll');
    if (currentTab==='shop'||currentTab==='cart') {
      if(currentTab==='shop'){
      const filters = el('div','market-filters');
      const filtersArray: Array<[Filter,string]> = [['all','Все'],...(role?([['favorite','♥ Моё любимое'],['partner','♡ Любит партнёр'],['ingredients','Для любимых блюд']] as [Filter,string][]):[]),...Object.entries(MARKET_CATEGORIES) as Array<[MarketCategory,string]>];
      for (const [id,label] of filtersArray) {
        const tab=button(label,()=>{category=id;searchQuery='';redraw();root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:0});},'market-filter'+(category===id?' selected':''));
        const icons:Partial<Record<Filter,UiIcon>>={all:'bag',favorite:'heart',partner:'heart',ingredients:'book',dairy:'cup',bakery:'food',meat:'food',vegetables:'leaf',pantry:'bag',fruit:'leaf',fish:'food',grill:'food',drinks:'cup',sweets:'gift',takeout:'food',pets:'paw',gifts:'gift'};if(icons[id])prependIcon(tab,icons[id]!);tab.setAttribute('aria-pressed',String(category===id));filters.append(tab);
      }
      const searchBar = el('div','market-search');
      const searchLabel = el('label','market-search-label','🔎 Быстрый поиск продуктов');
      const input = el('input','market-search-input');
      input.type = 'search';
      input.name = 'product-search';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.placeholder = 'Молоко, хлеб, корм, пицца…';
      input.value = searchQuery;
      searchLabel.htmlFor = 'market-search-'+(root.id || 'store');
      input.id = searchLabel.htmlFor;
      const clear = button('×',()=>{
        searchQuery='';input.value='';updateResults();input.focus({preventScroll:true});
      },'market-search-clear',!searchQuery);
      clear.setAttribute('aria-label','Очистить поиск');
      searchBar.append(searchLabel,input,clear);
      const suggestions = el('div','market-suggestions');
      suggestions.setAttribute('aria-label','Быстрые варианты товаров');
      const counter = el('p','market-search-count');
      counter.setAttribute('role','status');
      counter.setAttribute('aria-live','polite');
      scroll.append(searchBar,suggestions,counter,filters);
      const caption = el('p','market-hint',
        'Продукты готовить дома выгоднее. Пицца и роллы доставляются готовыми и стоят заметно дороже.');
      scroll.append(caption);
      const used=storageUsage(state);
      scroll.append(el('div','market-capacity market-catalog-capacity',
        '🧊 Холодильник '+used.fridge+'/'+FRIDGE_CAPACITY+' · 🗄️ Полки '+used.cupboard+'/'+CUPBOARD_CAPACITY+
        ' · упаковка обычно занимает одну ячейку'));
      const grid = el('div','market-products');
      const renderProduct = (p:MarketProduct) => {
        const line = el('div','market-product');
        line.append(el('div','market-product-icon',p.emoji));
        const description=el('div','market-description');
        const taste=productTaste(p);
        description.append(el('strong','',p.name+(role&&taste?tasteLabel(state!,role,taste.kind,taste.item):'')),
          el('small','', p.kind==='gift'&&isGift(p.stockKey)?'Получено: '+giftCount(state!,p.stockKey)+' · в доставке: '+pendingGifts(state!,p.stockKey):'+'+p.quantity+' '+p.unit+' · дома: '+owned(state!,p)));
        const about=p.kind==='grocery' ? GROCERY_DETAILS[p.stockKey as keyof typeof GROCERY_DETAILS]
          : p.kind==='takeout' ? null : null;
        const detail=p.kind==='grocery' ? about?.description
          : p.kind==='holiday'?'Праздничные товары. После получения открой Праздники → Украшения дома.':p.kind==='gift' ? 'Подарок для любимого человека. После доставки забери у двери.' : p.kind==='takeout' ? TAKEOUT_DESCRIPTIONS[p.stockKey as keyof typeof TAKEOUT_DESCRIPTIONS]
          : 'Зоомагазин «Лапки» · доставка. Пачка корма: '+p.quantity+' насыпаний по 3 порции — всего '+(p.quantity*PET_BOWL_CAPACITY)+' кормлений.';
        description.append(el('small','market-product-about',detail??''),
          el('small','market-shelf',p.kind==='grocery'
            ? about?.area==='fridge'?'🧊 Холодильник':'🗄️ Кухонные полки'
            : p.kind==='holiday'?'🎄 Праздники':p.kind==='gift'?'🎁 Подарки':p.kind==='takeout'?'🧊 Готовое блюдо':'🐾 Запасы питомца'));
        const pricing=el('div','market-price',formatRub(p.price));
        description.append(pricing);
        if(role&&taste&&tastes)description.append(tasteButton(state!,role,taste.kind,taste.item,tastes.submit));
        if(p.kind==='grocery'&&missing.has(p.stockKey))description.append(el('small','market-taste-hint','Не хватает для любимого рецепта'));
        const stepper=el('div','market-stepper');
        const amount=cart.get(p.id)??0;
        stepper.append(
          button('−',()=>change(p.id,-1),'market-adjust',pending||amount===0),
          el('span','',String(amount)),
          button('+',()=>change(p.id,1),'market-adjust',
            pending||amount>=10 || owned(state!,p)+(amount+1)*p.quantity>limit(p) || !cartFit(p.id,1)));
        line.append(description,stepper);
        return line;
      };
      function updateResults() {
        const candidates=searchQuery.trim()?findMarketProducts(searchQuery):MARKET_PRODUCTS;
        const found=candidates.filter(p=>category==='all'||(category==='favorite'?!!role&&favoriteProduct(state!,role,p):category==='partner'?!!role&&favoriteProduct(state!,partner,p):category==='ingredients'?p.kind==='grocery'&&missing.has(p.stockKey):p.category===category));
        grid.replaceChildren(...found.map(renderProduct));
        counter.textContent=searchQuery.trim()
          ? 'Найдено товаров: '+found.length+(category==='all'?' · поиск по всем категориям':' · выбранный фильтр')
          : 'Товаров: '+found.length;
        clear.disabled = !searchQuery;
        suggestions.replaceChildren();
        if (searchQuery.trim() && found.length) {
          suggestions.append(el('span','market-suggestions-label','Быстрый выбор:'));
          for (const product of found.slice(0,5)) {
            suggestions.append(button(product.emoji+' '+product.name,()=>{
              searchQuery=product.name;
              input.value=searchQuery;
              updateResults();
              input.focus({preventScroll:true});
            },'market-search-suggestion'));
          }
        }
        scroll.querySelector('.market-search-empty')?.remove();
        if (!found.length) {
          grid.after(el('p','market-empty market-search-empty',
            category==='favorite'||category==='partner'?'Нет подходящих любимых товаров. Отметь сердечком готовую еду или кофе.':category==='ingredients'?'Для любимых рецептов сейчас нет недостающих продуктов.':'По запросу «'+searchQuery+'» ничего не найдено. Попробуй другое название.'));
        }
      }
      input.addEventListener('input',()=>{
        searchQuery=input.value;
        if(searchQuery.trim()&&!['favorite','partner','ingredients'].includes(category)){
          category='all';
          filters.querySelectorAll<HTMLButtonElement>('.market-filter').forEach((tab,i)=>{
            tab.classList.toggle('selected',i===0);tab.setAttribute('aria-pressed',String(i===0));
          });
        }
        updateResults();
      });
      scroll.append(grid);
      updateResults();
      }else{
        scroll.append(el('h3','market-subtitle','Проверь заказ перед оплатой'));
        if(!cart.size)scroll.append(el('p','market-empty','Корзина пуста. Добавь товары из каталога.'),button('К покупкам',()=>{currentTab='shop';redraw();},'market-recipe-order'));
        for(const [id,qty] of cart){const p=marketProduct(id);if(!p)continue;const row=el('div','market-product market-cart-row');row.dataset.cartProduct=id;const d=el('div','market-product-description');d.append(el('strong','',p.emoji+' '+p.name),el('small','',qty+' уп. · '+formatRub(p.price)+' за упаковку'),el('strong','market-price',formatRub(p.price*qty)));const stepper=el('div','market-stepper');stepper.append(button('−',()=>change(id,-1),'market-adjust',pending),el('span','',String(qty)),button('+',()=>change(id,1),'market-adjust',pending||qty>=10||owned(state!,p)+(qty+1)*p.quantity>limit(p)||!cartFit(id,1)));row.append(d,stepper);scroll.append(row);}
        if(cart.size)scroll.append(button('Продолжить покупки',()=>{currentTab='shop';redraw();},'market-recipe-order'),button('Очистить корзину',()=>{if(!pending){cart.clear();redraw();}},'market-recipe-order',pending));
      }
      const selected=[...cart.entries()].map(([id,quantity])=>({id,quantity}));
      const productsTotal = basketPrice(selected);
      const deliveryCost = selected.length ? DELIVERY_FEE : 0;
      const total = productsTotal + deliveryCost;
      const storageOkay=cartFit();
      const limitsOkay=selected.every(l=>{const p=marketProduct(l.id);return !!p&&owned(state!,p)+l.quantity*p.quantity<=limit(p);});
      const after={clock:state.clock,pantry:{...state.pantry},meals:{...state.meals},
        takeout:{...state.takeout},readyFood:state.readyFood.map(batch=>({...batch}))};
      for(const line of selected){
        const product=marketProduct(line.id)!;
        if(product.kind==='grocery')after.pantry[product.stockKey as keyof GameState['pantry']]+=product.quantity*line.quantity;
        if(product.kind==='takeout') {
          after.takeout[product.stockKey as keyof GameState['takeout']]+=product.quantity*line.quantity;
          addReadyFood(after,'takeout',product.stockKey,product.quantity*line.quantity,'table');
        }
      }
      const capacity=storageUsage(after);
      const footer=el('div','market-checkout'+(selected.length?'':' market-empty-cart'));
      const amounts=el('div','market-summary');
      amounts.append(
        el('small','market-summary-count',selected.length
          ? '🛍️ В корзине '+selected.reduce((n,l)=>n+l.quantity,0)+' уп. · '+formatRub(productsTotal)
          : 'Выбери товары'),
        el('strong','',selected.length ? 'К оплате: '+formatRub(total) : 'Корзина пока пуста'),
        el('small','market-delivery-line',selected.length
          ? '🚚 Доставка: '+formatRub(deliveryCost)
          : 'Список товаров пролистывается ниже'),
        el('small','market-checkout-extra',!limitsOkay?'Часть товаров превышает допустимый запас':!storageOkay ? 'Недостаточно мест для заказа' :
          total>state.money ? 'Не хватает '+formatRub(total-state.money) :
          'После покупки: '+formatRub(state.money-total)),
        el('small','market-checkout-capacity','🧊 '+capacity.fridge+'/'+FRIDGE_CAPACITY+' · 🗄️ '+capacity.cupboard+'/'+CUPBOARD_CAPACITY +
          ' · 🍽️ стол ' + readyFoodTableUsage(after) + '/' + TABLE_READY_CAPACITY));
      const sendBtn=button(currentTab==='shop'?'В корзину':pending?'Отправляем…':'Оформить доставку',()=>{
        if(currentTab==='shop'){currentTab='cart';redraw();root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:0});return;}
        if (!pending&&sendCheckout(selected)) {
          // Freeze submitted quantities across redraws until their receipt.
          pending=true;redraw();
        }
      },currentTab==='cart'?'market-order':'market-review',pending||selected.length===0 || currentTab==='cart'&&(total>state.money || !storageOkay || !limitsOkay || !mobile));
      if(currentTab==='cart')footer.classList.add('market-cart-checkout');
      footer.append(amounts,sendBtn);
      panel.append(scroll,footer);
    } else if(currentTab==='plan'&&sendPlan){
      const plan=state.mealPlan??initialMealPlan(), lines=plan.lines;
      const update=(recipe:RecipeId,batches:number)=>{planNotice='';sendPlan({type:'meal_plan_change',version:plan.version,recipe,batches});};
      scroll.append(el('h3','market-subtitle','Семейный план готовки'),el('p','market-hint','Общий список на двоих. Готовые приготовления отмечаются автоматически. Покупки — только с подтверждением.'));
      const picker=el('select','market-search-input');picker.setAttribute('aria-label','Выбрать рецепт');
      const ranks=(['vlad','alina'] as const).map(r=>skillRank(state!.education.characters[r].xp.cooking).level);
      scroll.append(el('div','market-capacity','Кулинария: Влад '+ranks[0]+' ур. · Алина '+ranks[1]+' ур.'));
      const cookLabel=(cooks:readonly CharacterId[])=>cooks.length===2?'Оба':cooks[0]==='vlad'?'Влад':cooks[0]==='alina'?'Алина':'Никто';
      const recipes=COOKING_ORDER;
      const actionable=actionableCookingPlan(state,lines);
      for(const id of recipes){const access=plannedRecipeAccess(state,id);const option=el('option','',RECIPES[id].name+' · ур. '+access.level+' · '+RECIPES[id].servings+' порц. · '+(access.holiday?cookLabel(access.cooks):'Праздник'));option.value=id;option.disabled=!access.allowed;picker.append(option);}
      if(picker.querySelector<HTMLOptionElement>('option[value="'+planRecipe+'"]')?.disabled)planRecipe=recipes.find(id=>plannedRecipeAccess(state!,id).allowed)??'omelette';
      picker.value=planRecipe;picker.addEventListener('change',()=>{planRecipe=picker.value as RecipeId;redraw();});
      const selected=lines.find(l=>l.recipe===planRecipe);
      const selectedAccess=plannedRecipeAccess(state,planRecipe);
      scroll.append(el('p','market-hint','Выбранное блюдо: уровень '+selectedAccess.level+' · может приготовить: '+cookLabel(selectedAccess.cooks)));
      scroll.append(picker,button('Добавить приготовление',()=>update(planRecipe,(selected?.batches??0)+1),'market-recipe-order',pending||!selectedAccess.allowed||!!selected&&selected.batches>=MAX_PLANNED_BATCHES||!selected&&lines.length>=MAX_PLANNED_RECIPES));
      for(const line of lines){
        const row=el('div','market-stock-row market-recipe meal-plan-recipe');
        row.append(el('strong','',RECIPES[line.recipe].name+' · '+line.batches*RECIPES[line.recipe].servings+' порц.'));
        const access=plannedRecipeAccess(state,line.recipe);
        row.append(el('small','','Уровень '+access.level+' · '+cookLabel(access.cooks)+(access.holiday?'':' · только в праздник')));
        const statuses=access.cooks.map(cook=>{const availability=recipeAvailability(state!,cook,line.recipe);return {cook,label:availability.available?'можно готовить сейчас':availability.reason};});
        if(statuses.length===2&&statuses[0].label===statuses[1].label)row.append(el('small','','Оба: '+statuses[0].label));
        else for(const status of statuses)row.append(el('small','',(status.cook==='vlad'?'Влад: ':'Алина: ')+status.label));
        const readyBatches=actionable.find(l=>l.recipe===line.recipe)?.batches??0;
        if(readyBatches<line.batches)row.append(el('small','','В закупку включено '+readyBatches+' из '+line.batches+' приготовлений: '+(!access.allowed?'рецепт пока недоступен':'не хватает свежего улова')));
        const step=el('div','market-stepper meal-plan-stepper');step.append(button('−',()=>update(line.recipe,line.batches-1),'market-adjust',pending),el('span','',String(line.batches)),button('+',()=>update(line.recipe,line.batches+1),'market-adjust',pending||!access.allowed||line.batches>=MAX_PLANNED_BATCHES));row.append(step);scroll.append(row);
      }
      const rows=cookingShopping(state,actionable,[...cart].map(([id,quantity])=>({id,quantity})));
      scroll.append(el('h3','market-subtitle','Список покупок'));
      for(const r of rows){
        const row=el('div','market-stock-row meal-plan-shopping');
        row.append(el('strong','',r.name),el('small','','Нужно '+r.required+' · дома '+r.stock+(r.inCart?' · корзина '+r.inCart:'')+(r.ordered?' · доставка '+r.ordered:'')),el('small',r.missing?'meal-plan-missing':'meal-plan-stock-ok',r.missing?'Не хватает '+r.missing+(r.add?' · упаковок '+r.add:'')+(r.uncovered?' · вне лимита '+r.uncovered:''):'Закупка не нужна'));
        scroll.append(row);
      }
      const total=rows.reduce((sum,r)=>sum+r.cost,0);
      if(rows.length)scroll.append(el('p','market-hint','Дополнительно: '+formatRub(total)+' без доставки'),button('Добавить недостающее в корзину',()=>{
        if(pending)return;
        const before=new Map(cart);for(const r of rows)if(r.add)cart.set('grocery:'+r.ingredient,(cart.get('grocery:'+r.ingredient)??0)+r.add);
        if(!cartFit()){cart.clear();for(const [id,n] of before)cart.set(id,n);planNotice='Недостаточно места. Уменьшите план или освободите запасы.';redraw();return;}
        currentTab='cart';redraw();root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:0});
      },'market-recipe-order',pending||!rows.some(r=>r.add)));
      if(planNotice)scroll.append(el('p','market-hint',planNotice));
      if(lines.length)scroll.append(button('Очистить общий план',()=>{if(confirm('Очистить общий план готовки?'))sendPlan({type:'meal_plan_clear',version:plan.version});},'market-recipe-order',pending));
      const forecast=harvestForecast(state,3*1440);
      if(state.garden?.installed){
        scroll.append(el('h3','market-subtitle','Теплица · ближайшие 3 дня'));
        if(!forecast.length)scroll.append(el('p','market-hint','Нет посадок.'));
        for(const r of forecast)scroll.append(el('div','market-stock-row',CROPS[r.crop].name+' · собрать '+r.ripe+' / ожидается '+r.expected+(r.conditional?' / при поливе '+r.conditional:'')));
        scroll.append(el('p','market-hint','Урожай не считается запасом до фактического сбора.'));
      }
      scroll.append(el('h3','market-subtitle','Съесть в первую очередь'));
      const now=clockMinutes(state.clock),soon=state.readyFood.filter(b=>b.expiresAt>now&&b.expiresAt-now<=720).sort((a,b)=>a.expiresAt-b.expiresAt);
      for(const b of soon)scroll.append(el('div','market-stock-row',readyFoodName(b.kind,b.item)+' · '+b.portions+' порц. · '+readyFoodRemaining(b.expiresAt,state.clock)));
      if(!soon.length)scroll.append(el('p','market-hint','Нет готовых блюд, срок которых истекает в ближайшие 12 часов.'));
      panel.append(scroll);
    } else if (currentTab==='stock') {
      const used=storageUsage(state);
      scroll.append(el('div','market-capacity','🧊 Холодильник '+used.fridge+'/'+FRIDGE_CAPACITY+' мест · 🗄️ Кухонные полки '+used.cupboard+'/'+CUPBOARD_CAPACITY+' мест'));
      const section=(id:string,title:string)=>{const box=el('details','market-stock-section');box.dataset.stockSection=id;box.open=stockSections.has(id);const label=el('summary','market-subtitle',title);box.append(label);box.addEventListener('toggle',()=>{if(!box.isConnected)return;if(box.open)stockSections.add(id);else stockSections.delete(id);});scroll.append(box);return box;};
      const gifts=section('gifts','🎁 Подарки');
      for(const [id,g] of Object.entries(FAMILY_GIFTS)){if(isGift(id))gifts.append(el('div','market-stock-row',g.emoji+' '+g.label+' · получено: '+giftCount(state,id)+' · в доставке: '+pendingGifts(state,id)));}
      const pantry=Object.entries(GROCERIES).filter(([id])=>state!.pantry[id as keyof GameState['pantry']]>0);
      const groceries=section('groceries','🥛 Продукты дома · '+pantry.length);
      if (!pantry.length) groceries.append(el('p','market-empty','Запасы пока пусты. Купи продукты в каталоге.'));
      for (const [id,p] of pantry) {
        groceries.append(el('div','market-stock-row',p.emoji+' '+p.name+' · '+state.pantry[id as keyof GameState['pantry']]+' '+p.unit+' · '+
          (GROCERY_DETAILS[id as keyof typeof GROCERY_DETAILS].area==='fridge'?'🧊':'🗄️')));
      }
      const fresh=section('fresh','🍲 Готовая еда · '+state.readyFood.length+' партий');
      for(const batch of [...state.readyFood].sort((a,b)=>a.expiresAt-b.expiresAt)) {
        fresh.append(el('div','market-stock-row',
          (batch.kind==='meal'?'🍳 ':'🍕 ')+readyFoodName(batch.kind,batch.item)+qualitySuffix(batch)+' · '+batch.portions+
          ' порц. · '+(batch.storage==='fridge'?'🧊 холодильник':'🍽️ стол')+' · '+readyFoodRemaining(batch.expiresAt,state.clock)));
      }
      const cooked=section('cooked','🍳 Приготовлено дома');
      const home=Object.entries(RECIPES).filter(([id])=>state!.meals[id as keyof GameState['meals']]>0);
      if (!home.length) cooked.append(el('p','market-empty','Ещё нет домашних блюд.'));
      for (const [id,p] of home) {
        cooked.append(el('div','market-stock-row',p.emoji+' '+p.name+' · '+state.meals[id as keyof GameState['meals']]+' порц.'));
      }
      const delivered=section('delivered','🍕 Еда с доставкой');
      const takeaway=Object.entries(TAKEOUT).filter(([id])=>state!.takeout[id as TakeoutId]>0);
      if (!takeaway.length) delivered.append(el('p','market-empty','Нет заказанной готовой еды.'));
      for (const [id,p] of takeaway) {
        delivered.append(el('div','market-stock-row',p.emoji+' '+p.name+' · '+state.takeout[id as TakeoutId]+' порц.'));
      }
      const pets=section('pets','🐾 Питомцы');
      for (const [id,p] of Object.entries(PETS)) {
        const petId = id as keyof GameState['petFood'];
        pets.append(el('div','market-stock-row',p.emoji+' '+p.foodName+' · '+state.petFood[petId]+
          ' насыпаний · миска: '+state.petBowls[petId]+'/'+PET_BOWL_CAPACITY+' порц.'));
      }
      const recipes=section('recipes','📖 Что приготовить · рецепты и продукты');
      for (const [id,p] of Object.entries(RECIPES).sort(([a],[b])=>role?Number(favoriteFood(state!,role,'meal',b))-Number(favoriteFood(state!,role,'meal',a)):0)) {
        const recipeId=id as keyof GameState['meals'];
        const need=ingredientList(recipeId);
        const missing=need.filter(([ing,count])=>state!.pantry[ing]<count);
        const possible=missing.length===0;
        const row=el('div','market-stock-row market-recipe');
        row.append(el('strong','',(possible?'✅ ':'◯ ')+p.name+(role?tasteLabel(state!,role,'meal',id):'')+' · ≈'+formatRub(recipePortionCost(recipeId))+'/порц.'),
          el('small','',RECIPE_DESCRIPTIONS[recipeId]));
        if(missing.length) {
          row.append(el('small','','Не хватает: '+missing.map(([ing,count])=>GROCERIES[ing].name+' ×'+(count-state!.pantry[ing])).join(', ')));
          row.append(button('🛒 Добавить недостающие продукты',()=>{
            if(pending)return;
            for(const [ingredient,count] of missing){
              const pack=GROCERIES[ingredient];
              const needed=Math.ceil((count-state!.pantry[ingredient])/pack.quantity);
              cart.set('grocery:'+ingredient,Math.min(10,(cart.get('grocery:'+ingredient)??0)+needed));
            }
            category='all';currentTab='shop';redraw();
          },'market-recipe-order'));
        }
        recipes.append(row);
      }
      panel.append(scroll);
    } else {
      scroll.append(el('p','market-hint','Последние 40 операций семейного бюджета. Доходы и покупки записываются на сервере.'));
      if (!state.ledger.length) scroll.append(el('p','market-empty','Покупок и заработка пока не было.'));
      for (const entry of [...state.ledger].reverse()) {
        const hour=Math.floor(entry.minute/60).toString().padStart(2,'0');
        const minute=(entry.minute%60).toString().padStart(2,'0');
        const row=el('div','market-ledger-row');
        const who={vlad:'Влад',alina:'Алина',family:'Семья'}[entry.actor];
        const details=el('div','market-ledger-description');
        details.append(el('strong','',entry.label),el('small','',who+' · день '+entry.day+' · '+hour+':'+minute));
        row.append(details,el('b',entry.kind==='income'?'market-positive':'market-negative',
          (entry.kind==='income'?'+':'−')+formatRub(entry.amount)));
        scroll.append(row);
      }
      panel.append(scroll);
    }
    root.append(panel);
    root.querySelector<HTMLElement>('.market-scroll')?.scrollTo({top:oldScroll});
    const strip=root.querySelector<HTMLElement>('.market-filters'),selected=strip?.querySelector<HTMLElement>('.selected');
    if(strip&&selected){strip.scrollLeft=oldFilterScroll;const bounds=strip.getBoundingClientRect(),item=selected.getBoundingClientRect();if(item.right>bounds.right)strip.scrollLeft+=item.right-bounds.right+8;else if(item.left<bounds.left)strip.scrollLeft-=bounds.left-item.left+8;}
    if(keepFocus && currentTab==='shop'){
      const field=root.querySelector<HTMLInputElement>('.market-search-input');
      field?.focus({preventScroll:true});
      field?.setSelectionRange(caret,caret);
    }
  }
  function change(id: string, difference: number): void {
    if(pending)return;
    const product=marketProduct(id);
    if (!product || !state) return;
    const current=cart.get(id)??0;
    const next=Math.max(0,Math.min(10,current+difference));
    if (difference>0&&owned(state,product)+next*product.quantity>limit(product)) return;
    if (!next) cart.delete(id); else cart.set(id,next);
    if(difference>0&&!cartFit()){if(current===0)cart.delete(id);else cart.set(id,current);return;}
    redraw();
  }
  return {
    open(household) {
      state=household;lastHouseholdView=householdView(household);
      searchQuery='';currentTab=pending?'cart':'shop';root.hidden=false;redraw();
    },
    refresh(household) {
      state=household;
      const view=householdView(household);
      if(view===lastHouseholdView)return;
      lastHouseholdView=view;redraw();
    },
    close,
    acknowledge() {if(!pending)return;pending=false;cart.clear();currentTab='shop';redraw();},
    reject() {if(!pending)return;pending=false;redraw();},
  };
}

export function showTakeoutChoices(container:HTMLElement,state:GameState,
  send:(id:TakeoutId)=>boolean, store?:(id:TakeoutId)=>boolean,role?:import('./shared/protocol').CharacterId,favorite?:import('./foodTasteUI').TasteSubmit):void {
  const available=Object.entries(TAKEOUT).filter(([id])=>
    state.readyFood.some(batch=>batch.kind==='takeout'&&batch.item===id&&
      batch.storage==='table'&&batch.portions>0&&batch.expiresAt>clockMinutes(state.clock)));
  if (!available.length) return;
  container.append(el('div','food-section-heading','🍕 Еда из доставки'));
  for (const [id,meal] of available) {
    const mealId=id as TakeoutId;
    const choice=button(meal.emoji+' '+meal.name+' · '+state.takeout[mealId]+' порц. · голод +'+meal.hunger+(role?tasteLabel(state,role,'takeout',mealId):''),
      ()=>send(mealId),'food-action');
    choice.title=TAKEOUT_DESCRIPTIONS[mealId];
    container.append(role&&favorite?tastePair(choice,tasteButton(state,role,'takeout',mealId,favorite)):choice);
    if(store){
      const move=button('🧊 Убрать 1 порцию в холодильник',()=>store(mealId),'food-action');
      container.append(move);
    }
  }
}
