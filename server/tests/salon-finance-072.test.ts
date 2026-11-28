import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,salonSlots,salonCustomerSpec,salonMaterial,salonStock,salonStockPrice,salonRequiredUnits,salonCustomerIds,salonClientNeed,salonServiceDenial,SALON_ROOM_PRICE,SALON_STUDIO_PRICE} from '../../src/shared/salon';
import {salonCashSummary,validSalonExpenses} from '../../src/shared/salonFinance';
import {salonCampaignDenial} from '../../src/shared/salonMarketing';
import {salonRequestList,salonContactLimit,salonUnservedContacts} from '../../src/shared/salonInbox';
import {advanceLife} from '../life';
import {applyWorld,localActivity} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {levelXP} from '../../src/shared/education';
import type {GameState} from '../../src/shared/protocol';
function setup(){const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1,studioDay:1},completed:12,spent:SALON_ROOM_PRICE+SALON_STUDIO_PRICE};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));for(const skill of ['practical','attention','communication'] as const)s.education.characters.alina.xp[skill]=levelXP(5);return s;}
function op(s:GameState,cmd:Record<string,unknown>){const r=applyWorld(s,'alina',cmd);assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function act(s:GameState,type:string,extra:Record<string,unknown>={}){return op(s,{type,...extra,sequence:s.world.sequence.alina});}
function step(s:GameState,a:import('../../src/shared/salon').SalonStep){const r=localActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function scenario(team:boolean){
 let s=setup();const initial=s.money;let external=0,firsts=0,repeats=0;
 if(team){for(const employee of ['administrator','assistant'])s=act(s,'salon_staff',{employee,operation:'hire'});s=act(s,'salon_staff_auto',{enabled:true});}
 for(let day=1;day<=60;day++){
  s.clock=clockAt((day-1)*1440+600);
  // Controlled test fixture: simulate rest and meals, not household spending.
  s.characters.alina.energy=100;s.characters.alina.hunger=100;
  const before=s.money;s=advanceLife(s,1,['alina']);external+=s.money-before;
  s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
  if(team&&day%7!==0){
   if(!salonCampaignDenial(s,'alina','local')&&day%4===1)s=act(s,'salon_campaign',{campaign:'local'});
   for(const employee of ['administrator','assistant'])s=act(s,'salon_staff',{employee,operation:'shift'});
  }
  if(day%7===0){assert.ok(validSalon(s.salon!));continue;}
  for(const request of salonRequestList(s))if(salonUnservedContacts(s)<salonContactLimit(s))s=act(s,'salon_request',{client:request.id,accept:true});
  for(let i=0;i<2;i++){
   s.clock=clockAt((day-1)*1440+600+i*240);s=op(s,{type:'approach',place:'salon',station:'salon-reception'});
   const eligible=salonCustomerIds(s.salon).filter(id=>!salonClientNeed(s,id)&&!salonServiceDenial(s,id,salonCustomerSpec(s.salon,id).service)); const id=eligible.find(id=>!!s.salon!.clients?.[id]===(i===1))??eligible[0];
   if(!id)break;
   const repeat=!!s.salon!.clients?.[id],service=salonCustomerSpec(s.salon,id).service,m=salonMaterial(service);
   const at=salonSlots(gameMinutes(s.clock))[0];
   s=op(s,{type:'salon_book',client:id,service,at});
   const units=salonRequiredUnits(s.salon!.booking!,s.salon);
   while(salonStock(s.salon,m)<units){const money=s.money,price=salonStockPrice(s.salon,m);s=act(s,'salon_stock',{material:m});assert.equal(money-s.money,price);}
   const stock=salonStock(s.salon,m),money=s.money;
   s=op(s,{type:'approach',place:'salon',station:'salon-wash'});s=step(s,'salonWash');s=op(s,{type:'approach',place:'salon',station:'salon-chair'});s=step(s,service);assert.equal(salonStock(s.salon,m),stock-units);assert.equal(s.money,money);s=step(s,'salonFinish');assert.equal(s.money-money,s.salon!.history.at(-1)!.pay);
   if(repeat)repeats++;else firsts++;
   assert.ok(validSalon(s.salon!));assert.ok(s.money>=0);
  }
 }
 const cash=salonCashSummary(s.salon);assert.equal(s.money,initial+external+cash.revenue-cash.spent+cash.expenses.prior);
 assert.ok(cash.expenses.supplies>0);assert.ok(cash.balance>0);assert.ok(firsts>10&&repeats>10);assert.ok(validSalonExpenses(s.salon!));
 if(team){assert.equal(cash.expenses.payroll,s.salon!.team!.payroll);assert.equal(cash.expenses.promotion,s.salon!.marketing!.spent);}
 else{assert.equal(cash.expenses.payroll,0);assert.equal(cash.expenses.promotion,0);}
 const bad=structuredClone(s.salon!);bad.expenses!.supplies++;assert.equal(validSalon(bad),false);
 return {team,firsts,repeats,...cash,money:s.money};
}
test('Sixty-day salon economy reconciles actual visits, stock, optional staff and ad expenses',()=>{
 const organic=scenario(false),staff=scenario(true);console.log('SALON_60_DAY',JSON.stringify({organic,staff}));
});
