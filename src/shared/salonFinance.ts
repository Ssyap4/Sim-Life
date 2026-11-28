import type {SalonState} from './salon';
export const SALON_EXPENSE_LABELS={capital:'Помещение и оборудование',rent:'Аренда',supplies:'Материалы',promotion:'Продвижение',payroll:'Оплата смен',prior:'Прежние неразделённые расходы'} as const;
export type SalonExpenseKind=keyof typeof SALON_EXPENSE_LABELS;
export type SalonExpenses=Record<SalonExpenseKind,number>;
const empty=():SalonExpenses=>({capital:0,rent:0,supplies:0,promotion:0,payroll:0,prior:0});
export function salonExpenses(p:SalonState|undefined):SalonExpenses{return p?.expenses??{...empty(),prior:p?.spent??0};}
export function addSalonExpense(p:SalonState,kind:Exclude<SalonExpenseKind,'prior'>,amount:number){
 const costs=p.expenses??={...empty(),prior:p.spent};costs[kind]+=amount;p.spent+=amount;
}
export function validSalonExpenses(p:SalonState){
 if(p.expenses===undefined)return true;
 const e=p.expenses;if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).length!==6)return false;
 return Object.keys(SALON_EXPENSE_LABELS).every(k=>{const n=e[k as SalonExpenseKind];return Number.isSafeInteger(n)&&n>=0&&n<=p.spent;})&&Object.values(e).reduce((a,b)=>a+b,0)===p.spent;
}
export function salonCashSummary(p:SalonState|undefined){
 const revenue=p?.revenue??0,spent=p?.spent??0,expenses=salonExpenses(p);
 return {revenue,spent,balance:revenue-spent,expenses,operating:expenses.rent+expenses.supplies+expenses.promotion+expenses.payroll};
}
