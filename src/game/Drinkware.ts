import * as THREE from 'three';
import type {ResortDrink} from '../shared/resort';
import {finish} from './ArtKit';
export type GlassKind='wine'|'flute'|'tumbler'|'beer'|'cocktail'|'highball'|'campMug'|'ceramicMug'|'pilsner'|'weizen'|'pint'|'tulip';
export function glassKind(drink:ResortDrink):GlassKind{
 switch(drink){case 'redWine':case 'whiteWine':return 'wine';case 'sparkling':return 'flute';case 'whisky':return 'tumbler';case 'beer':return 'beer';case 'spritz':return 'cocktail';default:return 'highball';}
}
const profiles:Record<GlassKind,{outline:number[][];fillY:number;grip:number[];rim:number[]}> = {
 pilsner:{outline:[[0,0],[.034,0],[.036,.025],[.048,.11],[.061,.209]],fillY:.181,grip:[.047,.10,0],rim:[0,.209,-.061]},
 weizen:{outline:[[0,0],[.039,0],[.041,.035],[.047,.090],[.062,.168],[.065,.235]],fillY:.207,grip:[.049,.10,0],rim:[0,.235,-.065]},
 pint:{outline:[[0,0],[.044,0],[.048,.035],[.058,.10],[.064,.175]],fillY:.147,grip:[.054,.078,0],rim:[0,.175,-.064]},
 tulip:{outline:[[0,0],[.032,0],[.032,.043],[.066,.090],[.061,.132],[.048,.183]],fillY:.156,grip:[.052,.14,0],rim:[0,.183,-.048]},
 campMug:{outline:[[0,0],[.044,0],[.046,.008],[.046,.105],[.044,.108],[.041,.105],[.041,.012],[0,.012]],fillY:.086,grip:[.071,.054,0],rim:[0,.108,-.044]},
 ceramicMug:{outline:[[0,0],[.044,0],[.046,.009],[.048,.095],[.046,.099],[.042,.095],[.040,.012],[0,.012]],fillY:.080,grip:[.073,.052,0],rim:[0,.099,-.046]},
 wine:{outline:[[0,0],[.045,0],[.046,.005],[.009,.009],[.006,.077],[.018,.081],[.042,.103],[.049,.135],[.038,.169]],fillY:.124,grip:[.006,.051,0],rim:[0,.169,-.038]},
 flute:{outline:[[0,0],[.035,0],[.036,.005],[.006,.009],[.005,.086],[.012,.09],[.023,.116],[.025,.18],[.022,.205]],fillY:.166,grip:[.005,.052,0],rim:[0,.205,-.022]},
 tumbler:{outline:[[0,0],[.036,0],[.041,.008],[.043,.089]],fillY:.044,grip:[.042,.039,0],rim:[0,.089,-.043]},
 beer:{outline:[[0,0],[.037,0],[.041,.008],[.047,.083],[.043,.152]],fillY:.128,grip:[.046,.078,0],rim:[0,.152,-.043]},
 cocktail:{outline:[[0,0],[.04,0],[.041,.005],[.006,.009],[.006,.066],[.02,.070],[.044,.096],[.049,.129],[.045,.153]],fillY:.126,grip:[.006,.042,0],rim:[0,.153,-.045]},
 highball:{outline:[[0,0],[.032,0],[.035,.007],[.041,.139]],fillY:.106,grip:[.038,.064,0],rim:[0,.139,-.041]}
};
function radiusAt(points:number[][],y:number){for(let i=1;i<points.length;i++){const [r,a]=points[i-1],[R,b]=points[i];if(y<=b&&b>a)return THREE.MathUtils.lerp(r,R,(y-a)/(b-a));}return points.at(-1)![0];}
export function buildDrinkware(kind:GlassKind,color:number,foamColor?:number){
 const spec=profiles[kind],group=new THREE.Group(),rim=new THREE.Vector3(...spec.rim as [number,number,number]),grip=new THREE.Vector3(...spec.grip as [number,number,number]);
 group.name='Held '+kind;
 const metal=kind==='campMug',ceramic=kind==='ceramicMug',opaque=metal||ceramic;const glass=new THREE.MeshStandardMaterial({color:metal?0xa9b8ba:ceramic?0xf0e4cc:0xc9e7ea,transparent:!opaque,opacity:opaque?1:.27,roughness:metal?.36:ceramic?.42:.2,metalness:metal?.78:.05,depthWrite:opaque,side:THREE.DoubleSide});
 const outline=spec.outline.map(([x,y])=>new THREE.Vector2(x,y));
 const body=new THREE.Mesh(new THREE.LatheGeometry(outline,20),glass);body.renderOrder=2;group.add(body);
 const rimMesh=new THREE.Mesh(new THREE.TorusGeometry(Math.abs(rim.z),.0014,6,24),new THREE.MeshStandardMaterial({color:0xd9edf0,transparent:true,opacity:.64,roughness:.3,depthWrite:false}));rimMesh.rotation.x=Math.PI/2;rimMesh.position.y=rim.y;rimMesh.renderOrder=3;group.add(rimMesh);
 if(opaque){const handle=new THREE.Mesh(new THREE.TorusGeometry(.030,ceramic?.006:.005,8,24),new THREE.MeshStandardMaterial({color:ceramic?0xf0e4cc:0xaab5b7,metalness:ceramic?.02:.8,roughness:.35}));handle.position.set(.058,.052,0);group.add(handle);rimMesh.material.transparent=false;rimMesh.material.opacity=1;rimMesh.material.color.setHex(ceramic?0xf0e4cc:0xd9edf0);rimMesh.material.metalness=ceramic?.02:.8;rimMesh.material.depthWrite=true;}
 const bottom=kind==='wine'?.084:kind==='flute'?.092:kind==='cocktail'?.073:.009;
 const liquidOutline=[new THREE.Vector2(0,bottom),new THREE.Vector2(Math.max(.003,radiusAt(spec.outline,bottom)-.003),bottom),...spec.outline.filter(([,y])=>y>bottom&&y<spec.fillY).map(([x,y])=>new THREE.Vector2(Math.max(.003,x-.003),y)),new THREE.Vector2(radiusAt(spec.outline,spec.fillY)-.003,spec.fillY),new THREE.Vector2(0,spec.fillY)];
 const fluid=new THREE.Mesh(new THREE.LatheGeometry(liquidOutline,20),finish(color,'ceramic').clone());fluid.material.roughness=.28;fluid.renderOrder=1;group.add(fluid);
 if(foamColor!==undefined){const radius=radiusAt(spec.outline,spec.fillY)-.003;const foam=new THREE.Mesh(new THREE.CylinderGeometry(radiusAt(spec.outline,spec.fillY+.017)-.003,radius,.017,20),new THREE.MeshStandardMaterial({color:foamColor,roughness:.8}));foam.position.y=spec.fillY+.0085;group.add(foam);}
 group.visible=false;
 return {group,grip,rim,fluid,kind};
}
export function disposeDrinkware(item:ReturnType<typeof buildDrinkware>){item.group.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();obj.material.dispose();}});item.group.removeFromParent();}
