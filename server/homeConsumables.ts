import {GROCERIES} from '../src/shared/food';
import {consumableTarget,homeAlcoholCount,isCigarette,isHomeAlcohol,isConsumableSeat,type HomeConsumableCommand} from '../src/shared/homeConsumables';
import {gameMinutes} from '../src/shared/life';
import {floorFor,placeObstacles} from '../src/shared/locations';
import {planWalk,pointIsClear} from '../src/game/navigation';
import type {CharacterId,GameState} from '../src/shared/protocol';
export function finishHomeConsumable(source:GameState,role:CharacterId,command:HomeConsumableCommand){
 const {item,seated}=command,smoke=isCigarette(item);
 const fail=(reason:string)=>({ok:false as const,reason});
 if(source.world.places[role]!=='home'||(!smoke&&!isHomeAlcohol(item))||typeof seated!=='boolean')return fail('Действие доступно дома');
 if(smoke&&role!=='vlad')return fail('Это личная привычка Влада');
 if((source.pantry[item]??0)<1)return fail('Запасы закончились');
 if(!smoke&&homeAlcoholCount(source,role)>=3)return fail('На сегодня достаточно алкоголя');
 const seat=command.seat??'yardTable';
 if(!isConsumableSeat(seat)||seat!=='yardTable'&&(smoke||!seated||source.furnishing.soldFixtures?.includes(seat)))return fail('Это место отдыха недоступно');
 const target=consumableTarget(role,seated,seat);
 const obstacles=placeObstacles('home',source.furnishing,undefined,source.garden?.installed),floor=floorFor('home');
 if(!pointIsClear(target,obstacles,floor)||!planWalk(source.characters[role],target,obstacles,floor))return fail('Нет свободного подхода к месту отдыха');
 const state=structuredClone(source),person=state.characters[role];state.pantry[item]--;
 Object.assign(person,target,{pose:'idle'});
 if(smoke){state.lastCigaretteAt=gameMinutes(state.clock);person.hygiene=Math.max(0,person.hygiene-3);}
 else{(state.dailyAlcohol??={})[role]={day:state.clock.day,count:homeAlcoholCount(source,role)+1};person.energy=Math.max(0,person.energy-5);person.mood=Math.min(100,person.mood+18);person.comfort=Math.min(100,person.comfort+10);}
 state.revision++;return {ok:true as const,state,message:(smoke?'Выкурена 1 сигарета':'Выпита 1 порция')+' · '+GROCERIES[item].name};
}
