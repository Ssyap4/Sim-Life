import type {GameState,CharacterId} from './protocol';
import {bedPose,isSleepBed,bedCapacity,type SleepBedId} from './bedSleep';
import {FURNITURE_BY_ID,type PlacedFurniture} from './furniture';
import {HOME_PLACEMENTS,HOME_FLOOR} from './home';
import {placeObstacles} from './locations';
import {pointIsClear,planWalk,type FloorPoint} from '../game/navigation';
import {petNavigationGeometry,planPetRoute} from '../game/PetNavigation';
export const DOG_STAIRS='pet-bed-stairs';
export type DogBedSite={bed:SleepBedId;stairs:number;approach:FloorPoint;steps:{x:number;y:number;z:number}[];rest:{x:number;y:number;z:number};yaw:number;climbYaw:number;height:number;assisted?:true};
const delta=(x:number,z:number,yaw:number)=>({x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw)});
export function dogBedSites(s:GameState,stair:PlacedFurniture):DogBedSite[]{
 if(stair.sku!==DOG_STAIRS)return [];
 const sites:DogBedSite[]=[];
 const beds:SleepBedId[]=[...(s.furnishing.soldFixtures?.includes('bed')?[]:['starter' as const]),...s.furnishing.placed.filter(isSleepBed).map(i=>i.id)];
 const yaw=stair.rotation*Math.PI/2,forward=delta(0,-1,yaw);
 const top={x:stair.x+forward.x*.51,z:stair.z+forward.z*.51};
 const low=delta(0,1.02,yaw),approach={x:stair.x+low.x,z:stair.z+low.z};
 const geometry=petNavigationGeometry(placeObstacles('home',s.furnishing),HOME_FLOOR);
 if(!pointIsClear(approach,geometry.obstacles,geometry.floor))return sites;
 for(const bed of beds){
  const pose=bedPose(s,'vlad',bed);if(!pose)continue;
  const item=bed==='starter'?null:s.furnishing.placed.find(i=>i.id===bed)!;
  const info=item?FURNITURE_BY_ID.get(item.sku)!:null;
  const day=info?.shape==='daybed';
  const center=item??HOME_PLACEMENTS.bed;
  const width=day?info!.depth:info?.width??2.68,length=day?info!.width:info?.depth??2.70;
  const local=delta(top.x-center.x,top.z-center.z,-pose.yaw);
  const f=delta(forward.x,forward.z,-pose.yaw);
  // Top must face an actual mattress edge, not the headboard or a wall.
  const foot=local.z>=length/2-.015&&local.z<=length/2+.24&&Math.abs(local.x)<width/2-.18&&f.z<-.99;
  const side=Math.abs(local.x)>=width/2-.015&&Math.abs(local.x)<=width/2+.24&&local.z>=length*.15&&local.z<=length/2-.12&&f.x*Math.sign(local.x)<-.99;
  if(!foot&&!side)continue;
  const height=bed==='starter'?.91:pose.y-.11;
  const restLocal={x:0,z:length*.27};
  const r=delta(restLocal.x,restLocal.z,pose.yaw);
  const rest={x:center.x+r.x,z:center.z+r.z,y:height};
  const steps=Array.from({length:4},(_,i)=>{
    const p=delta(0,.3825-i*.255,yaw);
    return {x:stair.x+p.x,z:stair.z+p.z,y:height*(i+1)/4};
  });
  const entry=foot?{x:local.x,z:length*.37}:{x:Math.sign(local.x)*(width/2-.19),z:local.z};
  const e=delta(entry.x,entry.z,pose.yaw);
  steps.push({x:center.x+e.x,z:center.z+e.z,y:height},rest);
  sites.push({bed,stairs:stair.id,approach,steps,rest,yaw:pose.yaw+Math.PI,climbYaw:yaw+Math.PI,height});
 }
 return sites;
}
export type ManualDogBedPlacement={bed:SleepBedId;approach:FloorPoint;owner:FloorPoint};
/** At the foot of a double bed the dog has a ground approach and the owner
 * a separate standing lane. The lift is not an autonomous staircase. */
function assistedSites(s:GameState,bed:SleepBedId){
 const pose=bedPose(s,'alina',bed),item=bed==='starter'?undefined:s.furnishing.placed.find(i=>i.id===bed);
 if(!pose||item&&bedCapacity(item)!==2)return [];
 const info=item?FURNITURE_BY_ID.get(item.sku):undefined;
 const center=item??HOME_PLACEMENTS.bed,length=info?.depth??2.70,width=info?.width??2.68;
 const height=bed==='starter'?.91:pose.y-.11;
 const world=(x:number,z:number)=>{const p=delta(x,z,pose.yaw);return {x:center.x+p.x,z:center.z+p.z};};
 const rest={...world(0,length*.27),y:height};
 const obstacles=placeObstacles('home',s.furnishing),geometry=petNavigationGeometry(obstacles,HOME_FLOOR);
 const out:{site:DogBedSite;placement:ManualDogBedPlacement}[]=[];
 if(s.pets.simba.routine?.perch?.key===(bed==='starter'?'starter:bed':'placed:'+bed))return out;
 for(const side of [1,-1])for(const extra of [.45,.58,.70]){
  const approach=world(side*Math.min(.44,width*.20),length/2+extra);
  const owner=world(side*Math.min(1.19,width*.44),length/2+.31);
  if(!pointIsClear(approach,geometry.obstacles,geometry.floor)||!pointIsClear(owner,obstacles,HOME_FLOOR))continue;
  const gap=Math.hypot(owner.x-approach.x,owner.z-approach.z);
  if(gap<.68||gap>1.05)continue;
  const entry=world(side*Math.min(.78,width*.34),length*.44);
  const steps=[{...approach,y:height+.17},{...entry,y:height+.17},{...rest,y:height},rest];
  out.push({site:{bed,stairs:0,assisted:true,approach,steps,rest,yaw:pose.yaw+Math.PI,climbYaw:pose.yaw+Math.PI,height},placement:{bed,approach,owner}});
 }
 return out;
}
const matches=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z)<.025;
export function currentAssistedDogBed(s:GameState,bed:SleepBedId,approach:FloorPoint){
 return assistedSites(s,bed).find(x=>matches(x.site.approach,approach))?.site;
}
export function manualDogBedPlan(s:GameState,role:CharacterId,requested?:ManualDogBedPlacement){
 if(role!=='alina'||s.world.places[role]!=='home')return null;
 const beds:SleepBedId[]=requested?[requested.bed]:[...(s.furnishing.soldFixtures?.includes('bed')?[]:['starter' as const]),...s.furnishing.placed.filter(i=>isSleepBed(i)&&bedCapacity(i)===2).map(i=>i.id)];
 const obstacles=placeObstacles('home',s.furnishing),geometry=petNavigationGeometry(obstacles,HOME_FLOOR),actor=s.characters.alina;
 const sites=beds.flatMap(b=>assistedSites(s,b)).filter(x=>!requested||matches(x.placement.approach,requested.approach)&&matches(x.placement.owner,requested.owner));
 sites.sort((a,b)=>Number(dogBedSleeping(s,b.site.bed))-Number(dogBedSleeping(s,a.site.bed))||Math.hypot(actor.x-a.placement.owner.x,actor.z-a.placement.owner.z)-Math.hypot(actor.x-b.placement.owner.x,actor.z-b.placement.owner.z));
 for(const {site,placement} of sites){
  const route=planPetRoute(s.pets.verdell.position,site.approach,geometry),ownerRoute=planWalk(actor,placement.owner,obstacles,HOME_FLOOR);
  if(route&&ownerRoute&&route.path.length<=60&&matches(route.path.at(-1)??route.from,site.approach)&&matches(ownerRoute.path.at(-1)??ownerRoute.from,placement.owner))return {site,placement,route,ownerRoute};
 }
 return null;
}
export function currentDogBed(s:GameState,stairs:number,bed:SleepBedId){
 const item=s.furnishing.placed.find(i=>i.id===stairs);
 return item?dogBedSites(s,item).find(site=>site.bed===bed):undefined;
}
export function dogBedSleeping(s:GameState,bed:SleepBedId){
 return (['vlad','alina'] as const).some(r=>s.world.places[r]==='home'&&s.characters[r].pose==='sleep'&&(s.characters[r].sleepingOn??'starter')===bed);
}
export function chooseDogBed(s:GameState,role:CharacterId){
 const p=s.pets.verdell,actor=s.characters[role],geometry=petNavigationGeometry(placeObstacles('home',s.furnishing),HOME_FLOOR);
 const cat=s.pets.simba.routine?.perch?.key;
 const sites=s.furnishing.placed.flatMap(i=>dogBedSites(s,i)).filter(site=>cat!==(site.bed==='starter'?'starter:bed':'placed:'+site.bed));
 sites.sort((a,b)=>Number(dogBedSleeping(s,b.bed))-Number(dogBedSleeping(s,a.bed))||Math.hypot(a.rest.x-actor.x,a.rest.z-actor.z)-Math.hypot(b.rest.x-actor.x,b.rest.z-actor.z));
 for(const site of sites){
  const route=planPetRoute(p.position,site.approach,geometry),end=route?.path.at(-1)??route?.from;
  if(route&&end&&route.path.length<=60&&Math.hypot(end.x-site.approach.x,end.z-site.approach.z)<.03)return {site,route};
 }
 return null;
}