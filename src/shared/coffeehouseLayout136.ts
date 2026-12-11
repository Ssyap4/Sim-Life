/** Shared geometry for the coffeehouse render, collision map and service. */
export const COFFEEHOUSE_FLOOR={minX:-4.62,maxX:4.62,minZ:-4.12,maxZ:4.12};
export const COFFEEHOUSE_SEAT_TOP=.48,COFFEEHOUSE_TABLE_TOP=.76;
type Table={x:number;z:number;width:number;depth:number;capacity:2|4|6;name:string};
export const COFFEEHOUSE_TABLES={
 'coffeehouse-company':{x:-2.42,z:-.85,width:2.40,depth:.88,capacity:6,name:'Большой стол у окна'},
 'coffeehouse-friends':{x:2.42,z:-.85,width:1.55,depth:.88,capacity:4,name:'Столик с мягкими креслами'},
 'coffeehouse-window':{x:-2.42,z:2.02,width:.94,depth:.80,capacity:2,name:'Столик для двоих у окна'},
 'coffeehouse-corner':{x:2.42,z:2.02,width:.94,depth:.80,capacity:2,name:'Уютный столик для двоих'},
} as const satisfies Record<string,Table>;
export type CoffeehouseTableId=keyof typeof COFFEEHOUSE_TABLES;
export const COFFEEHOUSE_TABLE_IDS=Object.keys(COFFEEHOUSE_TABLES) as CoffeehouseTableId[];
export const isCoffeehouseTable=(id:unknown):id is CoffeehouseTableId=>typeof id==='string'&&Object.hasOwn(COFFEEHOUSE_TABLES,id);
export const COFFEEHOUSE_COUNTER={x:0,z:-3.35,width:7.8,depth:.72};
export const COFFEEHOUSE_EXIT={x:0,z:4.1};
export const coffeehouseSpawn=(role:'vlad'|'alina')=>({x:role==='vlad'?-.44:.44,z:3.72});
export function coffeehouseSeats(id:CoffeehouseTableId){
 const t=COFFEEHOUSE_TABLES[id],xs=t.capacity===6?[-.82,0,.82]:t.capacity===4?[-.41,.41]:[0];
 return [-1,1].flatMap(side=>xs.map((dx,i)=>({
  index:(side<0?0:xs.length)+i,x:t.x+dx,z:t.z+side*(t.depth/2+.39),
  yaw:side>0?Math.PI:0,approach:{x:t.x+dx,z:t.z+side*(t.depth/2+.93)}
 })));
}
function obstacle(t:{x:number;z:number;width:number;depth:number},margin=.22){
 return {minX:t.x-t.width/2-margin,maxX:t.x+t.width/2+margin,minZ:t.z-t.depth/2-margin,maxZ:t.z+t.depth/2+margin};
}
// Seat approaches stay outside table and furniture collision envelopes.
export const COFFEEHOUSE_OBSTACLES=[
 ...COFFEEHOUSE_TABLE_IDS.map(id=>obstacle(COFFEEHOUSE_TABLES[id])),
 obstacle(COFFEEHOUSE_COUNTER),
];
