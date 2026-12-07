import { GROCERIES, type IngredientId, type RecipeId, type TakeoutId } from './food';
import type { Pantry, CookedMeals, TakeoutStock } from './food';
import { READY_FOOD_SLOTS, TABLE_READY_CAPACITY, readyFoodTableUsage, type ReadyFoodBatch } from './readyFood';

export const FRIDGE_CAPACITY = 36;  // simulated food-container slots; upgrade path: furniture later
export const CUPBOARD_CAPACITY = 42; // dry-goods shelf slots
export type StorageArea = 'fridge' | 'cupboard';

export const GROCERY_DETAILS: Record<IngredientId,{area:StorageArea;description:string}> = {
  homeBeer: {"area": "fridge", "description": "Пиво · 0,5 л"},
  homeRedWine: {"area": "cupboard", "description": "Красное вино · 0,75 л"},
  homeWhiteWine: {"area": "cupboard", "description": "Белое вино · 0,75 л"},
  homeSparkling: {"area": "fridge", "description": "Игристое · 0,75 л"},
  homeWhisky: {"area": "cupboard", "description": "Виски · 0,5 л"},
  homeMojito: {"area": "fridge", "description": "Мохито · готовый напиток"},
  homeSpritz: {"area": "fridge", "description": "Спритц · готовый напиток"},
  sobranieBlue: {"area": "cupboard", "description": "Sobranie Blue · 20 шт."},
  chapmanBrown: {"area": "cupboard", "description": "Chapman Brown · 20 шт."},
  greenTea:{"area":"cupboard","description":"Зелёный чай · 25 пакетиков"},
  fruitTea:{"area":"cupboard","description":"Фруктовый чай · 20 пакетиков"},
  cocoa:{"area":"cupboard","description":"Какао · 10 порций"},
  mint:{"area":"fridge","description":"Свежая мята · пучок"},
  sparklingWater:{"area":"cupboard","description":"Газированная вода · 1 л"},
  creamCheese:{"area":"fridge","description":"Сливочный сыр · 300 г"},
  cookieCrumbs:{"area":"cupboard","description":"Песочное печенье · 200 г"},
  iceCreamBase:{"area":"fridge","description":"Ванильное мороженое · 500 г"},
  eggs:{area:'fridge',description:'Десяток яиц для омлета, выпечки и завтраков. Одна коробка занимает одно место в холодильнике.'},
  bread:{area:'cupboard',description:'Свежий нарезной хлеб для тостов и сэндвичей. Хранится на кухонной полке.'},
  milk:{area:'fridge',description:'Литр молока для каш, омлета и блинов. Береги место на полке холодильника.'},
  cheese:{area:'fridge',description:'Полутвёрдый сыр: удобно для тостов, пасты и домашней пиццы.'},
  tomato:{area:'fridge',description:'Сочные томаты для салатов, соуса и пиццы.'},
  carrot:{area:'fridge',description:'Морковь для супов и овощных блюд; одна упаковка расходуется порциями.'},
  rice:{area:'cupboard',description:'Универсальная крупа для гарниров к курице и овощам.'},
  chicken:{area:'fridge',description:'Охлаждённая курица для супа, риса и сытного ужина.'},
  sausage:{area:'fridge',description:'Нарезка для сэндвичей, завтраков и домашней пиццы.'},
  mince:{area:'fridge',description:'Мясной фарш для пасты болоньезе и будущих домашних котлет.'},
  beef:{area:'fridge',description:'Кусок говядины на несколько порций тушёного мяса.'},
  potato:{area:'cupboard',description:'Картошка для гарнира, супа и жарки; хранится в шкафу.'},
  onion:{area:'cupboard',description:'Лук для супа, мяса и ароматной зажарки.'},
  pasta:{area:'cupboard',description:'Макароны для быстрого обеда и пасты с сыром.'},
  butter:{area:'fridge',description:'Сливочное масло для блинов, каши и ароматного гарнира.'},
  oil:{area:'cupboard',description:'Растительное масло для жарки и заправки блюд.'},
  charcoal:{area:'cupboard',description:'Упаковка древесного угля 2,5 кг рассчитана на 5 приготовлений на мангале. Для каждого розжига также нужна жидкость.'},
  lighterFluid:{area:'cupboard',description:'Бутылка 0,5 л рассчитана на 10 розжигов мангала. Один розжиг требует также одну закладку угля.'},
  flour:{area:'cupboard',description:'Мука для блинов и домашней пиццы.'},
  sugar:{area:'cupboard',description:'Сахар для чая и домашней выпечки.'},
  buckwheat:{area:'cupboard',description:'Гречка — недорогой и сытный домашний гарнир.'},
  oats:{area:'cupboard',description:'Овсяные хлопья для завтрака и каши.'},
  apple:{area:'fridge',description:'Яблоки для перекуса и фруктового салата.'},
  banana:{area:'cupboard',description:'Спелые бананы для десерта и быстрого перекуса.'},
  cucumber:{area:'fridge',description:'Хрустящие огурцы для салатов и свежих закусок.'},
  sourCream:{area:'fridge',description:'Сметана для домашних блюд и фруктового салата.'},
  tea:{area:'cupboard',description:'Пакетированный чай для уютного вечера дома.'},
  coffee:{area:'cupboard',description:'Старый запас кофе сохранён после обновления. Подходит для растворимой кофеварки.'},
  coffeeNescafeGold:{area:'cupboard',description:'Растворимый Nescafé Gold. 15 чашек, по одной порции на приготовление.'},
  coffeeEgoiste:{area:'cupboard',description:'Растворимый Egoiste. 25 чашек, по одной порции на приготовление.'},
  beansJardin:{area:'cupboard',description:'Кофе в зёрнах для будущих кофемашин. Сейчас можно купить и хранить, но не сварить.'},
  beansLavazza:{area:'cupboard',description:'Зерновой кофе для будущих кофемашин. Подходит для любых напитков после покупки техники.'},
  beansBushido:{area:'cupboard',description:'Премиальные зёрна для будущих кофемашин. Сейчас напитки из зёрен недоступны.'},
  lasagnaSheets:{area:'cupboard',description:'Сухие листы пасты для многослойной лазаньи.'},
  tenderloin:{area:'fridge',description:'Говяжья вырезка для медальонов и настоящей говядины Веллингтон.'},
  linguine:{area:'cupboard',description:'Длинная паста для лингвини с креветками.'},
  mushroom:{area:'fridge',description:'Свежие шампиньоны для ризотто, соусов и мясных блюд.'},
  cream:{area:'fridge',description:'Пастеризованные сливки для соусов и сложных десертов.'},
  garlic:{area:'cupboard',description:'Чеснок для ароматных мясных и рыбных блюд.'},
  parmesan:{area:'fridge',description:'Выдержанный сыр для ризотто и пасты.'},
  arborio:{area:'cupboard',description:'Рис арборио с крахмалом для кремового ризотто.'},
  broth:{area:'cupboard',description:'Упакованный овощной бульон для постепенного добавления в ризотто.'},
  salmon:{area:'fridge',description:'Охлаждённое филе лосося для запекания.'},
  lemon:{area:'fridge',description:'Лимоны для рыбы и морепродуктов.'},
  herbs:{area:'fridge',description:'Свежий укроп для нежной рыбы.'},
  shrimp:{area:'fridge',description:'Очищенные креветки для пасты.'},
  duck:{area:'fridge',description:'Утиная грудка с кожей для обжаривания и соуса.'},
  orange:{area:'fridge',description:'Апельсины для фруктового соуса к утке.'},
  honey:{area:'cupboard',description:'Мёд для глазури и апельсинового соуса.'},
  peppercorn:{area:'cupboard',description:'Горошины чёрного перца для перечного соуса.'},
  gelatin:{area:'cupboard',description:'Пищевой желатин для застывания панна-котты.'},
  berries:{area:'fridge',description:'Замороженные ягоды для десертов и соусов.'},
  vanilla:{area:'cupboard',description:'Ваниль для сливочных десертов.'},
  lamb:{area:'fridge',description:'Каре ягнёнка для запекания с травами.'},
  rosemary:{area:'fridge',description:'Свежий розмарин для мяса.'},
  puffPastry:{area:'fridge',description:'Готовое слоёное тесто для говядины Веллингтон.'},
  dijonMustard:{area:'fridge',description:'Дижонская горчица для говядины Веллингтон.'},
  seaBass:{area:'fridge',description:'Охлаждённое филе сибаса.'},
  saffron:{area:'cupboard',description:'Шафран для насыщенного золотистого ризотто.'},
  marshmallow:{area:'cupboard',description:'Мягкий маршмеллоу для поджаривания на шпажках у костра. В упаковке 12 штук.'},
  darkChocolate:{area:'cupboard',description:'Тёмный шоколад для фондана с жидкой сердцевиной.'},
  beet:{"area":"fridge","description":"Свёкла для борща и винегрета."},
  cabbage:{"area":"fridge","description":"Свежая капуста для супов и голубцов."},
  bellPepper:{"area":"fridge","description":"Сладкий перец для салатов и фарширования."},
  feta:{"area":"fridge","description":"Рассольный сыр для греческого салата."},
  olives:{"area":"cupboard","description":"Маслины для салатов."},
  cottageCheese:{"area":"fridge","description":"Творог для домашних сырников."},
  cumin:{"area":"cupboard","description":"Ароматная зира для плова."},
};
export const TAKEOUT_DESCRIPTIONS: Record<TakeoutId,string> = {
  milkChocolate:"Молочный шоколад · готовый перекус, не требует приготовления.",
  assortedCandy:"Шоколадные конфеты · готовый перекус, не требует приготовления.",
  oatCookies:"Овсяное печенье · готовый перекус, не требует приготовления.",
  vanillaIceCream:"Ванильное мороженое · готовый перекус, не требует приготовления.",
  berryIceCream:"Ягодное мороженое · готовый перекус, не требует приготовления.",
  saltPopcorn:"Попкорн · готовый перекус, не требует приготовления.",
  crispyChips:"Картофельные чипсы · готовый перекус, не требует приготовления.",
  shawarma:'Горячая шаурма с соусом: быстро утоляет голод, но дома готовить дешевле.',
  burgerCombo:'Бургер и гарнир из доставки. Удобно после длинной смены.',
  pizzaCheese:'Сырная пицца на двоих — коробка занимает одно место в холодильнике.',
  pizzaPepperoni:'Пицца с пепперони на троих; дороже домашнего аналога.',
  pizzaBig:'Большая пицца для семейного вечера, четыре сытные порции.',
  rollsSmall:'Небольшая порция роллов на одного человека.',
  rollsSet:'Набор роллов на компанию, три порции в одной упаковке.',
  rollsPremium:'Большой праздничный сет роллов — дорогое удовольствие на четверых.',
};
export const RECIPE_DESCRIPTIONS: Record<RecipeId,string> = {
  blackTeaCup:"Чёрный чай · приготовь из запасов на кухне.",
  greenTeaCup:"Зелёный чай · приготовь из запасов на кухне.",
  fruitTeaCup:"Фруктовый чай · приготовь из запасов на кухне.",
  lemonHoneyTea:"Чай с лимоном и мёдом · приготовь из запасов на кухне.",
  hotChocolate:"Горячий шоколад · приготовь из запасов на кухне.",
  marshmallowCocoa:"Какао с маршмеллоу · приготовь из запасов на кухне.",
  bananaShake:"Банановый молочный коктейль · приготовь из запасов на кухне.",
  berrySmoothie:"Ягодный смузи · приготовь из запасов на кухне.",
  orangeJuice:"Свежевыжатый апельсиновый сок · приготовь из запасов на кухне.",
  mintLemonade:"Домашний лимонад с мятой · приготовь из запасов на кухне.",
  appleCharlotte:"Яблочная шарлотка · домашняя выпечка к чаю.",
  brownie:"Шоколадный брауни · домашняя выпечка к чаю.",
  berryCheesecake:"Ягодный чизкейк · домашняя выпечка к чаю.",
  butterCroissant:"Слоёные круассаны · домашняя выпечка к чаю.",
  omelette:'Обжарь взбитые яйца с молоком: быстрый завтрак на двоих.',
  toast:'Подрумянь хлеб с сыром, чтобы сделать тёплый перекус.',
  salad:'Нарежь овощи и смешай их — свежий лёгкий обед.',
  porridge:'Свари овсянку на молоке: домашний горячий завтрак.',
  chickenRice:'Приготовь курицу и подай с рисом и морковью.',
  sandwich:'Собери свежий сэндвич из хлеба, сыра и томатов.',
  pastaBolognese:'Потуши фарш с овощами и смешай с пастой.',
  friedPotatoes:'Обжарь картофель с луком до золотистой корочки.',
  chickenSoup:'Свари куриный суп: сразу три порции на семью.',
  pancakes:'Замеси тесто и выпеки три домашних блинчика.',
  easterBerryPancakes:'Выпеки блинчики, подай с ягодами и сливками. Только на Пасху.',
  easterHoneyPancakes:'Выпеки блинчики с яблочной начинкой, полей мёдом. Только на Пасху.',
  birthdayCake:'Приготовь бисквит, укрась сливками и ягодами. В дни рождения.',
  christmasApples:'Запеки яблоки с мёдом, сливочным маслом и ягодами. Только на Рождество.',
  buckwheatChicken:'Гречка с курицей — сытный обед из доступных продуктов.',
  beefStew:'Медленно туши говядину с картофелем и овощами.',
  homemadePizza:'Замеси основу и запеки пиццу с колбасой, сыром и томатами.',
  fruitSalad:'Смешай свежие фрукты со сметаной — лёгкий десерт.',
  pastaCheese:'Свари макароны и смешай их с маслом и сыром.',
  grillChicken:'Подрумянь курицу с луком на шампурах.',
  grillSteak:'Обжарь говядину на горячей решётке.',
  grillVegetables:'Запеки помидоры, морковь и лук на гриле.',
  grillBurgers:'Поджарь котлеты и собери бургеры с сыром и томатом.',
  lasagna:'Сначала потуши мясной соус с томатами и луком, затем собери слои пасты с молочным соусом и сыром и запеки.',
  mushroomRisotto:'Пассеруй лук и грибы, постепенно вливай горячий бульон в арборио, заверши сливочным маслом и пармезаном.',
  beefStroganoff:'Быстро обжарь тонкие кусочки говядины, отдельно прогрей грибы и лук, соедини со сметанным соусом.',
  salmonLemon:'Запеки филе лосося с маслом, лимоном и свежим укропом, не пересушивая рыбу.',
  creamyChicken:'Подрумянь курицу, обжарь грибы с чесноком и доведи мясо в сливочном соусе.',
  shrimpLinguine:'Отвари пасту, быстро обжарь креветки с чесноком, помидорами и лимоном, смешай непосредственно перед подачей.',
  duckOrange:'Вытопи жир из кожи утиной грудки, прожарь мясо и подай с апельсиново-медовым соусом.',
  pepperMedallions:'Обжарь говяжьи медальоны, приготовь сливочно-перечный соус и подай с картофелем.',
  pannaCotta:'Нагрей сливки с сахаром и ванилью, введи желатин, охлади до застывания и полей ягодным соусом.',
  cremeBrulee:'Запеки сливочно-яичный крем на водяной бане, охлади и карамелизуй сахарную корочку.',
  lambRosemary:'Обжарь каре ягнёнка, доведи с чесноком, маслом и розмарином, затем дай мясу отдохнуть.',
  beefWellington:'Обжарь говядину, приготовь грибную начинку, смажь горчицей, заверни в слоёное тесто и запеки.',
  lakeFriedFish:'Свежий семейный улов, обжаренный с картофелем и луком.',
  lakeUkha:'Наваристая уха из пойманной рыбы, овощей и зелени.',
  lakeBakedFish:'Пойманная рыба, запечённая с овощами и лимоном.',
  seaBassRisotto:'Подай нежное филе сибаса с рисом арборио, приготовленным на бульоне с шафраном и пармезаном.',
  chocolateFondant:'Замеси шоколадное тесто с яйцами и маслом, быстро выпеки с мягкой сердцевиной и подай с ягодами.',
  greekSalad:"Нарежь помидоры, огурец, сладкий перец и лук, добавь фету, маслины и масло.",
  syrniki:"Замеси творожную массу, сформируй сырники, обжарь и подай со сметаной.",
  vinaigrette:"Отвари свёклу, картофель и морковь, остуди, нарежь с огурцом и луком, заправь маслом.",
  chickenCutlets:"Измельчи курицу с луком, сформируй котлеты и обжарь. Отвари картофель и сделай пюре с молоком.",
  borscht:"Свари мясной бульон, отдельно потуши свёклу и овощи, добавь капусту и картофель. Подай со сметаной и зеленью.",
  beefPlov:"Обжарь мясо с луком и морковью, протуши с зирой, затем доведи рис с чесноком под крышкой.",
  stuffedPeppers:"Очисти перцы, наполни фаршем с рисом, потуши в томатно-сметанном соусе.",
  cabbageRolls:"Размягчи капустные листья, заверни начинку из фарша и риса, потуши в томатном соусе.",
};
export const HOME_OBJECT_DETAILS = {
  vanity:'Укладка, макияж, уход за кожей и парфюм.',
  kitchenWindow:'Шторы на кухонном окне. Можно открыть утром и закрыть вечером.',
  bookcase: 'Выбери произведение и почитай в свободном уютном месте.',
  officeChair: 'Место для отдыха и чтения рядом с книжной полкой.',
  sofa:'Общий диван — место отдыха, чтения, музыки и совместного кино. Помогает восстановить комфорт.',
  bed:'Двуспальная кровать для сна и отдыха. Персонажи могут занимать разные места.',
  desk:'Домашнее рабочее место для учёбы, компьютерных игр, заметок и планирования.',
  kitchen:'Кухня — готовь блюда из семейных запасов. Порции сначала появляются на столе: их можно съесть, убрать по одной либо выполнить бытовое действие «Убрать оставшуюся еду», чтобы перенести несколько порций с проверкой места в холодильнике, либо «Накрыть стол готовой едой» — подать две порции без дублирования еды.',
  kettle:'Чайник для приготовления чая. Заваривание требует запасов чая и занимает время.',
  coffeeMaker:'Растворимый кофе +10% или зерновой кофе на купленной кофемашине +15/20/25%. Одна порция на чашку, общий лимит 3 чашки в сутки на персонажа.' ,
  tv:'Телевизор для совместных передач, музыки и домашнего досуга.',
  table:'Общий стол для еды. Здесь можно съесть приготовленные порции и доставку.',
  toilet:'Восстанавливает потребность «Нужда».',
  shower:'Восстанавливает гигиену.',
  bathtub:'Дольше душа. Восстанавливает гигиену и комфорт.',
  basin:'Короткое умывание для гигиены.',
  wcBasin:'Компактная раковина для мытья рук.',
  grill:'Для любого блюда на мангале нужны продукты, 1 закладка древесного угля и 1 порция жидкости для розжига. Их можно купить в супермаркете или заказать с доставкой.',
  yardTable:'Домашняя лаунж-зона: блюда с гриля, чай, кофе и отдых.',
  pergola:'Тихий уголок сада. Можно сидеть и отдыхать на свежем воздухе.',
  delivery:'Магазин продуктов, готовых блюд и корма для питомцев. Покупки проверяются общим семейным бюджетом.',
} as const;
export function storageUsage(s:{pantry:Pantry;meals:CookedMeals;takeout:TakeoutStock;readyFood?:ReadyFoodBatch[]}):{fridge:number;cupboard:number} {
  let fridge=0,cupboard=0;
  for(const [id,p] of Object.entries(GROCERIES) as Array<[IngredientId,(typeof GROCERIES)[IngredientId]]>) {
    const count=s.pantry[id];
    const slots=Math.ceil(count/p.quantity);
    if(GROCERY_DETAILS[id].area==='fridge')fridge+=slots;
    else cupboard+=slots;
  }
  // Each prepared or delivered portion uses two cells; food left on the table
  // consumes table space instead. Backfill any pre-update stock without batches.
  const accountedMeals:Record<string,number>={};
  const accountedTakeout:Record<string,number>={};
  for (const batch of s.readyFood??[]) {
    const accounted=batch.kind==='meal'?accountedMeals:accountedTakeout;
    accounted[batch.item]=(accounted[batch.item]??0)+batch.portions;
    if(batch.storage==='fridge') fridge+=batch.portions*READY_FOOD_SLOTS;
  }
  for(const [id,count] of Object.entries(s.meals)) fridge+=Math.max(0,count-(accountedMeals[id]??0))*READY_FOOD_SLOTS;
  for(const [id,count] of Object.entries(s.takeout)) fridge+=Math.max(0,count-(accountedTakeout[id]??0))*READY_FOOD_SLOTS;
  return {fridge,cupboard};
}
export function storageCanFit(before:{pantry:Pantry;meals:CookedMeals;takeout:TakeoutStock;readyFood?:ReadyFoodBatch[]},
  after:{pantry:Pantry;meals:CookedMeals;takeout:TakeoutStock;readyFood?:ReadyFoodBatch[]}):{ok:true}|{ok:false;reason:string} {
  const old=storageUsage(before),next=storageUsage(after);
  if(next.fridge>FRIDGE_CAPACITY && next.fridge>old.fridge)
    return {ok:false,reason:'В холодильнике нет места: '+next.fridge+'/'+FRIDGE_CAPACITY+' ячеек'};
  if(next.cupboard>CUPBOARD_CAPACITY && next.cupboard>old.cupboard)
    return {ok:false,reason:'Кухонные полки заполнены: '+next.cupboard+'/'+CUPBOARD_CAPACITY+' ячеек'};
  const prevTable=readyFoodTableUsage(before),newTable=readyFoodTableUsage(after);
  if(newTable>TABLE_READY_CAPACITY && newTable>prevTable)
    return {ok:false,reason:'На столе недостаточно места для готовой еды: '+newTable+'/'+TABLE_READY_CAPACITY+' порций'};
  return {ok:true};
}
