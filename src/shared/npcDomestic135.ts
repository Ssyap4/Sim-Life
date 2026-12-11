import type {CloseContactId} from './closeContacts125';
import {RECIPES,type RecipeId} from './food';

type Menu={breakfast:readonly RecipeId[];lunch:readonly RecipeId[];dinner:readonly RecipeId[]};
export const NPC_HOME_MENUS:Record<CloseContactId,Menu>={
 kuzya:{breakfast:['omelette','toast','porridge'],lunch:['chickenRice','pastaCheese','sandwich'],dinner:['pastaBolognese','homemadePizza','chickenRice','creamyChicken']},
 yura:{breakfast:['porridge','omelette','pancakes'],lunch:['chickenSoup','chickenCutlets','borscht'],dinner:['buckwheatChicken','beefPlov','chickenCutlets','beefStew']},
 vityok:{breakfast:['toast','sandwich','omelette'],lunch:['pastaCheese','friedPotatoes','sandwich'],dinner:['friedPotatoes','pastaCheese','omelette','chickenRice']},
 vanya:{breakfast:['omelette','toast','syrniki'],lunch:['chickenRice','greekSalad','pastaBolognese'],dinner:['beefStroganoff','homemadePizza','salmonLemon','beefPlov']},
 alisa:{breakfast:['syrniki','butterCroissant','pancakes'],lunch:['greekSalad','chickenSoup','caprese'],dinner:['creamyChicken','pastaBolognese','salmonLemon','homemadePizza']},
 alinaMom:{breakfast:['porridge','syrniki','pancakes'],lunch:['borscht','chickenSoup','vinaigrette'],dinner:['cabbageRolls','stuffedPeppers','chickenCutlets','beefStew','beefPlov']},
 ksyusha:{breakfast:['fruitSalad','omelette','syrniki'],lunch:['caprese','greekSalad','chickenRice'],dinner:['ratatouille','salmonLemon','zucchiniFritters','creamyChicken']},
 sonya:{breakfast:['porridge','syrniki','toast'],lunch:['chickenSoup','salad','sandwich'],dinner:['buckwheatChicken','pastaCheese','chickenCutlets','mushroomRisotto']},
};
export function npcHomeMenu(id:CloseContactId,minute:number){const menu=NPC_HOME_MENUS[id];return minute<660?menu.breakfast:minute<960?menu.lunch:menu.dinner;}
export function npcHomeDish(id:CloseContactId,day:number,minute:number):RecipeId{
 const list=npcHomeMenu(id,minute);
 return list[(Math.max(1,Math.floor(day))-1)%list.length];
}

export type ResidentialMealItem=`residentialMeal:${RecipeId}`;
const hostRecipes=new Set(Object.values(NPC_HOME_MENUS).flatMap(m=>[...m.breakfast,...m.lunch,...m.dinner]));
export function residentialMealRecipe(value:unknown):RecipeId|undefined{
 if(typeof value!=='string'||!value.startsWith('residentialMeal:'))return;
 const id=value.slice('residentialMeal:'.length) as RecipeId;
 return (hostRecipes.has(id)||Object.values(NPC_GRILL_MENUS).some(menu=>menu?.includes(id)))&&Object.hasOwn(RECIPES,id)?id:undefined;
}
export const RESIDENTIAL_MEAL_SECONDS=60;

export const NPC_GRILL_MENUS:Partial<Record<CloseContactId,readonly RecipeId[]>>={
 yura:['grillChicken','grillSteak','grillBurgers'],
 vityok:['grillChicken','grillBurgers'],
 alinaMom:['grillVegetables','grillChicken'],
};
export function npcGrillDish(id:CloseContactId,day:number,minute:number){
 const menu=NPC_GRILL_MENUS[id];return menu&&minute>=960&&(day-1)%7===5?menu[Math.floor((day-1)/7)%menu.length]:undefined;
}
export type DomesticPrepMode='chop'|'mix'|'pan'|'plate'|'grill';
const cold=new Set<RecipeId>(['salad','greekSalad','caprese','fruitSalad','sandwich','vinaigrette']);
export function domesticPrepMode(recipe:RecipeId,elapsed:number,grilling=false):DomesticPrepMode{
 if(grilling)return 'grill';
 if(elapsed<12)return 'chop';
 if(elapsed>=21)return 'plate';
 return cold.has(recipe)?'mix':'pan';
}
