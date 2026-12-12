import {townLabel} from './townLife137';
import type {GameState} from './protocol';
import {npcWorkDay,npcWorkAt,NPC_JOBS} from './npcWork135';
import {npcHomeDish,npcHomeMenu,npcGrillDish,domesticPrepMode,NPC_HOME_MENUS,NPC_GRILL_MENUS,residentialMealRecipe,RESIDENTIAL_MEAL_SECONDS,type ResidentialMealItem,type DomesticPrepMode} from './npcDomestic135';
import {RECIPES,type RecipeId} from './food';
import {contactProfile,residentialHomeOccupied,isCloseContactId,recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {residentialPlan,residentialPlace,residentialSpawn,residentialVisitorSeats,residentialRoute,residentialContact,isResidentialPlace,type ResidentialPlan} from './residentialHomes';
import {sampleWalk,segmentIsClear,pointIsClear,type WalkRoute} from '../game/navigation';

// A visit is hospitality, not a restaurant purchase. No household money is charged.
export const RESIDENTIAL_DRINKS={water:{name:'Вода',price:0,seconds:30,energy:0,comfort:3,mood:1},tea:{name:'Чай',price:0,seconds:45,energy:2,comfort:5,mood:3},coffee:{name:'Кофе',price:0,seconds:50,energy:8,comfort:3,mood:3}} as const;
export type ResidentialDrink=keyof typeof RESIDENTIAL_DRINKS;
export const isResidentialDrink=(v:unknown):v is ResidentialDrink=>typeof v==='string'&&Object.hasOwn(RESIDENTIAL_DRINKS,v);

export const RESIDENTIAL_TV={broadcast:'Новости и вечерний эфир',travel:'Путешествия',tech:'Технологии',cooking:'Кулинарное шоу',pets:'Передача о животных',comedy:'Комедия',crime:'Детектив',concert:'Музыкальный концерт'} as const;
export type ResidentialTvProgram=keyof typeof RESIDENTIAL_TV;
const TV_PREFERENCES:Record<CloseContactId,readonly ResidentialTvProgram[]>={kuzya:['tech','travel','comedy'],yura:['broadcast','concert','crime'],vityok:['comedy','concert','travel'],vanya:['crime','comedy','travel'],alisa:['comedy','travel','cooking'],alinaMom:['cooking','pets','crime'],ksyusha:['travel','concert','comedy'],sonya:['crime','travel','pets']};
export const residentialPrograms=(id:CloseContactId)=>TV_PREFERENCES[id];
export type ResidentialTv={program:ResidentialTvProgram;by:'vlad'|'alina';startedAt:number};
export const RESIDENTIAL_TV_MINUTES=45;
export type ResidentialHostMeal={recipe:RecipeId;startedAt:number;until:number;served:('vlad'|'alina')[];completed:('vlad'|'alina')[]};
export type ResidentialBarbecue={recipe:RecipeId;startedAt:number;returnAt:number};
export type ResidentialPreparationItem='tea'|'coffee'|ResidentialMealItem;
export type ResidentialPreparation={role:'vlad'|'alina';item:ResidentialPreparationItem;startedAt:number;atCounter:number;returnAt:number;serveAt:number;cancelled?:true};
export type ResidentialGathering={from:string;to:string;startedAt:number;preparation?:ResidentialPreparation;drinkUntil?:number;tv?:ResidentialTv;meal?:ResidentialHostMeal;barbecue?:ResidentialBarbecue};
export type ResidentialGatherings=Partial<Record<CloseContactId,ResidentialGathering>>;
export function validResidentialGatherings(value:unknown):value is ResidentialGatherings{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 return Object.entries(value).every(([id,g])=>{
  if(!isCloseContactId(id)||!g||typeof g!=='object'||!Object.keys(g).every(k=>['from','to','startedAt','drinkUntil','tv','meal','barbecue','preparation'].includes(k)))return false;
  const p=residentialPlan(residentialPlace(id));
  if(!validResidentialPreparation(id,g))return false;
  if(g.barbecue!==undefined){const b=g.barbecue;if(g.to!=='dining-1'||!b||typeof b!=='object'||!Object.keys(b).every(k=>['recipe','startedAt','returnAt'].includes(k))||!NPC_GRILL_MENUS[id]?.includes(b.recipe)||!p.sockets.some(s=>s.id==='grill')||!Number.isSafeInteger(b.startedAt)||b.startedAt<g.startedAt||b.returnAt!==b.startedAt+25)return false;}
  if(g.meal!==undefined){const m=g.meal;if(g.to!=='dining-1'||!m||typeof m!=='object'||!Object.keys(m).every(k=>['recipe','startedAt','until','served','completed'].includes(k))||!residentialMealRecipe('residentialMeal:'+m.recipe)||!(Object.values(NPC_HOME_MENUS[id]).some(menu=>menu.includes(m.recipe))||g.barbecue?.recipe===m.recipe&&m.startedAt>=g.barbecue.returnAt)||!Number.isSafeInteger(m.startedAt)||m.startedAt<g.startedAt||!Number.isSafeInteger(m.until)||m.until<=m.startedAt||m.until-m.startedAt>60||!Array.isArray(m.served)||m.served.length<1||m.served.length>2||new Set(m.served).size!==m.served.length||!m.served.every((r:unknown)=>r==='vlad'||r==='alina')||!Array.isArray(m.completed)||new Set(m.completed).size!==m.completed.length||!m.completed.every((r:unknown)=>m.served.includes(r)))return false;}
  return typeof g.from==='string'&&p.sockets.some(s=>s.id===g.from)&&['sofa-1','dining-1','terrace-1'].includes(g.to)&&p.sockets.some(s=>s.id===g.to)&&Number.isSafeInteger(g.startedAt)&&g.startedAt>=0&&(g.drinkUntil===undefined||Number.isSafeInteger(g.drinkUntil)&&g.drinkUntil>=g.startedAt)&&(g.tv===undefined||g.to==='sofa-1'&&g.tv&&typeof g.tv==='object'&&Object.keys(g.tv).every(k=>['program','by','startedAt'].includes(k))&&TV_PREFERENCES[id].includes(g.tv.program)&&['vlad','alina'].includes(g.tv.by)&&Number.isSafeInteger(g.tv.startedAt)&&g.tv.startedAt>=g.startedAt);
 });
}
export function residentialSeatAt(state:GameState,role:'vlad'|'alina'){
 const place=state.world.places[role],actor=state.characters[role];if(!isResidentialPlace(place)||actor.pose!=='sit')return;
 return residentialVisitorSeats(place).find(s=>Math.hypot(actor.x-s.approach.x,actor.z-s.approach.z)<.15);
}
export function residentialGathering(state:State,id:CloseContactId){return residentialHomeOccupied(state,id)?state.world.residentialGatherings?.[id]:undefined;}
export function joinResidentialGathering(state:GameState,role:'vlad'|'alina'){
 const place=state.world.places[role];if(!isResidentialPlace(place))return false;
 const seat=residentialSeatAt(state,role),id=residentialContact(place)!,other=role==='vlad'?'alina':'vlad';if(!seat)return false;
 const status=residentialOwnerStatus(state,id),pose=residentialOwnerPose(state,id),plan=residentialPlan(place);
 const to=seat.room==='living'?'sofa-1':seat.room==='kitchen'?'dining-1':'terrace-1';
 const existing=residentialGathering(state,id);
 if(existing?.to===to)return true;
 if(activeResidentialPreparation(state,id))return false;
 if(!existing&&status.step.socket===to&&pose?.seated===1){(state.world.residentialGatherings??={})[id]={from:to,to,startedAt:Math.floor(gameMinutes(state.clock))};return true;}
 if(existing&&state.world.places[other]===place&&residentialSeatAt(state,other)?.room===plan.sockets.find(s=>s.id===existing.to)?.room)return false;
 const from=plan.sockets.find(s=>s.id===status.step.socket);if(!from||!pose||pose.moving||from.action.includes('sit')&&pose.seated<.99)return false;
 (state.world.residentialGatherings??={})[id]={from:from.id,to,startedAt:Math.floor(gameMinutes(state.clock))};return true;
}
// Choose the nearest available seat next to the partner, with a proven route.
export function residentialSeatBesidePartner(state:GameState,role:'vlad'|'alina'){
 const place=state.world.places[role],other=role==='vlad'?'alina':'vlad';
 if(!isResidentialPlace(place)||state.world.places[other]!==place||residentialSeatAt(state,role))return;
 const partner=residentialSeatAt(state,other);if(!partner)return;
 const actor=state.characters[role];
 return residentialVisitorSeats(place).filter(s=>s.room===partner.room&&s.id!==partner.id)
 .sort((a,b)=>Math.hypot(a.position.x-partner.position.x,a.position.z-partner.position.z)-Math.hypot(b.position.x-partner.position.x,b.position.z-partner.position.z))
 .find(s=>residentialRoute(place,actor,s.approach)!==null);
}
export function residentialCompany(state:GameState,role:'vlad'|'alina'){
 const place=state.world.places[role];if(!isResidentialPlace(place))return;
 const id=residentialContact(place)!,seat=residentialSeatAt(state,role),other=role==='vlad'?'alina':'vlad';
 if(!seat||!residentialTalkReady(state,role,id))return;
 return {id,room:seat.room,together:state.world.places[other]===place&&residentialSeatAt(state,other)?.room===seat.room&&residentialTalkReady(state,other,id)};
}
export function residentialTv(state:GameState,id:CloseContactId,at=gameMinutes(state.clock)){
 const g=residentialGathering(state,id),tv=g?.tv;
 if(g?.to!=='sofa-1'||!tv||at>=tv.startedAt+RESIDENTIAL_TV_MINUTES)return;
 if(!(['vlad','alina'] as const).some(role=>state.world.places[role]===residentialPlace(id)&&residentialSeatAt(state,role)?.action.includes('television')))return;
 return tv;
}
export function setResidentialTv(state:GameState,role:'vlad'|'alina',program:unknown){
 const company=residentialCompany(state,role),seat=residentialSeatAt(state,role);
 if(!company||!seat?.action.includes('television'))return false;
 const g=residentialGathering(state,company.id);if(!g||g.to!=='sofa-1')return false;
 if(program==='off'){delete g.tv;return true;}
 if(!TV_PREFERENCES[company.id].includes(program as ResidentialTvProgram))return false;
 if(residentialTv(state,company.id))return false;
 g.tv={program:program as ResidentialTvProgram,by:role,startedAt:Math.floor(gameMinutes(state.clock))};return true;
}
export function clearResidentialTvIfEmpty(state:GameState,id:CloseContactId){
 const g=residentialGathering(state,id);if(g?.tv&&!residentialTv(state,id))delete g.tv;
}
export function creditResidentialTv(state:GameState,role:'vlad'|'alina'){
 const company=residentialCompany(state,role);if(!company||!residentialSeatAt(state,role)?.action.includes('television'))return false;
 const tv=residentialTv(state,company.id);if(!tv||gameMinutes(state.clock)-tv.startedAt<30)return false;
 const day=Math.floor(gameMinutes(state.clock)/1440),already=state.closeContacts?.bonds[company.id][role].memories?.some(m=>m.kind==='tv'&&Math.floor(m.at/1440)===day);
 if(already)return false;
 recordContactBond(state,company.id,role,'activity');recordContactMemory(state,company.id,role,'tv','В гостях · '+RESIDENTIAL_TV[tv.program]);
 const c=state.characters[role];c.fun=Math.min(100,c.fun+10);c.mood=Math.min(100,c.mood+4);return true;
}
export function creditResidentialCompany(state:GameState,role:'vlad'|'alina'){
 const company=residentialCompany(state,role);if(!company)return;
 const detail='В гостях · '+({living:'гостиная',kitchen:'за столом',yard:'терраса'} as Record<string,string>)[company.room];
 const day=Math.floor(gameMinutes(state.clock)/1440),already=state.closeContacts?.bonds[company.id][role].memories?.some(m=>m.kind==='residentialRest'&&Math.floor(m.at/1440)===day);
 if(already)return;
 recordContactBond(state,company.id,role,'activity');recordContactMemory(state,company.id,role,'residentialRest',detail);
 const c=state.characters[role];c.social=Math.min(100,c.social+(company.together?8:5));return true;
}

type RoutineKind='sleep'|'work'|'away'|'meal'|'cook'|'studio'|'rest'|'yard';
type Step={minute:number;kind:RoutineKind;socket?:string;label?:string;recipe?:RecipeId;prepMode?:DomesticPrepMode};
const step=(hour:number,kind:RoutineKind,socket?:string):Step=>({minute:Math.round(hour*60),kind,socket});
const sleep=(h:number)=>step(h,'sleep');
const work=(h:number)=>step(h,'work');
const away=(h:number)=>step(h,'away');
const meal=(h:number)=>step(h,'meal','dining-1');
const studio=(h:number)=>step(h,'studio','studio-seat');
const rest=(h:number)=>step(h,'rest','sofa-1');
const yard=(h:number)=>step(h,'yard','terrace-1');
const standing=(h:number)=>step(h,'studio','studio-work');
// Fictional game schedules, not statements about the real people.
// Seven simulated days form a repeatable work/rest cycle.
export const RESIDENTIAL_ROUTINES:Record<CloseContactId,readonly Step[]>={
 kuzya:[sleep(0),meal(7),work(8.5),meal(18),studio(18.5),yard(20),rest(21),sleep(23.5)],
 yura:[sleep(0),meal(6.75),work(8),meal(17.5),standing(18.25),yard(19.25),rest(20.5),sleep(22.5)],
 vityok:[sleep(0),meal(10.5),rest(11),away(13),yard(16),meal(19),studio(20),rest(22),sleep(23.75)],
 vanya:[sleep(0),meal(7.5),work(9),studio(18),meal(19),yard(20),rest(21.5),sleep(23.5)],
 alisa:[sleep(0),meal(8),studio(9),away(11),meal(15),rest(16),yard(18),studio(20),rest(21.5),sleep(23.5)],
 alinaMom:[sleep(0),meal(7),yard(8),away(10),meal(13),studio(14),yard(16),meal(18),rest(19),sleep(22)],
 ksyusha:[sleep(0),studio(8),meal(9),away(11),studio(16),meal(18),yard(19),rest(20),sleep(23)],
 sonya:[sleep(0),meal(8.5),studio(10),away(12),meal(15),yard(17),studio(18),rest(20),sleep(23)],
};
const labels:Record<RoutineKind,string>={sleep:'Спит',work:'На работе',away:'По своим делам',meal:'Дома · за столом',cook:'Дома · готовит',studio:'Дома · личные дела',rest:'Дома · отдыхает',yard:'Дома · во дворе'};
type Presence='asleep'|'away'|'busy'|'home';
type RoutineStatus={presence:Presence;label:string;step:Step;previous:Step;elapsed:number};
type State=Pick<GameState,'clock'|'guestVisits'|'pub'|'world'|'coffeehouse'|'characters'|'pubPlan'|'townLife'>;
// The new work calendar replaces the old placeholder absence. Ordinary
// domestic plans remain the fallback on free days. A single timeline drives pose and status.
const dayStepCache=new Map<string,readonly Step[]>();
export function residentialDaySteps(id:CloseContactId,day:number):readonly Step[]{
 const key=id+'/'+day,cached=dayStepCache.get(key);if(cached)return cached;
 const base=RESIDENTIAL_ROUTINES[id].map(s=>s.kind==='work'?{...s,kind:'studio' as const,socket:id==='yura'?'studio-work':'studio-seat'}:s.kind==='away'&&id!=='alinaMom'?{...s,kind:'rest' as const,socket:'sofa-1'}:s);
 const blocks=npcWorkDay(id,day);
 const result=new Map<number,Step>(base.filter(s=>!blocks.some(b=>s.minute>=b.start-b.travel&&s.minute<b.end+b.travel)).map(s=>[s.minute,s]));
 for(const b of blocks){
  const job=NPC_JOBS[b.job],begin=b.start-b.travel,end=b.end+b.travel;
  const put=(minute:number,kind:RoutineKind,label:string,socket?:string)=>result.set(minute,{minute,kind,label,socket});
  if(b.mode==='trip'){put(begin,'work','В командировке · '+job);continue;}
  if(b.mode==='onsite'){
   if(b.travel)put(begin,'work','Едет на работу');
   put(b.start,'work','На работе · '+job);
   if(b.breakStart!==undefined&&b.breakEnd!==undefined){put(b.breakStart,'work','Перерыв на работе');put(b.breakEnd,'work','На работе · '+job);}
   if(b.travel)put(b.end,'work','Возвращается с работы');
  }else{
   put(b.start,'studio',b.mode==='search'?'Дома · ищет подработку':'Дома · '+job,'studio-seat');
   if(b.breakStart!==undefined&&b.breakEnd!==undefined){put(b.breakStart,'meal','Дома · обеденный перерыв','dining-1');put(b.breakEnd,'studio','Дома · '+job,'studio-seat');}
  }
  if(end<1440&&!result.has(end)){const fallback=base.filter(s=>s.minute<=end).at(-1)!;result.set(end,{...fallback,minute:end});}
 }
 // Autonomous cooking is inserted only into an uninterrupted domestic interval.
 // If a resident comes home too late, the next existing meal may be leftovers.
 const snapshot=[...result.values()].sort((a,b)=>a.minute-b.minute);
 for(const [i,s] of snapshot.entries()){
  if(s.kind!=='meal')continue;
  const prior=snapshot[i-1],start=s.minute-25;
  const canCook=!!prior&&prior.minute<=start-12&&prior.kind!=='work'&&prior.kind!=='away'&&prior.kind!=='sleep'&&!blocks.some(b=>start<b.end+b.travel&&s.minute>b.start-b.travel);
  const grilled=canCook&&npcGrillDish(id,day,s.minute);
  const recipe=grilled||npcHomeDish(id,day,s.minute);
  result.set(s.minute,{...s,recipe,label:'Дома · ест: '+RECIPES[recipe].name});
  if(canCook){
   result.set(start,{minute:start,kind:'cook',socket:grilled?'grill':'cook-left',recipe,label:(grilled?'Во дворе · готовит на гриле: ':'Дома · готовит: ')+RECIPES[recipe].name});
  }
 }
 const ordered=[...result.values()].sort((a,b)=>a.minute-b.minute);
 if(dayStepCache.size>=64)dayStepCache.clear();
 dayStepCache.set(key,ordered);return ordered;
}
const stepsFor=residentialDaySteps;
export function residentialRoutine(id:CloseContactId,at:number):RoutineStatus{
 const day=Math.floor(Math.max(0,at)/1440)+1,minute=Math.max(0,at)%1440,steps=stepsFor(id,day);
 let i=steps.length-1;while(i>0&&steps[i].minute>minute)i--;
 const current=steps[i],previous=i?steps[i-1]:stepsFor(id,Math.max(1,day-1)).at(-1)!;
 const elapsed=minute-current.minute;
 if(current.kind==='cook'&&current.recipe&&current.socket!=='grill'){
  const mode=domesticPrepMode(current.recipe,elapsed),hot=domesticPrepMode(current.recipe,17)==='pan';
  if(mode==='pan')return {presence:'home',label:'Дома · готовит на плите: '+RECIPES[current.recipe].name,step:{...current,socket:'cook-right',prepMode:mode},previous:current,elapsed:elapsed-12};
  if(mode==='plate')return {presence:'home',label:'Дома · раскладывает по тарелкам',step:{...current,prepMode:mode},previous:hot?{...current,socket:'cook-right'}:current,elapsed:elapsed-21};
  return {presence:'home',label:current.label??labels.cook,step:{...current,prepMode:mode},previous,elapsed};
 }
 return {presence:current.kind==='sleep'?'asleep':current.kind==='work'||current.kind==='away'?'away':'home',label:current.label??labels[current.kind],step:current,previous,elapsed:minute-current.minute};
}
export function residentialOwnerStatus(state:State,id:CloseContactId,at=gameMinutes(state.clock)):RoutineStatus{
 const routine=residentialRoutine(id,at);
 // Existing guest sessions take precedence, so the owner isn't duplicated.
 const visits=state.guestVisits;
 if([...(visits?.items??[]),visits?.outing,visits?.secondOuting,...(state.pub?.guests??[]),...(state.coffeehouse?.guests??[])].some(v=>v?.contact===id&&at<v.endAt))
  return {...routine,presence:'busy',label:'На встрече'};
 const gathering=residentialGathering(state,id);
 if(gathering){
  const prep=activeResidentialPreparation(state,id,at);
  if(prep){const recipe=residentialMealRecipe(prep.item),name=recipe?RECIPES[recipe].name:prep.item==='tea'?'чай':'кофе';
   if(at<prep.returnAt)return {...routine,presence:'home',label:'Готовит '+name,step:{minute:0,kind:'cook',socket:'cook-right',recipe},previous:{minute:0,kind:'rest',socket:gathering.to},elapsed:Math.max(0,at-prep.startedAt)};
   return {...routine,presence:'home',label:'Несёт угощение гостям',step:{minute:0,kind:gathering.to==='dining-1'?'meal':gathering.to==='terrace-1'?'yard':'rest',socket:gathering.to},previous:{minute:0,kind:'cook',socket:'cook-right'},elapsed:at-prep.returnAt};
  }
  const bbq=gathering.barbecue;
  if(bbq&&at>=bbq.startedAt){
   if(at<bbq.returnAt)return {...routine,presence:'home',label:'Во дворе · готовит для гостей: '+RECIPES[bbq.recipe].name,step:{minute:0,kind:'cook',socket:'grill',recipe:bbq.recipe},previous:{minute:0,kind:'meal',socket:'dining-1'},elapsed:at-bbq.startedAt};
   return {...routine,presence:'home',label:gathering.meal&&at<gathering.meal.until?'Дома · угощает гостей: '+RECIPES[gathering.meal.recipe].name:'Дома · приготовил '+RECIPES[bbq.recipe].name,step:{minute:0,kind:'meal',socket:'dining-1'},previous:{minute:0,kind:'cook',socket:'grill'},elapsed:at-bbq.returnAt};
  }
  const kind=gathering.to==='dining-1'?'meal':gathering.to==='terrace-1'?'yard':'rest';
  return {...routine,presence:'home',label:gathering.meal&&at<gathering.meal.until?'Дома · угощает гостей: '+RECIPES[gathering.meal.recipe].name:'Дома · отдыхает с гостями',step:{minute:0,kind,socket:gathering.to},previous:{minute:0,kind:'rest',socket:gathering.from},elapsed:Math.max(0,at-gathering.startedAt)};
 }
 if(residentialHomeOccupied(state,id)&&routine.presence!=='home'){
  // Keep the host present until the last visitor leaves; resume the clock
  // schedule afterwards. Existing visits use no new persistent save fields.
  return {...routine,presence:'home',label:'Дома · принимает гостей',step:rest(0),previous:routine.previous,elapsed:routine.elapsed+20};
 }
 const town=townLabel(state,id,at);
 return town?{...routine,presence:'away',label:town}:routine;
}
export function residentialVisitDenial(state:GameState,role:'vlad'|'alina',id:CloseContactId){
 if(state.world.dogWalker===role)return 'Сначала верни Верделла домой';
 const visits=state.guestVisits;
 if([...(visits?.items??[]),visits?.outing,visits?.secondOuting,...(state.pub?.guests??[]),...(state.coffeehouse?.guests??[])].some(v=>v?.contact===id))return 'Хозяин сейчас на другой встрече';
 const status=residentialOwnerStatus(state,id);
 // Local work is flexible: a player who has reached the gate may visit.
 // The existing residential occupancy then holds the owner here, not at work.
 const work=npcWorkAt(id,gameMinutes(state.clock));
 return status.presence==='home'||status.presence==='away'&&work&&work.block.mode!=='trip'?undefined:status.label+' · зайди позже';
}
export function residentialTalkReady(state:GameState,role:'vlad'|'alina',id:CloseContactId){
 const place=residentialPlace(id),actor=state.characters[role];
 if(state.world.places[role]!==place||actor.pose==='sleep'||actor.pose==='work'||state.activeShifts[role]||state.careers.residents[role].shift)return false;
 const status=residentialOwnerStatus(state,id),pose=residentialOwnerPose(state,id);
 if(!pose||pose.moving)return false;
 const plan=residentialPlan(place),socket=plan.sockets.find(s=>s.id===status.step.socket);
 if(!socket||socket.action.includes('sit')&&pose.seated<.99)return false;
 // A seated resident is stored at the collision-safe approach; use their actual seat for dialogue distance.
 if(actor.pose==='sit'){
  const seat=residentialVisitorSeats(place).find(s=>Math.hypot(actor.x-s.approach.x,actor.z-s.approach.z)<.15);
  if(seat)return seat.room===socket.room&&Math.hypot(seat.position.x-pose.x,seat.position.z-pose.z)<=(seat.room==='kitchen'&&socket.id==='dining-1'?2.4:2.1);
 }
 return Math.hypot(actor.x-pose.x,actor.z-pose.z)<=1.65&&segmentIsClear(actor,socket.approach,plan.obstacles,plan.floor);
}

export function residentialHostChoices(state:GameState,role:'vlad'|'alina',id:CloseContactId){
 const place=residentialPlace(id),actor=state.characters[role],other=role==='vlad'?'alina':'vlad';
 const empty={ready:false,present:false,approach:undefined as {x:number;z:number}|undefined,seats:[] as ReturnType<typeof residentialVisitorSeats>};
 if(state.world.places[role]!==place||actor.pose==='sleep'||actor.pose==='work'||state.activeShifts[role]||state.careers.residents[role].shift)return empty;
 const pose=residentialOwnerPose(state,id),status=residentialOwnerStatus(state,id),plan=residentialPlan(place),socket=plan.sockets.find(s=>s.id===status.step.socket);
 if(!pose||!socket||status.presence!=='home')return empty;
 if(pose.moving||socket.action.includes('sit')&&pose.seated<.99)return {...empty,present:true};
 const ready=residentialTalkReady(state,role,id),mine=residentialSeatAt(state,role),occupied=residentialSeatAt(state,other);
 const seats:ReturnType<typeof residentialVisitorSeats>=[];
 if(!mine&&!activeResidentialPreparation(state,id))for(const room of ['living','kitchen','yard'] as const){
  const candidates=residentialVisitorSeats(place).filter(s=>s.room===room&&s.reservationKey!==occupied?.reservationKey)
   .sort((a,b)=>Math.hypot(a.approach.x-actor.x,a.approach.z-actor.z)-Math.hypot(b.approach.x-actor.x,b.approach.z-actor.z));
  const host=plan.sockets.find(s=>s.id===(room==='living'?'sofa-1':room==='kitchen'?'dining-1':'terrace-1'));
  const seat=candidates.find(s=>host&&Math.hypot(s.position.x-host.position.x,s.position.z-host.position.z)<=(room==='kitchen'?2.4:2.1)&&residentialRoute(place,actor,s.approach)!==null);if(seat)seats.push(seat);
 }
 let approach:{x:number;z:number}|undefined;
 if(!ready&&!mine){
  const candidates=[socket.approach,...[.9,1.25,1.5].flatMap(radius=>Array.from({length:8},(_,i)=>({x:pose.x+radius*Math.cos(i*Math.PI/4),z:pose.z+radius*Math.sin(i*Math.PI/4)})))];
  candidates.sort((a,b)=>Math.hypot(a.x-actor.x,a.z-actor.z)-Math.hypot(b.x-actor.x,b.z-actor.z));
  approach=candidates.find(p=>Math.hypot(p.x-pose.x,p.z-pose.z)>=.65&&pointIsClear(p,plan.obstacles,plan.floor)&&residentialTalkReady({...state,characters:{...state.characters,[role]:{...actor,...p,pose:'idle'}}},role,id)&&residentialRoute(place,actor,p)!==null);
 }
 return {ready,present:true,approach,seats};
}

export function residentialDomesticActivity(state:State,id:CloseContactId,at=gameMinutes(state.clock)){
 const prep=activeResidentialPreparation(state,id,at);
 if(prep){const socket=residentialPlan(residentialPlace(id)).sockets.find(s=>s.id==='cook-right')!,pose=residentialOwnerPose(state,id,at),recipe=residentialMealRecipe(prep.item);
  if(at>=prep.atCounter&&at<prep.returnAt&&pose&&!pose.moving)return {kind:'cook' as const,recipe,target:socket.position,mode:recipe?domesticPrepMode(recipe,at-prep.atCounter):'mix' as const,beverage:(prep.item==='tea'||prep.item==='coffee'?prep.item:undefined) as 'tea'|'coffee'|undefined};
  return;
 }
 const meal=residentialGathering(state,id)?.meal;
 if(meal&&at>=meal.startedAt&&at<meal.until&&residentialOwnerPose(state,id,at)?.seated===1)return {kind:'meal' as const,recipe:meal.recipe};
 const status=residentialOwnerStatus(state,id,at);if(status.presence!=='home'||!status.step.recipe)return;
 const pose=residentialOwnerPose(state,id,at);if(!pose||pose.moving)return;
 const socket=residentialPlan(residentialPlace(id)).sockets.find(s=>s.id===status.step.socket);if(!socket)return;
 if(status.step.kind==='cook'&&pose.seated===0)return {kind:'cook' as const,recipe:status.step.recipe,target:socket.position,mode:status.step.prepMode??domesticPrepMode(status.step.recipe,status.elapsed,socket.id==='grill')};
 if(status.step.kind==='meal'&&status.elapsed<30&&pose.seated>.99)return {kind:'meal' as const,recipe:status.step.recipe};
}
export function residentialOwnerLabel(state:State,id:CloseContactId){return contactProfile(id).name+' · '+residentialOwnerStatus(state,id).label;}
type Socket=ResidentialPlan['sockets'][number];
export type ResidentialOwnerPose={x:number;z:number;yaw:number;moving:boolean;seated:number;seatTop:number;sleeping:number};
const cache=new Map<string,{route:WalkRoute;length:number}>();
function routeFor(id:CloseContactId,from:Socket|undefined,to:Socket){
 const key=id+'/'+(from?.id??'gate')+'/'+to.id;
 const cached=cache.get(key);if(cached)return cached;
 const place=residentialPlace(id),start=from?.approach??residentialSpawn(place,'vlad');
 const path=residentialRoute(place,start,to.approach);
 if(!path)return;
 const length=path.reduce((sum,p,i)=>sum+Math.hypot(p.x-(path[i-1]??start).x,p.z-(path[i-1]??start).z),0);
 const value={route:{from:start,path},length};cache.set(key,value);return value;
}
const isSeat=(s:Socket)=>s.action.includes('sit');
const blend=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
function seatPose(s:Socket,t:number):ResidentialOwnerPose{
 return {x:s.approach.x+(s.position.x-s.approach.x)*t,z:s.approach.z+(s.position.z-s.approach.z)*t,yaw:s.action.some(a=>a==='cook'||a==='grill')?s.yaw+Math.PI:s.yaw,moving:false,seated:t,seatTop:s.position.y,sleeping:0};
}
export function residentialOwnerPose(state:State,id:CloseContactId,at=gameMinutes(state.clock)):ResidentialOwnerPose|null{
 const status=residentialOwnerStatus(state,id,at);
 if(status.presence!=='home')return null;
 const plan=residentialPlan(residentialPlace(id)),to=plan.sockets.find(s=>s.id===status.step.socket);
 if(!to)return null;
 const from=plan.sockets.find(s=>s.id===status.previous.socket);
 const rise=from&&isSeat(from)&&from.id!==to.id?1:0;
 if(from&&rise&&status.elapsed<1)return seatPose(from,blend(1-status.elapsed));
 if(from?.id===to.id)return seatPose(to,isSeat(to)?1:0);
 const route=routeFor(id,from,to);
 if(!route)return null;
 const elapsed=Math.max(0,status.elapsed-rise);
 const distance=elapsed*1.35/GAME_MINUTES_PER_REAL_SECOND;
 if(distance<route.length){
  const walk=sampleWalk(route.route,distance),p=walk.from,next=walk.path[0];
  return {x:p.x,z:p.z,yaw:next?Math.atan2(next.x-p.x,next.z-p.z):to.yaw,moving:!!next,seated:0,seatTop:0,sleeping:0};
 }
 const sit=isSeat(to)?blend(elapsed-route.length*GAME_MINUTES_PER_REAL_SECOND/1.35):0;
 return seatPose(to,sit);
}


export function activeResidentialPreparation(state:State,id:CloseContactId,at=gameMinutes(state.clock)){
 const p=residentialGathering(state,id)?.preparation;
 return p&&at<p.serveAt?p:undefined;
}
function preparationTimes(id:CloseContactId,to:string,item:ResidentialPreparationItem,startedAt:number){
 const plan=residentialPlan(residentialPlace(id)),seat=plan.sockets.find(s=>s.id===to),counter=plan.sockets.find(s=>s.id==='cook-right');
 if(!seat||!counter)return;
 const out=routeFor(id,seat,counter),back=routeFor(id,counter,seat);if(!out||!back)return;
 const atCounter=startedAt+1+Math.ceil(out.length*GAME_MINUTES_PER_REAL_SECOND/1.35);
 const returnAt=atCounter+(item==='tea'?9:item==='coffee'?12:20);
 const serveAt=returnAt+Math.ceil(back.length*GAME_MINUTES_PER_REAL_SECOND/1.35)+2;
 return {atCounter,returnAt,serveAt};
}
function validResidentialPreparation(id:CloseContactId,g:ResidentialGathering){
 const p=g.preparation;if(!p||typeof p!=='object'||Array.isArray(p))return p===undefined;
 if(!Object.keys(p).every(k=>['role','item','startedAt','atCounter','returnAt','serveAt','cancelled'].includes(k))||!['vlad','alina'].includes(p.role)||p.cancelled!==undefined&&p.cancelled!==true||!Number.isSafeInteger(p.startedAt)||p.startedAt<g.startedAt)return false;
 const recipe=residentialMealRecipe(p.item);
 if(p.item!=='tea'&&p.item!=='coffee'&&(!recipe||g.to!=='dining-1'||!Object.values(NPC_HOME_MENUS[id]).some(menu=>menu.includes(recipe))))return false;
 const t=preparationTimes(id,g.to,p.item,p.startedAt);
 return !!t&&t.atCounter===p.atCounter&&t.returnAt===p.returnAt&&t.serveAt===p.serveAt;
}
export function startResidentialPreparation(state:GameState,role:'vlad'|'alina',item:unknown){
 const company=residentialCompany(state,role);if(!company)return;
 const id=company.id,g=residentialGathering(state,id),at=Math.floor(gameMinutes(state.clock));if(!g||activeResidentialPreparation(state,id)||g.drinkUntil&&at<g.drinkUntil||g.meal&&at<g.meal.until||g.barbecue&&at<g.barbecue.returnAt)return;
 const recipe=residentialMealRecipe(item);
 if(item!=='tea'&&item!=='coffee'&&(!recipe||residentialMealDenial(state,role,item)))return;
 if(recipe&&g.barbecue?.recipe===recipe&&at>=g.barbecue.returnAt)return;
 const times=preparationTimes(id,g.to,item as ResidentialPreparationItem,at);if(!times)return;
 const p:ResidentialPreparation={role,item:item as ResidentialPreparationItem,startedAt:at,...times};
 g.from=g.to;g.preparation=p;return p;
}
export function finishResidentialPreparation(state:GameState,role:'vlad'|'alina',item:unknown,startedAt:number){
 const id=residentialContact(state.world.places[role]);if(!id)return false;
 const g=residentialGathering(state,id),p=g?.preparation;
 if(!g||!p||p.cancelled||p.role!==role||p.item!==item||p.startedAt!==startedAt||gameMinutes(state.clock)<p.serveAt||!residentialCompany(state,role))return false;
 delete g.preparation;g.from=g.to;return true;
}
export function cancelResidentialPreparation(state:GameState,role:'vlad'|'alina'){
 const id=residentialContact(state.world.places[role]);if(!id)return;
 const g=residentialGathering(state,id),p=g?.preparation;if(p?.role===role)p.cancelled=true;
}
export function residentialNeedsPreparation(state:GameState,role:'vlad'|'alina',item:unknown){
 if(item==='tea'||item==='coffee')return true;
 const recipe=residentialMealRecipe(item),id=residentialContact(state.world.places[role]),g=id&&residentialGathering(state,id),at=gameMinutes(state.clock);
 return !!recipe&&!(g&&g.meal&&at<g.meal.until&&g.meal.recipe===recipe)&&!(g&&g.barbecue?.recipe===recipe&&at>=g.barbecue.returnAt);
}

// Food is offered by the host, never withdrawn from the players' kitchen.
// The serving memory reserves one portion per guest per friend per simulated day,
// including interrupted servings, so leaving/re-entering cannot farm free food.
export function residentialMealMenu(state:GameState,role:'vlad'|'alina'){
 const id=residentialContact(state.world.places[role]);
 if(!id||residentialSeatAt(state,role)?.room!=='kitchen')return [];
 const at=gameMinutes(state.clock),g=residentialGathering(state,id),meal=g?.meal,bbq=g?.barbecue;
 const recipes=meal&&at<meal.until?[meal.recipe]:bbq&&at>=bbq.returnAt?[bbq.recipe,...npcHomeMenu(id,state.clock.minute)]:npcHomeMenu(id,state.clock.minute);
 return recipes.map(recipe=>({item:('residentialMeal:'+recipe) as ResidentialMealItem,recipe,name:RECIPES[recipe].name}));
}
export function residentialMealDenial(state:GameState,role:'vlad'|'alina',item:unknown){
 const recipe=residentialMealRecipe(item),company=residentialCompany(state,role);
 if(!recipe||company?.room!=='kitchen')return 'Сначала сядьте за стол вместе с хозяином';
 const g=residentialGathering(state,company.id),at=gameMinutes(state.clock);
 if(!g||g.to!=='dining-1')return 'Хозяин ещё не сел за стол';
 if(activeResidentialPreparation(state,company.id))return 'Хозяин готовит угощение';
 if(g.barbecue&&at<g.barbecue.returnAt)return 'Хозяин ещё готовит на гриле';
 if(g.drinkUntil&&at<g.drinkUntil)return 'Хозяин пока допивает напиток';
 if(!residentialMealMenu(state,role).some(m=>m.recipe===recipe))return 'Сегодня хозяин предлагает другие блюда';
 const used=state.closeContacts?.bonds[company.id][role].memories?.some(m=>m.kind==='residentialMeal'&&Math.floor(m.at/1440)===Math.floor(at/1440));
 if(used||g.meal&&at<g.meal.until&&g.meal.served.includes(role))return 'Сегодня хозяин уже угощал тебя едой';
}
export function serveResidentialMeal(state:GameState,role:'vlad'|'alina',item:unknown){
 if(residentialMealDenial(state,role,item))return;
 const recipe=residentialMealRecipe(item)!,id=residentialContact(state.world.places[role])!,g=residentialGathering(state,id)!;
 const at=Math.floor(gameMinutes(state.clock)),until=at+Math.ceil(RESIDENTIAL_MEAL_SECONDS*GAME_MINUTES_PER_REAL_SECOND);
 if(g.meal&&at<g.meal.until){g.meal.served.push(role);g.meal.until=Math.max(g.meal.until,until);}
 else g.meal={recipe,startedAt:at,until,served:[role],completed:[]};
 recordContactMemory(state,id,role,'residentialMeal',RECIPES[recipe].name);
 return {id,recipe,startedAt:at};
}
export function finishResidentialMeal(state:GameState,role:'vlad'|'alina',id:CloseContactId,recipe:RecipeId){
 if(state.world.places[role]!==residentialPlace(id)||residentialSeatAt(state,role)?.room!=='kitchen')return false;
 const meal=residentialGathering(state,id)?.meal;
 if(!meal||meal.recipe!==recipe||!meal.served.includes(role)||meal.completed.includes(role))return false;
 meal.completed.push(role);
 const actor=state.characters[role],dish=RECIPES[recipe];
 actor.hunger=Math.min(100,actor.hunger+dish.hunger);actor.mood=Math.min(100,actor.mood+dish.mood);actor.social=Math.min(100,actor.social+5);
 recordContactBond(state,id,role,'activity');
 return true;
}

export function residentialBarbecueOptions(state:GameState,role:'vlad'|'alina'){
 const id=residentialContact(state.world.places[role]);
 return id&&residentialSeatAt(state,role)?.room==='kitchen'?NPC_GRILL_MENUS[id]??[]:[];
}
export function canStartResidentialBarbecue(state:GameState,role:'vlad'|'alina',recipe:unknown){
 const company=residentialCompany(state,role);
 if(!company||company.room!=='kitchen'||!residentialBarbecueOptions(state,role).includes(recipe as RecipeId))return false;
 const g=residentialGathering(state,company.id),at=Math.floor(gameMinutes(state.clock));
 if(!g||g.to!=='dining-1'||activeResidentialPreparation(state,company.id)||g.barbecue||g.meal&&at<g.meal.until||g.drinkUntil&&at<g.drinkUntil)return false;
 const already=state.closeContacts?.bonds[company.id][role].memories?.some(m=>m.kind==='residentialMeal'&&Math.floor(m.at/1440)===Math.floor(at/1440));
 if(already)return false;
 return true;
}
export function startResidentialBarbecue(state:GameState,role:'vlad'|'alina',recipe:unknown){
 if(!canStartResidentialBarbecue(state,role,recipe))return false;
 const id=residentialContact(state.world.places[role])!,g=residentialGathering(state,id)!,at=Math.floor(gameMinutes(state.clock));
 g.barbecue={recipe:recipe as RecipeId,startedAt:at,returnAt:at+25};
 return true;
}
