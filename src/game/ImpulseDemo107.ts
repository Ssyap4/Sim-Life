import * as THREE from 'three';
import {plane} from './ArtKit';
import {painted,type LocationResources} from './LocationArt';
import {electronicsDisplay} from './ElectronicsArt';
import {ELECTRONICS,type ElectronicsId} from '../shared/electronics';
export type ImpulseDemoMode='sample'|'test';
export type ImpulseDemoSelection={station:string;id:string;mode:ImpulseDemoMode};
export function buildImpulseDemos(stations:Map<string,THREE.Group>,resources:LocationResources){
 const panels=new Map<string,{station:string;mesh:THREE.Mesh;kind:string}>();
 const materials=new Map<string,THREE.MeshBasicMaterial>();
 const physical=new Map<string,{station:string;part:THREE.Object3D;kind:'vacuum'|'speaker'}>();
 let active:ImpulseDemoSelection|undefined;
 function material(kind:string,mode:ImpulseDemoMode){
  const key=kind+':'+mode;let m=materials.get(key);if(m)return m;
  const map=painted(resources,384,216,ctx=>{
   const gradient=ctx.createLinearGradient(0,0,384,216);gradient.addColorStop(0,'#10273e');gradient.addColorStop(1,'#426d85');ctx.fillStyle=gradient;ctx.fillRect(0,0,384,216);
   if(kind==='tv'&&mode==='sample'){
    ctx.fillStyle='#e3c18b';ctx.beginPath();ctx.arc(283,65,33,0,Math.PI*2);ctx.fill();
    for(let i=0;i<3;i++){ctx.fillStyle=['#7b9ba8','#496e84','#274b62'][i];ctx.beginPath();ctx.moveTo(0,216);for(let x=0;x<=384;x+=24)ctx.lineTo(x,100+i*26+Math.sin(x*.025+i)*23);ctx.lineTo(384,216);ctx.fill();}
    ctx.fillStyle='#a5c4c6';for(let i=0;i<9;i++)ctx.fillRect(30+i*39,174+i%3*7,24,2);
   }else if(kind==='tv'){
    ['#ededed','#e6ce48','#62c9d7','#64c37b','#bc73ca','#e16f6f','#577fc9'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*384/7,0,56,145);});
    for(let i=0;i<12;i++){const n=Math.round(i*255/11);ctx.fillStyle='rgb('+n+','+n+','+n+')';ctx.fillRect(i*32,145,32,71);}
   }else{
    ctx.fillStyle='#ffffff';ctx.font='bold 22px system-ui';ctx.fillText(kind==='console'?'PLAY ZONE':kind==='coffee'?'BARISTA':kind==='phone'?'PULSE':'WORKSPACE',16,33);
    ctx.font='16px system-ui';ctx.fillText(mode==='test'?'DEMO / TEST':'DEMO / HOME',16,56);
    if(kind==='console'){ctx.fillStyle='#75c1cc';ctx.fillRect(17,75,350,112);ctx.fillStyle='#273e53';ctx.fillRect(24,82,336,98);ctx.strokeStyle='#c2dae1';ctx.strokeRect(110,90,164,82);ctx.fillStyle='#e5c1a0';ctx.fillRect(135,121,32,30);ctx.fillRect(220,108,32,40);}
    else if(kind==='coffee'){for(let i=0;i<3;i++){ctx.fillStyle='#dfcfb3';ctx.fillRect(31+i*115,92,77,64);ctx.strokeStyle='#dfcfb3';ctx.lineWidth=7;ctx.strokeRect(105+i*115,100,16,30);}ctx.fillStyle='#e7e5df';ctx.font='15px system-ui';ctx.fillText('ESPRESSO      LATTE      CAPPUCCINO',20,195);}
    else for(let i=0;i<6;i++){const x=18+(i%3)*120,y=78+Math.floor(i/3)*61;ctx.fillStyle=['#6c9eac','#a3c4b5','#c6a78b'][i%3];ctx.fillRect(x,y,108,48);ctx.fillStyle='#edf3f1';ctx.fillRect(x+10,y+12,mode==='test'?22+i*12:65,5);ctx.fillRect(x+10,y+26,37,4);}
   }
  });
  m=new THREE.MeshBasicMaterial({map,color:map?0xffffff:mode==='test'?0xa9d2db:0x567d9e});resources.materials.push(m);materials.set(key,m);return m;
 }
 function add(station:string,id:string,kind:string,parent:THREE.Object3D,pos:[number,number,number],scale:[number,number,number],angle=0){
  const mesh=new THREE.Mesh(plane,material(kind,'sample'));mesh.name='Impulse demo '+id;mesh.position.set(...pos);mesh.scale.set(...scale);mesh.rotation.x=angle;mesh.visible=false;mesh.raycast=()=>{};parent.add(mesh);panels.set(id,{station,mesh,kind});
 }
 for(const [station,root] of stations){
  for(const model of root.children.filter(o=>typeof o.userData.electronicsId==='string')){
   const id=model.userData.electronicsId as ElectronicsId,kind=ELECTRONICS[id].kind;
   const anchor=electronicsDisplay(model as THREE.Group);
   if(anchor)add(station,id,kind,anchor,[0,0,.005],[1,1,1]);
   else if(kind==='phone')add(station,id,kind,model,[0,.022,0],[.062,.129,1],-Math.PI/2);
  }
  for(const model of root.children.filter(o=>typeof o.userData.impulseDemoId==='string')){
   const id=String(model.userData.impulseDemoId);
   if(station==='tech-vacuum'){const part=model.getObjectByName('Vacuum moving body');if(part)physical.set(id,{station,part,kind:'vacuum'});}
   if(station==='tech-speaker'){const size=new THREE.Box3().setFromObject(model);const local=model.worldToLocal(new THREE.Vector3(size.getCenter(new THREE.Vector3()).x,size.max.y+.012,size.getCenter(new THREE.Vector3()).z));const mat=new THREE.MeshBasicMaterial({color:0x79c6d9});resources.materials.push(mat);const ring=new THREE.Mesh(new THREE.RingGeometry(.035,.048,20),mat);ring.rotation.x=-Math.PI/2;ring.position.copy(local);ring.visible=false;ring.raycast=()=>{};ring.name='Impulse speaker status '+id;model.add(ring);physical.set(id,{station,part:ring,kind:'speaker'});}
  }
  if(station==='tech-ps5'||station==='tech-switch')add(station,station,'console',root,[.56,1.235,-.204],[1.02,.60,1]);
 }
 function select(value?:ImpulseDemoSelection){
  active=undefined;let found=false;for(const [id,p] of panels){const selected=value?.station===p.station&&value.id===id;p.mesh.visible=selected||p.kind==='tv';if(p.mesh.visible)p.mesh.material=material(p.kind,selected&&value?value.mode:'sample');if(selected)found=true;}
  for(const [id,p] of physical){const selected=value?.station===p.station&&value.id===id;if(p.kind==='speaker'){p.part.visible=selected;p.part.scale.setScalar(1);}else{p.part.rotation.y=0;p.part.position.z=.18;}if(selected)found=true;}
  if(found)active=value;return found;
 }
 function update(seconds:number){if(!active)return;const p=physical.get(active.id);if(!p)return;const t=seconds*(active.mode==='test'?4:2);if(p.kind==='vacuum'){p.part.rotation.y=Math.sin(t)*.5;p.part.position.z=.18+.035*Math.pow(Math.sin(t*.5),2);}else p.part.scale.setScalar(1+.22*Math.sin(t));}
 select();return {select,panels,physical,update};
}
