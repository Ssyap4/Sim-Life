import * as THREE from 'three';
import {batchRigidParts,cube,softCube,finish,panel,type XYZ} from './ArtKit';
import {SALON_RENTED_NAME,SALON_DEFAULT_STUDIO_NAME} from '../shared/salon';

// Both variants preserve the original floor footprint and all salon stations.
// Only static decorations differ; no moving lights, new walk obstacles or new rigs.
export function buildSalonStudio(parent:THREE.Group,resources:{textures:THREE.Texture[];materials:THREE.Material[]}){
 const rented=new THREE.Group(),owned=new THREE.Group(),expanded=new THREE.Group();
 rented.name='Salon rented interior';owned.name='Salon owned interior';expanded.name='Salon professional extension';parent.add(rented,owned,expanded);
 const box=(g:THREE.Group,size:XYZ,pos:XYZ,color:number,rounded=false)=>{
  const m=new THREE.Mesh(rounded?softCube:cube,finish(color,rounded?'wood':'fabric'));m.scale.set(...size);m.position.set(...pos);m.receiveShadow=true;g.add(m);return m;
 };
 box(parent,[12.3,.36,10.3],[0,-.20,0],0x978879);
 for(const [g,base,light,dark,wall,side] of [[rented,0xe8dfd3,0xeee7db,0xe4d9cd,0xe4d6c9,0xc6cebf],[owned,0xe7ded1,0xf2eee6,0xe9e3d8,0xf1e8dc,0xa9b8a6]] as const){
  box(g,[12,.06,10],[0,-.03,0],base);
  for(let x=-5.5;x<=5.5;x++)for(let z=-4.5;z<=4.5;z++)box(g,[.985,.012,.985],[x,.007,z],Math.round(x+z)%2?dark:light);
  box(g,[12.15,2.85,.18],[0,1.42,-5.05],wall);box(g,[.18,2.85,10.1],[-6.04,1.42,0],side);
 }
 // Own studio: satin oak and sage with brass details. Wall panels are shallow
 // and outside the existing working/entry paths. Furnishings keep their poses.
 const wood=0xb69b77,brass=0xb99b62,sage=0x456456,cream=0xf5ebd9;
 box(owned,[11.8,.12,.07],[0,.12,-4.91],wood);box(owned,[.07,.12,9.8],[-5.91,.12,0],wood);
 box(owned,[11.8,.055,.06],[0,2.78,-4.91],brass);box(owned,[.06,.055,9.8],[-5.91,2.78,0],brass);
 for(const x of [-5.62,5.62]){box(owned,[.53,2.65,.06],[x,1.36,-4.91],wood,true);for(let i=0;i<5;i++)box(owned,[.045,2.54,.035],[x-.2+i*.10,1.36,-4.86],0x947b5c);}
 // Waiting area: low woven mat overlay, and framed art entirely on the wall.
 box(owned,[2.10,.012,1.18],[3.65,.049,2.52],0x9cad97,true);
 for(const z of [1.99,3.05])box(owned,[1.92,.005,.028],[3.65,.057,z],cream);
 for(const z of [-3.48,2.17]){
  box(owned,[.06,1.22,1.0],[-5.91,1.60,z],wood,true);box(owned,[.019,1.12,.90],[-5.866,1.60,z],cream);
  for(const [dy,w] of [[.28,.54],[.10,.64],[-.04,.47],[-.18,.59]] as const)box(owned,[.012,.035,w],[-5.848,1.60+dy,z],sage);
  box(owned,[.014,.14,.14],[-5.844,1.24,z],brass,true);
 }
 // Upholstery on the existing waiting bench: its footprint and top stay
 // within the original interaction geometry. Back cushions cover the slats.
 for(const x of [3.19,4.11]){
  const cushion=new THREE.Mesh(softCube,finish(0xb1bfa9,'fabric'));cushion.position.set(x,.553,2.655);cushion.scale.set(.88,.075,.53);cushion.receiveShadow=true;owned.add(cushion);
  const back=new THREE.Mesh(softCube,finish(0xc5cdbb,'fabric'));back.position.set(x,.811,2.406);back.scale.set(.88,.31,.12);back.receiveShadow=true;owned.add(back);
  box(owned,[.82,.012,.014],[x,.59,2.872],0xdce3d3);
 }
 // Refined front of the current reception counter, not a second counter.
 box(owned,[1.94,.76,.018],[-3.8,.49,2.535],sage,true);
 for(let i=0;i<14;i++)box(owned,[.046,.65,.023],[-4.67+i*.134,.49,2.555],wood,true);
 box(owned,[1.94,.04,.027],[-3.8,.88,2.554],brass);
 // Narrow warm trim on the existing salon cabinets and shelf fronts.
 for(const x of [-3.6,1.8]){box(owned,[1.72,.035,.024],[x,.71,-4.625],brass);box(owned,[1.72,.035,.024],[x,.09,-4.625],sage);}
 for(const y of [.40,.88,1.36])box(owned,[1.18,.028,.025],[4.68,y+.035,-4.335],brass);
 // Full studio finish: a second wall-mounted display and dedicated photo wall.
 // All pieces remain inside the original shell or above registered furniture.
 // No second operative station or extra client rig is instantiated.
 for(const x of [-3.6,1.8]){
  box(expanded,[2.27,.15,.13],[x,2.38,-4.76],sage,true);box(expanded,[2.09,.045,.045],[x,2.33,-4.67],cream);
  for(const z of [-4.62,-4.44])box(expanded,[1.78,.025,.025],[x,.79,z],brass);
 }
 // Shallow stock cupboard above the existing retail display, with doors and pulls.
 box(expanded,[1.25,.84,.42],[4.68,2.14,-4.65],wood,true);
 for(const x of [4.38,4.98]){box(expanded,[.57,.76,.045],[x,2.14,-4.415],sage,true);box(expanded,[.044,.18,.04],[x+(x<4.68?.19:-.19),2.14,-4.38],brass,true);}
 // Wall-mounted gallery of completed-work presentation frames; intentionally
 // blank swatch artwork, not fake client photos. The real portfolio stays in UI.
 box(expanded,[.055,1.45,2.22],[-5.825,1.58,2.17],sage,true);
 for(const z of [1.50,2.17,2.84]){box(expanded,[.035,1.05,.57],[-5.78,1.62,z],brass,true);box(expanded,[.017,.96,.49],[-5.75,1.62,z],cream);for(let i=0;i<4;i++)box(expanded,[.012,.12,.32],[-5.732,1.86-i*.15,z], [0xb69b77,0x927c65,0xa9b8a6,0x456456][i],true);}
 // Stationery tray at the existing reception, not a second payment terminal.
 box(expanded,[.52,.04,.32],[-3.29,.975,2.11],wood,true);box(expanded,[.34,.026,.23],[-3.29,1.005,2.11],cream,true);
 batchRigidParts(expanded,true);
 // Independent sign surfaces; a single reusable canvas is redrawn only on rename.
 const ownedSign=new THREE.Group();ownedSign.name='Salon custom sign';owned.add(ownedSign);
 box(ownedSign,[2.82,.58,.055],[0,2.52,-4.85],brass,true);
 let canvas:HTMLCanvasElement|undefined,ctx:CanvasRenderingContext2D|null=null,map:THREE.CanvasTexture|null=null;
 if(typeof document!=='undefined'){canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;ctx=canvas.getContext('2d');if(ctx){map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;resources.textures.push(map);}}
 const plate=panel(ownedSign,[0,2.52,-4.809],[2.70,.506],map,sage,.12);resources.materials.push(plate.material as THREE.Material);
 const deskSign=panel(ownedSign,[-3.8,.60,2.576],[1.12,.22],map,sage,.08);resources.materials.push(deskSign.material as THREE.Material);
 batchRigidParts(rented,true);batchRigidParts(owned,true);batchRigidParts(ownedSign,true);
 let currentName='',isOwned:boolean|undefined;let snapshot={owned:false,name:SALON_RENTED_NAME,expanded:false};
 function sync(hasRoom:boolean,name:string,full=false){
  const hasStudio=hasRoom&&full;expanded.visible=hasStudio;
  if(isOwned!==hasRoom){isOwned=hasRoom;rented.visible=!hasRoom;owned.visible=hasRoom;}
  if(hasRoom&&currentName!==name){currentName=name;
   if(ctx&&canvas&&map){ctx.fillStyle='#395448';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#c9ab73';ctx.lineWidth=3;ctx.strokeRect(12,12,744,120);ctx.fillStyle='#fff3db';ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing='0px';ctx.font='600 55px Georgia, serif';ctx.fillText(name,384,57,695);ctx.font='500 21px system-ui';ctx.letterSpacing='3px';ctx.fillText('УХОД ЗА ВОЛОСАМИ',384,111,680);map.needsUpdate=true;}
  }
  const label=hasRoom?currentName:SALON_RENTED_NAME;if(snapshot.owned!==hasRoom||snapshot.name!==label||snapshot.expanded!==hasStudio)snapshot={owned:hasRoom,name:label,expanded:hasStudio};return snapshot;
 }
 sync(false,SALON_DEFAULT_STUDIO_NAME);return {rented,owned,expanded,ownedSign,sync};
}
