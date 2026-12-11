/** Shared geometry for coffeehouse render, collision map and service. */
export const COFFEEHOUSE_FLOOR={minX:-4.62,maxX:4.62,minZ:-4.12,maxZ:4.12};
export const COFFEEHOUSE_SEAT_TOP=.48,COFFEEHOUSE_TABLE_TOP=.76;
type Table={x:number;z:number;width:number;depth:number;capacity:1|2|4|6;name:string};
export const COFFEEHOUSE_TABLES={
 'coffeehouse-company':{x:-2.42,z:-.85,width:2.40,depth:.88,capacity:6,name:'Большой стол у окна'},
 'coffeehouse-friends':{x:2.42,z:-.85,width:1.55,depth:.88,capacity:4,name:'Столик с мягкими креслами'},
 'coffeehouse-window':{x:-2.42,z:2.02,width:.94,depth:.80,capacity:2,name:'Столик для двоих у окна'},
 'coffeehouse-corner':{x:2.42,z:2.02,width:.94,depth:.80,capacity:2,name:'Уютный столик для двоих'},
 'coffeehouse-work':{x:-4.05,z:3.24,width:.72,depth:1.22,capacity:1,name:'Рабочий столик у окна'},
} as const satisfies Record<string,Table>;
export type CoffeehouseTableId=keyof typeof COFFEEHOUSE_TABLES;
export const COFFEEHOUSE_TABLE_IDS=Object.keys(COFFEEHOUSE_TABLES) as CoffeehouseTableId[];
export const isCoffeehouseTable=(id:unknown):id is CoffeehouseTableId=>typeof id==='string'&&Object.hasOwn(COFFEEHOUSE_TABLES,id);
export const COFFEEHOUSE_COUNTER={x:0,z:-3.35,width:7.8,depth:.72};
export const COFFEEHOUSE_EXIT={x:0,z:4.1};
export const coffeehouseSpawn=(role:'vlad'|'alina')=>({x:role==='vlad'?-.44:.44,z:3.72});
export const COFFEEHOUSE_WORKSPACE={table:'coffeehouse-work',laptop:{x:-4.10,y:.765,z:3.18},cup:{x:-4.07,y:.765,z:3.66},outlet:{x:-4.55,y:.88,z:3.60}} as const;
export function coffeehouseSeats(id:CoffeehouseTableId){
 const t=COFFEEHOUSE_TABLES[id];
 if(id==='coffeehouse-work')return [{index:0,x:t.x+t.width/2+.39,z:t.z,yaw:-Math.PI/2,approach:{x:-3.16,z:3.88}}];
 const xs=t.capacity===6?[-.82,0,.82]:t.capacity===4?[-.41,.41]:[0];
 return [-1,1].flatMap(side=>xs.map((dx,i)=>({
  index:(side<0?0:xs.length)+i,x:t.x+dx,z:t.z+side*(t.depth/2+.39),
  yaw:side>0?Math.PI:0,approach:{x:t.x+dx,z:t.z+side*(t.depth/2+.93)}
 })));
}
/** Shared visual serving anchor, used both by the visible plate and the resident's hand target. */
export function coffeehousePlatePoint(id:CoffeehouseTableId,seat:{x:number;z:number}){
 const t=COFFEEHOUSE_TABLES[id];
 const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
 return {x:id==='coffeehouse-work'?t.x+t.width/2-.16:clamp(seat.x,t.x-t.width/2+.17,t.x+t.width/2-.17),y:COFFEEHOUSE_TABLE_TOP+.005,z:id==='coffeehouse-work'?t.z:t.z+Math.sign(seat.z-t.z)*(t.depth/2-.16)};
}
function obstacle(t:{x:number;z:number;width:number;depth:number},margin=.22){
 return {minX:t.x-t.width/2-margin,maxX:t.x+t.width/2+margin,minZ:t.z-t.depth/2-margin,maxZ:t.z+t.depth/2+margin};
}
export const COFFEEHOUSE_OBSTACLES=[...COFFEEHOUSE_TABLE_IDS.map(id=>obstacle(COFFEEHOUSE_TABLES[id])),obstacle(COFFEEHOUSE_COUNTER)];
