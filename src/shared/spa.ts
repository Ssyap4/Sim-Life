import type {CharacterId,GameState} from './protocol';
export const SPA_PASSES={single:{name:'SPA · один гость',price:1800},pair:{name:'SPA · вдвоём',price:3200},package:{name:'SPA · пакет с массажем',price:4900}} as const;
export type SpaPass=keyof typeof SPA_PASSES;
export type SpaCommand={type:'spa_trip';pass:'pair'|'package'}|{type:'spa_program';program:SpaProgram;together?:boolean}|{type:'spa_program_cancel'};
export const SPA_ACTIVITIES={
 spaLocker:{name:'Переодеться',seconds:12,comfort:0,mood:0,energy:0,fun:0},
 spaShower:{name:'Принять душ',seconds:30,comfort:8,mood:5,energy:0,fun:0},
 spaPool:{name:'Поплавать в бассейне',seconds:55,comfort:15,mood:20,energy:-8,fun:25},
 spaJacuzzi:{name:'Отдохнуть в джакузи',seconds:40,comfort:35,mood:18,energy:5,fun:10},
 spaSauna:{name:'Посетить сауну',seconds:30,comfort:25,mood:15,energy:-5,fun:5},
 spaHammam:{name:'Отдохнуть в хамаме',seconds:40,comfort:30,mood:17,energy:-4,fun:8},
 spaSalt:{name:'Отдохнуть в солевой комнате',seconds:45,comfort:24,mood:15,energy:12,fun:8},
 spaLounge:{name:'Отдохнуть на лежаке',seconds:35,comfort:25,mood:10,energy:15,fun:5},
 spaTea:{name:'Травяной чай',seconds:24,comfort:10,mood:9,energy:3,fun:2},
 spaFruit:{name:'Фруктовая тарелка',seconds:28,comfort:8,mood:8,energy:2,fun:3},
 spaMassage:{name:'Профессиональный массаж',seconds:45,comfort:45,mood:25,energy:20,fun:5}
} as const;
export type SpaAction=keyof typeof SPA_ACTIVITIES;
export const SPA_DRY_LOOKS={vlad:'robeGrey',alina:'pajamaCream'} as const;
export function spaDryLook(s:Pick<GameState,'world'>,r:CharacterId,station?:string){return s.world.places[r]==='spa'&&s.world.spa?.[r]?.changed!==false&&!!s.world.spa?.[r]&&!!station&&/^(spa-tea|spa-fruit|spa-salt|spa-lounge-[va])$/.test(station)?SPA_DRY_LOOKS[r]:undefined;}
export const SPA_PROGRAMS={
 recovery:{name:'Восстановление после спорта',description:'Хамам, джакузи, массаж по пакету, солевая комната, душ, чай и фрукты.',actions:['spaHammam','spaJacuzzi','spaMassage','spaSalt','spaShower','spaTea','spaFruit']},
 calm:{name:'Глубокое расслабление',description:'Солевая комната, хамам, массаж по пакету, лежак, душ, чай и фрукты.',actions:['spaSalt','spaHammam','spaMassage','spaLounge','spaShower','spaTea','spaFruit']},
 romance:{name:'Романтический отдых',description:'Бассейн, джакузи, солевая комната, массаж по пакету, душ, чай и фрукты. Можно выбрать обоим.',actions:['spaPool','spaJacuzzi','spaSalt','spaMassage','spaShower','spaTea','spaFruit']}
} as const satisfies Record<string,{name:string;description:string;actions:readonly SpaAction[]}>;
export type SpaProgram=keyof typeof SPA_PROGRAMS;
export function isSpaProgram(v:unknown):v is SpaProgram{return typeof v==='string'&&Object.hasOwn(SPA_PROGRAMS,v);}
export function spaProgramSteps(s:GameState,r:CharacterId,p:SpaProgram):{action:SpaAction;station:string}[]{
 const v=s.world.spa?.[r];if(s.world.places[r]!=='spa'||!v)return [];
 const c=s.characters[r],suffix=r[0],actions:SpaAction[]=SPA_PROGRAMS[p].actions.filter(a=>!v.used.includes(a)&&(a!=='spaMassage'||v.pass==='package')&&(!['spaPool','spaHammam','spaSauna'].includes(a)||c.energy>=35&&c.hunger>=30));
 if(!actions.some(a=>a!=='spaShower'))return [];
 if(v.changed===false)actions.unshift('spaLocker');
 const stations:Record<SpaAction,string>={spaLocker:'spa-locker-'+suffix,spaShower:'spa-shower-'+suffix,spaPool:'spa-pool',spaJacuzzi:'spa-jacuzzi',spaSauna:'spa-sauna',spaLounge:'spa-lounge-'+suffix,spaMassage:'spa-massage-'+suffix,spaHammam:'spa-hammam',spaSalt:'spa-salt',spaTea:'spa-tea',spaFruit:'spa-fruit'};
 return actions.map(action=>({action,station:stations[action]}));
}
/** Match only mutually available procedures; neither partner is charged for a skipped stage. */
export function spaPairSteps(s:GameState,p:SpaProgram){
 const v=spaProgramSteps(s,'vlad',p),a=spaProgramSteps(s,'alina',p);
 if(v.some(x=>x.action==='spaLocker')!==a.some(x=>x.action==='spaLocker'))return [];
 return v.flatMap(x=>{const y=a.find(y=>y.action===x.action);return y?[{vlad:x,alina:y}]:[];});
}
export const isSpaAction=(v:unknown):v is SpaAction=>typeof v==='string'&&Object.hasOwn(SPA_ACTIVITIES,v);
export const SPA_MASSAGE_PRICE=1100;
export type SpaVisit={pass:SpaPass;used:SpaAction[];changed?:boolean;progress?:Partial<Record<SpaAction,number>>};
export type SpaState=Partial<Record<CharacterId,SpaVisit>>;
export function validSpa(v:unknown):v is SpaState{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 return Object.entries(v).every(([r,p])=>['vlad','alina'].includes(r)&&p&&Object.hasOwn(SPA_PASSES,p.pass)&&(p.changed===undefined||typeof p.changed==='boolean')&&Array.isArray(p.used)&&p.used.every(isSpaAction)&&new Set(p.used).size===p.used.length&&(p.progress===undefined||!!p.progress&&typeof p.progress==='object'&&!Array.isArray(p.progress)&&Object.entries(p.progress).every(([a,n])=>isSpaAction(a)&&a!=='spaLocker'&&!p.used.includes(a)&&typeof n==='number'&&Number.isFinite(n)&&n>0&&n<1)));
}
export function spaDenial(s:GameState,r:CharacterId,a:SpaAction):string|undefined{
 const visit=s.world.spa?.[r];
 if(s.world.places[r]!=='spa'||!visit)return 'Нужно оплатить посещение SPA';
 if(a==='spaLocker')return;
 if(a!=='spaLounge'&&a!=='spaMassage'&&a!=='spaShower'&&a!=='spaTea'&&a!=='spaFruit'&&visit.changed===false)return 'Сначала переоденься в раздевалке';
 if(visit.used.includes(a))return 'Эта процедура уже выполнена за визит';
 if(a==='spaMassage'&&visit.pass!=='package'&&!visit.progress?.[a]&&s.money<SPA_MASSAGE_PRICE)return 'Недостаточно денег';
 if(!visit.progress?.[a]&&(a==='spaPool'||a==='spaSauna'||a==='spaHammam')&&(s.characters[r].energy<20||s.characters[r].hunger<20))return 'Сначала поешь и отдохни';
}
export function spaProgress(s:GameState,r:CharacterId,a:SpaAction,fraction:number){
 const v=s.world.spa![r]!,c=s.characters[r],d=SPA_ACTIVITIES[a];
 const old=v.progress?.[a]??0,now=Math.max(old,Math.min(1,fraction)),delta=now-old;
 if(delta<=0||a==='spaLocker')return;
 for(const key of ['comfort','mood','energy','fun'] as const)c[key]=Math.max(0,Math.min(100,c[key]+d[key]*delta));
 const fatigue=s.world.fitness?.[r];const recovery=a==='spaMassage'?20:a==='spaHammam'?12:a==='spaSalt'?8:a==='spaLounge'?6:0;if(fatigue&&recovery)fatigue.fatigue=Math.max(0,fatigue.fatigue-recovery*delta);
 if(a==='spaTea'||a==='spaFruit')c.hunger=Math.min(100,c.hunger+(a==='spaTea'?3:18)*delta);
 if(a==='spaShower')c.hygiene=Math.min(100,c.hygiene+100*delta);
 if(now<1)(v.progress??={})[a]=now;else if(v.progress)delete v.progress[a];
}
export function finishSpa(s:GameState,r:CharacterId,a:SpaAction){
 const v=s.world.spa![r]!,c=s.characters[r];if(a==='spaLocker'){v.changed=v.changed===false;c.pose='idle';return;}spaProgress(s,r,a,1);v.used.push(a);if(a==='spaShower')c.hygiene=100;
 c.pose='idle';
}

/** Separate slow oval swim loops. Coordinates relative to the larger pool. */
export function spaSwimFrame(t:number,role:CharacterId){
 const side=role==='vlad'?-1:1,phase=t*.38+(side===1?Math.PI:0);
 const cx=side*1.70+.53*Math.sin(phase),cz=.96*Math.cos(phase);
 const yaw=Math.atan2(-.53*Math.cos(phase),.96*Math.sin(phase));
 return {x:cx+.77*Math.sin(yaw),z:cz+.77*Math.cos(yaw),y:.20,yaw};
}
