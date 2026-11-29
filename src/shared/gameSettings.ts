import type {CharacterId} from './protocol';
export type ResetVote={id:number;from:CharacterId;solo?:boolean};
export type GameSettingsCommand=
 | {type:'game_cheat_money'}
 | {type:'game_cheat_needs';enabled:boolean}
 | {type:'game_reset_request'}
 | {type:'game_reset_reply';id:number;accept:boolean};
