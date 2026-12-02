import { addReadyFood } from '../../src/shared/readyFood';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket, { type RawData } from 'ws';
import { INITIAL_AUTONOMY, autonomyCandidates, thoughtFor, validAutonomy } from '../../src/shared/autonomy';
import { furnitureUseLocation } from '../../src/shared/furnitureUse';
import { leisureDurationMs, planLeisure } from '../home';
import { initialState, points, type CharacterId, type GameState, type ServerPacket } from '../../src/shared/protocol';
import { openServerFiles } from '../storage';
import { startServer } from '../server';

function waitFor(ws:WebSocket,accepted:(packet:ServerPacket)=>boolean,timeoutMs=4000):Promise<ServerPacket>{
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{ws.off('message',received);reject(new Error('Timed out waiting for expected autonomy packet'));},timeoutMs);
    function received(raw:RawData){
      const packet=JSON.parse(raw.toString()) as ServerPacket;
      if(!accepted(packet))return;
      clearTimeout(timer);ws.off('message',received);resolve(packet);
    }
    ws.on('message',received);
  });
}
async function enter(port:number,role:CharacterId,code:string):Promise<WebSocket>{
  const ws=new WebSocket('ws://127.0.0.1:'+port+'/sync');
  await once(ws,'open');
  const promise=waitFor(ws,p=>p.type==='ready'||p.type==='error');
  ws.send(JSON.stringify({type:'auth',role,code}));
  assert.equal((await promise).type,'ready');
  return ws;
}
async function setup(seed?:GameState,fast=false,idleMs=60,clockStepMs=2400,holdClockUntilJoined=false,taskScale=.08){
  const dir=mkdtempSync(join(tmpdir(),'sim-life-017-autonomy-'));
  if(seed)openServerFiles(dir).save(seed);
  const clock={now:0};
  let clockEnabled=!holdClockUntilJoined;
  const ticking=fast?setInterval(()=>{if(clockEnabled)clock.now+=clockStepMs;},20):undefined;
  const server=await startServer({port:0,dataDir:dir,taskTimeScale:taskScale,
    ...(fast?{lifeClock:{now:()=>clock.now,tickMs:20},
      autonomyTiming:{idleMs,careCooldownMs:120,leisureCooldownMs:200}}:{})});
  const keys=JSON.parse(readFileSync(join(dir,'access.json'),'utf-8')) as Record<CharacterId,string>;
  const sockets:WebSocket[]=[];
  return {
    dir,server,keys,sockets,
    startClock(){clockEnabled=true;},
    async join(role:CharacterId){const ws=await enter(server.port,role,keys[role]);sockets.push(ws);return ws;},
    async close(){if(ticking)clearInterval(ticking);for(const ws of sockets)ws.terminate();await server.close();
      rmSync(dir,{recursive:true,force:true});},
  };
}
function send(ws:WebSocket,packet:object){ws.send(JSON.stringify(packet));}

test('Old 0.16 households migrate to autonomy off for BOTH residents without changing family',()=>{
  const state=initialState();
  assert.deepEqual(state.autonomy,INITIAL_AUTONOMY);
  assert.equal(validAutonomy({vlad:'full',alina:'needs'}),true);
  assert.equal(validAutonomy({vlad:'all',alina:'needs'}),false);
  assert.equal(validAutonomy({vlad:'full',alina:'needs',guest:'full'}),false);
  const legacy=structuredClone(state) as Partial<GameState>;
  delete legacy.autonomy;
  const dir=mkdtempSync(join(tmpdir(),'sim-life-017-save-'));
  try{
    openServerFiles(dir);
    writeFileSync(join(dir,'household.json'),JSON.stringify(legacy));
    const loaded=openServerFiles(dir).load();
    assert.deepEqual(loaded.autonomy,INITIAL_AUTONOMY);
    assert.equal(loaded.money,legacy.money);
    assert.deepEqual(loaded.pantry,legacy.pantry);
    assert.deepEqual(loaded.characters,legacy.characters);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Three modes: off does nothing; care uses existing real tasks; full adds preferences, never shopping',()=>{
  const state=initialState();
  state.characters.vlad.hunger=18;
  state.characters.vlad.energy=70;
  state.meals.omelette=2;
  addReadyFood(state,'meal','omelette',2,'table');
  assert.deepEqual(autonomyCandidates(state,'vlad'),[]);
  state.autonomy.vlad='needs';
  const eat=autonomyCandidates(state,'vlad');
  assert.equal(eat[0].command.type,'eat');
  assert.equal(eat[0].need,'hunger');
  assert.equal(autonomyCandidates(state,'alina').length,0);
  state.meals.omelette=0;
  state.pantry.eggs=0;
  state.pantry.bread=0;
  assert.equal(autonomyCandidates(state,'vlad').some(x=>['buy','checkout','travel'].includes(x.command.type)),false);
  state.characters.vlad.hunger=80;
  state.characters.vlad.fun=22;
  assert.equal(autonomyCandidates(state,'vlad').some(x=>x.command.type==='pet_action'),false);
  state.autonomy.vlad='full';
  assert.ok(autonomyCandidates(state,'vlad').some(x=>x.command.type==='pet_action'));
});

test('Personal wishes vary by resident and reflect real physical needs',()=>{
  const state=initialState();
  Object.assign(state.characters.vlad,{bladder:11,hunger:92,energy:95});
  Object.assign(state.characters.alina,{bladder:95,hunger:15,energy:99});
  assert.equal(thoughtFor(state,'vlad').need,'bladder');
  assert.equal(thoughtFor(state,'alina').need,'hunger');
  assert.notEqual(thoughtFor(state,'vlad').text,thoughtFor(state,'alina').text);
});

test('Only the authenticated resident can set their mode; mode persists after restart',async()=>{
  const ctx=await setup();
  try{
    const vlad=await ctx.join('vlad');
    const alina=await ctx.join('alina');
    const both=[waitFor(vlad,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='full'),
      waitFor(alina,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='full')];
    send(vlad,{type:'autonomy_mode',role:'alina',mode:'full'});
    const results=await Promise.all(both);
    for(const event of results)if(event.type==='snapshot')assert.deepEqual(event.state.autonomy,{vlad:'full',alina:'off'});
    const invalid=waitFor(vlad,p=>p.type==='error');
    send(vlad,{type:'autonomy_mode',mode:'magic'});
    assert.match((await invalid as Extract<ServerPacket,{type:'error'}>).reason,/Неизвестный режим/);
    const next=waitFor(alina,p=>p.type==='snapshot'&&p.state.autonomy.alina==='needs');
    send(alina,{type:'autonomy_mode',mode:'needs'});await next;
    const saved=openServerFiles(ctx.dir).load();
    assert.deepEqual(saved.autonomy,{vlad:'full',alina:'needs'});
  }finally{await ctx.close();}
});

test('Default off prevents legacy unsolicited chores; turning on care triggers an actual task',async()=>{
  const seed=initialState();
  seed.characters.vlad.bladder=12;
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    const messages:ServerPacket[]=[];
    ws.on('message',raw=>messages.push(JSON.parse(raw.toString()) as ServerPacket));
    await new Promise(resolve=>setTimeout(resolve,300));
    assert.equal(messages.some(p=>p.type==='task_started'),false,'Off means no automatic chores');
    const start=waitFor(ws,p=>p.type==='task_started'&&p.role==='vlad'&&p.automatic===true,4500);
    send(ws,{type:'autonomy_mode',mode:'needs'});
    const task=await start;
    if(task.type!=='task_started')return;
    assert.equal(task.command.type,'act');
    if(task.command.type==='act')assert.equal(task.command.actionId,'toiletUse');
    const finish=waitFor(ws,p=>p.type==='task_ended'&&p.taskId===task.taskId);
    const outcome=await finish;
    if(outcome.type==='task_ended')assert.equal(outcome.outcome,'completed');
    assert.ok(openServerFiles(ctx.dir).load().characters.vlad.bladder>=99,
      'Normal passage of time may drain a fraction immediately after toilet use');
  }finally{await ctx.close();}
});

test('Manual instruction preempts an automatic chore; switching off cancels autonomy immediately',async()=>{
  const seed=initialState();
  seed.characters.vlad.bladder=12;
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    const first=waitFor(ws,p=>p.type==='task_started'&&p.automatic===true,4500);
    send(ws,{type:'autonomy_mode',mode:'needs'});
    const task=await first;
    if(task.type!=='task_started')return;
    const cancelled=waitFor(ws,p=>p.type==='task_ended'&&p.taskId===task.taskId);
    const manual=waitFor(ws,p=>p.type==='task_started'&&p.automatic!==true&&p.role==='vlad');
    send(ws,{type:'act',actionId:'kitchenWash'});
    const [end,start]=await Promise.all([cancelled,manual]);
    if(end.type==='task_ended')assert.equal(end.outcome,'cancelled');
    if(start.type==='task_started')assert.equal(start.command.type,'act');
    const off=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='off');
    send(ws,{type:'autonomy_mode',mode:'off'});await off;
    assert.equal(openServerFiles(ctx.dir).load().autonomy.vlad,'off');
  }finally{await ctx.close();}
});

test('Full autonomy performs harmless leisure without spending money and yields to manual play',async()=>{
  const seed=initialState();
  seed.autonomy.vlad='full';
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    const leisure=await waitFor(ws,p=>p.type==='home_leisure'&&p.activity!==null,4200);
    assert.equal(leisure.type,'home_leisure');
    if(leisure.type!=='home_leisure')return;
    assert.deepEqual(leisure.roles,['vlad']);
    assert.ok(['tv','computer','simba','verdell'].includes(leisure.activity??''));
    assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
    const stopped=waitFor(ws,p=>p.type==='home_leisure'&&p.activity===null);
    const started=waitFor(ws,p=>p.type==='task_started'&&p.role==='vlad');
    send(ws,{type:'act',actionId:'kitchenWash'});
    await Promise.all([stopped,started]);
    assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
    const disabled=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='off');
    send(ws,{type:'autonomy_mode',mode:'off'});
    await disabled;
  }finally{await ctx.close();}
});

test('Shared spontaneous conversation requires both residents in full mode and stops when either takes control',async()=>{
  const seed=initialState();
  seed.autonomy={vlad:'full',alina:'full'};
  // Shared chat is scheduled within a 125-game-minute window. This test
  // accelerates the clock only 9x rather than 120x: scheduling two WebSocket
  // clients must not depend on CI machine speed to stay in that window.
  seed.clock.minute=410;
  assert.ok(planLeisure(seed,'vlad','chat'),'shared chat needs a reachable Vlad meeting spot');
  assert.ok(planLeisure(seed,'alina','chat'),'shared chat needs a reachable Alina meeting spot');
  // Both clients join, then clear a short idle delay with a 9x game clock.
  // The server's pairing grace protects the small difference in login ticks.
  const ctx=await setup(seed,true,250,180,true);
  try{
    const [vlad,alina]=await Promise.all([ctx.join('vlad'),ctx.join('alina')]);
    const log:string[]=[];
    for(const [role,ws] of [['vlad',vlad],['alina',alina]] as const){
      let snapshots=0;
      ws.on('message',(raw:RawData)=>{
        const p=JSON.parse(raw.toString()) as ServerPacket;
        if(p.type==='home_leisure')log.push(role+' leisure:'+p.activity+' roles:'+p.roles.join(','));
        if(p.type==='task_started')log.push(role+' task:'+p.command.type+' automatic:'+p.automatic);
        if(p.type==='snapshot'&&snapshots++%12===0)
          log.push(role+' clock:'+p.state.clock.minute.toFixed(1)+' places:'+
            JSON.stringify(p.state.world.places)+' autonomy:'+JSON.stringify(p.state.autonomy));
        if(log.length>90)log.shift();
      });
    }
    const started=waitFor(vlad,p=>p.type==='home_leisure'&&p.activity==='chat'||p.type==='conversation'&&p.remainingMs>0||p.type==='task_started'&&p.role==='vlad'&&p.automatic===true&&p.command.type==='together',9500);
    // Both sockets and the event listener are ready before game-time moves.
    // This tests a synchronized conversation, not the relative speed of two
    // unrelated WebSocket handshakes on a busy CI runner.
    ctx.startClock();
    const event=await started.catch(error=>{throw new Error(
      'Chat did not start: '+String(error)+'; trace='+JSON.stringify(log.slice(-60)));});
    if(event.type==='home_leisure'){
      assert.deepEqual(event.roles,['vlad','alina']);assert.ok(event.routes.vlad&&event.routes.alina);
    }else if(event.type==='task_started'){
      assert.equal(event.automatic,true);assert.equal(event.command.type,'together');assert.ok(event.home?.pair);
    }else assert.ok(event.type==='conversation'&&event.remainingMs>0);
    const stopped=waitFor(alina,p=>event.type==='home_leisure'?p.type==='home_leisure'&&p.activity===null:event.type==='conversation'?p.type==='conversation'&&p.remainingMs===0:p.type==='task_ended'&&p.role==='vlad'&&p.taskId===event.taskId&&p.outcome==='cancelled');
    send(alina,{type:'act',actionId:'kitchenWash'});
    const cancellation=await stopped.catch(error=>{throw new Error(
      'Chat did not stop: '+String(error)+'; trace='+JSON.stringify(log.slice(-60)));});
    if(cancellation.type==='home_leisure')assert.deepEqual(cancellation.roles,['alina','vlad']);
    assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
  }finally{await ctx.close();}
});

test('Autonomous sleep uses a purchased real bed and disabling autonomy wakes the resident',async()=>{
  const seed=initialState();
  seed.autonomy.vlad='needs';
  seed.furnishing.soldFixtures=['bed'];
  seed.furnishing.placed=[{id:1,sku:'bed-aurora',finish:'sage',x:-6.97,z:-5.88,rotation:0}];
  seed.furnishing.nextId=2;
  seed.characters.vlad.energy=15;
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    const asleep=waitFor(ws,p=>p.type==='snapshot'&&p.state.characters.vlad.pose==='sleep',4300);
    const event=await asleep;
    if(event.type!=='snapshot')return;
    assert.equal(event.state.characters.vlad.sleepingOn,1);
    assert.equal(event.state.characters.vlad.sleepMode,'full');
    const awake=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='off'&&
      p.state.characters.vlad.pose==='idle',4300);
    send(ws,{type:'autonomy_mode',mode:'off'});
    await awake;
    assert.equal(openServerFiles(ctx.dir).load().characters.vlad.pose,'idle');
  }finally{await ctx.close();}
});

test('When old sofa and desktop are sold, autonomy selects an actual installed replacement',()=>{
  const state=initialState();
  state.autonomy.vlad='full';
  state.furnishing.soldFixtures=['sofa','desk'];
  state.furnishing.placed=[
    {id:1,sku:'sofa-luna',finish:'sage',x:-2.35,z:2.02,rotation:2},
    {id:2,sku:'desk-large',finish:'sage',x:7.2,z:-6.7,rotation:0},
  ];
  state.characters.vlad.fun=22;
  const actions=autonomyCandidates(state,'vlad');
  assert.ok(actions.every(x=>x.command.type!=='act'||x.command.actionId!=='deskGames'),
    'Never use an invisible old desk');
  assert.ok(actions.some(x=>x.command.type==='furniture_use'), 'Prefer a real replacement station');
});

test('A sold original bookshelf does not prevent using a purchased shelf for autonomous reading',()=>{
  const state=initialState();
  state.autonomy.alina='full';
  state.characters.alina.fun=20;
  state.furnishing.soldFixtures=['bookcase'];
  state.furnishing.placed=[{id:19,sku:'shelf-open',finish:'sage',x:8.97,z:-4.49,rotation:0}];
  const choices=autonomyCandidates(state,'alina');
  assert.ok(choices.some(({command})=>command.type==='furniture_use'&&
    command.furnitureId===19&&command.action==='read_book'));
  assert.ok(choices.every(({command})=>command.type!=='read_book'),
    'Never select an invisible sold bookshelf');
});

test('Off keeps the 0.16 occasional autonomous leisure instead of freezing the house',async()=>{
  const ctx=await setup(undefined,true);
  try{
    const ws=await ctx.join('vlad');
    const event=await waitFor(ws,p=>p.type==='home_leisure'&&p.activity!==null,4300);
    if(event.type!=='home_leisure')return;
    assert.deepEqual(event.roles,['vlad']);
    assert.ok(['tv','computer','simba','verdell'].includes(event.activity??''));
    assert.equal(openServerFiles(ctx.dir).load().autonomy.vlad,'off');
    assert.equal(openServerFiles(ctx.dir).load().money,10000);
  }finally{await ctx.close();}
});

test('Off still rescues a genuinely critical need using the old 8% rule',async()=>{
  const seed=initialState();
  seed.characters.vlad.bladder=7;
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    const task=await waitFor(ws,p=>p.type==='task_started'&&p.automatic===true,4300);
    if(task.type!=='task_started')return;
    assert.equal(task.command.type,'act');
    if(task.command.type==='act')assert.equal(task.command.actionId,'toiletUse');
    const finished=await waitFor(ws,p=>p.type==='task_ended'&&p.taskId===task.taskId,4300);
    if(finished.type==='task_ended')assert.equal(finished.outcome,'completed');
    assert.equal(openServerFiles(ctx.dir).load().autonomy.vlad,'off');
    assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
  }finally{await ctx.close();}
});

test('Explicit passwordless previews use isolated saves, while the production port stays protected',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'sim-life-017-no-code-'));
  try{
    await assert.rejects(startServer({port:3111,host:'0.0.0.0',dataDir:dir,testNoCodes:true}),
      /Passwordless test mode/);
    const preview=await startServer({port:0,host:'127.0.0.1',dataDir:dir,testNoCodes:true});
    let ws:WebSocket|undefined;
    try{
      const health=await fetch('http://127.0.0.1:'+preview.port+'/health');
      assert.equal(health.ok,true);
      assert.equal((await health.json() as {testNoCodes:boolean}).testNoCodes,true);
      ws=await enter(preview.port,'vlad','TEST-LOCAL-NO-CODES');
      assert.equal(ws.readyState,WebSocket.OPEN);
    }finally{
      ws?.terminate();
      await preview.close();
    }
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Autonomous leisure approaches real installed replacement furniture',()=>{
  const state=initialState();
  state.furnishing.soldFixtures=['sofa','desk'];
  state.furnishing.placed=[
    {id:1,sku:'sofa-luna',finish:'sage',x:-2.35,z:2.02,rotation:2},
    {id:2,sku:'desk-large',finish:'sage',x:7.2,z:-6.7,rotation:0},
  ];
  state.furnishing.nextId=3;
  for(const [activity,id,action] of [
    ['tv',1,'free_tv'],['computer',2,'deskGames'],
  ] as const){
    const expected=furnitureUseLocation(state,'vlad',id,action);
    const leisure=planLeisure(state,'vlad',activity);
    assert.ok(expected,'Purchased furniture must be reachable for '+activity);
    assert.deepEqual(leisure,expected.route,'Leisure must use real furniture coordinates');
  }
  assert.ok(planLeisure(state,'vlad','computer'),'A real purchased desk remains usable');
});

test('Downgrading full autonomy stops spontaneous leisure without disabling basic care',async()=>{
  const seed=initialState();
  seed.autonomy.vlad='full';
  const ctx=await setup(seed,true);
  try{
    const ws=await ctx.join('vlad');
    await waitFor(ws,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity!==null,4500);
    const stopped=waitFor(ws,p=>p.type==='home_leisure'&&p.activity===null);
    const changed=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='needs');
    send(ws,{type:'autonomy_mode',mode:'needs'});
    await Promise.all([stopped,changed]);
    assert.equal(openServerFiles(ctx.dir).load().autonomy.vlad,'needs');
  }finally{await ctx.close();}
});

test('Long-distance autonomous leisure lasts long enough to walk and perform the activity',()=>{
  assert.equal(leisureDurationMs({from:{x:0,z:0},path:[]}),16000);
  const route={from:{x:0,z:0},path:[{x:0,z:15},{x:15,z:15}]};
  const duration=leisureDurationMs(route);
  assert.ok(duration>26000,'A long trip needs walking time plus leisure time');
  assert.ok(duration>=30000/1.8+10000);
});

test('A completed manual walk no longer freezes needs autonomy forever',async()=>{
  const seed=initialState();
  seed.characters.vlad.bladder=12;
  const ctx=await setup(seed,true,60);
  try{
    const ws=await ctx.join('vlad');
    const walked=waitFor(ws,p=>p.type==='world_path'&&p.role==='vlad',2000);
    send(ws,{type:'walk',place:'home',x:.5,z:4.1});
    const path=await walked;
    assert.equal(path.type,'world_path');
    if(path.type!=='world_path')return;
    assert.ok(path.path.length>0);
    const changed=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='needs',1000);
    const resumed=waitFor(ws,p=>p.type==='task_started'&&p.role==='vlad'&&p.automatic===true,5000);
    send(ws,{type:'autonomy_mode',mode:'needs'});
    await changed;
    const task=await resumed;
    assert.equal(task.type,'task_started');
    if(task.type==='task_started')assert.equal(task.command.type,'act');
  }finally{await ctx.close();}
});

 test('Needs mode independently serves refrigerated food and eats at 50 percent without spending',async()=>{
 const seed=initialState();seed.autonomy.vlad='needs';
 Object.assign(seed.characters.vlad,{hunger:49,energy:90,bladder:90,hygiene:90,social:90,fun:90,comfort:90});
 seed.meals.omelette=1;addReadyFood(seed,'meal','omelette',1,'fridge');
 const ctx=await setup(seed,true,60,600,true);
 try{
 const ws=await ctx.join('vlad');
 const served=waitFor(ws,p=>p.type==='task_started'&&p.automatic===true&&p.command.type==='act'&&p.command.actionId==='kitchenServe',8000);
 const eaten=waitFor(ws,p=>p.type==='snapshot'&&p.state.meals.omelette===0&&p.state.characters.vlad.hunger>50,10000);
 ctx.startClock();await Promise.all([served,eaten]);
 assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
 }finally{await ctx.close();}
 });


test('Full resident independently uses the other sofa seat while manually controlled partner watches TV',async()=>{
  const seed=initialState();
  seed.clock.minute=780;
  for(const r of ['vlad','alina'] as const)Object.assign(seed.characters[r],{hunger:95,energy:95,hygiene:95,bladder:95,fun:95,comfort:95,social:95,pose:'idle'});
  const ctx=await setup(seed,true,60,10,false,.65);
  try{
    const vlad=await ctx.join('vlad'),alina=await ctx.join('alina');
    const start=waitFor(vlad,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='free_tv');
    send(vlad,{type:'free_tv'});const tv=await start;
    assert.equal(tv.type,'task_started');
    if(tv.type!=='task_started')return;
    const active=waitFor(vlad,p=>p.type==='task_active'&&p.taskId===tv.taskId,12000);
    await active;
    const companion=waitFor(alina,p=>p.type==='task_started'&&p.role==='alina'&&p.automatic===true&&p.command.type==='act'&&['sofaRest','sofaScroll'].includes(p.command.actionId),12000);
    send(alina,{type:'autonomy_mode',mode:'full'});
    const next=await companion;
    assert.equal(next.type,'task_started');
    if(next.type==='task_started'){
      assert.equal(next.home?.station,'sofa');
      assert.notDeepEqual(next.home?.route.path.at(-1),tv.home?.route.path.at(-1));
    }
    assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
  }finally{await ctx.close();}
});

test('Full resident chooses a real table activity during a manual cooking session',async()=>{
 const seed=initialState();seed.clock.minute=780;seed.pantry.milk=1;
 for(const r of ['vlad','alina'] as const)Object.assign(seed.characters[r],{hunger:95,energy:95,hygiene:95,bladder:95,fun:95,comfort:95,social:95,pose:'idle'});
 const ctx=await setup(seed,true,60,10,false,.85);
 try{
  const vlad=await ctx.join('vlad'),alina=await ctx.join('alina');
  const start=waitFor(vlad,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='cook');
  send(vlad,{type:'cook',recipe:'omelette'});const task=await start;
  if(task.type!=='task_started')throw new Error('Expected cooking task');
  await waitFor(vlad,p=>p.type==='task_active'&&p.taskId===task.taskId,20000);
  const companion=waitFor(alina,p=>p.type==='task_started'&&p.role==='alina'&&p.automatic===true&&p.command.type==='act'&&['tablePlan','tableRest'].includes(p.command.actionId),12000);
  send(alina,{type:'autonomy_mode',mode:'full'});const next=await companion;
  if(next.type!=='task_started')throw new Error('Expected table task');
  assert.equal(next.home?.station,'table');assert.notDeepEqual(next.home?.route.path.at(-1),task.home?.route.path.at(-1));
  assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
 }finally{await ctx.close();}
});
test('Full resident selects reading or the office chair while partner works on desktop',async()=>{
 const seed=initialState();seed.clock.minute=780;
 for(const r of ['vlad','alina'] as const)Object.assign(seed.characters[r],{hunger:95,energy:95,hygiene:95,bladder:95,fun:95,comfort:95,social:95,pose:'idle'});
 Object.assign(seed.characters.vlad,points.desk);
 const ctx=await setup(seed,true,60,10,false,.85);
 try{
  const vlad=await ctx.join('vlad'),alina=await ctx.join('alina');
  const start=waitFor(vlad,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='act'&&p.command.actionId==='vladOrder');
  send(vlad,{type:'act',actionId:'vladOrder'});await start;
  await new Promise(resolve=>setTimeout(resolve,1500));
  const companion=waitFor(alina,p=>p.type==='task_started'&&p.role==='alina'&&p.automatic===true&&(p.command.type==='read_book'&&p.command.seat==='officeChair'||p.command.type==='act'&&p.command.actionId==='officeChairSit'),15000);
  send(alina,{type:'autonomy_mode',mode:'full'});const next=await companion;
  if(next.type!=='task_started')throw new Error('Expected office activity');
  assert.equal(next.home?.station,'officeChair');
  assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
 }finally{await ctx.close();}
});


test('Actual home order receives one automated coffee without ending or replacing the order',async()=>{
 const seed=initialState();seed.clock.minute=780;seed.pantry.coffeeNescafeGold=2;
 for(const r of ['vlad','alina'] as const)Object.assign(seed.characters[r],{hunger:95,energy:75,hygiene:95,bladder:95,fun:95,comfort:95,social:95,pose:'idle'});
 Object.assign(seed.characters.vlad,points.desk);Object.assign(seed.characters.alina,points.coffeeMaker);
 const ctx=await setup(seed,true,60,10,false,.25);
 try{
  const vlad=await ctx.join('vlad'),alina=await ctx.join('alina');
  const working=waitFor(vlad,p=>p.type==='snapshot'&&p.state.activeShifts.vlad?.job==='vibeSite'&&p.state.characters.vlad.pose==='work',12000);
  send(vlad,{type:'job_start',job:'vibeSite',device:'desktop'});const work=await working;
  if(work.type!=='snapshot')throw new Error('Expected live home shift');
  const shift=work.state.activeShifts.vlad!;
  const started=waitFor(alina,p=>p.type==='task_started'&&p.role==='alina'&&p.automatic===true&&p.command.type==='serve_work_coffee',12000);
  const served=waitFor(vlad,p=>p.type==='snapshot'&&p.state.activeShifts.vlad?.coffeeServed===true,20000);
  send(alina,{type:'autonomy_mode',mode:'full'});const cup=await started;
  if(cup.type!=='task_started')throw new Error('Expected coffee task');
  assert.equal(cup.home?.station,'workCoffee');
  const delivered=await served;if(delivered.type!=='snapshot')throw new Error('Expected delivery');
  assert.equal(delivered.state.pantry.coffeeNescafeGold,1);
  assert.equal(delivered.state.money,seed.money);
  assert.equal(delivered.state.characters.vlad.pose,'work');
  assert.equal(delivered.state.activeShifts.vlad?.endsAt,shift.endsAt);
  assert.equal(delivered.state.activeShifts.vlad?.targetPay,shift.targetPay);
 }finally{await ctx.close();}
});

test('Critical toilet need beats even lower energy and fun in both active modes',async()=>{
 for(const mode of ['needs','full'] as const){
  const seed=initialState();seed.autonomy.vlad=mode;
  Object.assign(seed.characters.vlad,{bladder:12,energy:9,fun:0,hunger:80,hygiene:90,social:90,comfort:90});
  const ctx=await setup(seed,true,60,600,true);
  try{
   const ws=await ctx.join('vlad');
   const start=waitFor(ws,p=>p.type==='task_started'&&p.role==='vlad'&&p.automatic===true,10000);
   ctx.startClock();
   const task=await start;assert.ok(task.type==='task_started');
   assert.deepEqual(task.command,{type:'act',actionId:'toiletUse'});
   assert.equal(openServerFiles(ctx.dir).load().money,seed.money);
  }finally{await ctx.close();}
 }
});
test('064 automatic sleep yields to a critical toilet need without interrupting manual sleep',async()=>{
  const seed=initialState();
  seed.autonomy={vlad:'needs',alina:'off'};
  for(const role of ['vlad','alina'] as const)Object.assign(seed.characters[role],{energy:10,bladder:22,hunger:95,hygiene:95});
  const ctx=await setup(seed,true,60,2000,true);
  try{
    const v=await ctx.join('vlad'),a=await ctx.join('alina');
    const manual=waitFor(a,p=>p.type==='snapshot'&&p.state.characters.alina.pose==='sleep');
    send(a,{type:'sleep_start',mode:'full'});await manual;
    const auto=waitFor(v,p=>p.type==='snapshot'&&p.state.characters.vlad.pose==='sleep'&&p.state.characters.vlad.sleepAutomatic===true);
    ctx.startClock();await auto;
    const toilet=await waitFor(v,p=>p.type==='task_started'&&p.role==='vlad'&&p.automatic===true&&p.command.type==='act'&&p.command.actionId==='toiletUse',6500);
    assert.equal(toilet.type,'task_started');
    const current=openServerFiles(ctx.dir).load();
    assert.equal(current.characters.vlad.sleepAutomatic,undefined);
    assert.equal(current.characters.alina.pose,'sleep');
    assert.equal(current.characters.alina.sleepAutomatic,undefined);
    assert.ok(current.characters.alina.bladder<=15);
    assert.equal(current.money,seed.money);
  }finally{await ctx.close();}
});

test('064 persisted automatic sleep retains its origin and can be disabled after restart',async()=>{
  const seed=initialState();seed.autonomy.vlad='needs';
  Object.assign(seed.characters.vlad,{energy:20,pose:'sleep',sleepingOn:'starter',sleepMode:'full',sleepAutomatic:true});
  const ctx=await setup(seed,true,60,2000,true);
  try{
    const v=await ctx.join('vlad');
    assert.equal(openServerFiles(ctx.dir).load().characters.vlad.sleepAutomatic,true);
    const awake=waitFor(v,p=>p.type==='snapshot'&&p.state.autonomy.vlad==='off'&&p.state.characters.vlad.pose==='idle');
    send(v,{type:'autonomy_mode',mode:'off'});await awake;
    const saved=openServerFiles(ctx.dir).load();
    assert.equal(saved.characters.vlad.sleepAutomatic,undefined);
    assert.equal(saved.characters.vlad.sleepMode,undefined);
  }finally{await ctx.close();}
});

test('071 automatic sleep selects another bed while partner reserves the starter',async()=>{
 const seed=initialState();seed.money=100000;
 seed.autonomy={vlad:'off',alina:'off'};
 seed.furnishing.placed=[{id:1,sku:'bed-solo',finish:'ivory',x:13,z:-5.7,rotation:0}];seed.furnishing.nextId=2;
 Object.assign(seed.characters.alina,{energy:15,hunger:95,bladder:95,hygiene:95,comfort:95,fun:95,social:95});
 // Keep the reservation window long enough for a real clock tick under CI load.
 // A sleeping cat must not introduce a random competing bed reservation.
 const cat=seed.pets.simba,goal={...cat.position};
 cat.routine={kind:'sleep',target:0,startedAt:480,until:1000,goal,route:{from:goal,path:[goal]}};
 const ctx=await setup(seed,true,60,2400,true,.95);
 try{
  const v=await ctx.join('vlad'),a=await ctx.join('alina');
  assert.equal(openServerFiles(ctx.dir).load().pets.simba.routine?.kind,'sleep');
  const started=waitFor(a,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='act'&&p.command.actionId==='bedMake');
  let ended=false;
  a.on('message',raw=>{const p=JSON.parse(raw.toString()) as ServerPacket;if(p.type==='task_ended'&&p.role==='vlad')ended=true;});
  send(v,{type:'act',actionId:'bedMake'});const task=await started;assert.equal(task.type,'task_started');
  assert.ok(task.durationMs>=6000,'reservation must outlast the first autonomy tick');
  const asleep=waitFor(a,p=>p.type==='snapshot'&&p.state.characters.alina.sleepAutomatic===true,10000);
  const mode=waitFor(a,p=>p.type==='snapshot'&&p.state.autonomy.alina==='needs');
  send(a,{type:'autonomy_mode',mode:'needs'});await mode;ctx.startClock();
  const event=await asleep;assert.equal(event.type,'snapshot');assert.equal(event.state.characters.alina.sleepingOn,1);
  assert.equal(ended,false,'alternative must be selected before the starter is released');
  assert.equal(event.state.money,100000);
 }finally{await ctx.close();}
});

test('073 live autonomy cooks and eats an available meal below 16 percent energy without buying supplies',async()=>{
 const seed=initialState();seed.money=100000;
 seed.autonomy={vlad:'needs',alina:'off'};
 Object.assign(seed.characters.vlad,{hunger:4,energy:13,bladder:95,hygiene:95,fun:95,comfort:95,social:95,pose:'idle'});
 for(const key of Object.keys(seed.pantry) as (keyof typeof seed.pantry)[])seed.pantry[key]=0;
 seed.pantry.eggs=2;seed.pantry.milk=1;
 const ctx=await setup(seed,true,60,600,true,.05);
 try{
  const v=await ctx.join('vlad');
  const cooking=waitFor(v,p=>p.type==='task_started'&&p.role==='vlad'&&p.automatic===true&&p.command.type==='cook',8000);
  const fed=waitFor(v,p=>p.type==='snapshot'&&p.state.characters.vlad.hunger>=50&&p.state.meals.omelette===1,15000);
  ctx.startClock();const task=await cooking;
  assert.ok(task.type==='task_started');assert.deepEqual(task.command,{type:'cook',recipe:'omelette'});
  const snapshot=await fed;assert.ok(snapshot.type==='snapshot');
  assert.equal(snapshot.state.money,100000);assert.equal(snapshot.state.pantry.eggs,0);assert.equal(snapshot.state.pantry.milk,0);
  assert.equal(snapshot.state.meals.omelette,1);
 }finally{await ctx.close();}
});

test('open car, fridge and greenhouse menus hold the resident until explicit close or departure',async()=>{
 const seed=initialState();
 const {CAR_APPROACH,MINI_APPROACH,stationById,approachFor}=await import('../../src/shared/locations');
 const fridge=approachFor(stationById('home','fridge')!,'vlad');
 const bed=approachFor(stationById('home','garden-bed-0')!,'vlad');
 // Start at each target so the check crosses the idle deadline, not just the walking grace.
 for(const [role,station,point,depart] of [['vlad','family-car',CAR_APPROACH,false],['alina','alina-car',MINI_APPROACH,false],['vlad','fridge',fridge,false],['vlad','garden-bed-0',bed,false],['vlad','family-car',CAR_APPROACH,true],['alina','alina-car',MINI_APPROACH,true]] as const){
  const s=structuredClone(seed);Object.assign(s.characters[role],point,{bladder:12});
  if(station==='garden-bed-0'){s.garden!.installed=true;s.garden!.equipment.kit=true;}
  s.meals.omelette=3;addReadyFood(s,'meal','omelette',3,'fridge');
  const ctx=await setup(s,true,60,2400,true);
  try{
   const ws=await ctx.join(role);const packets:ServerPacket[]=[];
   ws.on('message',raw=>packets.push(JSON.parse(raw.toString())));
   const approached=waitFor(ws,p=>p.type==='world_path'&&p.role===role&&p.station===station);
   send(ws,{type:'approach',place:'home',station});await approached;
   const mode=waitFor(ws,p=>p.type==='snapshot'&&p.state.autonomy[role]==='needs');
   send(ws,{type:'autonomy_mode',mode:'needs'});await mode;ctx.startClock();
   await new Promise(r=>setTimeout(r,950));
   assert.ok(!packets.some(p=>p.type==='task_started'&&p.role===role&&p.automatic),'menu must hold against urgent need');
   if(station==='fridge'){
    const served=waitFor(ws,p=>p.type==='snapshot'&&p.state.readyFood.some(b=>b.storage==='table'&&b.item==='omelette'));
    send(ws,{type:'ready_food_serve',kind:'meal',item:'omelette'});await served;
    await new Promise(r=>setTimeout(r,350));
    assert.ok(!packets.some(p=>p.type==='task_started'&&p.role===role&&p.automatic),'inventory mutation must retain hold');
   }
   send(ws,{type:'close_storage',station:'unrelated-old-menu'});
   await new Promise(r=>setTimeout(r,200));
   assert.ok(!packets.some(p=>p.type==='task_started'&&p.role===role&&p.automatic));
   if(depart){
    const arrived=waitFor(ws,p=>p.type==='snapshot'&&p.state.world.places[role]==='electronics');
    send(ws,{type:'car_travel',place:'electronics',...(station==='alina-car'?{car:'mini'}:{})});
    await arrived;
   }else{
    const resumed=waitFor(ws,p=>p.type==='task_started'&&p.role===role&&p.automatic===true,4500);
    send(ws,{type:'close_storage',station});await resumed;
   }
  }finally{await ctx.close();}
 }
});

test('background computer leisure carries the actual furniture ID and yields to manual use',async()=>{
 const seed=initialState();
 seed.autonomy={vlad:'full',alina:'needs'};
 seed.furnishing.soldFixtures=['desk'];
 seed.furnishing.placed=[{id:1,sku:'desk-large',finish:'sage',x:7.2,z:-6.7,rotation:0},{id:2,sku:'desk-simple',finish:'sage',x:12.7,z:-5,rotation:0}];seed.furnishing.nextId=3;
 for(const role of ['vlad','alina'] as const)for(const n of ['energy','hunger','bladder','hygiene','fun','comfort','social','mood'] as const)seed.characters[role][n]=100;
 const ctx=await setup(seed,true,150,2400,true);
 try{
  const v=await ctx.join('vlad');
  const idle=waitFor(v,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity==='computer',5000);
  ctx.startClock();
  const packet=await idle;assert.equal(packet.type,'home_leisure');assert.equal(packet.routes.vlad?.furnitureId,1);
  // Capture the replay before authenticating the second socket.
  const a=new WebSocket('ws://127.0.0.1:'+ctx.server.port+'/sync');ctx.sockets.push(a);await once(a,'open');
  const ready=waitFor(a,p=>p.type==='ready');
  const replay=waitFor(a,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity==='computer');
  send(a,{type:'auth',role:'alina',code:ctx.keys.alina});await ready;
  const repeated=await replay;assert.equal(repeated.type,'home_leisure');assert.equal(repeated.routes.vlad?.furnitureId,1);
  const stopped=waitFor(v,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity===null);
  const started=waitFor(v,p=>p.type==='task_started'&&p.role==='alina'&&p.command.type==='furniture_use');
  send(a,{type:'furniture_use',furnitureId:1,action:'deskGames'});
  const [,task]=await Promise.all([stopped,started]);assert.equal(task.type,'task_started');assert.equal(task.home?.furnitureId,1);
 }finally{await ctx.close();}
});
test('background replacement furniture is released on sale',async()=>{
 const seed=initialState();
 seed.autonomy={vlad:'full',alina:'needs'};
 seed.furnishing.soldFixtures=['desk'];
 seed.furnishing.placed=[{id:1,sku:'desk-large',finish:'sage',x:7.2,z:-6.7,rotation:0}];seed.furnishing.nextId=2;
 for(const role of ['vlad','alina'] as const)for(const n of ['energy','hunger','bladder','hygiene','fun','comfort','social','mood'] as const)seed.characters[role][n]=100;
 const ctx=await setup(seed,true,150,2400,true);
 try{
  const v=await ctx.join('vlad'),a=await ctx.join('alina');
  const idle=waitFor(v,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity==='computer',5000);
  ctx.startClock();
  const packet=await idle;assert.equal(packet.type,'home_leisure');assert.equal(packet.routes.vlad?.furnitureId,1);
  const stopped=waitFor(v,p=>p.type==='home_leisure'&&p.roles.includes('vlad')&&p.activity===null);
  const sold=waitFor(a,p=>p.type==='snapshot'&&!p.state.furnishing.placed.some(i=>i.id===1));
  send(a,{type:'furniture_sell',id:1});await Promise.all([stopped,sold]);
 }finally{await ctx.close();}
});
