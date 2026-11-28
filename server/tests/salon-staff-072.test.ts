import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,salonEnergyCost,salonSlots,salonCustomerSpec} from '../../src/shared/salon';
import {SALON_STAFF,salonStaffOnDuty} from '../../src/shared/salonStaff';
import {salonRequestList} from '../../src/shared/salonInbox';
import {advanceLife} from '../life';
import {applyWorld,localActivity} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import type {GameState} from '../../src/shared/protocol';
function setup(){const s=initialState();s.money=100000;s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1,studioDay:1},completed:12,stock:12,materials:{moisture:6,color:6,repair:6}};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));for(const skill of ['practical','attention','communication'] as const)s.education.characters.alina.xp[skill]=levelXP(5);return advanceLife(s,1,['alina']);}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function staff(s:GameState,employee:string,operation:string){return op(s,{type:'salon_staff',employee,operation,sequence:s.world.sequence.alina});}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
test('Paid staff shift is voluntary, one per day, permission gated and saves contacts without booking',()=>{
 let s=setup();const money=s.money,cmd={type:'salon_staff',employee:'administrator',operation:'hire',sequence:s.world.sequence.alina};
 assert.equal(applyWorld(s,'vlad',cmd).ok,false);const basic=structuredClone(s);delete basic.salon!.owned!.studioDay;assert.equal(applyWorld(basic,'alina',cmd).ok,false);
 s=op(s,cmd);assert.equal(s.money,money);s=staff(s,'administrator','shift');assert.equal(s.money,money-SALON_STAFF.administrator.wage);assert.equal(salonRequestList(s).length,1);
 s=op(s,{type:'salon_staff_auto',enabled:true,sequence:s.world.sequence.alina});assert.equal(s.salon!.team!.employees.administrator!.handled,1);assert.equal(s.salon!.inbox!.accepted.length,1);assert.equal(s.salon!.booking,undefined);
 assert.equal(applyWorld(s,'alina',{type:'salon_staff',employee:'administrator',operation:'shift',sequence:s.world.sequence.alina}).ok,false);
 s=advanceLife(s,1440,['alina']);assert.equal(salonStaffOnDuty(s.salon,'administrator',s.clock.day),false);assert.equal(s.money,money-SALON_STAFF.administrator.wage);assert.equal(salonRequestList(s).length,1);
 s=staff(s,'administrator','shift');assert.equal(s.salon!.team!.employees.administrator!.handled,2);assert.ok(validSalon(s.salon!));s=staff(s,'administrator','dismiss');assert.equal(s.salon!.team!.autoContacts,false);s=staff(s,'administrator','hire');assert.equal(applyWorld(s,'alina',{type:'salon_staff',employee:'administrator',operation:'shift',sequence:s.world.sequence.alina}).ok,false);assert.ok(validSalon(s.salon!));
});
test('Assistant reduces actual finishing energy expense and records help without duplicating settlement',()=>{
 let s=setup();const r=salonRequestList(s)[0],service=salonCustomerSpec(s.salon,r.id).service;
 s=staff(s,'assistant','hire');s=staff(s,'assistant','shift');assert.equal(salonEnergyCost(s.salon,s.clock.day),5);assert.equal(salonEnergyCost(s.salon,s.clock.day+1),7);
 s=op(s,{type:'salon_request',client:r.id,accept:true,sequence:s.world.sequence.alina});s=op(s,{type:'salon_book',client:r.id,service,at:salonSlots(gameMinutes(s.clock))[0]});s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s=step(s,'salonWash');s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,service);const energy=s.characters.alina.energy;
 s=step(s,'salonFinish');assert.equal(s.characters.alina.energy,Math.max(0,energy-5));assert.equal(s.salon!.team!.employees.assistant!.assisted,1);assert.ok(validSalon(s.salon!));assert.equal(localActivity(s,'alina','salonFinish','salon-chair').ok,false);
});
