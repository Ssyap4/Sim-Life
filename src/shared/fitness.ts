import type {CharacterId,GameState,TimedCommand} from './protocol';
import {gameMinutes} from './life';
export const FITNESS_PASSES={
  single:{name:'Разовое посещение',price:800,days:1},
  ten:{name:'Абонемент на 10 дней',price:4900,days:10},
  month:{name:'Абонемент на 30 дней',price:11900,days:30},
  family:{name:'Семейный на 30 дней',price:19900,days:30},
} as const;
export type FitnessPass=keyof typeof FITNESS_PASSES;
export const FITNESS_COACH_PASSES={
 strength:{name:'Персональный тренер · Сила',price:11900,days:10,description:'Силовая работа на ноги, спину и грудь'},
 endurance:{name:'Персональный тренер · Выносливость',price:10900,days:10,description:'Кардио, дыхание и темп'},
 agility:{name:'Персональный тренер · Ловкость',price:10900,days:10,description:'Координация движений, степпер и гибкость'},
 balanced:{name:'Персональный тренер · Всё тело',price:12900,days:10,description:'Силовая нагрузка, кардио и растяжка'}
} as const;
export type FitnessCoachId=keyof typeof FITNESS_COACH_PASSES;
export type FitnessCoachStage='fitnessWarmup'|'fitnessCooldown'|'fitnessCoachWater';
export function isFitnessCoachStage(action:unknown):action is FitnessCoachStage{return action==='fitnessWarmup'||action==='fitnessCooldown'||action==='fitnessCoachWater';}
export function fitnessCoachExerciseBudget(s:GameState,role:CharacterId,exercises:readonly string[],facility:(id:string)=>string|undefined):string[]{let {energy,hunger}=s.characters[role],fatigue=fitnessProfile(s,role).fatigue;const chosen:string[]=[];for(const id of exercises){const e=fitnessExercise(facility(id));if(!e||energy<30||hunger<29||fatigue+e.fatigue>82)break;chosen.push(id);energy-=e.fatigue*.8+2+2;hunger-=e.fatigue*.45+2+1;fatigue+=e.fatigue;}return chosen;}
export function isFitnessCoachId(id:unknown):id is FitnessCoachId{return typeof id==='string'&&Object.hasOwn(FITNESS_COACH_PASSES,id);}
export type FitnessVisitReport={day:number;focus:FitnessCoachId;planned:number;exercises:string[];xp:number;formGain:number;fatigueBefore:number;fatigueAfter:number;sauna:boolean;complete:boolean};
export type FitnessProfile={until:number;coachReport?:FitnessVisitReport;coach?:{focus:FitnessCoachId;until:number;startedDay?:number};booking?:number;ticket?:boolean;visit?:boolean;fatigue:number;saunaDay:number;stats?:FitnessStats;lastTrainingDay?:number;trainingDay?:number;dailyGain?:number;workouts?:number;history?:{day:number;facility:string}[]};
export type FitnessState=Record<CharacterId,FitnessProfile>;
export type FitnessCommand={type:'fitness_pass';pass:FitnessPass;expectedMoney?:number}|{type:'fitness_coach_pass';focus:FitnessCoachId;expectedMoney?:number}|{type:'fitness_book';at:number}|{type:'fitness_cancel'}|{type:'fitness_program';program:FitnessProgramId}|{type:'fitness_trip'};
export const initialFitness=():FitnessState=>({vlad:{until:0,fatigue:0,saunaDay:0},alina:{until:0,fatigue:0,saunaDay:0}});
export function fitnessProfile(s:GameState,r:CharacterId){return s.world.fitness?.[r]??initialFitness()[r]}
export const fitnessAccess=(s:GameState,r:CharacterId)=>fitnessProfile(s,r).until>gameMinutes(s.clock)||!!fitnessProfile(s,r).visit&&s.world.places[r]==='fitness';
export const SAUNA_PRICE=500;
export function fitnessSaunaPrice(s:GameState,r:CharacterId){return activeFitnessCoach(s,r)?0:SAUNA_PRICE;}
export function fitnessSaunaReady(s:GameState,r:CharacterId){const c=s.characters[r];return fitnessAccess(s,r)&&fitnessProfile(s,r).saunaDay!==s.clock.day&&c.energy>=20&&c.hunger>=20;}
export function fitnessCoachSaunaReady(s:GameState,r:CharacterId){return !!activeFitnessCoach(s,r)&&fitnessSaunaReady(s,r)&&s.characters[r].energy>=30&&s.characters[r].hunger>=25;}
export function activeFitnessCoach(s:GameState,r:CharacterId){const c=fitnessProfile(s,r).coach;return c&&c.until>gameMinutes(s.clock)?c:undefined;}
export function fitnessCoachStatus(s:GameState,r:CharacterId):string{const coach=activeFitnessCoach(s,r),p=fitnessProfile(s,r),c=s.characters[r];if(!coach)return 'Нет персонального абонемента';if(coach.startedDay===s.clock.day)return p.coachReport?.complete?'Сегодняшняя программа завершена':'Сегодняшняя программа уже начата';if(c.energy<45)return 'Нужен отдых · энергия от 45%';if(c.hunger<40)return 'Нужно поесть · сытость от 40%';if(p.fatigue>55)return 'Мышцам нужен отдых · усталость не выше 55%';return s.world.places[r]==='fitness'?'Готов к автоматическому старту':'Начнётся автоматически при посещении клуба';}
export function fitnessCoachReady(s:GameState,r:CharacterId){const coach=activeFitnessCoach(s,r),p=fitnessProfile(s,r),c=s.characters[r];return !!coach&&coach.startedDay!==s.clock.day&&s.world.places[r]==='fitness'&&fitnessAccess(s,r)&&c.energy>=45&&c.hunger>=40&&p.fatigue<=55;}
// Each slot has interchangeable exercises; choose unoccupied equipment before committing.
const COACH_ROUTES:Record<FitnessCoachId,readonly (readonly string[])[]>={
 strength:[['fitness-legpress','fitness-legextension','fitness-legcurl'],['fitness-chestpress','fitness-dumbbells'],['fitness-latpull','fitness-seatedrow']],
 endurance:[['fitness-treadmill-a','fitness-treadmill-b'],['fitness-bike','fitness-elliptical'],['fitness-rower','fitness-stepper']],
 agility:[['fitness-bike','fitness-elliptical'],['fitness-stepper','fitness-rower'],['fitness-mat-a','fitness-mat-b']],
 balanced:[['fitness-treadmill-a','fitness-treadmill-b'],['fitness-legpress','fitness-legextension','fitness-chestpress'],['fitness-mat-a','fitness-mat-b']]
};
export function fitnessCoachStations(focus:FitnessCoachId,role:CharacterId,busy:ReadonlySet<string>=new Set(),visit=0,level=0):string[]{const chosen:string[]=[];for(const [i,slot] of COACH_ROUTES[focus].entries()){let candidates=role==='alina'?[...slot].reverse():[...slot];if(visit>0){const offset=(visit+i)%candidates.length;candidates=[...candidates.slice(offset),...candidates.slice(0,offset)];}if(level>=4&&visit%3===2&&focus==='strength'&&i===2)candidates.unshift('fitness-crossover');const id=candidates.find(id=>!busy.has(id)&&!chosen.includes(id));if(!id)return [];chosen.push(id);}return chosen;}
export function beginFitnessReport(s:GameState,r:CharacterId,focus:FitnessCoachId,planned:number){const p=fitnessProfile(s,r);p.coachReport={day:s.clock.day,focus,planned,exercises:[],xp:0,formGain:0,fatigueBefore:p.fatigue,fatigueAfter:p.fatigue,sauna:false,complete:false};}
export function recordFitnessReport(before:GameState,after:GameState,r:CharacterId,action:string,facility?:string){const p=fitnessProfile(after,r),report=p.coachReport;if(!report||report.complete)return;report.fatigueAfter=p.fatigue;if(action==='fitnessTrain'&&facility&&fitnessExercise(facility)&&report.exercises.length<report.planned){report.exercises.push(facility);report.xp+=Math.max(0,after.education.characters[r].xp.fitness-before.education.characters[r].xp.fitness);report.formGain+=Math.max(0,fitnessForm(after,r)-fitnessForm(before,r));}if(action==='fitnessSauna')report.sauna=true;if(action==='fitnessShower')report.complete=true;}
export function validFitness(v:unknown):v is FitnessState{
  if(!v||typeof v!=='object')return false;
  const state=v as FitnessState;
  const integer=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
  return (['vlad','alina'] as const).every(r=>{const p=state[r];return !!p&&integer(p.until)&&integer(p.saunaDay)&&(p.coachReport===undefined||validFitnessReport(p.coachReport))&&(p.coach===undefined||!!p.coach&&isFitnessCoachId(p.coach.focus)&&integer(p.coach.until)&&p.coach.until<=p.until&&(p.coach.startedDay===undefined||integer(p.coach.startedDay)))&&(p.ticket===undefined||typeof p.ticket==='boolean')&&(p.visit===undefined||typeof p.visit==='boolean')&&typeof p.fatigue==='number'&&Number.isFinite(p.fatigue)&&p.fatigue>=0&&p.fatigue<=100&&(p.booking===undefined||integer(p.booking))&&(p.lastTrainingDay===undefined||integer(p.lastTrainingDay))&&(p.trainingDay===undefined||integer(p.trainingDay))&&(p.dailyGain===undefined||Number.isFinite(p.dailyGain)&&p.dailyGain>=0&&p.dailyGain<=8)&&(p.workouts===undefined||integer(p.workouts))&&(p.history===undefined||Array.isArray(p.history)&&p.history.length<=8&&p.history.every(h=>h&&integer(h.day)&&!!fitnessExercise(h.facility)))&&(p.stats===undefined||(['strength','endurance','flexibility','recovery'] as const).every(k=>Number.isFinite(p.stats![k])&&p.stats![k]>=0&&p.stats![k]<=100))});
}
function validFitnessReport(v:FitnessVisitReport){return !!v&&Number.isSafeInteger(v.day)&&v.day>=0&&isFitnessCoachId(v.focus)&&Number.isSafeInteger(v.planned)&&v.planned>=1&&v.planned<=3&&Array.isArray(v.exercises)&&v.exercises.length<=v.planned&&v.exercises.every(e=>!!fitnessExercise(e))&&Number.isFinite(v.xp)&&v.xp>=0&&Number.isFinite(v.formGain)&&v.formGain>=0&&[v.fatigueBefore,v.fatigueAfter].every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&typeof v.sauna==='boolean'&&typeof v.complete==='boolean';}
export function fitnessBookingSlots(now:number){
  const start=Math.floor(now/60)*60+60;
  return Array.from({length:48},(_,i)=>start+i*60).filter(t=>t%1440>=7*60&&t%1440<=21*60);
}

export type FitnessAxis='strength'|'endurance'|'flexibility'|'recovery';
export type FitnessStats=Record<FitnessAxis,number>;
export const emptyFitnessStats=():FitnessStats=>({strength:0,endurance:0,flexibility:0,recovery:0});
export function fitnessStats(s:GameState,r:CharacterId):FitnessStats{return fitnessProfile(s,r).stats??emptyFitnessStats()}
export const fitnessForm=(s:GameState,r:CharacterId)=>Object.values(fitnessStats(s,r)).reduce((a,b)=>a+b,0)/4;
export type FitnessMotion='gymRun'|'gymCycle'|'gymRow'|'gymPress'|'gymPull'|'gymSquat'|'gymCurl'|'gymStretch'|'gymWarmup'|'gymCooldown'|'gymStep'|'gymLeg';
type Exercise={name:string;minutes:number;axis:FitnessAxis;motion:FitnessMotion;fatigue:number;minLevel:number};
export const FITNESS_EXERCISES:Record<string,Exercise>={
 treadmill:{name:'Бег на дорожке',minutes:15,axis:'endurance',motion:'gymRun',fatigue:14,minLevel:0},
 bike:{name:'Велотренировка',minutes:12,axis:'endurance',motion:'gymCycle',fatigue:11,minLevel:0},
 elliptical:{name:'Эллиптическая тренировка',minutes:12,axis:'endurance',motion:'gymStep',fatigue:12,minLevel:0},
 stepper:{name:'Степпер',minutes:10,axis:'endurance',motion:'gymStep',fatigue:11,minLevel:0},
 rower:{name:'Гребля',minutes:12,axis:'endurance',motion:'gymRow',fatigue:13,minLevel:0},
 legpress:{name:'Жим ногами',minutes:12,axis:'strength',motion:'gymLeg',fatigue:15,minLevel:0},
 latpull:{name:'Вертикальная тяга',minutes:10,axis:'strength',motion:'gymPull',fatigue:12,minLevel:0},
 seatedrow:{name:'Горизонтальная тяга',minutes:10,axis:'strength',motion:'gymRow',fatigue:12,minLevel:0},
 chestpress:{name:'Жим от груди',minutes:10,axis:'strength',motion:'gymPress',fatigue:13,minLevel:0},
 legextension:{name:'Разгибание ног',minutes:8,axis:'strength',motion:'gymLeg',fatigue:10,minLevel:0},
 legcurl:{name:'Сгибание ног',minutes:8,axis:'strength',motion:'gymLeg',fatigue:10,minLevel:0},
 crossover:{name:'Тяга в кроссовере',minutes:12,axis:'strength',motion:'gymPull',fatigue:15,minLevel:2},
 rack:{name:'Приседания со штангой',minutes:12,axis:'strength',motion:'gymSquat',fatigue:16,minLevel:2},
 bench:{name:'Жим штанги',minutes:12,axis:'strength',motion:'gymPress',fatigue:15,minLevel:2},
 dumbbells:{name:'Упражнения с гантелями',minutes:10,axis:'strength',motion:'gymCurl',fatigue:11,minLevel:0},
 mat:{name:'Йога и растяжка',minutes:15,axis:'flexibility',motion:'gymStretch',fatigue:3,minLevel:0},
};
export function fitnessExercise(facility:unknown):Exercise|undefined{return typeof facility==='string'&&Object.hasOwn(FITNESS_EXERCISES,facility)?FITNESS_EXERCISES[facility]:undefined}
export function fitnessBonuses(s:GameState,r:CharacterId){
 const a=fitnessStats(s,r);
 return {energyDrain:1-.25*a.endurance/100,comfortDrain:1-.25*a.flexibility/100,moodDrain:1-.20*fitnessForm(s,r)/100,sleepGain:1+.30*a.recovery/100,physicalSpeed:1+.20*a.strength/100};
}
export function fitnessTaskSpeed(s:GameState,r:CharacterId,c:TimedCommand){
 return c.type==='clean_room'||c.type==='act'&&['bedMake','kitchenTidy','kitchenDishes','kitchenWash'].includes(c.actionId)||c.type==='furniture_use'&&['bedMake','kitchenTidy','kitchenDishes','kitchenWash','tidy'].includes(c.action)?fitnessBonuses(s,r).physicalSpeed:1;
}
export function advanceFitness(s:GameState,role:CharacterId,minutes:number,oldDay:number){
 const p=s.world.fitness?.[role];if(!p)return;
 p.fatigue=Math.max(0,Math.round((p.fatigue-minutes/60*2)*100)/100);
 if(p.stats&&p.lastTrainingDay!==undefined){
  const days=Math.max(0,s.clock.day-Math.max(oldDay,p.lastTrainingDay+5));
  if(days)for(const axis of Object.keys(p.stats) as FitnessAxis[])p.stats[axis]=Math.max(0,p.stats[axis]-days);
 }
}

export const FITNESS_PROGRAMS={
 cardio:{name:'Лёгкое кардио',stations:['fitness-treadmill-a','fitness-bike','fitness-elliptical']},
 full:{name:'Всё тело',stations:['fitness-treadmill-a','fitness-legpress','fitness-chestpress']},
 legs:{name:'Ноги и ягодицы',stations:['fitness-bike','fitness-legpress','fitness-legcurl']},
 back:{name:'Спина и плечи',stations:['fitness-latpull','fitness-seatedrow','fitness-dumbbells']},
 arms:{name:'Грудь и руки',stations:['fitness-chestpress','fitness-dumbbells','fitness-mat-a']},
 stretch:{name:'Йога и растяжка',stations:['fitness-mat-a','fitness-mat-b']},
 intensive:{name:'Интенсивное кардио',stations:['fitness-treadmill-b','fitness-rower','fitness-stepper']},
} as const;
export type FitnessProgramId=keyof typeof FITNESS_PROGRAMS;
export function fitnessProgram(id:unknown){return typeof id==='string'&&Object.hasOwn(FITNESS_PROGRAMS,id)?FITNESS_PROGRAMS[id as FitnessProgramId]:undefined}

export const FITNESS_BAR={
 fitnessWater:{name:'Вода',price:90,hunger:3,energy:3,fatigue:2},
 fitnessIsotonic:{name:'Изотоник',price:190,hunger:5,energy:6,fatigue:5},
 fitnessShake:{name:'Протеиновый коктейль',price:320,hunger:25,energy:4,fatigue:8},
 fitnessSmoothie:{name:'Фруктовый смузи',price:290,hunger:22,energy:5,fatigue:4},
 fitnessSnack:{name:'Протеиновый батончик',price:180,hunger:20,energy:2,fatigue:3},
 fitnessMeal:{name:'Спортивный обед',price:690,hunger:75,energy:5,fatigue:6},
} as const;
export type FitnessBarAction=keyof typeof FITNESS_BAR;
export function fitnessBarItem(action:unknown){return typeof action==='string'&&Object.hasOwn(FITNESS_BAR,action)?FITNESS_BAR[action as FitnessBarAction]:undefined}
export function fitnessCareRole(facility:string){return facility.endsWith('-v')?'vlad':facility.endsWith('-a')?'alina':undefined}
export function fitnessCareAction(facility:string){return facility.startsWith('locker-')?'fitnessLocker':facility.startsWith('shower-')?'fitnessShower':facility.startsWith('toilet-')?'fitnessToilet':undefined}

/** No silent extension or overlapping base passes. Existing paid access is retained. */
export function fitnessPassDenial(s:GameState,r:CharacterId,pass:FitnessPass):string|undefined{
 const owners:CharacterId[]=pass==='family'?['vlad','alina']:[r];
 for(const owner of owners){const p=fitnessProfile(s,owner);if(fitnessAccess(s,owner)||p.ticket)return pass==='family'?'У одного из персонажей уже есть оплаченный вход. Семейный тариф доступен после окончания обоих.':'Вход уже оплачен. Новый абонемент доступен после окончания текущего.';}
}
