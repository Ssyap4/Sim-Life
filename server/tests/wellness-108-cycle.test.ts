import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState,type GameState,type ServerPacket} from '../../src/shared/protocol';
import {fitnessProfile,fitnessAccess,fitnessBookingSlots} from '../../src/shared/fitness';
import {gameMinutes} from '../../src/shared/life';
import {activeCarRide} from '../../src/shared/carRide';
import {startServer} from '../server';
import {openServerFiles} from '../storage';

test('108: two clients buy, travel, coach automatically, return, visit paid SPA together and return without extra charges',{timeout:120000},async()=>{
 const dir=mkdtempSync(join(tmpdir(),'wellness-108-cycle-')),files=openServerFiles(dir),initial=initialState();
 initial.money=100000;initial.autonomy={vlad:'off',alina:'off'};
 const roles=['vlad','alina'] as const;
 for(const role of roles)Object.assign(initial.characters[role],{energy:100,hunger:100,hygiene:90});
 files.save(initial);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.015,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:80},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[],errors:string[]=[],steps:string[]=[],inbox:ServerPacket[]=[];
 let latest:GameState=initial;
 const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
 async function until(fn:()=>boolean,label:string,ms=20000){const end=Date.now()+ms;while(Date.now()<end){if(fn())return;await sleep(25);}throw Error('Missing '+label+'; '+JSON.stringify({places:latest.world.places,money:latest.money,errors,steps}));}
 async function connect(role:'vlad'|'alina'){
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);
  let ready=false;
  const send=(o:object)=>ws.send(JSON.stringify(o));
  ws.on('message',raw=>{const p=JSON.parse(raw.toString()) as ServerPacket;if(p.type==='ready')ready=true;if(p.type==='snapshot'&&role==='vlad')latest=p.state;if(role==='vlad')inbox.push(p);if(p.type==='error')errors.push(role+': '+p.reason);if(p.type==='task_started'&&p.role===role){steps.push(role+':'+p.label);if(p.arrivalGroup!==undefined)send({type:'pair_arrival',taskId:p.taskId,group:p.arrivalGroup});}});
  await once(ws,'open');send({type:'auth',role,code:files.access[role]});await until(()=>ready,'login '+role);return send;
 }
 const both=(place:string)=>roles.every(r=>latest.world.places[r]===place);
 const settled=()=>roles.every(r=>!activeCarRide(latest,r));
 try{
  const v=await connect('vlad'),a=await connect('alina');await until(()=>inbox.some(p=>p.type==='online'&&p.online.length===2),'both online');
  v({type:'fitness_book',at:fitnessBookingSlots(gameMinutes(initial.clock))[0]});await until(()=>fitnessProfile(latest,'vlad').booking!==undefined,'free booking');assert.equal(latest.money,100000);
  v({type:'fitness_coach_pass',focus:'strength',expectedMoney:100000});await until(()=>latest.money===88100,'coach purchase');assert.ok(fitnessAccess(latest,'vlad'));
  v({type:'fitness_pass',pass:'ten',expectedMoney:88100});await until(()=>errors.length===1,'reject overlapping pass');assert.equal(latest.money,88100);
  a({type:'fitness_pass',pass:'single',expectedMoney:88100});await until(()=>latest.money===87300,'Alina ticket');
  v({type:'fitness_trip'});await until(()=>inbox.some(p=>p.type==='world_event'&&p.role==='vlad'&&p.message.includes('Предложение')),'fitness offer');assert.ok(both('home'));a({type:'fitness_trip'});await until(()=>both('fitness'),'fitness arrival');
  await until(settled,'fitness ride finished');await until(()=>!!fitnessProfile(latest,'vlad').coachReport?.complete,'coach complete',30000);
  assert.equal(fitnessProfile(latest,'vlad').coachReport!.exercises.length,3);assert.ok(fitnessProfile(latest,'vlad').coachReport!.sauna);assert.equal(latest.money,87300);
  async function returnHome(role:'vlad'|'alina',place:'fitness'|'spa',send:(o:object)=>void){
   const station=place+'-exit',mark=inbox.length;send({type:'approach',place,station});
   await until(()=>inbox.slice(mark).some(p=>p.type==='world_path'&&p.role===role&&p.station===station),'exit approach '+role);
   send({type:'travel',place:'district',via:station});await until(()=>latest.world.places[role]==='home','return '+role);
  }
  await returnHome('alina','fitness',a);await returnHome('vlad','fitness',v);await until(settled,'home ride finished');assert.ok(both('home'));assert.equal(latest.world.carDriver,undefined);
  assert.equal(fitnessAccess(latest,'alina'),false);assert.ok(fitnessAccess(latest,'vlad'));
  v({type:'spa_trip',pass:'package'});await until(()=>inbox.some(p=>p.type==='world_event'&&p.role==='vlad'&&p.message.includes('пакет SPA')),'spa offer');assert.equal(latest.money,87300);
  a({type:'spa_trip',pass:'package'});await until(()=>both('spa'),'spa arrival');assert.equal(latest.money,82400);await until(settled,'spa ride finished');
  v({type:'spa_program',program:'recovery',together:true});await until(()=>inbox.some(p=>p.type==='world_event'&&p.role==='alina'&&p.message.includes('предлагает SPA')),'spa program offer');a({type:'spa_program',program:'recovery',together:true});
  await until(()=>inbox.some(p=>p.type==='world_event'&&p.role==='vlad'&&p.message==='Совместная программа SPA завершена'),'paired wellness complete',30000);
  for(const role of roles)assert.ok(latest.world.spa?.[role]?.used.includes('spaMassage'),role+' included massage');
  assert.equal(latest.money,82400);
  await returnHome('alina','spa',a);await returnHome('vlad','spa',v);await until(settled,'final return');assert.ok(both('home'));
  const final=files.load();assert.equal(final.money,82400);assert.equal(final.world.carDriver,undefined);assert.equal(final.world.spa?.vlad,undefined);assert.equal(final.world.spa?.alina,undefined);
  assert.equal(final.ledger.filter(e=>e.kind==='expense'&&e.category==='services').length,3);assert.equal(errors.length,1,errors.join(';'));
  console.log('WELLNESS FULL CYCLE OK: 100000 -> 88100 -> 87300 -> 82400');
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
