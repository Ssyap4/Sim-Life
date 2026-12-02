import { LEISURE, isLeisureAction } from './leisure';
import {floatX,FLOAT_Z,FLOAT_TOP,poolSwimFrame} from './oasisPool';
import { FURNITURE_BY_ID, workstationLayout,isNotebookDesk,diningSeatTop, type FurnitureShape, type PlacedFurniture } from './furniture';
import { HOME_WORLD_FLOOR } from './district';
import { HOME_FLOOR, HOME_PLACEMENTS, HOUSE, WEST_WALL, EAST_WALL, HOME_STRUCTURE_OBSTACLES } from './home';
import { placeObstacles,stationById,HOME_LAPTOP } from './locations';
import type { CharacterId, GameState } from './protocol';
import { planWalk, pointIsClear, segmentIsClear, type WalkRoute } from '../game/navigation';

/** Only meaningful activities for the purchased item's actual 3D shape. */
export const FURNITURE_ACTIONS = {
  buildCottage:LEISURE.buildCottage.label,buildCar:LEISURE.buildCar.label,
  boardGame:LEISURE.boardGame.label,chessGame:LEISURE.chessGame.label,dartsGame:LEISURE.dartsGame.label,
  pingPong:LEISURE.pingPong.label,billiards:LEISURE.billiards.label,hammockRest:LEISURE.hammockRest.label,swingRest:LEISURE.swingRest.label,terraceRest:LEISURE.terraceRest.label,poolFloat:LEISURE.poolFloat.label,poolSwim:LEISURE.poolSwim.label,
  sofaRest:'Отдохнуть',
  sofaMusic:'Послушать музыку',
  sofaCall:'Позвонить с дивана',
  sofaScroll:'Полистать ленту',
  officeChairSit:'Посидеть',
  tableRest:'Посидеть за столом',
  tableTalk:'Пообщаться в переписке',
  tablePlan:'Спланировать день',
  deskJournal:'Записать мысли',
  deskGames:'Поиграть за компьютером',
  vladOrder:'Практика программирования',
  vladStudy:'Изучать разработку',
  alinaStudy:'Изучать реконструкцию волос',
  alinaConsult:'Практика общения с клиентами',
  free_tv:'Посмотреть телепередачу',
  youtube:'Смотреть YouTube',
  movie:'Посмотреть фильм',
  read_book:'Прочитать книгу',
  tidy:'Навести порядок',
} as const;
export type FurnitureUseAction=keyof typeof FURNITURE_ACTIONS;
export type FurnitureUseCommand={
  type:'furniture_use';furnitureId:number;action:FurnitureUseAction;
  book?:import('./homeLife').BookId;
  genre?:import('./homeLife').Genre;
};
export type FurnitureUseLocation={
  item:PlacedFurniture;action:FurnitureUseAction;route:WalkRoute;
  pose:{x:number;y:number;z:number;yaw:number};
};
const softSeats=new Set<FurnitureShape>(['sofa','corner','armchair','ottoman','bench','chair','stool']);
const seats=new Set<FurnitureShape>(['armchair','ottoman','bench','chair','stool']);
const storage=new Set<FurnitureShape>(['wardrobe','dresser','nightstand','sideboard','shelves']);

export function canFurniturePerform(item:PlacedFurniture,action:FurnitureUseAction):boolean{
  const info=FURNITURE_BY_ID.get(item.sku);
  if(!info)return false;
  const shape=info.shape;
  if(shape==='leisure')return isLeisureAction(action)&&LEISURE[action].sku===item.sku;
  if(isLeisureAction(action))return false;
  if(action==='officeChairSit')return seats.has(shape);
  if(['sofaRest','sofaMusic','sofaCall','sofaScroll','free_tv','youtube','movie'].includes(action))
    return shape==='sofa'||shape==='corner';
  if(['tableRest','tableTalk','tablePlan'].includes(action))
    return shape==='table'&&info.height>=.63;
  if(['deskJournal','deskGames','vladOrder','vladStudy','alinaStudy','alinaConsult'].includes(action))
    return shape==='desk';
  if(action==='read_book')return shape==='shelves'||softSeats.has(shape);
  if(action==='tidy')return storage.has(shape);
  return false;
}
export function furnitureActionList(item:PlacedFurniture):FurnitureUseAction[]{
  const all=Object.keys(FURNITURE_ACTIONS) as FurnitureUseAction[];
  return all.filter(action=>canFurniturePerform(item,action));
}

/** The one home television is fixed in the central room, facing +Z.
 * A catalog sofa opens toward its rotated local +Z, not toward the TV by default. */
export const isTvFurnitureAction=(action:FurnitureUseAction)=>action==='free_tv'||action==='youtube'||action==='movie';
export function sofaFacesTv(item:PlacedFurniture):boolean{
  const spec=FURNITURE_BY_ID.get(item.sku);
  if(!spec||!['sofa','corner'].includes(spec.shape))return false;
  const tv=HOME_PLACEMENTS.tv,dx=tv.x-item.x,dz=tv.z-item.z;
  const distance=Math.hypot(dx,dz),yaw=item.rotation*Math.PI/2;
  return item.x>WEST_WALL&&item.x<EAST_WALL&&item.z<HOUSE.maxZ&&
    item.z>tv.z+.8&&distance<=6&&
    -dz/distance>=.65&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/distance>=.75;
}
export function hasHomeTvSeat(state:GameState,paired=false):boolean{
  return !state.furnishing.soldFixtures?.includes('sofa')||
    state.furnishing.placed.some(item=>sofaFacesTv(item)&&(!paired||FURNITURE_BY_ID.get(item.sku)!.width>=1.8));
}
export function installedTvSeat(state:GameState,role:CharacterId){
  for(const item of state.furnishing.placed){
    if(!sofaFacesTv(item))continue;
    const loc=furnitureUseLocation(state,role,item.id,'free_tv');
    if(loc)return loc;
  }
  return null;
}
const computerActions=new Set<FurnitureUseAction>(['deskJournal','deskGames','vladOrder','vladStudy','alinaStudy','alinaConsult']);
export const isComputerFurnitureAction=(action:FurnitureUseAction)=>computerActions.has(action);
export function isDesktopHost(state:GameState,item:PlacedFurniture):boolean{
  return !!state.furnishing.soldFixtures?.includes('desk')&&
    state.furnishing.placed.find(p=>FURNITURE_BY_ID.get(p.sku)?.shape==='desk'&&!isNotebookDesk(p.sku))?.id===item.id;
}

/** The menu must not advertise commands the server would reject for this
 * resident or when the only bookcase has already been sold. The server remains
 * authoritative if a client sends an old/stale command. */
export function availableFurnitureActions(state:GameState,role:CharacterId,
  item:PlacedFurniture):FurnitureUseAction[]{
  const hasBookshelf=!state.furnishing.soldFixtures?.includes('bookcase')||
    state.furnishing.placed.some(placed=>FURNITURE_BY_ID.get(placed.sku)?.shape==='shelves');
  return furnitureActionList(item).filter(action=>
    !(role==='vlad'&&['alinaStudy','alinaConsult'].includes(action))&&
    !(role==='alina'&&['vladOrder','vladStudy'].includes(action))&&
    (action!=='read_book'||hasBookshelf)&&
    (!isTvFurnitureAction(action)||sofaFacesTv(item))&&
    (!computerActions.has(action)||isDesktopHost(state,item)));
}
export function furnitureSource(state:GameState,id:unknown,action:FurnitureUseAction,geometryOnly=false):
  {ok:true;item:PlacedFurniture}|{ok:false;reason:string}{
  if(typeof id!=='number'||!Number.isSafeInteger(id)||id<1)
    return {ok:false,reason:'Неверный предмет мебели'};
  const item=state.furnishing.placed.find(row=>row.id===id);
  if(!item)return {ok:false,reason:'Мебель не установлена в доме'};
  if(!canFurniturePerform(item,action))
    return {ok:false,reason:'Этот предмет не поддерживает такое действие'};
  if(isTvFurnitureAction(action)&&!sofaFacesTv(item))
    return {ok:false,reason:'Поставь диван перед телевизором лицом к экрану'};
  if(!geometryOnly&&computerActions.has(action)&&!isDesktopHost(state,item))
    return {ok:false,reason:'Стационарный компьютер установлен на другом столе'};
  return {ok:true,item};
}
function rotate(item:PlacedFurniture,x:number,z:number){
  const a=item.rotation*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  return {x:item.x+x*c+z*s,z:item.z-x*s+z*c};
}
export function furnitureUseLocation(state:GameState,role:CharacterId,
  id:number,action:FurnitureUseAction):FurnitureUseLocation|null {
  // deskJournal is also the internal geometric pose for laptop/workstation routes.
  const check=furnitureSource(state,id,action,action==='deskJournal');
  if(!check.ok)return null;
  const item=check.item,info=FURNITURE_BY_ID.get(item.sku)!;
  const shape=info.shape,from=state.characters[role];
  const side=role==='vlad'?-1:1;
  if(isLeisureAction(action)){
    const spec=LEISURE[action];
    if(item.sku==='hobby-workbench'){
      const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
      // Work only from the actual front, never snap inside the object.
      const p=rotate(item,0,info.depth/2+.34);
      const route=planWalk(from,p,obstacles,HOME_WORLD_FLOOR);
      return route?{item,action,route,pose:{...p,y:0,yaw:item.rotation*Math.PI/2+Math.PI}}:null;
    }
    if(action==='poolFloat'||action==='poolSwim'){
      const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
      const approaches=[[1.75+side*.35,info.depth/2+.38],[1.75+side*.35,info.depth/2+.65]];
      for(const [x,z] of approaches){const p=rotate(item,x,z);if(!pointIsClear(p,obstacles,HOME_FLOOR))continue;const route=planWalk(from,p,obstacles,HOME_FLOOR);if(!route)continue;
        const swim=poolSwimFrame(0,role);const center=action==='poolFloat'?rotate(item,floatX(role),FLOAT_Z+.88):rotate(item,swim.x,swim.z);
        return {item,action,route,pose:{...center,y:action==='poolFloat'?FLOAT_TOP+.12:swim.y,yaw:item.rotation*Math.PI/2+(action==='poolFloat'?0:swim.yaw)}};
      }return null;
    }
    const board=action==='boardGame'||action==='chessGame';
    const terrace=action==='terraceRest';const swing=action==='swingRest'||terrace;const hammock=action==='hammockRest';
    const target=board||action==='pingPong'?[0,side*(info.depth/2+.64)]:
      action==='billiards'?[side*(info.width/2+.65),0]:action==='dartsGame'?[side*.42,info.depth/2+1.35]:
      [swing?side*.47:0,info.depth/2+.58];
    const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
    const alternatives=board?[target,[-info.width/2-.49,side*.64],[info.width/2+.49,side*.64]]:
      hammock?[target,[0,-info.depth/2-.47],[-info.width/2-.48,0],[info.width/2+.48,0]]:
      swing?[target,[side*.47,info.depth/2+.37]]:
      action==='dartsGame'?[target,[side*.42,info.depth/2+1.0],[side*.30,info.depth/2+.78]]:
      action==='pingPong'?[target,[0,side*(info.depth/2+.38)],[side*.30,side*(info.depth/2+.40)]]:
      [target,[side*(info.width/2+.38),-.35],[side*(info.width/2+.38),.35]];
    let route:WalkRoute|null=null;
    for(const [x,z] of alternatives){
      const approach=rotate(item,x,z);
      if(!pointIsClear(approach,obstacles,HOME_WORLD_FLOOR))continue;
      route=planWalk(from,approach,obstacles,HOME_WORLD_FLOOR);
      if(route)break;
    }
    if(!route)return null;
    const center=rotate(item,board?0:swing?side*.47:0,board?side*.65:terrace?-.27:0);
    const yaw=item.rotation*Math.PI/2+(board&&side>0?Math.PI:0);
    const pose={...center,y:spec.seated?(role==='vlad'?-.26:-.21)+(hammock?.015:0)+(terrace?.005:0):0,yaw};
    return {item,action,route,pose};
  }
  const actorSeats=softSeats.has(shape);
  // Match the upholstered surfaces authored in FurnitureDesigns, not the
  // overall backrest height. Catalog couches open toward local +Z.
  const upholstery=shape==='sofa'||shape==='corner'||shape==='armchair';
  const cushionRatio=item.sku==='sofa-futon'?.485:item.sku==='sofa-micro'?.68:
    item.sku==='chair-wicker'?.625:item.sku==='chair-wing'?.67:
    item.sku==='chair-nest'?.80:item.sku==='chair-cloud'?.74:.59;
  const seatTop=diningSeatTop(item.sku)??(upholstery?info.height*cushionRatio:
    shape==='chair'?info.height*.48:shape==='stool'?info.height*.88:
    shape==='bench'?info.height*.885:shape==='ottoman'?info.height*.94:info.height*.50);
  const isTable=['tableRest','tableTalk','tablePlan'].includes(action);
  const isSofa=['sofaRest','sofaMusic','sofaCall','sofaScroll','free_tv','youtube','movie'].includes(action)||
    (action==='read_book'&&(shape==='sofa'||shape==='corner'));
  const isDesk=shape==='desk';
  const isShelf=shape==='shelves';
  const localX=isTable?-side*(info.width/2+.36):isSofa?
    (item.sku==='sofa-micro'?0:shape==='corner'?(side<0?-info.width*.25:0):side*info.width*.20):0;
  const localZ=isTable?0:upholstery?(shape==='corner'?-.045:info.depth*.065):
    isDesk?(workstationLayout(item.sku)?.seat??info.depth/2+.28):isShelf?info.depth/2+.56:0;
  const posePoint=rotate(item,localX,localZ);
  const pose={
    ...posePoint,
    y:isTable?(role==='vlad'?-.26:-.21):isDesk?(role==='vlad'?-.24:-.19):
      actorSeats?seatTop-(role==='vlad'?.905:.852)+(upholstery?.055:0):0,
    // Every catalog seat opens toward +Z; desks face their monitor (-Z).
    yaw:item.rotation*Math.PI/2+(isTable?(role==='vlad'?-Math.PI/2:Math.PI/2):actorSeats?0:Math.PI),
  };
  const distance=isTable?info.width/2+.68:isSofa?info.depth/2+.63:
    isDesk?info.depth/2+.92:isShelf?info.depth/2+.62:info.depth/2+.55;
  const approaches=isTable?[
    [localX+(-side)*.32,0],[-localX-side*.32,0],
    [0,info.depth/2+.68],[0,-info.depth/2-.68],
  ]: [
    [isSofa?localX:0,distance],
    [0,distance],
    [info.width/2+.68,0],[-info.width/2-.68,0],
    [0,-distance],
  ];
  const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
  let selected:WalkRoute|null=null,shortest=Infinity;
  for(const [x,z] of approaches){
    const target=rotate(item,x,z);
    if(!pointIsClear(target,obstacles,HOME_WORLD_FLOOR))continue;
    const route=planWalk(from,target,obstacles,HOME_WORLD_FLOOR);
    if(!route)continue;
    let len=0,prev=route.from;
    for(const point of route.path){len+=Math.hypot(point.x-prev.x,point.z-prev.z);prev=point;}
    if(len<shortest){shortest=len;selected=route;}
  }
  return selected?{item,action,route:selected,pose}:null;
}

/** A purchased notebook desk hosts the one shared laptop; legacy homes keep the starter station. */
export const laptopDesk=(state:GameState)=>state.furnishing.placed.find(item=>isNotebookDesk(item.sku));
export const laptopWorkplace=(state:GameState,role:CharacterId)=>{const desk=laptopDesk(state);return desk?furnitureUseLocation(state,role,desk.id,'deskJournal'):null;};
export function laptopApproach(state:GameState,role:CharacterId){const loc=laptopWorkplace(state,role);return loc?(loc.route.path.at(-1)??loc.route.from):stationById('home',HOME_LAPTOP)!.approach;}
/** Eating always uses a real current table, never the sold starter's coordinates. */
export type DiningLocation=FurnitureUseLocation&{seated:boolean;chairId?:number};
export function diningLocation(state:GameState,role:CharacterId,requestedId?:number):DiningLocation|null{
  const requested=requestedId!==undefined?
    state.furnishing.placed.filter(item=>item.id===requestedId):
    state.furnishing.soldFixtures?.includes('table')?
      [...state.furnishing.placed].sort((a,b)=>a.id-b.id):[] ;
  for(const table of requested){
    if(!canFurniturePerform(table,'tableRest'))continue;
    const use=furnitureUseLocation(state,role,table.id,'tableRest');
    if(!use)continue;
    const info=FURNITURE_BY_ID.get(table.sku)!;
    const available=state.furnishing.placed.filter(item=>
      item.id!==table.id&&seats.has(FURNITURE_BY_ID.get(item.sku)!.shape)&&
      Math.hypot(table.x-item.x,table.z-item.z)<=Math.max(1.35,info.width/2+1.1)&&
      segmentIsClear(table,item,HOME_STRUCTURE_OBSTACLES,HOME_FLOOR)&&
      (['stool','ottoman'].includes(FURNITURE_BY_ID.get(item.sku)!.shape)||
        ((table.x-item.x)*Math.sin(item.rotation*Math.PI/2)+(table.z-item.z)*Math.cos(item.rotation*Math.PI/2))>Math.hypot(table.x-item.x,table.z-item.z)*.5));
    // Two characters must not independently pick the first chair and sit
    // inside each other. Reserve opposite sides deterministically by role.
    // With only one chair keep it usable by either player when dining alone.
    const yaw=table.rotation*Math.PI/2;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    available.sort((a,b)=>{
      const ax=(a.x-table.x)*c-(a.z-table.z)*s;
      const bx=(b.x-table.x)*c-(b.z-table.z)*s;
      return ax-bx||a.id-b.id;
    });
    const preferred=available.length>1&&role==='alina'?[...available].reverse():available;
    for(const chair of preferred){
      const seat=furnitureUseLocation(state,role,chair.id,'officeChairSit');
      if(seat){
        const backless=['stool','ottoman'].includes(FURNITURE_BY_ID.get(chair.sku)!.shape);
        const pose=backless?{...seat.pose,yaw:Math.atan2(table.x-seat.pose.x,table.z-seat.pose.z)}:seat.pose;
        return {...use,route:seat.route,pose,seated:true,chairId:chair.id};
      }
    }
    // No matching chair is physically installed, so the resident must
    // stand beside the table instead of sitting on an invisible chair.
    const end=use.route.path.at(-1)??use.route.from;
    return {...use,pose:{...end,y:0,yaw:Math.atan2(table.x-end.x,table.z-end.z)},seated:false};
  }
  return null;
}

/** The drink action requires an actual reachable seat, not just an installed table. */
export function readyDrinkSeatDenial(state:GameState,role:CharacterId,seat:import('./food').DrinkSeat,id?:number):string|undefined{
 if(state.world.places[role]!=='home')return 'Напитки и мебель находятся дома';
 if(id===undefined)return state.furnishing.soldFixtures?.includes(seat as 'sofa'|'officeChair'|'table')?'Предмет продан — выбери установленную мебель':undefined;
 if(seat==='table'){const target=diningLocation(state,role,id);return !target?'Освободи подход к столу':!target.seated?'Поставь рядом стул лицом к столу':undefined;}
 if(seat==='yardTable')return 'Выбери место во дворе';
 return furnitureUseLocation(state,role,id,seat==='sofa'?'sofaRest':'officeChairSit')?undefined:'Освободи подход к месту для сидения';
}
