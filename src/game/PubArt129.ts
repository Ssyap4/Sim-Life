import * as THREE from 'three';
import {cube,softCube,drum,plane,orb,batchRigidParts,finish,type XYZ} from './ArtKit';
import {painted,lettering,type LocationResources} from './LocationArt';
import {PUB_TABLES,PUB_TABLE_IDS,PUB_BAR,PUB_TABLE_TOP,PUB_SEAT_TOP,pubSeats,isPubTable,PUB_BEERS} from '../shared/pub129';
import type {Station} from '../shared/locations';
const walnut=0x68472f,oak=0xb98654,tableOak=0xa47a45,darkFloor=0x64462f,brass=0xc39c5e,green=0x35604c,iron=0x302a25;
function part(g:THREE.Object3D,size:XYZ,p:XYZ,c:number,geo:THREE.BufferGeometry=cube,surface:Parameters<typeof finish>[1]='wood'){
 const m=new THREE.Mesh(geo,finish(c,surface));m.position.set(...p);m.scale.set(...size);m.receiveShadow=true;g.add(m);return m;
}
function atlas(g:THREE.Group,r:LocationResources,w:number,h:number,p:XYZ,draw:(c:CanvasRenderingContext2D)=>void,floor=false){
 const map=painted(r,1024,512,draw);if(!map)return;
 const mat=new THREE.MeshStandardMaterial({map,roughness:.88});r.materials.push(mat);
 const m=new THREE.Mesh(plane,mat);m.scale.set(w,h,1);m.position.set(...p);if(floor)m.rotation.x=-Math.PI/2;g.add(m);
}
export function buildPubInterior(g:THREE.Group,r:LocationResources){
 g.name='Pub architecture';
 part(g,[12.3,.40,10.3],[0,-.23,0],walnut,softCube);
 part(g,[12,.06,10],[0,-.031,0],darkFloor);
 atlas(g,r,12,10,[0,.004,0],c=>{
  c.fillStyle='#38291e';c.fillRect(0,0,1024,512);
  for(let j=0;j<20;j++)for(let i=-1;i<6;i++){const x=i*210+(j%3)*70,y=j*26;
   c.fillStyle=['#765436','#7e5b3b','#704e32','#866142','#694a30'][(i+7+j*3)%5];c.fillRect(x+1,y+1,208,24);
   for(let k=0;k<5;k++){c.strokeStyle=k%2?'#44301f23':'#b68a5824';c.beginPath();c.moveTo(x+4,y+4+k*4);c.bezierCurveTo(x+65,y+7+k*4,x+143,y+1+k*4,x+207,y+5+k*4);c.stroke();}
  }
 },true);
 part(g,[12.2,3.04,.19],[0,1.52,-5.01],0x99745c);
 part(g,[.19,3.04,10.1],[-6.05,1.52,0],0x86705a);
 atlas(g,r,12,2.1,[0,1.89,-4.903],c=>{
  c.fillStyle='#a79684';c.fillRect(0,0,1024,512);
  for(let j=0;j<12;j++)for(let i=-1;i<21;i++){let x=i*52+(j%2)*26,y=j*43;c.fillStyle=['#a56e54','#95624c','#b27d61','#9f6b51','#b48469'][(i+4+j*3)%5];c.fillRect(x+2,y+2,48,39);c.fillStyle='#ffffff18';c.fillRect(x+3,y+3,46,2);c.fillStyle='#3e211a22';c.fillRect(x+3,y+37,46,2);}
 });
 // Low wall panelling and picture rail: all decoration remains outside aisles.
 part(g,[11.95,.83,.08],[0,.415,-4.85],green);
 for(let i=0;i<16;i++){const x=-5.58+i*.744;part(g,[.62,.60,.035],[x,.44,-4.794],0x426b54);part(g,[.55,.53,.025],[x,.44,-4.766],0x34523f);}
 for(const y of [.10,.84,2.92])part(g,[12,.09,.13],[0,y,-4.79],walnut);
 for(let i=0;i<6;i++){const z=-3.95+i*1.56;part(g,[.09,.84,1.47],[-5.94,.42,z],green);part(g,[.025,.61,1.29],[-5.878,.44,z],0x456951);}
 for(const y of [.10,.86,2.91])part(g,[.13,.09,9.95],[-5.87,y,0],walnut);
 lettering(g,r,[0,2.65,-4.76],4.6,.60,'ХМЕЛЬ И СОЛОД',['#304b3d','#f1d6a0'],'ПИВНОЙ ПАБ');
 // Side wall windows are inset daylight artwork, not additional light sources.
 for(const z of [-2.7,.0,2.7]){
  const frame=new THREE.Group();frame.position.set(-5.84,1.82,z);frame.rotation.y=Math.PI/2;g.add(frame);
  part(frame,[1.78,1.52,.08],[0,0,0],walnut);
  atlas(frame,r,1.62,1.35,[0,0,.048],c=>{const a=c.createLinearGradient(0,0,0,512);a.addColorStop(0,'#b3c9ce');a.addColorStop(.6,'#dfc99d');a.addColorStop(1,'#78917b');c.fillStyle=a;c.fillRect(0,0,1024,512);for(let i=0;i<12;i++){c.fillStyle=i%2?'#728c75':'#8ca18a';c.beginPath();c.ellipse(i*98,410,70,145,0,0,Math.PI*2);c.fill();}});
  for(const x of [-.84,0,.84])part(frame,[.055,1.49,.08],[x,0,.07],walnut);
  for(const y of [-.73,0,.73])part(frame,[1.78,.06,.085],[0,y,.07],walnut);
  part(frame,[1.87,.085,.20],[0,-.79,.09],oak);
 }
 // Rear shelves are behind the bar, keeping all paths unchanged.
 for(const x of [-3.15,3.15]){
  part(g,[2.72,1.55,.085],[x,1.81,-4.76],walnut);
  for(const y of [1.12,1.66,2.20,2.59]){part(g,[2.70,.065,.30],[x,y,-4.58],oak);part(g,[2.70,.025,.04],[x,y+.045,-4.41],brass);}
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const px=x-1.10+i*.30,y=1.69+j*.54;part(g,[.065,.19,.065],[px,y+.10,-4.56],0xc1bba4,drum,'ceramic');part(g,[.069,.018,.069],[px,y+.20,-4.56],0xe9e0ca,drum,'metal');}
  lettering(g,r,[x,1.40,-4.39],2.20,.34,x<0?'ЛАГЕРЫ И ПШЕНИЧНОЕ':'ЭЛИ И ТЁМНОЕ',['#314c3b','#f2d5a1']);
 }
 const glow=new THREE.MeshStandardMaterial({color:0xffe6b3,emissive:0xffce80,emissiveIntensity:.52,roughness:.6});r.materials.push(glow);
 for(const id of PUB_TABLE_IDS){const t=PUB_TABLES[id];for(const dx of t.capacity===6?[-.65,.65]:[0]){
  const x=t.x+dx,z=t.z;part(g,[.028,.60,.028],[x,2.72,z],iron,drum,'metal');part(g,[.10,.06,.10],[x,2.42,z],brass,drum,'metal');part(g,[.30,.16,.30],[x,2.29,z],brass,drum,'metal');
  const bulb=new THREE.Mesh(drum,glow);bulb.scale.set(.235,.035,.235);bulb.position.set(x,2.19,z);g.add(bulb);
 }}
 // Small framed style boards on the far wall, outside the usable room.
 for(const x of [-5.25,5.25]){part(g,[.83,.91,.08],[x,1.72,-4.72],walnut);lettering(g,r,[x,1.72,-4.669],.74,.78,x<0?'СОЛОД':'ХМЕЛЬ',['#e4d2ad','#3c5746'],x<0?'MALT':'HOPS');}
}
export function buildPubStation(station:Station,r:LocationResources){
 const g=new THREE.Group();g.name=station.id;g.position.set(station.center.x,0,station.center.z);g.userData.station=station.id;
 if(isPubTable(station.id)){
  const t=PUB_TABLES[station.id];
  part(g,[t.width,.09,t.depth],[0,PUB_TABLE_TOP-.045,0],tableOak,softCube);
  part(g,[t.width-.08,.075,t.depth-.10],[0,PUB_TABLE_TOP-.105,0],walnut,softCube);
  for(const x of [-t.width*.34,t.width*.34]){part(g,[.15,.70,.14],[x,.35,0],iron,softCube,'metal');part(g,[.14,.065,t.depth*.75],[x,.04,0],iron,softCube,'metal');}
  part(g,[t.width*.66,.075,.09],[0,.18,0],iron,cube,'metal');
  for(const seat of pubSeats(station.id)){
   const ch=new THREE.Group();ch.position.set(seat.x-t.x,0,seat.z-t.z);ch.rotation.y=seat.yaw;g.add(ch);
   part(ch,[.55,.075,.54],[0,PUB_SEAT_TOP-.09,0],walnut,softCube);part(ch,[.53,.10,.53],[0,PUB_SEAT_TOP-.05,0],green,softCube,'leather');
   for(const x of [-.22,.22])for(const z of [-.21,.21])part(ch,[.055,.39,.055],[x,.195,z],walnut,softCube);
   for(const x of [-.23,.23])part(ch,[.06,.53,.065],[x,.72,-.245],walnut,softCube);
   part(ch,[.52,.43,.105],[0,.77,-.245],green,softCube,'leather');
   for(const y of [.68,.82])part(ch,[.43,.018,.016],[0,y,-.185],0x537a61,softCube,'leather');
   for(const x of [-.17,.17])part(ch,[.021,.021,.017],[x,.82,-.174],brass,orb,'metal');
   batchRigidParts(ch,true);
   const x=seat.x-t.x,z=(seat.z-t.z)*.38;
   part(g,[.24,.006,.22],[x,PUB_TABLE_TOP+.003,z],0x6a5139,softCube);
   part(g,[.105,.007,.105],[x+.07,PUB_TABLE_TOP+.008,z*.68],0xd9ba86,drum);
  }
  // Condiments and table number stay in the middle, clear of individual servings.
  part(g,[.23,.023,.14],[0,PUB_TABLE_TOP+.014,0],walnut,softCube);
  for(const x of [-.055,.055]){part(g,[.031,.083,.031],[x,PUB_TABLE_TOP+.065,0],0xe6ddc9,drum,'ceramic');part(g,[.034,.018,.034],[x,PUB_TABLE_TOP+.116,0],brass,drum,'metal');}
 }else{
  const w=PUB_BAR.width,d=PUB_BAR.depth;
  part(g,[w,.97,d],[0,.485,0],green,softCube);
  for(let i=0;i<11;i++){const x=-4+i*.80;part(g,[.69,.68,.045],[x,.49,d/2+.014],0x456651,softCube);part(g,[.61,.60,.018],[x,.49,d/2+.041],0x2d4938);}
  part(g,[w+.16,.11,d+.16],[0,1.035,0],oak,softCube);
  part(g,[w+.04,.045,.045],[0,.97,d/2+.09],brass,cube,'metal');
  part(g,[w-.15,.045,.045],[0,.19,d/2+.09],brass,drum,'metal');
  for(const [i,b] of Object.values(PUB_BEERS).entries()){
   const x=-3.69+i*.82;part(g,[.17,.04,.22],[x,1.104,.02],brass,softCube,'metal');part(g,[.041,.36,.041],[x,1.29,-.10],brass,drum,'metal');
   const spout=part(g,[.037,.19,.037],[x,1.45,-.03],brass,drum,'metal');spout.rotation.x=Math.PI/2;
   part(g,[.045,.085,.045],[x,1.41,.065],brass,drum,'metal');part(g,[.043,.13,.043],[x,1.54,-.11],walnut,drum);
   part(g,[.071,.018,.071],[x,1.62,-.11],b.color,drum);
   part(g,[.23,.018,.23],[x,1.101,.21],0x443b31,softCube);
   for(let k=0;k<4;k++)part(g,[.19,.006,.008],[x,1.113,.13+k*.055],brass);
   lettering(g,r,[x,.79,d/2+.055],.65,.19,b.style.replace('Индийский светлый эль','IPA'),['#2e493a','#f0d8a6']);
  }
  // Metal keg detail at both ends, integrated into the existing bar footprint.
  for(const x of [-4.02,4.02]){part(g,[.19,.30,.19],[x,1.24,-.16],0xb0a18a,drum,'metal');for(const y of [1.12,1.36])part(g,[.20,.035,.20],[x,y,-.16],brass,drum,'metal');}
 }
 batchRigidParts(g);g.traverse(o=>{if(o instanceof THREE.Mesh)o.userData.station=station.id;});return g;
}
