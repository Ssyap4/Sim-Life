import type {GameState} from './protocol';
export const LAKE_GROVE={x:-7,z:-12.25,seconds:180} as const;
export const MUSHROOMS={porcini:'Белые',birch:'Подберёзовики',chanterelle:'Лисички',aspen:'Подосиновики'} as const;
export type Mushroom=keyof typeof MUSHROOMS;
export const MUSHROOM_IDS=Object.keys(MUSHROOMS) as Mushroom[];
export const GROVE_GOODS={basket:{name:'Аренда корзинки',price:500},cezve:{name:'Турка',price:650},coffee:{name:'Кофе · 4 варки',price:480},kit:{name:'Для грибных блюд · картофель, лук, сметана',price:250}} as const;
export type GroveGood=keyof typeof GROVE_GOODS;
export type GroveStock={mushrooms:Record<Mushroom,number>;cezve:boolean;coffee:number;kits:number};
export const emptyGrove=():GroveStock=>({mushrooms:{porcini:0,birch:0,chanterelle:0,aspen:0},cezve:false,coffee:0,kits:0});
export function validGrove(v:unknown):v is GroveStock{
 const s=v as GroveStock, count=(n:unknown,max:number)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
 return !!s&&typeof s==='object'&&typeof s.cezve==='boolean'&&count(s.coffee,40)&&count(s.kits,10)&&!!s.mushrooms&&Object.keys(s.mushrooms).length===4&&MUSHROOM_IDS.every(k=>count(s.mushrooms[k],40));
}
export function collectGrove(s:GroveStock,random:()=>number=Math.random){
 const found:Record<Mushroom,number>={porcini:0,birch:0,chanterelle:0,aspen:0};
 for(let i=0;i<8;i++){const n=random(),k=n<.16?'porcini':n<.43?'birch':n<.78?'chanterelle':'aspen';if(s.mushrooms[k]<40){s.mushrooms[k]++;found[k]++;}}
 return found;
}
export function grovePurchaseDenial(s:GameState,role:'vlad'|'alina',item:GroveGood){
 const g=s.world.grove??emptyGrove();
 if(item==='basket'&&s.world.lake?.[role]?.basket)return 'Корзинка уже арендована';
 if(item==='cezve'&&g.cezve)return 'Турка уже куплена';
 if(item==='coffee'&&g.coffee>36||item==='kit'&&g.kits>=10)return 'Запас заполнен';
 if(s.money<GROVE_GOODS[item].price)return 'Недостаточно денег';
}
export const GROVE_RECIPES={mushroomSoup:3,chanterelleCream:3,mushroomMix:4} as const;
export function groveRecipeDenial(g:GroveStock,meal:string){
 if(meal==='coffee')return !g.cezve?'Нужна турка':g.coffee<1?'Нужен кофе':undefined;
 if(!Object.hasOwn(GROVE_RECIPES,meal))return;
 if(g.kits<1)return 'Нужен набор для грибных блюд';
 if(meal==='chanterelleCream')return g.mushrooms.chanterelle<3?'Нужно 3 лисички':undefined;
 if(meal==='mushroomMix')return MUSHROOM_IDS.some(k=>g.mushrooms[k]<1)?'Нужно по одному грибу каждого вида':undefined;
 return MUSHROOM_IDS.reduce((sum,k)=>sum+g.mushrooms[k],0)<3?'Нужно 3 лесных гриба':undefined;
}
export function consumeGroveRecipe(g:GroveStock,meal:string){
 if(meal==='coffee'){g.coffee--;return;}
 if(!Object.hasOwn(GROVE_RECIPES,meal))return;
 g.kits--;
 if(meal==='chanterelleCream'){g.mushrooms.chanterelle-=3;return;}
 if(meal==='mushroomMix'){for(const k of MUSHROOM_IDS)g.mushrooms[k]--;return;}
 let left=3;for(const k of ['birch','aspen','chanterelle','porcini'] as const){const n=Math.min(left,g.mushrooms[k]);g.mushrooms[k]-=n;left-=n;}
}

export function grovePoints(role:'vlad'|'alina'){
 const side=role==='vlad'?-1:1;
 return Array.from({length:8},(_,i)=>({x:LAKE_GROVE.x+side*(.8+(i%4)*.68),z:-12.25+(i<4?-.40:.55),species:MUSHROOM_IDS[(i+(role==='vlad'?0:2))%4]}));
}
