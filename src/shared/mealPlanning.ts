import { GROCERIES, RECIPES, ingredientList, type IngredientId, type RecipeId } from './food';
import { gardenYield, growthMinutes, type CropId } from './garden';
import { marketProduct, type BasketLine } from './market';
import { gameMinutes } from './life';
import type { GameState } from './protocol';
import {COOKING_RECIPES} from './cookingProgression';
import {skillRank} from './education';
import {holidayRecipeOpen} from './recipeAvailability';
import {freshFish,isCatchRecipe} from './lake';

export function plannedRecipeAccess(state:GameState,recipe:RecipeId){
  const level=COOKING_RECIPES[recipe].minLevel;
  const cooks=(['vlad','alina'] as const).filter(role=>skillRank(state.education.characters[role].xp.cooking).level>=level);
  const holiday=holidayRecipeOpen(state,recipe);
  return {level,cooks,holiday,allowed:holiday&&cooks.length>0};
}
/** A fish catch can be used once; don't propose shopping for impossible batches. */
export function actionableCookingPlan(state:GameState,lines:readonly PlannedCooking[]){
  let fish=freshFish(state).length;
  return lines.flatMap(line=>{
    if(!plannedRecipeAccess(state,line.recipe).allowed)return [];
    const batches=isCatchRecipe(line.recipe)?Math.min(fish,line.batches):line.batches;
    if(isCatchRecipe(line.recipe))fish-=batches;
    return batches?[{recipe:line.recipe,batches}]:[];
  });
}
/** Only call after a successful authoritative cook, never from an UI packet. */
export function creditPlannedCooking(state:GameState,recipe:RecipeId){
  const plan=state.mealPlan;
  if(!plan||plan.version>=Number.MAX_SAFE_INTEGER)return;
  const index=plan.lines.findIndex(l=>l.recipe===recipe);
  if(index<0)return;
  if(--plan.lines[index].batches===0)plan.lines.splice(index,1);
  plan.version++;
}

export type PlannedCooking = { recipe: RecipeId; batches: number };
export type HarvestForecast = { crop: CropId; ripe: number; expected: number; conditional: number };
export const MAX_PLANNED_RECIPES = 12;
export const MAX_PLANNED_BATCHES = 4;

/** Forecast is informational, never credited to actual pantry or checkout. */
export function harvestForecast(state: Pick<GameState,'garden'|'clock'>, horizonMinutes: number): HarvestForecast[] {
  const garden = state.garden;
  if (!garden?.installed) return [];
  const now = gameMinutes(state.clock);
  const horizon = Number.isFinite(horizonMinutes) ? Math.max(0, Math.min(7*1440, horizonMinutes)) : 0;
  const rows = new Map<CropId, HarvestForecast>();
  for (const {plant} of garden.beds) {
    if (!plant) continue;
    const row = rows.get(plant.crop) ?? {crop:plant.crop,ripe:0,expected:0,conditional:0};
    if (plant.remaining !== undefined) row.ripe += plant.remaining;
    else {
      const remaining = Math.max(0,growthMinutes(plant.crop)-plant.grown);
      const watered = garden.drip ? horizon : Math.max(0,Math.min(horizon,garden.wetUntil-now));
      if (remaining <= watered) row.expected += gardenYield(plant);
      else if (remaining <= horizon) row.conditional += gardenYield(plant);
    }
    rows.set(plant.crop,row);
  }
  return [...rows.values()];
}

export function validCookingPlan(raw: unknown): raw is PlannedCooking[] {
  if (!Array.isArray(raw) || raw.length>MAX_PLANNED_RECIPES) return false;
  const seen = new Set<string>();
  for (const line of raw) {
    if (!line || typeof line!=='object' || typeof line.recipe!=='string' || !Object.hasOwn(RECIPES,line.recipe) ||
        !Number.isSafeInteger(line.batches) || line.batches<1 || line.batches>MAX_PLANNED_BATCHES || seen.has(line.recipe)) return false;
    seen.add(line.recipe);
  }
  return true;
}

/** Aggregate demand before subtracting shared pantry or already selected packs. */
export function cookingShopping(state: Pick<GameState,'pantry'> & Partial<Pick<GameState,'world'>>, plan: readonly PlannedCooking[], existing: readonly BasketLine[] = []) {
  const demand = new Map<IngredientId,number>();
  for (const {recipe,batches} of plan) for (const [ingredient,amount] of ingredientList(recipe))
    demand.set(ingredient,(demand.get(ingredient)??0)+amount*batches);
  const cart = new Map<string,number>();
  for (const {id,quantity} of existing) cart.set(id,(cart.get(id)??0)+quantity);
  const deliveries = new Map<string,number>();
  for(const order of state.world?.deliveries??[])for(const {id,quantity} of order.lines)deliveries.set(id,(deliveries.get(id)??0)+quantity);
  return [...demand].map(([ingredient,required])=>{
    const id = 'grocery:'+ingredient, product = marketProduct(id);
    const stock = state.pantry[ingredient]??0;
    const inCart = (cart.get(id)??0)*(product?.quantity??0);
    const ordered=(deliveries.get(id)??0)*(product?.quantity??0);
    const missing = Math.max(0,required-stock-inCart-ordered);
    const packs = product ? Math.ceil(missing/product.quantity) : 0;
    const allowed = product ? Math.max(0,Math.min(10-(cart.get(id)??0),Math.floor((99-stock-inCart-ordered)/product.quantity))) : 0;
    const add = Math.min(packs,allowed);
    return {ingredient,required,stock,inCart,ordered,missing,add,uncovered:Math.max(0,missing-add*(product?.quantity??0)),cost:add*(product?.price??0),name:GROCERIES[ingredient].name};
  });
}

/** Only information actually rendered in the shopping planner belongs in its
 * refresh key. Raw greenhouse growth ticks and XP changes below a level
 * threshold must not destroy a focused mobile touch target. */
export function mealPlannerView(state:GameState){
 return [state.mealPlan,!!state.garden?.installed,harvestForecast(state,3*1440),
  freshFish(state).length,skillRank(state.education.characters.vlad.xp.cooking).level,
  skillRank(state.education.characters.alina.xp.cooking).level,state.clock.day];
}

export type MealPlanState={version:number;lines:PlannedCooking[]};
export type MealPlanCommand={type:'meal_plan_change';version:number;recipe:RecipeId;batches:number}|{type:'meal_plan_clear';version:number};
export const initialMealPlan=():MealPlanState=>({version:0,lines:[]});
export function validMealPlan(raw:unknown):raw is MealPlanState{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return false;
  const p=raw as MealPlanState;
  return Number.isSafeInteger(p.version)&&p.version>=0&&validCookingPlan(p.lines);
}
export function applyMealPlan(state:GameState,cmd:Record<string,unknown>):{ok:true;state:GameState}|{ok:false;reason:string}{
  const old=state.mealPlan??initialMealPlan();
  const fail=(reason:string)=>({ok:false as const,reason});
  if(cmd.version!==old.version||old.version>=Number.MAX_SAFE_INTEGER)return fail('План изменился. Откройте актуальный список.');
  let lines=old.lines.map(l=>({...l}));
  if(cmd.type==='meal_plan_clear')lines=[];
  else if(cmd.type==='meal_plan_change'){
    if(typeof cmd.recipe!=='string'||!Object.hasOwn(RECIPES,cmd.recipe)||!Number.isSafeInteger(cmd.batches)||Number(cmd.batches)<0||Number(cmd.batches)>MAX_PLANNED_BATCHES)return fail('Некорректный рецепт или количество.');
    const recipe=cmd.recipe as RecipeId,batches=Number(cmd.batches);
    const index=lines.findIndex(l=>l.recipe===recipe);
    if(batches>(index<0?0:lines[index].batches)){
      const access=plannedRecipeAccess(state,recipe);
      if(!access.holiday)return fail('Блюдо доступно только в соответствующий праздник.');
      if(!access.cooks.length)return fail('Нужен уровень кулинарии '+access.level+' хотя бы у одного из вас.');
    }
    if(batches===0){if(index>=0)lines.splice(index,1);}
    else if(index>=0)lines[index]={recipe,batches};
    else lines.push({recipe,batches});
    if(!validCookingPlan(lines))return fail('Слишком много блюд в плане.');
  }else return fail('Неизвестное действие.');
  const next=structuredClone(state);next.mealPlan={version:old.version+1,lines};next.revision++;
  return {ok:true,state:next};
}
