import type {Occasion} from './familyLife';
import type {RecipeId} from './food';
export type HolidayStepId='greeting'|'cook'|'meal'|'gift'|'moment';
export type HolidayStep={id:HolidayStepId;title:string;description:string;actions:readonly string[];recipes?:readonly RecipeId[]};
const greeting:HolidayStep={id:'greeting',title:'Поздравить друг друга',description:'Скажите тёплые слова и обнимитесь.',actions:['holidayWish','holidayGreeting124']};
const gift:HolidayStep={id:'gift',title:'Вручить подарок',description:'Выберите уже купленный подарок. Покупки отдельно, вручение бесплатно.',actions:[]};
const meal:HolidayStep={id:'meal',title:'Праздничный стол',description:'Разделите настоящий ужин, доставку или обед в кафе.',actions:['eat','takeout','cafeMeal','picnic','seaTogetherDinner','snowTogetherDinner','resortDiningTogether']};
const moment=(title:string,description:string,actions:readonly string[]):HolidayStep=>({id:'moment',title,description,actions});
const cooking=(title:string,description:string,recipes:readonly RecipeId[]):HolidayStep=>({id:'cook',title,description,actions:['cook'],recipes});
const birthday:readonly HolidayStep[]=[greeting,cooking('Приготовить именинный торт','Используйте продукты из запасов. Торт готовится на кухне и даёт четыре порции.',['birthdayCake']),gift,{...meal,title:'Разделить именинный торт',description:'Съешьте две настоящие порции приготовленного торта вместе.',actions:['eat'],recipes:['birthdayCake']},moment('Праздничный момент','Проведите время с именинником: танец, объятия или разговор.',['slowDance','cuddle','sofaTalk','holidayBirthday124'])];
const romantic:readonly HolidayStep[]=[greeting,gift,meal,moment('Особенный момент вдвоём','Танец, объятия, свидание или разговор о будущем.',['slowDance','cuddle','cafeDreams','cafeCompliment','seaTogetherSunset','holidayPromise124'])];
export const HOLIDAY_PLANS:Record<Occasion,readonly HolidayStep[]>={
 vladBirthday:birthday,alinaBirthday:birthday,anniversary:romantic,valentines:romantic,
 newYear:[greeting,meal,gift,moment('Планы на новый год','Вспомните хорошие моменты и загадайте желания на будущий год.',['holidayYear124','slowDance'])],
 christmas:[greeting,cooking('Приготовить рождественский десерт','Яблоки с мёдом и ягодами из домашних продуктов.',['christmasApples']),{...meal,title:'Рождественское угощение',description:'Разделите приготовленные яблоки за столом.',actions:['eat'],recipes:['christmasApples']},moment('Уютный вечер','Проведите время вместе за фильмом, музыкой или у камина.',['film','musicTogether','cuddle','snowTogetherFire'])],
 easter:[greeting,cooking('Испечь праздничные блинчики','Выберите блинчики с ягодами или с мёдом.',['easterBerryPancakes','easterHoneyPancakes']),{...meal,title:'Пасхальный завтрак',description:'Разделите две порции праздничных блинчиков.',actions:['eat'],recipes:['easterBerryPancakes','easterHoneyPancakes']},moment('Весенняя прогулка','Погуляйте рядом или отдохните во дворе.',['walk','yardRest','parkRest'])],
 spring:[greeting,gift,meal,moment('Весеннее свидание','Прогулка, танец или приятный комплимент.',['walk','slowDance','cafeCompliment','cuddle'])],
};
export type HolidayProgress={day:number;done:Partial<Record<HolidayStepId,number>>;finishedAt?:number};
export type HolidayProgressMap=Partial<Record<Occasion,HolidayProgress>>;
