import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {approachFor,stationById,floorFor,placeObstacles} from '../../src/shared/locations';
import {applyWorld,lakeTogetherTrip,localActivity,validWorld} from '../locations';
import {planTask} from '../tasks';
import {emptyGrove,validGrove,collectGrove,grovePoints} from '../../src/shared/lakeGrove';
import {findRoute} from '../../src/game/navigation';
import type {CharacterId,GameState} from '../../src/shared/protocol';
const at=(s:GameState,r:CharacterId,id:string)=>Object.assign(s.characters[r],approachFor(stationById('lake',id)!,r));
function buy(s:GameState,r:CharacterId,item:string){at(s,r,'lake-rental');const q=applyWorld(s,r,{type:'lake_rent',category:'grove',item});assert.ok(q.ok);return q.state;}
function visit(){const s=initialState();s.money=100000;const q=lakeTogetherTrip(s,'vlad','night');assert.ok(q.ok);return q.state;}
test('personal basket rental, shared supplies, validated collection and 180 second task',()=>{
 let s=visit();at(s,'vlad','lake-grove');assert.equal(localActivity(s,'vlad','lakeGatherMushrooms','lake-grove').ok,false);
 const money=s.money;s=buy(s,'vlad','basket');assert.equal(s.money,money-500);assert.equal(applyWorld(s,'vlad',{type:'lake_rent',category:'grove',item:'basket'}).ok,false);
 s=buy(s,'alina','basket');s=buy(s,'vlad','cezve');s=buy(s,'alina','coffee');s=buy(s,'vlad','kit');
 assert.equal(s.world.grove!.coffee,4);assert.ok(validWorld(s.world));assert.equal(planTask({type:'local_activity',station:'lake-grove',action:'lakeGatherMushrooms'})?.durationMs,180000);
 for(const role of ['vlad','alina'] as const){at(s,role,'lake-grove');const q=localActivity(s,role,'lakeGatherMushrooms','lake-grove');assert.ok(q.ok);s=q.state;}
 assert.equal(Object.values(s.world.grove!.mushrooms).reduce((a,b)=>a+b,0),16);
 assert.equal(validGrove({...emptyGrove(),coffee:-1}),false);
});
test('coffee consumes one brew and produces two portions, each +18 energy; mushroom dishes consume supplies',()=>{
 let s=visit();s=buy(s,'vlad','cezve');s=buy(s,'vlad','coffee');s=buy(s,'vlad','kit');
 const camp=s.world.lake!.vlad!;camp.tent='basic';camp.pitch='lake-pitch-1';camp.fire=true;
 at(s,'vlad','lake-fire-1');at(s,'alina','lake-fire-1');
 const money=s.money;let q=localActivity(s,'vlad','lakeBrewCoffee','lake-fire-1');assert.ok(q.ok);s=q.state;
 assert.equal(s.world.grove!.coffee,3);assert.equal(s.world.lake!.vlad!.meals!.coffee,2);assert.equal(s.money,money);
 for(const role of ['vlad','alina'] as const){s.characters[role].energy=40;q=localActivity(s,role,'lakeDrinkCoffee','lake-fire-1');assert.ok(q.ok);s=q.state;assert.equal(s.characters[role].energy,58);}
 assert.equal(s.world.lake!.vlad!.meals!.coffee,0);assert.equal(planTask({type:'local_activity',station:'lake-fire-1',action:'lakeDrinkCoffee'})?.durationMs,180000);
 s.world.grove!.mushrooms={porcini:1,birch:1,chanterelle:3,aspen:1};
 q=localActivity(s,'alina','lakeCookChanterelleCream','lake-fire-1');assert.ok(q.ok);s=q.state;
 assert.equal(s.world.grove!.mushrooms.chanterelle,0);assert.equal(s.world.grove!.kits,0);assert.equal(s.world.lake!.vlad!.meals!.chanterelleCream,2);assert.ok(validWorld(s.world));
});
test('grove approach and both gathering lanes are on reachable dry land',()=>{
 const st=stationById('lake','lake-grove')!,floor=floorFor('lake'),obstacles=placeObstacles('lake');
 for(const role of ['vlad','alina'] as const){const a=approachFor(st,role);assert.ok(findRoute(a,approachFor(stationById('lake','lake-rental')!,role),obstacles,floor));for(const p of grovePoints(role))assert.ok(findRoute(a,p,obstacles,floor));}
 const g=emptyGrove();collectGrove(g,()=>.5);assert.equal(g.mushrooms.chanterelle,8);
});

import {createHomeSessions} from '../homeSessions';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
import {groveFrame} from '../../src/shared/lakeGrove';
import WebSocket from 'ws';
import type {ServerPacket} from '../../src/shared/protocol';
test('paired gathering requires two baskets and produces separate routes and 16 mushrooms',()=>{
 let s=visit();s=buy(s,'vlad','basket');
 const cmd={type:'together' as const,action:'lakeGatherTogether'};
 assert.ok(cooperationDenial(s,'vlad',cmd));s=buy(s,'alina','basket');
 assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 assert.notDeepEqual(homes.vlad.route.path.at(-1),homes.alina.route.path.at(-1));
 const q=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(q.ok);
 assert.equal(Object.values(q.state.world.grove!.mushrooms).reduce((a,b)=>a+b,0),16);
 for(let i=0;i<=1800;i++){const a=groveFrame('vlad',i/10),b=groveFrame('alina',i/10);assert.ok(a.x<b.x&&a.crouch>=0&&a.crouch<=1&&b.crouch>=0&&b.crouch<=1);}
 assert.equal(groveFrame('vlad',180).found,8);
 for(const role of ['vlad','alina'] as const){const stock=emptyGrove();collectGrove(stock,()=>0,role);for(const kind of Object.keys(stock.mushrooms) as (keyof typeof stock.mushrooms)[])assert.equal(stock.mushrooms[kind],grovePoints(role).filter(p=>p.species===kind).length);}
});
test('campfire stays seated through coffee, conversation, and independent departure',()=>{
 let state=visit(),now=1000,id=0;
 const camp=state.world.lake!.vlad!;camp.tent='basic';camp.pitch='lake-pitch-1';camp.fire=true;camp.meals={coffee:2,mushroomSoup:2,chanterelleCream:1};
 for(const role of ['vlad','alina'] as const){at(state,role,'lake-fire-1');state.characters[role].energy=40;}
 const packets:ServerPacket[]=[],timers=new Map<ReturnType<typeof setTimeout>,{at:number;cb:()=>void}>(),sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
 const h=createHomeSessions({state:()=>state,save:next=>{state=next;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),socket:r=>sockets[r],busy:()=>false,prepare:()=>{},nextId:()=>++id,timeScale:1,gameTime:()=>0,now:()=>now,resourceBusy:()=>false,conversationPosition:r=>state.characters[r],schedule:(cb,ms)=>{const h=++id as unknown as ReturnType<typeof setTimeout>;timers.set(h,{at:now+ms,cb});return h;},clearTimer:h=>{timers.delete(h);}});
 const advance=(ms:number)=>{const end=now+ms;while(true){const next=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);now=next[1].at;next[1].cb();}now=end;};
 try{
  for(const role of ['vlad','alina'] as const){const action=role==='vlad'?'lakeDrinkCoffee':'lakeFireRest';assert.ok(h.start([role],planTask({type:'local_activity',station:'lake-fire-1',action})!,sockets[role]));const p=[...packets].reverse().find(p=>p.type==='task_started'&&p.role===role);assert.ok(p?.type==='task_started');h.confirmArrival(role,sockets[role],p.taskId,p.arrivalGroup);}
  const v=[...packets].reverse().find(p=>p.type==='task_started'&&p.role==='vlad'),a=[...packets].reverse().find(p=>p.type==='task_started'&&p.role==='alina');assert.ok(v?.type==='task_started'&&a?.type==='task_started');
  assert.equal(state.world.lake!.vlad!.meals!.coffee,1);assert.ok(packets.some(p=>p.type==='resort_rest_drink'&&p.role==='vlad'&&p.remainingMs===180000));
  h.social('alina',sockets.alina,{type:'resort_rest_drink',taskId:a.taskId,drink:'coffee'});assert.equal(state.world.lake!.vlad!.meals!.coffee,0);
  h.social('vlad',sockets.vlad,{type:'social_propose',action:'nearTalk:day'});const offer=[...packets].reverse().find(p=>p.type==='social_pending');assert.ok(offer?.type==='social_pending');
  h.social('alina',sockets.alina,{type:'social_reply',inviteId:offer.offer.id,choice:0});
  const second=[...packets].reverse().find(p=>p.type==='social_pending');assert.ok(second?.type==='social_pending'&&second.offer.coupleRound===2);
  h.social('vlad',sockets.vlad,{type:'social_reply',inviteId:second.offer.id,choice:0});assert.ok(packets.some(p=>p.type==='conversation'&&p.remainingMs>0));
  advance(179999);assert.equal(state.characters.vlad.energy,40);assert.ok(h.busy('vlad')&&h.busy('alina'));
  advance(1);assert.equal(state.characters.vlad.energy,58);assert.ok(h.busy('vlad')&&h.busy('alina'));
  state.characters.vlad.hunger=10;state.characters.alina.hunger=10;
  h.social('vlad',sockets.vlad,{type:'resort_rest_drink',taskId:v.taskId,drink:'mushroomSoup'});
  h.social('alina',sockets.alina,{type:'resort_rest_drink',taskId:a.taskId,drink:'chanterelleCream'});
  assert.equal(state.world.lake!.vlad!.meals!.mushroomSoup,1);assert.equal(state.world.lake!.vlad!.meals!.chanterelleCream,0);
  advance(30000);assert.equal(state.characters.vlad.hunger,98);assert.equal(state.characters.alina.hunger,92);assert.ok(h.busy('vlad')&&h.busy('alina'));
  h.social('vlad',sockets.vlad,{type:'social_finish',taskId:v.taskId});assert.equal(h.busy('vlad'),false);assert.ok(h.busy('alina'));
  h.social('alina',sockets.alina,{type:'social_finish',taskId:a.taskId});assert.equal(h.busy('alina'),false);
 }finally{h.dispose();}
});
