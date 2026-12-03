// One household incident, explicit offline operation only. No startup migration.
import {readFileSync,copyFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {addLedger} from '../src/shared/economy';
import type {GameState} from '../src/shared/protocol';
import {openServerFiles} from '../server/storage';

export const REFUND_LABEL='PULSE · Возврат ошибочных покупок #70–74 (FIX 108)';
export function repairWellness108(source:GameState):GameState{
 if(source.ledger.some(e=>e.label===REFUND_LABEL))throw Error('Refund already applied');
 const rows=source.ledger.filter(e=>e.id>=70&&e.id<=74);
 const minutes=[1148,1154,1156,1345,1345];
 if(rows.length!==5||rows.some((e,i)=>e.id!==70+i||e.day!==16||e.minute!==minutes[i]||e.actor!=='vlad'||e.kind!=='expense'||e.category!=='services'||e.amount!==(i===0?11900:4900)||e.label!==(i===0?'PULSE · Персональный тренер · Сила':'PULSE · Абонемент на 10 дней')))throw Error('Exact incident ledger not found');
 const p=source.world.fitness?.vlad;
 if(!p||p.until!==94748||p.coach?.focus!=='strength'||p.coach.until!==37148||p.coach.startedDay!==undefined||p.coachReport||p.ticket||p.visit||source.world.places.vlad==='fitness')throw Error('Fitness access changed or used; inspect manually');
 if(source.ledger.some(e=>e.id>74&&e.actor==='vlad'&&e.label.startsWith('PULSE')))throw Error('Later fitness purchases exist');
 const next=structuredClone(source);
 next.money+=31500;next.world.fitness!.vlad.until=0;delete next.world.fitness!.vlad.coach;
 addLedger(next,'vlad','income','services',31500,REFUND_LABEL);next.revision++;
 return next;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [dir,mode,expectedHash]=process.argv.slice(2);
 if(!dir||!['--preview','--apply-offline'].includes(mode))throw Error('Usage: tsx scripts/wellness-108-refund.ts DATA_DIR --preview | --apply-offline EXPECTED_SHA256');
 const primary=join(dir,'household.json'),bytes=readFileSync(primary),sha=createHash('sha256').update(bytes).digest('hex');
 const source=JSON.parse(bytes.toString('utf8')) as GameState,next=repairWellness108(source);
 console.log(JSON.stringify({before:source.money,refund:31500,after:next.money,revision:source.revision,sha}));
 if(mode==='--apply-offline'){
  if(expectedHash!==sha||!existsSync(join(dir,'access.json'))||existsSync(join(dir,'household.reset-pending.json')))throw Error('Offline preconditions failed');
  const backup=join(dir,'household.pre-wellness108-refund.json');if(existsSync(backup))throw Error('Repair backup exists');
  copyFileSync(primary,backup);
  openServerFiles(dir).save(next);
  console.log('REFUND_APPLIED');
 }
}
