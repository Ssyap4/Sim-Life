import type {CloseContactId} from './closeContacts125';
import type {RecipeId} from './food';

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
export function npcHomeDish(id:CloseContactId,day:number,minute:number):RecipeId{
 const menu=NPC_HOME_MENUS[id],list=minute<660?menu.breakfast:minute<960?menu.lunch:menu.dinner;
 return list[(Math.max(1,Math.floor(day))-1)%list.length];
}
