import {normalizeSalonStudioName,salonStudioName,salonStudioDenial,SALON_STUDIO_PRICE,SALON_RENT,SALON_LEADS,isSalonLead,salonLeadDenial,salonTrust,SALON_ROOM_PRICE,salonRoomDenial,SALON_EQUIPMENT,isSalonEquipment,salonEquipmentDenial,salonStockCap,salonStockPrice,salonEnergyCost,SALON_MATERIALS,isSalonMaterial,salonMaterial,salonStock,salonServiceDenial,salonDecisionDenial,salonReturnCase,salonRequiredUnits,SALON_CLIENTS,SALON_SERVICES,initialSalon,isSalonAction,isSalonClient,isSalonCustomer,isGeneratedSalonId,salonCustomerSpec,salonCustomerIds,salonSlots,salonClientRecord,salonBestResult,salonBefore,salonOutcome,salonBookingActive,salonScheduleDenial,syncSalonBookings,type SalonStep} from '../src/shared/salon';
import type {CharacterId,GameState} from '../src/shared/protocol';
import {gameMinutes} from '../src/shared/life';
import {addLedger,formatRub} from '../src/shared/economy';
import {practiceXP} from './education';
import {salonRequestDecision} from '../src/shared/salonInbox';
import {salonChoice,isSalonChoice} from '../src/shared/salonCases';
const fail=(reason:string)=>({ok:false as const,reason});
export function applySalon(source:GameState,role:CharacterId,cmd:Record<string,unknown>){
 if(role!=='alina')return fail('Рабочее место Алины');
 const s=structuredClone(source),p=s.salon??=initialSalon(),now=gameMinutes(s.clock);
 syncSalonBookings(s);
 let message='';
 const expense=(amount:number,label:string)=>{s.money-=amount;p.spent+=amount;addLedger(s,role,'expense','work',amount,label);};
 if(cmd.type==='salon_request'){
  if(cmd.sequence!==s.world.sequence[role]||typeof cmd.accept!=='boolean')return fail('Заявка уже изменилась');
  const reason=salonRequestDecision(s,role,cmd.client,cmd.accept);if(reason)return fail(reason);
  message=cmd.accept?'Контакт сохранён':'Заявка закрыта';
 }else if(cmd.type==='salon_expand'){
  if(cmd.sequence!==s.world.sequence[role])return fail('Предложение уже изменилось');
  const reason=salonStudioDenial(s,role);if(reason)return fail(reason);
  p.owned!.studioDay=s.clock.day;expense(SALON_STUDIO_PRICE,'Студия · расширение и оснащение');message='Собственная студия расширена! Больше записей и места для материалов.';
 }else if(cmd.type==='salon_rename'){
  if(cmd.sequence!==s.world.sequence[role])return fail('Название уже изменилось');
  if(!p.owned||s.world.places[role]!=='salon')return fail('Нужен собственный кабинет Алины');
  const name=normalizeSalonStudioName(cmd.name);if(!name)return fail('Название: от 2 до 32 букв, цифр, пробелов или знаков . & -');
  if(name===salonStudioName(p))return fail('Название уже установлено');
  p.owned.name=name;message='Новое название студии: '+name;
 }else if(cmd.type==='salon_acquire'){
  if(cmd.sequence!==s.world.sequence[role]||!isSalonLead(cmd.client))return fail('Предложение уже изменилось');
  const id=cmd.client,reason=salonLeadDenial(s,role,id);if(reason)return fail(reason);
  (p.leads??={})[id]=s.clock.day;const offer=SALON_LEADS[id];
  if(offer.price)expense(offer.price,'Студия · '+offer.label);
  message='Новая клиентка: '+SALON_CLIENTS[id].name+'. Можно согласовать запись.';
 }else if(cmd.type==='salon_buy_equipment'){
  if(cmd.sequence!==s.world.sequence[role]||!isSalonEquipment(cmd.equipment))return fail('Предложение уже изменилось');
  const id=cmd.equipment,reason=salonEquipmentDenial(s,role,id);if(reason)return fail(reason);
  (p.owned!.equipment??={})[id]=true;expense(SALON_EQUIPMENT[id].price,'Студия · '+SALON_EQUIPMENT[id].name);message='Установлено: '+SALON_EQUIPMENT[id].name;
 }else if(cmd.type==='salon_buy_room'){
  if(cmd.sequence!==s.world.sequence[role])return fail('Предложение уже изменилось');
  const reason=salonRoomDenial(s,role);if(reason)return fail(reason);
  p.owned={day:s.clock.day};expense(SALON_ROOM_PRICE,'Студия · выкуп оборудованного кабинета');message='У Алины теперь свой кабинет! Ежедневная аренда больше не нужна.';
 }else if(cmd.type==='salon_rent'){
  if(p.owned)return fail('Кабинет уже в собственности');
  if(p.rentDay===s.clock.day)return fail('Аренда уже оплачена');
  if(s.money<SALON_RENT)return fail('Не хватает денег');
  p.rentDay=s.clock.day;expense(SALON_RENT,'Аренда кресла · студия');message='Место оплачено на сегодня';
 }else if(cmd.type==='salon_stock'){
  if(cmd.sequence!==s.world.sequence[role])return fail('Покупка уже обработана');
  const m=cmd.material??'basic';if(!isSalonMaterial(m))return fail('Неизвестный материал');
  const spec=SALON_MATERIALS[m],stock=salonStock(p,m),price=salonStockPrice(p,m);
  if(stock+3>salonStockCap(p,m)||s.money<price)return fail('Нет места или недостаточно денег');
  if(m==='basic')p.stock+=3;else (p.materials??={})[m]=stock+3;
  s.world.sequence[role]++;expense(price,spec.name+' · 3 набора');message='Материалы пополнены';
 }else if(cmd.type==='salon_book'){
  if(!isSalonCustomer(p,cmd.client)||!isSalonAction(cmd.service)||typeof cmd.at!=='number'||!salonSlots(now).includes(cmd.at))return fail('Выбери клиентку, услугу и время');
  const need=salonScheduleDenial(s,cmd.client,cmd.at);if(need)return fail(need);
  const client=salonCustomerSpec(p,cmd.client);
  const qualification=salonServiceDenial(s,cmd.client,cmd.service);if(qualification)return fail(qualification);
  const entry={client:cmd.client,service:cmd.service,at:cmd.at};
  if(salonBookingActive(s)){(p.queue??=[]).push(entry);p.queue.sort((a,b)=>a.at-b.at);}else p.booking=entry;
  message='Запись сохранена: '+client.name;
 }else if(cmd.type==='salon_decision'){
  const b=p.booking;
  if(cmd.sequence!==s.world.sequence[role]||!b||cmd.client!==b.client||cmd.at!==b.at)return fail('Запись уже изменилась');
  const reason=salonDecisionDenial(s,role,cmd.choice);if(reason)return fail(reason);
  if(!isSalonChoice(cmd.choice))return fail('Неизвестный вариант');
  const kind=salonReturnCase(p,b);if(kind)b.returnCase=kind;b.decision=cmd.choice;message='Решение согласовано: '+salonChoice(b.client,b.decision,b.returnCase,b.service,p)!.title;
 }else if(cmd.type==='salon_cancel'){
  if(p.owned){
   if(cmd.sequence!==s.world.sequence[role]||!isSalonCustomer(p,cmd.client)||typeof cmd.at!=='number')return fail('Запись уже изменилась');
   if(p.booking?.client===cmd.client&&p.booking.at===cmd.at){const used=p.booking.phase===2;delete p.booking;syncSalonBookings(s);message=used?'Запись отменена. Использованные материалы не возвращаются.':'Запись отменена';}
   else{const i=p.queue?.findIndex(b=>b.client===cmd.client&&b.at===cmd.at)??-1;if(i<0)return fail('Нет записи');p.queue!.splice(i,1);if(!p.queue!.length)delete p.queue;message='Будущая запись отменена';}
  }else{if(!p.booking)return fail('Нет записи');const used=p.booking.phase===2;delete p.booking;message=used?'Запись отменена. Использованные материалы не возвращаются.':'Запись отменена';}
 }else return fail('Неизвестная операция');
 if(cmd.type!=='salon_stock')s.world.sequence[role]++;return {ok:true as const,state:s,message};
}
export function finishSalon(s:GameState,step:SalonStep){
 syncSalonBookings(s);
 const p=s.salon!,b=p.booking!,now=gameMinutes(s.clock),a=b.service;
 if(step==='salonWash'){if(isGeneratedSalonId(b.client))b.arrivalBefore=salonBefore(s,b.client);b.phase=1;b.startedDay=s.clock.day;return 'Подготовка завершена. Переходи к креслу.';}
 if(step!=='salonFinish'){const m=salonMaterial(a),left=salonStock(p,m)-salonRequiredUnits(b,p);if(m==='basic')p.stock=left;else (p.materials??={})[m]=left;b.phase=2;return 'Уход завершён. Осталась укладка и оценка результата.';}
 const result=salonOutcome(s,b.client,a);p.completed++;p.revenue+=result.pay;
 const completed={client:b.client,service:a,at:now,...result,...(b.decision===undefined?{}:{decision:b.decision,...(b.returnCase?{returnCase:b.returnCase}:{})})};
 // Keep one persistent record per customer, independent of the short UI journal.
 for(const id of salonCustomerIds(p)){
  const previous=salonClientRecord(p,id);
  if(previous)(p.clients??={})[id]=previous;
 }
 const previous=p.clients?.[b.client],delta=(result.quality>=80?8:result.quality>=65?2:-8)+(salonChoice(b.client,b.decision,b.returnCase,b.service,p)?.trust??0),trust=Math.max(0,Math.min(100,salonTrust(s,b.client)+delta));
 (p.clients??={})[b.client]={visits:(previous?.visits??0)+1,revenue:(previous?.revenue??0)+result.pay,last:completed,best:previous?salonBestResult(previous.best??previous.last,completed):completed,...(isSalonLead(b.client)||isGeneratedSalonId(b.client)?{trust}:{})};
 p.history.push(completed);p.history=p.history.slice(-20);
 const client=isSalonClient(b.client)?s.flagship.alina.clients?.[b.client]:undefined;if(client&&!isSalonLead(b.client))client.trust=trust;
 s.money+=result.pay;addLedger(s,'alina','income','work',result.pay,'Студия · '+salonCustomerSpec(p,b.client).name+' · '+SALON_SERVICES[a].name);
 practiceXP(s,'alina','salon:'+a,'practical',SALON_SERVICES[a].name,12,10);practiceXP(s,'alina','salon:client:'+b.client,'communication','Очная консультация',8,8);
 s.characters.alina.energy=Math.max(0,s.characters.alina.energy-salonEnergyCost(p));s.characters.alina.pose='idle';delete p.booking;syncSalonBookings(s);
 return SALON_SERVICES[a].name+' · '+result.quality+'% · '+formatRub(result.pay);
}
