import * as THREE from 'three';
import {cube,softCube,drum,orb,torus,finish,batchRigidParts,type XYZ} from './ArtKit';
import {PUB_TABLE_TOP,PUB_TABLES,pubSeats} from '../shared/pub129';
import {pubBeer,pubSeated,pubResidentSeat,type PubMenuId} from '../shared/pubService129';
import type {GameState} from '../shared/protocol';

function piece(g:THREE.Object3D,geo:THREE.BufferGeometry,size:XYZ,at:XYZ,color:number,surface:Parameters<typeof finish>[1]='ceramic',yaw=0){
 const m=new THREE.Mesh(geo,finish(color,surface));m.scale.set(...size);m.position.set(...at);m.rotation.y=yaw;g.add(m);return m;
}
export function buildPubServing(id:PubMenuId){
 const group=new THREE.Group();group.name='Pub serving · '+id;
 const owned:THREE.BufferGeometry[]=[],materials:THREE.Material[]=[];
 const beer=pubBeer(id);
 if(beer||id==='water'){
  const kind=beer?.glass??'pilsner',h=kind==='weizen'?.235:kind==='tulip'?.183:kind==='pilsner'?.209:.175;
  const outline=kind==='weizen'?[[.039,0],[.041,.035],[.047,.090],[.062,.168],[.065,h]]:kind==='tulip'?[[.032,0],[.032,.043],[.066,.090],[.061,.132],[.048,h]]:kind==='pint'?[[.044,0],[.048,.035],[.058,.10],[.064,h]]:[[.034,0],[.036,.025],[.048,.11],[.061,h]];
  function lathe(profile:number[][],color:number,opacity:number){
   const geo=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),24),mat=new THREE.MeshStandardMaterial({color,transparent:opacity<1,opacity,roughness:.19,metalness:.03,depthWrite:opacity===1,side:THREE.DoubleSide});
   owned.push(geo);materials.push(mat);const m=new THREE.Mesh(geo,mat);group.add(m);return m;
  }
  lathe([[0,0],...outline,...outline.slice().reverse().map(([r,y])=>[r-.003,y===0?.009:y]),[0,.009]],0xd9e8e4,.32);
  const liquid=outline.map(([r,y])=>[r-.004,.009+y*.79]);
  lathe([[0,.009],...liquid,[0,liquid.at(-1)![1]]],beer?.color??0x9bc7d3,1);
  if(beer){const top=liquid.at(-1)!,color=beer.style==='Стаут'||beer.style==='Портер'?0xd4b68e:0xf6e6c6;piece(group,drum,[top[0],.024,top[0]],[0,top[1]+.012,0],color);for(let i=0;i<5;i++){const a=i*2.4;piece(group,orb,[.014,.005,.014],[Math.cos(a)*.024,top[1]+.024,Math.sin(a)*.024],color);}}
  const rim=piece(group,torus,[outline.at(-1)![0],outline.at(-1)![0],.009],[0,h,0],0xe9e5d6,'ceramic');rim.rotation.x=Math.PI/2;
  piece(group,drum,[outline[0][0]+.004,.012,outline[0][0]+.004],[0,.006,0],0xb8c6bf,'ceramic');
 }else{
  piece(group,drum,[.145,.020,.145],[0,.01,0],0xe9e6d9);
  piece(group,drum,[.121,.012,.121],[0,.024,0],0xf3efe4);
  const fries=(cx:number,cz:number,n=12)=>{for(let i=0;i<n;i++){const a=i*2.399,rr=.024+(i%4)*.014;const m=piece(group,softCube,[.017,.017,.065],[cx+Math.cos(a)*rr,.046+(i%3)*.008,cz+Math.sin(a)*rr],i%3?0xe5b955:0xc8993b,'ceramic',a);m.rotation.x=(i%3-1)*.14;}};
  const rings=(cx:number,cz:number,n:number,color:number)=>{for(let i=0;i<n;i++){const a=i*2.4;const m=piece(group,torus,[.026,.026,.067],[cx+Math.cos(a)*.053,.052+(i%2)*.018,cz+Math.sin(a)*.053],color);m.rotation.x=Math.PI/2+(i%3-1)*.10;}};
  const sauce=(x:number,z:number)=>{piece(group,drum,[.029,.025,.029],[x,.039,z],0xf2eee3);piece(group,drum,[.024,.005,.024],[x,.054,z],0xe4cfa6);};
  const greens=(x:number,z:number)=>{for(let i=0;i<4;i++)piece(group,orb,[.025,.008,.014],[x+(i%2)*.025,.041,z+Math.floor(i/2)*.019],0x5d8747,'ceramic',i*1.6);};
  const wings=(cx:number,cz:number,n:number)=>{for(let i=0;i<n;i++){const a=i*2.4;piece(group,orb,[.041,.026,.023],[cx+Math.cos(a)*.042,.059+(i%2)*.012,cz+Math.sin(a)*.042],i%2?0xa35b30:0xbd733a,'ceramic',a);piece(group,softCube,[.013,.014,.025],[cx+Math.cos(a)*.066,.048,cz+Math.sin(a)*.066],0xe2c69a,'ceramic',a+Math.PI/2);}};
  if(id==='fries'){fries(-.018,0,20);sauce(.082,-.065);}
  else if(id==='onionRings'||id==='calamari'){rings(-.018,0,8,id==='calamari'?0xd9ad6a:0xc39143);sauce(.079,.063);if(id==='calamari')piece(group,orb,[.032,.012,.022],[.075,.045,-.065],0xf2d46a);}
  else if(id==='croutons'||id==='cheeseSticks'){for(let i=0;i<10;i++){const a=i*2.4;piece(group,softCube,[.026,.025,.062],[Math.cos(a)*.062-.012,.048+(i%3)*.013,Math.sin(a)*.059],id==='croutons'?(i%2?0x704526:0x9b6239):0xe1b256,'ceramic',a);}sauce(.085,-.063);}
  else if(id==='wings'){wings(-.016,0,7);sauce(.086,-.063);}
  else if(id==='snackBoard'){fries(-.065,.024,9);rings(.054,.041,4,0xc99548);wings(.012,-.058,4);sauce(.081,-.044);}
  else if(id==='burger'){
   const x=-.048,z=-.015;
   piece(group,drum,[.059,.028,.059],[x,.045,z],0xc99552);piece(group,drum,[.064,.009,.064],[x,.064,z],0x6a9749);piece(group,drum,[.058,.025,.058],[x,.078,z],0x663827);piece(group,softCube,[.10,.009,.10],[x,.096,z],0xe7b444,'ceramic',.3);piece(group,drum,[.058,.012,.058],[x,.106,z],0xb54b34);piece(group,orb,[.060,.032,.060],[x,.118,z],0xd6a05c);for(let i=0;i<7;i++)piece(group,orb,[.005,.002,.003],[x+(i%3-1)*.022,.146,z+Math.floor(i/3)*.015-.018],0xeed8aa);
   fries(.067,.017,10);
  }else if(id==='sausages'||id==='ribs'){
   for(let i=0;i<3;i++){const x=-.055+i*.039;piece(group,softCube,[.039,.044,.116],[x,.055,-.027],id==='ribs'?0x854025:0xb77842,'ceramic',-.17);for(let j=0;j<3;j++)piece(group,cube,[.030,.004,.004],[x,.079,-.06+j*.026],0x603824);if(id==='ribs')piece(group,softCube,[.016,.016,.045],[x,.040,.048],0xd7c3a2);}
   fries(.070,.028,8);greens(-.064,.072);
  }
  batchRigidParts(group);
  const shared=new Set<THREE.BufferGeometry>([cube,softCube,drum,orb,torus]);group.traverse(o=>{if(o instanceof THREE.Mesh&&!shared.has(o.geometry)&&!owned.includes(o.geometry))owned.push(o.geometry);});
 }
 return {group,dispose:()=>{for(const g of owned)g.dispose();for(const m of materials)m.dispose();group.removeFromParent();}};
}
export function buildPubTableServings(parent:THREE.Group,isServed:(id:number)=>boolean){
 const root=new THREE.Group();root.name='Pub table servings';parent.add(root);
 const models=new Map<number,ReturnType<typeof buildPubServing>>();
 function update(s?:GameState){
  const at=s?(s.clock.day-1)*1440+s.clock.minute:0,active=new Set<number>();
  if(s)for(const role of ['vlad','alina'] as const){const v=pubSeated(s,role);if(!v)continue;
   const seat=pubResidentSeat(v.table,role),t=PUB_TABLES[v.table],side=seat.z<t.z?-1:1;
   const eligible=v.orders.filter(o=>o.readyAt<=at&&(isServed(o.id)||o.startedAt!==undefined));
   const visible=[...eligible.filter(o=>o.startedAt!==undefined),...eligible.filter(o=>o.startedAt===undefined)].slice(0,2);
   for(const [i,o] of visible.entries()){
    if(o.startedAt!==undefined&&(pubBeer(o.item)||o.item==='water'))continue;active.add(o.id);let m=models.get(o.id);if(!m){m=buildPubServing(o.item);models.set(o.id,m);root.add(m.group);}
    m.group.position.set(seat.x+(visible.length===1?0:(i===0?-.165:.165)),PUB_TABLE_TOP+.012,t.z+side*t.depth*.27);
   }
  }
  if(s)for(const g of s.pub?.guests??[]){const o=g.order;if(!o||g.leaving||o.readyAt>at||!isServed(o.id))continue;active.add(o.id);let m=models.get(o.id);if(!m){m=buildPubServing(o.item);models.set(o.id,m);root.add(m.group);}const t=PUB_TABLES[g.table],seat=pubSeats(g.table)[g.seat];m.group.position.set(seat.x,PUB_TABLE_TOP+.012,t.z+(seat.z<t.z?-1:1)*t.depth*.27);}
  if(s)for(const o of s.pub?.shared??[]){if(o.readyAt>at||!isServed(o.id))continue;active.add(o.id);let m=models.get(o.id);if(!m){m=buildPubServing(o.item);models.set(o.id,m);root.add(m.group);}const t=PUB_TABLES[o.table];m.group.position.set(t.x+(o.item==='wings'?.29:-.29),PUB_TABLE_TOP+.012,t.z);m.group.scale.setScalar(1.13);}
  for(const [id,m] of models)if(!active.has(id)){m.dispose();models.delete(id);}
 }
 return {update,count:()=>models.size,dispose:()=>{for(const m of models.values())m.dispose();models.clear();root.removeFromParent();}};
}
