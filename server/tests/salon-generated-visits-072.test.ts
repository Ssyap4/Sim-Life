import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,salonSlots,salonOutcome,salonMaterial,salonStock,salonRequiredUnits,salonCustomerSpec,salonClientRecord,salonPortfolio,salonTrust,salonClientNeed,salonReturnAdvice,SALON_SERVICES} from '../../src/shared/salon';
import {advanceLife} from '../life';
import {applyWorld,localActivity} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import {salonRequestList,salonUnservedContacts} from '../../src/shared/salonInbox';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFile} from 'node:fs/promises';
import {buildSalonClient} from '../../src/game/SalonArt';
import {salonPose} from '../../src/game/SalonMotion';
import type {GameState} from '../../src/shared/protocol';
function setup(){const s=initialState();s.money=100000;s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1},completed:6,stock:12,materials:{moisture:6,color:6,repair:6}};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));for(const skill of ['practical','attention','communication'] as const)s.education.characters.alina.xp[skill]=levelXP(5);return advanceLife(s,1,['alina']);}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
test('Generated inquiries use existing booking, skills, decisions, stock, payout, persistent records and repeat visits',()=>{
 let s=setup();const r=salonRequestList(s)[0],id=r.id,service=salonCustomerSpec(s.salon,id).service,at=salonSlots(gameMinutes(s.clock))[0];
 const book={type:'salon_book',client:id,service,at};
 assert.equal(applyWorld(s,'alina',book).ok,false);
 assert.equal(applyWorld(s,'alina',{...book,client:'salon-gen-999'}).ok,false);
 s=op(s,{type:'salon_request',client:id,accept:true,sequence:s.world.sequence.alina});assert.equal(salonUnservedContacts(s),1);
 assert.equal(applyWorld(s,'alina',{...book,service:'salonSignatureRepair'}).ok,false);
 s=op(s,book);assert.ok(validSalon(s.salon!));assert.equal(applyWorld(s,'alina',book).ok,false);
 const money=s.money,m=salonMaterial(service),stock=salonStock(s.salon,m);
 s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s=step(s,'salonWash');
 s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=op(s,{type:'salon_decision',client:id,at,choice:1,sequence:s.world.sequence.alina});
 const units=salonRequiredUnits(s.salon!.booking!,s.salon),expected=salonOutcome(s,id,service);
 s=step(s,service);assert.equal(s.money,money);assert.equal(salonStock(s.salon,m),stock-units);
 assert.equal(localActivity(s,'alina',service,'salon-chair').ok,false);
 s=step(s,'salonFinish');assert.equal(s.money,money+expected.pay);assert.ok(expected.pay<=r.profile.budget);assert.ok(expected.pay<=SALON_SERVICES[service].price);
 assert.equal(s.salon!.completed,7);assert.equal(salonUnservedContacts(s),0);assert.equal(salonClientRecord(s.salon,id)?.visits,1);assert.ok(salonTrust(s,id)>55);assert.equal(salonPortfolio(s)[0].client,id);assert.ok(salonReturnAdvice(s,id));assert.ok(salonClientNeed(s,id));assert.ok(validSalon(s.salon!));
 assert.equal(localActivity(s,'alina','salonFinish','salon-chair').ok,false);
 const dir=mkdtempSync(join(tmpdir(),'generated-visit-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(validSalon(s.salon!));assert.deepEqual(s.salon!.generated!.profiles.find(p=>p.id===id),r.profile);}finally{rmSync(dir,{recursive:true,force:true});}
 s.clock=clockAt(at+3*1440+60);assert.equal(salonClientNeed(s,id),undefined);s=op(s,{type:'approach',place:'salon',station:'salon-reception'});s=op(s,{...book,at:salonSlots(gameMinutes(s.clock))[0]});assert.ok(validSalon(s.salon!));
 const bad=structuredClone(s.salon!);bad.inbox!.accepted=[];assert.equal(validSalon(bad),false);
});
test('Generated client mounts in actual salon renderer, keeps identity, hides generic fallback and evicts models',async()=>{
 const root=new THREE.Group(),art=buildSalonClient(root,[]),loader=new GLTFLoader();
 let s=setup();for(let i=0;i<3;i++){if(i)s=advanceLife(s,1440,['alina']);}
 const profiles=salonRequestList(s).map(r=>r.profile);assert.equal(profiles.length,3);
 try{
  for(const p of profiles){
   art.update(0,{client:p.id,profile:p,score:40,phase:0});
   assert.equal(root.userData.salonModelQA.model,'loading');
   assert.equal(art.guest.getObjectByName('Salon hair lock 0')!.visible,false);
   const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(p.appearance.base+1).padStart(2,'0')+'.glb',import.meta.url));
   art.mount(p.id,await loader.parseAsync(Uint8Array.from(bytes).buffer,''),p);
   art.update(0,{client:p.id,profile:p,score:40,phase:0},{step:'salonWash',elapsed:5});
   assert.equal(root.userData.salonModelQA.model,'blender');assert.equal(art.foam.parent?.name,'Head');assert.equal(art.foam.visible,true);
   const pose=salonPose(true),actual=art.foam.parent!.getWorldPosition(new THREE.Vector3());assert.ok(actual.distanceTo(new THREE.Vector3(pose.head.x,pose.head.y,pose.head.z))<1e-5);
   assert.ok(art.loadedClients().length<=2);
  }
  assert.ok(!art.loadedClients().includes(profiles[0].id));
 }finally{art.dispose();}
 assert.equal(art.loadedClients().length,0);
});
