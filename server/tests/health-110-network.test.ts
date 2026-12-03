import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState,type ServerPacket,type CharacterId} from '../../src/shared/protocol';
import {initialHealth,humanHealth,petHealth,CLINIC_SERVICES,VET_SERVICES,clinicDenial,vetDenial} from '../../src/shared/health';
import {approachFor,stationById} from '../../src/shared/locations';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
test('110: two clients complete independent medical tasks, cancel without charge and persist records',{timeout:30000},async()=>{
 const dir=mkdtempSync(join(tmpdir(),'health110-network-')),files=openServerFiles(dir),seed=initialState();
 seed.money=100000;seed.autonomy={vlad:'off',alina:'off'};seed.health=initialHealth();
 seed.health.people.vlad.illness={id:'cold',remaining:1440,diagnosed:false};seed.health.pets.simba.illness={id:'stress',remaining:1440,diagnosed:false};
 seed.world.places.vlad='clinic';seed.world.places.alina='work-clinic';seed.world.vetVisit={owner:'alina',pet:'simba'};seed.world.carDriver='vlad';seed.world.miniDriver='alina';
 for(const [role,place,id] of [['vlad','clinic','clinic-doctor'],['alina','work-clinic','service']] as const)Object.assign(seed.characters[role],approachFor(stationById(place,id)!,role),{pose:'idle'});
 files.save(seed);const start=()=>startServer({port:0,dataDir:dir,taskTimeScale:.12,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});let server=await start();
 const sockets:WebSocket[]=[];const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
 async function connect(role:CharacterId){
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);const inbox:ServerPacket[]=[];
  ws.on('message',raw=>inbox.push(JSON.parse(raw.toString())));
  const send=(o:object)=>ws.send(JSON.stringify(o));await once(ws,'open');send({type:'auth',role,code:files.access[role]});
  async function take<T extends ServerPacket['type']>(type:T,pred:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
   const end=Date.now()+10000;while(Date.now()<end){const i=inbox.findIndex(p=>p.type===type&&pred(p as Extract<ServerPacket,{type:T}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;await sleep(20);}
   throw Error('Missing '+type+' '+JSON.stringify(inbox.filter(p=>p.type==='error'||p.type==='task_ended')));
  }
  await take('ready');return {send,take,ws};
 }
 try{
  const v=await connect('vlad'),a=await connect('alina');
  v.send({type:'local_activity',station:'clinic-doctor',action:'clinicExam'});
  a.send({type:'local_activity',station:'service',action:'vetExam'});
  const [vt,at]=await Promise.all([v.take('task_started',p=>p.role==='vlad'),a.take('task_started',p=>p.role==='alina')]);
  assert.equal(files.load().money,100000);
  if(vt.arrivalGroup!==undefined)v.send({type:'pair_arrival',taskId:vt.taskId,group:vt.arrivalGroup});
  if(at.arrivalGroup!==undefined)a.send({type:'pair_arrival',taskId:at.taskId,group:at.arrivalGroup});
  await Promise.all([v.take('task_active',p=>p.taskId===vt.taskId),a.take('task_active',p=>p.taskId===at.taskId)]);
  a.send({type:'cancel_task',taskId:at.taskId});
  await a.take('task_ended',p=>p.taskId===at.taskId&&p.outcome==='cancelled');
  await v.take('task_ended',p=>p.taskId===vt.taskId&&p.outcome==='completed');
  let saved=files.load();assert.equal(saved.money,100000-CLINIC_SERVICES.clinicExam.price);assert.ok(humanHealth(saved,'vlad').illness?.diagnosed);assert.equal(petHealth(saved,'simba').illness?.diagnosed,false);assert.equal(petHealth(saved,'simba').history,undefined);
  a.send({type:'local_activity',station:'service',action:'vetExam'});const again=await a.take('task_started',p=>p.role==='alina'&&p.taskId!==at.taskId);
  if(again.arrivalGroup!==undefined)a.send({type:'pair_arrival',taskId:again.taskId,group:again.arrivalGroup});
  await a.take('task_ended',p=>p.taskId===again.taskId&&p.outcome==='completed');
  saved=files.load();assert.equal(saved.money,100000-CLINIC_SERVICES.clinicExam.price-VET_SERVICES.vetExam.price);assert.ok(petHealth(saved,'simba').illness?.diagnosed);assert.equal(petHealth(saved,'simba').history?.length,1);assert.equal(humanHealth(saved,'vlad').history?.length,1);
  a.send({type:'local_activity',station:'service',action:'vetExam'});await a.take('error');assert.equal(files.load().money,saved.money);
  const stateV=await v.take('snapshot',p=>p.state.money===saved.money),stateA=await a.take('snapshot',p=>p.state.money===saved.money);assert.deepEqual(stateV.state.health,stateA.state.health);
  sockets.forEach(s=>s.terminate());await server.close();server=await start();await connect('vlad');assert.deepEqual(files.load().health,saved.health);assert.equal(files.load().money,saved.money);
  console.log('HEALTH110 NETWORK PASS: 100000 -> '+saved.money);
 }finally{sockets.forEach(s=>s.terminate());if(server.httpServer.listening)await server.close();rmSync(dir,{recursive:true,force:true});}
});
test('110: all availability explanations agree with service gates',()=>{
 const s=initialState();s.health=initialHealth();
 assert.equal(clinicDenial(s,'vlad','clinicCheckup'),undefined);assert.ok(clinicDenial(s,'vlad','clinicMedicine'));
 assert.equal(vetDenial(s,'simba','vetCheckup'),undefined);assert.ok(vetDenial(s,'simba','vetVaccination'));
 s.health.people.vlad.illness={id:'cold',remaining:1440,diagnosed:false};assert.equal(clinicDenial(s,'vlad','clinicExam'),undefined);assert.ok(clinicDenial(s,'vlad','clinicDiagnosis'));
 s.health.pets.simba.illness={id:'stress',remaining:1440,diagnosed:true};assert.equal(vetDenial(s,'simba','vetTreatment'),undefined);assert.ok(vetDenial(s,'simba','vetExam'));
});
