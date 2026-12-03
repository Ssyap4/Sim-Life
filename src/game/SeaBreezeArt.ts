import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {batchRigidParts,cube,drum,plane,softCube,type XYZ} from './ArtKit';
import {lettering,part,round,type LocationResources} from './LocationArt';
import {buildSeaSurface} from './SeaSurface';
import {SEA_CLIFF,SEA_DOCK,seaFloor,seaSurface,type SeaFrame} from '../shared/seaMotion';
import {SEA_COTTAGE,SEA_PETS,SEA_SITES,type SeaAction} from '../shared/seaBreeze';
import type {Station} from '../shared/locations';
import type {CharacterId,GameState} from '../shared/protocol';
import {buildFamilyCar} from './FamilyCarArt';
import {createNeighborModel,paintNeighborExpression,type NeighborRig} from './NeighborModel';
import {neighborAsset} from './NeighborPeople';
import {releaseSalonAsset} from './SalonNPC';

const oat=0xf6e8cd, white=0xfff5df, larch=0xca9566, teak=0x9b6845;
const teal=0x347879, dark=0x294956, coral=0xd47752, slate=0x5c7067, sage=0x88aa80;
const roles=['vlad','alina'] as const;
const signs:[string,string]=['#203b40','#fff0d6'];
const box=(g:THREE.Object3D,size:XYZ,at:XYZ,color:number,soft=false)=>part(g,size,at,color,soft?softCube:cube);
type Shape='palm'|'lounger'|'umbrella'|'ski'|'surf'|'yacht';
export type SeaVisual = { action: SeaAction; frame: SeaFrame; seconds: number; seed: number; paired: boolean; leader: CharacterId };

export function seaPickGroup(station:Station,resources:LocationResources) {
  const g=new THREE.Group(), m=new THREE.MeshBasicMaterial({visible:false});
  resources.materials.push(m);g.position.set(station.center.x,0,station.center.z);
  const a=new THREE.Mesh(cube,m);a.position.y=.48;a.scale.set(station.width,1.08,station.depth);g.add(a);
  return g;
}

function pole(g:THREE.Object3D,a:XYZ,b:XYZ,thickness:number,color:number) {
  const end=new THREE.Vector3(...b),start=new THREE.Vector3(...a),d=end.clone().sub(start),p=start.addScaledVector(d,.5);
  const o=round(g,thickness,d.length(),p.toArray(),color);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  return o;
}

function table(g:THREE.Object3D,x:number,z:number,y=.84){
  box(g,[1.52,.092,.73],[x,y,z],teak,true);
  box(g,[1.46,.025,.66],[x,y+.055,z],larch,true);
  for(const d of [-.52,.52]){
    box(g,[.12,y-.04,.57],[x+d,(y-.04)/2,z],dark,true);
    box(g,[.51,.07,.45],[x+d,.49,z+.69],sage,true);
    box(g,[.51,.41,.07],[x+d,.69,z+.89],sage,true);
    for(const k of [-.19,.19])box(g,[.052,.46,.39],[x+d+k,.235,z+.69],teak);
  }
  box(g,[.24,.013,.59],[x,y+.075,z],oat);
}

function cottage(root:THREE.Group,resources:LocationResources) {
  const {minX:x0,maxX:x1,minZ:z0,maxZ:z1}=SEA_COTTAGE;
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
  const base=new THREE.Group(), roof=new THREE.Group(), near=new THREE.Group(), far=new THREE.Group(), sides=[new THREE.Group(),new THREE.Group()];
  root.add(base,roof,near,far,...sides);
  const paleWood=[0xe9c9a2,0xeccda7,0xf0d4b0,0xe1bd94,0xefd2a8];
  box(base,[w,.12,d],[x,-.062,z],teak);
  for(let i=0;i<36;i++)box(base,[w,.023,d/36-.012],[x,-.008,z0+(i+.5)*d/36],paleWood[i%5]);
  const deckZ=12.19;
  box(base,[11,.11,3.8],[x,-.056,deckZ],teak);
  for(let i=0;i<34;i++)box(base,[10.95,.024,.104],[x,.007,deckZ-1.855+i*.112],paleWood[(i+2)%5]);
  for(const offset of [-4.3,4.3]){
    for(const depth of [10.5,13.43])box(base,[.13,2.52,.13],[x+offset,1.26,depth],teak,true);
    box(base,[.15,.095,3.2],[x+offset,2.52,12.0],teak);
  }
  for(let i=0;i<19;i++)box(base,[.108,.088,3.5],[x-4.3+i*.478,2.60,12],i%2?white:larch);
  for(const at of [x-4.84,x+4.84]){
    const side=at<x?sides[0]:sides[1],wallX=at<x?x0:x1;
    box(side,[.15,3.20,d],[wallX,1.60,z],oat);
    for(let i=0;i<14;i++)box(side,[.021,.034,d-.03],[wallX+(at<x?-.084:.084),.18+i*.224,z],paleWood[i%5]);
  }
  box(far,[w,3.2,.15],[x,1.60,z1],oat);
  for(let i=0;i<14;i++)box(far,[w,.038,.023],[x,.18+i*.224,z1+.088],paleWood[i%5]);

  const glass=new THREE.MeshStandardMaterial({color:0xbce8e7,transparent:true,opacity:.22,roughness:.26,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  resources.materials.push(glass);
  for(const [a,b] of [[x0,x-1.16],[x+1.16,x1]]){
    const c=(a+b)/2, width=b-a;
    box(near,[width,.59,.19],[c,.295,z0],oat);
    box(near,[width,.40,.22],[c,2.99,z0],oat);
    box(near,[width+.10,.084,.28],[c,.61,z0],teak,true);
    for(const k of [a+.07,c,b-.07])box(near,[.10,2.14,.18],[k,1.67,z0],teak);
    const pane = new THREE.Mesh(plane,glass);
    pane.position.set(c,1.68,z0-.015);pane.scale.set(width-.165,2.05,1);near.add(pane);
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const curtain=box(near,[.16,1.76-i*.041,.12],[c+side*(width/2-.23-i*.133),1.71-i*.02,z0+.20+i*.018],i%2?0xd4e2db:white,true);
      curtain.rotation.z=side*i*.033;
    }
  }
  const pitch=.25;
  for(const side of [-1,1]){
    const p=box(roof,[(w+.90)*.52,.19,d+1.1],[x+side*(w+.55)*.25,4.05,z],dark);
    p.rotation.z=-side*pitch;
    for(let i=0;i<=12;i++){
      const xx=(w+.71)*.5*i/12;
      box(roof,[.069,.070,d+1.12],[x+side*xx,4.82-xx*.247,z],i%3===0?0x5e8082:teal);
    }
    const gable=new THREE.Shape();
    gable.moveTo(x0,3.15);gable.lineTo(x,4.79);gable.lineTo(x1,3.15);gable.closePath();
    for(const zz of [z0,z1]){
      const material=new THREE.MeshStandardMaterial({color:oat,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(new THREE.ShapeGeometry(gable),material);
      mesh.position.z=zz;roof.add(mesh);resources.materials.push(material);
    }
  }
  const bed=SEA_SITES.bed,sofa=SEA_SITES.sofa,kitchen=SEA_SITES.kitchen,bath=SEA_SITES.bath,tr=SEA_SITES.terrace;
  box(base,[2.97,.29,2.22],[bed.x,.20,bed.z],teak,true);
  box(base,[2.74,.34,2.05],[bed.x,.49,bed.z],white,true);
  box(base,[2.72,.123,1.62],[bed.x,.691,bed.z-.22],0x769a8c,true);
  box(base,[2.86,.86,.14],[bed.x,.68,bed.z+1.08],teak,true);
  for(const side of [-1,1]){
    box(base,[.95,.20,.43],[bed.x+side*.64,.677,bed.z+.72],oat,true);
    box(base,[.56,.54,.49],[bed.x+side*1.78,.27,bed.z+.73],larch,true);
    round(base,.078,.28,[bed.x+side*1.78,.70,bed.z+.73],teak);
    part(base,[.18,.21,.18],[bed.x+side*1.78,.85,bed.z+.73],0xffd694,drum);
  }
  box(base,[3.2,.41,1.05],[sofa.x,.28,sofa.z],teal,true);
  box(base,[2.78,.155,.75],[sofa.x,.52,sofa.z+.045],0x91ad93,true);
  box(base,[3.12,.52,.24],[sofa.x,.69,sofa.z+.45],teal,true);
  for(const side of [-1,1]){
    box(base,[.21,.41,1.0],[sofa.x+side*1.52,.51,sofa.z],teal,true);
    box(base,[.45,.31,.16],[sofa.x+side*.89,.72,sofa.z+.23],side<0?coral:oat,true).rotation.z=side*.16;
  }
  box(base,[2.35,.025,1.55],[sofa.x,.027,sofa.z-1.19],0xd18d67,true);
  box(base,[1.60,.10,.53],[sofa.x,.49,sofa.z-1.32],larch,true);
  box(base,[1.36,.74,.075],[sofa.x,.98,sofa.z-1.97],dark,true);
  box(base,[1.29,.67,.085],[sofa.x,.98,sofa.z-1.977],0x536d78,true);
  box(base,[2.1,.81,.82],[kitchen.x,.41,kitchen.z],teal,true);
  box(base,[2.20,.12,.89],[kitchen.x,.86,kitchen.z],oat,true);
  for(const xx of [kitchen.x-.68,kitchen.x+.12,kitchen.x+.7])box(base,[.35,.045,.066],[xx,.70,kitchen.z-.44],teak,true);
  box(base,[.64,1.64,.63],[kitchen.x-1.27,.82,kitchen.z],white,true);
  box(base,[.025,.29,.076],[kitchen.x-1.47,1.05,kitchen.z-.337],dark,true);
  box(base,[.44,.35,.29],[kitchen.x+.55,1.10,kitchen.z+.19],dark,true);
  box(base,[.20,.067,.32],[kitchen.x+.55,.97,kitchen.z-.01],teak,true);
  round(base,.095,.20,[kitchen.x-.43,.99,kitchen.z+.18],oat);
  box(base,[.48,.036,.35],[kitchen.x-.76,.937,kitchen.z-.18],slate,true);
  box(base,[.105,.195,.057],[kitchen.x-.79,1.012,kitchen.z-.005],dark,true);
  table(base,tr.x,tr.z);
  table(base,-13.7,20.05,.77);
  box(base,[2.92,.024,2.08],[bath.x,.014,bath.z],0x9dbab0);
  for(let i=0;i<6;i++)box(base,[2.93,.009,.017],[bath.x,.030,bath.z-.92+i*.365],oat);
  const wardrobe=SEA_SITES.wardrobe;
  box(base,[.69,1.82,.78],[wardrobe.x,.92,wardrobe.z],teak,true);
  box(base,[.61,1.68,.041],[wardrobe.x,1.01,wardrobe.z+.404],teal,true);
  for(const xx of [wardrobe.x-.112,wardrobe.x+.112])box(base,[.035,.16,.058],[xx,1.01,wardrobe.z+.441],teak,true);
  const showerX=bath.x+.72;
  box(base,[.94,.09,.96],[showerX,.051,bath.z],white,true);
  box(base,[.90,1.94,.076],[showerX,1.06,bath.z+.53],0xb8cdbc);
  pole(base,[showerX,1.1,bath.z+.45],[showerX,1.89,bath.z+.37],.023,dark);
  round(base,.112,.031,[showerX,1.89,bath.z+.16],dark);
  round(base,.24,.41,[bath.x-.70,.21,bath.z],white);
  part(base,[.262,.124,.325],[bath.x-.70,.43,bath.z-.05],white,drum);
  box(base,[.45,.54,.19],[bath.x-.70,.48,bath.z+.26],white,true);
  box(base,[.51,.63,.035],[bath.x-.53,1.44,bath.z+.50],teal,true);
  box(base,[.49,.62,.038],[bath.x-.53,1.44,bath.z+.477],0x88b4b8,true);
  for(const a of Object.values(SEA_PETS)){
    const p=a.bed;
    box(base,[.72,.16,.56],[p.x,.09,p.z],teak,true);
    box(base,[.61,.12,.48],[p.x,.19,p.z],sage,true);
    round(base,.18,.083,[a.feed.x,.054,a.feed.z],teal);
    round(base,.18,.043,[a.feed.x+.39,.078,a.feed.z],0x72a9a9);
  }
  const litter=SEA_PETS.simba.toilet;
  box(base,[.65,.112,.47],[litter.x,.049,litter.z],0xbeb9a3,true);
  box(base,[.56,.025,.39],[litter.x,.113,litter.z],0xd6c6a9,true);
  for(const g of [base,roof,far,near,...sides])batchRigidParts(g,true);
  return (eye:THREE.Vector3,target:THREE.Vector3)=>{
    const close=target.x>x0-.45&&target.x<x1+.45&&target.z>z0-.52&&target.z<z1+.48&&eye.distanceTo(target)<30;
    roof.visible=!close;
    near.visible=!close||eye.z>=z0;
    far.visible=!close||eye.z<=z1;
    sides[0].visible=!close||eye.x>=x0;
    sides[1].visible=!close||eye.x<=x1;
  };
}

function pavilion(g:THREE.Group,x:number,z:number,width:number,depth:number,bar=false){
  box(g,[width,.11,depth],[x,-.04,z],teak);
  for(let i=0;i<Math.floor(width/.26);i++)box(g,[.244,.029,depth-.08],[x-width/2+.13+i*.26,.025,z],i%3?larch:oat);
  for(const side of [-1,1])for(const end of [-1,1]){
    const xx=x+side*(width*.46),zz=z+end*(depth*.46);
    box(g,[.143,2.61,.14],[xx,1.31,zz],dark,true);
    box(g,[.21,.11,.21],[xx,2.64,zz],larch,true);
  }
  for(let i=0;i<18;i++){
    const dx=-width*.54+i*width*1.08/17;
    const over=box(g,[width*.06,.082,depth+1.08],[x+dx,2.76,z],i%3===0?oat:bar?teal:larch);
    over.rotation.x=.06;
  }
  box(g,[width*.70,.84,.69],[x,.45,z+.47],bar?teal:dark,true);
  box(g,[width*.74,.105,.87],[x,.92,z+.47],oat,true);
  for(let i=0;i<14;i++)box(g,[.04,.70,.031],[x-width*.328+i*width*.05,.44,z+.83],bar?0x57948d:larch);
  if(bar){
    box(g,[width*.75,.74,.36],[x,.41,z-depth*.30],teak,true);
    box(g,[width*.73,.061,.46],[x,1.43,z-depth*.30],larch,true);
    for(let i=0;i<11;i++){
      const h=.16+(i%4)*.045,dx=(i-5)*.25;
      round(g,.064,h,[x+dx,1.45+h/2,z-depth*.30],i%3===0?coral:i%3===1?teal:0xcfa24d);
      round(g,.037,.082,[x+dx,1.46+h,z-depth*.30],oat);
    }
    for(const dx of [-1.4,0,1.4]) {
      round(g,.23,.066,[x+dx,.51,z+1.60],coral);
      round(g,.039,.49,[x+dx,.245,z+1.60],dark);
      round(g,.18,.047,[x+dx,.028,z+1.60],slate);
    }
  }
}

const staffSites = [
  { title:'Администратор', index:8, x:-4.38,z:21.12, top:0xcee1d2, bottom:0x42565b },
  { title:'Бармен', index:5, x:7.7,z:12.95, top:0xf9dfaa, bottom:0x366365 },
  { title:'Инструктор Surf Club', index:3, x:-21.1,z:5.82, top:0xd9a878, bottom:0x3e6e75 },
  { title:'Сотрудник проката', index:9, x:14.8,z:6.25, top:0x7dbbb0, bottom:0x294a57 },
  { title:'Инструктор подводных экскурсий', index:10, x:7.27,z:5.54, top:0x9cc2b9, bottom:0x3a6e73 },
  { title:'Спасатель', index:1, x:-4.9,z:5.84, top:0xe79577, bottom:0x514f4b },
  { title:'Капитан «Авроры»', index:12, x:19,z:5.4, top:0xf5ebca, bottom:0x30515c },
  { title:'Гость курорта', index:4, x:-3.7,z:15.9, top:0xd3a4b1, bottom:0x5d7763 },
] as const;

export function buildSeaBreeze(root:THREE.Group,resources:LocationResources) {
  const loader=new GLTFLoader(), assets=new Map<Shape,Promise<THREE.Group>>();
  let disposed=false, loaded=0;
  const sea=buildSeaSurface(root,resources);
  const structure=new THREE.Group(), decoration=new THREE.Group();root.add(structure,decoration);
  const newGeometry=new Set<THREE.BufferGeometry>();
  const load=(name:Shape)=>{
    const existing=assets.get(name);
    if(existing)return existing;
    const promise=loader.loadAsync(new URL(`../assets/sea-breeze/${name}.glb`,import.meta.url).href).then(({scene})=>{
      if(disposed){releaseSalonAsset(scene);return new THREE.Group();}
      scene.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        if(name==='palm'||name==='umbrella')for(const material of Array.isArray(o.material)?o.material:[o.material]){
          material.side=THREE.DoubleSide;material.forceSinglePass=true;
        }
        resources.materials.push(...(Array.isArray(o.material)?o.material:[o.material]));
        newGeometry.add(o.geometry);
      });
      root.userData.seaAssets=++loaded;
      return scene;
    }).catch(error=>{if(!disposed)console.error('Не загрузилась модель Морского бриза',name,error);return new THREE.Group();});
    assets.set(name,promise);
    return promise;
  };
  function model(kind:Shape,at:XYZ,yaw=0,scale=1){
    const mount=new THREE.Group();mount.position.set(...at);mount.rotation.y=yaw;mount.scale.setScalar(scale);root.add(mount);
    if(typeof window!=='undefined')void load(kind).then(group=>{if(!disposed)mount.add(group.clone(true));});
    return mount;
  }
  const seaCar=buildFamilyCar();seaCar.position.set(-7.3,.018,23.5);seaCar.rotation.y=-Math.PI*.50;root.add(seaCar);
  box(structure,[9.8,.028,5.24],[-6.3,.009,23.37],0xa7a391);
  for(const x of [-9,-5.75,-2.61])box(structure,[.103,.012,4.14],[x,.026,23.42],oat);
  for(const x of [-10.2,-2.78])box(structure,[.073,.024,4.36],[x,.035,23.32],teal);
  const cutaway=cottage(root,resources);
  pavement(structure,decoration);
  pavilion(structure,-4,20.87,5.45,3.2);
  pavilion(structure,7.7,12.37,5.35,3.9,true);
  table(structure,6.1,15.1);
  table(structure,9.25,15.28);
  pavilion(structure,-18.48,8.85,3.75,2.24);
  box(structure,[3.02,.16,.51],[-18.5,.44,9.18],sage,true);
  box(structure,[3.02,.40,.112],[-18.5,.66,9.38],teal,true);
  for(const end of [-1,1])box(structure,[.103,.38,.54],[-18.5+end*1.3,.21,9.19],teak);
  for(const [x,z] of [[13,3.40],[19,2.5]]) {
    box(structure,[2.10,.14,4.34],[x,-.035,z-1.10],teak);
    for(let i=0;i<24;i++)box(structure,[2.12,.045,.158],[x,.040,z+.99-i*.18],i%5===0?oat:larch);
    for(const side of [-1,1])for(const offset of [1.32,-.13,-1.7,-2.96]){
      round(structure,.102,1.31,[x+side*1.04,-.40,z+offset],teak);
      round(structure,.116,.10,[x+side*1.04,.268,z+offset],oat);
    }
  }
  const publicBath=SEA_SITES.publicBath;
  box(structure,[2.72,.071,1.45],[publicBath.x,.034,publicBath.z],0xa5c7be);
  for(const xx of [publicBath.x-1.35,publicBath.x+.05,publicBath.x+1.35])box(structure,[.13,2.0,1.46],[xx,1.025,publicBath.z],teal);
  box(structure,[2.8,.12,1.58],[publicBath.x,2.07,publicBath.z],dark);
  round(structure,.24,.42,[publicBath.x-.70,.26,publicBath.z],white);
  part(structure,[.27,.125,.31],[publicBath.x-.70,.48,publicBath.z],white,drum);
  pole(structure,[publicBath.x+.70,.37,publicBath.z-.52],[publicBath.x+.70,1.77,publicBath.z-.52],.029,larch);
  round(structure,.124,.045,[publicBath.x+.70,1.80,publicBath.z-.21],dark);
  for(const [key,title,detail,y] of [
    ['reception','МОРСКОЙ БРИЗ','АДМИНИСТРАЦИЯ',2.92],['bar','ЛАЙМ И СОЛЬ','ПЛЯЖНЫЙ БАР',2.87],
    ['surf','SURF CLUB','ДОСКИ И УРОКИ',1.64],['ski','ГИДРОЦИКЛЫ','ПРИЧАЛ',1.57],
    ['dive','МОРСКИЕ ЭКСКУРСИИ','РИФ И СНОРКЛИНГ',1.54],['cliff','СКАЛА ЛАСТОЧКИ','ПРЫЖКИ',1.78],
    ['yacht','АВРОРА','МОРСКИЕ ПРОГУЛКИ',1.65],['sunset','БЕСЕДКА У ЗАКАТА','',2.81],
    ['publicBath','ДУШ И ТУАЛЕТ','',2.32],
  ] as const){
    const s=SEA_SITES[key], signZ=s.z+(key==='bar'?-.32:.59);
    lettering(root,resources,[s.x,y,signZ],key==='reception'?3.76:2.55,.62,title,signs,detail||undefined,true);
    if(y<2){box(structure,[.08,y-.23,.10],[s.x-.86,(y-.23)*.5,signZ],teak);box(structure,[.08,y-.23,.10],[s.x+.86,(y-.23)*.5,signZ],teak);}
  }

  const rock=new THREE.IcosahedronGeometry(1,1);
  const little=new THREE.IcosahedronGeometry(1,0);
  const handrail=0x7e6851, cliff=SEA_CLIFF;
  for(let i=0;i<22;i++){
    const a=i*2.399, x=cliff.x+Math.cos(a)*(i<10?2.36:3.26),z=2.1+Math.sin(a)*(i<10?2.4:3.22);
    const height= i<10?2.4+(i%4)*.43:1.04+(i%3)*.59;
    const stone=part(decoration,[1.55+i%4*.28,height,1.35+i%3*.38],[x,height*.31-.12,z],i%3===0?0x9c9b8c:i%3===1?0x788881:0xb1a48f,rock,'wood');
    stone.rotation.set(.16*Math.sin(i),a,.17*Math.cos(i));
  }
  for(let i=0;i<21;i++){
    const t=i/20,z=7.15+(cliff.edge-7.15)*t,y=cliff.top*t;
    box(structure,[1.99,.16,.39],[cliff.x,y-.084,z],i%2?larch:oat);
    if(i%4===0)for(const side of [-1,1])box(structure,[.104,.87,.104],[cliff.x+side*.97,y+.41,z],handrail,true);
  }
  for(const side of [-1,1])pole(structure,[cliff.x+side*.97,.83,7.15],[cliff.x+side*.97,cliff.top+.83,cliff.edge],.055,handrail);
  box(structure,[2.25,.17,1.16],[cliff.x,cliff.top-.087,cliff.edge],oat);
  for(const x of [-29.5,-28.3,-26.8,27.5,30.5,33.2])for(let i=0;i<4;i++){
    const z=4.3+i*5.2,xoff=x+.63*Math.cos(i*2+x),h=1.1+(i%3)*.47;
    part(decoration,[1.48,h,2.38],[xoff,h*.25,z],i%2?0xa9a594:0x7e9086,rock,'wood').rotation.y=x*.07+i;
  }

  for(const [x,z,r] of [[-11.2,8.15,0],[-8.75,10.05,.14],[-14.3,7.4,-.14],[-2.8,11.74,.22],[4.2,9.01,.31],[-16.1,11.15,0]] as const) {
    model('umbrella',[x,0,z+.19],r,.86);
    for(const side of [-1,1]){
      model('lounger',[x+side*.73,0,z-.30],Math.PI+r,.96);
      box(decoration,[.55,.025,.7],[x+side*.74,.541,z-.025],side<0?white:0xb8cfc0);
      box(decoration,[.31,.45,.28],[x+side*1.24,.23,z+.52],side<0?coral:teal,true);
    }
  }
  model('surf',[-21.08,1.14,5.18],Math.PI*.5,.92).rotation.x=.64;
  model('surf',[-22.15,.84,5.25],-.23,.87).rotation.x=1.15;
  for(let i=0;i<4;i++){
    const x=-19.85+i*.28,z=5.52;
    part(decoration,[.11,.055,.11],[x,.027,z],i%2?white:coral,little,'wood');
  }
  const palms:XYZ[]=[
    [-24.5,0,13.2],[-24.3,0,20.8],[-11.8,0,25.0],[-19.8,0,10.22],[-13.2,0,10.15],[-9.2,0,14.4],
    [-2.7,0,8.61],[2.67,0,10.43],[3.6,0,16.3],[6.4,0,23.85],[12.35,0,13.8],[16.4,0,10.35],
    [20.4,0,14.23],[24.6,0,18.75],[23.53,0,11.81],[15.9,0,24.53],[-8.45,0,19.5],[-5.65,0,14.7],
  ];
  if(typeof window!=='undefined')void load('palm').then(g=>{
    if(disposed)return;
    const transform=new THREE.Object3D();
    g.updateMatrixWorld(true);
    g.traverse(o=>{
      if(!(o instanceof THREE.Mesh))return;
      const batch=new THREE.InstancedMesh(o.geometry,o.material,palms.length);
      for(const [i,p] of palms.entries()){
        transform.position.set(...p);transform.scale.setScalar(.68+(i%6)*.099);
        transform.rotation.y=i*2.399;transform.updateMatrix();
        batch.setMatrixAt(i,transform.matrix.multiply(o.matrixWorld));
      }
      batch.computeBoundingSphere();batch.name='Instanced date palms';root.add(batch);
    });
  });
  const lampMat = new THREE.MeshBasicMaterial({color:0xffe6be});
  resources.materials.push(lampMat);
  for(const [i,[x,,z]] of palms.entries()){
    if(i%2===0){
      const zz=z+.83;
      pole(decoration,[x,0,zz],[x,1.42,zz],.048,dark);
      box(decoration,[.24,.078,.24],[x,1.48,zz],dark,true);
      const lantern=new THREE.Mesh(cube,lampMat);lantern.scale.set(.18,.21,.18);lantern.position.set(x,1.34,zz);root.add(lantern);
    }
    for(let j=0;j<7;j++){
      const a=j*2.399+i*.6,rr=.44+j%4*.13;
      const leaf=part(decoration,[.11,.39+(j%3)*.11,.12],[x+Math.cos(a)*rr,.22,z+Math.sin(a)*rr],j%3===0?0x95ab6f:0x58865f,little,'ceramic');
      leaf.rotation.set(Math.sin(a)*.60,a,Math.cos(a)*.64);
    }
  }
  const shell=new THREE.SphereGeometry(1,7,5,0,Math.PI,0,Math.PI*.58);
  for(let i=0;i<44;i++){
    const x=-24+(i*9.711)%47,z=4.83+(i*3.13)%1.21;
    const o=part(decoration,[.063+i%3*.026,.037,.086],[x,.012,z],i%3===0?0xf9dcc4:i%3===1?0xbd9280:0xeab38c,shell,'ceramic');
    o.rotation.y=i*4;
  }
  const volley=SEA_SITES.volley;
  for(const d of [-1,1]){
    box(decoration,[volley.w,.016,.047],[volley.x,.025,volley.z+d*volley.d/2],white);
    box(decoration,[.043,.017,volley.d],[volley.x+d*volley.w/2,.025,volley.z],white);
    pole(decoration,[volley.x,0,volley.z+d*3.11],[volley.x,2.04,volley.z+d*3.11],.059,teal);
  }
  for(let i=0;i<20;i++)box(decoration,[.014,.65,.014],[volley.x,1.61,volley.z-3.1+i*.323],oat);
  for(let i=0;i<5;i++)box(decoration,[.018,.028,6.2],[volley.x,1.30+i*.16,volley.z],i===4?teal:oat);
  batchRigidParts(structure,true);
  batchRigidParts(decoration,true);

  const ski=roles.map((_,i)=>model('ski',[SEA_DOCK.ski[0]+i*2.16,-.18,SEA_DOCK.ski[1]-1.45],Math.PI));
  const yacht=model('yacht',[SEA_DOCK.yacht[0]+1.8,-.19,SEA_DOCK.yacht[1]-2.12],Math.PI);
  const surf=roles.map(()=>model('surf',[0,0,0]));
  const rockPool=new THREE.Group();root.add(rockPool);
  const coralTemplate = [0xce735c,0xcf9f89,0xb583a4,0xdfb66f,0x8eb4a3];
  for(let i=0;i<35;i++){
    const x=5.6+(i*3.77)%9.8,z=-4.35-(i*7.12)%11.4,y=seaFloor(x,z);
    part(rockPool,[.36+i%4*.18,.24+i%3*.16,.41+i%4*.19],[x,y+.13,z],i%2?0x698c83:0x819d97,rock,'wood').rotation.y=i;
    const shade=coralTemplate[i%coralTemplate.length];
    for(let j=0;j<4;j++){
      const a=j*2.399+i*3,dx=Math.sin(a)*.21,dz=Math.cos(a)*.22, h=.20+(i+j)%5*.081;
      pole(rockPool,[x,y+.24,z],[x+dx,y+.24+h,z+dz],.041,shade);
      pole(rockPool,[x+dx*.5,y+.24+h*.51,z+dz*.5],[x+dx*1.54,y+.24+h*.82,z+dz*1.6],.030,shade);
    }
  }
  batchRigidParts(rockPool,true);
  const fishMat=new THREE.MeshStandardMaterial({color:0xefe9a5,roughness:.48,vertexColors:false});
  const fish=new THREE.InstancedMesh(new THREE.ConeGeometry(.12,.43,6).rotateZ(-Math.PI/2),fishMat,24);
  root.add(fish);resources.materials.push(fishMat);
  const splashMat=new THREE.MeshBasicMaterial({color:0xc9f6f1,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  const wakeMat=new THREE.MeshBasicMaterial({color:0xe5f9e9,transparent:true,opacity:.33,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  const spray=new THREE.InstancedMesh(little,splashMat,34),wash=new THREE.InstancedMesh(new THREE.RingGeometry(.72,1,18).rotateX(-Math.PI/2),wakeMat,16);
  spray.count=0;wash.count=0;wash.renderOrder=2;spray.renderOrder=3;spray.frustumCulled=wash.frustumCulled=false;root.add(spray,wash);
  resources.materials.push(splashMat,wakeMat);
  const sceneBall=part(root,[.183,.183,.183],[0,0,0],0xfed38c,little,'ceramic');
  const sandCastle=new THREE.Group();root.add(sandCastle);
  for(const [dx,dz,h,r] of [[0,0,.51,.26],[-.42,-.26,.28,.16],[.42,-.26,.28,.16],[-.45,.31,.32,.16],[.45,.31,.32,.16]]){
    const s=SEA_SITES.sand;
    round(sandCastle,r,h,[s.x+dx,h/2,s.z+dz],0xc79d62);
    for(let i=0;i<6;i++)box(sandCastle,[.08,.087,.07],[s.x+dx+r*.79*Math.cos(i*1.047),h+.033,s.z+dz+r*.79*Math.sin(i*1.047)],0xd3aa72);
  }
  batchRigidParts(sandCastle,true);
  const birds=new THREE.InstancedMesh(new THREE.ConeGeometry(.42,.10,3).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xf9f3dd,side:THREE.DoubleSide}),10);
  birds.frustumCulled=false;root.add(birds);resources.materials.push(birds.material as THREE.Material);

  const staff=new Map<number,NeighborRig>(),requests=new Set<number>(), bad=new Set<number>();
  const motion=new THREE.Object3D(), tint=new THREE.Color();
  let stamp=-1;
  function updateStaff(seconds:number,camera:THREE.Camera,frames:Partial<Record<CharacterId,SeaVisual>>,low:boolean){
    const interval=Math.floor(seconds*14);
    if(stamp===interval)return;
    stamp=interval;
    const boat=yacht.visible&&Object.values(frames).some(s=>s.frame.prop?.kind==='yacht');
    const order=Object.values(frames).some(s=>s.action.startsWith('seaBar'));
    for(const [i,s] of staffSites.entries()){
      const pos= i===6&&boat?yacht.position: s;
      const nearby=Math.hypot(pos.x-camera.position.x,pos.z-camera.position.z)<(low?13:19) && camera.position.y<16;
      const relevant=nearby||((i===6&&boat)||(i===1&&order));
      const rig=staff.get(i);
      if(!rig){
        if(!relevant||requests.has(i)||bad.has(i)||typeof window==='undefined')continue;
        requests.add(i);
        void loader.loadAsync(neighborAsset(s.index)).then(asset=>{
          if(disposed){releaseSalonAsset(asset.scene);return;}
          const u=createNeighborModel(asset,s.index);
          for(const held of [u.phone,u.wateringCan,u.cup,u.book,u.tongs,u.trowel,u.basket,u.letter,u.marketBag,u.tote])held.visible=false;
          u.root.name=s.title;root.add(u.root);staff.set(i,u);
          asset.scene.traverse(o=>{
            if(!(o instanceof THREE.SkinnedMesh)||Array.isArray(o.material)||!o.material.name.startsWith('Neighbor cloth'))return;
            const colors=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position'),top=new THREE.Color(s.top),bottom=new THREE.Color(s.bottom);
            if(!colors)return;
            for(let k=0;k<colors.count;k++){
              const shade=colors.getX(k)*.22+colors.getY(k)*.71+colors.getZ(k)*.07;
              tint.copy(bottom).lerp(top,THREE.MathUtils.smoothstep(p.getY(k),.82,1.07)).multiplyScalar(.69+shade*.61);
              colors.setXYZ(k,tint.r,tint.g,tint.b);
            }
            colors.needsUpdate=true;
          });
        }).catch(()=>bad.add(i)).finally(()=>requests.delete(i));
        continue;
      }
      rig.root.visible=relevant;if(!relevant)continue;
      rig.cup.visible=i===1&&order;
      const phase=seconds+i*.83, strolling=i===7;
      rig.root.position.set(s.x+(strolling?Math.sin(phase*.19)*3.3:0),0,s.z);
      rig.root.rotation.y=strolling?(Math.cos(phase*.19)>0?Math.PI/2:-Math.PI/2):0;
      if(i===6&&boat){
        rig.root.position.set(-.54,.87,.09);
        yacht.localToWorld(rig.root.position);rig.root.rotation.y=yacht.rotation.y;
      }
      const stance=strolling?.35*Math.sin(phase*6):0, work=i===6&&boat||i===1&&order;
      rig.leftLeg.rotation.x=-stance;rig.rightLeg.rotation.x=stance;
      rig.leftKnee.rotation.x=Math.max(0,stance)*.7;rig.rightKnee.rotation.x=Math.max(0,-stance)*.7;
      rig.leftArm.rotation.x=work?-.74:stance*.72;rig.rightArm.rotation.x=work?-.83+.13*Math.sin(phase*3.7):-stance*.72-.16;
      rig.leftElbow.rotation.x=work?-.36:-.18;rig.rightElbow.rotation.x=work?-.59:-.27;
      rig.torso.rotation.x=work?.10:0;rig.head.rotation.y=.23*Math.sin(phase*.68);rig.head.rotation.x=.05*Math.cos(phase*.89);
      paintNeighborExpression(rig.face,Math.max(0,1-Math.abs(phase%5.1-.12)/.12),work?.21:.07);
    }
  }

  let loadSky=false;
  return {
    cutaway,
    setTime:sea.setTime,
    update(seconds:number,camera:THREE.Camera,state:GameState|undefined,frames:Partial<Record<CharacterId,SeaVisual>>,low:boolean){
      sea.update(seconds,camera,low);
      lampMat.color.set(0xd9a267).lerp(tint.set(0xffdfae),sea.dusk());
      rockPool.visible=fish.visible=camera.position.y<.10;
      if(fish.visible){
        fish.count=low?12:24;
        for(let i=0;i<fish.count;i++){
          const a=seconds*.73+i*.37,x=10.4+3.1*Math.sin(a)+.11*(i%5),z=-9.2+3.06*Math.cos(a)+.16*(i%5);
          motion.position.set(x,seaFloor(x,z)+.82+.14*Math.sin(a*2),z);
          motion.rotation.set(0,Math.atan2(-Math.cos(a),Math.sin(a)),.03*Math.sin(a*5));
          motion.scale.set(.63+i%6*.09,.77,.57);motion.updateMatrix();fish.setMatrixAt(i,motion.matrix);
        }
        fish.instanceMatrix.needsUpdate=true;
      }
      sceneBall.visible=false;
      sandCastle.visible=!!state?.world.seaVisit?.castle;
      for(let i=0;i<roles.length;i++){
        const x=SEA_DOCK.ski[0]+i*2.16,z=SEA_DOCK.ski[1]-1.45;
        ski[i].position.set(x,seaSurface(x,z,seconds),z);ski[i].rotation.set(0,Math.PI,0);
        ski[i].visible=true;surf[i].visible=false;
      }
      yacht.position.set(SEA_DOCK.yacht[0]+1.8,seaSurface(20.8,1.53,seconds),1.53);yacht.rotation.set(0,Math.PI,0);
      let wakeCount=0,sprayCount=0;
      for(const [i,role] of roles.entries()){
        const s=frames[role], f=s?.frame;
        if(!s||!f)continue;
        const boat=f.prop;
        if(boat){
          const tandem=s.action==='seaSkiDouble', sharedBoat=boat.kind==='yacht'||tandem;
          if(!sharedBoat||role===s.leader){
            const unit=boat.kind==='yacht'?yacht:boat.kind==='ski'?ski[tandem?0:i]:surf[i];
            unit.visible=true;
            unit.position.set(boat.x,boat.y,boat.z);
            unit.rotation.set(boat.pitch,boat.yaw,boat.bank,'YXZ');
          }
          if(tandem)ski[1].visible=false;
          if(boat.kind!=='surf'&&f.wake>.035&&(!sharedBoat||role===s.leader))for(let j=0;j<(low?4:8);j++){
            const phase=(j/8+seconds*.72)%1;
            const trail=(boat.kind==='yacht'?2.8:1.1)+phase*(boat.kind==='yacht'?7.8:5.5)*f.wake;
            const x=boat.x-Math.sin(boat.yaw)*trail,z=boat.z-Math.cos(boat.yaw)*trail;
            motion.position.set(x,seaSurface(x,z,seconds)+.041,z);
            motion.scale.set((.38+.97*phase)*f.wake,1,(.46+.47*phase)*f.wake);
            motion.rotation.set(0,boat.yaw,0);motion.updateMatrix();wash.setMatrixAt(wakeCount++,motion.matrix);
          }
        }
        if(f.splash>.06){
          const count=low?8:16;
          for(let j=0;j<count;j++){
            const a=j*2.399+i*.41,t=(seconds*2.8+j*.143)%1;
            const size=(.07+t*.62)*f.splash,xx=(boat?.x??f.x)+Math.cos(a)*size,zz=(boat?.z??f.z)+Math.sin(a)*size;
            motion.position.set(xx,seaSurface(xx,zz,seconds)+Math.sin(t*Math.PI)*f.splash*.72,zz);
            motion.rotation.set(0,a,0);motion.scale.setScalar((.024+.025*(j%3))*Math.sin(t*Math.PI));
            motion.updateMatrix();spray.setMatrixAt(sprayCount++,motion.matrix);
          }
        }
        if(s.action==='seaCastle')sandCastle.visible=f.progress>.53||sandCastle.visible;
        if(f.pose==='volley'){
          sceneBall.visible=true;
          const t=(f.progress*10)%1,turn=Math.floor(f.progress*10)%2===0?t:1-t;
          sceneBall.position.set(volley.x+(turn-.5)*5.1,1.57+2.01*Math.sin(t*Math.PI),volley.z+Math.sin(t*5)*.49);
        }
      }
      spray.count=sprayCount;wash.count=wakeCount;
      spray.instanceMatrix.needsUpdate=true;wash.instanceMatrix.needsUpdate=true;
      if(!low||!loadSky){
        birds.count=low?6:10;loadSky=true;
        for(let i=0;i<birds.count;i++){
          const b=Math.floor(i/2),side=i%2?1:-1,t=seconds*.27+b*.7;
          motion.position.set(-5.3+b*2.7+Math.sin(t)*5.5+side*.24,7.8+b*.76+Math.cos(t*2)*.37,-16+b*1.20+Math.cos(t)*3.8);
          motion.rotation.set(0,-t,side*(.35+.32*Math.sin(seconds*4.9+b)));
          motion.scale.set(.71,.76,1);motion.updateMatrix();birds.setMatrixAt(i,motion.matrix);
        }
        birds.instanceMatrix.needsUpdate=true;
      }
      updateStaff(seconds,camera,frames,low);
    },
    count:()=>loaded,
    dispose(){
      disposed=true;
      for(const rig of staff.values())releaseSalonAsset(rig.root);
      staff.clear();
      for(const geometry of newGeometry)geometry.dispose();
      assets.clear();
    },
  };
}

function pavement(path:THREE.Group,edge:THREE.Group){
  for(let i=0;i<83;i++){
    const x=-24+i*.584,z=16.09+.66*Math.sin(x*.18);
    box(path,[.564,.031,1.78],[x,.016,z],i%5===0?0xd4ac84:larch);
  }
  for(let x=-25;x<24;x+=2.9){
    const z=16.09+.66*Math.sin(x*.18);
    for(const side of [-1,1])box(edge,[.34,.045,.12],[x,.019,z+side*.94],teak,true);
  }
}
