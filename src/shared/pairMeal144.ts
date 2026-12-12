import {RECIPES,TAKEOUT,isGrillRecipe,isHomeDrink,type RecipeId,type TakeoutId} from './food';
import {gameMinutes} from './life';
import type {GameState,CharacterId} from './protocol';

type FoodChoice144={kind:'meal';item:RecipeId}|{kind:'takeout';item:TakeoutId};
type PairMeal144=Record<CharacterId,FoodChoice144>;
export const isPersonalTableCourse144=(id:string)=>id==='tableMeal144'||id==='tableDrink144';
const code=(f:FoodChoice144)=>f.kind+':'+f.item;
export const mealLabel144=(f:FoodChoice144)=>f.kind==='meal'?RECIPES[f.item].name:TAKEOUT[f.item].name;
function parseFood(code:string,drink=false):FoodChoice144|undefined{
 const [kind,item,extra]=code.split(':');
 if(extra!==undefined)return;
 if(kind==='meal'&&Object.hasOwn(RECIPES,item)&&!isGrillRecipe(item as RecipeId)&&isHomeDrink(item)===drink)return {kind,item:item as RecipeId};
 if(!drink&&kind==='takeout'&&Object.hasOwn(TAKEOUT,item))return {kind,item:item as TakeoutId};
}
export function parsePairMeal144(value:unknown,drink=false):PairMeal144|undefined{
 if(typeof value!=='string'||value.length>200)return;
 const [v,a,extra]=value.split('|');if(extra!==undefined||!v||!a)return;
 const vlad=parseFood(v,drink),alina=parseFood(a,drink);return vlad&&alina?{vlad,alina}:undefined;
}
function fresh(s:GameState,f:FoodChoice144){
 const actual=f.kind==='meal'?s.meals[f.item]:s.takeout[f.item];
 return Math.min(actual,s.readyFood.reduce((n,b)=>n+(b.kind===f.kind&&b.item===f.item&&b.storage==='table'&&b.expiresAt>gameMinutes(s.clock)?b.portions:0),0));
}
export function pairMealAvailable144(s:GameState,meal:PairMeal144){
 return code(meal.vlad)===code(meal.alina)?fresh(s,meal.vlad)>=2:fresh(s,meal.vlad)>=1&&fresh(s,meal.alina)>=1;
}
export function pairMealOptions144(s:GameState,drink=false){
 const foods=new Map<string,FoodChoice144>();
 for(const b of s.readyFood){const f=parseFood(b.kind+':'+b.item,drink);if(f&&fresh(s,f)>0)foods.set(code(f),f);}
 const options:{id:string;label:string}[]=[];
 for(const vlad of foods.values())for(const alina of foods.values()){
  if(pairMealAvailable144(s,{vlad,alina}))options.push({id:code(vlad)+'|'+code(alina),label:'Влад: '+mealLabel144(vlad)+' · Алина: '+mealLabel144(alina)});
 }
 return options;
}
export function pairMealLabel144(value:unknown){
 const m=parsePairMeal144(value)??parsePairMeal144(value,true);return m?'Влад: '+mealLabel144(m.vlad)+' · Алина: '+mealLabel144(m.alina):'';
}
