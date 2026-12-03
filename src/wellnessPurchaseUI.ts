import {formatRub} from './shared/economy';
import {clockAt,displayDate,gameMinutes} from './shared/life';
import type {CharacterId,GameState} from './shared/protocol';
import {FITNESS_PASSES,FITNESS_COACH_PASSES,fitnessProfile,fitnessPassDenial,activeFitnessCoach,type FitnessPass,type FitnessCoachId,type FitnessCommand} from './shared/fitness';
export function wellnessDate(at:number){const c=clockAt(at),d=displayDate(c);return d.day+' '+d.monthName+', год '+d.year+' · '+String(Math.floor(c.minute/60)).padStart(2,'0')+':'+String(c.minute%60).padStart(2,'0');}
export function wellnessRemaining(until:number,now:number){const minutes=Math.max(0,until-now);return Math.floor(minutes/1440)+' игр. сут. '+Math.ceil(minutes%1440/60)+' ч. осталось';}
export function wellnessButton(label:string,action:()=>void,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=action;return b;}
export function wellnessFold(title:string,description:string){const d=document.createElement('details');d.className='wellness-section';d.dataset.wellnessSection=title;const s=document.createElement('summary');s.textContent=title;const p=document.createElement('p');p.textContent=description;d.append(s,p);return d;}
type Quote={title:string;price:number;description:string;stamp?:string};
let activeDialog:HTMLDialogElement|undefined;
export function cancelWellnessPurchase(){activeDialog?.close();activeDialog?.remove();activeDialog=undefined;}
export function confirmWellnessPurchase(read:()=>GameState|null|undefined,quote:(s:GameState)=>Quote|undefined,send:(latest:GameState)=>boolean){
 cancelWellnessPurchase();const before=read(),q=before&&quote(before);if(!before||!q)return;const quotedMoney=before.money;
 const dialog=document.createElement('dialog');dialog.className='wellness-confirm';dialog.setAttribute('aria-label','Подтверждение оплаты');
 const title=document.createElement('h3'),detail=document.createElement('p'),cost=document.createElement('strong'),balance=document.createElement('p'),notice=document.createElement('p');
 title.textContent=q.title;detail.textContent=q.description;cost.textContent='К оплате: '+formatRub(q.price);balance.textContent='Баланс: '+formatRub(before.money)+' → '+formatRub(before.money-q.price);
 const dismiss=()=>{dialog.close();dialog.remove();if(activeDialog===dialog)activeDialog=undefined;};
 const pay=wellnessButton('Подтвердить · '+formatRub(q.price),()=>{const latest=read(),next=latest&&quote(latest);if(!latest||!next||latest.money!==quotedMoney||latest.money<q.price||next.price!==q.price||next.stamp!==q.stamp){notice.textContent='Условия изменились. Закрой окно и выбери услугу заново.';pay.disabled=true;return;}pay.disabled=true;if(send(latest))dismiss();else{notice.textContent='Не удалось отправить запрос. Попробуй снова.';pay.disabled=false;}},before.money<q.price);
 dialog.append(title,detail,cost,balance,notice,pay,wellnessButton('Отмена',dismiss));dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});document.body.append(dialog);activeDialog=dialog;dialog.showModal();
}
export function chooseFitnessPurchase(read:()=>GameState|null|undefined,role:CharacterId,kind:'pass'|'coach',id:FitnessPass|FitnessCoachId,send:(c:FitnessCommand)=>boolean){
 confirmWellnessPurchase(read,s=>{
  const now=gameMinutes(s.clock),p=fitnessProfile(s,role);
  if(kind==='coach'){const offer=FITNESS_COACH_PASSES[id as FitnessCoachId];if(!offer||activeFitnessCoach(s,role))return;
   return {title:offer.name,price:offer.price,description:'Личный пакет на 10 игровых суток. Вход, тренировка, сауна и душ включены. '+(p.until>now?'Действующий обычный абонемент не отменяется, но его оставшиеся дни могут пересекаться с пакетом тренера. ':'')+'Срок тренера: до '+wellnessDate(now+offer.days*1440)+'.',stamp:JSON.stringify([p.until,p.coach,p.ticket,p.visit])};}
  const pass=id as FitnessPass,offer=FITNESS_PASSES[pass];if(!offer||fitnessPassDenial(s,role,pass))return;
  return {title:offer.name,price:offer.price,description:pass==='single'?'Один вход для текущего персонажа.':(pass==='family'?'Вход для Влада и Алины. ':'Вход только для текущего персонажа. ')+offer.days+' игровых суток (ускоренный календарь). До '+wellnessDate(now+offer.days*1440)+'. Тренер не включён.',stamp:JSON.stringify([p.until,p.ticket,p.visit,pass==='family'?fitnessProfile(s,role==='vlad'?'alina':'vlad'):null])};
 },latest=>send(kind==='coach'?{type:'fitness_coach_pass',focus:id as FitnessCoachId,expectedMoney:latest.money}:{type:'fitness_pass',pass:id as FitnessPass,expectedMoney:latest.money}));
}
