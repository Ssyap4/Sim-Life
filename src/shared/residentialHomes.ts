import { CLOSE_CONTACT_IDS, type CloseContactId } from './closeContacts125';
import { NEIGHBOR_HOMES } from './neighborHomes';
import {findRoute,type FloorRect} from '../game/navigation';

export type ResidentialPlace = `residence-${CloseContactId}`;
type Roof = 'gable'|'hip'|'shed'|'flat'|'cross'|'dutch'|'butterfly'|'saltbox';
type Decor = 'electronics'|'nursery'|'sportFishing'|'office'|'coffeeVanity'|'teaDog'|'dressing'|'library';
type RoomId = 'hall'|'living'|'kitchen'|'bedroom'|'bath'|'studio'|'yard';
type ItemKind = 'sofa'|'tv'|'coffeeTable'|'kitchen'|'fridge'|'dining'|'chair'|'bed'|'sideTable'|'wardrobe'|'shower'|'toilet'|'basin'|'desk'|'shelf'|'bench'|'grill'|'hookah'|'dogBed'|'planter'|'sideboard'|'hobby'|'yardFeature'|'armchair';
type Point = {x:number;z:number};
export const RESIDENTIAL_FURNITURE:Record<CloseContactId,{dining:'industrial'|'farmhouse'|'simple'|'slab'|'oval'|'trestle'|'round'|'capsule';table:readonly [number,number];sofa:'loft'|'family'|'plain'|'modular'|'curved'|'classic'|'velvet'|'cottage';sofaWidth:number;coffee:readonly [number,number];mediaWidth:number}>={
 kuzya:{dining:'industrial',table:[1.42,.72],sofa:'loft',sofaWidth:2.44,coffee:[.70,.45],mediaWidth:1.55},
 yura:{dining:'farmhouse',table:[1.56,.74],sofa:'family',sofaWidth:2.58,coffee:[.80,.46],mediaWidth:1.62},
 vityok:{dining:'simple',table:[1.28,.68],sofa:'plain',sofaWidth:2.08,coffee:[.56,.42],mediaWidth:1.40},
 vanya:{dining:'slab',table:[1.62,.76],sofa:'modular',sofaWidth:2.80,coffee:[.84,.46],mediaWidth:1.84},
 alisa:{dining:'oval',table:[1.42,.74],sofa:'curved',sofaWidth:2.68,coffee:[.68,.46],mediaWidth:1.55},
 alinaMom:{dining:'trestle',table:[1.56,.76],sofa:'classic',sofaWidth:2.50,coffee:[.72,.45],mediaWidth:1.52},
 ksyusha:{dining:'round',table:[1.16,.94],sofa:'velvet',sofaWidth:2.46,coffee:[.62,.50],mediaWidth:1.58},
 sonya:{dining:'capsule',table:[1.38,.72],sofa:'cottage',sofaWidth:2.44,coffee:[.65,.45],mediaWidth:1.48},
};
type Color = number;

type Style = {
  title:string; feature:string; size:readonly [number,number]; roof:Roof;
  colors:readonly [facade:Color,roof:Color,trim:Color,accent:Color];
  inside:readonly [wall:Color,wood:Color,upholstery:Color,accent:Color];
  yard:'pergola'|'family'|'utility'|'deck'|'flowers'|'herbs'|'lounge'|'reading';
  decor:Decor; mirror?:boolean; open?:boolean; offset:number; split:number;
};

export const RESIDENTIAL_STYLES:Record<CloseContactId,Style> = {
  kuzya:{title:'Дом Кузи',feature:'Мастерская дронов',size:[9.6,9.3],roof:'shed',colors:[0x565853,0x353d40,0xc49562,0x448681],inside:[0xd6ccc1,0x856045,0x49595b,0x407972],yard:'pergola',decor:'electronics',offset:.2,split:.55},
  yura:{title:'Дом Юры',feature:'Детская',size:[10.4,9.8],roof:'cross',colors:[0xe8dfce,0x6a685d,0xf6ebd7,0x637b8a],inside:[0xf3e7d4,0xcaa174,0x608498,0x849f95],yard:'family',decor:'nursery',mirror:true,offset:.10,split:.14},
  vityok:{title:'Дом Витька',feature:'Спорт и рыбалка',size:[9.1,8.9],roof:'saltbox',colors:[0xc3b899,0x885749,0xf1dfbc,0x73775c],inside:[0xe5d5ba,0xb18a5c,0x687457,0xa37254],yard:'utility',decor:'sportFishing',offset:-.12,split:.38},
  vanya:{title:'Дом Вани',feature:'Кабинет и спорт',size:[10.9,9.4],roof:'flat',colors:[0xadb5b1,0x464e53,0xe5e6db,0xa37853],inside:[0xe5e3db,0xa27b58,0x53646d,0xb18252],yard:'deck',decor:'office',mirror:true,open:true,offset:-.13,split:-.32},
  alisa:{title:'Дом Алисы',feature:'Кофейный уголок и туалетный столик',size:[9.8,9.4],roof:'dutch',colors:[0xe4c6bf,0x736671,0xffe6d9,0xa76d71],inside:[0xf4ded4,0xc09673,0xdeabac,0x9a6b75],yard:'flowers',decor:'coffeeVanity',open:true,offset:.23,split:.24},
  alinaMom:{title:'Дом мамы Алины',feature:'Чайная и уголок Верделла',size:[10.6,9.8],roof:'hip',colors:[0xd9d3ae,0x6e765a,0xffeed3,0x89724c],inside:[0xf1e4ca,0xbc956d,0xa57859,0x75875b],yard:'herbs',decor:'teaDog',mirror:true,open:true,offset:.25,split:.62},
  ksyusha:{title:'Дом Ксюши',feature:'Гардеробная и визажный столик',size:[10.3,9.5],roof:'butterfly',colors:[0xc5c0ca,0x5c4c67,0xf3ece0,0x594e73],inside:[0xe6dce9,0xa98b76,0x60557e,0xb07789],yard:'lounge',decor:'dressing',mirror:true,offset:-.15,split:.25},
  sonya:{title:'Дом Сони',feature:'Библиотека и кофе',size:[9.7,9.25],roof:'gable',colors:[0xd0bea0,0x986952,0xf7e4c4,0x587a6f],inside:[0xf2e5ce,0xb28d65,0xac775e,0x6c8571],yard:'reading',decor:'library',open:true,offset:.14,split:-.15},
};

const lots:Record<CloseContactId,{x:number;front:number;old?:number;number:number}> = {
  vityok:{x:-43.6,front:-22.7,number:2}, ksyusha:{x:-32.75,front:-22.25,number:4},
  kuzya:{x:NEIGHBOR_HOMES[0].x,front:NEIGHBOR_HOMES[0].z+NEIGHBOR_HOMES[0].depth/2,old:0,number:6},
  yura:{x:NEIGHBOR_HOMES[1].x,front:NEIGHBOR_HOMES[1].z+NEIGHBOR_HOMES[1].depth/2,old:1,number:8},
  alinaMom:{x:NEIGHBOR_HOMES[2].x,front:NEIGHBOR_HOMES[2].z+NEIGHBOR_HOMES[2].depth/2,old:2,number:10},
  sonya:{x:NEIGHBOR_HOMES[3].x,front:NEIGHBOR_HOMES[3].z+NEIGHBOR_HOMES[3].depth/2,old:3,number:12},
  alisa:{x:32.7,front:-22.45,number:14}, vanya:{x:43.9,front:-22.3,number:16},
};

export const RESIDENTIAL_WING = { edge:28.4, limit:50.1, north:-33.25, south:-13.65, walkZ:-15.35, roadZ:-12.25 };
export const residentialPlace = (contact:CloseContactId):ResidentialPlace => `residence-${contact}`;
export const RESIDENTIAL_PLACES = CLOSE_CONTACT_IDS.map(residentialPlace);
export function residentialRecord<T>(make:(place:ResidentialPlace,contact:CloseContactId)=>T):Record<ResidentialPlace,T>{
  const record={} as Record<ResidentialPlace,T>;
  for(const contact of CLOSE_CONTACT_IDS){
    const place=residentialPlace(contact);
    record[place]=make(place,contact);
  }
  return record;
}
export function residentialContact(place:unknown):CloseContactId|undefined {
  return typeof place==='string' ? CLOSE_CONTACT_IDS.find(contact => residentialPlace(contact)===place) : undefined;
}
export function isResidentialPlace(value:unknown):value is ResidentialPlace { return residentialContact(value)!==undefined; }
export const residentialGate = (contact:CloseContactId) => 'residential-gate-'+contact;
export const RESIDENTIAL_EXIT = 'residential-exit';
export function residentialLot(contact:CloseContactId) {
  const lot=lots[contact];
  const [width,depth]=RESIDENTIAL_STYLES[contact].size;
  return {...lot,contact,width,depth,z:lot.front-depth/2,gateZ:lot.front+4.35,bayX:lot.x+(lot.old===undefined?3.43:Math.sign(lot.x)*4.42)};
}
export const RESIDENTIAL_LOTS = CLOSE_CONTACT_IDS.map(residentialLot);

export type ResidentialWall = {axis:'x'|'z'; fixed:number; from:number; to:number; opening?:number; gap?:number; exterior?:boolean};
export type ResidentialItem = {id:string; kind:ItemKind; room:RoomId; x:number; z:number; w:number; d:number; yaw:number; y:number; fixed?:false};
type Activity = 'door'|'greet'|'wait'|'sit'|'television'|'console'|'computer'|'talk'|'coffee'|'tea'|'cook'|'eat'|'terrace'|'hookah'|'grill'|'bathroom'|'sleep'|'petCare'|'exit';
export type ResidentialSocket = {
  id:string; item?:string; furniture:ItemKind|'gate'|'door'; room:RoomId;
  action:readonly Activity[]; position:Point&{y:number}; yaw:number; approach:Point; available:boolean; reservationKey:string;
};
export type ResidentialRoom = FloorRect & {id:RoomId; name:string; point:Point};
export const RESIDENTIAL_SEAT_HEIGHT = .442;
export const RESIDENTIAL_TABLE_HEIGHT = .765;
export const RESIDENTIAL_COUNTER_HEIGHT = .925;
export const RESIDENTIAL_BED_HEIGHT = .515;
const WALL = .14;
const personClearance = .253;
const GATE_WIDTH = 1.53;

export function residentialRect(x:number,z:number,w:number,d:number,margin=personClearance):FloorRect {
  return {minX:x-w/2-margin,maxX:x+w/2+margin,minZ:z-d/2-margin,maxZ:z+d/2+margin};
}
export function residentialWalls(wall:ResidentialWall) {
  const {from,to,opening,gap=1.38}=wall;
  return opening===undefined?[[from,to]] as const:[[from,opening-gap/2],[opening+gap/2,to]] as const;
}
export function itemPoint(item:ResidentialItem,x:number,z:number):Point {
  const s=Math.sin(item.yaw),c=Math.cos(item.yaw);
  return {x:item.x+x*c+z*s,z:item.z+z*c-x*s};
}
export function itemBounds(item:ResidentialItem,margin=personClearance) {
  const turned=Math.abs(Math.sin(item.yaw))>.5;
  return residentialRect(item.x,item.z,turned?item.d:item.w,turned?item.w:item.d,margin);
}

function buildPlan(contact:CloseContactId) {
  const style=RESIDENTIAL_STYLES[contact], [width,depth]=style.size;
  const left=-width/2,right=width/2,back=-depth/2,front=depth/2;
  const c=style.offset,half=1.04,lc=c-half,rc=c+half,bathEnd=back+2.53;
  const side=style.mirror?1:-1;
  // Independent room depths: a family kitchen, workshop and open living room
  // should not all inherit the same dividing line.
  const layout:Record<CloseContactId,readonly [number,number]>={
    kuzya:[-.05,.55],yura:[.06,-.35],vityok:[.38,.15],vanya:[-.50,-.05],
    alisa:[-.32,.24],alinaMom:[.35,-.28],ksyusha:[-.05,.65],sonya:[.35,-.15],
  };
  const [livingSplit,kitchenSplit]=layout[contact];
  const leftSplit=side<0?livingSplit:kitchenSplit,rightSplit=side<0?kitchenSplit:livingSplit;
  const rearPort=bathEnd+.19;
  const room=(id:RoomId,name:string,minX:number,maxX:number,minZ:number,maxZ:number,point?:Point):ResidentialRoom=>
    ({id,name,minX,maxX,minZ,maxZ,point:point??{x:(minX+maxX)/2,z:(minZ+maxZ)/2}});
  const rooms:Record<RoomId,ResidentialRoom>={
    hall:room('hall','Прихожая',lc,rc,bathEnd,front,{x:c,z:front-1.10}),
    living:room('living','Гостиная',side<0?left:rc,side<0?lc:right,livingSplit,front),
    kitchen:room('kitchen','Кухня и столовая',side<0?rc:left,side<0?right:lc,kitchenSplit,front),
    bedroom:room('bedroom','Спальня',side<0?left:rc,side<0?lc:right,back,livingSplit),
    studio:room('studio',style.feature,side<0?rc:left,side<0?right:lc,back,kitchenSplit),
    bath:room('bath','Санузел',lc,rc,back,bathEnd,{x:c-.15,z:bathEnd-.6}),
    yard:room('yard','Двор',left,right,front,front+4.35,{x:c,z:front+2.65}),
  };
  const walls:ResidentialWall[]=[
    {axis:'x',fixed:back,from:left,to:right,exterior:true},
    {axis:'x',fixed:front,from:left,to:right,opening:c,gap:1.55,exterior:true},
    {axis:'z',fixed:left,from:back,to:front,exterior:true},
    {axis:'z',fixed:right,from:back,to:front,exterior:true},
    {axis:'x',fixed:leftSplit,from:left,to:lc},{axis:'x',fixed:rightSplit,from:rc,to:right},
    {axis:'x',fixed:bathEnd,from:lc,to:rc,opening:c,gap:1.44},
    ...[lc,rc].flatMap((fixed,index)=>{
      const split=index===0?leftSplit:rightSplit;
      return [
        {axis:'z' as const,fixed,from:back,to:split,opening:rearPort,gap:1.42},
        ...(!style.open&&!(contact==='yura'&&fixed===lc)?[{axis:'z' as const,fixed,from:split,to:front,opening:split+.91,gap:1.44}]:[]),
      ];
    }),
  ];
  const items:ResidentialItem[]=[];
  const sockets:ResidentialSocket[]=[];
  const item=(id:string,kind:ItemKind,room:RoomId,x:number,z:number,w:number,d:number,yaw=0,y=0,fixed?:false)=>{
    const value={id,kind,room,x,z,w,d,yaw,y,fixed};items.push(value);return value;
  };
  const socket=(id:string,m:ResidentialItem,x:number,z:number,y:number,action:readonly Activity[],ax=x,az=z+.64,yaw=m.yaw)=>{
    sockets.push({id,item:m.id,furniture:m.kind,room:m.room,action,position:{...itemPoint(m,x,z),y},approach:itemPoint(m,ax,az),yaw,
      available:true,reservationKey:residentialPlace(contact)+'/'+id});
  };
  const marker=(id:string,furniture:'gate'|'door',room:RoomId,x:number,z:number,action:readonly Activity[],yaw:number)=>{
    sockets.push({id,furniture,room,action,position:{x,y:0,z},approach:{x,z},yaw,available:true,
      reservationKey:residentialPlace(contact)+'/'+id});
  };
  const furniture=RESIDENTIAL_FURNITURE[contact],sofaWidth=furniture.sofaWidth;
  const living=rooms.living, outer=side<0?left:right, inner=side<0?lc:rc;
  const ly=side<0?Math.PI/2:-Math.PI/2, lz=front-1.82;
  const sofa=item('living-sofa','sofa','living',outer-side*.61,lz,sofaWidth,.87,ly);
  const numberOfSeats=sofaWidth>=2.4?3:2;
  for(let i=0;i<numberOfSeats;i++){
    const x=(i-(numberOfSeats-1)/2)*(numberOfSeats===3?.62:.72);
    socket('sofa-'+(i+1),sofa,x,.17,RESIDENTIAL_SEAT_HEIGHT,['sit','talk','television','console'],
      contact==='vityok'&&i===0?x-.22:x,.80);
  }
  item('television','tv','living',inner+side*.31,lz+.12,furniture.mediaWidth,.38,-ly);
  item('living-table','coffeeTable','living',outer-side*(contact==='sonya'?2.10:1.94),lz+.095,...furniture.coffee,ly);
  item('living-plant','planter','living',outer-side*.42,livingSplit+.47,.34,.34);
  // Extra seats face the conversation group rather than obstruct the TV.
  // Reserve these independently from sofa seats.
  const armZ=livingSplit+.58;
  const armX=(outer+inner)*.5;
  const arm=item('living-armchair-1','armchair','living',armX,armZ,.64,.65,0);
  socket('armchair-1',arm,0,.03,RESIDENTIAL_SEAT_HEIGHT,['sit','talk'],0,.69);
  if(numberOfSeats===2){
    const second=item('living-armchair-2','armchair','living',inner+side*.52,armZ,.62,.65,0);
    socket('armchair-2',second,0,.03,RESIDENTIAL_SEAT_HEIGHT,['sit','talk'],0,.68);
  }
  living.point={x:outer-side*1.38,z:lz-.79};

  const kitchen=rooms.kitchen,ko=side<0?right:left,ki=side<0?rc:lc,ky=-ly;
  const length=contact==='alinaMom'?2.68:contact==='vityok'?1.84:2.28;
  const cabinet=item('kitchen-counter','kitchen','kitchen',ko+side*.42,front-1.83,length,.67,ky);
  socket('cook-left',cabinet,-length*.24,.19,RESIDENTIAL_COUNTER_HEIGHT,['cook'], -length*.24,.72);
  socket('cook-right',cabinet,length*.24,.34,RESIDENTIAL_COUNTER_HEIGHT,['cook','coffee','tea'],length*.24,.83);
  item('kitchen-fridge','fridge','kitchen',ko+side*.42,kitchenSplit+.53,.60,.66,ky);
  const tableX=ki-side*.94,tableZ=front-1.67;
  const table=item('dining-table','dining','kitchen',tableX,tableZ,...furniture.table,ky);
  function diningChair(index:number,at:Point,toward:Point,approach:'aisle'|'behind'){
    const yaw=Math.atan2(toward.x-at.x,toward.z-at.z);
    const chair=item('dining-chair-'+index,'chair','kitchen',at.x,at.z,.43,.43,yaw);
    const sideOfSeat=approach==='aisle'?Math.cos(yaw)*-side*.65:0;
    socket('dining-'+index,chair,0,0,RESIDENTIAL_SEAT_HEIGHT,['sit','eat','talk','coffee','tea'],
      sideOfSeat,approach==='behind'?-.585:0);
  }
  const familyTable=contact==='yura'||contact==='vanya'||contact==='alinaMom';
  const crossTable=contact==='alisa'||contact==='ksyusha';
  if(contact!=='sonya')for(const [index,end] of [-1,1].entries())
    diningChair(index+1,itemPoint(table,end*(table.w/2+.30),0),table,'aisle');
  if(familyTable||contact==='sonya'){
    for(const [i,dz] of [-.33,.33].entries())for(const [j,end] of [-1,1].entries())
      diningChair((familyTable?3:1)+i*2+j,{x:tableX+end*(table.d/2+.27),z:tableZ+dz},{x:tableX,z:tableZ+dz},'behind');
  }else if(crossTable){
    for(const [i,end] of [-1,1].entries())
      diningChair(i+3,{x:tableX+end*(table.d/2+.27),z:tableZ},table,'behind');
  }else{
    // Compact closed kitchens keep the additional pair on the clear side.
    for(const [i,dz] of [-.29,.29].entries())
      diningChair(i+3,{x:tableX-side*(table.d/2+.27),z:tableZ+dz},{x:tableX,z:tableZ+dz},'behind');
  }
  kitchen.point={x:ko+side*1.27,z:front-2.03};

  const bedroom=rooms.bedroom,bx=(bedroom.minX+bedroom.maxX)*.5;
  const bed=item('bed','bed','bedroom',bx,back+1.25,1.56,2.14);
  for(const end of [-1,1])socket('bed-'+(end<0?1:2),bed,end*.36,.03,RESIDENTIAL_BED_HEIGHT,['sleep'],end*1.16,.41,end*Math.PI/2);
  item('bedside','sideTable','bedroom',outer-side*.48,back+.46,.43,.43);
  item('wardrobe','wardrobe','bedroom',outer-side*.36,livingSplit-.74,.87,.56,ly);
  bedroom.point={x:bx,z:back+3.00};

  const studio=rooms.studio,sx=(studio.minX+studio.maxX)*.5;
  const desk=item('studio-desk',style.decor==='nursery'?'hobby':'desk','studio',sx,back+.53,style.decor==='electronics'?2.66:1.84,.66);
  const nursery=style.decor==='nursery';
  socket('studio-work',desk,0,.32,.76,nursery?['talk']:['computer','talk'],nursery?0:-.65,.85);
  const deskChair=item('studio-chair','chair','studio',sx+(nursery?-.75:0),back+1.56,.46,.48,Math.PI);
  if(!nursery){
    const computer=style.decor==='electronics'||style.decor==='office';
    socket('studio-seat',deskChair,0,0,RESIDENTIAL_SEAT_HEIGHT,computer?['computer','sit','talk']:['sit','talk'],contact==='kuzya'?.60:-.60,-.34);
  }
  item('studio-shelf','shelf','studio',ko+side*.41,kitchenSplit-.80,1.21,.39,ky);
  item('studio-feature','hobby','studio',ko+side*.53,back+2.30,.78,.85,ky);
  studio.point={x:sx,z:back+2.58};

  const shower=item('bath-shower','shower','bath',lc+.47,back+.49,.82,.82);
  socket('shower',shower,0,.36,0,['bathroom'],.10,.77);
  const toilet=item('bath-toilet','toilet','bath',rc-.43,back+.48,.44,.67);
  socket('toilet',toilet,0,.15,.43,['bathroom'],-.1,.71);
  const basin=item('bath-basin','basin','bath',rc-.37,bathEnd-.79,.51,.41,-Math.PI/2);
  socket('basin',basin,0,.20,.84,['bathroom'],0,.52);

  const yardZ=front+2.20;
  const bench=item('terrace-bench','bench','yard',side*(width*.28),yardZ,2.64,.58,Math.PI);
  for(let i=0;i<4;i++){const x=(i-1.5)*.57;socket('terrace-'+(i+1),bench,x,0,RESIDENTIAL_SEAT_HEIGHT,['sit','talk','terrace'],x,.65);}
  if(['family','utility','herbs'].includes(style.yard)){
    const grill=item('yard-grill','grill','yard',-side*width*.31,yardZ,.84,.57,Math.PI);
    socket('grill',grill,0,.13,.895,['grill'],0,.71);
  }
  if(['pergola','deck','flowers','reading'].includes(style.yard)){
    const stand=item('terrace-table','coffeeTable','yard',side*width*.28,yardZ-1.25,.64,.48);
    if(['pergola','deck'].includes(style.yard))socket('terrace-hookah',stand,0,0,.48,['hookah'],stand.w*.5+.40,0);
  }
  // Individual garden feature on the unused side, clear of the shared gate
  // and terrace/grill approaches. It has a real furniture footprint.
  item('yard-feature','yardFeature','yard',-side*width*.34,front+3.53,1.22,.55);
  if(style.decor==='teaDog'){
    const dog=item('verdell-bed','dogBed','studio',ko+side*1.07,kitchenSplit-.62,.67,.67);
    socket('verdell-care',dog,0,0,.12,['petCare'],.05,-.65);
  }
  item('entry-console','sideboard','hall',lc+.14,front-.61,.78,.24,Math.PI/2);
  marker('meet-door','door','hall',c+.34,front-.50,['door','greet'],0);
  marker('exit','gate','yard',c,front+3.52,['exit'],0);
  marker('gate-wait','gate','yard',c-.42,front+3.76,['wait','greet'],Math.PI);

  const floor={minX:left+.31,maxX:right-.31,minZ:back+.31,maxZ:front+4.15};
  const obstacles=walls.flatMap(wall=>residentialWalls(wall).map(([a,b])=>
    wall.axis==='x'?residentialRect((a+b)*.5,wall.fixed,b-a,WALL):
      residentialRect(wall.fixed,(a+b)*.5,WALL,b-a)));
  for(const m of items)if(m.fixed!==false)obstacles.push(itemBounds(m));
  const plan={place:residentialPlace(contact), contact,style,width,depth,front,back,entryX:c,rooms,walls,items,sockets,obstacles,floor};
  for(const post of residentialDeckPosts(plan))obstacles.push(residentialRect(post.x,post.z,.102,.103,.15));
  return plan;
}
export type ResidentialPlan = ReturnType<typeof buildPlan>;
const plans = new Map<ResidentialPlace,ResidentialPlan>();
export function residentialPlan(place:ResidentialPlace):ResidentialPlan {
  let plan=plans.get(place);
  if(!plan){plan=buildPlan(residentialContact(place)!);plans.set(place,plan);}
  return plan;
}
// Hosts always use the first seat in each zone. Reserve those seats even while the host moves.
export function residentialVisitorSeats(place:ResidentialPlace):ResidentialSocket[]{
 return residentialPlan(place).sockets.filter(s=>s.available&&s.action.includes('sit')&&['living','kitchen','yard'].includes(s.room)&&!['sofa-1','dining-1','terrace-1'].includes(s.id));
}
export function residentialVisitorSeat(key:unknown){
 if(typeof key!=='string')return;
 const slash=key.indexOf('/'),place=key.slice(0,slash);
 if(slash<0||!isResidentialPlace(place))return;
 const seat=residentialVisitorSeats(place).find(s=>s.reservationKey===key);
 return seat?{place,seat}:undefined;
}
export function residentialSpawn(place:ResidentialPlace,role:'vlad'|'alina'):Point {
  const plan=residentialPlan(place);
  return {x:plan.entryX+(role==='vlad'?-.43:.43),z:plan.front+2.99};
}
export function residentialRoute(place:ResidentialPlace,from:Point,to:Point):Point[]|null{
 const p=residentialPlan(place);
 const direct=(a:Point,b:Point)=>{const forward=findRoute(a,b,p.obstacles,p.floor);if(forward)return forward;const reverse=findRoute(b,a,p.obstacles,p.floor);return reverse?[b,...reverse.slice(0,-1)].reverse():null;};
 const path=direct(from,to);if(path)return path;
 for(const anchor of [p.rooms.hall.point,residentialSpawn(place,'vlad'),residentialSpawn(place,'alina')]){const first=direct(from,anchor),second=direct(anchor,to);if(first&&second)return [...first,...second];}
 return null;
}
export function residentialDeckPosts(plan:ResidentialPlan):Point[] {
  if(!['pergola','deck','reading','lounge'].includes(plan.style.yard))return [];
  const bench=plan.items.find(m=>m.id==='terrace-bench')!;
  return [-1.40,1.40].flatMap(x=>[.77,2.89].map(z=>({x:bench.x+x,z:plan.front+z})));
}
export function residentialPorchWidth(contact:CloseContactId) {
  return ['flat','butterfly','shed'].includes(RESIDENTIAL_STYLES[contact].roof)?3.65:2.45;
}

export function residentialDistrictObstacles():FloorRect[] {
  return RESIDENTIAL_LOTS.flatMap(lot=>{
    const f=lot.gateZ+.55,w=lot.width*.5;
    const k=(w-GATE_WIDTH/2)/2,post=residentialPorchWidth(lot.contact)/2-.16;
    const decorations=lot.old===undefined?[
      residentialRect(lot.x-lot.width*.27,lot.front+2.83,1.56,.56,.14),
      residentialRect(lot.x+lot.width*.38,lot.front+2,.28,.30,.15),
      ...[-1,1].map(side=>residentialRect(lot.x+side*lot.width*.29,lot.front+1.30,1.51,.58,.13)),
    ]:[];
    return [
      residentialRect(lot.x,lot.z,lot.width,lot.depth),
      residentialRect(lot.x+1.38,f-.29,.17,.17,.17),
      ...[-1,1].map(side=>residentialRect(lot.x+side*post,lot.front+.91,.11,.11,.17)),
      ...decorations,
      ...[-1,1].map(side=>residentialRect(lot.x+side*(GATE_WIDTH/2+k),f,k*2,.115)),
      ...[-1,1].map(side=>residentialRect(lot.x+side*w,(lot.front+f)*.5,.12,f-lot.front,.14)),
    ];
  });
}
