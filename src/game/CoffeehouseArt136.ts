import * as THREE from 'three';
import {buildDetailedCoffeeCounter} from './CoffeehouseCounter136';
import {cube,softCube,drum,plane,orb,batchRigidParts,finish,type XYZ} from './ArtKit';
import {painted,lettering,type LocationResources} from './LocationArt';
import {COFFEEHOUSE_TABLE_IDS,COFFEEHOUSE_TABLES,COFFEEHOUSE_COUNTER,COFFEEHOUSE_SEAT_TOP,COFFEEHOUSE_TABLE_TOP,coffeehouseSeats,isCoffeehouseTable} from '../shared/coffeehouseLayout136';
import type {Station} from '../shared/locations';
const oak=0xd1ad82, walnut=0xa58361, cream=0xf4e8d6, sage=0x9aaa91, mauve=0xc4a5b1, dark=0x706356, brass=0xc5ac84;
function part(g:THREE.Object3D,size:XYZ,p:XYZ,c:number,geo:THREE.BufferGeometry=cube,surface:Parameters<typeof finish>[1]='wood'){
 const m=new THREE.Mesh(geo,finish(c,surface));m.position.set(...p);m.scale.set(...size);m.receiveShadow=true;g.add(m);return m;
}
function atlas(g:THREE.Group,r:LocationResources,w:number,h:number,p:XYZ,draw:(c:CanvasRenderingContext2D)=>void,floor=false){
 const map=painted(r,1024,512,draw);if(!map)return;
 const mat=new THREE.MeshStandardMaterial({map,roughness:.88});r.materials.push(mat);
 const m=new THREE.Mesh(plane,mat);m.scale.set(w,h,1);m.position.set(...p);if(floor)m.rotation.x=-Math.PI/2;g.add(m);
}
function plant(g:THREE.Group,x:number,z:number,y=0,scale=1){
 const p=new THREE.Group();p.position.set(x,y,z);p.scale.setScalar(scale);g.add(p);
 part(p,[.31,.32,.31],[0,.16,0],0xb98770,drum,'ceramic');
 part(p,[.28,.025,.28],[0,.32,0],0x554435,drum);
 for(let i=0;i<7;i++){const a=i*2.4;const leaf=part(p,[.17,.32,.09],[Math.cos(a)*.12,.42+(i%3)*.06,Math.sin(a)*.12],i%2?0x68805a:0x859e6f,orb,'fabric');leaf.rotation.z=Math.sin(a)*.55;leaf.rotation.y=a;}
}
export function buildCoffeehouseInterior(g:THREE.Group,r:LocationResources){
 g.name='Coffeehouse architecture';
 part(g,[10.1,.38,9.1],[0,-.23,0],walnut,softCube);
 part(g,[9.8,.07,8.8],[0,-.035,0],oak);
 atlas(g,r,9.8,8.8,[0,.004,0],c=>{c.fillStyle='#b49a7b';c.fillRect(0,0,1024,512);for(let j=0;j<20;j++)for(let i=-1;i<7;i++){const x=i*176+(j%3)*58,y=j*26;c.fillStyle=['#c09b73','#c9a67d','#b78d65','#d1ad86','#c49b71'][(i+j*3+9)%5];c.fillRect(x+1,y+1,174,24);c.strokeStyle='#76533b24';for(let k=0;k<4;k++){c.beginPath();c.moveTo(x+3,y+4+k*5);c.bezierCurveTo(x+50,y+2+k*5,x+125,y+7+k*5,x+171,y+4+k*5);c.stroke();}}},true);
 part(g,[9.98,2.95,.18],[0,1.475,-4.47],cream);
 // True wall apertures and untextured transparent glass.
 const windowZ=[-2.25,.25,2.75],half=.83,bottom=1.11,top=2.49;
 part(g,[.18,bottom,8.92],[-4.97,bottom/2,0],cream);
 part(g,[.18,2.95-top,8.92],[-4.97,(2.95+top)/2,0],cream);
 let edge=-4.46;
 for(const z of windowZ){const end=z-half;part(g,[.18,top-bottom,end-edge],[-4.97,(top+bottom)/2,(edge+end)/2],cream);edge=z+half;}
 part(g,[.18,top-bottom,4.46-edge],[-4.97,(top+bottom)/2,(edge+4.46)/2],cream);
 const clearGlass=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.10,roughness:.08,metalness:0,depthWrite:false,side:THREE.DoubleSide});
 clearGlass.name='Coffeehouse clear glass';r.materials.push(clearGlass);
 atlas(g,r,9.78,2.88,[0,1.48,-4.365],c=>{c.fillStyle='#d5bcaa';c.fillRect(0,0,1024,512);for(let j=0;j<13;j++)for(let i=-1;i<19;i++){const x=i*58+(j%2)*29,y=j*40;c.fillStyle=['#eadbcb','#e1cfc0','#e8d6c5','#f0e2d4'][(i+j*3+8)%4];c.fillRect(x+2,y+2,54,36);c.fillStyle='#ffffff25';c.fillRect(x+4,y+3,50,2);}});
 for(const y of [.10,.86,2.91]){part(g,[9.84,.075,.09],[0,y,-4.31],walnut);part(g,[.09,.075,8.8],[-4.85,y,0],walnut);}
 part(g,[.055,.74,8.8],[-4.84,.43,0],sage);
 for(const z of [-2.25,.25,2.75]){
  const frame=new THREE.Group();frame.position.set(-4.81,1.80,z);frame.rotation.y=Math.PI/2;g.add(frame);
  const pane=new THREE.Mesh(plane,clearGlass);pane.name='Coffeehouse transparent window';pane.scale.set(1.66,1.38,1);pane.position.z=-.12;frame.add(pane);
  // No opaque backing, artwork, curtain or emissive texture.
  for(const x of [-.87,0,.87])part(frame,[.055,1.52,.1],[x,0,.075],walnut);
  for(const y of [-.75,0,.75])part(frame,[1.82,.055,.10],[0,y,.075],walnut);
  part(frame,[1.94,.075,.23],[0,-.81,.12],oak);
 }
 lettering(g,r,[0,2.56,-4.27],3.7,.58,'ЗЁРНА И УЮТ',['#53624e','#f6e5cc'],'КОФЕЙНЯ');
 for(const x of [-3.35,3.35]){
  part(g,[1.95,1.1,.07],[x,1.96,-4.27],cream);
  for(const y of [1.50,2.02,2.48])part(g,[1.98,.065,.30],[x,y,-4.12],oak);
  for(let i=0;i<5;i++){part(g,[.17,.23,.16],[x-.72+i*.36,2.15,-4.10],i%2?cream:sage,drum,'ceramic');part(g,[.18,.025,.17],[x-.72+i*.36,2.28,-4.10],walnut,drum);}
  lettering(g,r,[x,1.73,-3.95],1.70,.31,x<0?'СВЕЖЕЕ ЗЕРНО':'ЛИСТОВОЙ ЧАЙ',['#e8d9bd','#51463a']);
 }
 const glow=new THREE.MeshStandardMaterial({color:0xffe7be,emissive:0xffcf90,emissiveIntensity:.65,roughness:.6});r.materials.push(glow);
 for(const id of COFFEEHOUSE_TABLE_IDS){const t=COFFEEHOUSE_TABLES[id];for(const dx of t.capacity===6?[-.65,.65]:[0]){
  const x=t.x+dx,z=t.z;part(g,[.022,.42,.022],[x,2.79,z],dark,drum,'metal');part(g,[.29,.17,.29],[x,2.56,z],t.capacity===4?mauve:brass,drum,'metal');
  const bulb=new THREE.Mesh(drum,glow);bulb.scale.set(.23,.035,.23);bulb.position.set(x,2.46,z);g.add(bulb);
 }}
 // Plants on window ledges only, no extra collision bodies in the aisle.
 plant(g,-4.60,-.94,.99,.6);plant(g,-4.60,1.95,.99,.6);
}
export function buildCoffeehouseStation(station:Station,r:LocationResources){
 const g=new THREE.Group();g.name=station.id;g.position.set(station.center.x,0,station.center.z);g.userData.station=station.id;
 if(isCoffeehouseTable(station.id)){
  const t=COFFEEHOUSE_TABLES[station.id],color=t.capacity===4?mauve:t.capacity===6?sage:0xd9c3a6;
  const work=station.id==='coffeehouse-work';
  if(work){part(g,[.06,.20,.27],[-.50,.90,.36],cream,softCube,'ceramic');for(const z of [.29,.42])part(g,[.011,.053,.055],[-.466,.90,z],dark,drum,'ceramic');}
  if(t.capacity!==1){const rug=part(g,[t.width+.65,.014,t.depth+1.6],[0,.013,0],t.capacity===6?0xd5c8ae:0xe9ddd0,softCube,'fabric');rug.receiveShadow=true;}
  part(g,[t.width,.075,t.depth],[0,COFFEEHOUSE_TABLE_TOP-.0375,0],oak,softCube);
  for(const x of t.capacity<=2?[0]:[-t.width*.31,t.width*.31]){part(g,[.12,.69,.12],[x,.345,0],dark,drum,'metal');part(g,[.35,.055,.48],[x,.028,0],dark,softCube,'metal');}
  for(const seat of coffeehouseSeats(station.id)){
   const ch=new THREE.Group();ch.position.set(seat.x-t.x,0,seat.z-t.z);ch.rotation.y=seat.yaw;g.add(ch);
   part(ch,[.55,.09,.55],[0,COFFEEHOUSE_SEAT_TOP-.045,0],color,softCube,'fabric');
   for(const x of [-.22,.22])for(const z of [-.20,.20])part(ch,[.055,.39,.055],[x,.195,z],walnut,softCube);
   part(ch,[.55,.40,.12],[0,.73,-.24],color,softCube,'fabric');
   for(const x of [-.24,.24])part(ch,[.055,.40,.06],[x,.61,-.23],walnut);
   if(t.capacity===4||work){for(const x of [-.29,.29])part(ch,[.065,.16,.41],[x,.58,-.02],color,softCube,'fabric');}
   batchRigidParts(ch,true);
   const x=seat.x-t.x,z=(seat.z-t.z)*.36;if(!work)part(g,[.25,.005,.20],[x,COFFEEHOUSE_TABLE_TOP+.004,z],cream,softCube,'fabric');
  }
  if(!work){part(g,[.12,.08,.12],[0,COFFEEHOUSE_TABLE_TOP+.04,0],cream,drum,'ceramic');part(g,[.08,.12,.08],[0,COFFEEHOUSE_TABLE_TOP+.13,0],sage,orb,'fabric');}else{part(g,[.23,.007,.21],[0,COFFEEHOUSE_TABLE_TOP+.004,.42],0xd4c0a3,softCube,'fabric');}
 }else{
  const {width:w,depth:d}=COFFEEHOUSE_COUNTER;
  buildDetailedCoffeeCounter(g,r,w,d);
 }
 batchRigidParts(g);g.traverse(o=>{if(o instanceof THREE.Mesh)o.userData.station=station.id;});return g;
}

/** The cutaway entrance is deliberately low-profile: no freestanding wall in the camera view. */
export function buildCoffeehouseExit(station:Station,r:LocationResources){
 const g=new THREE.Group();g.name=station.id;g.position.set(station.center.x,0,station.center.z);g.userData.station=station.id;
 part(g,[1.34,.045,.58],[0,.028,-.19],0xb29b80,softCube,'fabric');
 for(const x of [-.50,.50])part(g,[.10,.08,.56],[x,.045,-.19],0xdac6a9,softCube,'wood');
 const sign=new THREE.Group();sign.position.set(0,.055,-.19);sign.rotation.x=-Math.PI/2;g.add(sign);
 lettering(sign,r,[0,0,.002],1.0,.38,'ВЫХОД',['#b29b80','#f8ecdc']);
 g.traverse(o=>{if(o instanceof THREE.Mesh)o.userData.station=station.id;});return g;
}
