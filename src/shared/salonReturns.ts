import type {GeneratedSalonClient} from './salonGenerated';
import type {SalonClientRecord} from './salon';
const habits={
 careful:{label:'Регулярный домашний уход',factor:.74,lines:['После прошлой встречи старалась придерживаться привычного ухода.','В этот раз получилось выделять больше времени на себя.','Мне удалось сохранить удобный домашний распорядок.']},
 ordinary:{label:'Обычный домашний уход',factor:1,lines:['Дома всё было примерно как обычно.','Старалась ухаживать за волосами, но не всегда получалось.','Придерживалась привычного распорядка.']},
 rushed:{label:'Нерегулярный домашний уход',factor:1.35,lines:['Последние дни были очень занятыми, времени на себя почти не было.','Не всегда успевала уделить внимание длине.','В этот раз домашний распорядок немного сбился.']}
} as const;
const rates={natural:.75,heat:1.35,colored:1.05,lightened:1.45,dry:1.20,mixed:1.55} satisfies Record<GeneratedSalonClient['history'],number>;
const events=[
 {id:'routine',min:4,loss:0,lines:['Ничего особенного не менялось, захотелось проверить результат.','Решила вернуться и поддержать привычный образ.']},
 {id:'busy',min:4,loss:2,lines:['На работе был аврал, на укладку оставалось совсем мало времени.','Было много дел, хочется снова привести себя в порядок.']},
 {id:'trip',min:7,loss:3,lines:['Недавно вернулась из поездки, привычный уход немного сбился.','В поездке не всегда получалось придерживаться распорядка.']},
 {id:'event',min:4,loss:0,lines:['Скоро семейный праздник, захотелось освежить внешний вид.','На выходных важная встреча, хочется выглядеть аккуратно.']},
 {id:'weather',min:5,loss:2,lines:['В последние дни привычная укладка держалась хуже.','После нескольких прогулок длина стала выглядеть менее аккуратно.']},
 {id:'color',min:7,loss:5,lines:['После прошлого визита обновляла привычный цвет, хочется оценить длину.','Недавно освежила оттенок, теперь хочу поддержать внешний вид.']}
] as const;
export type SalonReturnSituation=ReturnType<typeof generatedSalonReturn>;
export function generatedSalonReturn(p:GeneratedSalonClient,r:SalonClientRecord,at:number){
 const elapsed=Math.max(0,(at-r.last.at)/1440),days=Math.floor(elapsed);
 const habit=habits[(['careful','ordinary','rushed'] as const)[((Math.imul(p.serial,17)>>>0)%3)]];
 const hash=Math.imul(p.serial,0x9e3779b1)^Math.imul(r.visits,0x85ebca6b);
 const eligible=events.filter(e=>e.id!=='color'||['colored','lightened','mixed'].includes(p.history));
 const event=eligible[(hash>>>0)%eligible.length],occurred=days>=event.min;
 const floor=Math.min(r.last.after,Math.max(15,p.before-8));
 // Diminishing loss tends to an individual baseline; no daily state mutations.
 const rate=rates[p.history]*habit.factor*(r.last.quality>=90?.82:r.last.quality<75?1.18:1);
 const retain=Math.exp(-rate*Math.max(0,elapsed-1)/16);
 const before=Math.max(15,Math.min(r.last.after,Math.round(floor+(r.last.after-floor)*retain-(occurred?event.loss:0))));
 const habitLine=habit.lines[(hash>>>4)%habit.lines.length];
 const eventLine=occurred?event.lines[(hash>>>8)%event.lines.length]:'Пока всё шло в привычном режиме.';
 const feedback=r.last.quality<75?'В прошлый раз результат немного отличался от моих ожиданий.':before>=r.last.after-5?'После прошлой встречи внешний вид хорошо сохранялся.':before>=r.last.after-15?'Сначала результат радовал, со временем эффект стал менее заметен.':'После прошлой встречи прошло достаточно времени, внешний вид заметно изменился.';
 return {before,days,habit:habit.label,event:occurred?event.id:'none',prompt:[feedback,habitLine,eventLine].join(' ')};
}
export function generatedSalonReturnDays(p:GeneratedSalonClient,r:SalonClientRecord){
 if(r.last.quality<75)return 3;
 // Keep the existing minimum three-day gap; suggest a follow-up when the
 // projected score has dropped enough, rather than a fixed universal date.
 const threshold=Math.max(p.before,r.last.after-(r.last.after<65?8:12));
 for(let d=3;d<=12;d++)if(generatedSalonReturn(p,r,r.last.at+d*1440).before<=threshold)return d;
 return 12;
}
