import * as THREE from 'three';
import {cube,softCube,drum,orb,torus,finish,batchRigidParts,type XYZ} from './ArtKit';
import {lettering,type LocationResources} from './LocationArt';
const steel=0xc6c7c3,ink=0x343936,ivory=0xf5ebda,wood=0xb48b62,brass=0xbda577;
function p(g:THREE.Object3D,s:XYZ,pos:XYZ,c:number,geo:THREE.BufferGeometry=softCube,surface:Parameters<typeof finish>[1]='ceramic'){
 const m=new THREE.Mesh(geo,finish(c,surface));m.scale.set(...s);m.position.set(...pos);m.receiveShadow=true;g.add(m);return m;
}
function rod(g:THREE.Object3D,a:XYZ,b:XYZ,r:number,c=steel){
 const v=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(v);
 const m=p(g,[r,dir.length(),r],v.clone().add(end).multiplyScalar(.5).toArray(),c,drum,'metal');
 m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m;
}
function cup(g:THREE.Object3D,x:number,y:number,z:number,c=ivory,r=.066){
 p(g,[r*1.35,.014,r*1.35],[x,y+.007,z],ivory,drum);
 p(g,[r,.095,r],[x,y+.061,z],c,drum);
 p(g,[r*.84,.006,r*.84],[x,y+.111,z],0x695043,drum);
 p(g,[r*.37,r*.42,.015],[x+r*.98,y+.064,z],c,torus);
}
export function coffeehousePastry(g:THREE.Group,x:number,y:number,z:number,kind:number){
 p(g,[.15,.016,.115],[x,y+.008,z],ivory,drum);
 const base=y+.02;
 if(kind===0||kind===1){
  for(let i=0;i<7;i++){const a=(i-3)*.29,sz=1-Math.abs(i-3)*.14;const m=p(g,[.063*sz,.055*sz,.049*sz],[x+Math.sin(a)*.12,base+.048*sz,z-Math.cos(a)*.064],i%2?0xd4a15b:0xb97936,orb);m.rotation.y=a;}
  if(kind===1)for(let i=0;i<8;i++){const a=i*2.39;p(g,[.014,.005,.008],[x+Math.sin(a)*.057,base+.091,z-.04+Math.cos(a)*.028],0xf4dfb6,orb);}
 }else if(kind===2){
  const shape=new THREE.Shape();shape.moveTo(-.12,-.08);shape.lineTo(.12,0);shape.lineTo(-.12,.08);shape.quadraticCurveTo(-.15,0,-.12,-.08);
  const geom=new THREE.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:false});geom.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geom,finish(0xf0d4a0,'ceramic'));m.position.set(x,base+.018,z);g.add(m);
  p(g,[.10,.018,.064],[x-.025,base+.009,z],0x9a663b);
  for(let i=0;i<3;i++)p(g,[.014,.014,.014],[x-.06+i*.035,base+.112,z+.015],0x903843,orb);
 }else if(kind===3){
  for(let i=0;i<4;i++)p(g,[.20,.027,.15],[x,base+.014+i*.026,z],i%2?0xeedbc0:0xa8784e);
  p(g,[.20,.013,.15],[x,base+.116,z],0x805034);
 }else if(kind===4){
  p(g,[.21,.087,.15],[x,base+.044,z],0x633825);
  for(let i=0;i<9;i++)p(g,[.014,.008,.012],[x-.075+(i%3)*.075,base+.089,z-.044+Math.floor(i/3)*.044],i%2?0x9d6c47:0x442d26);
 }else{
  p(g,[.101,.086,.084],[x,base+.043,z],0xc98d4e,drum);
  for(let i=0;i<22;i++){const a=i*.47,r=.008+i*.0034;p(g,[.012,.013,.012],[x+Math.cos(a)*r,base+.091,z+Math.sin(a)*r],0x8c5433,orb);}
  for(let i=0;i<4;i++)p(g,[.026,.007,.012],[x-.049+i*.032,base+.098,z+.016],0xf2ddbf);
 }
}
export function buildDetailedCoffeeCounter(g:THREE.Group,r:LocationResources,w:number,d:number){
 p(g,[w,.95,d],[0,.475,0],0xd7c8b3,softCube,'wood');
 for(let i=0;i<38;i++)p(g,[.105,.74,.032],[-3.72+i*.20,.49,d/2+.015],i%3===0?0xc7ab85:0xe1c7a6,softCube,'wood');
 p(g,[w+.12,.08,d+.12],[0,1.00,0],ivory);
 p(g,[w-.05,.065,.028],[0,.10,d/2+.03],wood,cube,'wood');
 const machine=new THREE.Group();machine.position.set(-1.72,1.04,-.015);machine.rotation.y=Math.PI;machine.name='Two group espresso machine';g.add(machine);
 p(machine,[1.34,.075,.60],[0,.037,0],ink,softCube,'metal');
 p(machine,[1.24,.47,.23],[0,.29,-.16],0xb8c0bd,softCube,'metal');
 p(machine,[1.34,.18,.59],[0,.47,0],0xe8e5de,softCube,'metal');
 for(const x of [-.61,.61])p(machine,[.105,.42,.55],[x,.25,0],0xe9e5db,softCube,'metal');
 p(machine,[1.08,.04,.45],[0,.09,.07],steel,cube,'metal');
 for(let i=0;i<17;i++)p(machine,[.014,.009,.37],[-.50+i*.062,.114,.072],ink,cube,'metal');
 p(machine,[1.06,.105,.032],[0,.46,.306],ink);
 for(const x of [-.32,.32]){
  p(machine,[.10,.063,.10],[x,.343,.17],steel,drum,'metal');
  p(machine,[.092,.045,.092],[x,.296,.17],0x777e7a,drum,'metal');
  rod(machine,[x,.286,.19],[x,.286,.39],.022,ink);
  p(machine,[.036,.025,.036],[x,.26,.17],steel,drum,'metal');
  for(let i=0;i<3;i++){const b=p(machine,[.022,.025,.012],[x-.076+i*.076,.46,.33],i===0?0x9cb88f:steel,drum,'metal');b.rotation.x=Math.PI/2;}
  cup(machine,x,.12,.17,ivory,.054);
 }
 const gauge=p(machine,[.044,.044,.014],[0,.46,.329],ivory,drum);gauge.rotation.x=Math.PI/2;
 rod(machine,[0,.46,.345],[.025,.48,.345],.004,ink);
 for(const side of [-1,1]){const x=side*.51;rod(machine,[x,.36,.25],[x,.22,.31],.013);rod(machine,[x,.22,.31],[x-side*.07,.15,.31],.013);p(machine,[.035,.035,.035],[x,.36,.25],ink,orb);}
 for(let i=0;i<5;i++)cup(machine,-.46+i*.23,.57,-.06,i%2?0xa9b79e:ivory,.052);
 const label=new THREE.Group();label.rotation.y=Math.PI;machine.add(label);lettering(label,r,[0,.29,.284],.92,.17,'ESPRESSO',['#c6c7c3','#343936']);
 batchRigidParts(machine,true);
 for(const x of [-3.1,-2.62]){
  p(g,[.30,.06,.32],[x,1.07,0],ink);
  p(g,[.24,.32,.24],[x,1.26,-.04],steel,softCube,'metal');
  p(g,[.117,.20,.117],[x,1.52,-.04],0x8f6849,drum);
  p(g,[.125,.035,.125],[x,1.63,-.04],ink,drum);
  p(g,[.068,.075,.085],[x,1.19,-.18],ink);
 }
 for(let i=0;i<3;i++){const x=-.76+i*.17;p(g,[.059,.19,.059],[x,1.135,-.19],[0xb19a74,0xa96845,0xc0a1bc][i],drum);p(g,[.039,.028,.039],[x,1.242,-.19],steel,drum,'metal');rod(g,[x,1.255,-.19],[x,1.255,-.10],.012);}
 for(const x of [-.73,-.51]){p(g,[.07,.15,.07],[x,1.115,.12],steel,drum,'metal');p(g,[.032,.053,.012],[x+.075,1.13,.12],steel,torus,'metal');}
 for(let i=0;i<3;i++){const x=.05+i*.17;p(g,[.065,.19,.065],[x,1.135,-.16],0xd8c7af,drum);p(g,[.067,.014,.067],[x,1.237,-.16],ivory,drum);}
 p(g,[.48,.04,.34],[.24,1.06,.11],wood);lettering(g,r,[.24,.82,d/2+.039],.96,.23,'ВЫДАЧА',['#f5ebda','#66574a']);
 const caseGroup=new THREE.Group();caseGroup.position.set(2.28,1.04,0);caseGroup.name='Pastry display';g.add(caseGroup);
 p(caseGroup,[2.52,.08,.61],[0,.04,0],wood);
 p(caseGroup,[2.52,.05,.61],[0,.79,0],ivory);
 const glass=new THREE.MeshStandardMaterial({color:0xd9eeed,transparent:true,opacity:.13,roughness:.08,depthWrite:false});r.materials.push(glass);
 for(const [size,pos] of [[[2.52,.72,.012],[0,.43,.294]],[[.012,.72,.59],[-1.255,.43,0]],[[.012,.72,.59],[1.255,.43,0]]] as [XYZ,XYZ][]){const m=new THREE.Mesh(cube,glass);m.scale.set(...size);m.position.set(...pos);caseGroup.add(m);}
 for(const x of [-1.25,1.25])for(const z of [-.29,.29])p(caseGroup,[.022,.73,.022],[x,.43,z],brass,cube,'metal');
 for(let shelf=0;shelf<2;shelf++){
  const y=.085+shelf*.34;p(caseGroup,[2.46,.025,.56],[0,y,0],ivory,cube);
  for(let i=0;i<3;i++){const x=-.83+i*.83,kind=shelf*3+i;for(const dx of [-.17,.17])coffeehousePastry(caseGroup,x+dx,y+.014,-.025,kind);
   const names=['КРУАССАН','МИНДАЛЬНЫЙ','ЧИЗКЕЙК','ТИРАМИСУ','БРАУНИ','СИННАБОН'];lettering(caseGroup,r,[x,y+.037,.28],.47,.07,names[kind],['#f5ebda','#654b37']);}
 }
 batchRigidParts(caseGroup,true);
}
