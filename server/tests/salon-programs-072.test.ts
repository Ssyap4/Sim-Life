import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,salonSlots,salonOutcome,salonProgramSpec,salonRequiredUnits,salonPlannedStock,salonPortfolio,SALON_SERVICES} from '../../src/shared/salon';
import {applyWorld,localActivity} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import {clientOutcome} from '../../src/shared/flagshipClients';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {GameState} from '../../src/shared/protocol';
function setup(){const s=initialState();s.money=100000;s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1,studioDay:1},stock:12,materials:{moisture:6,color:6,repair:6}};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));for(const skill of ['practical','attention','communication'] as const)s.education.characters.alina.xp[skill]=levelXP(5);clientOutcome(s,'alina','care-repeat',600,90,8000,0,false,false);return s;}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
test('Custom program price, stock, qualification, archive, actual settlement and persisted history',()=>{
 let s=setup();const service='salonSignatureMoisture',money=s.money,create={type:'salon_program_create',name:'Шёлковый уход',service,price:4200,intensive:true,sequence:s.world.sequence.alina};
 assert.equal(applyWorld(s,'vlad',create).ok,false);assert.equal(applyWorld(s,'alina',{...create,price:100000}).ok,false);
 const low=structuredClone(s);low.education.characters.alina.xp.attention=levelXP(4);assert.equal(applyWorld(low,'alina',create).ok,false);
 s=op(s,create);assert.equal(s.money,money);assert.equal(applyWorld(s,'alina',create).ok,false);assert.ok(validSalon(s.salon!));
 const program=s.salon!.programs![0].id,at=salonSlots(gameMinutes(s.clock))[0],book={type:'salon_book',client:'care-repeat',service,program,at};
 assert.equal(applyWorld(s,'alina',{...book,program:'salon-program-999'}).ok,false);assert.equal(applyWorld(s,'alina',{...book,service:'salonSignatureWave'}).ok,false);
 s=op(s,book);assert.equal(salonRequiredUnits(s.salon!.booking!,s.salon),SALON_SERVICES[service].units+1);assert.equal(salonPlannedStock(s,'moisture'),4);
 s=op(s,{type:'salon_program_archive',program,archived:true,sequence:s.world.sequence.alina});assert.ok(validSalon(s.salon!));assert.equal(salonProgramSpec(s.salon,s.salon!.booking!).price,4200);
 s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s=step(s,'salonWash');s=op(s,{type:'approach',place:'salon',station:'salon-chair'});const expected=salonOutcome(s,'care-repeat',service);
 s=step(s,service);assert.equal(s.salon!.materials!.moisture,2);assert.equal(s.money,money);s=step(s,'salonFinish');assert.equal(s.money,money+expected.pay);assert.equal(expected.pay,4200);
 const v=s.salon!.programs![0];assert.equal(v.visits,1);assert.equal(v.revenue,4200);assert.equal(salonPortfolio(s)[0].last.program,program);assert.ok(validSalon(s.salon!));
 const dir=mkdtempSync(join(tmpdir(),'salon-program-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(validSalon(s.salon!));assert.equal(salonProgramSpec(s.salon,s.salon!.history[0]).name,'Шёлковый уход');}finally{rmSync(dir,{recursive:true,force:true});}
 s.clock=clockAt(at+3*1440+60);s=op(s,{type:'approach',place:'salon',station:'salon-reception'});assert.equal(applyWorld(s,'alina',{...book,at:salonSlots(gameMinutes(s.clock))[0]}).ok,false);
 s=op(s,{type:'salon_program_archive',program,archived:false,sequence:s.world.sequence.alina});s=op(s,{...book,at:salonSlots(gameMinutes(s.clock))[0]});assert.ok(validSalon(s.salon!));
});
