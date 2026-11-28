import type {CustomGenre,Product,Products,ProductId} from './ownProducts';
import {customProductRef} from './ownProducts';

// Calendar-driven, deterministic external market: no rerolling by reopening a menu.
const genres:CustomGenre[]=['sim','strategy','racing','adventure','puzzle','coop','utility','finance','learning','social'];
const demand=[.65,.85,1,1.18,1.4] as const;
const competitors=[.76,.88,1] as const;
export type LaunchMarket={audience:number;crowding:number;seriesBonus?:number};
export function genreMarket(genre:CustomGenre,day:number){
 const index=genres.indexOf(genre),week=Math.floor(day/7);
 const demandIndex=((week*2+index*7+Math.floor(week/4))%5+5)%5;
 const competitionIndex=((week+index*2+Math.floor(week/5))%3+3)%3;
 return {demand:demand[demandIndex],competition:competitors[competitionIndex],trend:['Низкий','Слабый','Обычный','Высокий','Ажиотаж'][demandIndex],rivals:['Высокая','Средняя','Низкая'][competitionIndex],nextDay:(week+1)*7};
}
export function studioAudience(products:Products|undefined){
 let fans=0;
 for(const p of Object.values(products??{}))if(p&&p.version>0)fans+=Math.floor(p.sales*Math.max(0,p.quality-65)/100);
 return Math.min(100000000,fans);
}
export function launchMarket(products:Products|undefined,id:ProductId,day:number):LaunchMarket{
 const genre=customProductRef(id)?.genre;
 let recent=0;
 for(const [key,p] of Object.entries(products??{}))if(key!==id&&p&&p.version>0&&customProductRef(key)?.genre===genre&&day-Math.floor(p.publishedAt/1440)<14&&day>=Math.floor(p.publishedAt/1440))recent++;
 const previous=products?.[id]?.predecessor,prior=previous?products?.[previous]:undefined;
 const seriesBonus=prior?Math.round(Math.min(20,Math.max(-15,(prior.quality-75)/2+Math.min(10,prior.sales/10)))):undefined;
 return {audience:studioAudience(products),crowding:Math.min(4,recent),...(seriesBonus===undefined?{}:{seriesBonus})};
}
export function marketMultiplier(id:ProductId,p:Product,day:number){
 const c=customProductRef(id);if(!c)return 1;
 const m=genreMarket(c.genre,day),launch=p.launchMarket;
 const audience=1+Math.min(.25,Math.log2(1+(launch?.audience??0)/30)*.055);
 return m.demand*m.competition*audience*(1-.12*(launch?.crowding??0))*(1+(launch?.seriesBonus??0)/100);
}
export function validLaunchMarket(value:unknown){
 if(!value||typeof value!=='object')return false;
 const m=value as LaunchMarket;
 return Number.isSafeInteger(m.audience)&&m.audience>=0&&m.audience<=100000000&&Number.isInteger(m.crowding)&&m.crowding>=0&&m.crowding<=4&&(m.seriesBonus===undefined||Number.isInteger(m.seriesBonus)&&m.seriesBonus>=-15&&m.seriesBonus<=20);
}
export function releaseResult(p:Product,day:number){
 if(p.version===0)return 'До релиза';
 const days=day-Math.floor(p.publishedAt/1440);
 if(p.revenue>=p.invested*1.5)return 'Коммерческий успех';
 if(p.revenue>=p.invested)return 'Окупился';
 if(p.status==='retired'||days>=19&&day-Math.floor(p.lastUpdateAt/1440)>=19)return 'Не окупился';
 return 'Набирает аудиторию';
}
