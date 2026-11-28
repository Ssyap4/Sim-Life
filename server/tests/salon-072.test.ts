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
import {SALON_CLIENTS,SALON_SERVICES,SALON_MATERIALS,salonMaterial,salonStock,SALON_RENT,SALON_PACK,salonSlots,salonOutcome,salonDenial,salonClientNeed,salonBefore,validSalon,type SalonClient} from '../../src/shared/salon';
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
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,lifeClock:{now:()=>0,tickMs:600000}});const sockets:WebSocket[]=[];
 try{
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const cmd={type:'local_activity',station:'salon-chair',action:'salonLight'};
  const started=next(a,m=>m.type==='task_started'&&m.role==='alina');a.send(JSON.stringify(cmd));const startedPacket=await started;assert.equal(startedPacket.type,'task_started');
  const cancelled=next(a,m=>m.type==='task_ended'&&m.role==='alina'&&m.taskId===startedPacket.taskId);a.send(JSON.stringify({type:'cancel_task',taskId:startedPacket.taskId}));const ended=await cancelled;assert.equal(ended.type,'task_ended');assert.notEqual(ended.outcome,'completed');
  assert.equal(files.load().salon!.booking!.phase,1);assert.equal(files.load().salon!.stock,3);assert.equal(files.load().money,s.money);
  const synced=next(v,m=>m.type==='snapshot'&&m.state.salon?.booking?.phase===2);a.send(JSON.stringify(cmd));await synced;
  assert.equal(files.load().salon!.stock,2);assert.equal(files.load().money,s.money);
  const done=next(v,m=>m.type==='snapshot'&&m.state.salon?.completed===1);a.send(JSON.stringify({...cmd,action:'salonFinish'}));await done;
  const saved=files.load();assert.equal(saved.salon!.stock,2);assert.equal(saved.money,s.money+saved.salon!.history[0].pay);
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
