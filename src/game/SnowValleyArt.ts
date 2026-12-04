import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { batchRigidParts,cube,drum,plane,softCube,type XYZ } from './ArtKit';
import { lettering,painted,part,type LocationResources } from './LocationArt';
import { buildFamilyCar } from './FamilyCarArt';
import { marketCashier } from './MarketArt';
import { SNOW_CHALET,SNOW_FLOOR,SNOW_ICE,SNOW_LAYOUT,SNOW_PETS,SNOW_TUB,SNOW_SKATE_CONTACT,SNOW_MENU,SNOW_WALK_POINTS,snowWalkClearance,snowServingPoint,snowActivity,snowBallFrame,snowBuildStage,snowHill,snowLane,snowMeal,snowWeather,snowSkateActive,snowSkateScale,snowTubeFrame,type SnowAction } from '../shared/snowValley';
import type { Station } from '../shared/locations';
import type { CharacterId,GameState } from '../shared/protocol';
import { clockMinutes } from '../shared/locations';
import { ceramicPlate,selectIndoorDish } from './MealArt';
import { buildSnowLandscape } from './SnowValleyLandscape';
import { buildSnowBathroom } from './SnowValleyBathroom';
import {drawConsoleFrame} from './ConsoleFrames';
import {buildConsoleModel} from './ConsoleArt';
import {stopUfcHighlight} from './UfcHighlights';

const wood=0x9b6240, dark=0x43332a, paper=0xf5ebd9, rock=0x5d686b, copper=0xbe8555;
const ice=0x93c6d9;
const arch=(parent:THREE.Object3D,size:XYZ,at:XYZ,color:number,soft=false)=>part(parent,size,at,color,soft?softCube:cube);
const ball=new THREE.IcosahedronGeometry(1,1);
type Sport={action:SnowAction;elapsed:number;seconds:number;paired:boolean;position:THREE.Vector3; yaw:number; tubeAlpha:number;tubeRun?:import('../shared/snowValley').SnowTubeRun;consoleMatch?:import('../shared/consoleCatalog').ConsoleMatch;spill?:number};
const roles=['vlad','alina'] as const;
const signColors:[string,string]=['#332d2c','#fbe6c5'];

export function snowPickGroup(station:Station,resources:LocationResources) {
  const group=new THREE.Group();
  group.position.set(station.center.x,0,station.center.z);
  const material=new THREE.MeshBasicMaterial({visible:false});
  resources.materials.push(material);
  const hit=new THREE.Mesh(cube,material);
  hit.position.y=.59;
  hit.scale.set(station.width,1.18,station.depth);
  if(station.id==='snow-cafe-counter'){hit.position.y=.79;hit.scale.y=1.58;}
  if(station.id==='snow-media'){
    const tvHit=new THREE.Mesh(cube,material);tvHit.position.set(0,1.53,-10.39-station.center.z);tvHit.scale.set(2.65,1.52,.25);group.add(tvHit);
  }
  if(station.id==='snow-cafe'){hit.position.z=.42;hit.scale.z=1.03;}
  group.add(hit);
  return group;
}

function track(root:THREE.Group) {
  const positions:number[]=[], colors:number[]=[], index:number[]=[];
  const rgb=new THREE.Color();
  const columns=[-3.04,-2.62,-2.15,-1.34,-.53,0,.53,1.34,2.15,2.62,3.04];
  for(let row=0;row<=76;row++){
    const t=row/76, h=snowHill(t), bend=.55*Math.sin(t*Math.PI*2);
    for(const [col,offset] of columns.entries()){
      const edge=col<2||col>8, crest=col===5;
      positions.push(11.2+offset+bend,h+(edge?.52:crest?.23:0),-11.50+t*21.1);
      rgb.setHex(edge?0xd4e5ef:crest?0xe1edf6:col%3?0xc1dae8:0xb1ccdd).multiplyScalar(.96+.04*Math.sin(row*.7+col));
      colors.push(rgb.r,rgb.g,rgb.b);
      const n=positions.length/3-1;
      if(row&&col)index.push(n-1,n,n-1-columns.length,n,n-columns.length,n-1-columns.length);
    }
    if(row%5===0)for(const side of [-1,1]){
      const x=11.2+bend+side*2.88,z=-11.50+t*21.1;
      arch(root,[.10,.66,.10],[x,h+.55,z],dark);
      arch(root,[.17,.07,.17],[x,h+.90,z],paper);
      if(row<75){
        const ahead=(row+5)/76, nextZ=-11.5+ahead*21.1,nextY=snowHill(ahead)+.69;
        const beam=arch(root,[.073,.076,Math.hypot(nextZ-z,nextY-h-.69)],[x,(h+.69+nextY)/2,(z+nextZ)/2],wood);
        beam.rotation.x=-Math.atan2(nextY-h-.69,nextZ-z);
      }
    }
  }
  // Close the elevated track sides with a snow embankment, instead of a
  // floating sheet. The footprint stays exactly inside the existing rails.
  for(const side of [-1,1]){
    for(let row=0;row<=76;row++){
      const t=row/76,z=-11.50+t*21.1,x=11.2+.55*Math.sin(t*Math.PI*2)+side*3.04,h=snowHill(t)+.52;
      const j=positions.length/3;
      positions.push(x,h,z,x,-.025,z);
      for(const tint of [0xd4e5ef,0xb5cbd7]){
        rgb.setHex(tint).multiplyScalar(.96+.04*Math.sin(row*.7));colors.push(rgb.r,rgb.g,rgb.b);
      }
      if(row)index.push(j-2,j,j-1,j,j+1,j-1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(index);geo.computeVertexNormals();
  // Track is seen from above and from the valley below.
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const route=new THREE.Mesh(geo,material);root.add(route);
  for(const x of [8.14,14.24])arch(root,[.17,3.7,.20],[x,1.81,-11.50],rock);
  for(let i=0;i<13;i++){
    const height=(i+1)*.274,z=-15.15+i*.263;
    arch(root,[4.38,.22,.30],[11.2,height-.11,z],i%2?wood:0x9d694b);
    arch(root,[4.38,.026,.057],[11.2,height+.004,z+.138],paper);
    for(const x of [9.06,13.34])if(i%3===0)arch(root,[.098,.81,.106],[x,height+.39,z],dark);
  }
  for(const x of [9.06,13.34]){
    const rail=arch(root,[.102,.098,4.52],[x,2.52,-13.49],wood);
    rail.rotation.x=-.81;
  }
  arch(root,[6.1,.22,1.05],[11.2,3.58,-11.92],wood);
  return material;
}

function floorMap(resources:LocationResources) {
  return painted(resources,768,768,ctx=>{
    const tot=768,scale=tot/(SNOW_FLOOR.maxZ-SNOW_FLOOR.minZ);
    const wash=ctx.createLinearGradient(0,0,720,640);
    wash.addColorStop(0,'#d4e4ee');wash.addColorStop(.52,'#edf4f7');wash.addColorStop(1,'#dce9ee');
    ctx.fillStyle=wash;ctx.fillRect(0,0,tot,tot);
    ctx.translate(17*tot/33,16*scale);ctx.scale(tot/33,scale);
    const paths=[[[-5.2,15],[-4.8,11],[-3.4,8],[-1.3,1.0],[-.25,-11]],[[-4.8,11],[-11.2,10.8],[-14.8,7.3],[-14.8,1.5],[-8.1,1.6]],[[-4.8,11],[3.6,11.1],[7.2,11],[11.2,10.5]],[[8,11],[7.6,1],[7.55,-12.8],[11.2,-13.3]],SNOW_WALK_POINTS.map(p=>[p.x-.32,p.z])];
    for(const points of paths){
      ctx.beginPath();ctx.moveTo(...points[0] as [number,number]);
      for(const [x,z] of points.slice(1))ctx.lineTo(x,z);
      ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#a1b4be';ctx.lineWidth=1.89;ctx.stroke();
      ctx.strokeStyle='#d5cec2';ctx.lineWidth=1.53;ctx.stroke();
      // Compacted snow over the path, without road-like dashed markings.
      ctx.strokeStyle='#e7e4dc';ctx.lineWidth=1.19;ctx.stroke();
      ctx.strokeStyle='#c9d2d6';ctx.lineWidth=.034;ctx.setLineDash([.24,.48]);ctx.stroke();ctx.setLineDash([]);
    }
    for(let i=0;i<1200;i++){
      const x=Math.sin(i*18.57)*16,z=Math.cos(i*i*13.611)*15.9;
      ctx.fillStyle=i%4?'#edfbff4a':'#819db22a';
      ctx.beginPath();ctx.ellipse(x,z,.025+i%6*.020,.023+i%5*.017,i,0,Math.PI*2);ctx.fill();
    }
  });
}

function particleSnow(root:THREE.Group,resources:LocationResources){
  const count=140, points=new Float32Array(count*3);
  for(let i=0;i<count;i++){points[i*3]=-17+(i*7.77)%34;points[i*3+1]=(i*5.39)%6;points[i*3+2]=-16+(i*4.77)%32;}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(points,3));
  const seconds={value:0};
  const material=new THREE.ShaderMaterial({
    uniforms:{seconds}, transparent:true,depthWrite:false,
    vertexShader:`uniform float seconds;varying float visibleFlake;
      void main(){vec3 p=position;p.y=mod(p.y-seconds*.52,6.0);p.x+=.22*sin(seconds*.72+p.z);p.z+=.18*cos(p.x+seconds);
      visibleFlake=(p.x>-13.6 && p.x<-3.2 && p.z>-10.9 && p.z<.4)?0.:.75;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);gl_PointSize=3.0;}`,
    fragmentShader:`varying float visibleFlake;void main(){float a=visibleFlake*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5)));gl_FragColor=vec4(.86,.95,1.,a);}`,
  });
  const flakes=new THREE.Points(geometry,material);root.add(flakes);resources.materials.push(material);
  return {flakes,geometry,seconds};
}

export function buildSnowValley(root:THREE.Group,resources:LocationResources) {
  let disposed=false, loaded=0;
  const loader=new GLTFLoader(), files=new Map<string,Promise<THREE.Group>>();
  const owning=new Set<THREE.BufferGeometry>();
  const load=(name:string)=>{
    const existing=files.get(name);if(existing)return existing;
    const promise=loader.loadAsync(new URL(`../assets/snow-valley/${name}.glb`,import.meta.url).href).then(({scene})=>{
      const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
      scene.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const mat of [].concat(o.material))materials.add(mat);}});
      if(disposed){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
      else {for(const g of geometries)owning.add(g);resources.materials.push(...materials);root.userData.snowAssets=++loaded;}
      return scene;
    }).catch(error=>{if(!disposed)console.error('Не загрузилась модель Снежной долины',name,error);return new THREE.Group();});
    files.set(name,promise);return promise;
  };
  function model(name:string,parent:THREE.Object3D,at:XYZ=[0,0,0],yaw=0,scale=1){
    const mount=new THREE.Group();mount.position.set(...at);mount.rotation.y=yaw;mount.scale.setScalar(scale);parent.add(mount);
    if(typeof window!=='undefined')void load(name).then(g=>{if(!disposed)mount.add(g.clone(true));});
    return mount;
  }
  const wardrobes=typeof window==='undefined'?undefined:Promise.all(roles.map(role=>load('winter-'+role)));
  const fixed=new THREE.Group();root.add(fixed);
  const car=buildFamilyCar();car.position.set(-7.12,.02,13.69);car.rotation.y=Math.PI/2;root.add(car);
  arch(fixed,[3.65,.022,2.38],[-7.12,.018,13.69],0x8197a1);
  for(const z of [12.56,14.82])arch(fixed,[3.53,.014,.052],[-7.12,.033,z],0xf1dfbf);
  for(const [x,z] of [[-6.95,15.0],[-3.46,15.0]]){
    arch(fixed,[.17,2.63,.18],[x,1.30,z],dark,true);
    arch(fixed,[.29,.095,.29],[x,2.65,z],paper,true);
  }
  arch(fixed,[3.75,.19,.28],[-5.20,2.51,15.0],wood,true);
  const surface= new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:floorMap(resources),color:0xffffff,roughness:.89}));
  resources.materials.push(surface.material);surface.rotation.x=-Math.PI/2;surface.scale.set(33,32,1);surface.position.x=-.5;fixed.add(surface);
  arch(fixed,[33,.54,32],[-.5,-.29,0],rock,true);
  buildSnowLandscape(root,resources);
  // Keep the original authored ridge as the farthest backdrop, behind the new relief.
  model('mountains',root,[0,-5,-57],0,.95);
  const treeSpots=[[-17.9,-13],[-12.4,-16.3],[-9,-16.5],[-5.2,-16.5],[-2.8,-16.8],[6.3,-13.25],[15.2,-13.1],[15.4,-9],[15.1,-5.7],[15.3,-1.2],[15.21,3.2],[15.32,7.9],[17.4,14.8],[16.9,19.5],[7.8,20.0],[5.0,17.8],[-7.6,14.4],[-14.6,14.4],[-16.08,11.8],[-16.13,8.2],[-18.1,4.2],[-18.2,-.3],[-18.1,-3.6],[-18.1,-8.6],[7,-9],[5,-5.5],[5.9,-.6],[5.4,-13.7]].filter(([x,z])=>snowWalkClearance({x,z})>1.45);
  if(typeof window!=='undefined')void load('fir').then(scene=>{
    if(disposed)return;scene.updateMatrixWorld(true);
    scene.traverse(o=>{
      if(!(o instanceof THREE.Mesh))return;
      const batch=new THREE.InstancedMesh(o.geometry,o.material,treeSpots.length),dummy=new THREE.Object3D();
      for(const [i,[x,z]] of treeSpots.entries()){
        dummy.position.set(x,0,z);dummy.scale.setScalar(.66+(i%7)*.09);dummy.rotation.y=i*2.399;dummy.updateMatrix();
        batch.setMatrixAt(i,dummy.matrix.multiply(o.matrixWorld));
      }
      batch.computeBoundingSphere();batch.name='Снежные ели';root.add(batch);
    });
  });
  resources.materials.push(track(fixed));
  const chalet=new THREE.Group();root.add(chalet);
  const cx=(SNOW_CHALET.minX+SNOW_CHALET.maxX)/2,cz=(SNOW_CHALET.minZ+SNOW_CHALET.maxZ)/2;
  const roof=model('chalet-roof',chalet,[cx,.05,cz]);
  const walls=[
    {axis:'z',bound:SNOW_CHALET.minZ,out:-1,g:model('chalet-window',chalet,[cx,0,SNOW_CHALET.minZ],Math.PI)},
    {axis:'x',bound:SNOW_CHALET.minX,out:-1,g:model('chalet-side',chalet,[SNOW_CHALET.minX,0,cz],Math.PI/2)},
    {axis:'x',bound:SNOW_CHALET.maxX,out:1,g:model('chalet-side',chalet,[SNOW_CHALET.maxX,0,cz],-Math.PI/2)},
  ] as const;
  const front=new THREE.Group();chalet.add(front);front.position.z=SNOW_CHALET.maxZ;
  for(const [a,b] of [[-13.6,-9.03],[-7.19,-3.2]]){
    const mount=model('chalet-window',front,[(a+b)/2,0,0]);mount.scale.x=(b-a)/10.4;
  }
  const glassMaterial=new THREE.MeshStandardMaterial({color:0xb7d9de,transparent:true,opacity:.12,depthWrite:false,roughness:.21});
  resources.materials.push(glassMaterial);
  glassMaterial.side=THREE.DoubleSide;glassMaterial.forceSinglePass=true;
  const glazing=(parent:THREE.Group,x:number,width:number)=>{
    const panes=new THREE.Mesh(plane,glassMaterial);
    panes.position.set(x,1.55,.026);panes.scale.set(width,1.78,1);parent.add(panes);
  };
  glazing(walls[0].g,0,10.22);
  // Separate front panes preserve the actual 1.84 m entrance opening.
  for(const [a,b] of [[-13.6,-9.03],[-7.19,-3.2]])glazing(front,(a+b)/2,b-a-.16);
  // Gable follows the roof, with timber bracing and a cool painted infill.
  const gableGeo=new THREE.BufferGeometry();
  gableGeo.setAttribute('position',new THREE.Float32BufferAttribute([cx-5.15,2.81,0,cx+5.15,2.81,0,cx,5.0,0],3));
  gableGeo.computeVertexNormals();
  const gableMat=new THREE.MeshStandardMaterial({color:0x78949b,roughness:.72,side:THREE.DoubleSide});
  resources.materials.push(gableMat);
  const gable=new THREE.Mesh(gableGeo,gableMat);front.add(gable);
  arch(front,[10.4,.15,.23],[cx,2.88,.04],dark);
  for(const side of [-1,1]){
    const beam=arch(front,[5.59,.16,.23],[cx+side*2.6,3.96,.04],dark);
    beam.rotation.z=-side*Math.atan2(2.2,5.2);
  }
  arch(front,[.15,2.03,.22],[cx,3.86,.04],wood);
  for(const side of [-1,1])arch(front,[.10,1.0,.17],[cx+side*2.55,3.37,.04],wood);
  for(let i=0;i<42;i++){
    const z=-10.89+i*.269;
    arch(fixed,[10.4,.065,.265],[cx,-.02,z],i%5===0?0xaf7a53:i%3===0?0xc28b60:0xb88762);
  }
  arch(fixed,[4.9,.13,4.1],[-12,-.030,2.43],wood);
  arch(fixed,[3.2,.15,2.15],[-.25,-.040,-11.4],wood);
  for(const x of [-1.76,-.8,.22,1.15])arch(fixed,[.095,.99,.10],[x,.49,-12.4],dark);
  for(const y of [.48,.93])arch(fixed,[3.17,.085,.103],[-.25,y,-12.4],wood);
  for(const [facility,sign] of [['reception','СНЕЖНАЯ ДОЛИНА'],['cafe','У КАМИНА'],['tubing','ТЮБИНГ · ДВЕ ПОЛОСЫ'],['skate','СЕВЕРНЫЙ ЛЁД'],['lookout','ПАНОРАМА ДОЛИНЫ']] as const){
    const d=SNOW_LAYOUT[facility];
    const isView=facility==='lookout';
    const signNode=lettering(root,resources,[d.x+(isView?1.50:0),facility==='tubing'?4.48:isView?1.12:2.53,d.z+(isView?-.78:.48)],facility==='reception'?2.85:isView?1.18:2.10,isView?.24:.39,sign,signColors,undefined,false);
    if(isView)signNode.rotation.y=-.12;
  }
  model('pavilion',root,[SNOW_LAYOUT.reception.x,0,SNOW_LAYOUT.reception.z-.68]);
  const cafeRoof=model('pavilion',root,[SNOW_LAYOUT.cafe.x,0,SNOW_LAYOUT.cafe.z-.35],0,1.10);
  arch(fixed,[6,.10,4.6],[SNOW_LAYOUT.cafe.x,.005,SNOW_LAYOUT.cafe.z-.35],0xc69572,true);
  model('sofa',root,[SNOW_LAYOUT.hearth.x,0,SNOW_LAYOUT.hearth.z+.43],Math.PI);
  model('hearth',root,[SNOW_LAYOUT.hearth.x,0,SNOW_LAYOUT.hearth.z-1.34],0);
  model('bed',root,[SNOW_LAYOUT.bed.x,0,SNOW_LAYOUT.bed.z],0);
  model('tub',root,[SNOW_TUB.x,0,SNOW_TUB.z]);
  const tubeModels=Object.fromEntries(roles.map(role=>[role,model('tube-'+role,root)])) as Record<CharacterId,THREE.Group>;
  // Original GLB runner was nearly flush with the boot sole. Give it a
  // separate curved steel edge with two supports, sized for each resident.
  const runnerShape=new THREE.Shape();
  runnerShape.moveTo(-.159,.022);runnerShape.quadraticCurveTo(-.152,-.019,-.108,SNOW_SKATE_CONTACT.blade);
  runnerShape.lineTo(.103,SNOW_SKATE_CONTACT.blade);runnerShape.quadraticCurveTo(.151,-.025,.171,.016);
  runnerShape.lineTo(.171,.035);runnerShape.lineTo(-.159,.035);runnerShape.closePath();
  const runnerGeo=new THREE.ExtrudeGeometry(runnerShape,{depth:.014,bevelEnabled:false,curveSegments:5});
  runnerGeo.rotateY(-Math.PI/2);runnerGeo.translate(.007,0,0);
  const runnerMat=new THREE.MeshStandardMaterial({color:0xb8c9d1,metalness:.45,roughness:.27});
  resources.materials.push(runnerMat);
  const skateModels=Object.fromEntries(roles.map(role=>[role,[0,1].map(()=>{
    const m=model('skate',root,[0,0,0],0,snowSkateScale(role));
    m.add(new THREE.Mesh(runnerGeo,runnerMat));
    for(const z of [-.092,.078]){
      const support=new THREE.Mesh(cube,runnerMat);support.scale.set(.026,.054,.041);support.position.set(0,.036,z);m.add(support);
    }
    return m;
  })])) as Record<CharacterId,THREE.Group[]>;
  const waterMap=painted(resources,256,256,ctx=>{
    const tint=ctx.createRadialGradient(114,105,14,128,128,139);
    tint.addColorStop(0,'#83c8cf');tint.addColorStop(.63,'#62aab8');tint.addColorStop(1,'#477f94');
    ctx.fillStyle=tint;ctx.fillRect(0,0,256,256);
    for(let i=0;i<17;i++){
      ctx.strokeStyle=i%4?'#d8f6f31b':'#b0e7e22c';ctx.lineWidth=.9;
      ctx.beginPath();const y=12+i*15;ctx.moveTo(0,y);
      ctx.bezierCurveTo(64,y-9,173,y+8,256,y-2);ctx.stroke();
    }
  });
  const waterMat=new THREE.MeshStandardMaterial({map:waterMap,color:waterMap?0xffffff:0x65b3c2,roughness:.32,metalness:.04});
  resources.materials.push(waterMat);
  const water=new THREE.Mesh(drum,waterMat);water.position.set(SNOW_TUB.x,SNOW_TUB.water,SNOW_TUB.z);water.scale.set(1.235,.035,1.235);root.add(water);
  const vapor=new THREE.InstancedMesh(ball,new THREE.MeshBasicMaterial({color:0xc2e3e7,transparent:true,opacity:.085,depthWrite:false}),8);
  vapor.position.set(SNOW_TUB.x,0,SNOW_TUB.z);root.add(vapor);
  resources.materials.push(vapor.material as THREE.Material);
  const vaporTransform=new THREE.Object3D();
  const rings=new THREE.Group();rings.position.set(SNOW_TUB.x,SNOW_TUB.water+.022,SNOW_TUB.z);root.add(rings);
  const ringGeo=new THREE.RingGeometry(.92,1,29);
  const steamMat=new THREE.MeshBasicMaterial({color:0xd9f4f3,transparent:true,opacity:.095,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  resources.materials.push(steamMat);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(ringGeo,steamMat);m.rotation.x=-Math.PI/2;rings.add(m);}
  const iceMap=painted(resources,384,384,ctx=>{
    const g=ctx.createLinearGradient(0,0,360,360);g.addColorStop(0,'#b3dfea');g.addColorStop(.52,'#6fa5bf');g.addColorStop(1,'#badce9');
    ctx.fillStyle=g;ctx.fillRect(0,0,384,384);
    ctx.lineWidth=.7;
    for(let i=0;i<130;i++){
      const x=(i*93)%390,y=(i*37)%386;
      ctx.strokeStyle=i%5?'#e7fcff36':'#46718c41';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+22,y-42,x+57,y-23);ctx.stroke();
    }
    ctx.lineWidth=8;ctx.strokeStyle='#e0f3f5';ctx.strokeRect(4,4,376,376);
  });
  const iceMaterial=new THREE.MeshStandardMaterial({map:iceMap,color:iceMap?0xffffff:ice,metalness:.11,roughness:.31});
  resources.materials.push(iceMaterial);
  const iceSheet=new THREE.Mesh(plane,iceMaterial);iceSheet.position.set(SNOW_ICE.x,SNOW_ICE.surface,SNOW_ICE.z);iceSheet.scale.set(SNOW_ICE.w,SNOW_ICE.d,1);iceSheet.rotation.x=-Math.PI/2;root.add(iceSheet);
  const ix=SNOW_ICE.x,iz=SNOW_ICE.z,w=SNOW_ICE.w,d=SNOW_ICE.d;
  for(const side of [-1,1]){
    for(const x of [ix-w/2+.24,ix+w/2-.24])if(side===-1)arch(fixed,[.08,.38,d],[x,.21,iz],wood);
    for(const x of [ix-w*.36,ix+w*.36])arch(fixed,[w*.28,.39,.09],[x,.21,iz+side*d/2],wood);
  }
  const lanternSites=[[-5,13],[-4,3],[-14,6],[1.2,11.3],[6.7,1.6],[7,-9],[13.2,10.8],[-2.4,-11.2]];
  const lampMat=new THREE.MeshBasicMaterial({color:0xffcb83,toneMapped:false});
  resources.materials.push(lampMat);
  const lanternGlow=new THREE.InstancedMesh(ball,lampMat,lanternSites.length),lampPose=new THREE.Object3D();
  lanternGlow.visible=false;root.add(lanternGlow);
  for(const [i,[x,z]] of lanternSites.entries()){
    lampPose.position.set(x,1.68,z);lampPose.scale.set(.168,.168,.168);lampPose.updateMatrix();
    lanternGlow.setMatrixAt(i,lampPose.matrix);
  }
  lanternGlow.computeBoundingSphere();
  for(const [x,z] of lanternSites){
    arch(fixed,[.20,.12,.2],[x,.06,z],rock,true);arch(fixed,[.084,1.55,.085],[x,.85,z],dark);
    arch(fixed,[.25,.25,.25],[x,1.68,z],0xf1ad64,true);arch(fixed,[.31,.09,.31],[x,1.84,z],dark,true);
  }
  const hearth=SNOW_LAYOUT.hearth;
  for(const role of roles){
    const p=snowServingPoint('hearth',role);
    arch(fixed,[.30,.055,.35],[p.x,p.y-.0275,p.z],wood,true);
    arch(fixed,[.23,p.y-.07,.24],[p.x,(p.y-.07)/2,p.z],dark,true);
    arch(fixed,[.25,.04,.27],[p.x,.025,p.z],wood,true);
  }
  const fire=new THREE.Group();root.add(fire);fire.position.set(hearth.x,.21,hearth.z-1.62);
  const flameMaterial=new THREE.MeshBasicMaterial({color:0xfb923b}), flameCore=new THREE.MeshBasicMaterial({color:0xffdd85});
  resources.materials.push(flameMaterial,flameCore);
  const flameGeo=new THREE.ConeGeometry(1,1,7,2);
  for(let i=0;i<7;i++){
    const m=new THREE.Mesh(flameGeo,i%2?flameMaterial:flameCore);
    m.position.set((i-3)*.10,.16+(i%3)*.055,.12);m.scale.set(.085,.32,.10);fire.add(m);
  }
  const emberMat=new THREE.MeshBasicMaterial({color:0xb74a27});
  resources.materials.push(emberMat);
  const embers=new THREE.InstancedMesh(ball,emberMat,9),emberPose=new THREE.Object3D();
  for(let i=0;i<9;i++){
    emberPose.position.set((i-4)*.078,.035,.16+.065*Math.sin(i*2));emberPose.scale.set(.045,.018,.062);emberPose.updateMatrix();
    embers.setMatrixAt(i,emberPose.matrix);
  }
  embers.computeBoundingSphere();fire.add(embers);
  const dTable=SNOW_LAYOUT.dining;
  function table(x:number,z:number){
    arch(fixed,[1.48,.10,.65],[x,.79,z],wood,true);
    for(const side of [-1,1]){arch(fixed,[.14,.75,.48],[x+side*.61,.38,z],dark);
      arch(fixed,[.43,.46,.39],[x+side*.46,.25,z+.61],dark,true);
      arch(fixed,[.43,.07,.39],[x+side*.46,.51,z+.61],0xb96850,true);}
    arch(fixed,[.45,.014,.64],[x,.85,z],0xc8b6a0);
  }
  table(dTable.x,dTable.z);table(SNOW_LAYOUT.cafe.x,SNOW_LAYOUT.cafe.z+.30);
  // Premium PS5 lounge replaces the unused kitchenette; TV is on the north wall.
  const media=SNOW_LAYOUT.media;
  model('sofa',root,[media.x,0,media.z],Math.PI);
  arch(fixed,[2.72,.47,.49],[media.x,.255,-10.20],dark,true);
  arch(fixed,[2.78,.075,.53],[media.x,.524,-10.20],wood,true);
  for(const side of [-1,1])arch(fixed,[1.15,.27,.028],[media.x+side*.67,.28,-9.94],0xb58a61,true);
  arch(fixed,[2.65,1.52,.11],[media.x,1.53,-10.39],0x18202b,true);
  const screenCanvas=typeof document!=='undefined'?document.createElement('canvas'):undefined;
  if(screenCanvas){screenCanvas.width=256;screenCanvas.height=144;}
  const screenCtx=screenCanvas?.getContext('2d');
  const screenTex=screenCanvas?new THREE.CanvasTexture(screenCanvas):undefined;
  if(screenTex){screenTex.colorSpace=THREE.SRGBColorSpace;screenTex.generateMipmaps=false;screenTex.minFilter=THREE.LinearFilter;resources.textures.push(screenTex);}
  const screenMat=new THREE.MeshBasicMaterial({color:screenTex?0xffffff:0x26374a,map:screenTex});
  resources.materials.push(screenMat);
  const screen=new THREE.Mesh(plane,screenMat);
  screen.position.set(media.x,1.53,-10.326);screen.scale.set(2.51,1.412,1);root.add(screen);
  const ps5=buildConsoleModel('console-ps5');ps5.position.set(media.x+.84,.563,-10.17);ps5.scale.setScalar(1.22);root.add(ps5);
  let screenKey='',screenFrame=-1;
  function updateScreen(sports:Partial<Record<CharacterId,Sport>>){
    if(!screenCtx||!screenTex)return;
    const active=roles.map(role=>sports[role]).find(s=>s&&snowActivity(s.action).game);
    const game=active&&snowActivity(active.action).game;
    const key=game??'idle',frame=game?Math.floor(active!.elapsed*12):0;
    if(key===screenKey&&frame===screenFrame)return;
    screenKey=key;screenFrame=frame;
    if(game)drawConsoleFrame(screenCtx,game,active!.elapsed,active!.consoleMatch);
    else{stopUfcHighlight();screenCtx.fillStyle='#13233b';screenCtx.fillRect(0,0,256,144);screenCtx.fillStyle='#edf5ff';screenCtx.font='bold 30px sans-serif';screenCtx.textAlign='center';screenCtx.fillText('PS5',128,69);screenCtx.font='12px sans-serif';screenCtx.fillText('SNOW VALLEY',128,95);}
    screenTex.needsUpdate=true;
  }
  updateScreen({});
  const partitions=new THREE.Group();chalet.add(partitions);
  for(const [x,z,w0,d0] of [[-11.49,-.06,4.13,.14],[-9.47,-1.19,.13,2.1],[-5.42,-.49,4.10,.14],[-7.10,-1.80,.14,2.64]]){
    arch(partitions,[w0,.77,d0],[x,.385,z],0x906044);
    arch(partitions,[w0+.055,.07,d0+.047],[x,.82,z],0xc28b60,true);
  }
  batchRigidParts(partitions,true);
  const rug=(x:number,z:number,w0:number,d0:number)=>{
    arch(fixed,[w0,.024,d0],[x,.023,z],0x8e514e,true);
    for(const side of [-1,1]){
      arch(fixed,[w0-.13,.015,.045],[x,.043,z+side*(d0*.5-.19)],paper);
      arch(fixed,[.045,.015,d0-.25],[x+side*(w0*.5-.14),.043,z],paper);
      const diamond=arch(fixed,[.50,.017,.50],[x+side*.66,.043,z],0xdbb087);
      diamond.rotation.y=Math.PI/4;
    }
  };
  rug(-9.85,-7.56,3.98,2.38);rug(-11.38,-1.26,3.5,2.84);
  arch(fixed,[3.70,.022,3.79],[-5.10,.027,-1.74],0x7d969c);
  for(let i=0;i<8;i++){
    arch(fixed,[3.65,.01,.018],[-5.10,.043,-3.52+i*.49],0xb0bec0);
    if(i<7)arch(fixed,[.018,.01,3.77],[-6.93+i*.59,.043,-1.74],0xb0bec0);
  }
  for(const [x,z] of [[-12.31,-8.07],[-3.82,-8.89],[-13.0,-.55]]){
    arch(fixed,[.39,.09,.38],[x,.055,z],dark,true);
    arch(fixed,[.055,1.34,.052],[x,.71,z],copper);
    arch(fixed,[.35,.27,.30],[x,1.38,z],0xffcd86,true);
  }
  rug(media.x,-9.02,2.65,1.25);
  arch(fixed,[1.34,.13,.61],[-12.17,.41,-8.92],wood,true);
  for(const x of [-12.66,-11.68])arch(fixed,[.11,.40,.48],[x,.23,-8.92],dark,true);
  arch(fixed,[.87,.47,.77],[-12.02,.29,-7.01],0x8a6c58,true);
  arch(fixed,[.86,.52,.21],[-12.03,.71,-7.34],0xb08574,true);
  arch(fixed,[2.45,.46,.39],[-.25,.25,-11.30],wood,true);
  // Backrest on the valley bench's south edge; residents now face the mountains.
  arch(fixed,[2.44,.43,.105],[-.25,.65,-11.06],wood,true);
  for(const x of [2.41,4.76]){
    arch(fixed,[.97,.10,.41],[x,.43,9.62],wood,true);
    for(const dx of [-.39,.39])arch(fixed,[.08,.41,.35],[x+dx,.23,9.62],dark);
  }
  arch(fixed,[2.1,1.45,.13],[3.6,.72,9.30],dark,true);
  for(const x of [3.05,3.6,4.15])model('skate',root,[x,.77,9.57],Math.PI*.16,.90);
  const bathroom=buildSnowBathroom(root,resources);
  for(const id of ['verdell','simba'] as const){
    const p=SNOW_PETS[id];
    arch(fixed,[.79,.16,.66],[p.bed.x,.09,p.bed.z],wood,true);
    arch(fixed,[.68,.095,.57],[p.bed.x,.217,p.bed.z],id==='simba'?0xbb785d:0x71948e,true);
    part(fixed,[.15,.08,.15],[p.feed.x,.04,p.feed.z],0x876142,drum);
    arch(fixed,[.56,.09,.44],[p.toilet.x,.047,p.toilet.z],id==='simba'?0xc9a988:0xbcc4bb,true);
  }
  const snowman=new THREE.Group();root.add(snowman);snowman.position.set(1.96,0,-4.75);
  const builder=new THREE.Group();root.add(builder);
  // Spheres use radii, with overlapping layers and a grounded base.
  for(const [i,r] of [.50,.37,.27].entries())part(snowman,[r,r,r],[0,[.46,1.10,1.62][i],0],0xf2f7fa,ball);
  const decorations=new THREE.Group();snowman.add(decorations);arch(decorations,[.62,.17,.58],[0,1.40,0],0x9f4b51,true);
  arch(decorations,[.12,.10,.29],[0,1.66,.35],0xe28434,true);
  for(const x of [-.11,.11])part(decorations,[.036,.036,.034],[x,1.71,.245],dark,ball);
  for(const y of [.89,1.12,1.31])part(decorations,[.042,.042,.024],[0,y,.344],dark,ball);
  for(const side of [-1,1]){
    const twig=arch(decorations,[.035,.52,.039],[side*.48,1.20,0],dark);
    twig.rotation.z=-side*1.14;
  }
  part(decorations,[.34,.05,.34],[0,1.88,0],0x38494f,drum);
  part(decorations,[.23,.20,.23],[0,1.99,0],0x38494f,drum);
  arch(decorations,[.15,.22,.036],[.20,1.26,.34],0x9f4b51,true);
  const angel=new THREE.Group();root.add(angel);angel.position.set(3.55,.008,-4.1);
  part(angel,[.49,.008,.94],[0,.006,0],0xc1d4df,ball);
  for(const side of [-1,1]){const wing=part(angel,[.65,.008,.42],[side*.48,.006,.02],0xbcd4e0,ball);wing.rotation.y=side*.45;}
  const throws=Object.fromEntries(roles.map(role=>{
    const mesh=part(builder,[.065,.065,.065],[0,0,0],0xf6faff,ball);mesh.visible=false;
    return [role,{mesh,origin:new THREE.Vector3(),destination:new THREE.Vector3(),flying:false}];
  })) as Record<CharacterId,{mesh:THREE.Mesh;origin:THREE.Vector3;destination:THREE.Vector3;flying:boolean}>;
  function snowThrow(role:CharacterId,frame?:ReturnType<typeof snowBallFrame>,palm?:THREE.Vector3,target?:THREE.Vector3){
    const t=throws[role];
    t.mesh.visible=!!frame&&(frame.held||frame.flight);
    if(!frame||!palm||!target||!t.mesh.visible){t.flying=false;return;}
    if(frame.held){t.flying=false;t.mesh.position.copy(palm);return;}
    if(!t.flying){t.flying=true;t.origin.copy(palm);t.destination.copy(target);}
    t.mesh.position.lerpVectors(t.origin,t.destination,frame.progress);
    t.mesh.position.y+=Math.sin(frame.progress*Math.PI)*.52;
  }
  const waiter=marketCashier(resources,{title:'',color:0x576964,shirt:0xe8c5a1,animated:true});
  const tray=arch(waiter,[.46,.045,.36],[0,.96,.48],wood,true);tray.visible=true;root.add(waiter);
  const mealMeshes=new Map<string,THREE.Group[]>();
  const mealTable=new THREE.Group();root.add(mealTable);
  const cashier=marketCashier(resources,{title:'Администратор',color:0x785348,shirt:0xf5ebda,animated:true});
  cashier.position.set(SNOW_LAYOUT.reception.x,0,SNOW_LAYOUT.reception.z-.40);root.add(cashier);
  arch(fixed,[2.8,.88,.61],[SNOW_LAYOUT.reception.x,.47,SNOW_LAYOUT.reception.z+.18],dark,true);
  arch(fixed,[2.86,.11,.68],[SNOW_LAYOUT.reception.x,.965,SNOW_LAYOUT.reception.z+.18],wood,true);
  const barista=marketCashier(resources,{title:'',color:0x5b7467,shirt:0xf5ebda,animated:true});
  barista.position.set(SNOW_LAYOUT.cafe.x-.48,0,SNOW_LAYOUT.cafe.z-.34);barista.rotation.y=Math.PI;root.add(barista);
  arch(fixed,[2.90,.82,.39],[SNOW_LAYOUT.cafe.x,.48,SNOW_LAYOUT.cafe.z-.72],dark,true);
  arch(fixed,[2.90,.10,.46],[SNOW_LAYOUT.cafe.x,.93,SNOW_LAYOUT.cafe.z-.72],wood,true);
  const cafeSign=lettering(root,resources,[SNOW_LAYOUT.cafe.x,.70,SNOW_LAYOUT.cafe.z-.96],1.7,.24,'МЕНЮ · ЗАКАЗ',signColors,undefined,false);
  cafeSign.rotation.y=Math.PI;
  arch(fixed,[.64,.52,.33],[SNOW_LAYOUT.cafe.x+.87,1.08,SNOW_LAYOUT.cafe.z-.71],rock,true);
  for(let i=0;i<5;i++)part(fixed,[.105,.075,.09],[SNOW_LAYOUT.cafe.x-.9+i*.23,.99,SNOW_LAYOUT.cafe.z-.7],0xd6a368,ball);
  // Small-scale hospitality details stay on existing furniture / decorative footprints.
  // Reception: carved trim, service bell, key rack and brochure holder.
  const rx=SNOW_LAYOUT.reception.x,rz=SNOW_LAYOUT.reception.z;
  arch(fixed,[2.65,.08,.08],[rx,.36,rz+.51],copper,true);
  for(const x of [rx-.97,rx,rx+.97])arch(fixed,[.045,.52,.025],[x,.63,rz+.51],wood);
  part(fixed,[.085,.075,.085],[rx+.62,1.06,rz+.20],copper,drum);
  arch(fixed,[.28,.034,.20],[rx-.73,1.035,rz+.19],paper,true);
  // Fireplace shelf: lanterns and a small log basket outside the seated poses.
  for(const x of [hearth.x-.92,hearth.x+.92]){
    arch(fixed,[.19,.04,.18],[x,1.51,hearth.z-1.42],dark,true);
    arch(fixed,[.12,.19,.12],[x,1.63,hearth.z-1.42],0xf3bd79,true);
    arch(fixed,[.17,.045,.17],[x,1.75,hearth.z-1.42],dark,true);
  }
  // Existing side table: layered books and cup, no new floor obstacle.
  for(let i=0;i<3;i++)arch(fixed,[.30-i*.028,.045,.22-i*.02],[-12.36,.497+i*.046,-8.92], [0x385c60,0xb77858,0xe2d1af][i],true);
  part(fixed,[.075,.095,.075],[-11.87,.529,-8.94],paper,drum);
  // The old upper kitchen cabinets were removed together with the kitchenette.
  // Cafe counter: dark display tray, stacked cups and a warm timber fascia.
  const cafe=SNOW_LAYOUT.cafe;
  arch(fixed,[1.45,.055,.31],[cafe.x-.45,.928,cafe.z-.70],dark,true);
  for(let i=0;i<3;i++){
    part(fixed,[.075,.08,.075],[cafe.x+.43,1.0+i*.074,cafe.z-.70],paper,drum);
    part(fixed,[.05,.034,.05],[cafe.x+.43,1.042+i*.074,cafe.z-.70],0x8e7960,drum);
  }
  arch(fixed,[2.78,.075,.055],[cafe.x,.36,cafe.z-.49],copper,true);
  // A permanent small bench sign is backed by a wooden post; no floating banner.
  arch(fixed,[.075,.92,.075],[SNOW_LAYOUT.lookout.x+1.50,.46,SNOW_LAYOUT.lookout.z-.78],dark);
  // Snow-covered edge of the private deck and lookout, below walkable surface.
  for(const [x,z,width] of [[-12,4.52,4.9],[-.25,-12.47,3.2]]){
    arch(fixed,[width,.08,.14],[x,.025,z],0xe8f2f7,true);
  }
  batchRigidParts(fixed,true);
  const atmosphere=particleSnow(root,resources);
  const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Bounded per-menu cache keeps geometry attached for the location disposer.
  const orderProps=new Map<string,THREE.Group>();
  const cupGeo=new THREE.LatheGeometry([
    new THREE.Vector2(0,0),new THREE.Vector2(.055,0),new THREE.Vector2(.064,.025),new THREE.Vector2(.071,.115),
    new THREE.Vector2(.067,.126),new THREE.Vector2(.058,.123),new THREE.Vector2(.052,.026),new THREE.Vector2(0,.026)
  ],20);
  const handleGeo=new THREE.TorusGeometry(.041,.009,6,14);
  const cupMaterial=new THREE.MeshStandardMaterial({color:0xeee4d0,roughness:.36});
  resources.materials.push(cupMaterial);
  function orderProp(role:CharacterId,item:keyof typeof SNOW_MENU){
    const key=role+':'+item,existing=orderProps.get(key);
    if(existing)return existing;
    const g=new THREE.Group();root.add(g);orderProps.set(key,g);
    const d=SNOW_MENU[item];
    if('color' in d){
      g.add(new THREE.Mesh(cupGeo,cupMaterial));
      const handle=new THREE.Mesh(handleGeo,cupMaterial);handle.position.set(.085,.068,0);g.add(handle);
      part(g,[.055,.008,.055],[0,.108,0],d.color,drum);
    }else{
      const plate=ceramicPlate();plate.scale.setScalar(.66);g.add(plate);
      const food=new THREE.Group();selectIndoorDish(food,d.recipe);food.scale.setScalar(.65);food.position.y=.024;g.add(food);
    }
    return g;
  }

  return {
    cutaway(camera:THREE.Vector3,target:THREE.Vector3,hideRoof=false) {
      const room=target.x>=SNOW_CHALET.minX-.8&&target.x<=SNOW_CHALET.maxX+.8&&target.z>=SNOW_CHALET.minZ-.7&&target.z<=.54;
      const zoom=camera.distanceTo(target);
      roof.visible=!hideRoof&&(!room||zoom>25);
      for(const wall of walls)wall.g.visible=!room||zoom>25||(camera[wall.axis]-wall.bound)*wall.out<0;
      front.visible=!room||zoom>25||camera.z<SNOW_CHALET.maxZ;
      partitions.visible=!room||camera.y>5.0;
      cafeRoof.visible=zoom>12||Math.abs(target.x-SNOW_LAYOUT.cafe.x)>2.7||Math.abs(target.z-SNOW_LAYOUT.cafe.z)>2.6;
    },
    skateModels,wardrobes,snowThrow,
    update(seconds:number,state:GameState|undefined,sports:Partial<Record<CharacterId,Sport>>,night:boolean) {
      updateScreen(sports);
      const visit=state?.world.snowValley, service=state&&snowMeal(state);
      const now=state?clockMinutes(state.clock):0;
      const progress=sports.vlad?.action==='snowBuild'?sports.vlad:sports.alina?.action==='snowBuild'?sports.alina:undefined;
      const assembling=snowBuildStage(progress?.elapsed??0,progress?.seconds??1,!!visit?.snowman);
      for(const role of roles){
        const sport=sports[role],tube=tubeModels[role];
        tube.visible=!!sport?.tubeAlpha;
        if(sport?.tubeAlpha){tube.position.copy(sport.position);tube.rotation.set(snowTubeFrame(role,sport.elapsed,sport.tubeRun).pitch,sport.yaw,0,'YXZ');}
        for(const m of skateModels[role])m.visible=sport?.action==='snowSkate'&&snowSkateActive(sport.elapsed);
      }
      snowman.children.forEach((child,i)=>child.visible=assembling>i);
      angel.visible=!!visit?.angel;
      fire.visible=!!visit?.fire;
      fire.children.forEach((f,i)=>{if(f!==embers){f.scale.y=.32+.085*Math.sin(seconds*7.1+i*3);f.rotation.z=Math.sin(seconds*4+i)*.15;}});
      bathroom.update(seconds,roles.some(role=>sports[role]?.action==='snowShower'),roles.some(role=>sports[role]?.action==='snowBath'));
      for(const [i,r] of rings.children.entries()){const t=(seconds*.29+i/3)%1;r.scale.setScalar(.17+t*.91);}
      for(let i=0;i<8;i++){
        const flow=(seconds*.21+i/8)%1,angle=i*2.39+flow*.45;
        vaporTransform.position.set(Math.sin(angle)*.78+.22*flow,.79+flow*.99,Math.cos(angle)*.76);
        vaporTransform.scale.setScalar(.06+.13*flow);vaporTransform.updateMatrix();
        vapor.setMatrixAt(i,vaporTransform.matrix);
      }
      vapor.instanceMatrix.needsUpdate=true;
      atmosphere.seconds.value=seconds;
      atmosphere.flakes.visible=!reduced&&!!state&&snowWeather(state.clock).kind==='snow';
      car.visible=!!visit;
      lanternGlow.visible=night;
      glassMaterial.emissive.setHex(night?0x9b6838:0x000000);glassMaterial.emissiveIntensity=night?.28:0;
      flameMaterial.color.setHex(night?0xffad5a:0xfb923b);
      const pending=roles.map(role=>visit?.orders[role]).find(o=>o&&o.readyAt>now);
      waiter.visible=!!pending||!!service&&!service.served;
      if(service&&!service.served){
        const t=Math.max(0,Math.min(1,(now-service.from)/6));
        const trail=[[-9.4,9.3],[-7.95,2],[-8.1,-2.65],[-6.65,-4.02]];
        const k=Math.min(2,Math.floor(t*3)),f=t*3-k;
        waiter.position.set(THREE.MathUtils.lerp(trail[k][0],trail[k+1][0],f),0,THREE.MathUtils.lerp(trail[k][1],trail[k+1][1],f));
        waiter.rotation.y=Math.atan2(trail[k+1][0]-trail[k][0],trail[k+1][1]-trail[k][1]);
      }else if(pending){
        const target=SNOW_LAYOUT[pending.target],t=THREE.MathUtils.clamp((now-pending.from)/(pending.readyAt-pending.from),0,1);
        const mid=t<.52?[-8.1,1.45]:[target.x,target.z+.75];
        const from=t<.52?[-9.35,8.85]:[-8.1,1.45],f=t<.52?t/.52:(t-.52)/.48;
        waiter.position.set(THREE.MathUtils.lerp(from[0],mid[0],f),0,THREE.MathUtils.lerp(from[1],mid[1],f));
        waiter.rotation.y=Math.atan2(mid[0]-from[0],mid[1]-from[1]);
      }
      for(const models of mealMeshes.values())for(const m of models)m.visible=false;
      if(service?.served){
        let models=mealMeshes.get(service.dishes.join());
        if(!models){
          models=roles.map(role=>{
            const g=new THREE.Group();mealTable.add(g);
            for(const [i,dish] of service.dishes.entries()){
              const plate=ceramicPlate();plate.scale.setScalar(.59);
              plate.position.set(dTable.x+snowLane(role)*.40+(i-1)*.16,.862,dTable.z-.06+i*.11);g.add(plate);
              const food=new THREE.Group();selectIndoorDish(food,dish);food.scale.setScalar(.49);food.position.copy(plate.position);food.position.y+=.024;g.add(food);
            }
            return g;
          });
          mealMeshes.set(service.dishes.join(),models);
        }
        roles.forEach((role,i)=>{models![i].visible=service.remaining.includes(role)&&!(sports[role]&&snowActivity(sports[role]!.action).meal===service.meal);});
      }
      for(const prop of orderProps.values())prop.visible=false;
      for(const role of roles){
        const o=visit?.orders[role];
        if(!o||o.readyAt>now)continue;
        const m=orderProp(role,o.item);
        const active=sports[role]&&snowActivity(sports[role]!.action).delivery===o.target;
        m.visible=!active;
        const p=snowServingPoint(o.target,role);m.position.set(p.x,p.y+.006,p.z);
      }
    },
    dispose(){
      if(screenKey==='ufc6')stopUfcHighlight();
      disposed=true;
      for(const geometry of owning)geometry.dispose();
      atmosphere.geometry.dispose();
    },
  };
}
