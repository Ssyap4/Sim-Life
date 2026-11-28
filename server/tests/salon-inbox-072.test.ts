import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon} from '../../src/shared/salon';
import {advanceLife} from '../life';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {salonRequestList,salonRequestRate,salonRequestLimit} from '../../src/shared/salonInbox';
function owned(){const s=initialState();s.money=100000;s.salon={...initialSalon(),owned:{day:1},completed:6};s.world.places.alina='salon';s.world.carDriver='alina';Object.assign(s.characters.alina,approachFor(stationById('salon','salon-reception')!,'alina'));return s;}
test('Real life clock creates limited daily requests, never books or spends, and expires old leads',()=>{
 let s=owned();const money=s.money;
 s=advanceLife(s,1,['alina']);assert.equal(salonRequestList(s).length,1);const first=salonRequestList(s)[0].id;
 s=advanceLife(s,1,['alina']);assert.equal(salonRequestList(s).length,1);
 for(let i=0;i<150;i++){s=advanceLife(s,1440,['alina']);assert.ok(salonRequestList(s).length<=salonRequestLimit(s));assert.ok(validSalon(s.salon!));}
 assert.ok(!salonRequestList(s).some(r=>r.id===first));assert.ok(s.salon!.generated!.profiles.length<=128);assert.equal(s.money,money);assert.equal(s.salon!.booking,undefined);
 const notOwned=initialState();assert.equal(advanceLife(notOwned,1440,['alina']).salon?.inbox,undefined);
 const offline=owned();assert.equal(advanceLife(offline,1440,[]).salon?.inbox,undefined);
});
test('Reception accepts or declines once, preserves identity, and denies wrong role and replay',()=>{
 let s=advanceLife(owned(),1,['alina']);const r=salonRequestList(s)[0],money=s.money;
 const command={type:'salon_request',client:r.id,accept:true,sequence:s.world.sequence.alina};
 assert.equal(applyWorld(s,'vlad',command).ok,false);
 assert.equal(applyWorld(s,'alina',{...command,client:'salon-gen-999'}).ok,false);
 const a=applyWorld(s,'alina',command);assert.ok(a.ok);s=a.state;
 assert.deepEqual(s.salon!.inbox!.accepted,[r.id]);assert.equal(salonRequestList(s).length,0);assert.equal(s.money,money);
 assert.equal(applyWorld(s,'alina',command).ok,false);
 for(let i=0;i<140;i++)s=advanceLife(s,1440,['alina']);
 assert.deepEqual(s.salon!.generated!.profiles.find(p=>p.id===r.id),r.profile);
 const next=salonRequestList(s)[0];const d=applyWorld(s,'alina',{type:'salon_request',client:next.id,accept:false,sequence:s.world.sequence.alina});assert.ok(d.ok);assert.ok(!salonRequestList(d.state).some(r=>r.id===next.id));assert.ok(validSalon(d.state.salon!));
 const bad=structuredClone(d.state.salon!);bad.inbox!.accepted.push(r.id);assert.equal(validSalon(bad),false);
});
test('Reputation and expanded room increase daily flow without adding bookings',()=>{
 const s=owned();s.salon!.owned!.studioDay=1;s.salon!.completed=12;
 for(const id of ['care-first','care-budget','care-curly','care-color','care-repeat'] as const){const last={client:id,service:'salonLight' as const,at:1,before:40,after:80,quality:95,pay:2700};(s.salon!.clients??={})[id]={visits:1,revenue:2700,last};}
 assert.equal(salonRequestRate(s),3);const next=advanceLife(s,1,['vlad']);assert.equal(salonRequestList(next).length,3);assert.equal(next.salon!.booking,undefined);
});
