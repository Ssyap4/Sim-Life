import {gameMinutes} from './life';
import {isGrillRecipe,isHomeDrink,type RecipeId,type TakeoutId} from './food';
import {tabletopPoint,type DiningSurface} from './diningSurface';
import type {GameState} from './protocol';

export type TableServing144={item:RecipeId|TakeoutId;portions:number;x:number;z:number;scale:number;celebration:boolean;drink:boolean};
/** Pure visual projection of already served food; never creates or consumes stock. */
export function tableSpread144(s:Pick<GameState,'clock'|'readyFood'>,top:DiningSurface):TableServing144[]{
 const at=gameMinutes(s.clock);
 const available=s.readyFood.filter(b=>b.storage==='table'&&b.portions>0&&b.expiresAt>at&&(b.kind==='takeout'||!isGrillRecipe(b.item as RecipeId)));
 const cake=available.find(b=>b.kind==='meal'&&b.item==='birthdayCake'&&b.portions===4);
 const unique=new Map<string,{item:RecipeId|TakeoutId;portions:number;celebration:boolean;drink:boolean}>();
 for(const b of cake?[cake,...available.filter(b=>b!==cake)]:available){
  const key=b.kind+':'+b.item,previous=unique.get(key);
  if(previous)previous.portions+=b.portions;
  else unique.set(key,{item:b.item as RecipeId|TakeoutId,portions:b.portions,celebration:b===cake,drink:b.kind==='meal'&&isHomeDrink(b.item)});
 }
 // Small or custom surfaces keep the existing one-plate limit. A full cake
 // keeps its original footprint rather than shrinking to fit other dishes.
 const entries=[...unique.values()].slice(0,top.kind==='starter'&&!cake?3:1);
 return entries.map((entry,i)=>{
  const z=entries.length===1?(top.kind==='counter'?.08:-Math.min(.28,top.depth*.25)):(i-(entries.length-1)/2)*.34;
  return {...entry,...tabletopPoint(top,0,z),scale:entries.length>1?.85:1};
 });
}
