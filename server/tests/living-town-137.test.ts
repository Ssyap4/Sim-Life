import {applyStreetDialogue,streetDialoguePool,STREET_LINES_138} from '../../src/shared/streetDialogue138';
import {validContactMailbox} from '../../src/shared/contactPhone125';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CLOSE_CONTACT_IDS,contactProfile} from '../../src/shared/closeContacts125';
import {clockAt} from '../../src/shared/life';
import {floorFor,placeObstacles,spawn} from '../../src/shared/locations';
import {npcWorkAt} from '../../src/shared/npcWork135';
import {initialState,type GameState} from '../../src/shared/protocol';
import {residentialOwnerStatus} from '../../src/shared/residentialLife134';
import {segmentIsClear,sampleWalk,pointIsClear} from '../../src/game/navigation';
import {advanceContactInbox,applyIncomingContact,validContactInbox} from '../../src/shared/contactInbox125';
import {proposeTownInvitation,validContactInvitation} from '../../src/shared/contactInvitations128';
import {advanceTown,townCoffeehouseOrders,townEncounter,townGreeting,townPose,townReservedSeats,townSceneGuests,townLiveMeeting,townWalkReady,townWalkRoute,townWalkSession,townWalkNext,TOWN_WALK_LIMIT,TOWN_WALK_SPEED,validTownLife} from '../../src/shared/townLife137';
import {openServerFiles} from '../storage';

function advance(s:ReturnType<typeof initialState>,minute:number){
 s.clock=clockAt(minute);
 advanceTown(s,minute);
}
function until(check:(s:ReturnType<typeof initialState>,minute:number)=>boolean){
 const s=initialState();
 for(let at=0;at<1440*21;at++){
  advance(s,at);
  if(check(s,at))return s;
 }
 throw Error('Expected to encounter a reachable town scenario');
}
test('four weeks of reproducible schedules preserve work, trips, venue hours and budget',()=>{
 const s=initialState(),copy=initialState();
 s.money=copy.money=100_000;
 const destinations=new Set<string>(),profiles=new Map(CLOSE_CONTACT_IDS.map(id=>[id,new Set<string>()]));
 let meetings=0;
 for(let at=0;at<28*1440;at+=3){
  advance(s,at);advance(copy,at);
  assert.deepEqual(s.townLife,copy.townLife);
  assert.equal(s.money,100_000);assert.ok(validTownLife(s.townLife));
  const reserved=new Set<string>();
  for(const id of CLOSE_CONTACT_IDS){
   const visit:NonNullable<GameState['townLife']>['visits'][typeof id]=s.townLife!.visits[id];
   const active=townPose(s,id,at);
   if(visit?.seat){
    const seat:string=visit.destination+'/'+visit.seat.table+'/'+visit.seat.index;
    assert.equal(reserved.has(seat),false);
    reserved.add(seat);
   }
   if(!active)continue;
   assert.equal(npcWorkAt(id,at),undefined);
   assert.equal(residentialOwnerStatus(s,id).presence,'away');
   if(id==='alinaMom')assert.ok(at%1440<1220);
   if(active.place==='coffeehouse')assert.ok(at%1440>=480&&at%1440<1320);
   if(active.place==='pub')assert.ok(at%1440>=720);
   assert.ok(Number.isFinite(active.pose.x)&&Number.isFinite(active.pose.z)&&Number.isFinite(active.pose.yaw));
   destinations.add(active.place);profiles.get(id)!.add(active.place);
   meetings+=Number(visit?.party!==undefined&&active.pose.seated>.9);
  }
  assert.ok(townSceneGuests(s,'district',at).visits.every(v=>v.contact!=='kuzya'||npcWorkAt('kuzya',at)?.phase!=='trip'));
 }
 assert.ok(destinations.size>=8);assert.ok(meetings>8);
 assert.ok([...profiles.values()].every(p=>p.size>=3));
 assert.notDeepEqual([...profiles.get('alinaMom')!].sort(),[...profiles.get('vityok')!].sort());
});
test('district travel and market aisles stay outside static obstacles and lead back outside',()=>{
 const s=until((q,at)=>CLOSE_CONTACT_IDS.some(id=>townPose(q,id,at)?.place==='market'));
 const id=CLOSE_CONTACT_IDS.find(id=>townPose(s,id)?.place==='market')!;
 const v=s.townLife!.visits[id]!;
 const places=new Set();
 for(let at=v.start;at<v.end-.1;at+=.12){
  const a=townPose(s,id,at),b=townPose(s,id,at+.03);
  if(!a||!b)continue;
  places.add(a.place);
  if(a.place===b.place&&a.pose.moving&&b.pose.moving)
   assert.ok(segmentIsClear(a.pose,b.pose,placeObstacles(a.place),floorFor(a.place)));
 }
 assert.deepEqual([...places],['district','market']);
 assert.equal(townPose(s,id,v.end-.05)?.place,'district');
 assert.equal(townPose(s,id,v.end),undefined);
});
test('a seated coffee party has distinct seats, barista tickets and free resident chairs',()=>{
 const s=until((q,at)=>townSceneGuests(q,'coffeehouse',at).visits.filter(v=>q.townLife!.visits[v.contact]?.party!==undefined&&townPose(q,v.contact)?.pose.seated===1).length>=2);
 const guests=townSceneGuests(s,'coffeehouse',s.townLife!.minute).visits;
 assert.equal(new Set(guests.map(g=>g.contact)).size,guests.length);
 const principal=guests.find(g=>s.townLife!.visits[g.contact]!.party!==undefined)!;
 const seat=s.townLife!.visits[principal.contact]!.seat!;
 assert.ok(townReservedSeats(s,'coffeehouse',seat.table).includes(seat.index));
 assert.ok(townCoffeehouseOrders(s).length>0);
 const role='alina';
 const pose=townPose(s,principal.contact)!.pose;
 s.world.places[role]='coffeehouse';
 Object.assign(s.characters[role],spawn('coffeehouse',role));
 assert.equal(townGreeting(s,principal.contact,role),undefined);
 Object.assign(s.characters[role],pose);
 assert.match(townGreeting(s,principal.contact,role,'plans')!,/место/);
 const money=s.money;
 for(let i=0;i<20;i++)townGreeting(s,principal.contact,role,'hello');
 assert.equal(s.money,money);
});
test('accepted player plan has priority and cancellation releases the NPC and seat',()=>{
 const s=until(q=>CLOSE_CONTACT_IDS.some(id=>townPose(q,id)?.place==='coffeehouse'));
 const id=CLOSE_CONTACT_IDS.find(id=>townPose(s,id)?.place==='coffeehouse')!;
 const at=s.townLife!.minute,v=s.townLife!.visits[id]!;
 s.pubPlan={host:'vlad',contacts:[id],place:'coffeehouse',startAt:at+10,expiresAt:at+40};
 assert.equal(townPose(s,id),undefined);
 assert.ok(!townReservedSeats(s,'coffeehouse',v.seat!.table).includes(v.seat!.index));
 advance(s,at+1);
 assert.equal(s.townLife!.visits[id],undefined);
 delete s.pubPlan;
 for(let minute=at+2;minute<at+1440*5;minute++){
  advance(s,minute);
  if(s.townLife!.visits[id])return;
 }
 assert.fail('Invitation cancellation must allow later autonomous visits');
});
test('active route survives roundtrip and legacy saves stay optional',()=>{
 const s=until(q=>CLOSE_CONTACT_IDS.some(id=>townPose(q,id)?.place==='district'));
 const dir=mkdtempSync(join(tmpdir(),'town-137-'));
 try{
  const files=openServerFiles(dir);
  const old=initialState();files.save(old);
  assert.equal(files.load().townLife,undefined);
  files.save(s);
  const restored=files.load();
  assert.deepEqual(restored.townLife,s.townLife);
  for(const id of CLOSE_CONTACT_IDS)assert.deepEqual(townPose(restored,id),townPose(s,id));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('two live clients see the same NPC leave the street and arrive in the coffeehouse',async()=>{
 const {startServer}=await import('../server');
 const {default:WebSocket}=await import('ws');
 const s=until((q,at)=>CLOSE_CONTACT_IDS.some(id=>q.townLife?.visits[id]?.destination==='coffeehouse'&&
  townPose(q,id,at)?.place==='district'&&townPose(q,id,at+1)?.place==='coffeehouse'));
 const at=s.townLife!.minute,id=CLOSE_CONTACT_IDS.find(id=>townPose(s,id,at)?.place==='district'&&townPose(s,id,at+1)?.place==='coffeehouse')!;
 s.world.places={vlad:'district',alina:'coffeehouse'};
 Object.assign(s.characters.vlad,spawn('district','vlad'));
 Object.assign(s.characters.alina,spawn('coffeehouse','alina'));
 s.money=100_000;s.autonomy={vlad:'off',alina:'off'};
 const dir=mkdtempSync(join(tmpdir(),'town-network-137-')),files=openServerFiles(dir);
 files.save(s);
 let monotonic=0;
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,lifeClock:{now:()=>monotonic,tickMs:30}});
 const sockets:InstanceType<typeof WebSocket>[]=[];
 const connect=(role:'vlad'|'alina')=>new Promise<{state:GameState;after:Promise<GameState>}>((resolve,reject)=>{
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);
  const timeout=setTimeout(()=>reject(Error('Missing ready '+role)),5000);
  let snapshot:(v:GameState)=>void=()=>{};
  const after=new Promise<GameState>(finish=>{snapshot=finish;});
  ws.once('error',reject);ws.once('open',()=>ws.send(JSON.stringify({type:'auth',role,code:files.access[role]})));
  ws.on('message',raw=>{
   const p=JSON.parse(raw.toString());
   if(p.type==='ready'){clearTimeout(timeout);resolve({state:p.state,after});}
   if(p.type==='snapshot'&&p.state.townLife?.minute===at+1)snapshot(p.state);
  });
 });
 try{
  const [vlad,alina]=await Promise.all([connect('vlad'),connect('alina')]);
  assert.equal(townPose(vlad.state,id)?.place,'district');
  assert.equal(townPose(alina.state,id)?.place,'district');
  monotonic=2100;
  let timeout:ReturnType<typeof setTimeout>|undefined;
  const [v,a]=await Promise.race([Promise.all([vlad.after,alina.after]),
   new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(Error('Missing town snapshot')),5000);})]).finally(()=>clearTimeout(timeout));
  assert.deepEqual(v.townLife,a.townLife);
  assert.equal(townPose(v,id)?.place,'coffeehouse');
  assert.equal(townSceneGuests(v,'district',at+1).poses.has(id),false);
  assert.equal(townSceneGuests(a,'coffeehouse',at+1).poses.has(id),true);
  assert.equal(files.load().money,100_000);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('visible work commutes support nearby conversation without creating a town visit or changing money',()=>{
 const s=until((q,at)=>CLOSE_CONTACT_IDS.some(id=>npcWorkAt(id,at)?.phase==='commuteOut'&&townEncounter(q,id,at)?.place==='district'));
 const at=s.townLife!.minute,id=CLOSE_CONTACT_IDS.find(id=>npcWorkAt(id,at)?.phase==='commuteOut'&&townEncounter(s,id,at)?.place==='district')!;
 const encounter=townEncounter(s,id,at)!;
 assert.equal(townPose(s,id,at),undefined);
 assert.ok(townSceneGuests(s,'district',at).poses.has(id));
 assert.equal(s.townLife!.visits[id],undefined);
 s.world.places.vlad='home';
 Object.assign(s.characters.vlad,encounter.pose);
 assert.equal(townGreeting(s,id,'vlad'),undefined);
 s.world.places.vlad='district';
 const before=structuredClone(s.townLife),money=s.money;
 assert.match(townGreeting(s,id,'vlad','hello')!,/спешу на работу/);
 assert.match(townGreeting(s,id,'vlad','plans')!,/иду на работу/);
 s.characters.vlad.x+=5;
 assert.equal(townGreeting(s,id,'vlad','hello'),undefined);
 assert.deepEqual(s.townLife,before);
 assert.equal(s.money,money);
});

test('live street and park renderer never enables old residents; service courier only during deliveries',async()=>{
 const {NeighborPeople}=await import('../../src/game/NeighborPeople');
 const {COURIER_INDEX}=await import('../../src/shared/courier');
 const crowd=new NeighborPeople();
 for(const minute of [480,720,1100,1390]){
  assert.deepEqual(crowd.updateCourier(minute,null,'district'),[]);
  assert.equal(crowd.group.children.some(child=>child.visible),false);
  assert.deepEqual(crowd.updateCourier(minute,null),[]);
  assert.equal(crowd.group.children.some(child=>child.visible),false);
 }
 const delivery={place:'district' as const,x:4,z:28,yaw:.7,walking:true,carrying:true,waiting:false};
 const traffic=crowd.updateCourier(600,delivery,'district');
 assert.equal(traffic.length,1);
 assert.deepEqual(traffic[0].position,{x:4,z:28});
 assert.equal(crowd.group.position.z,0);
 assert.equal(crowd.group.children.filter(child=>child.visible).length,1);
 assert.equal(crowd.group.children[COURIER_INDEX].visible,true);
 assert.deepEqual(crowd.group.children[COURIER_INDEX].position.toArray(),[4,0,28]);
 assert.deepEqual(crowd.updateCourier(601,delivery),[]);
 assert.equal(crowd.group.children.some(child=>child.visible),false);
});
test('retired pedestrians do not create invisible server movement obstacles in an old save',async()=>{
 const {applyWorld}=await import('../locations');
 const {NEIGHBORS,neighborPose}=await import('../../src/shared/neighbors');
 const {districtPoint}=await import('../../src/shared/district');
 const {pointIsClear,findRoute}=await import('../../src/game/navigation');
 const s=initialState();s.world.places.vlad='district';
 Object.assign(s.characters.vlad,spawn('district','vlad'));
 const obstacles=placeObstacles('district',s.furnishing,undefined,s.garden?.installed),floor=floorFor('district');
 for(let minute=480;minute<1320;minute++){
  for(let i=0;i<NEIGHBORS.length;i++){
   const pose=neighborPose(i,minute);if(!pose.visible||pose.opacity<.9)continue;
   const p=districtPoint(pose),target={x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100};
   if(!pointIsClear(target,obstacles,floor)||!findRoute(s.characters.vlad,target,obstacles,floor))continue;
   s.clock=clockAt(minute);
   const result=applyWorld(s,'vlad',{type:'walk',place:'district',...target});
   assert.ok(result.ok,result.ok?'':result.reason);
   assert.deepEqual({x:result.state.characters.vlad.x,z:result.state.characters.vlad.z},target);
   return;
  }
 }
 assert.fail('Expected a historical pedestrian on reachable ground');
});

test('real ongoing meeting invitation is delivered once, accepted without spawning or charging, and expires with the original visit',()=>{
 const s=until((q,at)=>at%1440>=570&&at%1440<1260&&CLOSE_CONTACT_IDS.some(id=>!!proposeTownInvitation(q,contactProfile(id).circle,id)));
 const at=s.townLife!.minute,role=contactProfile(CLOSE_CONTACT_IDS.find(id=>!!proposeTownInvitation(s,contactProfile(id).circle,id))!).circle;
 const money=s.money,visits=structuredClone(s.townLife),world=structuredClone(s.world);
 advanceContactInbox(s,[role]);
 const e=s.contactInbox!.items[role].find(e=>e.invitation?.townVisitStart!==undefined)!;
 assert.ok(e);assert.equal(e.channel,'sms');assert.ok(validContactInbox(s.contactInbox));
 const i=e.invitation!,meeting=townLiveMeeting(s,e.contact,role)!;
 assert.equal(i.townVisitStart,meeting.start);assert.equal(i.expiresAt,meeting.until);
 assert.equal(validContactInvitation({...i,townVisitStart:at+1},e.contact,at,role),false);
 assert.equal(validContactInvitation({...i,planned:true},e.contact,at,role),false);
 assert.equal(applyIncomingContact(s,role,{type:'contact_incoming_reply',id:e.id,choice:0}).ok,false);
 assert.equal(applyIncomingContact(s,role==='vlad'?'alina':'vlad',{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 const accepted=applyIncomingContact(s,role,{type:'contact_invitation_answer',id:e.id,accept:true});
 assert.ok(accepted.ok);assert.equal(accepted.state.contactInbox!.items[role][0].invitation!.status,'accepted');
 assert.deepEqual(accepted.state.townLife,visits);assert.deepEqual(accepted.state.world,world);assert.equal(accepted.state.money,money);
 assert.deepEqual(accepted.state.coffeehouse,s.coffeehouse);assert.deepEqual(accepted.state.pub,s.pub);
 assert.equal(applyIncomingContact(accepted.state,role,{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 advanceContactInbox(s,[role]);assert.equal(s.contactInbox!.items[role].length,1);
 const stale=structuredClone(s);delete stale.townLife!.visits[e.contact];
 assert.equal(applyIncomingContact(stale,role,{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 advanceContactInbox(stale,[role]);assert.equal(stale.contactInbox!.items[role][0].invitation!.status,'expired');
 const late=structuredClone(s);late.clock=clockAt(i.expiresAt);
 assert.equal(applyIncomingContact(late,role,{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'town-invite-137-'));
 try{const files=openServerFiles(dir);files.save(accepted.state);assert.deepEqual(files.load().contactInbox,accepted.state.contactInbox);}finally{rmSync(dir,{recursive:true,force:true});}
});

test('short shared walks keep close to a real leisure route without mutating NPC, budgets or schedules',()=>{
 let picked:typeof CLOSE_CONTACT_IDS[number]|undefined;
 const s=until((q,at)=>{
  for(const id of CLOSE_CONTACT_IDS){
   const p=townPose(q,id,at);if(!p||p.place!=='district'||!p.pose.moving)continue;
   q.world.places.vlad='district';
   for(const side of [1,-1]){
    const position={x:p.pose.x+Math.cos(p.pose.yaw)*.82*side,z:p.pose.z-Math.sin(p.pose.yaw)*.82*side};
    if(!pointIsClear(position,placeObstacles('district'),floorFor('district')))continue;
    Object.assign(q.characters.vlad,position,{pose:'idle'});
    if(townWalkRoute(q,id,'vlad',at)){picked=id;return true;}
   }
  }
  return false;
 });
 const id=picked!,at=s.townLife!.minute,before=structuredClone(s);
 assert.ok(townWalkReady(s,id,'vlad',at));const r=townWalkRoute(s,id,'vlad',at)!;
 let length=0;
 for(const [index,p] of r.path.entries()){const prev=r.path[index-1]??r.from;assert.ok(segmentIsClear(prev,p,placeObstacles('district'),floorFor('district')));length+=Math.hypot(p.x-prev.x,p.z-prev.z);}
 const minutes=length/TOWN_WALK_SPEED*.5;assert.ok(minutes>=1.6&&minutes<=5);
 for(let t=.25;t<=minutes;t+=.25){const p=sampleWalk(r,t*2*TOWN_WALK_SPEED).from,n=townPose(s,id,at+t)!;assert.equal(n.place,'district');assert.ok(Math.hypot(p.x-n.pose.x,p.z-n.pose.z)<=2.3);}
 assert.deepEqual(s,before);
 assert.ok(townGreeting(s,id,'vlad','goodbye'));
 s.characters.vlad.x+=10;assert.equal(townWalkRoute(s,id,'vlad'),undefined);
 s.world.places.vlad='home';assert.equal(townWalkRoute(s,id,'vlad'),undefined);
});


test('advance notice of a player meeting lets a seated contact leave along the normal route',()=>{
 const s=until((q,at)=>CLOSE_CONTACT_IDS.some(id=>townPose(q,id,at)?.place==='coffeehouse'&&townPose(q,id,at)?.pose.seated===1));
 const id=CLOSE_CONTACT_IDS.find(id=>townPose(s,id)?.place==='coffeehouse'&&townPose(s,id)?.pose.seated===1)!;
 const at=s.townLife!.minute,v=s.townLife!.visits[id]!,oldEnd=v.end,cutoff=oldEnd-5;
 assert.ok(cutoff>at+5);
 const before=townPose(s,id,at+1);
 s.pubPlan={host:'vlad',contacts:[id],place:'coffeehouse',startAt:cutoff+30,expiresAt:cutoff+60};
 advance(s,at+1);
 assert.equal(s.townLife!.visits[id]?.end,cutoff);
 assert.deepEqual(townPose(s,id,at+1),before);
 let rose=false,walked=false,street=false;
 for(let t=at+1;t<cutoff;t++){
  advance(s,t);
  const p=townPose(s,id,t);assert.ok(p);
  if(p.place==='coffeehouse'&&p.pose.seated<1)rose=true;
  if(p.place==='coffeehouse'&&p.pose.moving)walked=true;
  if(p.place==='district')street=true;
 }
 assert.ok(rose&&walked&&street);
 advance(s,cutoff);assert.equal(s.townLife!.visits[id],undefined);
 assert.ok(s.townLife!.history[id]?.some(h=>h.at===cutoff&&h.destination==='coffeehouse'));
 assert.equal(townPose(s,id),undefined);
});


test('companion continuation preserves visit identity, limits and safe routes across multiple legs',()=>{
 let chosen:typeof CLOSE_CONTACT_IDS[number]|undefined;
 const elapsed=(r:NonNullable<ReturnType<typeof townWalkRoute>>)=>r.path.reduce((sum,p,i)=>{const prev=r.path[i-1]??r.from;return sum+Math.hypot(p.x-prev.x,p.z-prev.z);},0)/TOWN_WALK_SPEED*.5;
 const s=until((q,at)=>{
  for(const id of CLOSE_CONTACT_IDS){
   const p=townPose(q,id,at);if(!p||p.place!=='district'||!p.pose.moving)continue;
   q.world.places.vlad='district';
   for(const side of [1,-1]){
    const pos={x:p.pose.x+Math.cos(p.pose.yaw)*.82*side,z:p.pose.z-Math.sin(p.pose.yaw)*.82*side};
    if(!pointIsClear(pos,placeObstacles('district'),floorFor('district')))continue;
    Object.assign(q.characters.vlad,pos,{pose:'idle'});
    const session=townWalkSession(q,id,'vlad',at),first=session&&townWalkNext(q,session,'vlad',at);
    if(!session||!first)continue;
    const trial=structuredClone(q);Object.assign(trial.characters.vlad,first.path.at(-1));
    if(townWalkNext(trial,session,'vlad',at+elapsed(first)+.15)){chosen=id;return true;}
   }
  }return false;
 });
 const id=chosen!,at=s.townLife!.minute,session=townWalkSession(s,id,'vlad',at)!;
 assert.ok(session.until<=at+TOWN_WALK_LIMIT);
 const original=structuredClone(s.townLife),money=s.money;
 let now=at,legs=0;
 while(legs<20){const route=townWalkNext(s,session,'vlad',now);if(!route)break;
  for(const [i,p] of route.path.entries())assert.ok(segmentIsClear(route.path[i-1]??route.from,p,placeObstacles('district'),floorFor('district')));
  Object.assign(s.characters.vlad,route.path.at(-1));now+=elapsed(route)+.15;legs++;
 }
 assert.ok(legs>=2);assert.ok(now<=session.until+.15);assert.deepEqual(s.townLife,original);assert.equal(s.money,money);
 assert.equal(townWalkNext(s,session,'vlad',session.until),undefined);
 const changed=structuredClone(s);changed.townLife!.visits[id]!.start++;assert.equal(townWalkNext(changed,session,'vlad',at),undefined);
 s.world.places.vlad='home';assert.equal(townWalkNext(s,session,'vlad',at),undefined);
});


test('both clients receive automatic companion continuation and manual movement cancels it', {timeout:45000}, async()=>{
 const {startServer}=await import('../server');
 const {default:WebSocket}=await import('ws');
 const {applyWorld}=await import('../locations');
 let chosen:typeof CLOSE_CONTACT_IDS[number]|undefined;
 let manual:{x:number;z:number}|undefined;
 const s=until((q,at)=>{
  for(const id of CLOSE_CONTACT_IDS){
   const p=townPose(q,id,at);if(!p||p.place!=='district'||!p.pose.moving)continue;
   q.world.places.vlad='district';q.world.places.alina='home';
   for(const side of [1,-1]){
    const position={x:p.pose.x+Math.cos(p.pose.yaw)*.82*side,z:p.pose.z-Math.sin(p.pose.yaw)*.82*side};
    if(!pointIsClear(position,placeObstacles('district'),floorFor('district')))continue;
    Object.assign(q.characters.vlad,position,{pose:'idle'});
    const session=townWalkSession(q,id,'vlad',at),r=session&&townWalkNext(q,session,'vlad',at);
    if(!r||!session)continue;
    const trial=structuredClone(q);Object.assign(trial.characters.vlad,r.path.at(-1));
    const elapsed=r.path.reduce((sum,p,i)=>{const prev=r.path[i-1]??r.from;return sum+Math.hypot(p.x-prev.x,p.z-prev.z);},0)/TOWN_WALK_SPEED*.5;
    if(![0,.05,.1,.2,.3].every(delay=>townWalkNext(trial,session,'vlad',at+elapsed+delay)))continue;
    const target={x:position.x-Math.sin(p.pose.yaw)*2,z:position.z-Math.cos(p.pose.yaw)*2};
    const move=applyWorld(q,'vlad',{type:'walk',place:'district',...target});
    if(!move.ok||!move.path?.length)continue;
    chosen=id;manual=target;return true;
   }
  }return false;
 });
 s.money=100_000;s.autonomy={vlad:'off',alina:'off'};
 const dir=mkdtempSync(join(tmpdir(),'town-follow-cancel-')),files=openServerFiles(dir);files.save(s);
 let clockStart=0;
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,lifeClock:{now:()=>clockStart?performance.now()-clockStart:0,tickMs:4000}});
 const sockets:InstanceType<typeof WebSocket>[]=[];
 type Received={type:string;role?:string;place?:string;path?:{x:number;z:number}[];reason?:string;walkSpeed?:number};
 const connect=async(role:'vlad'|'alina')=>{
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);
  const packets:Received[]=[];
  ws.on('message',raw=>packets.push(JSON.parse(raw.toString())));
  await new Promise<void>((resolve,reject)=>{ws.once('error',reject);ws.once('open',()=>{ws.send(JSON.stringify({type:'auth',role,code:files.access[role]}));resolve();});});
  return {ws,packets};
 };
 const waitFor=async<T>(get:()=>T|undefined,ms=5000):Promise<T>=>{
  const end=Date.now()+ms;while(Date.now()<end){const item=get();if(item!==undefined)return item;await new Promise(r=>setTimeout(r,25));}
  throw Error('Expected server packet not received');
 };
 const paths=(client:{packets:Received[]})=>client.packets.filter(p=>p.type==='world_path'&&p.role==='vlad'&&p.place==='district');
 try{
  const v=await connect('vlad'),a=await connect('alina');
  await Promise.all([waitFor(()=>v.packets.find(p=>p.type==='ready')),waitFor(()=>a.packets.find(p=>p.type==='ready'))]);
  clockStart=performance.now();v.ws.send(JSON.stringify({type:'town_walk',contact:chosen}));
  const first=await waitFor(()=>paths(v)[0]);
  assert.equal(first.walkSpeed,TOWN_WALK_SPEED);assert.deepEqual((await waitFor(()=>paths(a)[0])).path,first.path);
  const continued=await waitFor(()=>paths(v)[1],13000);
  assert.equal(continued.walkSpeed,TOWN_WALK_SPEED);assert.deepEqual((await waitFor(()=>paths(a)[1])).path,continued.path);
  assert.notDeepEqual(continued.path,first.path);
  v.ws.send(JSON.stringify({type:'walk',place:'district',...manual}));
  const next=await waitFor(()=>paths(v)[2]);
  assert.deepEqual((await waitFor(()=>paths(a)[2])).path,next.path);
  assert.equal(next.walkSpeed,undefined);assert.notDeepEqual(next.path,continued.path);
  // A retired follow session must never send a third route after the old
  // leg would have finished, even while the autonomous visit stays visible.
  await new Promise(r=>setTimeout(r,11500));
  assert.equal(paths(v).length,3);assert.equal(paths(a).length,3);
  assert.equal(files.load().money,100_000);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('street greetings and farewells rotate in saved per-player memory without changing needs or money',()=>{
 let s=until((q,at)=>CLOSE_CONTACT_IDS.some(id=>townEncounter(q,id,at)?.place==='district'&&!['commuteOut','commuteHome'].includes(npcWorkAt(id,at)?.phase??'')));
 const id=CLOSE_CONTACT_IDS.find(id=>townEncounter(s,id)?.place==='district'&&!['commuteOut','commuteHome'].includes(npcWorkAt(id,s.townLife!.minute)?.phase??''))!;
 s.world.places.vlad='district';Object.assign(s.characters.vlad,townEncounter(s,id)!.pose);
 const initial=structuredClone(s);
 assert.equal(streetDialoguePool(s,'vlad',id,'hello')!.length,8);
 assert.deepEqual(s,initial);
 const heard=new Set<string>();
 for(let i=0;i<8;i++){
  const r=applyStreetDialogue(s,'vlad',id,'hello');assert.ok(r);assert.ok(!heard.has(r.reply));heard.add(r.reply);s=r.state;
  s=JSON.parse(JSON.stringify(s));assert.ok(validContactMailbox(s.contactMailbox));
 }
 const next=applyStreetDialogue(s,'vlad',id,'hello')!;assert.equal(next.reply,[...heard][0]);
 assert.deepEqual(s.characters,initial.characters);assert.equal(s.money,initial.money);assert.deepEqual(s.townLife,initial.townLife);
 assert.equal(s.contactMailbox!.dialogueMemory!.alina,undefined);
 const plan=applyStreetDialogue(s,'vlad',id,'plans')!;assert.ok(plan.reply.startsWith(townGreeting(s,id,'vlad','plans')!));
 const again=applyStreetDialogue(plan.state,'vlad',id,'plans')!;assert.notEqual(plan.reply,again.reply);assert.deepEqual(plan.state.closeContacts,again.state.closeContacts);
 s.characters.vlad.x+=100;assert.equal(applyStreetDialogue(s,'vlad',id,'hello'),undefined);
});
test('all established contacts have distinct street lines; mother never swears',()=>{
 for(const id of CLOSE_CONTACT_IDS){const p=STREET_LINES_138[id];assert.equal(new Set(p.hello).size,8);assert.equal(new Set(p.goodbye).size,6);assert.equal(new Set(p.aside).size,6);}
 assert.doesNotMatch(Object.values(STREET_LINES_138.alinaMom).flat().join(' '),/бля|пизд|ху[йея]|нахер|сука|блин/i);
});
