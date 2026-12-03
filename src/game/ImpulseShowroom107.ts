import {buildElectronicsModel,electronicsDisplay} from './ElectronicsArt';
import {type ElectronicsId} from '../shared/electronics';
export const IMPULSE_TV_WIDTH=4.46;
export const IMPULSE_TV_MODELS=[
 {id:'tvHD',inches:43,x:-1.60},
 {id:'tv4k',inches:55,x:-.30},
 {id:'tvOLED',inches:65,x:1.28},
] as const satisfies readonly {id:ElectronicsId;inches:number;x:number}[];
/** Showroom only: scale screen to its actual physical diagonal, preserving the installed home model. */
export function impulseTV(id:ElectronicsId){
 const layout=IMPULSE_TV_MODELS.find(v=>v.id===id);
 if(!layout)throw Error('Not a showroom TV: '+id);
 const model=buildElectronicsModel(id),screen=electronicsDisplay(model)!;
 const width=layout.inches*.0254*16/Math.hypot(16,9),height=width*9/16;
 model.scale.set(width/screen.scale.x,height/screen.scale.y,width/screen.scale.x);
 model.position.set(layout.x,.924,-.15);
 model.userData.showroomInches=layout.inches;
 return model;
}
