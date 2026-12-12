import { GROCERIES, TAKEOUT, GROCERY_CATEGORIES,isShopSnack, type IngredientId, type TakeoutId } from './food';
import { PETS, type PetId } from './pets';
import {FAMILY_GIFTS} from './gifts';
import {HOLIDAY_GOODS} from './holidayDecor124';
import {PET_SHOP_FOOD} from './petShop';

export type MarketCategory = 'dairy' | 'bakery' | 'meat' | 'vegetables' | 'pantry' | 'fruit' | 'fish' | 'grill' | 'drinks' | 'tobacco' | 'sweets' | 'takeout' | 'pets' | 'gifts' | 'holidays';
export interface MarketProduct {
  id: string;
  stockKey: string;
  kind: 'grocery' | 'takeout' | 'pet' | 'gift' | 'holiday';
  category: MarketCategory;
  name: string;
  emoji: string;
  price: number;
  quantity: number;
  unit: string;
}
export const MARKET_CATEGORIES: Record<MarketCategory, string> = {
  gifts:'Подарки', holidays:'Праздники', ...GROCERY_CATEGORIES, takeout:'Готовая еда · дорого', pets:'Лапки · доставка',
};
export const MARKET_PRODUCTS: MarketProduct[] = [
  ...Object.entries(HOLIDAY_GOODS).map(([id,g])=>({id:'holiday:'+id,stockKey:id,kind:'holiday' as const,category:'holidays' as const,name:g.name,emoji:g.emoji,price:g.price,quantity:g.quantity,unit:'шт.'})),
  ...Object.entries(FAMILY_GIFTS).map(([id,g])=>({id:'gift:'+id,stockKey:id,kind:'gift' as const,category:'gifts' as const,name:g.label,emoji:g.emoji,price:g.price,quantity:1,unit:'шт.'})),
  ...Object.entries(GROCERIES).filter(([id]) => id !== 'coffee').map(([id, p]) => ({
    id:'grocery:'+id, stockKey:id, kind:'grocery' as const,
    category:p.category, name:p.name, emoji:p.emoji, price:p.price,quantity:p.quantity,unit:p.unit,
  })),
  ...Object.entries(TAKEOUT).map(([id,p])=>({
    id:'takeout:'+id, stockKey:id, kind:'takeout' as const,
    category:isShopSnack(id)?'sweets' as const:'takeout' as const, name:p.name, emoji:p.emoji,price:p.price,quantity:p.quantity,unit:'порц.',
  })),
  ...PET_SHOP_FOOD.map(p=>({
    id:'petfood:'+p.id,stockKey:p.pet,kind:'pet' as const,category:'pets' as const,
    name:p.name,emoji:PETS[p.pet].emoji,price:p.price,quantity:p.refills,unit:'насып.',
  })),
];
// The old generic IDs stay resolvable for paid deliveries, historical saves and auto-buy.
const legacyPetProducts:MarketProduct[]=Object.entries(PETS).map(([id,p])=>({
  id:'pet:'+id,stockKey:id,kind:'pet',category:'pets',name:p.foodName,emoji:p.emoji,price:p.foodPrice,quantity:p.foodAmount,unit:'насып.',
}));
export const MARKET_BY_ID = new Map([...MARKET_PRODUCTS,...legacyPetProducts].map(p=>[p.id,p]));
export type MarketCarrier = 'basket' | 'trolley';
export const MARKET_BASKET_CAPACITY = 20;
export const MARKET_TROLLEY_CAPACITY = 60;
export const MARKET_ORDER_MAX_QUANTITY = 10;
export const MARKET_DELIVERY_MAX_LINES = 35;
export const marketCarrierCapacity = (carrier: MarketCarrier) => carrier==='basket'?MARKET_BASKET_CAPACITY:MARKET_TROLLEY_CAPACITY;
export interface BasketLine { id: string; quantity: number }
export function marketProduct(id: string): MarketProduct | undefined { return MARKET_BY_ID.get(id); }
export function basketPrice(lines: BasketLine[]): number {
  return lines.reduce((n,line)=> n + (marketProduct(line.id)?.price ?? 0)*line.quantity,0);
}
export function recipeMissingIngredient(id: string): id is IngredientId { return Object.prototype.hasOwnProperty.call(GROCERIES,id); }
export function isTakeoutId(id: string): id is TakeoutId { return Object.prototype.hasOwnProperty.call(TAKEOUT,id); }
export function isPetId(id: string): id is PetId { return Object.prototype.hasOwnProperty.call(PETS,id); }
