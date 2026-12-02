import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket, { type RawData } from 'ws';
import { initialState, type CharacterId, type ServerPacket } from '../../src/shared/protocol';
import { applyPetAction } from '../pets';
import { checkout } from '../market';
import { openServerFiles } from '../storage';
import { startServer } from '../server';

test('Two pets have separate care supplies; buying, feeding and bonding keep money and stats valid', () => {
  const original = initialState();
  original.petFood.verdell = 0;
  original.pets.verdell.satiety = 45;
  const empty = applyPetAction(original, 'vlad', 'verdell', 'feed');
  assert.equal(empty.ok, false);
  assert.equal(original.money, 10000);

  assert.equal(applyPetAction(original,'vlad','verdell','buyFood').ok,false);
  const purchase = checkout(original,'vlad',[{id:'pet:verdell',quantity:1}]);
  assert.equal(purchase.ok, true);
  if (!purchase.ok) return;
  assert.equal(purchase.state.money, 9350);
  assert.equal(purchase.state.petFood.verdell, 10);
  assert.equal(purchase.state.petFood.simba, 2);
  const feeding = applyPetAction(purchase.state, 'alina', 'verdell', 'feed');
  assert.equal(feeding.ok, true);
  if (!feeding.ok) return;
  assert.equal(feeding.state.petFood.verdell, 9);
  assert.equal(feeding.state.petBowls.verdell, 3);
  assert.equal(feeding.state.pets.verdell.satiety, 45, 'pouring into the bowl must not feed the dog instantly');
  assert.equal(feeding.state.pets.simba.satiety, original.pets.simba.satiety);

  const play = applyPetAction(feeding.state, 'vlad', 'verdell', 'play');
  assert.equal(play.ok, true);
  if (!play.ok) return;
  assert.ok(play.state.pets.verdell.bond > original.pets.verdell.bond);
  assert.equal(play.state.characters.vlad.energy, 77);
  assert.equal(play.state.revision, 3);

  assert.equal(applyPetAction(original, 'vlad', '__proto__', 'feed').ok, false);
  assert.equal(applyPetAction(original, 'vlad', 'simba', '__proto__').ok, false);
  const broke = structuredClone(original);
  broke.money = 0;
  assert.equal(applyPetAction(broke, 'vlad', 'simba', 'buyFood').ok, false);
  assert.equal(original.petFood.verdell, 0);
});

test('Loading an earlier family save adds both pets without resetting money, skills or food', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-pet-migration-'));
  try {
    const files = openServerFiles(dir);
    const old = initialState();
    old.money = 7280;
    old.characters.alina.skill = 64;
    old.pantry.eggs = 9;
    old.revision = 31;
    const legacy = { ...old, pets: undefined, petFood: undefined };
    writeFileSync(join(dir, 'household.json'), JSON.stringify(legacy));
    const loaded = files.load();
    assert.equal(loaded.money, 7280);
    assert.equal(loaded.revision, 31);
    assert.equal(loaded.pantry.eggs, 9);
    assert.equal(loaded.characters.alina.skill, 64);
    assert.equal(loaded.pets.verdell.satiety, 72);
    assert.equal(loaded.pets.simba.happiness, 76);
    assert.equal(loaded.petFood.verdell, 2);
    files.save(loaded);
    assert.equal(files.load().pets.simba.bond, loaded.pets.simba.bond);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

function next(socket: WebSocket, when: (p: ServerPacket) => boolean): Promise<ServerPacket> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { socket.off('message', receive); reject(new Error('Pet event timeout')); }, 3000);
    function receive(raw: RawData): void {
      const event = JSON.parse(raw.toString()) as ServerPacket;
      if (!when(event)) return;
      clearTimeout(timeout);
      socket.off('message', receive);
      resolve(event);
    }
    socket.on('message', receive);
  });
}
async function connect(port: number, role: CharacterId, code: string): Promise<WebSocket> {
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/sync');
  await once(ws, 'open');
  const login = next(ws, (p) => p.type === 'ready' || p.type === 'error');
  ws.send(JSON.stringify({ type: 'auth', role, code }));
  assert.equal((await login).type, 'ready');
  return ws;
}
test('Care actions from Vlad and Alina synchronize as a single shared pet family', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-pet-network-'));
  const server = await startServer({ port: 0, dataDir: dir, taskTimeScale: 0.035 });
  const sockets: WebSocket[] = [];
  try {
    const codes = JSON.parse(readFileSync(join(dir, 'access.json'), 'utf8')) as Record<CharacterId, string>;
    const v = await connect(server.port, 'vlad', codes.vlad);
    const a = await connect(server.port, 'alina', codes.alina);
    sockets.push(v, a);
    const vFinal = next(v, (p) => p.type === 'snapshot' && p.state.revision === 2);
    const aFinal = next(a, (p) => p.type === 'snapshot' && p.state.revision === 2);
    v.send(JSON.stringify({ type: 'checkout', lines:[{id:'pet:verdell',quantity:1}] }));
    a.send(JSON.stringify({ type: 'pet_action', pet: 'simba', action: 'pet' }));
    const [vs, as] = await Promise.all([vFinal, aFinal]);
    assert.deepEqual(vs, as);
    assert.equal(vs.type, 'snapshot');
    if (vs.type === 'snapshot') {
      assert.equal(vs.state.money, 9350);
      assert.equal(vs.state.petFood.verdell, 12);
      assert.equal(vs.state.pets.simba.bond, 38);
      assert.equal(vs.state.characters.alina.mood, 84);
    }
    const rejected = next(v, (p) => p.type === 'error');
    v.send(JSON.stringify({ type: 'pet_action', pet: 'verdell', action: 'buyFood' }));
    assert.equal((await rejected).type, 'error');
    const saved = JSON.parse(readFileSync(join(dir, 'household.json'), 'utf8')) as { revision: number };
    assert.equal(saved.revision, 2);
  } finally {
    sockets.forEach((ws) => ws.terminate());
    await server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('071 home pet commands cannot act on a walked dog or from another destination',()=>{
 const s=initialState();s.money=100000;
 s.world.dogWalker='alina';
 for(const action of ['feed','play','pet','brush','call','mat','toy','fetch','treat','loadFeeder']){
  const before=structuredClone(s);
  assert.equal(applyPetAction(s,'vlad','verdell',action).ok,false,action);
  assert.deepEqual(s,before);
 }
 assert.equal(applyPetAction(s,'vlad','simba','pet').ok,true);
 s.world.dogWalker=null;s.world.places.vlad='cafe';
 for(const action of ['feed','play','pet','brush','call','mat','treat']){
  assert.equal(applyPetAction(s,'vlad','simba',action).ok,false,action);
 }
 assert.equal(applyPetAction(s,'alina','simba','pet').ok,true);
});
test('071 second owner cannot redirect a pet during another owners timed care',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-pet-conflict-071-'));
 const files=openServerFiles(dir),s=initialState();s.money=100000;files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.2,lifeClock:{now:()=>0,tickMs:600000}});
 const sockets:WebSocket[]=[];
 try{
  const v=await connect(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await connect(server.port,'alina',files.access.alina);sockets.push(a);
  const start=next(v,p=>p.type==='task_started'&&p.role==='vlad');
  v.send(JSON.stringify({type:'pet_action',pet:'simba',action:'brush'}));await start;
  const rejected=next(a,p=>p.type==='error');
  a.send(JSON.stringify({type:'pet_action',pet:'simba',action:'call'}));await rejected;
  const saved=files.load();assert.equal(saved.pets.simba.routine?.kind,undefined);assert.equal(saved.money,100000);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('071 leash cannot take Verdell away during a second owners care',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-pet-leash-071-'));
 const files=openServerFiles(dir),s=initialState();s.money=100000;files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.2,lifeClock:{now:()=>0,tickMs:600000}});
 const sockets:WebSocket[]=[];
 try{
  const v=await connect(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await connect(server.port,'alina',files.access.alina);sockets.push(a);
  const start=next(v,p=>p.type==='task_started'&&p.role==='vlad');
  v.send(JSON.stringify({type:'pet_action',pet:'verdell',action:'brush'}));await start;
  const rejected=next(a,p=>p.type==='error');
  a.send(JSON.stringify({type:'dog_leash'}));const result=await rejected;
  assert.equal(result.type,'error');assert.match(result.reason,/занят/);
  for(const command of [{type:'travel',place:'district',via:'home-gate',dog:true},{type:'car_travel',place:'lake',dog:true,pass:'day'}]){
   const denied=next(a,p=>p.type==='error');a.send(JSON.stringify(command));const response=await denied;
   assert.equal(response.type,'error');assert.match(response.reason,/занят/);
  }
  assert.equal(files.load().world.dogWalker,null);
  assert.equal(files.load().world.places.alina,'home');
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {planLeisureRoute} from '../home';

test('home background leisure cannot visit a pet away from home or performing essential care',()=>{
 const s=initialState();
 for(const id of ['verdell','simba'] as const){
  s.world.groomVisit={owner:'alina',pet:id};
  assert.equal(planLeisureRoute(s,'vlad',id),null);
  delete s.world.groomVisit;
  s.world.vetVisit={owner:'alina',pet:id} as NonNullable<typeof s.world.vetVisit>;
  assert.equal(planLeisureRoute(s,'vlad',id),null);
  delete s.world.vetVisit;
  const p=s.pets[id];
  p.routine={kind:'eat',target:0,startedAt:480,until:500,route:{from:p.position,path:[]}};
  assert.equal(planLeisureRoute(s,'vlad',id),null);
  delete p.routine;
  assert.ok(planLeisureRoute(s,'vlad',id));
 }
});
test('essential pet routines cannot be interrupted by ordinary care or treats; feeding supplies remains possible',()=>{
 const s=initialState();
 for(const id of ['verdell','simba'] as const){
  for(const kind of ['eat','toilet'] as const){
   const p=s.pets[id];p.routine={kind,target:0,startedAt:480,until:500,route:{from:p.position,path:[]}};
   const original=structuredClone(s);
   for(const action of ['play','pet','brush','treat'])assert.equal(applyPetAction(s,'vlad',id,action).ok,false);
   assert.deepEqual(s,original);
   const result=applyPetAction(s,'vlad',id,'feed');assert.ok(result.ok);
   assert.deepEqual(result.state.pets[id].routine,p.routine);
   assert.equal(result.state.petBowls[id],3);
  }
  delete s.pets[id].routine;
 }
});
test('manual cat toy belongs to its current owner and cannot be replaced by another owners care',()=>{
 const s=initialState(),p=s.pets.simba;
 p.routine={kind:'toy',target:0,startedAt:480,until:500,route:{from:p.position,path:[]},manualToy:{owner:'alina',point:p.position}};
 assert.equal(applyPetAction(s,'vlad','simba','brush').ok,false);
 for(const action of ['treat','call','perch','mat','scratch','toy'])assert.equal(applyPetAction(s,'vlad','simba',action).ok,false);
 assert.equal(applyPetAction(s,'alina','simba','pet').ok,true);
});
