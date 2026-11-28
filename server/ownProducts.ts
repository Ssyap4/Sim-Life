import {launchMarket} from '../src/shared/devMarket';
import {collectReviews,completeMarketUpdate,initialMarket,isFocus,FOCUS_LABELS} from '../src/shared/productMarket';
import {sequelDenial,type CustomProductId,productSpec,customProductRef,isProductPlatform,platformCost,productUpdateLimit,productUpdateWait,productUpdateCost,normalizeProductName,isProductId,productRef,productContractId,productNeeds,productDemand,productReview,type Product} from '../src/shared/ownProducts';
import type {CharacterId,GameState} from '../src/shared/protocol';
import {gameMinutes} from '../src/shared/life';
import {addLedger,formatRub} from '../src/shared/economy';
import {serviceAvailable} from '../src/shared/services';
import type {Project} from '../src/shared/flagship';
const deny=(reason:string)=>({ok:false as const,reason});
const nowOf=(s:GameState)=>gameMinutes(s.clock);
export function applyProduct(source:GameState,role:CharacterId,cmd:Record<string,unknown>){
 if(role!=='vlad'||!isProductId(cmd.idea))return deny('Продукт недоступен');
 if((source.world.places[role]!=='home'&&!(source.world.places[role]==='dev-studio'&&source.flagship.vlad.studio))||source.activeShifts[role]||source.careers.residents[role].shift)return deny('Нужен свободный домашний компьютер');
 const now=nowOf(source);
 if(source.world.places[role]!=='dev-studio'&&!serviceAvailable(source.billing,'internet',now))return deny('Нужен домашний интернет');
 const id=cmd.idea,spec=productSpec(id),s=structuredClone(source),p=s.flagship.vlad,products=p.products??={},item=products[id];
 const pay=(amount:number,label:string,product:Product)=>{s.money-=amount;product.invested+=amount;addLedger(s,'vlad','expense','work',amount,label+' · '+(product.name??spec.title));};
 const begin=(update=false,feature:0|1=0,focus:import('../src/shared/productMarket').UpdateFocus='stability')=>{p.project={id:p.nextId++,contract:productContractId(id,update,feature,focus),accepted:now,deadline:now+14400,scores:[],spent:0};};
 if(cmd.type==='product_create'){
  const custom=customProductRef(id),name=normalizeProductName(cmd.name);
  if(custom&&(custom.serial!==p.nextId||!name||custom.scale==='large'&&!p.studio?.expandedAt))return deny('Выбери название и доступный масштаб нового проекта');
  if(item||p.project)return deny('Сначала заверши активный проект; каждую идею можно выпустить только один раз');
  if((cmd.feature!==0&&cmd.feature!==1)||!spec.prices.some(n=>n===cmd.price))return deny('Выбери объём и цену');
  const needs=productNeeds(s.education.characters.vlad,p.completed,id,cmd.feature);
  if(needs.length)return deny(needs.join(' · '));
  if(cmd.platform!==undefined&&(!custom||!isProductPlatform(cmd.platform)))return deny('Выбери доступную платформу');
  if(cmd.predecessor!==undefined){const reason=sequelDenial(products,id,cmd.predecessor,now);if(reason)return deny(reason);}
  const platform=isProductPlatform(cmd.platform)?cmd.platform:'pc';
  const cost=spec.cost+(cmd.feature?spec.extra:0)+platformCost(id,platform);if(s.money<cost)return deny('Нужно '+formatRub(cost));
  const product:Product={...(custom?{name,platform,...(cmd.predecessor===undefined?{}:{predecessor:cmd.predecessor as CustomProductId})}:{}),feature:cmd.feature,price:cmd.price as number,status:'building',quality:0,version:0,invested:0,revenue:0,sales:0,publishedAt:0,lastDay:0,lastUpdateAt:0,lastSales:0,promoUntil:0,promotedAt:0,review:''};
  products[id]=product;pay(cost,'Разработка',product);begin(false,product.feature);
 }else{
  if(!item)return deny('Продукт не найден');
  if(productRef(p.project?.contract)?.idea===id)return deny('Сначала закончи разработку');
  if(cmd.type==='product_publish'){
   if(item.status!=='ready')return deny('Сборка ещё не готова или уже опубликована');
   if(customProductRef(id))item.launchMarket=launchMarket(products,id,Math.floor(now/1440));
   item.status='live';item.version=1;item.publishedAt=item.lastUpdateAt=now;item.lastDay=Math.floor(now/1440);item.review='Релиз опубликован. Первые отзывы после продаж.';
  }else if(cmd.type==='product_update'){
   if(p.project||item.status!=='live'||item.version>=productUpdateLimit(id)||now<item.lastUpdateAt+productUpdateWait(id,item))return deny('Обновление пока недоступно');
   const focus=cmd.focus===undefined?'stability':cmd.focus;if(!isFocus(focus))return deny('Выбери направление обновления');
   const cost=productUpdateCost(id,item,focus);if(s.money<cost)return deny('Для обновления нужно '+formatRub(cost));
   (item.market??=initialMarket()).pending=focus;pay(cost,'Обновление · '+FOCUS_LABELS[focus],item);begin(true,0,focus);
  }else if(cmd.type==='product_promote'){
   if(item.status!=='live'||item.promotedAt>=item.lastUpdateAt&&item.promotedAt!==0)return deny('Для этой версии продвижение уже использовано');
   if(s.money<900)return deny('Для продвижения нужно 900 ₽');
   pay(900,'Продвижение',item);item.promotedAt=Math.max(1,now);item.promoUntil=now+4320;
  }else if(cmd.type==='product_retire'){
   if(item.status!=='live')return deny('Продукт не продаётся');
   item.status='retired';item.lastSales=0;item.review='Снят с продажи. История сохранена.';
  }else return deny('Неизвестная операция');
 }
 s.revision++;return {ok:true as const,state:s,message:(products[id]?.name??spec.title)+' · изменения сохранены'};
}
export function cancelProduct(s:GameState,a:Project){
 const ref=productRef(a.contract);if(!ref)return false;
 const products=s.flagship.vlad.products!,p=products[ref.idea]!;
 if(ref.update){p.invested+=a.spent;if(p.market)delete p.market.pending;}else {const profile=s.flagship.vlad;profile.abandonedProductSpent=(profile.abandonedProductSpent??0)+p.invested+a.spent;delete products[ref.idea];}
 s.flagship.vlad.project=null;return true;
}
export function finishProduct(s:GameState,a:Project,quality:number,now:number){
 const ref=productRef(a.contract);if(!ref)return;
 const p=s.flagship.vlad.products![ref.idea]!;
 p.invested+=a.spent;
 if(ref.update){p.quality=Math.min(100,Math.max(p.quality,Math.round((p.quality+quality)/2)+3));p.version++;p.lastUpdateAt=now;p.promoUntil=0;const result=completeMarketUpdate(p,quality);p.review=productReview(p)+' · Учтено пожеланий: '+result.resolved;}
 else {p.quality=quality;p.status='ready';p.review='Сборка готова к публикации.';}
 s.flagship.vlad.project=null;
 return (p.name??productSpec(ref.idea).title)+' · '+(ref.update?'обновление выпущено':'сборка готова, опубликуй её в Dev Studio')+' · качество '+p.quality+'%';
}
// Daily sales are processed exactly once in the same persisted clock transaction.
// There is no wall-clock income while the household is offline.
export function settleProductSales(s:GameState){
 const day=Math.floor(nowOf(s)/1440),messages:string[]=[];
 for(const [id,p] of Object.entries(s.flagship.vlad.products??{})){
  if(!isProductId(id)||!p||p.status!=='live'||day<=p.lastDay)continue;
  let sold=0;
  const lastDemandDay=Math.floor(p.lastUpdateAt/1440)+19;
  for(let d=Math.max(p.lastDay+1,Math.floor(p.publishedAt/1440)+1);d<=Math.min(day,lastDemandDay);d++){const units=productDemand(id,p,d);sold+=units;collectReviews(id,p,d,units);}
  p.lastDay=day;p.lastSales=sold;
  if(sold){const income=sold*p.price;p.sales+=sold;p.revenue+=income;s.money+=income;addLedger(s,'vlad','income','work',income,'Продажи · '+(p.name??productSpec(id).title));p.review=productReview(p);messages.push((p.name??productSpec(id).title)+' · '+sold+' продаж · '+formatRub(income));}
  else p.review=p.sales?'Новых покупок нет. Спрос постепенно исчерпывается.':'Пока нет покупок. Проверь качество и спрос.';
  s.revision++;
 }
 return messages;
}
