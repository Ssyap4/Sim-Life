import {PRODUCT_IDEAS,productRef} from './ownProducts';
import type {Contract,Project} from './flagship';
import type {EducationProfile} from './education';
import {skillRank} from './education';
type Value=number|string|boolean;
type Input=number[];
type Test={name:string;input:Input;expected:Value};
type Module={file:string;title:string;brief:string;fast:string;safe:string;patch:string;tests:Test[];run:(input:Input,safe:boolean)=>Value};
const test=(name:string,input:Input,expected:Value):Test=>({name,input,expected});
export const DEV_MODULES:Record<string,Module>={
 layout:{file:'layout.ts',title:'Адаптивная сетка',brief:'Карточки должны помещаться на экране без горизонтальной прокрутки.',fast:'return 3',safe:'return width < 480 ? 1 : width < 840 ? 2 : 3',patch:'Добавить пороги ширины экрана',tests:[test('ПК · 1200 px',[1200],3),test('Планшет · 768 px',[768],2),test('Телефон · 390 px',[390],1)],run:([w],safe)=>safe?(w<480?1:w<840?2:3):3},
 form:{file:'booking.ts',title:'Валидация записи',brief:'Запись разрешена только при заполненной форме и свободном месте.',fast:'return nameLength > 0',safe:'return nameLength > 0 && slotFree === 1',patch:'Проверить занятость выбранного слота',tests:[test('Свободное время',[4,1],true),test('Пустое имя',[0,1],false),test('Время занято',[4,0],false)],run:([n,s],safe)=>n>0&&(!safe||s===1)},
 gallery:{file:'gallery.ts',title:'Пагинация каталога',brief:'Последняя страница содержит только оставшиеся карточки.',fast:'return pageSize',safe:'return Math.max(0, Math.min(pageSize, total - offset))',patch:'Ограничить результат остатком каталога',tests:[test('Первая страница',[22,0,8],8),test('Последняя страница',[22,16,8],6),test('Пустой каталог',[0,0,8],0)],run:([n,o,p],safe)=>safe?Math.max(0,Math.min(p,n-o)):p},
 order:{file:'orders.ts',title:'Повторная отправка',brief:'Повтор запроса с тем же идентификатором не создаёт лишний заказ.',fast:'return requests.length',safe:'return new Set(requests).size',patch:'Учитывать идентификаторы операций',tests:[test('Два заказа',[1,2],2),test('Двойное нажатие',[1,1],1),test('Повтор после сбоя',[2,3,2],2)],run:(x,safe)=>safe?new Set(x).size:x.length},
 notify:{file:'notify.ts',title:'Уведомления о записи',brief:'Напоминание отправляется только по активным записям.',fast:'return slots.length',safe:'return slots.filter(active => active === 1).length',patch:'Исключить отменённые записи',tests:[test('Две активных',[1,1],2),test('Одна отменена',[1,0],1),test('Все отменены',[0,0],0)],run:(x,safe)=>safe?x.filter(n=>n===1).length:x.length},
 save:{file:'save.ts',title:'Восстановление сохранения',brief:'Нулевой баланс остаётся нулём, а отсутствие значения восстанавливает стартовое.',fast:'return stored || 100',safe:'return stored === -1 ? 100 : stored',patch:'Отличить нулевое значение от отсутствующего',tests:[test('Обычный баланс',[42],42),test('Пустой кошелёк',[0],0),test('Нет записи',[-1],100)],run:([v],safe)=>safe?(v===-1?100:v):v||100},
 pet:{file:'petState.ts',title:'Шкала состояния питомца',brief:'После действия потребность не должна выходить за диапазон 0–100.',fast:'return need + delta',safe:'return Math.max(0, Math.min(100, need + delta))',patch:'Ограничить итог допустимым диапазоном',tests:[test('Кормление',[40,30],70),test('Сытый питомец',[90,30],100),test('Длительное ожидание',[5,-15],0)],run:([v,d],safe)=>safe?Math.max(0,Math.min(100,v+d)):v+d},
 sync:{file:'sync.ts',title:'Синхронизация состояния',brief:'Старая версия пакета не перезаписывает более новую.',fast:'return incomingValue',safe:'return incomingVersion >= localVersion ? incomingValue : localValue',patch:'Сравнить версии подтверждённого состояния',tests:[test('Новый пакет',[2,3,50,60],60),test('Старое сообщение',[5,3,80,40],80),test('Повтор версии',[5,5,80,80],80)],run:([l,i,a,b],safe)=>safe&&i<l?a:b},
 perf:{file:'assets.ts',title:'Бюджет загрузки',brief:'Мобильная сборка загружает только ресурсы до допустимого лимита.',fast:'return sizes.reduce((a,b) => a+b, 0)',safe:'return sizes.reduce((a,b) => a+b <= 500 ? a+b : a, 0)',patch:'Отложить ресурсы сверх лимита',tests:[test('Небольшая сцена',[100,120],220),test('Тяжёлая сцена',[300,280,100],400),test('Один большой файл',[600,150],150)],run:(x,safe)=>x.reduce((a,b)=>!safe||a+b<=500?a+b:a,0)},
 report:{file:'report.ts',title:'Расчёт отчёта',brief:'Возвраты должны уменьшать чистую сумму, а не увеличивать её.',fast:'return amounts.reduce((a,b) => a+Math.abs(b), 0)',safe:'return amounts.reduce((a,b) => a+b, 0)',patch:'Сохранить знак возвратных операций',tests:[test('Продажи',[400,200],600),test('Возврат',[400,-100],300),test('Коррекция',[100,-100],0)],run:(x,safe)=>x.reduce((a,b)=>a+(safe?b:Math.abs(b)),0)},
 inventory:{file:'stock.ts',title:'Резервирование остатков',brief:'Нельзя принять больше заказов, чем доступно товара.',fast:'return requested',safe:'return Math.min(stock, requested)',patch:'Ограничить резерв фактическим остатком',tests:[test('Есть запас',[5,2],2),test('Последний товар',[1,2],1),test('Нет товара',[0,1],0)],run:([s,n],safe)=>safe?Math.min(s,n):n},
 permissions:{file:'permissions.ts',title:'Разграничение прав',brief:'Администратор видит записи своего филиала; управляющий — все филиалы.',fast:'return role > 0',safe:'return role === 2 || (role === 1 && own === target)',patch:'Проверить роль и принадлежность филиалу',tests:[test('Свой филиал',[1,3,3],true),test('Чужой филиал',[1,3,4],false),test('Управляющий',[2,3,4],true),test('Гость',[0,3,3],false)],run:([r,o,t],safe)=>safe?r===2||r===1&&o===t:r>0},
 offline:{file:'offline.ts',title:'Очередь после потери связи',brief:'Подтверждённые операции не отправляются снова, повторы объединяются.',fast:'return pending.length',safe:'return new Set(pending.filter(id => id > ack)).size',patch:'Учесть последний подтверждённый номер',tests:[test('Новые запросы',[2,3,4],2),test('Старый пакет и повтор',[3,2,4,4],1),test('Все подтверждены',[5,3,4,5],0)],run:([ack,...p],safe)=>safe?new Set(p.filter(id=>id>ack)).size:p.length},
 migration:{file:'import.ts',title:'Проверяемый импорт',brief:'Записи со служебным кодом -999 не включаются в отчёт, отрицательные возвраты сохраняются.',fast:'return rows.reduce((a,b) => a+Math.abs(b),0)',safe:'return rows.filter(n => n !== -999).reduce((a,b) => a+b,0)',patch:'Исключить недействительные записи и сохранить знак возврата',tests:[test('Чистые данные',[400,200],600),test('Возврат и ошибка',[400,-100,-999],300),test('Нет пригодных записей',[-999,-999],0)],run:(x,safe)=>safe?x.filter(n=>n!==-999).reduce((a,b)=>a+b,0):x.reduce((a,b)=>a+Math.abs(b),0)},
 cancel:{file:'cancel.ts',title:'Отмена и возврат резерва',brief:'Повторная отмена не возвращает товар дважды.',fast:'return stock + cancellations.length',safe:'return stock + new Set(cancellations).size',patch:'Сохранять уникальные отменённые операции',tests:[test('Одна отмена',[5,1],6),test('Повтор отмены',[5,1,1],6),test('Два разных заказа',[5,1,2],7)],run:([s,...x],safe)=>s+(safe?new Set(x).size:x.length)},
};
const map:Record<string,string[]>={
 'coffee-site':['layout','form'],'pet-bot':['order','inventory'],'game-demo':['save','save','perf'],'booking-app':['form','notify','order'],'shop-report':['report','layout','inventory','report'],'cozy-game':['pet','save','perf','sync'],
 'portfolio-web':['gallery','layout'],'delivery-bot':['order','cancel'],'mobile-audit':['perf','layout','perf'],'budget-app':['layout','report','save'],'pet-game':['pet','pet','save','perf'],'crm-service':['gallery','order','notify','sync'],'coop-game':['sync','order','sync','perf'],'release-support':['perf','save','layout','gallery'],
 'return-coffee':['gallery','form'],'return-pet':['inventory','cancel'],'return-atelier':['gallery','layout'],'return-pixel':['save','pet','perf'],'ref-bakery':['layout','form'],'ref-pet-clinic':['form','notify','order'],'network-platform':['sync','save','order','perf'],
 'studio-clinic':['permissions','form','offline','order'],'studio-market':['layout','migration','cancel','report'],'studio-world':['sync','offline','order','perf','save']
};
export const devModule=(c:Contract,stage:number)=>{const ref=productRef(c.id);if(ref){const modules=PRODUCT_IDEAS[ref.idea].modules;return DEV_MODULES[(ref.update?(ref.focus==='ease'?['layout',modules[2]]:ref.focus==='content'?[ref.idea==='pet-app'?'notify':ref.idea==='budget-tool'?'report':ref.idea==='cozy-pets'?'pet':'order',modules[2]]:[ref.idea==='cozy-coop'?'sync':'save',modules[2]]):ref.feature?[modules[0],modules[1],ref.idea==='cozy-coop'?'sync':ref.idea==='cozy-pets'?'pet':ref.idea==='budget-tool'?'report':'notify',modules[2]]:modules)[stage]];}return c.owner==='vlad'?DEV_MODULES[map[c.id]?.[stage]]:undefined;};
export type DevWorkspace={stage:number;implementation:0|1;tested:boolean;fixed:boolean;retested:boolean};
export type DevAction='fast'|'safe'|'test'|'fix'|'retest';
export function validWorkspace(c:Contract,a:Project){
 const w=a.workspace;
 if(w===undefined)return true;
 return !!w&&typeof w==='object'&&!!devModule(c,a.scores.length)&&w.stage===a.scores.length&&(w.implementation===0||w.implementation===1)&&typeof w.tested==='boolean'&&typeof w.fixed==='boolean'&&typeof w.retested==='boolean'&&(!w.fixed||w.tested&&w.implementation===0)&&(!w.retested||w.fixed);
}
export function devTests(c:Contract,w:DevWorkspace,afterFix=true){
 const m=devModule(c,w.stage)!;const safe=w.implementation===1||afterFix&&w.fixed;
 return m.tests.map(t=>{const actual=m.run(t.input,safe);return {...t,actual,passed:actual===t.expected};});
}
export function devEffects(c:Contract,w:DevWorkspace|undefined){
 if(!w)return {minutes:0,quality:0};
 const failed=devTests(c,w).filter(t=>!t.passed).length;
 return {minutes:(w.implementation===1?25:5)+(w.tested?10:0)+(w.fixed?20:0)+(w.retested?10:0),quality:failed?-Math.min(6,failed*3):w.retested||w.tested&&!w.fixed?8:w.fixed?5:3};
}
export function devActionDenial(c:Contract,a:Project,p:EducationProfile,action:unknown){
 const m=devModule(c,a.scores.length),w=a.workspace;
 if(!m)return 'Для этого этапа нет среды разработки';
 if(action==='fast'||action==='safe'){
  if(w)return 'Реализация уже выбрана';
  if(action==='safe'&&skillRank(p.xp.technology).level<2)return 'Требуются технологии 2 ур.';
  return;
 }
 if(!w)return 'Сначала выбери реализацию';
 if(action==='test'&&!w.tested)return;
 if(action==='fix'&&w.tested&&!w.fixed&&w.implementation===0&&devTests(c,w).some(t=>!t.passed))return;
 if(action==='retest'&&w.fixed&&!w.retested)return;
 return 'Действие уже выполнено или недоступно';
}
