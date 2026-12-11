/** Independent fictional coffeehouse menu. Prices in game rubles, times in game minutes. */
export const COFFEEHOUSE_NAME='Кофейня «Зёрна и уют»';
export const COFFEEHOUSE_HOURS={open:8*60,close:22*60} as const;
// Energy values are percentage points of the existing 0–100 need meter.
export type CoffeehouseCup='espresso'|'ceramic'|'latte'|'tea';
type Drink={name:string;description:string;price:number;ml:number;energy:number;minutes:number;prep:number;cup:CoffeehouseCup;color:number};
const drink=(name:string,description:string,price:number,ml:number,energy:number,minutes:number,prep:number,cup:CoffeehouseCup,color:number):Drink=>({name,description,price,ml,energy,minutes,prep,cup,color});
export const COFFEEHOUSE_COFFEE={
 espresso:drink('Эспрессо','Насыщенный короткий кофе',160,40,16,6,2,'espresso',0x513022),
 americano:drink('Американо','Эспрессо с горячей водой',190,220,17,14,3,'ceramic',0x533023),
 cappuccino:drink('Капучино','Эспрессо и нежная молочная пена',260,250,18,16,4,'ceramic',0xc99c6e),
 latte:drink('Латте','Мягкий молочный кофе',290,350,18,18,4,'latte',0xc5a17e),
 flatWhite:drink('Флэт уайт','Двойной эспрессо и тонкая микропена',310,200,22,14,4,'ceramic',0xb58a61),
 vanillaRaf:drink('Ванильный раф','Сливки, эспрессо и ваниль',340,300,18,18,5,'latte',0xe3c7a6),
 caramelRaf:drink('Карамельный раф','Сливочный кофе с карамелью',350,300,18,18,5,'latte',0xc3986b),
 mocha:drink('Мокка','Кофе, молоко и шоколад',330,300,18,18,5,'ceramic',0x946548),
 condensedMilk:drink('Кофе со сгущёнкой','Горячий кофе со сладким сгущённым молоком',280,250,18,18,4,'ceramic',0xc19a73),
 lavenderRaf:drink('Лавандовый раф','Эспрессо, сливки и нежный аромат лаванды',350,300,18,18,5,'latte',0xd1bad1),
} as const satisfies Record<string,Drink>;
// Available origins for espresso-based drinks; no fabricated caffeine differences.
export const COFFEEHOUSE_BEANS={
 brazil:{name:'Бразилия Сантос',description:'Орехи, какао, мягкий вкус'},
 colombia:{name:'Колумбия Супремо',description:'Карамель и фруктовые ноты'},
 ethiopia:{name:'Эфиопия Иргачеффе',description:'Цветочные и цитрусовые ноты'},
} as const;
export type CoffeehouseBeanId=keyof typeof COFFEEHOUSE_BEANS;
export const COFFEEHOUSE_TEA={
 assam:drink('Ассам','Крепкий чёрный чай',210,400,7,22,4,'tea',0x9d5428),
 earlGrey:drink('Эрл Грей','Чёрный чай с бергамотом',220,400,7,22,4,'tea',0xb57539),
 darjeeling:drink('Дарджилинг','Лёгкий цветочный чёрный чай',250,400,7,22,4,'tea',0xbe8644),
 sencha:drink('Сенча','Японский зелёный чай',240,400,6,22,3,'tea',0xb7bd67),
 jasmine:drink('Жасминовый чай','Зелёный чай с цветочным ароматом',240,400,6,22,3,'tea',0xc6c17e),
 milkOolong:drink('Молочный улун','Мягкий сливочный аромат',270,400,6,22,4,'tea',0xc2a75a),
 puer:drink('Пуэр','Насыщенный выдержанный чай',290,400,8,22,5,'tea',0x704126),
 buckthorn:drink('Облепиховый чай','Облепиха и апельсин',290,400,0,22,5,'tea',0xe1a13d),
 berry:drink('Ягодный чай','Лесные ягоды',280,400,0,22,5,'tea',0xa33f53),
 mint:drink('Мятный чай','Свежая мята',210,400,0,22,4,'tea',0xb6b86d),
} as const satisfies Record<string,Drink>;
type Dessert={name:string;price:number;grams:number;hunger:number;minutes:number;prep:number};
export const COFFEEHOUSE_DESSERTS={
 croissant:{name:'Классический круассан',price:180,grams:75,hunger:14,minutes:12,prep:2},
 almondCroissant:{name:'Миндальный круассан',price:260,grams:110,hunger:20,minutes:14,prep:2},
 cheesecake:{name:'Чизкейк Нью-Йорк',price:330,grams:140,hunger:23,minutes:15,prep:2},
 tiramisu:{name:'Тирамису',price:360,grams:140,hunger:24,minutes:15,prep:2},
 brownie:{name:'Шоколадный брауни',price:250,grams:100,hunger:19,minutes:13,prep:2},
 cinnamonRoll:{name:'Булочка с корицей',price:230,grams:110,hunger:20,minutes:14,prep:2},
} as const satisfies Record<string,Dessert>;
export type CoffeehouseDessertId=keyof typeof COFFEEHOUSE_DESSERTS;
export type CoffeehouseItemId=keyof typeof COFFEEHOUSE_COFFEE|keyof typeof COFFEEHOUSE_TEA|CoffeehouseDessertId;
/** Reuse the matching eating/utensil choreography without adding household recipes. */
export const COFFEEHOUSE_DESSERT_MOTION={croissant:'butterCroissant',almondCroissant:'butterCroissant',cheesecake:'berryCheesecake',tiramisu:'tiramisu',brownie:'brownie',cinnamonRoll:'butterCroissant'} as const satisfies Record<CoffeehouseDessertId,import('./food').RecipeId>;
export function coffeehouseDessertMotion(id:CoffeehouseItemId){return Object.hasOwn(COFFEEHOUSE_DESSERT_MOTION,id)?COFFEEHOUSE_DESSERT_MOTION[id as CoffeehouseDessertId]:undefined;}
/** Step down the visible portion, leaving the plate itself at full scale. */
export function coffeehouseDessertRemaining(at:number,startedAt?:number,until?:number):number{
 if(startedAt===undefined||until===undefined||until<=startedAt)return 1;
 if(at>=until)return 0;
 return 1-.16*Math.min(4,Math.floor(Math.max(0,at-startedAt)/(until-startedAt)*5));
}
export function coffeehouseItem(id:unknown):({group:'coffee'|'tea'}&Drink)|({group:'dessert'}&Dessert)|undefined{
 if(typeof id!=='string')return;
 if(Object.hasOwn(COFFEEHOUSE_COFFEE,id))return {group:'coffee',...COFFEEHOUSE_COFFEE[id as keyof typeof COFFEEHOUSE_COFFEE]};
 if(Object.hasOwn(COFFEEHOUSE_TEA,id))return {group:'tea',...COFFEEHOUSE_TEA[id as keyof typeof COFFEEHOUSE_TEA]};
 if(Object.hasOwn(COFFEEHOUSE_DESSERTS,id))return {group:'dessert',...COFFEEHOUSE_DESSERTS[id as keyof typeof COFFEEHOUSE_DESSERTS]};
}
/** Resident leisure drinks last 120–180 real seconds at the normal game clock. NPC orders retain the original catalogue duration. */
export function coffeehouseResidentMinutes(id:CoffeehouseItemId):number{const item=coffeehouseItem(id)!;return item.group==='dessert'?item.minutes:item.group==='tea'?90:id==='espresso'?60:75;}
export const isCoffeehouseItem=(id:unknown):id is CoffeehouseItemId=>coffeehouseItem(id)!==undefined;
export const isCoffeehouseBean=(id:unknown):id is CoffeehouseBeanId=>typeof id==='string'&&Object.hasOwn(COFFEEHOUSE_BEANS,id);
export const coffeehouseOpen=(minute:number)=>Number.isInteger(minute)&&minute>=COFFEEHOUSE_HOURS.open&&minute<COFFEEHOUSE_HOURS.close;
