import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState,type CharacterId,type ServerPacket,type GameState} from '../../src/shared/protocol';
import {HOME_WALK_SPEED} from '../../src/shared/home';
import {approachFor,stationById} from '../../src/shared/locations';
import {petFoodProduct} from '../../src/shared/petShop';
import {toyProduct} from '../../src/shared/petToys';
import {PURCHASABLE_FURNITURE} from '../../src/shared/furniture';
import {openServerFiles} from '../storage';
import {startServer} from '../server';
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
function packet(ws:WebSocket,predicate:(p:ServerPacket)=>boolean){
 return new Promise<ServerPacket>((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.off('message',listener);reject(Error('Packet timeout'));},6000);
  function listener(raw:WebSocket.RawData){const p=JSON.parse(raw.toString()) as ServerPacket;if(!predicate(p))return;clearTimeout(timer);ws.off('message',listener);resolve(p);}
  ws.on('message',listener);
 });
}
test('109 two real clients: arrival guard, mixed cart race, retry, second payment, persistence', {timeout:45000}, async()=>{
 const dir=mkdtempSync(join(tmpdir(),'pet109-cycle-')),files=openServerFiles(dir),seed=initialState();
 seed.money=100000;seed.autonomy={vlad:'off',alina:'off'};
 for(const role of ['vlad','alina'] as const){seed.world.places[role]='petshop';Object.assign(seed.characters[role],approachFor(stationById('petshop',role==='vlad'?'pet-dog-dry':'pet-cash')!,role),{pose:'idle'});}
 files.save(seed);
 const start=()=>startServer({port:0,host:'127.0.0.1',dataDir:dir,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});
 let server=await start();const sockets:WebSocket[]=[];
 async function connect(role:CharacterId){const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);await once(ws,'open');const p=packet(ws,x=>x.type==='ready');ws.send(JSON.stringify({type:'auth',role,code:files.access[role]}));await p;return ws;}
 const send=(ws:WebSocket,c:object)=>ws.send(JSON.stringify(c));
 const snapshot=(ws:WebSocket,fn:(s:GameState)=>boolean)=>packet(ws,p=>p.type==='snapshot'&&fn(p.state));
 const dog=petFoodProduct('verdell-dry-2')!,cat=petFoodProduct('simba-wet-7')!,toy=toyProduct('cat-laser')!,furniture=PURCHASABLE_FURNITURE.find(p=>p.id==='pet-bed-dog-nest')!;
 const total=dog.price+cat.price+toy.price+furniture.price;
 const cmd={type:'pet_cart_pay',sequence:0,expectedMoney:100000,expectedTotal:total,lines:[{id:dog.id,quantity:1},{id:cat.id,quantity:1},{id:toy.id,quantity:1},{id:furniture.id,quantity:1}]};
 try{
  const v=await connect('vlad'),a=await connect('alina');
  let error=packet(v,p=>p.type==='error');send(v,cmd);await error;assert.equal(files.load().money,100000);
  const route=packet(v,p=>p.type==='world_path'&&p.role==='vlad'&&p.station==='pet-cash');
  send(v,{type:'approach',place:'petshop',station:'pet-cash'});const routePacket=await route;assert.ok(routePacket.type==='world_path');
  error=packet(v,p=>p.type==='error');send(v,cmd);const early=await error;assert.ok(early.type==='error'&&early.reason.includes('подойдёт'));assert.equal(files.load().money,100000);
  // Alina pays while Vlad is walking; his old quote must be rejected even after arrival.
  const vUpdate=snapshot(v,s=>s.world.sequence.alina===1),aUpdate=snapshot(a,s=>s.world.sequence.alina===1);
  send(a,cmd);assert.deepEqual(await vUpdate,await aUpdate);
  let saved=files.load();assert.equal(saved.money,100000-total);assert.equal(saved.petFood.verdell,seed.petFood.verdell+10);assert.equal(saved.petFood.simba,seed.petFood.simba+10);assert.ok(saved.pets.simba.ownedToys?.includes(toy.id));assert.ok(saved.furnishing.stored.some(x=>x.sku===furniture.id));assert.equal(saved.ledger.filter(e=>e.category==='pets').length,1);
  let prev=seed.characters.vlad;let metres=0;for(const point of routePacket.path){metres+=Math.hypot(point.x-prev.x,point.z-prev.z);prev={...prev,...point};}console.log('Route metres',metres,'end',prev.x,prev.z,'cash',approachFor(stationById('petshop','pet-cash')!,'vlad'));await wait(Math.ceil(metres/HOME_WALK_SPEED*1000)+400);
  error=packet(v,p=>p.type==='error');send(v,cmd);const stale=await error;assert.ok(stale.type==='error'&&stale.reason.includes('Бюджет изменился'),JSON.stringify(stale));
  error=packet(a,p=>p.type==='error');send(a,cmd);await error;assert.equal(files.load().money,saved.money);
  const newFood=petFoodProduct('verdell-dry-6')!,second={type:'pet_cart_pay',sequence:0,expectedMoney:saved.money,expectedTotal:newFood.price,lines:[{id:newFood.id,quantity:1}]};
  const v2=snapshot(v,s=>s.world.sequence.vlad===1),a2=snapshot(a,s=>s.world.sequence.vlad===1);send(v,second);assert.deepEqual(await v2,await a2);
  saved=files.load();assert.equal(saved.money,100000-total-newFood.price);assert.equal(saved.ledger.filter(e=>e.category==='pets').length,2);assert.equal(saved.pets.verdell.foodQueue?.filter(x=>x===newFood.id).length,10);
  sockets.forEach(s=>s.terminate());await server.close();server=await start();
  const again=await connect('vlad');error=packet(again,p=>p.type==='error');send(again,second);await error;
  const restarted=files.load();assert.equal(restarted.money,saved.money);assert.deepEqual(restarted.petFood,saved.petFood);assert.deepEqual(restarted.pets.verdell.foodQueue,saved.pets.verdell.foodQueue);assert.deepEqual(restarted.ledger,saved.ledger);assert.deepEqual(restarted.furnishing.stored,saved.furnishing.stored);
  console.log('PET109 TWO CLIENTS PASS: '+seed.money+' -> '+(seed.money-total)+' -> '+saved.money);
 }finally{sockets.forEach(s=>s.terminate());if(server.httpServer.listening)await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('feeding equipment installs at home via real socket; both clients see replacement and saved food',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'feeder113-network-')),files=openServerFiles(dir),seed=initialState();
 seed.money=100000;seed.autonomy={vlad:'off',alina:'off'};
 seed.furnishing.stored=[{id:seed.furnishing.nextId++,sku:'pet-feed-verdell-plus',finish:'sage'}];
 const id=seed.furnishing.stored[0].id;seed.petBowls.verdell=2;seed.pets.verdell.feederReserve=[null];files.save(seed);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});
 const sockets:WebSocket[]=[];
 async function connect(role:CharacterId){const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);await once(ws,'open');const p=packet(ws,x=>x.type==='ready');ws.send(JSON.stringify({type:'auth',role,code:files.access[role]}));await p;return ws;}
 try{
  const v=await connect('vlad'),a=await connect('alina'),cmd={type:'furniture_feed_install',id};
  const vUpdate=packet(v,p=>p.type==='snapshot'&&p.state.furnishing.placed.some(i=>i.id===id)),aUpdate=packet(a,p=>p.type==='snapshot'&&p.state.furnishing.placed.some(i=>i.id===id));
  v.send(JSON.stringify(cmd));assert.deepEqual(await vUpdate,await aUpdate);
  const saved=files.load();assert.equal(saved.money,seed.money);assert.deepEqual(saved.petBowls,seed.petBowls);assert.deepEqual(saved.pets.verdell.feederReserve,[null]);assert.ok(!saved.furnishing.stored.some(i=>i.id===id));
  const error=packet(a,p=>p.type==='error');a.send(JSON.stringify(cmd));await error;assert.equal(files.load().money,seed.money);
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
