import {drawNamedMedia} from '../mediaArt';
import type {MediaSelection} from '../shared/mediaCatalog';
import {sandCastleStage} from '../shared/seaLife';
import {seaGuestPoint} from '../shared/seaLife';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {batchRigidParts,cube,drum,plane,softCube,type XYZ} from './ArtKit';
import {lettering,part,round,type LocationResources} from './LocationArt';
import {buildSeaSurface} from './SeaSurface';
import {buildSeaReef} from './SeaReef';
import {SEA_CLIFF,SEA_DOCK,seaSurface,seaCliffRocks,seaCliffStairs,type SeaFrame} from '../shared/seaMotion';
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
  const privacy=new THREE.Group(),interior=new THREE.Group();privacy.name='Cottage bathroom privacy';interior.name='Cottage furnishings';
  const canopy=new THREE.Group();root.add(base,roof,near,far,...sides,privacy,interior,canopy);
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
  for(let i=0;i<19;i++)box(canopy,[.108,.088,3.5],[x-4.3+i*.478,2.60,12],i%2?white:larch);
  const glass=new THREE.MeshStandardMaterial({color:0xbce8e7,transparent:true,opacity:.22,roughness:.26,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  resources.materials.push(glass);
  for(const at of [x0,x1]){
    const side=at<x?sides[0]:sides[1],wallX=at<x?x0:x1;
    const wz=at<x?19.35:20.55,ww=1.8,bottom=1.03,top=2.65;
    for(const [a,b] of [[z0,wz-ww/2],[wz+ww/2,z1]])box(side,[.15,3.20,b-a],[wallX,1.60,(a+b)/2],oat);
    box(side,[.15,bottom,ww],[wallX,bottom/2,wz],oat);box(side,[.15,3.2-top,ww],[wallX,(3.2+top)/2,wz],oat);
    for(const zz of [wz-ww/2+.055,wz,wz+ww/2-.055])box(side,[.18,top-bottom,.09],[wallX,(top+bottom)/2,zz],teak);
    box(side,[.27,.09,ww+.12],[wallX,bottom,wz],larch,true);box(side,[.20,.09,ww],[wallX,top,wz],teak);
    const pane=new THREE.Mesh(plane,glass);pane.rotation.y=Math.PI/2;pane.position.set(wallX,(top+bottom)/2,wz);pane.scale.set(ww-.09,top-bottom-.09,1);side.add(pane);
    for(let i=0;i<14;i++){const y=.18+i*.224;for(const [a,b] of (y>bottom&&y<top?[[z0,wz-ww/2],[wz+ww/2,z1]]:[[z0,z1]]))box(side,[.021,.034,b-a-.03],[wallX+(at<x?-.084:.084),y,(a+b)/2],paleWood[i%5]);}
  }
  box(far,[w,3.2,.15],[x,1.60,z1],oat);
  for(let i=0;i<14;i++)box(far,[w,.038,.023],[x,.18+i*.224,z1+.088],paleWood[i%5]);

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
  const pitch=Math.atan2(1.64,w/2);const run=(w+.90)/2,rise=run*Math.tan(pitch);
  for(const side of [-1,1]){
    const p=box(roof,[Math.hypot(run,rise),.19,d+1.1],[x+side*run/2,4.79-rise/2,z],dark);
    p.rotation.z=-side*pitch;
    for(let i=0;i<=12;i++){
      const xx=(w+.71)*.5*i/12;
      box(roof,[.069,.070,d+1.12],[x+side*xx,4.82-xx*.247,z],i%3===0?0x5e8082:teal);
    }
    const gable=new THREE.Shape();
    gable.moveTo(x0,3.15);gable.lineTo(x,4.79);gable.lineTo(x1,3.15);gable.closePath();
    if(side===1)for(const zz of [z0,z1]){
      const material=new THREE.MeshStandardMaterial({color:oat,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(new THREE.ShapeGeometry(gable),material);
      mesh.position.z=zz;roof.add(mesh);resources.materials.push(material);
    }
  }
  box(roof,[.18,.14,d+1.14],[x,4.86,z],teal,true);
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
  box(base,[1.72,.49,.59],[sofa.x,.245,sofa.z-1.97],larch,true);
  box(base,[1.60,.06,.53],[sofa.x,.52,sofa.z-1.97],teak,true);
  box(base,[.40,.035,.23],[sofa.x,.568,sofa.z-1.97],dark,true);
  box(base,[.08,.12,.08],[sofa.x,.645,sofa.z-1.97],dark,true);
  box(base,[1.36,.74,.075],[sofa.x,.98,sofa.z-1.97],dark,true);
  box(base,[1.29,.67,.085],[sofa.x,.98,sofa.z-1.925],0x536d78,true);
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

  // Woven runner, folded towels and seaside artwork, with no new walk blockers.
  for(let i=0;i<13;i++)box(interior,[2.10,.009,.085],[sofa.x,.043,sofa.z-1.70+i*.081],i%4===0?0xf5dfbd:i%4===1?0xc18055:0xd9a67c);
  for(const side of [-1,1]){
    box(interior,[.47,.05,.31],[bed.x+side*.85,.775,bed.z-.58],side<0?oat:0xd1e0d2,true);
    box(interior,[.37,.055,.25],[bed.x+side*.85,.82,bed.z-.58],side<0?white:0xb2c9b8,true);
    box(interior,[.11,.16,.11],[tr.x+side*.43,.985,tr.z],side<0?white:teal,true);
    box(interior,[.25,.025,.18],[tr.x+side*.43,.925,tr.z],oat,true);
  }
  const gallery=new THREE.Group();gallery.position.set(bed.x,1.96,z1-.10);interior.add(gallery);
  box(gallery,[2.10,1.10,.065],[0,0,0],teak,true);
  box(gallery,[1.95,.96,.030],[0,0,-.045],0xf1d3a6);
  box(gallery,[1.87,.45,.028],[0,-.23,-.063],0x508c95);
  box(gallery,[1.87,.15,.030],[0,-.43,-.082],0xe9bd87);
  for(let i=0;i<5;i++){const p=box(gallery,[.31,.045,.02],[-.65+i*.31,-.18-(i%2)*.10,-.087],0xc7e4da);p.rotation.z=(i%2?.025:-.03);}
  part(gallery,[.20,.20,.02],[.49,.22,-.077],0xffe6a8,drum).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){box(interior,[.12,.16,.12],[kitchen.x+.10+i*.16,.99,kitchen.z+.24],i%2?teal:oat,true);}
  box(interior,[.26,.025,.24],[kitchen.x+.54,.92,kitchen.z-.15],0x6d7f79,true);
  for(const dx of [-.08,.08])round(interior,.045,.038,[kitchen.x+.54+dx,.955,kitchen.z-.15],oat);
  for(let i=0;i<3;i++)box(interior,[.30,.037,.24],[kitchen.x-.14,.945+i*.04,kitchen.z+.24],oat,true);
  box(interior,[.42,.09,.33],[bath.x-.51,.95,bath.z+.48],teak,true);
  for(let i=0;i<3;i++)box(interior,[.31,.06,.24],[bath.x-.51,1.02+i*.06,bath.z+.48],i%2?0xa9cdc1:white,true);
  // Side partition and a rear screen occupy the existing bathroom footprint.
  box(privacy,[.07,1.30,1.10],[bath.x-1.23,.65,bath.z],larch);
  box(privacy,[1.02,1.30,.07],[bath.x-.56,.65,bath.z-.49],larch);
  for(let i=0;i<10;i++)box(privacy,[.055,1.92,.074],[bath.x-1.23,.99,bath.z-.48+i*.104],i%2?teak:larch);
  box(privacy,[.10,.08,1.10],[bath.x-1.23,1.99,bath.z],teak);
  for(let i=0;i<9;i++)box(privacy,[.10,1.89,.054],[bath.x-.98+i*.105,.99,bath.z-.49],i%2?larch:teak);
  box(privacy,[.99,.08,.11],[bath.x-.56,1.97,bath.z-.49],teak);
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
  for(const g of [base,roof,far,near,...sides,privacy,interior,canopy])batchRigidParts(g,true);
  return (eye:THREE.Vector3,target:THREE.Vector3,hideRoof=false)=>{
    const close=target.x>x0-.45&&target.x<x1+.45&&target.z>z0-.52&&target.z<z1+.48&&eye.distanceTo(target)<30;
    const dx=eye.x-target.x,dz=eye.z-target.z;
    roof.visible=!hideRoof&&!close;
    canopy.visible=!(eye.distanceTo(target)<18&&target.x>x-5.3&&target.x<x+5.3&&target.z>10&&target.z<14.5);
    privacy.visible=!(close&&target.x>bath.x-2&&target.z>bath.z-1.8&&target.z<bath.z+1.8);
    near.visible=!close||dz>=-.12;
    far.visible=!close||dz<=.12;
    sides[0].visible=!close||dx>=-.12;
    sides[1].visible=!close||dx<=.12;
  };
}

function pavilion(g:THREE.Group,x:number,z:number,width:number,depth:number,bar=false,canopy=g){
  box(g,[width,.11,depth],[x,-.04,z],teak);
  for(let i=0;i<Math.floor(width/.26);i++)box(g,[.244,.029,depth-.08],[x-width/2+.13+i*.26,.025,z],i%3?larch:oat);
  for(const side of [-1,1])for(const end of [-1,1]){
    const xx=x+side*(width*.46),zz=z+end*(depth*.46);
    box(g,[.143,2.61,.14],[xx,1.31,zz],dark,true);
    box(g,[.21,.11,.21],[xx,2.64,zz],larch,true);
  }
  for(let i=0;i<18;i++){
    const dx=-width*.54+i*width*1.08/17;
    const over=box(canopy,[width*.06,.082,depth+1.08],[x+dx,2.76,z],i%3===0?oat:bar?teal:larch);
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
    // Bar equipment and fruit display share the counter footprint.
    box(g,[.56,.31,.40],[x-.92,1.14,z+.44],dark,true);
    box(g,[.48,.06,.34],[x-.92,.997,z+.64],0xc2c9ba,true);
    for(const dx of [-.14,.14])round(g,.055,.10,[x-.92+dx,1.08,z+.63],oat);
    for(let i=0;i<5;i++){const xx=x+.48+(i%3)*.14;part(g,[.075,.075,.075],[xx,1.06+Math.floor(i/3)*.10,z+.52],i%2?0xe8a347:0x9ebd67,softCube);}
    box(g,[.55,.064,.30],[x+.61,1.012,z+.52],teak,true);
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
  { title:'Спасатель', index:1, x:-1.6,z:7.0, top:0xe79577, bottom:0x514f4b },
  { title:'Капитан «Авроры»', index:12, x:19,z:5.4, top:0xf5ebca, bottom:0x30515c },
  { title:'Гость курорта', index:4, x:-3.7,z:15.9, top:0xd3a4b1, bottom:0x5d7763 },
  {title:'Beach guest',index:0,x:-7.9,z:5.25,top:0xc9a3a1,bottom:0xd9c7aa},
  {title:'Beach guest',index:2,x:2.9,z:6.5,top:0xdbe0cb,bottom:0x688d9b},
  {title:'Promenade guest',index:11,x:-1.6,z:17.4,top:0xe1bb78,bottom:0x70858a},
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
  const tvCanvas=typeof document!=='undefined'?document.createElement('canvas'):undefined;
  if(tvCanvas){tvCanvas.width=256;tvCanvas.height=144;}
  const tvCtx=tvCanvas?.getContext('2d'),tvTexture=tvCanvas?new THREE.CanvasTexture(tvCanvas):undefined;
  let tvStamp='';
  if(tvTexture){tvTexture.colorSpace=THREE.SRGBColorSpace;resources.textures.push(tvTexture);
    const mat=new THREE.MeshBasicMaterial({map:tvTexture});resources.materials.push(mat);
    const display=new THREE.Mesh(plane,mat);display.scale.set(1.25,.63,1);display.position.set(SEA_SITES.sofa.x,.98,SEA_SITES.sofa.z-1.880);root.add(display);}
  function tvUpdate(media?:{selection:MediaSelection;elapsed:number}){
    if(!tvCtx||!tvTexture)return;
    const key=media?media.selection.id+':'+Math.floor(media.elapsed*12):'idle';if(key===tvStamp)return;tvStamp=key;
    if(media)drawNamedMedia(tvCtx,media.selection,media.elapsed);
    else {tvCtx.fillStyle='#141923';tvCtx.fillRect(0,0,256,144);tvCtx.fillStyle='#e50914';tvCtx.font='bold 30px sans-serif';tvCtx.textAlign='center';tvCtx.fillText('NETFLIX',128,70);tvCtx.fillStyle='#ffffff';tvCtx.font='12px sans-serif';tvCtx.fillText('INCLUDED',128,94);tvCtx.textAlign='start';}
    tvTexture.needsUpdate=true;
  }
  tvUpdate();
  pavement(structure,decoration);
  pavilion(structure,-4,20.87,5.45,3.2);
  const barCanopy=new THREE.Group();root.add(barCanopy);pavilion(structure,7.7,12.37,5.35,3.9,true,barCanopy);batchRigidParts(barCanopy,true);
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
  for(const r of seaCliffRocks()){
    const stone=part(decoration,[r.sx,r.h,r.sz],[r.x,r.y,r.z],r.i%3===0?0x9c9b8c:r.i%3===1?0x788881:0xb1a48f,rock,'wood');
    stone.rotation.y=r.i*2.399;
  }
  const stairs=seaCliffStairs();
  for(const [i,step] of stairs.entries()){
    box(structure,[1.99,.18,.43],[cliff.x,step.y-.09,step.z],i%2?larch:oat);
    for(const side of [-1,1]){
      if(i%4===0)box(structure,[.104,.87,.104],[cliff.x+side*.97,step.y+.41,step.z],handrail,true);
      if(i%5===0)box(structure,[.18,Math.max(.18,step.y),.20],[cliff.x+side*.75,step.y/2-.06,step.z],teak);
    }
  }
  for(const side of [-1,1]){
    pole(structure,[cliff.x+side*.97,.83,cliff.land],[cliff.x+side*.97,cliff.top+.83,cliff.stairEnd],.055,handrail);
    box(structure,[.10,.87,.10],[cliff.x+side*1.03,cliff.top+.41,cliff.edge+.12],handrail);
    pole(structure,[cliff.x+side*1.03,cliff.top+.83,cliff.stairEnd],[cliff.x+side*1.03,cliff.top+.83,cliff.edge+.12],.052,handrail);
    box(structure,[.24,cliff.top,.25],[cliff.x+side*.80,cliff.top/2-.08,cliff.edge+.45],teak);
  }
  box(structure,[2.25,.17,1.53],[cliff.x,cliff.top-.087,cliff.edge+.60],oat);
  for(let i=0;i<8;i++)box(structure,[2.19,.014,.025],[cliff.x,cliff.top+.006,cliff.edge-.13+i*.19],teak);
  for(const x of [-29.5,-28.3,-26.8,32.2,34.8,37.2])for(let i=0;i<4;i++){
    const z=4.3+i*5.2,xoff=x+.63*Math.cos(i*2+x),h=1.1+(i%3)*.47;
    part(decoration,[1.48,h,2.38],[xoff,h*.25,z],i%2?0xa9a594:0x7e9086,rock,'wood').rotation.y=x*.07+i;
  }

  const umbrellas:THREE.Group[]=[];
  for(const [x,z,r] of [[-11.2,8.15,0],[-8.75,10.05,.14],[-14.3,7.4,-.14],[-2.8,11.74,.22],[4.2,9.01,.31],[-16.1,11.15,0]] as const) {
    umbrellas.push(model('umbrella',[x,0,z+.19],r,.86));
    for(const side of [-1,1]){
      const lounger=model('lounger',[x+side*.73,0,z-.30],Math.PI+r,.96);
      if(x===SEA_SITES.sun.x)lounger.scale.z=1.18;
      if(x===SEA_SITES.sun.x){
        box(decoration,[.55,.026,.29],[x+side*.73,.543,z+.44],0x40b8ac,true);
        box(decoration,[.43,.009,.035],[x+side*.73,.560,z+.44],white);
      }
      box(decoration,[.55,.025,.7],[x+side*.74,.541,z-.025],side<0?white:0xb8cfc0);
      box(decoration,[.31,.45,.28],[x+side*1.24,.23,z+.52],side<0?coral:teal,true);
      // Folded towel stripes and beach bag handles on the existing side table.
      for(let j=0;j<3;j++)box(decoration,[.53,.009,.035],[x+side*.74,.556,z-.23+j*.15],side<0?teal:oat);
      const bagX=x+side*1.24,bagZ=z+.52;
      box(decoration,[.23,.048,.22],[bagX,.48,bagZ],larch,true);
      for(const dx of [-.08,.08])box(decoration,[.023,.13,.025],[bagX+dx,.55,bagZ],teak,true);
      box(decoration,[.18,.024,.025],[bagX,.615,bagZ],teak,true);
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
    [-.35,0,11.8],[2.67,0,10.43],[3.6,0,16.3],[3.5,0,25.2],[12.35,0,13.8],[16.4,0,10.35],
    [20.4,0,14.23],[24.6,0,18.75],[23.53,0,11.81],[20.5,0,25.8],[-8.45,0,19.5],[-5.65,0,14.7],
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
  const yacht=model('yacht',[SEA_DOCK.yacht[0],-.19,SEA_DOCK.yacht[1]],Math.PI);
  // Lightweight furnishings are parented to the actual vessel.
  const yachtDetails=new THREE.Group();yachtDetails.name='Aurora deck accessories';yacht.add(yachtDetails);
  for(const side of [-1,1]){
    box(yachtDetails,[.36,.16,.17],[side*.61,1.23,-1.62],oat,true).rotation.z=side*.12;
    box(yachtDetails,[.29,.032,.42],[side*.84,.97,-.93],0xd4e1d8,true);
  }
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.19,.022,6,16),new THREE.MeshStandardMaterial({color:0x34494b,roughness:.55}));
  wheel.position.set(-.53,1.55,.29);wheel.rotation.x=-.40;yachtDetails.add(wheel);resources.materials.push(wheel.material);
  for(let i=0;i<3;i++){const spoke=box(yachtDetails,[.025,.18,.025],[-.53,1.55,.29],dark);spoke.rotation.z=i*Math.PI/3;}
  for(const center of [-.56,.56]){
    for(const x of [center-.20,center+.20])pole(yachtDetails,[x,.12,-3.22],[x,.90,-2.83],.025,dark);
    for(let i=0;i<3;i++)box(yachtDetails,[.40,.035,.095],[center,.35-i*.15,-3.15],0x9caead,true);
  }
  const surf=roles.map(()=>model('surf',[0,0,0]));
  const lessonBoard=model('surf',[0,0,0]);lessonBoard.visible=false;
  let reef:ReturnType<typeof buildSeaReef>|undefined;
  const splashMat=new THREE.MeshBasicMaterial({color:0xc9f6f1,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  const wakeMat=new THREE.MeshBasicMaterial({color:0xe5f9e9,transparent:true,opacity:.33,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  const spray=new THREE.InstancedMesh(little,splashMat,34),wash=new THREE.InstancedMesh(new THREE.RingGeometry(.72,1,18).rotateX(-Math.PI/2),wakeMat,16);
  spray.count=0;wash.count=0;wash.renderOrder=2;spray.renderOrder=3;spray.frustumCulled=wash.frustumCulled=false;root.add(spray,wash);
  resources.materials.push(splashMat,wakeMat);
  const ballGeo=new THREE.SphereGeometry(.125,20,14),ballColors=new Float32Array(ballGeo.getAttribute('position').count*3);
  const ballPalette=[new THREE.Color(0xf4eee2),new THREE.Color(0x287aab),new THREE.Color(0xf2bc38)];
  const ballPositions=ballGeo.getAttribute('position');
  for(let i=0;i<ballPositions.count;i++){const angle=Math.atan2(ballPositions.getZ(i),ballPositions.getX(i))+Math.PI+ballPositions.getY(i)*14;
    const c=ballPalette[Math.floor(THREE.MathUtils.euclideanModulo(angle,Math.PI*2)/(Math.PI*2/6))%3];ballColors.set([c.r,c.g,c.b],i*3);}
  ballGeo.setAttribute('color',new THREE.BufferAttribute(ballColors,3));
  const ballMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65});
  resources.materials.push(ballMat);newGeometry.add(ballGeo);const sceneBall=new THREE.Mesh(ballGeo,ballMat);root.add(sceneBall);sceneBall.visible=false;
  const sandCastle=new THREE.Group();root.add(sandCastle);
  const sand=SEA_SITES.sand, castleVariants:THREE.Group[][]=[];
  const tower=(g:THREE.Group,dx:number,dz:number,h:number,r:number)=>{
    round(g,r,h,[sand.x+dx,h/2,sand.z+dz],0xc79d62);
    for(let i=0;i<6;i++)box(g,[.075,.087,.07],[sand.x+dx+r*.79*Math.cos(i*1.047),h+.033,sand.z+dz+r*.79*Math.sin(i*1.047)],0xd3aa72);
  };
  for(let variant=0;variant<3;variant++){
    const stages=Array.from({length:3},()=>new THREE.Group());castleVariants.push(stages);sandCastle.add(...stages);
    const [base,walls,top]=stages,scale=variant===1?.85:1;
    round(base,.63*scale,.095,[sand.x,.047,sand.z],0xc9a46e);
    tower(base,0,0,.26,.26*scale);
    for(const side of [-1,1]){
      tower(walls,side*.44*scale,-.25,.25+variant*.045,.15);
      tower(top,side*.44*scale,.30,.34+variant*.04,.15);
      box(walls,[.10,.19,.53],[sand.x+side*.44*scale,.095,sand.z+.015],0xcaa16b);
      box(top,[.32,.19,.10],[sand.x+side*.28*scale,.095,sand.z+.30],0xcaa16b);
    }
    tower(top,0,0,.52+variant*.11,.23*scale);
    if(variant===2){box(top,[.018,.31,.018],[sand.x,.77,sand.z],teak);box(top,[.20,.12,.02],[sand.x+.10,.86,sand.z],coral);}
    for(const stage of stages){batchRigidParts(stage,true);stage.visible=false;}
  }
  const bucket=new THREE.Group();root.add(bucket);
  const pail=new THREE.Mesh(new THREE.CylinderGeometry(.13,.105,.23,14,1,true),new THREE.MeshStandardMaterial({color:0x41949b,side:THREE.DoubleSide}));
  pail.position.set(sand.x-1.10,.12,sand.z+.38);bucket.add(pail);newGeometry.add(pail.geometry);resources.materials.push(pail.material);
  round(bucket,.106,.022,[sand.x-1.10,.015,sand.z+.38],teal);
  box(bucket,[.05,.30,.035],[sand.x+1.12,.15,sand.z+.38],coral).rotation.z=.34;
  box(bucket,[.15,.10,.045],[sand.x+1.06,.048,sand.z+.38],coral).rotation.z=.34;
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
    const lesson=Object.values(frames).some(s=>s.action==='seaSurfLesson');
    for(const [i,s] of staffSites.entries()){
      const guest=i>=8?seaGuestPoint(i-8,seconds):undefined;
      const pos= i===6&&boat?yacht.position:guest??s;
      const nearby=Math.hypot(pos.x-camera.position.x,pos.z-camera.position.z)<(low?10:17) && camera.position.y<16&&camera.position.y>-.25;
      const guestAllowed=!guest||!low||i<10;
      const relevant=guestAllowed&&(nearby||((i===6&&boat)||(i===1&&order)||(i===2&&lesson)));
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
      const idle=guest?.motion;
      const servicePhase=(seconds+i*1.7)%18;
      rig.cup.visible=i===1&&(order||servicePhase<5)||idle==='drink';
      rig.phone.visible=idle==='phone'||i===0&&servicePhase>11;
      rig.book.visible=idle==='read'||i===3&&servicePhase>12;
      rig.tote.visible=i===7||guest?.motion==='walk'&&i===8;
      const phase=seconds+i*.83, strolling=i===7||guest?.motion==='walk';
      rig.root.rotation.x=0;rig.root.rotation.z=0;
      rig.leftLeg.rotation.z=rig.rightLeg.rotation.z=0;rig.leftArm.rotation.z=0;
      rig.root.position.set(guest?.x??s.x+(i===7?Math.sin(phase*.19)*3.3:0),0,guest?.z??s.z);
      const facing=guest?.yaw??(i===7?(Math.cos(phase*.19)>0?Math.PI/2:-Math.PI/2):0);
      const turn=THREE.MathUtils.euclideanModulo(facing-rig.root.rotation.y+Math.PI,Math.PI*2)-Math.PI;rig.root.rotation.y+=turn*.32;
      if(i===6&&boat){
        rig.root.position.set(-.54,.59,-.06);
        yacht.updateMatrixWorld(true);
        yacht.localToWorld(rig.root.position);rig.root.rotation.copy(yacht.rotation);
      }
      const stance=strolling?.35*Math.sin(phase*6)*(guest?.gait??1):0, work=i===6&&boat||i===1&&(order||servicePhase<5);
      rig.leftLeg.rotation.x=-stance;rig.rightLeg.rotation.x=stance;
      rig.leftKnee.rotation.x=Math.max(0,stance)*.7;rig.rightKnee.rotation.x=Math.max(0,-stance)*.7;
      if(i===6&&boat){rig.leftLeg.rotation.x=rig.rightLeg.rotation.x=-1.12;rig.leftKnee.rotation.x=rig.rightKnee.rotation.x=1.12;}
      rig.leftArm.rotation.x=work?-.74:stance*.72;rig.rightArm.rotation.x=work?-.83+.13*Math.sin(phase*3.7):-stance*.72-.16;
      rig.leftElbow.rotation.x=work?-.36:-.18;rig.rightElbow.rotation.x=work?-.59:-.27;
      rig.torso.rotation.x=work?.10:0;rig.head.rotation.y=.23*Math.sin(phase*.68);rig.head.rotation.x=.05*Math.cos(phase*.89);
      rig.rightArm.rotation.z=0;
      if(rig.phone.visible){rig.rightArm.rotation.x=-.76;rig.rightElbow.rotation.x=-1.38;rig.head.rotation.x=.22;}
      else if(rig.book.visible){rig.leftArm.rotation.x=-.68;rig.leftElbow.rotation.x=-1.18;rig.head.rotation.x=.20;}
      else if(idle==='drink'){const sip=THREE.MathUtils.smoothstep(servicePhase,1,2.4)*(1-THREE.MathUtils.smoothstep(servicePhase,4,5.5));rig.rightArm.rotation.x=-.38-.63*sip;rig.rightElbow.rotation.x=-.70-.83*sip;}
      else if(idle==='wave'||i===2&&servicePhase>7&&servicePhase<10){rig.rightArm.rotation.x=-1.45;rig.rightArm.rotation.z=-.42-.21*Math.sin(phase*6);rig.rightElbow.rotation.x=-.45;}
      else rig.rightArm.rotation.z=0;
      paintNeighborExpression(rig.face,Math.max(0,1-Math.abs(phase%5.1-.12)/.12),work?.21:.07);
    }
  }

  let loadSky=false;
  return {
    cutaway(eye:THREE.Vector3,target:THREE.Vector3,hideRoof=false){cutaway(eye,target,hideRoof);barCanopy.visible=!(eye.distanceTo(target)<15&&Math.abs(target.x-7.7)<4&&Math.abs(target.z-13.2)<3.6);
      const terrace=eye.distanceTo(target)<16&&Math.abs(target.x+15.95)<3.2&&Math.abs(target.z-12.4)<1.9;
      const sun=SEA_SITES.sun,closeSun=eye.distanceTo(target)<8&&Math.hypot(target.x-sun.x,target.z-sun.z)<2.6;
      for(const umbrella of umbrellas)umbrella.visible=!(terrace&&Math.hypot(umbrella.position.x+15.95,umbrella.position.z-12.4)<1.6||closeSun&&Math.hypot(umbrella.position.x-sun.x,umbrella.position.z-sun.z)<2.1);
    },
    setTime:sea.setTime,
    update(seconds:number,camera:THREE.Camera,state:GameState|undefined,frames:Partial<Record<CharacterId,SeaVisual>>,low:boolean,media?:{selection:MediaSelection;elapsed:number}){
      tvUpdate(media);
      sea.update(seconds,camera,low);
      lampMat.color.set(0xd9a267).lerp(tint.set(0xffdfae),sea.dusk());
      if(camera.position.y<.10)reef??=buildSeaReef(root,resources);
      reef?.update(seconds,camera,frames,low);
      sceneBall.visible=false;
      const building=Object.values(frames).find(s=>s.action==='seaCastle'&&s.leader===roles.find(r=>frames[r]===s))??Object.values(frames).find(s=>s.action==='seaCastle');
      const castle=sandCastleStage(state?.world.seaVisit?.castle,building?.seed,building?.frame.progress);
      sandCastle.visible=castle.stage>0;
      for(const [i,stages] of castleVariants.entries())for(const [j,g] of stages.entries())g.visible=castle.variant===i&&j<castle.stage;
      for(let i=0;i<roles.length;i++){
        const x=SEA_DOCK.ski[0]+i*2.16,z=SEA_DOCK.ski[1]-1.45;
        ski[i].position.set(x,seaSurface(x,z,seconds),z);ski[i].rotation.set(0,Math.PI,0);
        ski[i].visible=true;surf[i].visible=false;
      }
      yacht.position.set(SEA_DOCK.yacht[0],seaSurface(...SEA_DOCK.yacht,seconds),SEA_DOCK.yacht[1]);yacht.rotation.set(.055*Math.sin(seconds*2.9),Math.PI,0,'YXZ');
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
        // Castle geometry is selected once per frame, outside the per-player loop.
        if(f.volley?.ball&&!sceneBall.visible){const b=f.volley.ball;sceneBall.visible=true;sceneBall.position.set(b.x,b.y,b.z);sceneBall.rotation.set(b.spin*.7,b.spin*.4,b.spin);}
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
      // Vessel contacts update every frame, independent of the throttled NPC animation update.
      const lesson=Object.values(frames).find(s=>s.action==='seaSurfLesson');
      const instructor=staff.get(2),lf=lesson?.frame,b=lf?.prop;
      lessonBoard.visible=false;
      if(instructor&&lf&&b?.kind==='surf'){
        instructor.root.visible=true;
        const water=!b.carried, x=lf.x+2.25,z=lf.z+.15;
        if(water){
          const y=seaSurface(x,z,seconds)+.025;
          lessonBoard.visible=true;lessonBoard.position.set(x,y,z);
          lessonBoard.rotation.set(b.pitch,b.yaw,b.bank*.65,'YXZ');
          const standing=lf.pose==='surf'||lf.pose==='popUp', rise=lf.pose==='surf'?1:lf.pose==='popUp'?(lf.motion??0):0;
          const tilt=standing?Math.PI*.5*(1-rise):Math.PI*.5;
          instructor.root.position.set(x,y+.13,z);
          instructor.root.rotation.set(tilt,b.yaw+Math.PI*.5*rise,b.bank*.65,'YXZ');
          if(rise<1){instructor.root.position.x-=Math.sin(b.yaw)*.70*(1-rise);instructor.root.position.z-=Math.cos(b.yaw)*.70*(1-rise);}
          const stroke=seconds*3.4;
          instructor.leftArm.rotation.set(-1.35+.65*Math.sin(stroke)*(1-rise),0,-.8*rise);
          instructor.rightArm.rotation.set(-1.35-.65*Math.sin(stroke)*(1-rise),0,.8*rise);
          instructor.leftElbow.rotation.x=instructor.rightElbow.rotation.x=-.45;
          instructor.leftLeg.rotation.x=-.28*rise;instructor.rightLeg.rotation.x=-.40*rise;
          instructor.leftKnee.rotation.x=.48*rise;instructor.rightKnee.rotation.x=.60*rise;
          instructor.torso.rotation.x=.10*rise;instructor.head.rotation.x=-.35*(1-rise);
        }else{
          instructor.root.position.set(x,0,z);instructor.root.rotation.set(0,lf.yaw,0);
          instructor.leftLeg.rotation.x=.28*Math.sin(seconds*6);instructor.rightLeg.rotation.x=-instructor.leftLeg.rotation.x;
          instructor.leftKnee.rotation.x=instructor.rightKnee.rotation.x=.1;
        }
      }
      const captain=staff.get(6);
      if(captain&&Object.values(frames).some(s=>s.frame.prop?.kind==='yacht')){
        yacht.updateMatrixWorld(true);
        captain.root.position.set(-.54,.59,-.06);
        yacht.localToWorld(captain.root.position);
        captain.root.rotation.copy(yacht.rotation);
        // Re-evaluate the entire helm pose at render cadence, not the shore NPC tick.
        captain.root.visible=true;
        captain.leftLeg.rotation.set(-1.12,0,-.055);captain.rightLeg.rotation.set(-1.12,0,.055);
        captain.leftKnee.rotation.x=captain.rightKnee.rotation.x=1.12;
        captain.leftArm.rotation.set(-.74,0,-.10);captain.rightArm.rotation.set(-.78,0,.10);
        captain.leftElbow.rotation.x=-.44;captain.rightElbow.rotation.x=-.52;
        captain.torso.rotation.set(.06,0,0);captain.head.rotation.set(.025,.16*Math.sin(seconds*.63),0);
      }
    },
    count:()=>loaded,
    lifeStats:()=>({loaded:staff.size,visible:[...staff.entries()].filter(([,r])=>r.root.visible).map(([i,r])=>({i,x:r.root.position.x,z:r.root.position.z}))}),
    reefStats:()=>reef?.stats()??{visible:false,fish:0,bubbles:0},
    dispose(){
      disposed=true;reef?.dispose();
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
