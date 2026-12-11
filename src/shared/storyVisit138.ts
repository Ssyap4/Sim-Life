import type {CharacterId,GameState} from './protocol';
import type {CloseContactId} from './closeContacts125';
import {pubSeated,pubPresentGuests} from './pubService129';
import {coffeehouseSeated,coffeehousePresent} from './coffeehouseService136';
import {townGreeting} from './townLife137';
import {npcWorkAt} from './npcWork135';
import {gameMinutes} from './life';

// Server separately verifies real arrival, no active walk/task, and no pause.
export function storyNearbyReady(s:GameState,role:CharacterId,id:CloseContactId){
 const actor=s.characters[role];
 if(actor.pose==='sleep'||actor.pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return false;
 const pub=pubSeated(s,role);
 if(pub&&pubPresentGuests(s,pub.table).some(g=>g.contact===id))return true;
 const coffee=coffeehouseSeated(s,role);
 if(coffee&&coffeehousePresent(s,coffee.table).some(g=>g.contact===id))return true;
 const phase=npcWorkAt(id,gameMinutes(s.clock))?.phase;
 return phase!=='commuteOut'&&phase!=='commuteHome'&&!!townGreeting(s,id,role);
}
