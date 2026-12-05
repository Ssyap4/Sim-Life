import {DEV_STUDIO_PRICE,normalizeDevStudioName,devStudioDenial,isDevStudioContract,DEV_STUDIO_EQUIPMENT,isDevStudioEquipment,devStudioEquipmentDenial,DEV_STUDIO_TEAM,isDevStudioSpecialist,devStudioHelpDenial,devStudioHelpEffects,DEV_STUDIO_EXPANSION_PRICE,DEV_STUDIO_HIRE,devStudioExpansionDenial,devStudioHireDenial,devStudioTaskPrice} from '../src/shared/devStudio';
import {applyProduct,cancelProduct,finishProduct} from './ownProducts';
import {productRef} from '../src/shared/ownProducts';
import {serviceAvailable} from '../src/shared/services';
import {hairDenial,hairEffects,recordHair,type HairTopic} from '../src/shared/hairConsultation';
import {devActionDenial,devEffects} from '../src/shared/devWorkspace';
import {clientOutcome} from '../src/shared/flagshipClients';
import {certificateName} from '../src/shared/education';
import {missingProjectSkills,missingProjectCertificates,decisionSkillNeed} from '../src/shared/flagshipSkills';
import {APPROACHES,availableContracts,contractById,validStageMark,pendingIncident,chosenIncident,nextIncidentVariant,type StageMark} from '../src/shared/flagship';
import type {CharacterId,GameState} from '../src/shared/protocol';
import type {ShiftAssignment} from '../src/shared/jobs';
import {addLedger,formatRub} from '../src/shared/economy';
import {gameMinutes} from '../src/shared/life';
const deny=(reason:string)=>({ok:false as const,reason});
const clamp=(v:number)=>Math.max(0,Math.min(100,Math.round(v)));
export function applyFlagship(source:GameState,role:CharacterId,command:Record<string,unknown>){
 if(typeof command.type==='string'&&command.type.startsWith('product_'))return applyProduct(source,role,command);
 const now=gameMinutes(source.clock),p=source.flagship[role];
 if(source.activeShifts[role]||source.careers.residents[role].shift)return deny('Сначала закончи смену');
 const s=structuredClone(source),next=s.flagship[role];
 if(command.type==='studio_expand'){
  const reason=devStudioExpansionDenial(source,role);if(reason)return deny(reason);const d=next.studio!;d.expandedAt=now;d.spent+=DEV_STUDIO_EXPANSION_PRICE;s.money-=DEV_STUDIO_EXPANSION_PRICE;addLedger(s,'vlad','expense','work',DEV_STUDIO_EXPANSION_PRICE,'Обустройство командной зоны');s.revision++;return {ok:true as const,state:s,message:'Командная зона открыта'};
 }
 if(command.type==='studio_hire'){
  const id=command.specialist,reason=devStudioHireDenial(source,role,id);if(reason||!isDevStudioSpecialist(id))return deny(reason??'Неизвестный специалист');
  const d=next.studio!,price=DEV_STUDIO_HIRE[id].price;(d.team??={})[id]=true;d.spent+=price;s.money-=price;addLedger(s,'vlad','expense','work',price,'Закрепление специалиста · '+DEV_STUDIO_TEAM[id].name);s.revision++;return {ok:true as const,state:s,message:DEV_STUDIO_TEAM[id].name+' теперь в постоянной проектной команде'};
 }
 if(command.type==='studio_delegate'){
  const a=next.project,c=contractById(a?.contract),id=command.specialist,reason=devStudioHelpDenial(source,role,c,id);
  if(reason||!a||!isDevStudioSpecialist(id)||command.id!==a.id||command.stage!==a.scores.length)return deny(reason??'Этап уже изменился');
  const q=DEV_STUDIO_TEAM[id],price=devStudioTaskPrice(source,id);a.studioHelp={stage:a.scores.length,specialist:id,...(p.studio?.team?.[id]?{inHouse:true as const}:{})};a.spent+=price;s.money-=price;addLedger(s,'vlad','expense','work',price,'Помощь специалиста · '+q.name);s.revision++;return {ok:true as const,state:s,message:q.name+' · помощь оплачена, результат учтён при работе над этапом'};
 }
 if(command.type==='studio_buy'){
  const id=command.equipment,reason=devStudioEquipmentDenial(source,role,id);if(reason||!isDevStudioEquipment(id))return deny(reason??'Неизвестное оборудование');
  const d=next.studio!,q=DEV_STUDIO_EQUIPMENT[id];(d.equipment??={})[id]=true;d.spent+=q.price;s.money-=q.price;addLedger(s,'vlad','expense','work',q.price,q.name+' · студия');s.revision++;return {ok:true as const,state:s,message:'Установлено: '+q.name};
 }
 if(command.type==='studio_open'||command.type==='studio_rename'){
  const rename=command.type==='studio_rename',reason=devStudioDenial(source,role,rename);if(reason)return deny(reason);
  const name=normalizeDevStudioName(command.name);if(!name)return deny('Название: от 2 до 32 букв, цифр, пробелов или допустимых знаков');
  if(rename){if(command.expectedName!==next.studio!.name)return deny('Название уже изменилось');if(next.studio!.name===name)return deny('Название уже установлено');next.studio!.name=name;}
  else{next.studio={name,foundedAt:now,completed:0,revenue:0,spent:DEV_STUDIO_PRICE};s.money-=DEV_STUDIO_PRICE;addLedger(s,'vlad','expense','work',DEV_STUDIO_PRICE,'Открытие студии · '+name);}
  s.revision++;return {ok:true as const,state:s,message:rename?'Новое название: '+name:'Студия открыта: '+name};
 }
 if(command.type==='flagship_accept'){
  const requested=contractById(command.contract);
  if(requested?.owner===role){const missing=missingProjectSkills(source.education.characters[role],requested.id);if(missing.length)return deny('Не хватает навыков: '+missing.map(x=>x.label+' '+x.level+'/'+x.need).join(', '));const certificates=missingProjectCertificates(source.education.characters[role],requested.id);if(certificates.length)return deny('Требуется сертификат: '+certificates.map(certificateName).join(', '));}
  const c=availableContracts(source,role,now).find(c=>c.id===command.contract);
  if(!c||p.project)return deny('Заказ недоступен или уже есть активный проект');
  const variant=nextIncidentVariant(p,c.id);
  next.project={...(variant===undefined?{}:{incidentVariant:variant}),id:next.nextId++,contract:c.id,accepted:now,deadline:now+c.days*1440,scores:[],spent:0};
  s.revision++;return {ok:true as const,state:s,message:'Принят проект: '+c.title};
 }
 if(command.type==='flagship_hair'&&role==='alina'&&p.project&&command.id===p.project.id&&command.stage===p.project.scores.length){
  const a=next.project!,c=contractById(a.contract)!;
  if(s.world.places[role]!=='home'||!serviceAvailable(s.billing,'internet',now))return deny('Нужен домашний ноутбук с интернетом');
  const reason=hairDenial(c,a,s.education.characters[role],command);if(reason)return deny(reason);
  const h=a.hair??={asked:[]};if(command.topic!==undefined)h.asked.push(command.topic as HairTopic);else h.plan=command.plan as number;
  s.revision++;return {ok:true as const,state:s,message:'Анкета клиентки обновлена'};
 }
 if(command.type==='flagship_dev'&&role==='vlad'&&p.project&&command.id===p.project.id&&command.stage===p.project.scores.length){
  const a=next.project!,c=contractById(a.contract)!;
  if((s.world.places[role]!=='home'&&!(s.world.places[role]==='dev-studio'&&p.studio))||pendingIncident(a))return deny('Открой домашний компьютер и согласуй запрос клиента');
  const reason=devActionDenial(c,a,s.education.characters[role],command.action);if(reason)return deny(reason);
  if(command.action==='fast'||command.action==='safe')a.workspace={stage:a.scores.length,implementation:command.action==='safe'?1:0,tested:false,fixed:false,retested:false};
  else if(command.action==='test')a.workspace!.tested=true;else if(command.action==='fix')a.workspace!.fixed=true;else if(command.action==='retest')a.workspace!.retested=true;
  s.revision++;return {ok:true as const,state:s,message:'Рабочая ветка проекта сохранена'};
 }
 if(command.type==='flagship_decide'&&p.project&&command.id===p.project.id){
  const a=next.project!,incident=pendingIncident(a);
  if(!incident||typeof command.choice!=='number'||!Number.isInteger(command.choice)||!incident.choices[command.choice])return deny('Решение уже принято или недоступно');
  const need=decisionSkillNeed(source.education.characters[role],a.contract,command.choice);
  if(need&&need.level<need.need)return deny('Требуется '+need.label+' '+need.need+' ур.');
  const choice=incident.choices[command.choice];
  if(s.money<choice.cost)return deny('Недостаточно денег на дополнение');
  a.decision=command.choice;a.deadline+=choice.extraMinutes;a.spent+=choice.cost;
  if(choice.cost){s.money-=choice.cost;addLedger(s,role,'expense','work',choice.cost,'Дополнение · '+contractById(a.contract)!.title);}
  s.revision++;return {ok:true as const,state:s,message:choice.feedback};
 }
 if(command.type==='flagship_cancel'&&p.project&&command.id===p.project.id){
  const a=next.project!;if(cancelProduct(s,a)){s.revision++;return {ok:true as const,state:s,message:'Разработка отменена. Расходы не возвращаются.'};}next.history.push({id:a.id,contract:a.contract,finished:now,quality:0,pay:0,spent:a.spent,cancelled:true,...(a.incidentVariant===undefined?{}:{incidentVariant:a.incidentVariant}),...(a.decision===undefined?{}:{decision:a.decision})});
  if(isDevStudioContract(a.contract)&&next.studio)next.studio.spent+=a.spent;
  clientOutcome(s,role,a.contract,now,0,0,a.spent,false,true);
  next.history=next.history.slice(-40);next.project=null;next.reputation=clamp(next.reputation-3);s.revision++;
  return {ok:true as const,state:s,message:'Проект отменён. Оплата не начислена.'};
 }
 return deny('Проект не найден');
}
export function startProjectStage(state:GameState,role:CharacterId,job:unknown,mark:unknown):string|undefined{
 if(!validStageMark(state.flagship,role,job,mark))return 'Этап проекта уже изменился или недоступен';
 const m=mark as StageMark,a=state.flagship[role].project!,cost=APPROACHES[m.approach].cost;
 if(state.money<cost)return 'Недостаточно денег на ресурсы';
 const shift=state.activeShifts[role]!;
 shift.flagship={...m};a.spent+=cost;
 if(cost){state.money-=cost;addLedger(state,role,'expense','work',cost,'Ресурсы проекта · '+contractById(a.contract)!.title);}
 return;
}
export function settleProjectStage(s:GameState,role:CharacterId,shift:ShiftAssignment,early:boolean):{payment:number;message:string}{
 const m=shift.flagship;
 if(!m||!validStageMark(s.flagship,role,shift.job,m))return {payment:0,message:'Этап недоступен'};
 const p=s.flagship[role],a=p.project!,c=contractById(a.contract)!;
 if(early)return {payment:0,message:'Этап прерван. Прогресс проекта сохранён, этап можно повторить.'};
 const quests=shift.quests??[],accuracy=quests.length?quests.filter(q=>q.result==='correct').length/quests.length:0;
 const decision=chosenIncident(a);
 const score=clamp(APPROACHES[m.approach].quality-12+24*accuracy+(shift.flagshipQuality??0) +devEffects(c,a.workspace).quality+hairEffects(c,a).quality+devStudioHelpEffects(a).quality+(m.stage===1?(decision?.quality??0):0));
 a.scores.push(score);delete a.workspace;delete a.studioHelp;
 if(a.scores.length<c.stages.length)return {payment:0,message:c.title+' · этап '+a.scores.length+'/'+c.stages.length+' завершён. Оценка '+score+'%.'+(productRef(a.contract)?' Работа над собственным продуктом.':' Оплата при сдаче.')};
 const now=shift.endsAt,quality=clamp(a.scores.reduce((x,y)=>x+y,0)/a.scores.length);
 if(productRef(a.contract))return {payment:0,message:finishProduct(s,a,quality,now)!};
 const late=now>a.deadline, payment=Math.round(c.pay*(1+(decision?.payPercent??0)/100)*(.7+quality*.004)*(late ? .8 : 1));
 if(isDevStudioContract(c.id)&&p.studio){p.studio.completed++;p.studio.revenue+=payment;p.studio.spent+=a.spent;}
 p.completed++;p.reputation=clamp(p.reputation+(quality>=80&&!late?5:quality>=65?1:-3));
 p.history.push({id:a.id,contract:c.id,finished:now,quality,pay:payment,spent:a.spent,cancelled:false,...(a.incidentVariant===undefined?{}:{incidentVariant:a.incidentVariant}),...(a.decision===undefined?{}:{decision:a.decision})});
 const client=clientOutcome(s,role,a.contract,now,quality,payment,a.spent,late,false);
 if(role==='alina'){const record=recordHair(c,a,client.hair,quality,now);if(record)client.hair=record;}
 p.history=p.history.slice(-40);p.project=null;
 s.money+=payment;addLedger(s,role,'income','work',payment,'Проект · '+c.title);
 return {payment,message:c.title+' · сдан '+(late?'с опозданием':'в срок')+' · качество '+quality+'% · '+formatRub(payment)+' · Доверие клиента '+client.trust+'%'};
}
