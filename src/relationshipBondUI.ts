import {BOND_AXES,BOND_LABELS,bondFor,bondScore,bondLabel,weakestBond,bondWarm} from './shared/relationshipBond';
import type {GameState} from './shared/protocol';
import {clockAt,clockLabel} from './shared/life';
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',className='')=>{const n=document.createElement(tag);n.textContent=text;if(className)n.className=className;return n;};
export function relationshipBondCard(s:GameState,expanded=false){
 const b=bondFor(s),score=bondScore(b),weakest=weakestBond(b);
 const card=el('article','','bond-card');
 const head=el('div','','bond-head');head.append(el('strong','Состояние отношений'),el('strong',score+'/100','bond-number'));card.append(head);
 const bar=(value:number,label:string,kind:string)=>{const p=el('progress','','bond-progress');p.max=100;p.value=value;p.dataset.axis=kind;p.setAttribute('aria-label',label);return p;};
 card.append(bar(score,'Общее состояние отношений','overall'),el('p',bondLabel(score),'bond-status'));
 for(const k of BOND_AXES){
  const row=el('div','','bond-row');const title=el('div','','bond-head');title.append(el('span',BOND_LABELS[k]),el('strong',b.values[k]+'%'));row.append(title,bar(b.values[k],BOND_LABELS[k],k));card.append(row);
 }
 const hint=b.values[weakest]>=75?'Сохраняйте разнообразие: разговоры, нежность, совместный отдых и помощь по дому.':weakest==='love'?'Не хватает романтики. Можно провести время вдвоём, обняться или устроить свидание.':weakest==='closeness'?'Не хватает душевного общения. Найдите время выслушать друг друга.':'Не хватает совместного быта. Приготовьте ужин, помогите друг другу или позаботьтесь о питомцах.';
 card.append(el('p',hint,'bond-hint'));
 if(bondWarm(s))card.append(el('p','♥ Тепло рядом · в свободное время близость партнёра постепенно улучшает настроение.','bond-hint'));
 const details=el('details','','bond-history');details.open=expanded;details.append(el('summary','Последние изменения'));
 if(!b.history.length)details.append(el('p','Пока изменений нет. Шкалы меняются после совместных занятий и полезных дел для семьи.'));
 for(const h of b.history.slice(-6).reverse()){
  const row=el('div','','bond-history-item');row.append(el('strong',h.label),el('small',clockLabel(clockAt(h.at))));
  const delta=el('div','','bond-deltas');
  for(const k of BOND_AXES){const n=h.delta[k];if(n){const t=el('span',BOND_LABELS[k]+' '+(n>0?'+':'')+n);t.dataset.sign=n>0?'plus':'minus';delta.append(t);}}
  row.append(delta);details.append(row);
 }
 details.append(el('small','Учитывается только свободное время обоих игроков в одной локации. Работа, сон, занятия и отсутствие партнёра не ухудшают отношения. За каждую шкалу — до +6 в сутки; повтор занятия засчитывается не чаще раза в игровые сутки.'));
 card.append(details);return card;
}
