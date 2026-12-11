import type {CharacterId,GameState} from './protocol';
import type {CloseContactId} from './closeContacts125';

export const DIALOGUE_MEMORY_LIMIT=96;
export type DialogueMemory=Partial<Record<CharacterId,Partial<Record<CloseContactId,string[]>>>>;
const roles=['vlad','alina'];
const contacts=['kuzya','yura','vityok','vanya','alisa','alinaMom','ksyusha','sonya'];
export function validDialogueMemory(v:unknown):v is DialogueMemory{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 return Object.entries(v).every(([role,bucket])=>roles.includes(role)&&!!bucket&&typeof bucket==='object'&&!Array.isArray(bucket)&&Object.entries(bucket).every(([id,lines])=>contacts.includes(id)&&Array.isArray(lines)&&lines.length<=DIALOGUE_MEMORY_LIMIT&&new Set(lines).size===lines.length&&lines.every(l=>typeof l==='string'&&l.length>0&&l.length<=500)));
}
const normalize=(line:string)=>line.replace(/^Алло! /,'').trim();
// Choose an unseen line first, then the least recently spoken. Remember exact
// authored lines, across topics and venues; never consult the other player's log.
export function freshDialogueLine(options:readonly string[],recent:readonly string[]):string{
 if(!options.length)throw new Error('Empty dialogue pool');
 const distinct=[...new Set(options)];
 const rank=(line:string)=>recent.lastIndexOf(normalize(line));
 return distinct.reduce((best,line)=>rank(line)<rank(best)?line:best);
}
export function dialogueLine(s:GameState,role:CharacterId,id:CloseContactId,options:readonly string[]):string{
 const mailbox=s.contactMailbox??={nextId:1,items:{vlad:[],alina:[]}};
 const memory=mailbox.dialogueMemory??={};
 const bucket=memory[role]??={};
 // Seed old saves from actual per-player history once, including group speakers.
 const prior=bucket[id]??mailbox.items[role].flatMap(e=>e.contact===id?[e.reply]:e.group?.other===id?[e.group.reply]:[]).map(normalize).filter(l=>l.length>0&&l.length<=500);
 const line=freshDialogueLine(options,prior);
 const key=normalize(line);
 bucket[id]=[...new Set(prior.filter(l=>l!==key).reverse())].reverse().concat(key).slice(-DIALOGUE_MEMORY_LIMIT);
 return line;
}
