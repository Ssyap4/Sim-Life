import {leisureAction} from '../src/shared/leisure';
import {isNotebookDesk,PURCHASABLE_FURNITURE,FURNITURE_BY_ID,type FurnitureProduct,type FurnitureShape,type PlacedFurniture} from '../src/shared/furniture';
import {initialState} from '../src/shared/protocol';
import {checkFurniturePlacement,findDogStairPlacement} from '../src/shared/furnishingPlacement';
import {DOG_STAIRS,chooseDogBed} from '../src/shared/dogBed';
import {applyPetAction} from '../server/pets';
import {furnitureActionList,furnitureUseLocation,furnitureSource,availableFurnitureActions,isTvFurnitureAction,sofaFacesTv,laptopWorkplace,type FurnitureUseAction} from '../src/shared/furnitureUse';
import {isSleepBed,selectSleepBed} from '../src/shared/bedSleep';
import {applyFurnishing} from '../server/furnishing';
import {planTask,evaluateTask} from '../server/tasks';
import {BOOKS,GENRES} from '../src/shared/homeLife';
import {performance} from 'node:perf_hooks';
import {renovationLampSpots} from '../src/shared/renovationPlacement';
import {speakerMountAt,supportOccupied} from '../src/shared/speakerPlacement';
const spots=[[12.9,-5.5],[13.7,-5.5],[13.5,2.8],[11.9,-5.4],[12.4,-1.8],
 [13.5,-1.85],[11.7,2.85],[11.3,-5.5],[13.4,.6],[7.8,-7.0],
 [-2.36,2.02],[2.39,-2.22],[13.5,-6.2],[11,-6],[-2.8,-5.6],[11,-5.4],
 [12.8,-6.4],[10.9,-5.3]];
const sold=['table','sofa','bed','desk','officeChair','nightstandLeft','nightstandRight'] as const;
const seats=new Set<FurnitureShape>(['armchair','ottoman','bench','chair','stool']);
const storage=new Set<FurnitureShape>(['wardrobe','dresser','nightstand','sideboard']);
const deskActs=['deskJournal','deskGames','vladOrder','vladStudy','alinaStudy','alinaConsult'];
const sofaActs=['sofaRest','sofaMusic','sofaCall','sofaScroll','free_tv','youtube','movie','read_book'];
function expected(info:FurnitureProduct):string[]{
 if(info.id==='hobby-workbench')return ['buildCottage','buildCar'];
 if(info.id==='oasis-pool')return ['poolFloat','poolSwim'];
 if(info.shape==='leisure')return [leisureAction(info.id)!];
 if(info.shape==='bed'||info.shape==='daybed')return [];
 if(info.shape==='sofa'||info.shape==='corner')return sofaActs;
 if(seats.has(info.shape))return ['officeChairSit','read_book'];
 if(storage.has(info.shape))return ['tidy'];
 if(info.shape==='shelves')return ['read_book','tidy'];
 if(info.shape==='table')return info.height>=.63?['tableRest','tableTalk','tablePlan']:[];
 if(info.shape==='desk')return deskActs;
 return [];
}
const failures:any[]=[];const rows:any[]=[];
let validated=0,actionsVerified=0;
const start=performance.now();
const book=Object.keys(BOOKS)[0];
const genre=Object.keys(GENRES)[0];
const scope=process.argv.includes("--leisure-only")?PURCHASABLE_FURNITURE.filter(i=>i.category==="leisure"):PURCHASABLE_FURNITURE;
const requested=process.argv.filter(a=>a.startsWith('--sku=')).map(a=>a.slice(6));
if(requested.some(s=>!scope.some(p=>p.id===s)))throw Error('Unknown audit SKU');
const selected=requested.length?scope.filter(p=>requested.includes(p.id)):scope;
for(const info of selected){
 let state=initialState();
 state.money=500000;
 const stairs=info.id===DOG_STAIRS;
 // A staircase needs a real mattress, unlike ordinary floor furniture.
 state.furnishing.soldFixtures=stairs?sold.filter(id=>id!=='bed'):[...sold];
 for(const id of ['youtube','netflix']as const){
   const service=state.billing.services[id];
   service.enabled=true;service.paidUntil=999999;service.nextDue=999999;
 }
 try {
   const order=applyFurnishing(state,'vlad',{type:'furniture_order',sku:info.id,
     finish:'sage',shipping:'express',quantity:1},100);
   if(!order.ok)throw Error('ORDER '+order.reason);
   const amount=state.money-info.price-990;
   if(order.state.money!==amount)throw Error('CHECKOUT MONEY');
   state=order.state;
   const unbox=applyFurnishing(state,'alina',{type:'furniture_unbox',id:1},115);
   if(!unbox.ok)throw Error('UNBOX '+unbox.reason);
   state=unbox.state;
   // Mounted lamps require an actual support, not an empty floor tile.
   const tableLamp=info.id.startsWith('lamp-table-');
   const support:PlacedFurniture={id:9001,sku:'dresser-nora',finish:'oak',x:14,z:-6,rotation:0};
   if(tableLamp){
     if(!checkFurniturePlacement(state,support).valid)throw Error('INVALID SUPPORT FIXTURE');
     state.furnishing.placed.push(support);state.furnishing.nextId=9002;
   }
   const candidates=tableLamp?renovationLampSpots(state,'wing1',info.id).map(p=>[p.x,p.z]):
     info.id==='oasis-pool'?[[-9.95,13],[-9.95,8.1]]:
     info.category==='leisure'?[...spots,[10,8.6],[16.5,8.6],[13,8.6]]:spots;
   let placed=false;
   if(stairs){
     const sample:PlacedFurniture={id:1,sku:info.id,finish:'sage',x:0,z:0,rotation:0};
     const fit=findDogStairPlacement(state,sample);
     if(!fit||!checkFurniturePlacement(state,fit).valid)throw Error('NO VALID BED STAIR PLACEMENT');
     const place=applyFurnishing(state,'vlad',{type:'furniture_place',id:1,x:fit.x,z:fit.z,rotation:fit.rotation},120);
     if(!place.ok)throw Error('STAIR PLACE '+place.reason);
     state=place.state;placed=true;
   }
   for(const [x,z] of candidates){
     if(placed)break;
     for(const rotation of [0,1,2,3]as const){
       const sample={id:1,sku:info.id,finish:'sage' as const,x,z,rotation};
       if(!checkFurniturePlacement(state,sample).valid)continue;
       const place=applyFurnishing(state,'vlad',{type:'furniture_place',id:1,x,z,rotation},120);
       if(place.ok){state=place.state;placed=true;break;}
     }
   }
   if(!placed)throw Error('CANNOT PLACE');
   validated++;
   const item=state.furnishing.placed.find(p=>p.id===1)!;
   if(tableLamp&&(!item.mount||!speakerMountAt(state.furnishing,item)||!supportOccupied(state.furnishing,'item:9001')))
     throw Error('MOUNT NOT RESERVED');
   if(tableLamp&&applyFurnishing(state,'alina',{type:'furniture_store',id:9001},121).ok)
     throw Error('OCCUPIED SUPPORT REMOVED');
   if(stairs){
     const route=chooseDogBed(state,'vlad');
     if(!route||route.site.stairs!==item.id||route.site.bed!=='starter')throw Error('NO DOG ROUTE TO BED');
     if(!applyPetAction(structuredClone(state),'vlad','verdell','bedTogether').ok)throw Error('DOG BED ACTION DENIED');
     actionsVerified++;
   }
   const actual=furnitureActionList(item).slice().sort();
   const wanted=expected(info).slice().sort();
   if(JSON.stringify(actual)!==JSON.stringify(wanted))
     throw Error('ACTION MAP: want '+wanted+' got '+actual);
   for(const role of ['vlad','alina']as const){
      if(isSleepBed(item)){
        const found=selectSleepBed(state,role,1);
        if(!found.ok)throw Error('SLEEP ROUTE '+role+' '+found.reason);
      }
      for(const action of actual){
        const cmd={type:'furniture_use',furnitureId:1,action,
          ...(action==='read_book'?{book}:{}),
          ...(action==='movie'?{genre}:{})};
        const plan=planTask(cmd);
        if(!plan)throw Error('NO PLAN '+role+' '+action);
        const deniedRole=role==='vlad'&&['alinaStudy','alinaConsult'].includes(action)||
           role==='alina'&&['vladOrder','vladStudy'].includes(action);
        const applied=evaluateTask(state,role,plan.command);
        const source=furnitureSource(state,1,action);
        if(!source.ok){
          if(applied.ok||availableFurnitureActions(state,role,item).includes(action))throw Error('CONTEXT ACTION LEAK '+role+' '+action);
          if(isTvFurnitureAction(action)){
            let validTv=false;
            const candidateState=structuredClone(state);
            for(const z of [2.02,2.4,2.8,3.2,3.6,4]) {
              if(validTv)break;
              for(const x of [-2.36,-1.9,-1.4,-.9,-3]){
                const p={...item,x,z,rotation:2 as const};
                if(!sofaFacesTv(p)||!checkFurniturePlacement(candidateState,p).valid)continue;
                candidateState.furnishing.placed=candidateState.furnishing.placed.map(row=>row.id===item.id?p:row);
                if(furnitureUseLocation(candidateState,role,1,action)&&evaluateTask(candidateState,role,plan.command).ok){validTv=true;break;}
              }
            }
            if(!validTv)throw Error('NO VALID TV PLACEMENT '+role+' '+action);
          }else if(isNotebookDesk(info.id)){
            if(!laptopWorkplace(state,role))throw Error('NO LAPTOP ROUTE '+role);
          }else throw Error('UNEXPECTED CONTEXT DENIAL '+source.reason);
          actionsVerified++;continue;
        }
        const location=furnitureUseLocation(state,role,1,action);
        if(!location)throw Error('NO ROUTE '+role+' '+action);
        const prerequisite=isNotebookDesk(info.id)||info.shape==='table'&&info.height>=.63;
        if(!applied.ok && !deniedRole && !prerequisite)throw Error('DENIED '+role+' '+action+': '+applied.reason);
        if(!applied.ok&&prerequisite&&!deniedRole&&!/Открой ноутбук|Поставь рядом стул/.test(applied.reason))throw Error('UNEXPECTED PREREQUISITE '+applied.reason);
        if(applied.ok && deniedRole)throw Error('BAD ROLE GRANTED '+role+' '+action);
        if(applied.ok && applied.state.revision<=state.revision)throw Error('NO SAVE REVISION '+action);
        actionsVerified++;
      }
   }
   const before=item;
   let moved=false;
   if(stairs){
     const fit=findDogStairPlacement(state,before,undefined,before);
     if(!fit)throw Error('NO ALTERNATIVE BED STAIR PLACEMENT');
     const result=applyFurnishing(state,'alina',{type:'furniture_move',id:1,x:fit.x,z:fit.z,rotation:fit.rotation},124);
     if(!result.ok)throw Error('STAIR MOVE '+result.reason);
     state=result.state;moved=true;
     const route=chooseDogBed(state,'vlad');
     if(!route||route.site.stairs!==before.id||route.site.bed!=='starter')throw Error('NO DOG ROUTE AFTER MOVE');
   }
   for(const [dx,dz,rot] of [[.06,.04,before.rotation],[0,.08,before.rotation],
     [.08,0,before.rotation],[0,0,((before.rotation+1)%4)]]as const){
     if(moved)break;
     if(dx===0&&dz===0&&rot===before.rotation)continue;
     const result=applyFurnishing(state,'alina',{type:'furniture_move',id:1,
       x:before.x+dx,z:before.z+dz,rotation:rot},124);
     if(result.ok){state=result.state;moved=true;break;}
   }
   if(!moved)throw Error('CANNOT MOVE');
   // Re-evaluate all available interactions AFTER moving or rotating.
   for(const role of ['vlad','alina']as const){
     const movedItem=state.furnishing.placed.find(p=>p.id===1)!;
     if(tableLamp&&(!movedItem.mount||!speakerMountAt(state.furnishing,movedItem)))
       throw Error('MOUNT LOST AFTER MOVE');
     if(isSleepBed(movedItem)&&!selectSleepBed(state,role,1).ok)
       throw Error('NO SLEEP AFTER MOVE '+role);
     for(const action of actual){
       const source=furnitureSource(state,1,action);
       if(!source.ok){
         if(availableFurnitureActions(state,role,movedItem).includes(action))throw Error('CONTEXT ACTION LEAK AFTER MOVE');
         if(isNotebookDesk(info.id)&&!laptopWorkplace(state,role))throw Error('NO LAPTOP ROUTE AFTER MOVE');
         continue;
       }
       if(!furnitureUseLocation(state,role,1,action))
         throw Error('NO ROUTE AFTER MOVE '+role+' '+action);
     }
   }
   const store=applyFurnishing(state,'vlad',{type:'furniture_store',id:1},125);
   if(!store.ok)throw Error('STORE '+store.reason);
   state=store.state;
   if(state.furnishing.placed.length!==(tableLamp?1:0)||state.furnishing.placed.some(p=>p.id===1)||state.furnishing.stored.length!==1)
     throw Error('STORE DID NOT MOVE ITEM');
   if(stairs&&applyPetAction(structuredClone(state),'vlad','verdell','bedTogether').ok)throw Error('STORED STAIRS STILL USABLE');
   for(const action of actual as FurnitureUseAction[]){
     if(furnitureSource(state,1,action).ok)throw Error('STORED ITEM STILL USEABLE');
   }
   const soldResult=applyFurnishing(state,'alina',{type:'furniture_sell',id:1},126);
   if(!soldResult.ok)throw Error('SELL '+soldResult.reason);
   if(soldResult.state.money!==state.money+Math.floor(info.price*.55))
     throw Error('WRONG SELL PROCEEDS');
   state=soldResult.state;
   if(state.furnishing.stored.length||state.furnishing.placed.length!==(tableLamp?1:0)||state.furnishing.placed.some(p=>p.id===1))throw Error('ITEM REMAINS AFTER SELL');
   if(tableLamp&&supportOccupied(state.furnishing,'item:9001'))throw Error('SUPPORT STILL RESERVED');
   if(applyFurnishing(state,'vlad',{type:'furniture_sell',id:1},127).ok)
     throw Error('DUPLICATE SELL');
   rows.push({sku:info.id,shape:info.shape,actions:actual.length,result:'ok'});
 }catch(e){failures.push({sku:info.id,shape:info.shape,message:String(e)});rows.push({sku:info.id,result:'fail'});}
}
const passed=rows.filter(x=>x.result==='ok').length;
if(failures.length||passed!==selected.length){
 console.error('FURNITURE_AUDIT_FAILURE: '+failures.length+' of '+selected.length);
 process.exitCode=1;
}
console.log(JSON.stringify({total:selected.length,passed,
 placementValidated:validated,actionsVerified,durationMs:Math.round(performance.now()-start),failures,
 breakdown:Object.fromEntries([...new Set(rows.map(r=>r.shape))].map(shape=>[shape,rows.filter(r=>r.shape===shape).length]))},null,2));
