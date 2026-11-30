import {workContext,WORK_BREAKS,WORK_MEAL_PRICE,type WorkBreakEvent,type WorkBreakKind} from '../src/shared/workContext';
import type {GameState,CharacterId} from '../src/shared/protocol';
import {gameMinutes,VITAL_NEEDS,type VitalNeed} from '../src/shared/life';
import {activeReward} from '../src/shared/happiness';
import {fitnessBonuses} from '../src/shared/fitness';
import {addLedger} from '../src/shared/economy';
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n*1e6)/1e6));
/** Abstract off-site breaks: no teleport, task cancellation, wage change or reward farming. */
export function advanceExternalWork(state:GameState,source:GameState,minutes:number,online:readonly CharacterId[],drain:Record<VitalNeed,number>,events:WorkBreakEvent[]):Set<CharacterId>{
 const handled=new Set<CharacterId>();
 if(!online.length)return handled;
 const roles=(['vlad','alina'] as const).filter(role=>workContext(source,role)?.away);
 if(!roles.length)return handled;
 const endClock=state.clock,first=gameMinutes(source.clock),last=first+minutes;
 const workers=roles.map(role=>({role,work:workContext(state,role)!,bonus:fitnessBonuses(state,role)}));
 for(const {role} of workers)handled.add(role);
 for(let t=first+1;t<=last;t++){
  state.clock={day:Math.floor(t/1440)+1,minute:t%1440};
  for(const {role,work,bonus} of workers){
   const {shift}=work,person=state.characters[role],working=t>shift.startedAt&&t<=shift.endsAt;
   if(!working&&!online.includes(role))continue;
   const care=working?(shift.workCare??={minutes:0,meals:0}):shift.workCare;
   const charge=working&&care&&care.minutes<work.minutes;
   for(const need of VITAL_NEEDS){
    if(state.needsFrozen||activeReward(source,role,need)>=t){person[need]=100;continue;}
    const extra=charge&&(need==='energy'||need==='hunger'||need==='hygiene')?work[need]/work.minutes:0;
    const ordinary=drain[need]/60*(need==='energy'?bonus.energyDrain:need==='comfort'?bonus.comfortDrain:1);
    person[need]=clamp(person[need]-ordinary-extra);
   }
   if(!working||!care)continue;
   if(charge)care.minutes++;
   if(state.needsFrozen){delete care.active;continue;}
   if(care.active&&t>=care.active.until){
    const kind=care.active.kind;delete care.active;
    if(kind==='meal'&&(state.money<WORK_MEAL_PRICE||activeReward(source,role,'hunger')>=t))continue;
    const gain=(n:VitalNeed,amount:number)=>{person[n]=clamp(person[n]+amount);};
    let price=0;
    if(kind==='toilet'){person.bladder=100;gain('hygiene',5);}
    if(kind==='rest'){care.lastRestAt=t;gain('energy',8);gain('comfort',10);gain('fun',5);gain('social',4);gain('hygiene',3);}
    if(kind==='meal'){care.meals++;care.lastMealAt=t;price=WORK_MEAL_PRICE;state.money-=price;addLedger(state,role,'expense','takeout',price,'Обед на работе · '+work.label);gain('hunger',38);gain('comfort',6);gain('fun',3);gain('social',3);}
    care.last={kind,at:t,price};
    events.push({role,kind,price,message:WORK_BREAKS[kind].icon+' '+WORK_BREAKS[kind].label+' · '+work.label+(price?' · −'+price+' ₽':'')});
   }
   if(care.active)continue;
   const elapsed=t-shift.startedAt,remaining=shift.endsAt-t;
   const busy=work.busy||('quests'in shift&&!!shift.quests?.some(q=>!q.result&&q.at<=t&&t<q.until));
   let kind:WorkBreakKind|undefined;
   // Critical toilet care takes priority; other breaks wait for a gap in office duties.
   if(person.bladder<=50&&(!busy||person.bladder<=25))kind='toilet';
   else if(!busy&&person.hunger<=65&&(elapsed>=180||person.hunger<=35)&&care.meals<(shift.endsAt-shift.startedAt>=600?2:1)&&(care.lastMealAt!==undefined||elapsed>=120||person.hunger<=35&&elapsed>=15)&&(!care.lastMealAt||t-care.lastMealAt>=240)&&state.money>=WORK_MEAL_PRICE)kind='meal';
   else if(!busy&&elapsed>=90&&t-(care.lastRestAt??shift.startedAt)>=150&&(person.energy<=75||person.comfort<=70||person.fun<=65||person.hygiene<=65))kind='rest';
   if(kind&&remaining>=WORK_BREAKS[kind].duration)care.active={kind,until:t+WORK_BREAKS[kind].duration};
  }
 }
 state.clock=endClock;
 return handled;
}
