/** Pub-specific catalogue and geometry. No real-world purchases. */
export const PUB_NAME='Паб «Хмель и солод»';
export const PUB_HOURS={open:12*60,close:24*60} as const;
export const PUB_FLOOR={minX:-5.62,maxX:5.62,minZ:-4.62,maxZ:4.62};
type Table={x:number;z:number;width:number;depth:number;capacity:2|6;name:string};
export const PUB_TABLES={
 'pub-company-left':{x:-3.12,z:-.95,width:2.5,depth:1.04,capacity:6,name:'Большой стол у стены'},
 'pub-company-right':{x:3.12,z:-.95,width:2.5,depth:1.04,capacity:6,name:'Большой стол у окна'},
 'pub-pair-left':{x:-3.12,z:2.75,width:1.26,depth:.88,capacity:2,name:'Столик для двоих у стены'},
 'pub-pair-right':{x:3.12,z:2.75,width:1.26,depth:.88,capacity:2,name:'Столик для двоих у окна'}
} as const satisfies Record<string,Table>;
export type PubTableId=keyof typeof PUB_TABLES;
export function isPubTable(id:unknown):id is PubTableId{return typeof id==='string'&&Object.hasOwn(PUB_TABLES,id);}
export const PUB_TABLE_IDS=Object.keys(PUB_TABLES) as PubTableId[];
export const PUB_BAR={x:0,z:-3.92,width:8.8,depth:.84} as const;
export const PUB_SEAT_TOP=.48,PUB_TABLE_TOP=.81;
export function pubSeats(id:PubTableId){
 const t=PUB_TABLES[id],xs=t.capacity===6?[-.82,0,.82]:[0];
 return [-1,1].flatMap(side=>xs.map((dx,i)=>({index:(side<0?0:xs.length)+i,x:t.x+dx,z:t.z+side*(t.depth/2+.39),yaw:side>0?Math.PI:0,approach:{x:t.x+dx,z:t.z+side*(t.depth/2+.93)}})));
}
type PubBeer={name:string;style:string;description:string;price:number;ml:330|500;abv:number;color:number;glass:'pilsner'|'weizen'|'pint'|'tulip';minutes:number};
export const PUB_BEERS={
 helles:{name:'Мюнхенский хеллес',style:'Светлый лагер',description:'Мягкий солод, чистый вкус, умеренная горечь',price:390,ml:500,abv:4.8,color:0xdfa33d,glass:'pilsner',minutes:18},
 pils:{name:'Чешский пилснер',style:'Светлый лагер',description:'Сухой финиш, хлебный солод, благородный хмель',price:410,ml:500,abv:4.5,color:0xe7b34f,glass:'pilsner',minutes:18},
 dunkel:{name:'Мюнхенский дункель',style:'Тёмный лагер',description:'Хлебная корочка, ореховый солод, мягкая горечь',price:440,ml:500,abv:5.0,color:0x75401f,glass:'pint',minutes:18},
 weissbier:{name:'Баварский вайсбир',style:'Пшеничное',description:'Мягкое пшеничное тело, банановые и пряные ноты',price:460,ml:500,abv:5.2,color:0xe1a742,glass:'weizen',minutes:18},
 amberAle:{name:'Американский амбер-эль',style:'Янтарный эль',description:'Карамельный солод и цитрусовый хмель',price:450,ml:500,abv:5.3,color:0xb96127,glass:'pint',minutes:18},
 paleAle:{name:'Английский пейл-эль',style:'Светлый эль',description:'Бисквитный солод, травянистый хмель',price:450,ml:500,abv:4.5,color:0xc98638,glass:'pint',minutes:18},
 ipa:{name:'West Coast IPA',style:'Индийский светлый эль',description:'Выраженная хмелевая горечь, хвоя и цитрус',price:490,ml:330,abv:6.2,color:0xd19231,glass:'tulip',minutes:16},
 stout:{name:'Ирландский сухой стаут',style:'Стаут',description:'Жареный ячмень, кофейные ноты, сухой финиш',price:490,ml:500,abv:4.2,color:0x2e1b14,glass:'pint',minutes:18},
 porter:{name:'Английский портер',style:'Портер',description:'Тёмный солод, шоколадные и хлебные ноты',price:480,ml:500,abv:5.2,color:0x43241a,glass:'pint',minutes:18},
 zero:{name:'Безалкогольный лагер 0.0',style:'Безалкогольное',description:'Лёгкое, освежающее, без алкоголя',price:350,ml:500,abv:0,color:0xe5b34f,glass:'pilsner',minutes:18}
} as const satisfies Record<string,PubBeer>;
type Food={name:string;price:number;grams:number;hunger:number;minutes:number;group:'snacks'|'mains';servings:1|2|4};
export const PUB_FOOD={
 croutons:{name:'Бородинские гренки с чесночным соусом',price:290,grams:180,hunger:19,minutes:12,group:'snacks',servings:1},
 fries:{name:'Картофель фри с соусом',price:320,grams:200,hunger:23,minutes:12,group:'snacks',servings:1},
 onionRings:{name:'Луковые кольца в хрустящем кляре',price:360,grams:180,hunger:22,minutes:12,group:'snacks',servings:1},
 cheeseSticks:{name:'Сырные палочки с ягодным соусом',price:420,grams:180,hunger:29,minutes:15,group:'snacks',servings:1},
 wings:{name:'Куриные крылья BBQ',price:590,grams:320,hunger:40,minutes:20,group:'snacks',servings:2},
 calamari:{name:'Кольца кальмара с лимоном',price:520,grams:220,hunger:32,minutes:15,group:'snacks',servings:1},
 snackBoard:{name:'Большая пивная тарелка на компанию',price:1490,grams:850,hunger:36,minutes:25,group:'snacks',servings:4},
 sausages:{name:'Баварские колбаски с тушёной капустой',price:790,grams:420,hunger:63,minutes:23,group:'mains',servings:1},
 burger:{name:'Бургер с говядиной и картофелем',price:760,grams:410,hunger:65,minutes:23,group:'mains',servings:1},
 ribs:{name:'Свиные рёбра BBQ с картофелем',price:990,grams:480,hunger:73,minutes:26,group:'mains',servings:1}
} as const satisfies Record<string,Food>;
export type PubBeerId=keyof typeof PUB_BEERS;
export type PubFoodId=keyof typeof PUB_FOOD;
export type PubItemId=PubBeerId|PubFoodId;
export const PUB_WATER={name:'Минеральная вода',price:180,ml:500,abv:0,minutes:10} as const;
/** Long resident drinks, without changing guest orders or food. */
export function pubResidentMinutes(id:PubItemId|'water'):number{const item=pubItem(id)!;return id==='water'?60:Object.hasOwn(PUB_BEERS,id)?90:item.minutes;}
export function pubItem(id:unknown){if(typeof id!=='string')return;return Object.hasOwn(PUB_BEERS,id)?PUB_BEERS[id as PubBeerId]:Object.hasOwn(PUB_FOOD,id)?PUB_FOOD[id as PubFoodId]:id==='water'?PUB_WATER:undefined;}
