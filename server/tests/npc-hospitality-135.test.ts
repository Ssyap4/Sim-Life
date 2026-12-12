import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {residentialVisitorSeat} from '../../src/shared/residentialHomes';
import {residentialMealMenu,residentialMealDenial,serveResidentialMeal,finishResidentialMeal,residentialDomesticActivity,validResidentialGatherings,joinResidentialGathering,startResidentialBarbecue,canStartResidentialBarbecue,residentialBarbecueOptions,residentialOwnerStatus,residentialOwnerPose} from '../../src/shared/residentialLife134';
import {validCloseContacts} from '../../src/shared/closeContacts125';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHomeSessions} from '../homeSessions';
import {planTask} from '../tasks';
import WebSocket from 'ws';
import type {ServerPacket} from '../../src/shared/protocol';

const place='residence-alinaMom',id='alinaMom';
function setup(){
 const s=initialState();s.clock=clockAt(1200);s.world.places={vlad:place,alina:place};
 for(const [role,index] of [['vlad',2],['alina',3]] as const)Object.assign(s.characters[role],residentialVisitorSeat(place+'/dining-'+index)!.seat.approach,{pose:'sit',hunger:20});
 assert.ok(joinResidentialGathering(s,'vlad'));s.clock=clockAt(1220);return s;
}
test('host offers personal menu to seated visitors and serves one shared dish without using family stock',()=>{
 const s=setup(),before=structuredClone(s),menu=residentialMealMenu(s,'vlad');
 assert.ok(menu.length>=3);assert.ok(menu.some(m=>m.recipe==='cabbageRolls'));
 assert.ok(residentialMealDenial(s,'vlad','residentialMeal:homemadePizza'));
 assert.ok(residentialMealDenial(s,'vlad','residentialMeal:beefWellington'));
 const item=menu[0].item;assert.equal(residentialMealDenial(s,'vlad',item),undefined);const meal=serveResidentialMeal(s,'vlad',item)!;assert.ok(meal);
 assert.equal(residentialDomesticActivity(s,id)?.recipe,meal.recipe);
 assert.equal(residentialMealMenu(s,'alina').length,1);assert.equal(residentialMealMenu(s,'alina')[0].item,item);
 assert.ok(serveResidentialMeal(s,'alina',item));assert.equal(serveResidentialMeal(s,'vlad',item),undefined);
 assert.ok(validResidentialGatherings(s.world.residentialGatherings));assert.ok(validCloseContacts(s.closeContacts));
 assert.equal(s.characters.vlad.hunger,20);
 assert.ok(finishResidentialMeal(s,'vlad',id,meal.recipe));assert.ok(!finishResidentialMeal(s,'vlad',id,meal.recipe));
 assert.ok(finishResidentialMeal(s,'alina',id,meal.recipe));assert.ok(s.characters.vlad.hunger>20&&s.characters.alina.hunger>20);
 assert.deepEqual(s.pantry,before.pantry);assert.deepEqual(s.meals,before.meals);assert.equal(s.money,before.money);
 const folder=mkdtempSync(join(tmpdir(),'res-meals-135-'));
 try{const files=openServerFiles(folder);files.save(s);const loaded=files.load();assert.deepEqual(loaded.world.residentialGatherings,s.world.residentialGatherings);assert.ok(residentialMealDenial(loaded,'vlad',item));}finally{rmSync(folder,{recursive:true,force:true});}
 delete s.world.residentialGatherings![id];s.clock=clockAt(1280);assert.ok(joinResidentialGathering(s,'vlad'));s.clock=clockAt(1300);
 assert.ok(residentialMealDenial(s,'vlad',item)); // cannot farm by clearing gathering
});
test('forged meals and remote or standing visitors cannot start a serving',()=>{
 const s=setup();const menu=residentialMealMenu(s,'vlad');s.characters.vlad.pose='idle';
 assert.equal(serveResidentialMeal(s,'vlad',menu[0].item),undefined);
 s.world.places.vlad='home';assert.equal(serveResidentialMeal(s,'vlad',menu[0].item),undefined);
 assert.equal(finishResidentialMeal(s,'vlad',id,menu[0].recipe),false);
 const g=s.world.residentialGatherings![id]!;g.meal={recipe:'homemadePizza',startedAt:1220,until:1250,served:['vlad'],completed:[]};
 assert.equal(validResidentialGatherings(s.world.residentialGatherings),false);
});
test('seated task authenticates hospitality, finishes once and cancels without need credit',()=>{
 let s=initialState(),now=0,seq=0;s.clock=clockAt(1200);s.world.places.vlad=place;
 const seat=residentialVisitorSeat(place+'/dining-2')!.seat;Object.assign(s.characters.vlad,seat.approach,{pose:'idle',hunger:20});
 const sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
 const packets:ServerPacket[]=[],timers=new Map<ReturnType<typeof setTimeout>,()=>void>();
 const sessions=createHomeSessions({state:()=>s,save:n=>{s=n;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),socket:r=>sockets[r],busy:()=>false,prepare:()=>{},nextId:()=>++seq,timeScale:1,gameTime:()=>gameMinutes(s.clock),now:()=>now,resourceBusy:()=>false,schedule:cb=>{const h=++seq as unknown as ReturnType<typeof setTimeout>;timers.set(h,cb);return h;},clearTimer:h=>{timers.delete(h);}});
 try{
  assert.ok(sessions.start(['vlad'],planTask({type:'local_activity',action:'rest',station:seat.reservationKey})!,sockets.vlad));
  const packet=packets.find(p=>p.type==='task_started');assert.ok(packet?.type==='task_started'&&packet.arrivalGroup!==undefined);
  now=10000;sessions.confirmArrival('vlad',sockets.vlad,packet.taskId,packet.arrivalGroup);
  s.clock=clockAt(1220);const item=residentialMealMenu(s,'vlad')[0].item;
  const command={type:'resort_rest_drink',taskId:packet.taskId,drink:item};
  sessions.social('vlad',sockets.alina,command);assert.equal(s.world.residentialGatherings?.[id]?.meal,undefined);
  assert.equal(residentialMealDenial(s,'vlad',item),undefined);sessions.social('vlad',sockets.vlad,command);const prep=s.world.residentialGatherings?.[id]?.preparation;assert.ok(prep);assert.equal(s.world.residentialGatherings?.[id]?.meal,undefined);assert.equal(s.characters.vlad.hunger,20);
  const prepare=[...timers.values()].at(-1)!;s.clock=clockAt(prep.serveAt-1);now+=80000;prepare();assert.equal(s.world.residentialGatherings?.[id]?.meal,undefined);assert.equal(s.characters.vlad.hunger,20);assert.equal(packets.filter(p=>p.type==='resort_rest_drink').length,0);s.clock=clockAt(prep.serveAt);[...timers.values()].at(-1)!();assert.ok(s.world.residentialGatherings?.[id]?.meal);
  const event=packets.filter(p=>p.type==='resort_rest_drink').at(-1);assert.ok(event?.type==='resort_rest_drink'&&event.remainingMs===60000);
  const timer=[...timers.values()].at(-1)!;sessions.social('vlad',sockets.vlad,command);assert.equal([...timers.values()].at(-1),timer);
  assert.equal(s.characters.vlad.hunger,20);
  now+=60000;s.clock=clockAt(gameMinutes(s.clock)+30);timer();const hunger=s.characters.vlad.hunger;assert.ok(hunger>20);timer();assert.equal(s.characters.vlad.hunger,hunger);
  sessions.social('vlad',sockets.vlad,command);assert.equal(s.characters.vlad.hunger,hunger);
  s.clock=clockAt(1440+1220);s.characters.vlad.hunger=20;sessions.social('vlad',sockets.vlad,command);
  const cancelled=[...timers.values()].at(-1)!;assert.ok(sessions.cancel('vlad','Встать'));cancelled();assert.equal(s.characters.vlad.hunger,20);
 }finally{sessions.dispose();}
});

test('host barbecues on request using actual routes, then serves the prepared dish to both guests',()=>{
 const s=setup(),before=structuredClone(s),recipe=residentialBarbecueOptions(s,'vlad')[0],at=gameMinutes(s.clock);
 assert.ok(recipe&&canStartResidentialBarbecue(s,'vlad',recipe));
 assert.equal(startResidentialBarbecue(s,'vlad','beefWellington'),false);
 assert.equal(startResidentialBarbecue(s,'vlad',recipe),true);
 assert.equal(startResidentialBarbecue(s,'alina',recipe),false);
 assert.ok(validResidentialGatherings(s.world.residentialGatherings));
 assert.equal(residentialOwnerStatus(s,id,at).step.socket,'grill');
 const a=residentialDomesticActivity(s,id,at+20);
 assert.ok(a?.kind==='cook'&&a.mode==='grill'&&a.recipe===recipe);
 const item='residentialMeal:'+recipe;
 s.clock=clockAt(at+20);assert.ok(residentialMealDenial(s,'vlad',item));
 s.clock=clockAt(at+25);assert.equal(residentialOwnerStatus(s,id).step.socket,'dining-1');
 s.clock=clockAt(at+40);
 assert.equal(residentialOwnerPose(s,id)?.seated,1);
 assert.ok(residentialMealMenu(s,'vlad').some(m=>m.recipe===recipe));
 assert.equal(residentialMealDenial(s,'vlad',item),undefined);
 assert.ok(serveResidentialMeal(s,'vlad',item));assert.ok(serveResidentialMeal(s,'alina',item));
 assert.ok(validResidentialGatherings(s.world.residentialGatherings));
 assert.ok(finishResidentialMeal(s,'vlad',id,recipe));assert.ok(finishResidentialMeal(s,'alina',id,recipe));
 assert.equal(s.money,before.money);assert.deepEqual(s.pantry,before.pantry);
 const invalid=structuredClone(s.world.residentialGatherings!);invalid[id]!.barbecue!.returnAt++;assert.equal(validResidentialGatherings(invalid),false);
});
