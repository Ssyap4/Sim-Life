import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,salonSlots,salonCustomerSpec,salonMaterial,salonStock} from '../../src/shared/salon';
import {SALON_CAMPAIGNS,salonCampaignDaily,salonReturnOffers,creditSalonMarketing,salonReputation} from '../../src/shared/salonMarketing';
import {advanceLife} from '../life';
import {applyWorld,localActivity} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import {salonRequestList} from '../../src/shared/salonInbox';
import type {GameState} from '../../src/shared/protocol';
function setup(){const s=initialState();s.money=100000;s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1},completed:6,stock:12,materials:{moisture:6,color:6,repair:6}};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));for(const skill of ['practical','attention','communication'] as const)s.education.characters.alina.xp[skill]=levelXP(5);return s;}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
test('Paid campaigns charge once, generate bounded real leads, attribute first actual visits and expire',()=>{
 let s=setup();const money=s.money,cmd={type:'salon_campaign',campaign:'local',sequence:s.world.sequence.alina};
 assert.equal(applyWorld(s,'vlad',cmd).ok,false);assert.equal(applyWorld(s,'alina',{...cmd,campaign:'social'}).ok,false);
 s=op(s,cmd);assert.equal(s.money,money-SALON_CAMPAIGNS.local.price);assert.equal(applyWorld(s,'alina',cmd).ok,false);assert.equal(salonCampaignDaily(s),0);
 s=advanceLife(s,1440,['alina']);assert.equal(salonCampaignDaily(s),1);const ad=salonRequestList(s).find(r=>r.source==='ad');assert.ok(ad);assert.equal(s.salon!.marketing!.leads,1);assert.equal(s.salon!.booking,undefined);assert.equal(s.money,money-1500);
 s=op(s,{type:'salon_request',client:ad.id,accept:true,sequence:s.world.sequence.alina});assert.equal(s.salon!.marketing!.accepted,1);
 const service=salonCustomerSpec(s.salon,ad.id).service,at=salonSlots(gameMinutes(s.clock))[0],stock=salonStock(s.salon,salonMaterial(service));
 s=op(s,{type:'salon_book',client:ad.id,service,at});s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s=step(s,'salonWash');s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,service);assert.ok(salonStock(s.salon,salonMaterial(service))<stock);assert.equal(s.salon!.marketing!.converted,0);s=step(s,'salonFinish');assert.equal(s.salon!.marketing!.converted,1);assert.equal(s.salon!.marketing!.revenue,s.salon!.history.at(-1)!.pay);assert.ok(validSalon(s.salon!));
 const m=structuredClone(s.salon!.marketing);creditSalonMarketing(s.salon!,ad.id,3000);assert.deepEqual(s.salon!.marketing,m);
 for(let i=0;i<12;i++){s=advanceLife(s,1440,['alina']);assert.ok(validSalon(s.salon!));}
 assert.equal(salonCampaignDaily(s),0);assert.ok(s.salon!.marketing!.leads<=3);assert.ok(salonReturnOffers(s).some(r=>r.id===ad.id));
 assert.ok(salonReputation(s).clients>=1);
});
