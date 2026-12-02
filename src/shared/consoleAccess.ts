import type {GameState} from './protocol';
import {CONSOLE_GAMES,isConsoleGame,consoleInstalled,consoleLibrary} from './consoleCatalog';
import {hasHomeTvSeat} from './furnitureUse';

export function consolePlayError(state:GameState,id:unknown):string|undefined{
  if(!isConsoleGame(id))return 'Неизвестная игра';
  if(!consoleInstalled(state,CONSOLE_GAMES[id].console))return 'Установи нужную консоль';
  if(!consoleLibrary(state).includes(id))return 'Сначала купи игру';
  if(!hasHomeTvSeat(state))return 'Поставь диван перед телевизором лицом к экрану';
}
