import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initialState,type GameState} from '../../src/shared/protocol';
import {applyWorld,localActivity,validWorld} from '../locations';
import {stationById,approachFor} from '../../src/shared/locations';
import {gameMinutes,clockAt} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import {clientOutcome} from '../../src/shared/flagshipClients';
import {SALON_CASES,SALON_RETURN_CASES,salonCase,salonChoice} from '../../src/shared/salonCases';
import {normalizeSalonStudioName,salonStudioName,salonCareerProgress,salonBaseService,salonServiceDenial,SALON_SIGNATURE_BASE,salonExpanded,salonScheduleLimit,salonStudioProgress,SALON_STUDIO_PRICE,SALON_DEFAULT_STUDIO_NAME,SALON_RENTED_NAME,SALON_CLIENTS,SALON_SERVICES,SALON_MATERIALS,salonMaterial,salonStock,salonRequiredUnits,salonReturnCase,salonDecisionDenial,SALON_RENT,SALON_PACK,SALON_ROOM_PRICE,SALON_LEADS,isSalonLead,salonTrust,SALON_SCHEDULE_GAP,salonBookings,salonCurrentBooking,salonAvailableSlots,salonPlannedStock,SALON_EQUIPMENT,salonEquipment,salonStockCap,salonStockPrice,salonEnergyCost,salonRoomProgress,salonHasAccess,salonSlots,salonOutcome,salonDenial,salonClientNeed,salonClientRecord,salonPortfolio,salonReturnAdvice,salonBestResult,salonBefore,validSalon,type SalonClient} from '../../src/shared/salon';
import {planTask,evaluateTask} from '../tasks';
import {openServerFiles} from '../storage';

function fresh(){const s=initialState();s.money=100000;s.clock=clockAt(10*60);s.education.characters.alina.xp.practical=levelXP(4);s.education.characters.alina.xp.communication=levelXP(3);return s;}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function wash(s:GameState){return step(op(s,{type:'approach',place:'salon',station:'salon-wash'}),'salonWash');}
function studio(s:GameState){
 Object.assign(s.characters.alina,approachFor(stationById('home','family-car')!,'alina'));
 s=op(s,{type:'car_travel',place:'salon'});assert.ok(validWorld(s.world));assert.equal(s.world.carDriver,'alina');
 return op(s,{type:'approach',place:'salon',station:'salon-reception'});
}
test('Salon uses actual car route, rental, booked client, supplies, work duration, payment and return',()=>{
 for(const [key,c] of Object.entries(SALON_CLIENTS).slice(0,4)){
  const id=key as SalonClient,a=c.service,d=SALON_SERVICES[a];let s=fresh();
  assert.equal(applyWorld(s,'alina',{type:'travel',place:'salon'}).ok,false);
  Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
  assert.equal(applyWorld(s,'vlad',{type:'car_travel',place:'salon'}).ok,false);
  assert.equal(applyWorld(s,'alina',{type:'salon_rent'}).ok,false);
  s=studio(s);assert.ok(salonClientNeed(s,id));
  const book={type:'salon_book',client:id,service:a,at:salonSlots(gameMinutes(s.clock))[0]};
  assert.equal(applyWorld(s,'alina',book).ok,false);
  clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
  s=op(s,{type:'salon_rent'});assert.equal(s.money,100000-SALON_RENT);
  assert.equal(applyWorld(s,'alina',{type:'salon_rent'}).ok,false);
  const buy={type:'salon_stock',sequence:s.world.sequence.alina};
  s=op(s,buy);assert.equal(s.money,100000-SALON_RENT-SALON_PACK);
  assert.equal(applyWorld(s,'alina',buy).ok,false);
  s=op(s,book);assert.equal(applyWorld(s,'alina',book).ok,false);
  assert.equal(localActivity(s,'alina',a,'salon-chair').ok,false);
  s=op(s,{type:'approach',place:'salon',station:'salon-chair'});assert.ok(salonDenial(s,'alina',a));
  const initialMoney=s.money;s=wash(s);assert.equal(s.money,initialMoney);assert.equal(s.salon!.stock,3);assert.equal(s.salon!.booking!.phase,1);
  s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
  assert.equal(salonDenial(s,'alina',a),undefined);
  const command={type:'local_activity',station:'salon-chair',action:a} as const;
  assert.equal(planTask(command)?.durationMs,d.seconds*1000);
  assert.equal(planTask({...command,station:'salon-wash'}),null);
  const expected=salonOutcome(s,id,a),before=s.money,practice=s.education.characters.alina.xp.practical,communication=s.education.characters.alina.xp.communication;
  const trial=evaluateTask(s,'alina',command);assert.ok(trial.ok);assert.equal(s.money,before);assert.equal(s.salon!.stock,3);
  s=step(s,a);assert.equal(s.salon!.booking!.phase,2);assert.equal(s.money,before);assert.equal(s.salon!.stock,3-d.units);assert.equal(localActivity(s,'alina',a,'salon-chair').ok,false);s=step(s,'salonFinish');
  assert.equal(s.money,before+expected.pay);assert.equal(s.salon!.stock,3-d.units);assert.equal(s.salon!.completed,1);
  assert.equal(s.salon!.booking,undefined);assert.ok(validSalon(s.salon!));assert.equal(s.salon!.history[0].before,expected.before);assert.equal(s.salon!.history[0].after,expected.after);
  assert.ok(s.education.characters.alina.xp.practical>practice);assert.ok(s.education.characters.alina.xp.communication>communication);
  assert.equal(s.flagship.alina.completed,0);assert.equal(localActivity(s,'alina',a,'salon-chair').ok,false);
  assert.ok(salonClientNeed(s,id));
  s=op(s,{type:'approach',place:'salon',station:'salon-exit'});s=op(s,{type:'travel',place:'district',via:'salon-exit'});
  assert.equal(s.world.places.alina,'home');assert.equal(s.world.carDriver,undefined);
 }
});
test('Rental expiry, booking window, material capacity, personal skill and budget are enforced',()=>{
 let s=studio(fresh());const id='care-budget';clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
 const at=salonSlots(gameMinutes(s.clock))[0];
 assert.equal(applyWorld(s,'alina',{type:'salon_book',client:id,service:'salonCare',at}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'salon_book',client:id,service:'salonLight',at:-1}).ok,false);
 s.education.characters.alina.xp.practical=0;
 assert.equal(applyWorld(s,'alina',{type:'salon_book',client:id,service:'salonLight',at}).ok,false);
 s.education.characters.alina.xp.practical=levelXP(1);
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at});
 assert.ok(salonDenial(s,'alina','salonWash'));s=op(s,{type:'salon_rent'});assert.ok(salonDenial(s,'alina','salonWash'));
 for(let i=0;i<4;i++)s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});assert.equal(s.salon!.stock,12);
 assert.equal(applyWorld(s,'alina',{type:'salon_stock',sequence:s.world.sequence.alina}).ok,false);
 s.clock=clockAt(at+91);assert.ok(salonDenial(s,'alina','salonWash'));s.clock=clockAt(at+1440);assert.ok(salonDenial(s,'alina','salonWash'));
 s=op(s,{type:'salon_cancel'});assert.equal(s.salon!.booking,undefined);
});
test('Salon portfolio and repeat condition survive reload and appropriate service beats generic choice',()=>{
 let s=studio(fresh()),id='care-curly' as const;clientOutcome(s,'alina',id,gameMinutes(s.clock),90,8000,0,false,false);
 assert.ok(salonOutcome(s,id,'salonWave').quality>salonOutcome(s,id,'salonLight').quality);
 s=op(s,{type:'salon_rent'});s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
 s=op(s,{type:'salon_book',client:id,service:'salonWave',at:salonSlots(gameMinutes(s.clock))[0]});
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-072-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.salon!.booking!.client,id);assert.equal(s.salon!.stock,3);
 s=wash(s);files.save(s);s=files.load();assert.equal(s.salon!.booking!.phase,1);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,'salonWave');files.save(s);s=files.load();assert.equal(s.salon!.booking!.phase,2);assert.equal(s.salon!.stock,1);s=step(s,'salonFinish');files.save(s);s=files.load();
 assert.ok(salonBefore(s,id)>=SALON_CLIENTS[id].before);assert.equal(s.salon!.history.length,1);assert.ok(validSalon(s.salon!));
 s.clock=clockAt(gameMinutes(s.clock)+3*1440);assert.equal(salonClientNeed(s,id),undefined);
 const bad=structuredClone(s.salon!);bad.stock=-1;assert.equal(validSalon(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Interrupted care never pays or consumes twice; cancellation retains consumed stock and a new day closes an abandoned visit',()=>{
 let s=studio(fresh());const id='care-first';clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
 s=op(s,{type:'salon_rent'});s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});
 const before=s.money;
 assert.equal(localActivity(s,'alina','salonFinish','salon-chair').ok,false);
 s=wash(s);assert.equal(localActivity(s,'alina','salonWash','salon-wash').ok,false);
 s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
 const simulated=evaluateTask(s,'alina',{type:'local_activity',station:'salon-chair',action:'salonLight'});assert.ok(simulated.ok);
 assert.equal(s.salon!.stock,3);assert.equal(s.money,before);
 s=step(s,'salonLight');assert.equal(s.salon!.stock,2);assert.equal(s.money,before);
 const bad=structuredClone(s.salon!);bad.booking!.phase=3 as 2;assert.equal(validSalon(bad),false);
 s=op(s,{type:'approach',place:'salon',station:'salon-reception'});assert.equal(applyWorld(s,'alina',{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]}).ok,false);
 s=op(s,{type:'salon_cancel'});assert.equal(s.salon!.stock,2);assert.equal(s.money,before);assert.equal(s.salon!.completed,0);
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});s=wash(s);s.clock=clockAt(gameMinutes(s.clock)+1440);
 assert.ok(salonDenial(s,'alina','salonLight'));s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});assert.equal(s.salon!.booking!.phase,undefined);assert.equal(s.salon!.stock,2);
});

import {once} from 'node:events';
import WebSocket,{type RawData} from 'ws';
import {startServer} from '../server';
import type {CharacterId,ServerPacket} from '../../src/shared/protocol';
function next(ws:WebSocket,predicate:(m:ServerPacket)=>boolean){
 return new Promise<ServerPacket>((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.off('message',listener);reject(new Error('Salon network timeout'));},5000);
  function listener(raw:RawData){const m=JSON.parse(raw.toString()) as ServerPacket;if(!predicate(m))return;clearTimeout(timer);ws.off('message',listener);resolve(m);}
  ws.on('message',listener);
 });
}
async function enter(port:number,role:CharacterId,code:string){const ws=new WebSocket('ws://127.0.0.1:'+port+'/sync');await once(ws,'open');const ready=next(ws,m=>m.type==='ready');ws.send(JSON.stringify({type:'auth',role,code}));await ready;return ws;}
test('Actual network cancellation and completion settle materials and pay exactly once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-network-')),files=openServerFiles(dir);
 let s=studio(fresh());clientOutcome(s,'alina','care-first',gameMinutes(s.clock),90,5000,0,false,false);
 s=op(s,{type:'salon_rent'});s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
 s=op(s,{type:'salon_book',client:'care-first',service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});s=wash(s);
 s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s.autonomy={vlad:'off',alina:'off'};files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});const sockets:WebSocket[]=[];
 try{
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const decision={type:'salon_decision',client:'care-first',at:s.salon!.booking!.at,choice:0,sequence:s.world.sequence.alina};
  const cmd={type:'local_activity',station:'salon-chair',action:'salonLight'};
  const started=next(a,m=>m.type==='task_started'&&m.role==='alina');a.send(JSON.stringify(cmd));const startedPacket=await started;assert.equal(startedPacket.type,'task_started');
  const busyReject=next(a,m=>m.type==='error');a.send(JSON.stringify(decision));await busyReject;assert.equal(files.load().salon!.booking!.decision,undefined);
  const cancelled=next(a,m=>m.type==='task_ended'&&m.role==='alina'&&m.taskId===startedPacket.taskId);a.send(JSON.stringify({type:'cancel_task',taskId:startedPacket.taskId}));const ended=await cancelled;assert.equal(ended.type,'task_ended');assert.notEqual(ended.outcome,'completed');
  assert.equal(files.load().salon!.booking!.phase,1);assert.equal(files.load().salon!.stock,3);assert.equal(files.load().money,s.money);
  const choiceSync=next(v,m=>m.type==='snapshot'&&m.state.salon?.booking?.decision===0);a.send(JSON.stringify(decision));await choiceSync;
  const repeatReject=next(a,m=>m.type==='error');a.send(JSON.stringify(decision));await repeatReject;
  assert.equal(files.load().salon!.booking!.decision,0);assert.equal(files.load().salon!.stock,3);
  const second=next(a,m=>m.type==='task_started'&&m.role==='alina');
  a.send(JSON.stringify(cmd));const pending=await second;assert.ok(pending.type==='task_started');assert.equal(pending.arrivalGroup,-pending.taskId);
  v.send(JSON.stringify({type:'pair_arrival',taskId:pending.taskId,group:pending.arrivalGroup}));
  await new Promise(r=>setTimeout(r,2200));
  assert.equal(files.load().salon!.booking!.phase,1);assert.equal(files.load().salon!.stock,3);assert.equal(files.load().money,s.money);
  const synced=next(v,m=>m.type==='snapshot'&&m.state.salon?.booking?.phase===2);
  a.send(JSON.stringify({type:'pair_arrival',taskId:pending.taskId,group:pending.arrivalGroup}));await synced;
  assert.equal(files.load().salon!.stock,2);assert.equal(files.load().money,s.money);
  const finishing=next(a,m=>m.type==='task_started'&&m.role==='alina');a.send(JSON.stringify({...cmd,action:'salonFinish'}));
  const finish=await finishing;assert.ok(finish.type==='task_started');
  const done=next(v,m=>m.type==='snapshot'&&m.state.salon?.completed===1);
  a.send(JSON.stringify({type:'pair_arrival',taskId:finish.taskId,group:finish.arrivalGroup}));await done;
  const saved=files.load();assert.equal(saved.salon!.history[0].decision,0);assert.equal(saved.salon!.stock,2);assert.equal(saved.money,s.money+saved.salon!.history[0].pay);
  const reject=next(a,m=>m.type==='error');a.send(JSON.stringify({...cmd,action:'salonFinish'}));await reject;
  assert.equal(files.load().money,saved.money);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('Specialist services use distinct stocks, existing skills, client fit and exact settlement',()=>{
 for(const id of ['care-repeat','care-return','care-bridal','ref-friend'] as const){
  let s=studio(fresh());const a=SALON_CLIENTS[id].service,m=salonMaterial(a),d=SALON_SERVICES[a];clientOutcome(s,'alina',id,gameMinutes(s.clock),90,8000,0,false,false);
  const book={type:'salon_book',client:id,service:a,at:salonSlots(gameMinutes(s.clock))[0]};
  if(a!=='salonMoisture')assert.equal(applyWorld(s,'alina',book).ok,false);
  s.education.characters.alina.xp.attention=levelXP(3);
  s=op(s,{type:'salon_rent'});s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
  assert.equal(applyWorld(s,'alina',{type:'salon_stock',material:'forged',sequence:s.world.sequence.alina}).ok,false);
  s=op(s,book);assert.match(salonDenial(s,'alina','salonWash')??'',/материал/i);s=op(s,{type:'salon_cancel'});
  const beforeBuy=s.money,buy={type:'salon_stock',material:m,sequence:s.world.sequence.alina};s=op(s,buy);assert.equal(s.money,beforeBuy-SALON_MATERIALS[m].price);
  assert.equal(applyWorld(s,'alina',buy).ok,false);assert.equal(salonStock(s.salon,m),3);
  const stored=mkdtempSync(join(tmpdir(),'sim-salon-specialist-'));
  try{const files=openServerFiles(stored);files.save(s);s=files.load();assert.equal(salonStock(s.salon,m),3);}finally{rmSync(stored,{recursive:true,force:true});}
  s=op(s,book);s=wash(s);assert.equal(salonStock(s.salon,m),3);
  s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
  const expected=salonOutcome(s,id,a),before=s.money;assert.ok(expected.quality>=80);
  const bad=structuredClone(s.salon!);bad.materials={repair:7};assert.equal(validSalon(bad),false);
  s=step(s,a);assert.equal(salonStock(s.salon,m),3-d.units);assert.equal(s.salon!.stock,3);assert.equal(s.money,before);
  assert.equal(localActivity(s,'alina',a,'salon-chair').ok,false);
  s=step(s,'salonFinish');assert.equal(s.money,before+expected.pay);assert.equal(s.salon!.completed,1);assert.ok(validSalon(s.salon!));
 }
});

test('All 33 optional salon decisions respect client, time, skills, material requirements, trust and payment',()=>{
 for(const id of Object.keys(SALON_CASES) as SalonClient[]){
  for(const [index,c] of SALON_CASES[id].choices.entries()){
   let s=studio(fresh());s.education.characters.alina.xp.attention=levelXP(3);
   const a=SALON_CLIENTS[id].service,m=salonMaterial(a),d=SALON_SERVICES[a];
   if(isSalonLead(id))s.salon={rentDay:0,stock:0,history:[],completed:0,revenue:0,spent:0,owned:{day:1},leads:{[id]:1}};else clientOutcome(s,'alina',id,gameMinutes(s.clock),80,8000,0,false,false);
   if(!isSalonLead(id))s=op(s,{type:'salon_rent'});s=op(s,{type:'salon_stock',material:m,sequence:s.world.sequence.alina});
   s=op(s,{type:'salon_stock',material:m,sequence:s.world.sequence.alina});
   const at=salonSlots(gameMinutes(s.clock))[0];
   s=op(s,{type:'salon_book',client:id,service:a,at});
   const command=()=>({type:'salon_decision',client:id,at,choice:index,sequence:s.world.sequence.alina});
   assert.equal(applyWorld(s,'alina',command()).ok,false);
   s=wash(s);assert.equal(applyWorld(s,'alina',command()).ok,false);
   s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
   assert.equal(applyWorld(s,'vlad',command()).ok,false);
   for(const cmd of [{...command(),at:at+1},{...command(),client:'not-a-client'},{...command(),choice:-1},{...command(),choice:3},{...command(),choice:'1'},{...command(),sequence:-1}])assert.equal(applyWorld(s,'alina',cmd).ok,false);
   const malformed=structuredClone(s.salon!);malformed.booking!.decision=9;assert.equal(validSalon(malformed),false);
   if(c.extra){
    const shortage=structuredClone(s);if(m==='basic')shortage.salon!.stock=d.units;else shortage.salon!.materials![m]=d.units;
    assert.ok(salonDecisionDenial(shortage,'alina',index));assert.equal(applyWorld(shortage,'alina',command()).ok,false);
   }
   if(c.skill){const novice=structuredClone(s);novice.education.characters.alina.xp[c.skill.id]=0;assert.equal(applyWorld(novice,'alina',command()).ok,false);}
   const base=salonOutcome(s,id,a),before=s.money,stock=salonStock(s.salon,m),trust=salonTrust(s,id);
   const cmd=command();s=op(s,cmd);assert.equal(s.money,before);assert.equal(salonStock(s.salon,m),stock);
   assert.equal(s.salon!.booking!.decision,index);assert.ok(validSalon(s.salon!));assert.equal(salonRequiredUnits(s.salon!.booking!),d.units+c.extra);
   assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(applyWorld(s,'alina',command()).ok,false);
   const expected=salonOutcome(s,id,a);assert.equal(expected.quality,Math.min(100,base.quality+c.quality));assert.equal(expected.pay,base.pay-c.discount);
   const plan=evaluateTask(s,'alina',{type:'local_activity',station:'salon-chair',action:a});assert.ok(plan.ok);assert.equal(salonStock(s.salon,m),stock);
   const savedDir=mkdtempSync(join(tmpdir(),'sim-salon-choice-'));
   try{
    const files=openServerFiles(savedDir);files.save(s);s=files.load();assert.equal(s.salon!.booking!.decision,index);
    s=step(s,a);assert.equal(salonStock(s.salon,m),stock-d.units-c.extra);assert.equal(s.money,before);assert.equal(applyWorld(s,'alina',command()).ok,false);
    files.save(s);s=files.load();s=step(s,'salonFinish');assert.equal(s.money,before+expected.pay);
    assert.equal(s.salon!.history[0].decision,index);assert.equal(s.salon!.history[0].quality,expected.quality);assert.equal(s.salon!.history[0].after,expected.after);
    assert.equal(salonTrust(s,id),Math.min(100,trust+(expected.quality>=80?8:expected.quality>=65?2:-8)+c.trust));assert.equal(salonChoice(id,s.salon!.history[0].decision)?.response,c.response);
    assert.ok(validSalon(s.salon!));files.save(s);assert.equal(files.load().salon!.history[0].decision,index);
    const bad=structuredClone(s.salon!);bad.history[0].decision=-1;assert.equal(validSalon(bad),false);
   }finally{rmSync(savedDir,{recursive:true,force:true});}
  }
 }
});

test('Salon remembers repeat clients after the short journal rolls over and reloads',()=>{
 let s=studio(fresh());const ids=['care-first','care-budget','care-curly'] as const;
 for(const id of ids)clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
 function visit(id:typeof ids[number],day:number){
  s.clock=clockAt(day*1440+600);s.characters.alina.energy=100;s.characters.alina.hunger=100;
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
  s=op(s,{type:'salon_rent'});if(salonStock(s.salon,'basic')<2)s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
  s=op(s,{type:'salon_book',client:id,service:SALON_CLIENTS[id].service,at:salonSlots(gameMinutes(s.clock))[0]});
  s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,SALON_CLIENTS[id].service);s=step(s,'salonFinish');
 }
 visit('care-first',1);const first=salonClientRecord(s.salon,'care-first')!;
 for(let i=0;i<21;i++)visit(i%2?'care-budget':'care-curly',4+i*3);
 assert.equal(s.salon!.history.length,20);assert.ok(!s.salon!.history.some(r=>r.client==='care-first'));
 assert.deepEqual(salonClientRecord(s.salon,'care-first'),first);assert.equal(salonBefore(s,'care-first'),Math.max(SALON_CLIENTS['care-first'].before,first.last.after-12));
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-records-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.deepEqual(salonClientRecord(s.salon,'care-first'),first);
 visit('care-first',70);const again=salonClientRecord(s.salon,'care-first')!;assert.equal(again.visits,2);assert.equal(again.revenue,first.revenue+again.last.pay);assert.ok(salonClientNeed(s,'care-first'));
 assert.ok(validSalon(s.salon!));const bad=structuredClone(s.salon!);bad.clients!['care-first']!.last.client='care-budget';assert.equal(validSalon(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Owned salon room is earned through existing skills and real clients, not replayed or rented again',()=>{
 let s=studio(fresh());s.education.characters.alina.xp.organization=levelXP(2);
 const ids=['care-first','care-budget','care-curly'] as const;
 for(const id of ids)clientOutcome(s,'alina',id,gameMinutes(s.clock),100,5000,0,false,false);
 const buy=()=>({type:'salon_buy_room',sequence:s.world.sequence.alina});
 assert.equal(applyWorld(s,'alina',buy()).ok,false);
 for(let i=0;i<6;i++){
  const id=ids[i%3];s.clock=clockAt(i*1440+600);s.characters.alina.energy=100;s.characters.alina.hunger=100;
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});s=op(s,{type:'salon_rent'});
  if(salonStock(s.salon,'basic')<2)s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
  s=op(s,{type:'salon_book',client:id,service:SALON_CLIENTS[id].service,at:salonSlots(gameMinutes(s.clock))[0]});
  assert.equal(applyWorld(s,'alina',buy()).ok,false);
  s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,SALON_CLIENTS[id].service);s=step(s,'salonFinish');
 }
 s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
 assert.equal(salonRoomProgress(s).visits,6);assert.equal(salonRoomProgress(s).loyalClients,3);
 const low=structuredClone(s);low.money=SALON_ROOM_PRICE-1;assert.equal(applyWorld(low,'alina',buy()).ok,false);
 const wrong=structuredClone(s);wrong.education.characters.alina.xp.organization=0;assert.equal(applyWorld(wrong,'alina',buy()).ok,false);
 assert.equal(applyWorld(s,'vlad',buy()).ok,false);
 const money=s.money,spent=s.salon!.spent,cmd=buy();s=op(s,cmd);assert.equal(s.money,money-SALON_ROOM_PRICE);assert.equal(s.salon!.spent,spent+SALON_ROOM_PRICE);
 assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(applyWorld(s,'alina',buy()).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-room-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();s.clock=clockAt(gameMinutes(s.clock)+3*1440);assert.ok(salonHasAccess(s));
 assert.equal(applyWorld(s,'alina',{type:'salon_rent'}).ok,false);s=op(s,{type:'salon_book',client:'care-first',service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});
 if(salonStock(s.salon,'basic')<1)s=op(s,{type:'salon_stock',sequence:s.world.sequence.alina});
 s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,'salonLight');s=step(s,'salonFinish');assert.equal(s.salon!.completed,7);
 assert.ok(validSalon(s.salon!));const bad=structuredClone(s.salon!);bad.owned!.day=0;assert.equal(validSalon(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Owned room equipment purchases apply individual benefits without duplicate charges or bypassing bookings',()=>{
 let s=studio(fresh());s.education.characters.alina.xp.practical=levelXP(1);s.education.characters.alina.xp.communication=0;
 const id='care-first' as const;clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
 const buy=(equipment:string)=>({type:'salon_buy_equipment',equipment,sequence:s.world.sequence.alina});
 assert.equal(applyWorld(s,'alina',buy('diagnostic')).ok,false);
 s.salon={rentDay:0,stock:0,history:[],completed:0,revenue:0,spent:0,owned:{day:s.clock.day}};
 const ordinary=structuredClone(s),expected=salonOutcome(s,id,'salonLight');
 assert.equal(applyWorld(s,'alina',buy('forged')).ok,false);
 assert.equal(applyWorld(s,'vlad',buy('diagnostic')).ok,false);
 const low=structuredClone(s);low.money=SALON_EQUIPMENT.diagnostic.price-1;
 assert.equal(applyWorld(low,'alina',buy('diagnostic')).ok,false);
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});
 assert.equal(applyWorld(s,'alina',buy('diagnostic')).ok,false);s=op(s,{type:'salon_cancel',client:id,at:s.salon!.booking!.at,sequence:s.world.sequence.alina});
 for(const key of ['ergonomic','diagnostic','storage'] as const){
  const cmd=buy(key),money=s.money,spent=s.salon!.spent;s=op(s,cmd);
  assert.equal(s.money,money-SALON_EQUIPMENT[key].price);assert.equal(s.salon!.spent,spent+SALON_EQUIPMENT[key].price);
  assert.ok(salonEquipment(s.salon,key));assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(applyWorld(s,'alina',buy(key)).ok,false);
 }
 assert.equal(salonEnergyCost(s.salon),4);assert.equal(salonEnergyCost(ordinary.salon),7);
 const improved=salonOutcome(s,id,'salonLight');assert.equal(improved.quality,expected.quality+4);assert.ok(improved.after>=expected.after+3);
 for(const key of ['basic','moisture','color','repair'] as const){
  const cap=salonStockCap(s.salon,key);assert.equal(cap,SALON_MATERIALS[key].cap+3);
  assert.equal(salonStockPrice(s.salon,key),Math.round(SALON_MATERIALS[key].price*.9));
  for(let n=0;n<cap;n+=3){
   const before=s.money;s=op(s,{type:'salon_stock',material:key,sequence:s.world.sequence.alina});
   assert.equal(s.money,before-salonStockPrice(s.salon,key));
  }
  assert.equal(salonStock(s.salon,key),cap);
  assert.equal(applyWorld(s,'alina',{type:'salon_stock',material:key,sequence:s.world.sequence.alina}).ok,false);
 }
 assert.ok(validSalon(s.salon!));const bad=structuredClone(s.salon!);delete bad.owned!.equipment!.storage;assert.equal(validSalon(bad),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-equipment-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(salonEquipment(s.salon,'diagnostic'));
 s=op(s,{type:'salon_book',client:id,service:'salonLight',at:salonSlots(gameMinutes(s.clock))[0]});
 s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,'salonLight');
 const energy=s.characters.alina.energy,money=s.money,price=salonOutcome(s,id,'salonLight').pay;
 s=step(s,'salonFinish');assert.equal(s.characters.alina.energy,energy-4);assert.equal(s.money,money+price);
 assert.ok(validSalon(s.salon!));assert.equal(s.salon!.completed,1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Owned studio calendar protects four appointments, stock planning and chronological handoff',()=>{
 let s=studio(fresh());s.clock=clockAt(600);s.salon={rentDay:0,stock:12,history:[],completed:0,revenue:0,spent:0,owned:{day:1}};
 const ids=['care-first','care-budget','care-curly','care-repeat','care-bridal'] as const;
 for(const id of ids)clientOutcome(s,'alina',id,gameMinutes(s.clock),95,5000,0,false,false);
 const book=(id:typeof ids[number],at:number)=>({type:'salon_book',client:id,service:SALON_CLIENTS[id].service,at});
 const times=[660,840,1020,1980];assert.equal(times[1]-times[0],SALON_SCHEDULE_GAP);
 const money=s.money;
 s=op(s,book(ids[0],times[0]));assert.equal(applyWorld(s,'alina',book(ids[1],720)).ok,false);
 assert.equal(applyWorld(s,'alina',book(ids[0],times[1])).ok,false);
 assert.ok(!salonAvailableSlots(s,ids[1]).includes(720));
 s=op(s,book(ids[2],times[2]));s=op(s,book(ids[1],times[1]));s=op(s,book(ids[3],times[3]));
 assert.deepEqual(salonBookings(s).map(b=>b.at),times);assert.equal(s.money,money);
 assert.equal(salonPlannedStock(s,'basic'),4);assert.equal(salonPlannedStock(s,'moisture'),2);
 assert.equal(applyWorld(s,'alina',book(ids[4],2160)).ok,false);assert.ok(validSalon(s.salon!));
 const bad=structuredClone(s.salon!);bad.queue![0].at=700;assert.equal(validSalon(bad),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-calendar-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.deepEqual(salonBookings(s).map(b=>b.at),times);
 const cancel={type:'salon_cancel',client:ids[3],at:times[3],sequence:s.world.sequence.alina};
 s=op(s,cancel);assert.equal(applyWorld(s,'alina',cancel).ok,false);assert.equal(salonBookings(s).length,3);assert.equal(s.money,money);
 s.clock=clockAt(660);s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,'salonLight');s=step(s,'salonFinish');
 assert.equal(s.salon!.completed,1);assert.equal(s.salon!.booking!.client,ids[1]);assert.equal(s.salon!.stock,11);
 assert.equal(s.money,money+s.salon!.history[0].pay);const paid=s.money;
 s.clock=clockAt(1020);assert.equal(salonCurrentBooking(s)?.client,ids[2]);assert.equal(salonBookings(s).length,1);
 s=wash(s);assert.equal(s.salon!.booking!.client,ids[2]);assert.equal(s.salon!.booking!.phase,1);assert.equal(s.money,paid);
 s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,'salonWave');s=step(s,'salonFinish');
 assert.equal(s.salon!.completed,2);assert.equal(s.salon!.booking,undefined);assert.equal(s.salon!.queue,undefined);assert.equal(s.salon!.stock,9);assert.ok(validSalon(s.salon!));
 assert.equal(s.money,paid+s.salon!.history.at(-1)!.pay);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Salon referrals and portfolio promotion acquire independent clients only once, then settle actual visits',()=>{
 let s=studio(fresh());s.education.characters.alina.xp.attention=levelXP(3);
 const oldIds=['care-first','care-curly'] as const;
 for(const id of oldIds)clientOutcome(s,'alina',id,gameMinutes(s.clock),100,5000,0,false,false);
 const acquire=(client:string)=>({type:'salon_acquire',client,sequence:s.world.sequence.alina});
 assert.equal(applyWorld(s,'alina',acquire('studio-nina')).ok,false);
 s.salon={rentDay:0,stock:12,materials:{moisture:6,color:6},history:[],completed:0,revenue:0,spent:0,owned:{day:1}};
 assert.equal(applyWorld(s,'alina',acquire('studio-nina')).ok,false);
 assert.equal(applyWorld(s,'alina',acquire('studio-irina')).ok,false);
 assert.equal(applyWorld(s,'alina',acquire('unknown')).ok,false);
 assert.equal(applyWorld(s,'vlad',acquire('studio-nina')).ok,false);
 function visit(id:SalonClient,day:number){
  s.clock=clockAt(day*1440+600);s.characters.alina.energy=100;s.characters.alina.hunger=100;
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
  const a=SALON_CLIENTS[id].service,m=salonMaterial(a);
  if(salonStock(s.salon,m)<SALON_SERVICES[a].units)s=op(s,{type:'salon_stock',material:m,sequence:s.world.sequence.alina});
  s=op(s,{type:'salon_book',client:id,service:a,at:salonSlots(gameMinutes(s.clock))[0]});
  s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,a);s=step(s,'salonFinish');
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
 }
 for(let i=0;i<8;i++)visit(oldIds[i%2],i*3);
 assert.equal(s.salon!.completed,8);
 for(const id of ['studio-nina','studio-liza','studio-irina'] as const){
  assert.ok(salonClientNeed(s,id));
  const cmd=acquire(id),before:number=s.money,spent:number=s.salon!.spent;
  const broke=structuredClone(s);broke.money=0;if(SALON_LEADS[id].price)assert.equal(applyWorld(broke,'alina',cmd).ok,false);
  s=op(s,cmd);assert.equal(s.money,before-SALON_LEADS[id].price);assert.equal(s.salon!.spent,spent+SALON_LEADS[id].price);
  assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(applyWorld(s,'alina',acquire(id)).ok,false);
  assert.equal(salonClientNeed(s,id),undefined);assert.equal(salonTrust(s,id),55);
 }
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-leads-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();
 for(const [i,id] of (['studio-nina','studio-liza','studio-irina'] as const).entries()){
  const before=s.flagship.alina.completed;visit(id,25+i);assert.ok(salonTrust(s,id)>55);assert.equal(salonClientRecord(s.salon,id)!.visits,1);assert.equal(s.flagship.alina.completed,before);assert.equal(s.flagship.alina.clients?.[id],undefined);
  assert.ok(validSalon(s.salon!));files.save(s);s=files.load();assert.ok(salonTrust(s,id)>55);
 }
 assert.equal(s.salon!.completed,11);const bad=structuredClone(s.salon!);delete bad.leads!['studio-nina'];assert.equal(validSalon(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Salon portfolio retains best actual work and provides nonbinding return advice',()=>{
 let s=studio(fresh());const id='care-first';clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
 s.salon={rentDay:0,stock:12,history:[],completed:0,revenue:0,spent:0,owned:{day:1}};
 function visit(day:number,service:'salonLight'|'salonCare'){
  s.clock=clockAt(day*1440+600);s.characters.alina.energy=100;s.characters.alina.hunger=100;
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
  s=op(s,{type:'salon_book',client:id,service,at:salonSlots(gameMinutes(s.clock))[0]});
  s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,service);s=step(s,'salonFinish');
 }
 visit(0,'salonLight');const first=salonPortfolio(s)[0];assert.equal(first.visits,1);assert.deepEqual(first.best,first.last);
 const better={...first.last,quality:100,after:100};assert.equal(salonBestResult(first.last,better),better);
 s.education.characters.alina.xp.practical=levelXP(1);s.education.characters.alina.xp.communication=0;
 visit(4,'salonLight');const second=salonPortfolio(s)[0];assert.equal(second.visits,2);assert.deepEqual(second.best,first.best);assert.equal(second.revenue,first.last.pay+second.last.pay);
 const advice=salonReturnAdvice(s,id)!;assert.ok(advice.at>=second.last.at+3*1440);s.clock=clockAt(second.last.at+3*1440);assert.equal(salonClientNeed(s,id),undefined);
 const bad=structuredClone(s.salon!);bad.clients![id]!.best!.client='care-budget';assert.equal(validSalon(bad),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-portfolio-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.deepEqual(salonPortfolio(s)[0],second);assert.ok(validSalon(s.salon!));}finally{rmSync(dir,{recursive:true,force:true});}
});

test('Owned studio identity is owner-only, validated, free, replay-safe and persisted',()=>{
 let s=studio(fresh());s=op(s,{type:'salon_rent'});
 const rename=(name:unknown)=>({type:'salon_rename',name,sequence:s.world.sequence.alina});
 assert.equal(salonStudioName(s.salon),SALON_RENTED_NAME);
 assert.equal(applyWorld(s,'alina',rename('Линия света')).ok,false);
 s.salon!.owned={day:s.clock.day};assert.equal(salonStudioName(s.salon),SALON_DEFAULT_STUDIO_NAME);
 assert.equal(normalizeSalonStudioName('  Линия   света  '),'Линия света');
 for(const name of ['', 'a', 'а'.repeat(33), '<script>', 'x\ny', 'abc\u202e', 15, null, {}, ['Studio']])assert.equal(applyWorld(s,'alina',rename(name)).ok,false,String(name));
 assert.equal(applyWorld(s,'vlad',rename('Luna')).ok,false);
 const away=op(s,{type:'approach',place:'salon',station:'salon-chair'});assert.equal(applyWorld(away,'alina',{...rename('Luna'),sequence:away.world.sequence.alina}).ok,false);
 const cash=s.money,spent=s.salon!.spent,sequence=s.world.sequence.alina,cmd=rename('  Линия   света  ');
 s=op(s,cmd);assert.equal(salonStudioName(s.salon),'Линия света');assert.equal(s.money,cash);assert.equal(s.salon!.spent,spent);assert.equal(s.world.sequence.alina,sequence+1);
 assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(applyWorld(s,'alina',rename('Линия света')).ok,false);
 assert.ok(validSalon(s.salon!));for(const badName of ['', ' x ', '<x>', 'а'.repeat(33)]){const bad=structuredClone(s.salon!);bad.owned!.name=badName;assert.equal(validSalon(bad),false);}
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-name-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(salonStudioName(s.salon),'Линия света');s=op(s,rename('ALINA & CO'));assert.equal(salonStudioName(s.salon),'ALINA & CO');}finally{rmSync(dir,{recursive:true,force:true});}
});

test('Repeat salon cases follow previous actual work; all nine choices settle once and persist',()=>{
 for(const [kind,quality,after] of [['recovery',65,60],['progress',85,78],['maintain',94,90]] as const){
  for(const [index,c] of SALON_RETURN_CASES[kind].choices.entries()){
   let s=studio(fresh());s.clock=clockAt(5*1440+600);s.education.characters.alina.xp.attention=levelXP(3);
   const id='care-first',a='salonLight',prior={client:id,service:a,at:600,before:43,after,quality,pay:2700} as const;
   clientOutcome(s,'alina',id,gameMinutes(s.clock),90,5000,0,false,false);
   s.salon={rentDay:0,stock:6,history:[],completed:1,revenue:2700,spent:0,owned:{day:1},clients:{[id]:{visits:1,revenue:2700,last:prior,best:prior}}};
   const at=salonSlots(gameMinutes(s.clock))[0];s=op(s,{type:'salon_book',client:id,service:a,at});
   s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
   assert.equal(salonReturnCase(s.salon,s.salon!.booking!),kind);
   const cmd={type:'salon_decision',client:id,at,choice:index,sequence:s.world.sequence.alina};
   const base=salonOutcome(s,id,a),money=s.money,stock=s.salon!.stock,trust=salonTrust(s,id);
   if(c.extra){const low=structuredClone(s);low.salon!.stock=1;assert.equal(applyWorld(low,'alina',cmd).ok,false);}
   if(c.skill){const low=structuredClone(s);low.education.characters.alina.xp[c.skill.id]=0;assert.equal(applyWorld(low,'alina',cmd).ok,false);}
   s=op(s,cmd);assert.equal(s.salon!.booking!.returnCase,kind);assert.equal(s.money,money);assert.equal(applyWorld(s,'alina',cmd).ok,false);
   const bad=structuredClone(s.salon!);delete bad.booking!.decision;assert.equal(validSalon(bad),false);
   const dir=mkdtempSync(join(tmpdir(),'sim-salon-return-case-'));
   try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.salon!.booking!.returnCase,kind);
    const expected=salonOutcome(s,id,a);assert.equal(expected.quality,Math.min(100,base.quality+c.quality));assert.equal(expected.pay,base.pay-c.discount);
    s=step(s,a);assert.equal(s.salon!.stock,stock-1-c.extra);assert.equal(s.money,money);s=step(s,'salonFinish');
    const last=salonClientRecord(s.salon,id)!.last;assert.equal(last.returnCase,kind);assert.equal(s.money,money+expected.pay);assert.equal(salonChoice(id,last.decision,last.returnCase)?.response,c.response);
    assert.equal(salonTrust(s,id),Math.min(100,trust+(expected.quality>=80?8:expected.quality>=65?2:-8)+c.trust));assert.ok(validSalon(s.salon!));
    files.save(s);assert.equal(salonClientRecord(files.load().salon,id)!.last.returnCase,kind);
   }finally{rmSync(dir,{recursive:true,force:true});}
  }
 }
});

test('Studio expansion requires earned practice, clients and equipment; expands capacity without passive income',()=>{
 let s=studio(fresh());s.money=100000;s.clock=clockAt(20*1440+600);s.education.characters.alina.xp.practical=levelXP(5);s.education.characters.alina.xp.organization=levelXP(3);s.education.characters.alina.xp.attention=levelXP(3);
 const ids=['care-first','care-budget','care-curly','care-repeat','care-return','care-bridal','care-color'] as const;
 for(const id of ids){clientOutcome(s,'alina',id,gameMinutes(s.clock),100,5000,0,false,false);s.flagship.alina.clients![id].trust=80;}
 s.salon={rentDay:0,stock:0,history:[],completed:0,revenue:0,spent:0,owned:{day:10,name:'Линия света',equipment:{ergonomic:true,storage:true}}};
 for(let i=0;i<12;i++){const id=ids[i%4],service=SALON_CLIENTS[id].service,pay=SALON_SERVICES[service].price;s.salon.history.push({client:id,service,at:i*1440+600,before:40,after:80,quality:90,pay});s.salon.completed++;s.salon.revenue+=pay;}
 assert.ok(validSalon(s.salon));assert.deepEqual(salonStudioProgress(s),{visits:12,loyalClients:4,practical:5,organization:3,equipment:2});
 const buy={type:'salon_expand',sequence:s.world.sequence.alina},balance=s.money,cap=salonStockCap(s.salon,'basic');
 assert.equal(salonScheduleLimit(s.salon),4);assert.equal(applyWorld(s,'vlad',buy).ok,false);
 for(const mutate of [(x:GameState)=>{x.money=SALON_STUDIO_PRICE-1;},(x:GameState)=>{delete x.salon!.owned!.equipment!.storage;},(x:GameState)=>{x.education.characters.alina.xp.organization=0;},(x:GameState)=>{x.flagship.alina.clients!['care-first'].trust=50;},(x:GameState)=>{x.salon!.booking={client:'care-first',service:'salonLight',at:gameMinutes(x.clock)+60};}]){const bad=structuredClone(s);mutate(bad);assert.equal(applyWorld(bad,'alina',buy).ok,false);}
 s=op(s,buy);assert.equal(s.money,balance-SALON_STUDIO_PRICE);assert.equal(s.salon!.spent,SALON_STUDIO_PRICE);assert.equal(salonStudioName(s.salon),'Линия света');assert.ok(salonExpanded(s.salon));assert.equal(salonScheduleLimit(s.salon),6);assert.equal(salonStockCap(s.salon,'basic'),cap+6);
 assert.equal(applyWorld(s,'alina',buy).ok,false);assert.equal(applyWorld(s,'alina',{...buy,sequence:s.world.sequence.alina}).ok,false);
 const base=20*1440;const times=[660,840,1020,1980,2160,2340,2520].map(t=>base+t);
 for(let i=0;i<6;i++)s=op(s,{type:'salon_book',client:ids[i],service:SALON_CLIENTS[ids[i]].service,at:times[i]});
 assert.equal(salonBookings(s).length,6);assert.equal(applyWorld(s,'alina',{type:'salon_book',client:ids[6],service:SALON_CLIENTS[ids[6]].service,at:times[6]}).ok,false);assert.equal(s.money,balance-SALON_STUDIO_PRICE);assert.ok(validSalon(s.salon!));
 const invalid=structuredClone(s.salon!);delete invalid.owned!.studioDay;assert.equal(validSalon(invalid),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-expansion-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(salonExpanded(s.salon));assert.equal(salonBookings(s).length,6);assert.equal(salonStockCap(s.salon,'basic'),cap+6);
 s=op(s,{type:'salon_cancel',client:ids[4],at:times[4],sequence:s.world.sequence.alina});assert.equal(salonBookings(s).length,5);assert.equal(s.money,balance-SALON_STUDIO_PRICE);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Four signature studio programs are individual, skill gated, and settle all twelve choices exactly once',()=>{
 const matches=[['care-curly','salonSignatureWave'],['care-repeat','salonSignatureMoisture'],['care-color','salonSignatureColor'],['care-return','salonSignatureRepair']] as const;
 assert.equal(Object.keys(SALON_SIGNATURE_BASE).length,4);
 for(const [id,a] of matches)for(const [index,c] of salonCase(id,undefined,a).choices.entries()){
  let s=studio(fresh());s.clock=clockAt(10*1440+600);s.education.characters.alina.xp.practical=levelXP(5);s.education.characters.alina.xp.attention=levelXP(4);s.education.characters.alina.xp.communication=levelXP(3);
  for(const other of ['care-curly','care-repeat','care-color','care-return','care-budget'] as const)clientOutcome(s,'alina',other,gameMinutes(s.clock),95,5000,0,false,false);
  s.salon={rentDay:0,stock:9,materials:{moisture:9,color:9,repair:9},history:[],completed:0,revenue:0,spent:0,owned:{day:1,studioDay:5}};
  const at=salonSlots(gameMinutes(s.clock))[0],book={type:'salon_book',client:id,service:a,at},d=SALON_SERVICES[a],m=salonMaterial(a),base=salonBaseService(a);
  assert.equal(salonMaterial(base),m);assert.ok(d.seconds>SALON_SERVICES[base].seconds);assert.equal(salonServiceDenial(s,id,a),undefined);assert.ok(salonServiceDenial(s,'care-budget',a));
  const ordinary=structuredClone(s);delete ordinary.salon!.owned!.studioDay;ordinary.salon!.stock=6;ordinary.salon!.materials={moisture:6,color:6,repair:6};assert.equal(applyWorld(ordinary,'alina',book).ok,false);
  const low=structuredClone(s);low.education.characters.alina.xp.attention=0;assert.equal(applyWorld(low,'alina',book).ok,false);
  assert.equal(applyWorld(s,'alina',{...book,client:'care-budget'}).ok,false);
  const standard=salonOutcome(s,id,base);assert.ok(salonOutcome(s,id,a).after>=standard.after);
  s=op(s,book);s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
  const choice={type:'salon_decision',client:id,at,choice:index,sequence:s.world.sequence.alina},balance=s.money,stock=salonStock(s.salon,m);
  if(c.extra){const shortage=structuredClone(s);if(m==='basic')shortage.salon!.stock=d.units;else shortage.salon!.materials![m]=d.units;assert.equal(applyWorld(shortage,'alina',choice).ok,false);}
  s=op(s,choice);assert.equal(applyWorld(s,'alina',choice).ok,false);assert.equal(salonRequiredUnits(s.salon!.booking!),d.units+c.extra);
  const expected=salonOutcome(s,id,a),dir=mkdtempSync(join(tmpdir(),'sim-salon-signature-'));
  try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.salon!.booking!.service,a);
   s=step(s,a);assert.equal(salonStock(s.salon,m),stock-d.units-c.extra);assert.equal(s.money,balance);s=step(s,'salonFinish');
   assert.equal(s.money,balance+expected.pay);assert.equal(s.salon!.completed,1);const last=s.salon!.history[0];assert.equal(last.service,a);assert.equal(last.decision,index);assert.equal(last.quality,expected.quality);assert.equal(salonChoice(id,index,last.returnCase,last.service)?.response,c.response);assert.ok(validSalon(s.salon!));
   files.save(s);assert.equal(files.load().salon!.history[0].service,a);
  }finally{rmSync(dir,{recursive:true,force:true});}
 }
});

import {applyFlagship} from '../flagship';
import {beginShift,settleCompletedShifts,answerHomeQuest} from '../jobs';
import {contractById,pendingIncident} from '../../src/shared/flagship';
import {correctQuestChoice,homeQuestContent} from '../../src/shared/homeJobQuests';
import {MATERIALS} from '../../src/shared/educationCatalog';
import {educationalXP,skillRank,type SkillId} from '../../src/shared/education';
import {completeStudy,studyDenial} from '../education';
test('Career journey from clean skills and clients through real consultation settlements, practice and signature studio',()=>{
 let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};const startMoney=s.money;
 const initial=salonCareerProgress(s);assert.equal(initial.stage,'consultation');assert.equal(initial.contacts.length,0);assert.deepEqual(initial.needs,[{skill:'practical',level:0,need:1}]);
 let lessons=0,stages=0;const recover=()=>{Object.assign(s.characters.alina,{energy:100,hunger:100,hygiene:100,fun:100,comfort:100,bladder:100,social:100});};
 const train=(skill:SkillId,need:number)=>{for(let i=0;skillRank(s.education.characters.alina.xp[skill]).level<need&&i<80;i++){
  const options=MATERIALS.filter(m=>m.skill===skill&&!m.price&&!m.program&&!m.certificate&&['academy','book','tv','practice'].includes(m.channel)&&!studyDenial(s,'alina',m,gameMinutes(s.clock))&&educationalXP(m,'alina',s.education.characters.alina)>0).sort((a,b)=>educationalXP(b,'alina',s.education.characters.alina)-educationalXP(a,'alina',s.education.characters.alina));
  assert.ok(options.length,'free study path '+skill);const m=options[0];s.clock=clockAt(gameMinutes(s.clock)+m.minutes);completeStudy(s,'alina',m,gameMinutes(s.clock));lessons++;
 }assert.ok(skillRank(s.education.characters.alina.xp[skill]).level>=need,'attained '+skill);};
 const contract=(id:string)=>{const a=applyFlagship(s,'alina',{type:'flagship_accept',contract:id});assert.ok(a.ok,a.ok?'':a.reason);s=a.state;
  while(s.flagship.alina.project){recover();const p=s.flagship.alina.project;if(pendingIncident(p)){const d=applyFlagship(s,'alina',{type:'flagship_decide',id:p.id,choice:0});assert.ok(d.ok,d.ok?'':d.reason);s=d.state;}
   const job=contractById(id)!.stages[p.scores.length].job;const started=beginShift(s,'alina',job,'laptop',0,{id:p.id,stage:p.scores.length,approach:1});assert.ok(started.ok,started.ok?'':started.reason);s=started.state;
   const shift=s.activeShifts.alina!;for(const run of shift.quests??[]){s.clock=clockAt(run.at);const ans=answerHomeQuest(s,'alina',run.nonce,correctQuestChoice(homeQuestContent(shift,run)!,run));assert.ok(ans.ok);s=ans.state;}
   s.clock=clockAt(shift.endsAt);s=settleCompletedShifts(s).state;stages++;
  }
 };
 contract('care-first');assert.equal(salonCareerProgress(s).contacts.length,1);contract('care-budget');
 train('practical',5);train('communication',2);train('organization',3);train('attention',4);
 contract('care-curly');contract('care-color');assert.equal(s.flagship.alina.completed,4);assert.equal(salonCareerProgress(s).ready.length,4);
 recover();s=studio(s);const ids=['care-first','care-budget','care-curly','care-color'] as const;
 const visit=(id:typeof ids[number],service=SALON_CLIENTS[id].service as import('../../src/shared/salon').SalonAction)=>{
  s.clock=clockAt(s.clock.day*1440+600);recover();s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
  if(!s.salon?.owned)s=op(s,{type:'salon_rent'});const m=salonMaterial(service);while(salonStock(s.salon,m)<SALON_SERVICES[service].units)s=op(s,{type:'salon_stock',material:m,sequence:s.world.sequence.alina});
  const at=salonSlots(gameMinutes(s.clock))[0];s=op(s,{type:'salon_book',client:id,service,at});s=wash(s);s=op(s,{type:'approach',place:'salon',station:'salon-chair'});
  s=op(s,{type:'salon_decision',client:id,at,choice:0,sequence:s.world.sequence.alina});s=step(s,service);s=step(s,'salonFinish');
 };
 for(let i=0;i<12;i++){visit(ids[i%4]);if(i===0)assert.equal(salonCareerProgress(s).stage,'practice');if(i===5){
   s=op(s,{type:'approach',place:'salon',station:'salon-reception'});s=op(s,{type:'salon_buy_room',sequence:s.world.sequence.alina});assert.equal(salonCareerProgress(s).stage,'room');
   for(const equipment of ['ergonomic','storage','diagnostic'])s=op(s,{type:'salon_buy_equipment',equipment,sequence:s.world.sequence.alina});
  }}
 s=op(s,{type:'approach',place:'salon',station:'salon-reception'});s=op(s,{type:'salon_expand',sequence:s.world.sequence.alina});assert.equal(salonCareerProgress(s).stage,'studio');assert.equal(salonCareerProgress(s).signatureCount,4);
 s.clock=clockAt(gameMinutes(s.clock)+3*1440);visit('care-curly','salonSignatureWave');assert.equal(s.salon!.completed,13);assert.equal(s.salon!.history.at(-1)!.service,'salonSignatureWave');assert.ok(s.money>=0);assert.ok(validSalon(s.salon!));
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-journey-'));try{const files=openServerFiles(dir);files.save(s);const restored=files.load();assert.deepEqual(salonCareerProgress(restored),salonCareerProgress(s));assert.equal(restored.money,s.money);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('SALON_JOURNEY',JSON.stringify({startMoney,remaining:s.money,lessons,stages,consultations:s.flagship.alina.completed,visits:s.salon!.completed,expenses:s.salon!.spent,revenue:s.salon!.revenue,days:s.clock.day}));
});

test('rented salon cancellation identifies the exact booking and rejects stale retries',()=>{
 let s=studio(fresh());
 for(const id of ['care-first','care-budget'] as const)clientOutcome(s,'alina',id,gameMinutes(s.clock),95,5000,0,false,false);
 const at=salonSlots(gameMinutes(s.clock))[0];
 s=op(s,{type:'salon_book',client:'care-first',service:'salonLight',at});
 const cancel={type:'salon_cancel',client:'care-first',at,sequence:s.world.sequence.alina};
 s=op(s,cancel);
 s=op(s,{type:'salon_book',client:'care-budget',service:'salonLight',at});
 const before=structuredClone(s);
 assert.equal(applyWorld(s,'alina',cancel).ok,false);
 assert.equal(applyWorld(s,'alina',{...cancel,sequence:s.world.sequence.alina}).ok,false);
 assert.deepEqual(s,before);
 s=op(s,{...cancel,client:'care-budget',sequence:s.world.sequence.alina});
 assert.equal(s.salon!.booking,undefined);
});
test('a pending wash cannot transfer to the next client when the original appointment expires',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'salon-identity-100-')),files=openServerFiles(dir);
 let s=studio(fresh());s.clock=clockAt(600);s.salon={rentDay:0,stock:12,history:[],completed:0,revenue:0,spent:0,owned:{day:1}};
 for(const id of ['care-first','care-budget'] as const)clientOutcome(s,'alina',id,gameMinutes(s.clock),95,5000,0,false,false);
 s=op(s,{type:'salon_book',client:'care-first',service:'salonLight',at:660});
 s=op(s,{type:'salon_book',client:'care-budget',service:'salonLight',at:840});
 s.clock=clockAt(749);s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s.autonomy={vlad:'off',alina:'off'};
 s.characters.alina.energy=100;s.characters.alina.hunger=100;files.save(s);
 let ms=0;const server=await startServer({port:0,dataDir:dir,requireSoloArrival:true,taskTimeScale:.03,lifeClock:{now:()=>ms,tickMs:15},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[];
 try{
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const started=next(a,p=>p.type==='task_started'&&p.role==='alina');
  a.send(JSON.stringify({type:'local_activity',station:'salon-wash',action:'salonWash'}));
  const pending=await started;assert.ok(pending.type==='task_started');
  // The server intentionally caps each clock tick at 30 real seconds.
  for(let i=0;i<5;i++){const later=next(a,p=>p.type==='snapshot'&&gameMinutes(p.state.clock)>749+i*12);ms+=24000;await later;}
  const later=next(a,p=>p.type==='snapshot'&&gameMinutes(p.state.clock)>=810);ms+=4000;await later;
  assert.equal(salonCurrentBooking(files.load())?.client,'care-budget');
  const rejected=next(a,p=>p.type==='task_ended'&&p.taskId===pending.taskId);
  a.send(JSON.stringify({type:'pair_arrival',taskId:pending.taskId,group:pending.arrivalGroup}));
  const ended=await rejected;assert.ok(ended.type==='task_ended');assert.notEqual(ended.outcome,'completed');
  const saved=files.load();assert.equal(salonCurrentBooking(saved)?.phase,undefined);assert.equal(saved.salon!.stock,12);assert.equal(saved.money,s.money);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
