import type {GameState,CharacterId} from './protocol';
import type {SalonState} from './salon';
import {salonRequestList,salonRequestDecision,salonUnservedContacts,salonContactLimit} from './salonInbox';
export const SALON_STAFF={
 administrator:{name:'Мария',role:'Администратор',wage:850,description:'По разрешению Алины сохраняет до двух новых контактов за смену, без автоматической записи.'},
 assistant:{name:'Светлана',role:'Помощница мастера',wage:950,description:'Подготовка рабочего места и уборка: на 2 меньше расход энергии за выполненный визит.'}
} as const;
export type SalonStaffRole=keyof typeof SALON_STAFF;
export type SalonEmployee={hired:boolean;shiftDay:number;shifts:number;handled:number;handledDay:number;dailyHandled:number;assisted:number};
export type SalonTeam={autoContacts:boolean;payroll:number;employees:Partial<Record<SalonStaffRole,SalonEmployee>>};
export const initialSalonTeam=():SalonTeam=>({autoContacts:false,payroll:0,employees:{}});
export const isSalonStaffRole=(x:unknown):x is SalonStaffRole=>typeof x==='string'&&Object.hasOwn(SALON_STAFF,x);
export const salonStaffOnDuty=(p:SalonState|undefined,id:SalonStaffRole,day:number)=>p?.team?.employees[id]?.hired===true&&p.team.employees[id]?.shiftDay===day;
export function salonStaffDenial(s:GameState,role:CharacterId,id:unknown,operation:'hire'|'shift'|'dismiss'){
 const p=s.salon;if(role!=='alina'||s.world.places[role]!=='salon'||p?.owned?.studioDay===undefined)return 'Нужна расширенная студия Алины';
 if(!isSalonStaffRole(id))return 'Неизвестный сотрудник';
 const e=p.team?.employees[id];
 if(operation==='hire')return e?.hired?'Уже в команде':undefined;
 if(!e?.hired)return 'Сначала найми сотрудника';
 if(operation==='shift'){
  if(e.shiftDay===s.clock.day)return 'Смена сегодня уже оплачена';
  if(s.money<SALON_STAFF[id].wage)return 'Не хватает средств на смену';
 }
}
const int=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
export function validSalonTeam(p:SalonState){
 const t=p.team;if(t===undefined)return true;
 if(!t||p.owned?.studioDay===undefined||typeof t.autoContacts!=='boolean'||!int(t.payroll,0,p.spent)||!t.employees||typeof t.employees!=='object'||Array.isArray(t.employees))return false;
 let payroll=0;
 for(const [id,e] of Object.entries(t.employees)){
  if(!isSalonStaffRole(id)||!e||typeof e.hired!=='boolean'||!int(e.shiftDay,0,1e9)||!int(e.shifts,0,1e9)||!int(e.handled,0,2*e.shifts)||!int(e.handledDay,0,e.shiftDay)||!int(e.dailyHandled,0,Math.min(2,e.handled))||!int(e.assisted,0,p.completed)||(!e.shifts&&e.shiftDay!==0)||(e.shifts>0&&e.shiftDay<p.owned.studioDay)||(id==='assistant'&&e.handled!==0)||(id==='administrator'&&e.assisted!==0))return false;
  payroll+=e.shifts*SALON_STAFF[id].wage;
 }
 return payroll===t.payroll;
}
export function advanceSalonStaff(s:GameState){
 const p=s.salon,t=p?.team,day=s.clock.day;
 if(!p||!t?.autoContacts||!salonStaffOnDuty(p,'administrator',day))return;
 const e=t.employees.administrator!;
 if(e.handledDay!==day){e.handledDay=day;e.dailyHandled=0;}
 while(e.dailyHandled<2&&salonUnservedContacts(s)<salonContactLimit(s)){
  const request=salonRequestList(s)[0];if(!request||salonRequestDecision(s,'alina',request.id,true))break;
  e.handled++;e.dailyHandled++;
 }
}
