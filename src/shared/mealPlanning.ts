import { GROCERIES, RECIPES, ingredientList, type IngredientId, type RecipeId } from './food';
import { gardenYield, growthMinutes, type CropId } from './garden';
import { marketProduct, type BasketLine } from './market';
import { gameMinutes } from './life';
import type { GameState } from './protocol';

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
export function cookingShopping(state: Pick<GameState,'pantry'>, plan: readonly PlannedCooking[], existing: readonly BasketLine[] = []) {
  const demand = new Map<IngredientId,number>();
  for (const {recipe,batches} of plan) for (const [ingredient,amount] of ingredientList(recipe))
    demand.set(ingredient,(demand.get(ingredient)??0)+amount*batches);
  const cart = new Map<string,number>();
  for (const {id,quantity} of existing) cart.set(id,(cart.get(id)??0)+quantity);
  return [...demand].map(([ingredient,required])=>{
    const id = 'grocery:'+ingredient, product = marketProduct(id);
    const stock = state.pantry[ingredient]??0;
    const inCart = (cart.get(id)??0)*(product?.quantity??0);
    const missing = Math.max(0,required-stock-inCart);
    const packs = product ? Math.ceil(missing/product.quantity) : 0;
    const allowed = product ? Math.max(0,Math.min(10-(cart.get(id)??0),Math.floor((99-stock-inCart)/product.quantity))) : 0;
    const add = Math.min(packs,allowed);
    return {ingredient,required,stock,inCart,missing,add,uncovered:Math.max(0,missing-add*(product?.quantity??0)),cost:add*(product?.price??0),name:GROCERIES[ingredient].name};
  });
}
