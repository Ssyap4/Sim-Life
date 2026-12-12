import {resortRestBase} from './resort';
import {lakeCampRest} from './lake';
import { TABLE_TENNIS_SECONDS } from './tableTennis';
export const LEISURE = {
  buildCottage:{sku:'hobby-workbench',label:'Собрать миниатюрный домик',seconds:48,seated:false,paired:false,skill:'logic',fun:32,mood:12,comfort:0,energy:-6},
  buildCar:{sku:'hobby-workbench',label:'Собрать модель автомобиля',seconds:48,seated:false,paired:false,skill:'attention',fun:34,mood:12,comfort:0,energy:-6},
  boardGame:{sku:'leisure-board',label:'Играть в настольную игру',seconds:24,seated:true,paired:true,skill:'attention',fun:32,mood:10,comfort:5,energy:-2},
  chessGame:{sku:'leisure-chess',label:'Играть в шахматы',seconds:24,seated:true,paired:true,skill:'logic',fun:27,mood:10,comfort:5,energy:-3},
  dartsGame:{sku:'leisure-darts',label:'Играть в дартс',seconds:24,seated:false,paired:true,skill:'attention',fun:33,mood:10,comfort:0,energy:-4},
  pingPong:{sku:'leisure-tennis',label:'Играть в настольный теннис',seconds:TABLE_TENNIS_SECONDS,seated:false,paired:true,skill:'fitness',fun:42,mood:12,comfort:0,energy:-9},
  billiards:{sku:'leisure-billiards',label:'Играть в бильярд',seconds:30,seated:false,paired:true,skill:'attention',fun:38,mood:12,comfort:0,energy:-4},
  hammockRest:{sku:'leisure-hammock',label:'Отдохнуть в гамаке',seconds:25,seated:true,paired:false,skill:null,fun:12,mood:10,comfort:35,energy:12},
  poolFloat:{sku:'oasis-pool',label:'Отдыхать на воде',seconds:45,seated:false,paired:true,skill:null,fun:22,mood:16,comfort:30,energy:6},
  poolSwim:{sku:'oasis-pool',label:'Поплавать в бассейне',seconds:60,seated:false,paired:true,skill:'fitness',fun:28,mood:15,comfort:8,energy:-8},
  terraceRest:{sku:'oasis-terrace',label:'Отдохнуть на террасе',seconds:45,seated:true,paired:true,skill:null,fun:20,mood:14,comfort:30,energy:8},
  swingRest:{sku:'leisure-swing',label:'Отдохнуть на садовых качелях',seconds:24,seated:true,paired:true,skill:null,fun:24,mood:15,comfort:24,energy:5},
} as const;
// The seconds value is a reward reference, never a seating deadline.
export function isFreeLeisureRest(action:unknown):boolean{return !!resortRestBase(action)||lakeCampRest(action)||action==='seaCoffee'||action==='seaTea'||action==='seaTerraceRest'||action==='snowHotTub'||action==='resortLounger'||action==='resortTub'||action==='resortJacuzzi'||action==='resortDining'||action==='resortSwing'||action==='sofaRest'||action==='tableRest'||action==='terraceRest'||action==='poolFloat'||action==='yardRest'||action==='yardLounge'||action==='pergolaRest'||action==='gardenSwingRest'||action==='gardenSwingTogether144'||action==='gardenBenchRest'||action==='gardenBenchTogether144'||action==='pergolaTogether'||action==='yardHookah'||action==='yardHookahSolo';}
export const FREE_REST_SECONDS=45;
export const FREE_REST_REWARDS={
 lakeFireRest:{energy:8,comfort:18,mood:20,fun:25},
 lakeDrinkCoffee:{},
 seaTerraceRest:{comfort:20,mood:12},
 seaCoffee:{energy:17,comfort:16},
 seaTea:{comfort:19,mood:11},
 snowHotTub:{comfort:35,mood:15},
 resortCabana:{energy:15,comfort:30,mood:18,fun:8},
 resortLounger:{energy:15,comfort:25,mood:10,fun:5},
 resortTub:{comfort:30,mood:16,fun:12},
 resortJacuzzi:{comfort:30,mood:16,fun:12},
 resortRest:{fun:25,mood:20,comfort:30},
 resortDining:{comfort:8,mood:10},
 resortSwing:{comfort:14,mood:12,fun:15},
 sofaRest:{energy:12,comfort:12,mood:4},
 tableRest:{energy:6,comfort:5,mood:3},
 yardLounge:{energy:8,fun:20,comfort:30,mood:14},
 pergolaRest:{energy:8,fun:20,comfort:30,mood:14},
 gardenBenchRest:{energy:8,fun:12,comfort:19,mood:10},
 gardenSwingRest:{energy:6,fun:18,comfort:18,mood:12},
 yardHookahSolo:{fun:15,comfort:15,mood:8},
 terraceRest:{energy:8,fun:20,comfort:30,mood:14},
 poolFloat:{energy:6,fun:22,comfort:30,mood:16},
} as const;
export function freeRestReward(action:unknown):import('./homeLife').NeedEffects{
 const key=action==='gardenSwingTogether144'?'gardenSwingRest':action==='gardenBenchTogether144'?'gardenBenchRest':action==='pergolaTogether'?'pergolaRest':action==='yardRest'?'yardLounge':action==='yardHookah'?'yardHookahSolo':action;
 return typeof key==='string'&&Object.hasOwn(FREE_REST_REWARDS,key)?FREE_REST_REWARDS[key as keyof typeof FREE_REST_REWARDS]:{};
}
export type LeisureAction=keyof typeof LEISURE;
export function isLeisureAction(a:unknown):a is LeisureAction{return typeof a==='string'&&Object.hasOwn(LEISURE,a);}
export function leisureAction(sku:string,socialId?:string):LeisureAction|undefined{if(socialId==='poolSwimTogether')return sku==='oasis-pool'?'poolSwim':undefined;return (Object.keys(LEISURE) as LeisureAction[]).find(a=>LEISURE[a].sku===sku);}
