import {buildPubWaiter} from './PubWaiter129';
import {PUB_TABLES,pubSeats,isPubTable,PUB_TABLE_TOP,PUB_SEAT_TOP} from '../shared/pub129';
import {buildImpulseDemos} from './ImpulseDemo107';
import {impulseTV,IMPULSE_TV_MODELS} from './ImpulseShowroom107';
import {buildMarketVisitors} from './MarketVisitors106';
import {buildArenaVisitors} from './ArenaVisitors105';
import {buildArenaWingZone} from './ArenaWing105';
import {ARENA_ZONES,ARENA_ZONE_IDS} from '../shared/arena105';
import {buildSeaBreeze,seaPickGroup} from './SeaBreezeArt';
import {buildSnowValley,snowPickGroup} from './SnowValleyArt';
import { buildGardenShop, buildGardenShopCounter, gardenSharedGeometry } from './GardenArt';
import {freezeLocalTransforms} from './StaticTransforms';
import {buildSalonClient,type SalonVisual} from './SalonArt';
import {buildSalonStudio} from './SalonStudio';
import {buildSalonStaff,type SalonDuty} from './SalonStaffNPC';
import {buildDevStudio,devStudioStation} from './DevStudioArt';
import {buildDevStudioEmployees} from './DevStudioNPC';
import {buildCafeWaiter} from './CafeWaiter';
import {buildSpaStaff} from './SpaStaff';
import {buildFitnessCoaches} from './FitnessCoach';
import {buildFitnessVisitors} from './FitnessVisitors';
import {fitnessGripFrame,animateFitnessGrip} from './FitnessGrip';
import {buildCafeVisitors} from './CafeVisitors';
import {salonBasin,salonFootrest,SALON_WASH_SUPPORT} from './SalonFixtures';
import type {SalonStep} from '../shared/salon';
import {FURNITURE_BY_ID} from '../shared/furniture';
import {buildCeilingModel} from './RenovationLights';
import {COVERINGS} from '../shared/renovation';
import {coveringMaterial} from './RenovationArt';
import {buildBathFixture} from './BathroomArt';
import {polishShopInterior} from './InteriorAtmosphere';
import {addLocationFinish} from './LocationFinish061';
import {addShopDetail} from './ShopDetail061';
import {addLeisureDetail} from './LeisureDetail061';
import {addWorkOutdoorDetail} from './WorkOutdoorDetail061';
import {makeWater,updateWater} from './WaterArt';
import {buildCampFire} from './LakeCampArt';
import {buildGrooming,groomingStation} from './GroomingArt';
import {buildResort,resortStation} from './ResortArt';
import {buildLakeLandscape,lakeStation} from './LakeArt';
import * as THREE from 'three';
import {buildSpaWater} from './SpaWater';
import {buildVenueStation,animateVenueStation,type VenuePlay} from './VenueArt';
import { createShopToy } from './PetToys';
import { PET_TOYS } from '../shared/petToys';
import {FEEDING_MODELS} from '../shared/petFeeders';
import {buildConsoleModel} from './ConsoleArt';
import {CONSOLES} from '../shared/consoleCatalog';
import {buildSpeakerModel} from './SpeakerArt';
import {SPEAKER_MODELS,type SpeakerSku} from '../shared/speakerCatalog';
import {buildVacuumModel} from './VacuumArt';
import {VACUUM_MODELS,type VacuumSku} from '../shared/vacuumCatalog';
import { buildElectronicsModel } from './ElectronicsArt';
import { ELECTRONICS,electronicsFor } from '../shared/electronics';
import {DOG_AGILITY,AGILITY_ACTIONS} from '../shared/dogAgility';
import { PARK_TREES } from '../shared/park';
import { buildFurnishingModel } from './FurnishingArt';
import { batchRigidParts, colors as C, cube, drum, finish, orb, panel, plane, softCube, torus, type XYZ } from './ArtKit';
import { STATIONS, HOME_STATIONS, DISTRICT_STATIONS, type PlaceId, type Station } from '../shared/locations';
import { DISTRICT_OFFSET_Z } from '../shared/district';
import { locationGeometry, painted, lettering } from './LocationArt';
import { buildDistrict } from './DistrictArt';
import { addTufts, grassMaterial, growFlowers, growShrub, growTree, landscapeRandom, landscapeSharedGeometry, PlantBatch } from './LandscapePlants';
import {seasonalMaterial} from './SeasonalPalette';
import { canopyShade, limestone, paintGround, type GroundArea } from './LandscapeGround';
import { buildMarket, marketCashier, marketOutline, marketStation } from './MarketArt';
import { buildEducationCenter, educationStation } from './EducationArt';
import { buildCareerPlace, careerStation } from './CareerArt';
import {clinicStaff} from './ClinicArt110';
import { careerAt, isCareerPlace } from '../shared/careers';

const shared = new Set<THREE.BufferGeometry>([cube, softCube, drum, orb, plane, torus, ...locationGeometry, ...landscapeSharedGeometry, ...gardenSharedGeometry]);
const accents = [0xc38367, 0xd4a560, 0x759785, 0x8e9eb5, 0xe1cc9d, 0x9b625a];
function shape(parent: THREE.Object3D, size: XYZ, pos: XYZ, color: number,
  geometry: THREE.BufferGeometry = softCube, shadow = false): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, finish(color, geometry === softCube ? 'wood' : 'fabric'));
  mesh.position.set(...pos);
  mesh.scale.set(...size);
  mesh.receiveShadow = true;
  mesh.castShadow = shadow;
  parent.add(mesh);
  return mesh;
}
const parkPaths = [
  {x:2.5,z:3.75,w:20,d:1.36},{x:2.5,z:.37,w:20,d:1.28},
  {x:-2.68,z:0,w:1.35,d:8.1},{x:2.52,z:0,w:1.30,d:8.1},
] as const;
const parkTrees=PARK_TREES;
const parkBeds = [[-4.90,-1.85,0],[4.85,-.78,2],[-5.05,3.05,1],[7.45,-.60,0],[-6.5,-3.8,2],[-6.6,1.2,0],[-4.8,5.15,1],[.85,4.95,2],[5.5,-4.9,0],[7,-4.6,1],[10.6,-4.2,2],[11.45,1.15,0],[10.8,5.15,1],[9.05,5.1,2]] as const;

function parkLandscaping(parent: THREE.Group, resources: {textures:THREE.Texture[]; materials:THREE.Material[]}) {
  const area={x:2.5,z:0,w:21,d:14};
  const map=painted(resources,768,768,ctx=>{
    paintGround(ctx,area,[
    {x:-.08,z:-1.94,w:5.3,d:4.4,ink:[79,136,90],opacity:.54},
    {x:4.46,z:1.54,w:3.0,d:6.5,ink:[171,190,119],opacity:.67},
    {x:4.9,z:4.15,w:5.95,d:2.55,ink:[120,151,108],opacity:.82},
    ...parkTrees.map(([x,z])=>({x,z,w:2.62,d:2.5,ink:[59,98,66] as [number,number,number],opacity:.58,border:true})),
    ],90713);
    const sx=ctx.canvas.width/area.w,sz=ctx.canvas.height/area.d;
    for(const [i,path] of parkPaths.entries()){
      const x=(path.x-area.x+(area.w-path.w)/2)*sx, y=(path.z+(area.d-path.d)/2)*sz;
      limestone(ctx,x,y,path.w*sx,path.d*sz,.92*sx,.48*sz,931+i*37);
    }
    for(const [i,[x,z,,size]] of parkTrees.entries())canopyShade(ctx,area,x,z,size*1.52,817+i);
  });
  const material=new THREE.MeshStandardMaterial({color:map?0xffffff:0x8fab73,map,roughness:1});
  resources.materials.push(material);
  const ground=new THREE.Mesh(plane,seasonalMaterial(material,'ground'));
  ground.rotation.x=-Math.PI/2;
  ground.scale.set(21,14,1);ground.position.x=2.5;
  ground.position.y=.002;
  parent.add(ground);
  const plants=new PlantBatch();
  for (const [i,[x,z,kind,size]] of parkTrees.entries()) {
    growTree(plants,x,z,kind,size,639+i*31);
    growShrub(plants,x-Math.sign(x)*.48,0,z+.25,.62,.37,.63,i,109+i*221);
    shape(parent,[.78,.09,.72],[x,.035,z],0x867657,drum);
  }
  for (const [i,[x,z,hue]] of parkBeds.entries()) {
    const bed: GroundArea={x,z,w:1.14,d:.52};
    shape(parent,[bed.w+.08,.13,bed.d+.12],[x,.047,z],0xb49374,softCube);
    shape(parent,[bed.w,.036,bed.d],[x,.110,z],0x725b43,softCube);
    growFlowers(plants,x,.121,z,bed.w-.16,bed.d-.12,hue,22,975+i*442);
  }
  for(const [i,[x,z]] of [[-1.81,-2.95],[1.78,-2.77],[-1.73,-1.15],[1.68,-.93]].entries()){
    growShrub(plants,x,0,z,.63,.39,.67,i%4,957+i*82);
    growFlowers(plants,x+(i%2?.17:-.17),0,z-.23,.47,.52,i%3,5,465+i*84);
  }
  plants.attach(parent,'Park trees, flowers and pond planting');

  const random=landscapeRandom(1697);
  const tufts=[];
  for(let i=0;i<720;i++){
    const x=2.5+(random()-.5)*20.5,z=(random()-.5)*13.5;
    if(AGILITY_ACTIONS.some(a=>Math.abs(x-DOG_AGILITY[a].x)<.66&&Math.abs(z-DOG_AGILITY[a].z)<1.24))continue;
    if((Math.abs(x-8.4)<2.4&&Math.abs(z-2.25)<2.6)||(Math.abs(x-8.45)<1.2&&Math.abs(z+2.4)<1.2)||(Math.abs(x+4.15)<1.15&&Math.abs(z-.98)<.85))continue;
    if (parkPaths.some(p=>Math.abs(x-p.x)<p.w/2+.18&&Math.abs(z-p.z)<p.d/2+.18)||
        (Math.abs(x+.08)<1.69&&Math.abs(z+1.94)<1.38)) continue;
    tufts.push({x,z,size:.40+random()*.68,yaw:random()*Math.PI*2,color:i%3?0x9ab96c:0x4d864d});
  }
  const grass=grassMaterial();
  resources.materials.push(grass.material);
  addTufts(parent,tufts,grass.material);
  return (seconds:number)=>{grass.wind.value=seconds;};
}

function bench(parent: THREE.Group, width: number) {
  shape(parent, [width, 0.12, 0.57], [0, 0.50, 0.055], C.oak, softCube, true);
  for (const x of [-width * 0.40, width * 0.40]) {
    shape(parent, [.09, .53, .44], [x, .26, .03], C.ink, cube);
    shape(parent, [.07, .73, .09], [x, .53, -.22], C.ink, cube);
  }
  for (const y of [.72, .92]) shape(parent, [width, .12, .075], [0, y, -.23], C.oak);
}
function facade(parent: THREE.Group, color: number) {
  shape(parent, [1.21, 2.24, .24], [0, 1.12, 0], C.walnut);
  shape(parent, [.97, 1.99, .14], [0, 1.04, .14], color);
  for (const x of [-.24, .24]) shape(parent, [.41, .71, .035], [x, 1.44, .216], 0x91afb3);
  shape(parent, [.07, .18, .07], [.34, .96, .244], C.brass, cube);
  shape(parent, [1.3, .07, .48], [0, .025, .19], C.oat);
}

function sign(group: THREE.Group, label: string, y: number, z: number, width: number, color: number,
  textures?: THREE.Texture[], materials?: THREE.Material[]): void {
  let map: THREE.Texture | null = null;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#fff0d6';
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = '#405650';
      ctx.font = 'bold 24px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 128, 33, 236);
      map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      textures?.push(map);
    }
  }
  const labelMesh = panel(group, [0, y, z], [width, 0.30], map, color, 0.13);
  if (!Array.isArray(labelMesh.material)) materials?.push(labelMesh.material);
}

function packageBox(group: THREE.Group, x: number, z: number, color: number): THREE.Group {
  const bag = new THREE.Group();
  bag.position.set(x, 0, z);
  shape(bag, [.37, .42, .22], [0, .24, 0], color, softCube, true);
  for (const px of [-.095, .095]) shape(bag, [.021, .135, .034], [px, .48, 0], C.walnut);
  shape(bag, [.21, .021, .036], [0, .546, 0], C.walnut);
  shape(bag, [.20, .10, .01], [0, .23, .114], C.paper, cube);
  group.add(bag);
  return bag;
}

function buildStation(station: Station, textures: THREE.Texture[], materials: THREE.Material[]) {
  const root = new THREE.Group();
  root.position.set(station.center.x, 0, station.center.z);
  const kind = station.action.kind;
  if(station.id==='street-industrial'||station.id==='industrial-exit'){
    const outward=station.id==='street-industrial';
    if(outward)root.rotation.y=Math.PI;
    for(const x of [-1.56,1.56]){
      shape(root,[.18,2.75,.22],[x,1.38,0],0x4a565c,cube);
      shape(root,[.30,.10,.34],[x,.07,0],0xb9b2a3,cube);
      shape(root,[.20,.13,.23],[x,2.76,0],0xe9c276);
    }
    shape(root,[3.35,.56,.18],[0,2.53,0],0x445963,cube);
    sign(root,outward?'ПРОМЗОНА →':'← РАЙОН',2.54,.11,3.18,C.paper,textures,materials);
  } else if(kind==='warehouse'){
    const oz=station.id==='warehouse-ozon';
    const brand=oz?0x2859b7:0x8b327b;
    const w=station.width,d=station.depth;
    shape(root,[w,3.10,d],[0,1.55,0],0xadb3b1,cube,true);
    shape(root,[w+.18,.18,d+.18],[0,3.19,0],0x4e565b,cube);
    shape(root,[w+.04,.56,.19],[0,2.65,d/2+.04],brand,cube);
    // Raised roof billboard, matching the commercial district's readable nameboards.
    const board=new THREE.Group();
    board.name='Roof sign: '+station.id;
    const width=w-.36,height=1.32,bottom=3.58,cy=bottom+height/2,z=d/2-.24;
    shape(board,[width+.18,height+.14,.18],[0,cy,z],0x36434a,cube);
    shape(board,[width+.08,height+.04,.06],[0,cy,z+.11],brand,cube);
    for(const side of [-1,1]){
      const x=side*width*.32;
      shape(board,[.12,.42,.16],[x,3.44,z-.09],0x4e565b,cube);
      shape(board,[.33,.08,.35],[x,3.31,z-.09],0x36434a,cube);
    }
    lettering(board,{textures,materials},[0,cy,z+.15],width-.12,height-.12,oz?'OZON':'WILDBERRIES',[oz?'#2058b9':'#902d85','#ffffff']);
    root.add(board);
    for(const x of [-1.94,1.94]){
      shape(root,[1.68,1.95,.09],[x,.99,d/2+.025],0x545d64,cube);
      for(let i=0;i<12;i++)shape(root,[1.61,.035,.03],[x,.15+i*.147,d/2+.08],0x929b9f,cube);
      shape(root,[1.76,.11,.28],[x,2.03,d/2+.10],brand,cube);
    }
    shape(root,[.88,1.95,.13],[0,1.0,d/2+.03],0x344a53,cube);
    shape(root,[.61,.48,.025],[0,1.51,d/2+.11],0x9cbcc5,cube);
    shape(root,[.06,.15,.06],[.30,.94,d/2+.14],0xd4d6c9,cube);
    for(const x of [-2.9,2.9]){
      shape(root,[.12,.56,.12],[x,.28,d/2+.19],0xe0b757,drum);
      shape(root,[.12,.10,.12],[x,.36,d/2+.19],0x55514e,drum);
    }
  } else if(station.id==='garden-shop-exit'){
    shape(root,[1.76,.027,.41],[0,.025,0],0x758674,softCube);
    shape(root,[1.46,.045,.045],[0,.041,.197],0xc7ab73,cube);
    return root;
  } else if(station.action.kind==='garden-shop'){
    buildGardenShopCounter(root,station.action.section,station.width,station.depth,station.name,textures,materials);
    return root;
  } else if(station.action.kind==='spa'){
    const f=station.action.facility,w=station.width,d=station.depth;
    const stone=0xe0d5bf,wood=0xb48b62,linen=0xf5ebda;
    if(f==='spaPool'||f==='spaJacuzzi'){
      root.userData.spaStation=station.id;buildSpaWater(root,w,d,f==='spaJacuzzi',{textures,materials});
    }else if(f==='spaLocker'){
      for(let i=0;i<3;i++){const x=(i-1)*.52;shape(root,[.49,1.62,.49],[x,.81,-.31],wood,softCube);shape(root,[.46,1.54,.035],[x,.81,-.05],0x7d9b91,cube);shape(root,[.03,.22,.06],[x+.16,.85,-.016],0xe9e5d8,cube);}
      shape(root,[w-.16,.12,.43],[0,.43,.30],wood,softCube);
      for(const x of [-.65,.65])shape(root,[.10,.40,.34],[x,.20,.30],wood,cube);
      shape(root,[.10,1.65,d],[w/2-.05,.82,0],0xb8c9bc,cube);
    }else if(f==='spaShower'){
      shape(root,[w,.12,d],[0,.06,0],0xd4e3df,softCube);
      shape(root,[w,1.85,.10],[0,.93,-d/2+.05],0xc1d4d0,cube);
      shape(root,[.09,1.85,d],[-w/2+.04,.93,0],0xa7beb8,cube);
      shape(root,[.035,1.1,.035],[0,1.1,-.38],0xc7d7d7,drum);
      shape(root,[.23,.045,.23],[0,1.94,-.20],0xaac4c3,drum);
      for(let i=0;i<9;i++){const q=shape(root,[.012,.29,.012],[(i%3-1)*.07,1.62-Math.floor(i/3)*.35,-.20+(Math.floor(i/3)-1)*.08],0xa4dce4,cube);q.name='spa-drop';q.visible=false;}
    }else if(f==='spaHammam'||f==='spaSalt'){
      const salt=f==='spaSalt',wall=salt?0xd4a08b:0x9dbab7,seat=salt?0xeed8bc:0xf0e9dd;
      shape(root,[w,.018,d],[0,.009,0],salt?0xe4c3a6:0xc2d5d3,cube);
      shape(root,[w,2.30,.16],[0,1.15,-d/2+.08],wall,cube);
      for(const side of [-1,1])shape(root,[.14,1.85,d*.76],[side*(w/2-.07),.925,-d*.12],wall,cube);
      shape(root,[w-.40,.14,.74],[0,.53,-.65],seat,softCube);
      for(const x of [-1.46,0,1.46])shape(root,[.20,.47,.52],[x,.295,-.79],seat,softCube);
      shape(root,[w-.42,.62,.18],[0,.90,-1.03],seat,softCube);
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
        const x=(i-3.5)*.43,y=.38+j*.43;
        if(salt){const crystal=shape(root,[.37,.32,.13],[x,y,-d/2+.18], [0xe8a68b,0xf0c7a6,0xc58b77][(i+j)%3],softCube);crystal.rotation.z=((i*3+j)%5-2)*.07;}
        else shape(root,[.40,.40,.025],[x,y,-d/2+.18],(i+j)%2?0xa9c8c4:0xd9e4dc,cube);
      }
      // Decorative trim and wall texture: no new dynamic lighting or navigation obstacles.
      shape(root,[w-.16,.065,.09],[0,2.24,-d/2+.18],salt?0xe7be96:0xd9c6a4,cube);
      for(const side of [-1,1]){
        shape(root,[.19,.08,d*.76],[side*(w/2-.07),1.89,-d*.12],salt?0xe4b28e:0xc2d6d3,cube);
        for(let i=0;i<5;i++)shape(root,[.025,.035,.40],[side*(w/2-.17),.25+i*.27,-.55],salt?0xb97f6a:0x728f8e,cube);
      }
      if(!salt){
        for(let i=0;i<12;i++){const a=i*Math.PI/12;const t=shape(root,[.18,.18,.035],[Math.cos(a)*.67,1.36+Math.sin(a)*.67,-d/2+.24],0x719f9b,softCube);t.rotation.z=a;}
        for(let i=0;i<3;i++){const t=shape(root,[.34,.075,.28],[1.28,.65+i*.075,-.67],i%2?0xa2c2bd:0xf4eee1,softCube);t.rotation.y=(i-1)*.06;}
      }else{
        for(let i=0;i<13;i++){const x=(i-6)*.25;const crystal=shape(root,[.28,.20+(i%4)*.085,.14],[x,.22+(i%3)*.10,-d/2+.28],[0xe2a083,0xc17e69,0xf5ccaa][i%3],softCube);crystal.rotation.z=((i%5)-2)*.23;}
        for(const x of [-1.43,1.43])shape(root,[.22,.04,.45],[x,.13,.98],0xb58a6d,softCube);
      }
      for(const x of [-1.42,1.42]){const lamp=shape(root,[.20,.26,.18],[x,1.97,-d/2+.22],salt?0xffbc82:0xffe6bf,softCube);const m=(lamp.material as THREE.MeshStandardMaterial).clone();m.emissive.setHex(salt?0xff9254:0xffdfaf);m.emissiveIntensity=.65;lamp.material=m;materials.push(m);}
      if(!salt){for(const x of [-1.42,1.42]){shape(root,[.28,.27,.28],[x,.24,.68],0xd0d1c5,drum);shape(root,[.32,.08,.32],[x,.41,.68],0xe8e5db,drum);shape(root,[.21,.018,.21],[x,.46,.68],0xa9d0ce,drum);}
        if(typeof document!=='undefined'){
          const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const ctx=canvas.getContext('2d');
          if(ctx){const gradient=ctx.createRadialGradient(32,32,1,32,32,31);gradient.addColorStop(0,'rgba(239,250,247,0.78)');gradient.addColorStop(.55,'rgba(239,250,247,0.36)');gradient.addColorStop(1,'rgba(239,250,247,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const map=new THREE.CanvasTexture(canvas);textures.push(map);
           const steam=new THREE.Group();steam.name='spa-steam';root.add(steam);
           for(let i=0;i<6;i++){const mat=new THREE.SpriteMaterial({map,transparent:true,opacity:.2,depthWrite:false});materials.push(mat);const sprite=new THREE.Sprite(mat);steam.add(sprite);}
           steam.userData.animate=(t:number)=>{for(const [i,p] of steam.children.entries()){const sprite=p as THREE.Sprite,phase=(t*.32+i/3)%1;const side=i<3?-1:1;sprite.position.set(side*1.42+Math.sin(phase*4+i)*.09,.48+phase*.91,.68+Math.cos(phase*4+i)*.08);sprite.scale.set(.20+phase*.35,.27+phase*.45,1);sprite.material.opacity=.32*Math.sin(phase*Math.PI);}};
          }
        }
      }else{for(const side of [-1,1])for(let i=0;i<5;i++){const crystal=shape(root,[.17+(i%3)*.06,.22+(i%3)*.1,.22],[side*(1.52+(i%2)*.08),.18+(i%3)*.05,.50+i*.14],[0xf0b395,0xe39c7c,0xf6d0ae][i%3],softCube);crystal.rotation.set(.16*i,.4*i,.13*side*i);}}
    }else if(f==='spaTea'||f==='spaFruit'){
      const tea=f==='spaTea',upholstery=tea?0x72928a:0xc2a087;
      // Two independent seats on the front side; serving table fits both residents.
      for(const x of [-.47,.47]){
        for(const dx of [-.27,.27])for(const dz of [-.24,.24])shape(root,[.065,.43,.065],[x+dx,.215,.49+dz],wood,cube);
        shape(root,[.83,.13,.61],[x,.48,.49],upholstery,softCube);
        shape(root,[.83,.54,.12],[x,.80,.79],upholstery,softCube);
        for(const dx of [-.35,.35])shape(root,[.08,.12,.52],[x+dx,.65,.49],wood,softCube);
      }
      shape(root,[1.90,.075,.62],[0,.78,-.29],stone,softCube);
      for(const x of [-.66,.66])shape(root,[.14,.75,.40],[x,.375,-.29],wood,softCube);
      // A service tray and carafe placed between both servings.
      shape(root,[.29,.025,.32],[0,.835,-.36],0xb18a61,softCube);
      shape(root,[.16,.22,.16],[0,.96,-.36],tea?0x71948b:0xcde1dd,drum);
      shape(root,[.17,.045,.17],[0,1.075,-.36],0xf0e6d3,drum);
      if(tea){for(const x of [-.57,.57])shape(root,[.14,.018,.14],[x,.828,-.28],linen,drum);shape(root,[.07,.08,.07],[0,1.115,-.36],0xb18a61,drum);const spout=shape(root,[.065,.16,.065],[.11,1.01,-.36],0x71948b,drum);spout.rotation.z=-.8;shape(root,[.12,.14,.035],[-.12,.99,-.36],0x71948b,torus);}
    }else if(f==='spaSauna'){
      shape(root,[w,.12,d],[0,.06,0],wood,cube);
      shape(root,[w,1.9,.13],[0,.95,-d/2+.065],wood,cube);
      for(let i=0;i<9;i++)shape(root,[w-.10,.025,.02],[0,.16+i*.18,-d/2+.14],0x795b43,cube);
      shape(root,[w-.16,.16,.55],[0,.47,-.28],wood,cube);
      for(const x of [-.65,.65])shape(root,[.12,.43,.45],[x,.22,-.28],wood,cube);
    }else if(f==='spaLounge'||f==='spaMassage'){
      const massage=f==='spaMassage',h=massage?.66:.32;
      for(const x of [-w*.37,w*.37])for(const z of [-d*.37,d*.37])shape(root,[.09,h,.09],[x,h/2,z],wood,cube);
      shape(root,[w,.13,d],[0,h,0],wood,softCube);
      shape(root,[w-.07,.13,d-.08],[0,h+.10,0],linen,softCube);
      const pillow=shape(root,[w*.78,massage?.045:.08,.29],[0,h+.18,-d*.40],0xe9f1e8,softCube);
      if(!massage)pillow.rotation.x=-.30;
      if(massage){const staff=marketCashier({textures,materials},{title:'Массажист',color:0x52847c,shirt:0xf5ebda,animated:true});staff.name='spa-therapist';staff.position.set(station.id.endsWith('-v')?-.49:.49,0,-.24);staff.rotation.y=station.id.endsWith('-v')?Math.PI/2:-Math.PI/2;staff.visible=false;root.add(staff);}
      if(!massage){shape(root,[w*.80,.045,.30],[0,h+.18,d*.34],0x83aeb0,softCube);for(const x of [-w*.44,w*.44])shape(root,[.035,.10,d*.84],[x,h+.07,0],0x947b62,softCube);}else{for(const x of [-w*.34,w*.34])shape(root,[.09,.06,.32],[x,h+.20,-d*.37],0xd4e2d9,softCube);}
    }else{
      shape(root,[w,.93,d],[0,.46,0],wood,softCube);shape(root,[w+.07,.08,d+.08],[0,.96,0],stone,cube);shape(root,[.43,.30,.10],[-.35,1.16,-.1],0x344c50,cube);
    }
    if(f==='reception')sign(root,station.name,.48,d*.65,w*.64,linen,textures,materials);
    else if(f==='spaTea'||f==='spaFruit')sign(root,station.name,1.32,-d*.48,w*.70,linen,textures,materials);
    else if(f==='spaHammam'||f==='spaSalt')sign(root,station.name,2.38,-d/2+.24,w*.62,linen,textures,materials);
    else sign(root,station.name,1.58,-d*.48,w,linen,textures,materials);
  } else if(station.action.kind==='salon'){
    const f=station.action.facility;
    if(f==='reception'){shape(root,[2.1,.94,.85],[0,.47,0],0xc7aa98,softCube);shape(root,[2.16,.09,.91],[0,.97,0],0xf3e7d8);shape(root,[.48,.32,.11],[-.5,1.18,-.12],0x384849);for(let i=0;i<4;i++){shape(root,[.105,.24,.105],[.15+i*.17,1.13,-.1],i%2?0xb7c9b8:0xe9ded2,drum);shape(root,[.07,.05,.07],[.15+i*.17,1.27,-.1],0xb8a080,drum);}}
    else if(f==='wash'){shape(root,[SALON_WASH_SUPPORT.width,.56,SALON_WASH_SUPPORT.depth],[0,.28,SALON_WASH_SUPPORT.z],0xb7aaa0,softCube);salonFootrest(root,true);const back=shape(root,[.73,.14,.69],[0,.83,-.30],0x716764,softCube);back.rotation.x=.52;shape(root,[.78,.17,.62],[0,.60,.24],0x716764,softCube);salonBasin(root,materials);shape(root,[.075,.23,.075],[.35,1.04,-.65],0xb2b9b6,drum);shape(root,[.16,.06,.06],[.30,1.15,-.58],0xb2b9b6,softCube);}
    else {salonFootrest(root,false);shape(root,[.36,.10,.36],[0,.07,.05],0xb8a58d,drum);shape(root,[.095,.47,.095],[0,.30,.05],0xb8a58d,drum);shape(root,[.76,.16,.60],[0,.62,.045],0x968277,softCube);shape(root,[.74,.65,.14],[0,1.00,-.21],0x968277,softCube);for(const x of [-.42,.42]){shape(root,[.13,.09,.55],[x,.90,0],0x968277,softCube);shape(root,[.065,.30,.065],[x,.78,0],0xb8a58d);}}
  } else if(station.action.kind==='barber'){
    const f=station.action.facility;if(f==='reception'){shape(root,[2.1,.94,.85],[0,.47,0],0x302d2a,softCube);shape(root,[2.16,.09,.91],[0,.97,0],0xa47c4f);shape(root,[.45,.32,.10],[-.48,1.19,-.12],0x242e35);sign(root,'BRO',1.24,.43,1.4,C.paper,textures,materials);}else{shape(root,[.82,.10,.82],[0,.07,0],0xadb3b4,drum);shape(root,[.20,.49,.20],[0,.30,0],0xadb3b4,drum);shape(root,[.73,.16,.65],[0,.62,0],0x332d29,softCube);shape(root,[.72,.71,.14],[0,1.01,.30],0x332d29,softCube);shape(root,[.38,.19,.16],[0,1.44,.30],0x332d29,softCube);for(const x of [-.42,.42]){shape(root,[.14,.10,.55],[x,.91,0],0x332d29,softCube);shape(root,[.065,.30,.065],[x,.78,0],0xb5bbbd);}shape(root,[.47,.09,.31],[0,.32,-.48],0xaeb5b5);}
  } else if(station.action.kind==='clinic'){
    const f=station.action.facility,w=station.width,d=station.depth;
    const white=0xf4f4ec,teal=0x438f91,metal=0xa5b7ba;
    if(f==='reception'||f==='pharmacy'){
      shape(root,[w,.92,d],[0,.46,0],teal,softCube);shape(root,[w+.06,.09,d+.06],[0,.96,0],white);
      if(f==='reception'){shape(root,[.46,.32,.09],[-.48,1.17,-.14],0x364f59);shape(root,[.35,.20,.02],[-.48,1.17,-.08],0xa0cad0);}
      else for(let i=0;i<8;i++){const x=(i%4-1.5)*.44,z=i<4?-.19:.16;shape(root,[.24,.27,.15],[x,1.15,z],i%2?white:0xd6e5e6);shape(root,[.22,.055,.015],[x,1.17,z+.085],i%2?teal:0xcf976e);}
    }else{
      for(const x of [-w*.37,w*.37])for(const z of [-d*.31,d*.31])shape(root,[.10,.68,.10],[x,.34,z],metal);
      shape(root,[w*.94,.13,d*.67],[0,.73,0],white,softCube);
      shape(root,[w*.90,.13,d*.61],[0,.84,0],f==='diagnostics'?0xc5d9df:0x9cc5c1,softCube);
      shape(root,[w*.22,.13,d*.53],[-w*.34,.96,0],white,softCube);
      for(const x of [-w*.37,w*.37])for(const z of [-d*.31,d*.31])shape(root,[.14,.055,.14],[x,.046,z],0x748e90,drum);
      if(f==='doctor'){shape(root,[.39,.025,.27],[w*.25,.915,.06],0x759c9a);shape(root,[.32,.012,.22],[w*.25,.937,.06],white);for(let i=0;i<3;i++)shape(root,[.24,.004,.012],[w*.25,.946,.01+i*.05],0xa0b5b4);}
      if(f==='diagnostics'){shape(root,[.32,1.24,.30],[w*.39,.62,-d*.30],metal);shape(root,[.53,.35,.11],[w*.39,1.34,-d*.30],0x354952);shape(root,[.44,.26,.018],[w*.39,1.34,-d*.22],0x72b8b4);for(let i=0;i<5;i++)shape(root,[.065,.025+i%3*.033,.008],[w*.39-.16+i*.078,1.29+i%3*.015,-d*.22+.013],0xe3eee6);}
      if(f==='procedure'){shape(root,[.09,1.62,.09],[w*.40,.81,-d*.31],metal);shape(root,[.40,.10,.35],[w*.40,1.66,-d*.31],white);}
    }
    sign(root,station.name,f==='reception'||f==='pharmacy'?.50:.65,f==='reception'||f==='pharmacy'?d*.52:d*.39,w*.72,white,textures,materials);
  } else if (kind === 'door') {
    if (station.center.z > 4) root.rotation.y = Math.PI;
    facade(root, C.pine);
    sign(root, station.name, 2.39, .20, 1.32, C.paper, textures, materials);
  } else if(station.action.kind==='pet-food-display'){
    const {pet}=station.action;
    const accent=pet==='verdell'?0x628e70:0x638d9a;
    shape(root,[2.35,.70,.95],[0,.35,0],accent);
    shape(root,[2.33,.06,.93],[0,.08,0],0x465b50);
    shape(root,[2.35,.08,.95],[0,.74,0],0xf2e3c8);
    for(const x of [-1.12,1.12]){
      shape(root,[.07,1.55,.07],[x,1.49,-.40],accent);
      shape(root,[.07,1.55,.07],[x,1.49,.40],accent);
    }
    shape(root,[2.35,.075,.09],[0,2.25,-.40],accent);
    shape(root,[2.25,.25,.045],[0,2.13,-.37],accent);
    sign(root,station.name,2.13,-.34,2.18,C.paper,textures,materials);root.children.at(-1)!.scale.y=.20;
    // The catalog detail draws all 8 products on two real shelves, with a single label atlas.
  } else if(kind==='pet-furniture-display'){
    const accent=0x78967e;
    shape(root,[2.35,.25,.95],[0,.125,0],accent);
    shape(root,[2.30,1.85,.055],[0,1.18,-.43],0xc6d8c6);
    for(const x of [-1.13,1.13])shape(root,[.07,2.05,.08],[x,1.15,-.38],accent);
    for(const y of [.29,.88,1.35])shape(root,[2.30,.07,.87],[0,y,-.015],0xf2e3c8);
    // Fit each display model inside its allotted cell using its actual bounds.
    const display=(m:THREE.Group,x:number,y:number,z:number,w:number,h:number,d:number)=>{
      const bounds=new THREE.Box3().setFromObject(m),size=bounds.getSize(new THREE.Vector3());
      const k=Math.min(w/Math.max(.001,size.x),h/Math.max(.001,size.y),d/Math.max(.001,size.z),1);
      m.scale.multiplyScalar(k);m.updateMatrixWorld(true);
      const b=new THREE.Box3().setFromObject(m),center=b.getCenter(new THREE.Vector3());
      m.position.set(x-center.x,y-b.min.y,z-center.z);root.add(m);
    };
    ['pet-bed-dog-nest','pet-house-igloo','pet-scratcher-palm','pet-bed-cat-shell','pet-house-loft','pet-bed-stairs'].forEach((id,i)=>display(buildFurnishingModel(id,i<3?'sage':'oak'),(i%3-1)*.75,.325,i<3?.20:-.22,.67,.49,.37));
    for(const [i,p] of FEEDING_MODELS.entries())display(buildFurnishingModel(p.id,i<4?'ivory':'sage'),(i%4-1.5)*.55,.915,i<4?.19:-.22,.47,.37,.36);
    PET_TOYS.forEach((p,i)=>display(createShopToy(p.kind,p.manual),(i%5-2)*.43,1.385,i<5?.19:-.20,.37,.31,.34));
    shape(root,[2.25,.25,.055],[0,1.92,-.37],accent);
    sign(root,'АКСЕССУАРЫ',1.92,-.33,2.1,C.paper,textures,materials);root.children.at(-1)!.scale.y=.20;
  } else if(station.action.kind==='console-display'){
    const sku=station.action.sku,ps=sku==='console-ps5',accent=ps?0x305895:0xc65d58;
    shape(root,[2.6,.78,1.02],[0,.39,0],0x394a5a);shape(root,[2.66,.08,1.07],[0,.82,0],0xe7edf1);
    const model=buildConsoleModel(sku);model.scale.setScalar(1.6);model.position.set(-.63,.865,.06);root.add(model);
    shape(root,[1.11,.69,.09],[.56,1.235,-.27],0x202b35);shape(root,[1.02,.60,.018],[.56,1.235,-.216],accent);
    for(let i=0;i<4;i++){shape(root,[.15,.25,.06],[.13+i*.25,.99,.31],0x26394c);shape(root,[.13,.19,.013],[.13+i*.25,1.01,.346],i%2?accent:0xe2cead);}
    shape(root,[.035,1.08,.045],[-1.10,1.40,-.39],0x526c79);shape(root,[.035,1.08,.045],[1.10,1.40,-.39],0x526c79);shape(root,[2.37,.30,.055],[0,1.94,-.39],0x405766);
    sign(root,ps?'UFC 6 · PLAYSTATION':'NINTENDO SWITCH 2',1.94,-.35,2.30,C.paper,textures,materials);
    sign(root,CONSOLES[sku].name,.60,.55,1.75,C.paper,textures,materials);
  } else if(station.action.kind==='speaker-display'){
    shape(root,[2.15,.78,.78],[0,.39,0],0x405766);shape(root,[2.22,.08,.85],[0,.82,0],0xe6edf1);
    (Object.keys(SPEAKER_MODELS) as SpeakerSku[]).forEach((sku,i)=>{
      const model=buildSpeakerModel(sku);model.userData.impulseDemoId=sku;model.position.set((i-1)*.70,.865,0);root.add(model);
      sign(root,['Яндекс','Google','Apple'][i],.67,.48,.52,C.paper,textures,materials);root.children.at(-1)!.position.x=(i-1)*.70;
    });
    shape(root,[.035,1.27,.045],[-.83,1.47,-.32],0x526c79);shape(root,[.035,1.27,.045],[.83,1.47,-.32],0x526c79);shape(root,[1.75,.26,.055],[0,2.10,-.32],0x405766);
    sign(root,station.name,2.10,-.278,1.70,C.paper,textures,materials);root.children.at(-1)!.scale.y=.23;
  } else if(station.action.kind==='vacuum-display'){
    shape(root,[2.15,.65,.78],[0,.325,0],0x405766);shape(root,[2.22,.08,.85],[0,.69,0],0xe6edf1);
    (Object.keys(VACUUM_MODELS) as VacuumSku[]).forEach((sku,i)=>{
      const model=buildVacuumModel(sku);model.userData.impulseDemoId=sku;model.position.set((i-1)*.70,.735,0);model.scale.setScalar(.84);root.add(model);
      sign(root,['Xiaomi','Roborock','Dreame'][i],.67,.48,.52,C.paper,textures,materials);root.children.at(-1)!.position.x=(i-1)*.70;
    });
    shape(root,[.035,1.27,.045],[-.83,1.40,-.32],0x526c79);shape(root,[.035,1.27,.045],[.83,1.40,-.32],0x526c79);shape(root,[1.75,.26,.055],[0,2.10,-.32],0x405766);
    sign(root,station.name,2.10,-.278,1.70,C.paper,textures,materials);root.children.at(-1)!.scale.y=.23;
  } else if(station.action.kind==='renovation-display'){
    const category=station.action.category;
    const accent=category==='wall'?0x668779:category==='floor'?0xa87849:category==='lighting'||category==='portable'?0x9a7849:0x68828a;
    shape(root,[2.4,.15,1.05],[0,.075,0],0x57534c);shape(root,[2.4,1.8,.12],[0,1.05,-.46],0x88755e);
    shape(root,[2.43,.17,.13],[0,2.025,-.43],accent);for(const x of [-1.17,1.17])shape(root,[.045,1.85,.13],[x,1.065,-.36],0xd4c4a8);
    if(category==='wall'||category==='floor'){
      const items=COVERINGS.filter(p=>p.kind===category);
      for(const [i,p] of items.entries()){
        const col=i%6,row=Math.floor(i/6),m=new THREE.Mesh(cube,coveringMaterial(p));m.scale.set(.34,.30,.035);m.position.set((col-2.5)*.37,.35+row*.32,-.37);root.add(m);shape(root,[.34,.028,.044],[(col-2.5)*.37,.19+row*.32,-.342],0xf3eadb);
      }
    }else if(category==='portable'){
      for(const [i,p] of COVERINGS.filter(p=>p.kind==='portable').entries()){const m=buildFurnishingModel(p.id,'oak');const def=FURNITURE_BY_ID.get(p.id)!;m.scale.setScalar(Math.min(.43,.50/def.height));m.position.set((i%4-1.5)*.51,.20+Math.floor(i/4)*.60,-.07);root.add(m);}
      for(let i=0;i<3;i++)shape(root,[2.22,.045,.58],[0,.18+i*.60,-.12],0xe1d0b6);
    }else if(category==='lighting'){
      for(const [i,p] of COVERINGS.filter(p=>p.kind==='ceiling').entries()){const m=buildCeilingModel(p);m.scale.setScalar(.49);m.position.set((i%3-1)*.74,.65+Math.floor(i/3)*.65,-.13);materials.push(m.userData.glass);root.add(m);}
    }else{
      for(const [i,sku] of ['wc-float','basin-oak','bath-oval','shower-line','mini-round'].entries()){const p=COVERINGS.find(p=>p.id===sku)!;const m=buildBathFixture(p.fixture!,sku);materials.push(...m.userData.ownedMaterials);m.scale.setScalar(i===3?.30:.34);m.position.set((i%3-1)*.75,.15+Math.floor(i/3)*.95,-.10);root.add(m);}
      shape(root,[2.22,.045,.58],[0,1.08,-.12],0xe1d0b6);
    }
    sign(root,station.name,2.15,.28,2.13,C.paper,textures,materials);
  } else if(station.action.kind==='electronics-display'){
    const category=station.action.category;
    const tv=category==='tv',w=station.width,d=station.depth;
    shape(root,[w-.06,.10,d-.12],[0,.05,0],0x344c5a);
    shape(root,[w-.12,.74,d-.08],[0,.47,0],0x405766);
    shape(root,[w,.08,d],[0,.88,0],0xe6edf1);
    shape(root,[w-.12,.055,.022],[0,.78,d/2-.025],0x84a8b7);
    for(const x of (tv?[-1.04,.45]:[-.37,.37]))shape(root,[.022,.67,.018],[x,.43,d/2-.032],0x698391);
    electronicsFor(category).forEach((id,i)=>{
      const x=tv?IMPULSE_TV_MODELS[i].x:(i-1)*.74;
      const model=tv?impulseTV(id):buildElectronicsModel(id);
      if(!tv){const scale=category==='desktop'?.47:category==='laptop'?1:category==='coffee'?1.22:1.8;model.position.set(x,.924,-.075);model.scale.setScalar(scale);}
      root.add(model);
      sign(root,ELECTRONICS[id].name,tv?.59:.52,d/2+.011,tv?(i===2?1.38:i===1?1.12:.94):.70,C.paper,textures,materials);
      const label=root.children.at(-1)!;label.position.x=x;label.scale.y=.105;
    });
    if(!tv){for(const x of [-.95,.95])shape(root,[.035,.95,.045],[x,1.38,-d/2+.065],0x526c79);shape(root,[2.10,.25,.055],[0,1.83,-d/2+.065],0x405766);sign(root,station.name,1.83,-d/2+.106,2.05,C.paper,textures,materials);root.children.at(-1)!.scale.y=.23;}
  } else if(kind==='pet-checkout'){
    shape(root,[1.75,.94,.80],[0,.47,0],0x588e72);shape(root,[1.82,.10,.85],[0,.99,0],0xf2e3c8);
    shape(root,[1.69,.09,.04],[0,.15,.41],0x3e6b57);
    shape(root,[1.59,.08,.045],[0,.85,.42],0xe8cda2);
    shape(root,[.42,.27,.07],[-.4,1.24,-.12],0x263645);shape(root,[.33,.19,.02],[-.4,1.24,-.075],0x75a0b2);
    shape(root,[.065,.13,.065],[-.4,1.09,-.12],0x374a4b);shape(root,[.29,.025,.18],[-.4,1.055,-.12],0x374a4b);
    shape(root,[.24,.025,.18],[.05,1.057,.18],0x506671);
    sign(root,'ЛАПКИ · КАССА',.56,.425,1.48,C.paper,textures,materials);root.children.at(-1)!.scale.y=.20;
  } else if(kind==='renovation-checkout'||kind==='electronics-checkout'){
    shape(root,[1.75,.94,.80],[0,.47,0],0x456574);shape(root,[1.82,.10,.85],[0,.99,0],0xe0e9ee);shape(root,[.42,.27,.07],[-.4,1.18,-.12],0x263645);shape(root,[.33,.19,.02],[-.4,1.18,-.075],0x75a0b2);sign(root,'КАССА',.60,.45,1.30,C.paper,textures,materials);
    if(kind==='electronics-checkout'){shape(root,[.24,.025,.18],[.05,1.057,.18],0x506671);}
  } else if(kind==='clothes-rack'){
    shape(root,[2.24,.08,.78],[0,.05,0],0x9f8069);
    for(const x of [-1.04,1.04])shape(root,[.055,1.8,.055],[x,.95,0],0x48474b,drum);
    shape(root,[2.13,.055,.055],[0,1.82,0],0x48474b,cube);
    const palette=station.id==='clothes-alina'?[0xe6a9a8,0xf0e8dc,0xb35672,0x8c9dba,0xc5b4d5]:[0x53665d,0xf2f0e9,0x30343b,0x667d91,0x202933];
    for(let i=0;i<5;i++){
      const x=(i-2)*.40,c=palette[i];
      shape(root,[.32,.025,.06],[x,1.68,0],0xc49e6c,cube);
      shape(root,[.235,.52,.08],[x,1.39,0],c);
      for(const side of [-1,1]){
        const sleeve=shape(root,[.12,.22,.08],[x+side*.14,1.53,0],c);
        sleeve.rotation.z=-side*.37;
      }
      for(const side of [-1,1])shape(root,[.12,.35,.10],[x+side*.067,.55,.07],i%2?0x6988a2:0x54515d);
    }
    sign(root,station.name,2.08,.11,2.06,C.paper,textures,materials);
  } else if(kind==='fitting'){
    for(const x of [-.80,.80])shape(root,[.10,2.20,1.48],[x,1.10,0],0xb2a297);
    shape(root,[1.72,2.20,.10],[0,1.10,-.70],0xb2a297);
    shape(root,[.69,1.72,.06],[0,1.12,-.61],0xbfd1d4,cube);
    for(let i=0;i<8;i++)shape(root,[.087,1.98,.07],[-.77+i*.075,1.10,.70],i%2?0x87728a:0x9a849d);
    shape(root,[1.61,.045,1.37],[0,.025,0],0xd5c3ae);
    sign(root,'ПРИМЕРОЧНАЯ',2.37,.68,1.65,C.paper,textures,materials);
  } else if(kind==='clothes-checkout'){
    shape(root,[1.65,.94,.76],[0,.47,0],0xa88978);
    shape(root,[1.72,.11,.81],[0,.99,0],0xe5ded1);
    shape(root,[.45,.28,.11],[-.43,1.18,-.16],0x44464c);
    shape(root,[.36,.21,.03],[-.43,1.18,-.08],0x98afb4,cube);
    packageBox(root,.48,-.08,0x967d99).scale.setScalar(.68);
    sign(root,'КАССА',.61,.40,1.30,C.paper,textures,materials);
  } else if(kind==='swing'){
    root.add(buildFurnishingModel('leisure-swing','oak'));
  } else if(kind==='picnic'){
    shape(root,[1.92,.035,1.24],[0,.023,0],0xb55c4a,cube);
    for(let i=0;i<10;i++)shape(root,[.078,.01,1.24],[-.855+i*.19,.046,0],0xf2dfbe,cube);
    for(let i=0;i<6;i++)shape(root,[1.92,.011,.065],[0,.05,-.50+i*.20],0xf2dfbe,cube);
    for(const x of [-.51,.51])shape(root,[.60,.095,.37],[x,.095,.36],0x73938a,softCube);
    shape(root,[.38,.26,.31],[0,.18,-.36],0xb58248,softCube);
    shape(root,[.42,.045,.35],[0,.322,-.36],0xd0a46e,softCube);
    const handle=shape(root,[.22,.19,.025],[0,.42,-.36],0x855b39,torus);handle.rotation.x=0;
    shape(root,[.98,.13,.40],[0,.13,-.09],0xb88a60,softCube);
  } else if(kind==='badminton'){
    shape(root,[4.45,.015,4.8],[0,.018,0],0x789563,cube);
    for(const z of [-2.36,2.36,0])shape(root,[4.4,.012,.035],[0,.03,z],0xf2e5cb,cube);
    for(const x of [-2.2,2.2])shape(root,[.035,.012,4.75],[x,.03,0],0xf2e5cb,cube);
    for(const x of [-1.9,1.9]){shape(root,[.085,1.58,.085],[x,.79,0],0x4a544b,drum);shape(root,[.28,.07,.24],[x,.035,0],0x525b53,softCube);}
    for(let i=0;i<23;i++)shape(root,[.016,.66,.016],[-1.87+i*.17,1.22,0],0xe2e2d4,cube);
    for(let i=0;i<6;i++)shape(root,[3.8,.018,.016],[0,.89+i*.13,0],0xe2e2d4,cube);
    const shuttle=new THREE.Group();shuttle.name='Park shuttlecock';shuttle.visible=false;
    shape(shuttle,[.075,.075,.075],[0,0,0],0xe6d5a0,orb);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const feather=shape(shuttle,[.025,.115,.024],[Math.cos(a)*.032,.075,Math.sin(a)*.032],0xf6f3ea,softCube);feather.rotation.z=-Math.cos(a)*.3;feather.rotation.x=Math.sin(a)*.3;}
    root.add(shuttle);
  } else if(kind==='campfire'){
    const fire=buildCampFire({textures,materials},false);
    fire.name='Park campfire';root.add(fire);root.userData.fire=fire;
  } else if (kind === 'dine') {
    shape(root, [1.38,.13,.78], [0,.93,-.27], C.oak,softCube,true);
    shape(root,[.13,.79,.13],[0,.46,-.27],C.walnut,drum);
    if(station.id==='cafe-window'||station.id==='cafe-date'){
      const tint=station.id==='cafe-date'?0x9b655c:0x708c77;
      shape(root,[1.52,.40,.65],[0,.23,.55],C.walnut);
      shape(root,[1.52,.14,.59],[0,.50,.53],tint,softCube);
      shape(root,[1.52,.61,.16],[0,.80,.83],tint,softCube);
      for(const x of [-.78,.78])shape(root,[.13,.37,.61],[x,.69,.55],tint,softCube);
    }else for(const x of [-.40,.40]){const chair=new THREE.Group();chair.position.set(x,0,.53);chair.rotation.y=Math.PI;bench(chair,.59);root.add(chair);}
    const vase=shape(root,[.084,.19,.084],[.11,1.09,-.29],C.leaf,drum);vase.rotation.z=.08;
    shape(root,[.072,.087,.059],[.13,1.22,-.29],0xd1a6a2,orb);
    if(station.id==='cafe-date'||station.id==='cafe-window'){
      for(const x of [-.47,.47]){
        const napkin=shape(root,[.13,.012,.16],[x,1.005,-.51],0xe8ddc8,softCube);napkin.rotation.y=.12;
        shape(root,[.018,.012,.13],[x+.09,1.015,-.50],0xb0aaa0,softCube);
      }
      shape(root,[.087,.085,.087],[-.11,1.045,-.36],0xd5b47c,drum);
      shape(root,[.035,.051,.035],[-.11,1.110,-.36],0xf3cd76,orb);
      for(let i=0;i<3;i++){const flower=shape(root,[.065,.070,.062],[.12+Math.cos(i*2.4)*.045,1.23+(i%2)*.03,-.29+Math.sin(i*2.4)*.04],i%2?0xe2bdaf:0xc88180,orb);flower.rotation.z=.2;}
    }
  } else if (kind === 'rest') {
    bench(root, station.width);
  } else if (kind === 'terminal' || kind === 'pickup') {
    shape(root, [station.width, .94, station.depth], [0, .47, 0], kind === 'pickup' ? C.clay : C.pine, softCube, true);
    shape(root, [station.width + .04, .10, station.depth + .03], [0, .98, 0], C.oat);
    shape(root, [.46, .29, .085], [-.24, 1.15, -.16], C.ink);
    shape(root, [.36, .19, .025], [-.24, 1.17, -.109], C.sky);
    shape(root, [.34, .03, .30], [.21, 1.047, .07], C.limestone);
    sign(root, station.name, .64, station.depth / 2 + .017, station.width - .11, C.paper, textures, materials);
    if (kind === 'pickup') {
      for (const x of [.29, .52]) shape(root, [.082, .13, .082], [x, 1.12, .13], C.coral, drum);
    }
  } else {
    shape(root, [.37, .045, .37], [0, .028, 0], C.oat, drum);
    shape(root, [.055, .69, .055], [0, .345, 0], C.walnut, drum);
    sign(root, station.name, .79, .053, 1.68, C.paper, textures, materials);
    shape(root, [1.68, .31, .09], [0, .79, 0], C.pine);
  }
  batchRigidParts(root);
  return root;
}

export function createHomeDistrict() {
  const root = new THREE.Group();
  root.name = 'Дворы и торговая улица';
  root.position.z = DISTRICT_OFFSET_Z;
  const resources = { textures: [] as THREE.Texture[], materials: [] as THREE.Material[] };
  const district = buildDistrict(root, resources);
  for (const station of DISTRICT_STATIONS) {
    if (district.entries.has(station.id)) continue;
    const object=station.id==='district-gate'?new THREE.Group():buildStation(station, resources.textures, resources.materials);
    if(station.id==='district-gate'){
      object.position.set(station.center.x,0,station.center.z);
      shape(object,[1.65,.08,.48],[0,.05,0],C.pine);
      for(const x of [-.83,.83])shape(object,[.19,.88,.21],[x,.44,0],C.walnut);
      sign(object,'ДОМ',.96,.06,1.30,C.paper,resources.textures,resources.materials);
    }
    object.position.z -= DISTRICT_OFFSET_Z;
    root.add(object);
    district.entries.set(station.id, object);
  }
  return {root,...district};
}

function fitnessStation(station:Station,textures:THREE.Texture[],materials:THREE.Material[]){
  if(station.action.kind!=='fitness')return null;
  const g=new THREE.Group();g.position.set(station.center.x,0,station.center.z);
  const f=station.action.facility,w=station.width,d=station.depth;
  const steel=0x48535c,black=0x263139,pad=0x167d78,wood=0xc69d6c,white=0xeee7db;
  const b=(size:XYZ,pos:XYZ,c=steel,geom:THREE.BufferGeometry=cube)=>shape(g,size,pos,c,geom);
  const rod=(a:XYZ,z:XYZ,r=.035,c=steel)=>{
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...z),delta=to.clone().sub(from);
    const mid=from.clone().add(to).multiplyScalar(.5);
    const m=b([r*2,delta.length(),r*2],[mid.x,mid.y,mid.z],c,drum);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  };
  const seat=(x=0,y=.65,z=.2)=>b([.46,.12,.45],[x,y,z],pad,softCube);
  const monitor=(y=1.27,z=-.54)=>{b([.43,.27,.10],[0,y,z],black);b([.33,.17,.025],[0,y,z+.064],0x83c4bd)};
  if(f==='treadmill'){
    b([w*.90,.19,d*.92],[0,.12,0],steel,softCube);
    b([w*.71,.055,d*.77],[0,.24,.04],black);
    for(const x of [-.48,.48]){b([.08,.065,d*.84],[x,.25,0],0xb8c0c2);rod([x,.23,-.76],[x,1.23,-.58]);rod([x,1.1,-.58],[x,1.1,.07],.045)}
    monitor(1.36,-.66);
  }else if(f==='bike'||f==='elliptical'||f==='stepper'){
    b([w*.83,.08,d*.86],[0,.06,0],steel);
    b([.42,.58,.64],[0,.38,-.12],black,softCube);
    rod([0,.3,-.32],[0,1.24,-.46],.055);monitor(1.37,-.46);
    if(f==='bike'){rod([0,.32,.34],[0,.86,.34],.05);seat(0,.88,.34);for(const x of [-.30,.30])b([.22,.055,.34],[x,.30,.05],black);}
    else for(const x of [-.29,.29]){b([.25,.075,.64],[x,.23,.30],black);rod([x,.26,.30],[x,1.38,-.43],.035);}
    rod([0,1.12,-.46],[0,1.12,-.22],.045);rod([-.40,1.12,-.22],[.40,1.12,-.22],.045);
  }else if(f==='rower'){
    b([.18,.18,d*.92],[0,.12,0],steel);b([.65,.08,.25],[0,.10,.82]);
    b([.58,.56,.62],[0,.32,-.72],black,softCube);seat(0,.31,.26);monitor(.86,-.73);
    for(const x of [-.24,.24])b([.23,.09,.33],[x,.29,-.38],pad).rotation.x=-.28;
    rod([-.26,.65,-.42],[.26,.65,-.42],.035);
  }else if(f==='mat'){
    b([w,.035,d],[0,.023,0],pad,softCube);b([.10,.014,d*.76],[-.32,.048,0],0x55aaa0);
  }else if(f==='dumbbells'){
    b([w*.94,.10,d*.8],[0,.09,0],steel);
    for(const y of [.42,.83]){b([w*.92,.10,.49],[0,y,-.04],steel);for(let i=0;i<5;i++){const x=(i-2)*.29;rod([x-.11,y+.13,-.04],[x+.11,y+.13,-.04],.026,0xc1c6cb);for(const k of [-1,1])b([.105,.16+i*.016,.19],[x+k*.105,y+.13,-.04],black,softCube);}}
    for(const x of [-.65,.65])b([.08,.92,.43],[x,.47,-.04]);
  }else if(f==='rack'||f==='bench'||f==='crossover'){
    const h=f==='bench'?1.55:2.32;
    for(const x of [-w*.43,w*.43]){b([.10,h,.10],[x,h/2,-d*.34]);b([.16,.08,d*.88],[x,.06,0]);}
    b([w*.88,.10,.10],[0,h,-d*.34]);
    if(f==='crossover'){
      for(const x of [-w*.37,w*.37]){b([.42,1.35,.44],[x,.72,-.43],black);b([.15,.13,.12],[x,1.8,-.39],0x81949a,softCube);}
    }else{
      if(f==='bench'){b([.45,.13,1.24],[0,.55,.12],pad,softCube);b([.13,.48,.9],[0,.27,.12]);}
      rod([-w*.48,1.13,-.30],[w*.48,1.13,-.30],.035,0xb9c3cb);
      for(const x of [-w*.40,w*.40])b([.08,.44,.44],[x,1.13,-.30],black,drum).rotation.z=Math.PI/2;
    }
  }else if(f.startsWith('locker-')||f.startsWith('shower-')||f.startsWith('toilet-')){
    const shade=f.endsWith('-v')?0x65899b:0xb990a7;
    b([w,.055,d],[0,.028,0],0xd8e3df);
    b([w,2.1,.09],[0,1.05,-d*.47],shade);
    for(const x of [-w*.47,w*.47])b([.09,1.9,d*.92],[x,.95,0],shade);
    if(f.startsWith('locker-')){
      for(let i=0;i<4;i++){const x=(i-1.5)*.43;b([.40,1.67,.40],[x,.88,-.60],0xe0c49f,softCube);b([.035,.15,.035],[x+.13,.98,-.38],steel);for(let k=0;k<3;k++)b([.22,.024,.025],[x,1.45+k*.055,-.38],steel);}
      b([1.45,.13,.40],[0,.49,.31],wood);for(const x of [-.62,.62])b([.10,.43,.30],[x,.235,.31],steel);
    }else if(f.startsWith('shower-')){
      b([1.12,.08,1.16],[0,.075,-.20],0xf0f3ef,softCube);b([.12,.02,.12],[0,.13,-.15],steel,drum);
      rod([0,.9,-.71],[0,1.86,-.71],.025);rod([0,1.86,-.71],[0,1.86,-.32],.025);b([.23,.055,.23],[0,1.83,-.30],0xb7c4c7,drum);b([.17,.13,.07],[0,1.10,-.65],steel);
      for(const x of [-.60,.60])b([.04,1.78,1.05],[x,.96,-.18],0xb6d1d2);
    }else{
      b([.46,.36,.65],[-.38,.22,-.17],0xf7f5ee,softCube);b([.47,.10,.61],[-.38,.44,-.06],0xf7f5ee,softCube);b([.30,.027,.39],[-.38,.50,-.06],0x51676f,softCube);b([.48,.62,.23],[-.38,.64,-.56],0xf7f5ee,softCube);
      b([.58,.15,.42],[.47,.84,-.55],0xf5f3ee,softCube);b([.37,.06,.25],[.47,.89,-.55],0x91acb0,softCube);rod([.47,.9,-.72],[.47,1.06,-.72],.022);rod([.47,1.06,-.72],[.47,1.06,-.59],.022);b([.52,.60,.035],[.47,1.37,-.78],0xb6d0d5);
    }
    sign(g,f.startsWith('locker-')?(f.endsWith('-v')?'МУЖСКАЯ':'ЖЕНСКАЯ'):f.startsWith('shower-')?'ДУШ':'WC',1.98,-.76,1.5,white,textures,materials);
  }else if(f==='sauna'){
    b([w,.09,d],[0,.05,0],wood);b([w,2.20,.12],[0,1.10,-d*.47],wood);
    for(const x of [-w*.46,w*.46])b([.10,2.2,d*.92],[x,1.1,0],wood);
    for(let i=0;i<7;i++)b([w*.86,.045,.09],[0,.34+i*.24,-d*.40],0xa77c4e);
    b([w*.84,.12,.63],[0,.56,-.58],wood);b([w*.84,.12,.44],[0,.30,.02],wood);
    b([.38,.66,.40],[w*.31,.38,.53],steel,softCube);
    for(let i=0;i<4;i++)b([.12,.11,.14],[w*.31+(i%2-.5)*.13,.74,.53+(Math.floor(i/2)-.5)*.15],0x818986,orb);
    sign(g,'SAUNA',2.04,-.97,1.1,white,textures,materials);
  }else if(f==='reception'||f==='bar'){
    b([w,.93,d],[0,.47,0],f==='bar'?wood:pad,softCube);
    b([w,.085,d],[0,.98,0],white);b([.37,.29,.09],[-w*.25,1.19,-.04],black);
    if(f==='bar')for(let i=0;i<5;i++){b([.12,.25,.12],[(i-1)*.20,1.16,.05],i%2?0xc99670:0x78a29b,drum)}
    sign(g,f==='bar'?'PULSE BAR':'PULSE FITNESS',.55,d*.53,w*.85,white,textures,materials);
    g.rotation.y=Math.PI;
  }else{
    b([w*.85,.09,d*.90],[0,.06,0],steel);
    const high=f==='legpress'?1.35:2.06;
    for(const x of [-w*.38,w*.38]){b([.095,high,.10],[x,high/2,-d*.36]);b([.10,.08,d*.82],[x,.11,0]);}
    b([w*.78,.10,.12],[0,high,-d*.36]);b([.40,high*.60,.37],[-w*.25,high*.35,-d*.28],black);
    for(let i=0;i<5;i++)b([.34,.018,.40],[-w*.25,.18+i*.12,-d*.28],0x7d8a90);
    seat(0,f==='legpress'?.38:.62,.24);if(f==='legpress')b([.45,.61,.12],[0,.70,.54],pad,softCube).rotation.x=.38;else b([.45,.65,.12],[0,.95,.43],pad,softCube);
    if(f==='legpress')b([.65,.13,.60],[0,.81,-.45],black).rotation.x=.65;
    else if(f==='latpull'){/* Moving cable is attached after batching. */}
    else if(f==='legextension'||f==='legcurl'){rod([-.28,.34,.50],[.28,.34,.50],.075,pad);}
    else if(f==='chestpress'||f==='seatedrow'){for(const x of [-.36,.36])rod([x,1.38,-.42],[x,1.03,-.20],.045);}
    else for(const x of [-.36,.36]){rod([x,1.38,-.42],[x,1.03,.20],.045);rod([x,1.03,.20],[x*.66,1.03,.43],.055,black);}
  }
  batchRigidParts(g,true);
  if(f==='crossover'){g.userData.fitnessCross=[-1,1].map(side=>{const handle=new THREE.Group(),top=new THREE.Vector3(side*w*.37,1.8,-.39);shape(handle,[.065,.16,.065],[0,0,0],black,drum);shape(handle,[.15,.035,.035],[0,.09,0],steel,cube);g.add(handle);const cable=shape(g,[.024,1,.024],[0,0,0],0x929fa5,drum);return {handle,cable,top,side};});animateFitnessGrip(g,f,0,false);}
  const grip=fitnessGripFrame(f,0,false);if(grip&&['latpull','chestpress','seatedrow'].includes(f)){const handle=new THREE.Group();handle.name='PULSE grip';handle.position.set(0,grip.y,grip.z);
    if(f==='latpull'){const bar=shape(handle,[.068,.91,.068],[0,0,0],0xb8c0c2,drum);bar.rotation.z=Math.PI/2;const cable=shape(g,[.024,1,.024],[0,0,0],0x929fa5,drum);cable.name='PULSE grip cable';g.userData.fitnessCable=cable;g.userData.fitnessCableTop=new THREE.Vector3(0,2.06,-d*.36);}
    else for(const x of [-grip.x,grip.x]){shape(handle,[.12,.06,.37],[x,0,-.12],steel,cube);shape(handle,[.065,.16,.065],[x,0,0],black,drum);}
    g.add(handle);g.userData.fitnessGrip=handle;animateFitnessGrip(g,f,0,false);}
  if(f==='treadmill'){
    const belt=new THREE.Group();belt.name='PULSE belt';
    for(let i=0;i<8;i++)shape(belt,[w*.69,.012,.018],[0,.277,-.66+i*.18],0x4a555b,cube);
    g.add(belt);
  }else if(f==='bike'){
    const crank=new THREE.Group();crank.name='PULSE crank';crank.position.set(0,.37,.05);
    for(const side of [-1,1]){shape(crank,[.32,.04,.04],[side*.20,side*.13,0],0xa4afb2,cube);shape(crank,[.18,.05,.24],[side*.36,side*.13,0],black,cube);}
    g.add(crank);
  }else if(['legpress','latpull','seatedrow','chestpress','legextension','legcurl','crossover'].includes(f)){
    const stack=new THREE.Group();stack.name='PULSE stack';
    for(let i=0;i<4;i++)shape(stack,[.33,.075,.34],[-w*.25,.20+i*.09,-d*.28],0x8d9a9e,cube);
    g.add(stack);
  }
  return g;
}

// Explicit allowlist: the floor subtree in these places is fixed architecture.
// NPCs and animated station groups are attached separately to root.
export const STATIC_FLOOR_PLACES=['venue','spa','fitness','industrial','electronics','buildshop','cafe','petshop','clothing'] as const;
export function createLocation(place: Exclude<PlaceId, 'home'>, optimizeStaticFloor=true) {
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];
  const stations = new Map<string, THREE.Group>();
  const bulbs: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
  const outdoor = place === 'park';
  const floor = new THREE.Group();
  let seaArt:ReturnType<typeof buildSeaBreeze>|undefined;
  let snowArt:ReturnType<typeof buildSnowValley>|undefined;
  let resortArt:ReturnType<typeof buildResort>|undefined;
  let lakeArt:ReturnType<typeof buildLakeLandscape>|undefined;
  let parkWater:THREE.ShaderMaterial|undefined;
  let animatePark: ((seconds:number)=>void)|undefined;
  let animateCafe: ((seconds:number)=>void)|undefined;
  let disposeSalon:(()=>void)|undefined;
  root.add(floor);
  const resources = { textures, materials };
  const animateWork = isCareerPlace(place) ? buildCareerPlace(place,floor,root,resources) : undefined;
  if(place==='grooming'){animateCafe=buildGrooming(root,resources);const clerk=marketCashier(resources,{title:'Администратор',color:0x6da4a0,shirt:0xf5ebda,animated:true});clerk.position.set(-3.8,0,1.7);root.add(clerk);}
  else if(place==='sea-breeze')seaArt=buildSeaBreeze(root,resources);
  else if(place==='snow-valley')snowArt=buildSnowValley(root,resources);
  else if(place==='resort'){
    resortArt=buildResort(root,resources);animatePark=resortArt.animate;disposeSalon=resortArt.dispose;
    const clerk=marketCashier(resources,{title:'Лазурный берег',color:0x527e83,shirt:0xf5ebda,animated:true});clerk.position.set(-14,0,9.2);root.add(clerk);const bartender=marketCashier(resources,{title:'Бармен',color:0x614d43,shirt:0xf5ebda,animated:true});bartender.position.set(-15,.12,4.1);root.add(bartender);
  }else if(place==='lake'){
    lakeArt=buildLakeLandscape(root,resources);
    const clerk=marketCashier(resources,{title:'Прокат',color:0x527151,shirt:0xe9dfbd,animated:true});clerk.position.set(-9.05,.08,9.12);root.add(clerk);
    animatePark=(seconds)=>{lakeArt!.animate(seconds);for(const g of stations.values())g.userData.fire?.userData.animate(seconds);};
  }else if(place==='venue'){
    shape(floor,[44.3,.36,14.3],[12,-.20,0],0x3e4c57,cube);
    shape(floor,[44,.06,14],[12,-.03,0],0xb8a38b,cube);
    shape(floor,[24,.014,14],[22,.004,0],0x435864,cube);
    shape(floor,[24,.018,1.30],[22,.014,.02],0x7d939a,cube);
    for(let x=10.4;x<33.7;x+=1.2)shape(floor,[.025,.012,1.26],[x,.026,.02],0x526c76,cube);
    for(const z of [-.61,.65])shape(floor,[24,.014,.035],[22,.028,z],0xc8bd9f,cube);
    shape(floor,[44.15,2.85,.18],[12,1.42,-7.05],0x465b68,cube);shape(floor,[.18,2.85,14.1],[-10.04,1.42,0],0x526c76,cube);
    for(const x of [-8,-4,0,4,8]){shape(floor,[2.8,.08,.14],[x,2.60,-6.88],0xf3dcaa,cube);shape(floor,[2.7,1.32,.08],[x,1.48,-6.88],0x7d9198,cube);}
    for(const x of [-6.2,-1.6,2.3,6.9])shape(floor,[x===-6.2?3.5:3.0,.016,x===-6.2?8.2:5.1],[x,.006,-1.9],0x80999b,cube);
    sign(floor,'P L A Y  A R E N A',2.52,-6.86,5.2,0xf5ebda,textures,materials);
    for(const id of ARENA_ZONE_IDS){const a=ARENA_ZONES[id];shape(floor,[a.w,.09,.16],[a.x,2.64,-6.84],a.color,cube);const marker=new THREE.Group();marker.position.set(a.x,0,a.z<0?-6.65:6.40);sign(marker,a.sign,a.z<0?2.23:1.55,a.z<0?0:.14,Math.min(a.w-.20,4.0),0xf5ebda,textures,materials);if(a.z>0){shape(marker,[Math.min(a.w-.1,4.1),.68,.17],[0,1.55,-.05],0x344c5a,softCube);shape(marker,[.16,1.45,.16],[-1.2,.72,-.05],0x344c5a,cube);shape(marker,[.16,1.45,.16],[1.2,.72,-.05],0x344c5a,cube);sign(marker,a.sign,1.55,-.16,Math.min(a.w-.20,4.0),0xf5ebda,textures,materials);const back=marker.children.at(-1);if(back)back.rotation.y=Math.PI;marker.rotation.y=Math.PI;}floor.add(marker);}
    shape(floor,[.18,.18,14.1],[34.04,.09,0],0x526c76,cube);
    const clerk=marketCashier(resources,{title:'Администратор',color:0x526d7b,shirt:0xf5ebda,animated:true});clerk.position.set(-7.5,0,4.02);root.add(clerk);
    const visitors=buildArenaVisitors(root);disposeSalon=visitors.dispose;
    animateCafe=(seconds)=>{visitors.update(seconds,root.userData.arenaPeople??[],root.userData.arenaMinute??720);root.userData.arenaVisitorQA=visitors.snapshot();clerk.visible=!visitors.ready();for(const g of stations.values())animateVenueStation(g,seconds,root.userData.venuePlay as VenuePlay|undefined);};
  } else if(place==='spa'){
    shape(floor,[24.3,.36,13.5],[-2,-.20,-.4],0x6a8c8a,cube);
    shape(floor,[24,.06,13.2],[-2,-.03,-.4],0xe2d7c3,cube);
    for(let i=-13;i<=9;i++)shape(floor,[.018,.006,13.2],[i,.003,-.4],0xbeb9a8,cube);
    for(let i=-6;i<=5;i++)shape(floor,[24,.006,.018],[-2,.004,i],0xbeb9a8,cube);
    shape(floor,[24.15,2.85,.18],[-2,1.42,-7.05],0xb0c8bb,cube);shape(floor,[.18,2.85,13.3],[-14.04,1.42,-.4],0xc4d8c8,cube);
    for(const x of [-12,-7,-4,-1,2,5]){shape(floor,[1.45,1.35,.04],[x,1.45,-6.93],0x6a9ca0,cube);shape(floor,[1.32,1.20,.04],[x,1.45,-6.90],0xb6d9d4,cube);}
    shape(floor,[4.0,.018,9.7],[8,.017,0],0xc4d6cf,cube);sign(floor,'ДУШ · РАЗДЕВАЛКИ',2.45,-6.88,3.5,0xf5ebda,textures,materials);floor.children.at(-1)!.position.x=7.6;
    sign(floor,'L A G U N A · SPA',2.52,-6.88,4.0,0xf5ebda,textures,materials);
    const clerk=marketCashier(resources,{title:'Администратор',color:0x52847c,shirt:0xf5ebda,animated:true});clerk.position.set(-4,0,1.7);root.add(clerk);
    const staff=buildSpaStaff(root);disposeSalon=staff.dispose;
    // Slim timber wall bands and recessed accent niches stay outside walkable space.
    for(const x of [-12.2,-7.2,-4.2,-1.2,1.8,4.8,7.8]){shape(floor,[2.65,.18,.10],[x,.18,-6.79],0x947b62,cube);shape(floor,[2.65,.14,.12],[x,2.38,-6.79],0xb29b7a,cube);}
    for(const x of [-7.6,-4.6,-1.6,1.4,4.4,7.4]){shape(floor,[.12,2.72,.13],[x,1.36,-6.79],0xc6ac83,cube);const light=shape(floor,[2.1,.07,.06],[x+.95,2.66,-6.78],0xffe6b3,cube);const mat=(light.material as THREE.MeshStandardMaterial).clone();mat.emissive.setHex(0xffdb94);mat.emissiveIntensity=.75;light.material=mat;materials.push(mat);}
    animateCafe=(seconds)=>{staff.update(seconds,root.userData.spaMassages??{});root.userData.spaStaffQA=staff.snapshot();clerk.visible=!staff.ready('reception');for(const [id,g] of stations)for(const w of g.children){if(w.name==='spa-steam')w.userData.animate?.(seconds);if(w.name==='SPA aquatic fixture')w.userData.animate?.(seconds,Object.values(root.userData.spaWaterUsers??{}).includes(id),root.userData.spaGuests??[]);if(w.name==='spa-drop'){w.visible=Object.values(root.userData.spaShowers??{}).includes(id);w.position.y=1.05+((seconds*1.9+w.position.x*5+w.position.z*2)%1+1)%1*.76;}if(w.name==='spa-wave')w.position.x=Math.sin(seconds*.8+w.position.z)*.085;if(w.name==='spa-therapist'){w.visible=Object.entries(root.userData.spaMassages??{}).some(([role,target])=>target===id&&!staff.ready(role as 'vlad'|'alina'));const motion=w.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.x=.23;motion.arms.forEach((arm,i)=>{const press=Math.sin(seconds*2.7+i*Math.PI);arm.rotation.x=-.25+.085*press;arm.rotation.z=(i?-.08:.08)+.035*Math.sin(seconds*1.2+i);});}}};
  } else if(place==='dev-studio'){
    const studio=buildDevStudio(floor,resources),employees=buildDevStudioEmployees(studio.team);disposeSalon=employees.dispose;animateCafe=(seconds)=>{const expanded=root.userData.devStudioExpanded===true;studio.sync(root.userData.devStudioName??'Студия разработки',expanded);employees.update(seconds,expanded,root.userData.devStudioTeam,root.userData.devStudioWorking===true);root.userData.devStudioTeamQA=employees.snapshot();studio.syncTeam(root.userData.devStudioTeamQA,seconds);for(const [id,f] of [['studio-desk','desk'],['studio-rack','rack']] as const){const g=stations.get(id)?.getObjectByName('studio-upgrade-'+f);if(g)g.visible=!!root.userData.devStudioEquipment?.[f==='desk'?'workstation':'qa'];}};
  } else if(place==='salon'){
    const studio=buildSalonStudio(floor,resources);
    const rentedSign=new THREE.Group();studio.rented.add(rentedSign);sign(rentedSign,'МЯГКИЙ СВЕТ',2.52,-4.90,4.2,0xf7f1e7,textures,materials);
    for(const x of [-3.6,1.8]){shape(floor,[1.95,1.54,.085],[x,1.42,-4.89],0xb7a489,softCube);shape(floor,[1.80,1.39,.025],[x,1.42,-4.82],0xc0d3d4,softCube);shape(floor,[2.10,.10,.45],[x,.82,-4.61],0xc9ae99);for(let i=0;i<5;i++){shape(floor,[.105,.20,.10],[x-.65+i*.23,.99,-4.60],i%2?0xb6c5b2:0xf5ebda,drum);}}
    // Fixed perimeter furnishings leave both working approaches clear.
    for(const x of [-3.6,1.8]){
      for(const side of [-1,1]){shape(floor,[.10,1.38,.10],[x+side*1.10,1.44,-4.76],0xe9c999,softCube);shape(floor,[.038,1.24,.025],[x+side*1.10,1.44,-4.69],0xffedcd);}
      shape(floor,[1.78,.68,.34],[x,.38,-4.82],0xc6aa91,softCube);
      for(const side of [-1,1]){shape(floor,[.82,.54,.035],[x+side*.44,.40,-4.63],0xe4cdb5,softCube);shape(floor,[.12,.025,.04],[x+side*.17,.46,-4.60],0xb29b74);}
    }
    // Towel and product cabinet with closed storage at the wall.
    shape(floor,[1.64,1.98,.48],[-.92,.99,-4.69],0xbba18b,softCube);
    shape(floor,[1.48,1.79,.035],[-.92,1.00,-4.43],0xe4d1bf);
    for(let i=0;i<4;i++){const y=.37+i*.42;shape(floor,[1.45,.055,.38],[-.92,y,-4.37],0xc2a68e);
      for(let j=0;j<4;j++)shape(floor,[.29,.10,.26],[-1.43+j*.34,y+.10,-4.32],i<2?0xf0e3d6:i===2?0xc0c8b7:0xd9b7a2,softCube);}
    // Low retail display at the right boundary.
    shape(floor,[1.25,1.66,.47],[4.68,.83,-4.65],0xbba18b,softCube);
    const basicDisplay=new THREE.Group();basicDisplay.name='Salon basic supplies';floor.add(basicDisplay);
    for(let i=0;i<3;i++){const y=.40+i*.48;shape(floor,[1.20,.06,.47],[4.68,y,-4.59],0xefe3d5);for(let j=0;j<5;j++){const h=.16+(j%3)*.035;shape(basicDisplay,[.075,h,.075],[4.24+j*.22,y+h*.5+.035,-4.51],j%2?0x9cae9e:0xe5c5b2,drum);shape(basicDisplay,[.053,.04,.053],[4.24+j*.22,y+h+.055,-4.51],0xb49b77,drum);}}
    batchRigidParts(basicDisplay,true);
    // Compact rolling trolley next to each station, outside the rear approach.
    for(const [x,z] of [[-.12,-1.7],[-1.95,-2.8]]){
      for(const side of [-1,1])for(const end of [-1,1]){shape(floor,[.027,.69,.027],[x+side*.23,.43,z+end*.20],0xa49686);shape(floor,[.045,.045,.045],[x+side*.23,.065,z+end*.20],0x5d5653,orb);}
      for(const y of [.23,.52,.79])shape(floor,[.54,.055,.47],[x,y,z],0xc2ab98,softCube);
      shape(floor,[.13,.14,.13],[x-.12,.90,z],0xf3e7d9,drum);shape(floor,[.10,.14,.10],[x+.11,.90,z-.09],0x8caaa3,drum);shape(floor,[.23,.05,.15],[x+.04,.85,z+.12],0xf2eee3,softCube);
    }
    // Seating nook and greenery. No animated decorative lights or shadows.
    shape(floor,[2.10,.035,1.18],[3.65,.025,2.52],0xc8b7a6,softCube);
    for(const [x,z] of [[5.20,-.35],[-5.25,.25]]){shape(floor,[.20,.40,.20],[x,.20,z],0xbda991,drum);for(let i=0;i<6;i++){const a=i*2.39996;const leaf=shape(floor,[.12,.32,.085],[x+.12*Math.cos(a),.61+(i%3)*.10,z+.12*Math.sin(a)],i%2?0x829e77:0x648366,orb);leaf.rotation.z=.42*Math.cos(a);leaf.rotation.x=.45*Math.sin(a);}}
    shape(floor,[.12,2.15,1.15],[-5.88,1.34,-.92],0xb1bea9,softCube);
    for(const y of [.90,1.45,2.0])shape(floor,[.025,.37,.67],[-5.80,y,-.92],0xe9dfd0,softCube);
    // Optional equipment stays on existing fixtures/wall surfaces; no new
    // floor obstacles and no modification to the tested stylist contact rig.
    const upgrades={ergonomic:new THREE.Group(),diagnostic:new THREE.Group(),storage:new THREE.Group()};
    for(const [id,g] of Object.entries(upgrades)){g.name='Salon upgrade '+id;g.visible=false;floor.add(g);}
    // The ergonomic kit is an adjustable support and padded anti-fatigue mat.
    shape(upgrades.ergonomic,[1.12,.025,.74],[1.8,.028,-2.66],0x525b59,softCube);
    for(const side of [-1,1])shape(upgrades.ergonomic,[.12,.045,.30],[1.8+side*.37,.045,-2.66],0x65706b,softCube);
    // Diagnostic light mounted on the existing wall mirror.
    shape(upgrades.diagnostic,[1.76,.10,.10],[1.8,2.24,-4.73],0x6d7774,softCube);
    const diagnosticStrip=shape(upgrades.diagnostic,[1.61,.043,.045],[1.8,2.23,-4.65],0xfff5df,softCube);
    const diagnosticMat=(diagnosticStrip.material as THREE.MeshStandardMaterial).clone();diagnosticMat.emissive.setHex(0xffefd7);diagnosticMat.emissiveIntensity=.9;diagnosticStrip.material=diagnosticMat;materials.push(diagnosticMat);
    // Storage kit fills the existing retail display, no footprint change.
    // The professional display replaces, rather than intersects, basic stock.
    // Three shelf rows of distinct jars, pump bottles and boxed reserve kits.
    for(let i=0;i<3;i++){
      const y=.40+i*.48,body=[0xc9d5bf,0xe2c6b5,0xc0c8d6][i],ink=[0x65836c,0xa46e59,0x64778d][i];
      for(let j=0;j<2;j++){const x=4.23+j*.20;shape(upgrades.storage,[.126,.21,.126],[x,y+.135,-4.53],body,drum);shape(upgrades.storage,[.07,.052,.07],[x,y+.262,-4.53],0xb29b74,drum);shape(upgrades.storage,[.11,.07,.012],[x,y+.13,-4.463],0xf5ebda);shape(upgrades.storage,[.074,.016,.013],[x,y+.15,-4.454],ink);}
      for(let j=0;j<2;j++){const x=4.68+j*.21;shape(upgrades.storage,[.17,.155,.20],[x,y+.108,-4.50],body,softCube);shape(upgrades.storage,[.18,.032,.21],[x,y+.20,-4.50],ink,softCube);shape(upgrades.storage,[.115,.046,.014],[x,y+.115,-4.392],0xf2e5d4);}
      shape(upgrades.storage,[.18,.27,.15],[5.13,y+.165,-4.50],0xe8dfce,softCube);shape(upgrades.storage,[.13,.061,.014],[5.13,y+.17,-4.418],ink);
    }
    for(const g of Object.values(upgrades))batchRigidParts(g,true);
    // Dedicated staff areas remain outside the stylist's wash/chair approaches.
    const desk=new THREE.Group();desk.name='Salon staff preparation';studio.expanded.add(desk);
    shape(desk,[1.12,.07,.50],[4.65,.94,-3.70],0xe9dfcf,softCube);
    for(const x of [4.17,5.13])shape(desk,[.055,.90,.42],[x,.46,-3.70],0xb8a38b,softCube);
    shape(desk,[.82,.045,.36],[4.65,.45,-3.70],0xb8a38b);
    for(let i=0;i<3;i++)shape(desk,[.27,.065,.23],[4.98,1.005+i*.065,-3.78],i%2?0xa9b8a6:0xf1e8dc,softCube);
    shape(desk,[.28,.035,.23],[4.40,.993,-3.70],0xc7b49a,softCube);
    const keyboard=new THREE.Group();keyboard.name='Salon reception keyboard';studio.expanded.add(keyboard);
    shape(keyboard,[.42,.022,.17],[-4.3,1.027,1.76],0x384849,softCube);
    for(let i=0;i<4;i++)for(let j=0;j<12;j++)shape(keyboard,[.025,.008,.025],[-4.48+j*.032,1.042,1.702+i*.033],0x667572,softCube);
    batchRigidParts(desk,true);batchRigidParts(keyboard,true);
    const client=buildSalonClient(root,materials),staff=buildSalonStaff(root);disposeSalon=()=>{client.dispose();staff.dispose();};
    animateCafe=(seconds)=>{root.userData.salonStudioQA=studio.sync(root.userData.salonOwned===true,root.userData.salonStudioName??'',root.userData.salonExpanded===true);for(const [id,g] of Object.entries(upgrades))g.visible=root.userData.salonEquipment?.[id]===true;basicDisplay.visible=!upgrades.storage.visible;root.userData.salonEquipmentQA=Object.fromEntries(Object.entries(upgrades).map(([id,g])=>[id,g.visible]));client.update(seconds,(root.userData.salonPreview??root.userData.salonVisual) as SalonVisual|undefined,root.userData.salonAction as {step:SalonStep;elapsed:number}|undefined,root.userData.salonPreload as SalonVisual|undefined);staff.update(seconds,root.userData.salonExpanded===true?root.userData.salonDuty as SalonDuty:undefined,!!root.userData.salonAction);root.userData.salonStaffQA=staff.snapshot();};
  } else if(place==='barber'){
    shape(floor,[12.3,.36,10.3],[0,-.20,0],0x514637,cube);shape(floor,[12,.06,10],[0,-.03,0],0x7e6550,cube);
    for(let x=-5.5;x<=5.5;x++)for(let z=-4.5;z<=4.5;z++)shape(floor,[.985,.012,.985],[x,.007,z],(Math.round(x+z)%2)?0x8b6e55:0x9b8065,cube);
    shape(floor,[12.15,2.85,.18],[0,1.42,-5.05],0x343535,cube);shape(floor,[.18,2.85,10.1],[-6.04,1.42,0],0x5c4f43,cube);sign(floor,'B R O · BARBERSHOP',2.52,-4.90,5.0,C.paper,textures,materials);
    for(const x of [-3,0,3]){shape(floor,[1.65,1.55,.09],[x,1.42,-4.89],0xa37c4f,cube);shape(floor,[1.49,1.39,.025],[x,1.42,-4.82],0xb2c2c3,cube);shape(floor,[1.72,.10,.45],[x,.83,-4.61],0x392e27,cube);for(let i=0;i<4;i++)shape(floor,[.10,.23,.10],[x-.55+i*.18,.99,-4.60],i%2?0xdecbb3:0x465759);}
    const npc=marketCashier(resources,{title:'Барбер',color:0x282b2d,shirt:0xddd7c7,animated:true});npc.position.set(0,0,-1.14);npc.rotation.y=Math.PI;root.add(npc);
    const motion=npc.userData.motion as {head:THREE.Group;arms:THREE.Group[]};const tools=new THREE.Group();tools.position.set(.172,-.236,.274);motion.arms[1].add(tools);
    const clipper=new THREE.Group(),scissors=new THREE.Group(),razor=new THREE.Group(),pad=new THREE.Group();tools.add(clipper,scissors,razor,pad);
    shape(clipper,[.045,.10,.033],[0,0,.04],0x263139);shape(clipper,[.055,.025,.039],[0,.055,.04],0xb9c0c3);
    for(const side of [-1,1]){shape(scissors,[.014,.12,.014],[side*.019,.055,.035],0xd3d8d8);shape(scissors,[.036,.04,.018],[side*.023,-.02,.035],0x3f4648);}
    shape(razor,[.021,.11,.022],[0,0,.04],0x5f4537);shape(razor,[.055,.021,.021],[0,.06,.04],0xc5cacc);shape(pad,[.07,.045,.06],[0,0,.05],0xe8dbca,softCube);
    animateCafe=(seconds)=>{const a=String(root.userData.barberAction??''),phase=a==='barberFull'?Math.floor(seconds/9)%4: a==='barberFade'?Math.floor(seconds/5)%2:a==='barberShave'?2:a==='barberFace'?3:1;const active=[clipper,scissors,razor,pad][phase];for(const tool of tools.children)tool.visible=!!a&&tool===active;motion.head.rotation.x=a?.12:0;motion.arms.forEach((arm,i)=>{arm.rotation.x=a?-.85+.15*Math.sin(seconds*(phase===2?4:6)+i):Math.sin(seconds*.7+i)*.04;arm.rotation.z=a?(i?-.32:.32):0;});};
  } else if(place==='clinic'){
    shape(floor,[12.3,.36,10.3],[0,-.20,0],0x829b98,cube);
    shape(floor,[12,.06,10],[0,-.031,0],0xe4ece8,cube);
    for(let x=-5.5;x<=5.5;x++)for(let z=-4.5;z<=4.5;z++)shape(floor,[.985,.012,.985],[x,.007,z],(Math.round(x+z)%2)?0xdde8e5:0xf2f3ed,cube);
    shape(floor,[12.15,2.85,.18],[0,1.42,-5.05],0xc5ded9,cube);
    shape(floor,[.18,2.85,10.1],[-6.04,1.42,0],0xe5eee7,cube);
    shape(floor,[11.9,.29,.025],[0,.48,-4.94],0x579a98,cube);
    sign(floor,'ДОБРЫЙ ДОКТОР',2.52,-4.90,4.4,C.paper,textures,materials);
    for(const x of [-3.7,0,3.7]){shape(floor,[2.3,1.25,.05],[x,1.14,-4.91],0x9fc6cb,cube);shape(floor,[.08,1.28,.065],[x,1.14,-4.87],0xf2f3ed,cube);}
    animateCafe=clinicStaff(root,resources);
    // Wall-mounted fittings, deliberately outside walking lanes.
    for(const x of [-3.7,0,3.7]){
      shape(floor,[2.68,.095,.15],[x,2.38,-4.78],0x739c99);
      shape(floor,[2.40,.065,.028],[x,2.38,-4.69],0xf5f2e5);
      shape(floor,[.57,.70,.075],[x+1.23,1.50,-4.76],0xeef3ed);
      for(let j=0;j<4;j++)shape(floor,[.38,.025,.016],[x+1.23,1.72-j*.12,-4.71],0x82a8a4);
    }
    for(const x of [-1.85,1.85]){
      shape(floor,[.07,1.38,.11],[x,1.17,-4.39],0x87a9a7);
      shape(floor,[.07,1.38,.78],[x,1.17,-4.56],0xc2ded9);
    }
  } else if(place==='fitness'){
    shape(floor,[24.3,.36,14.3],[3,-.20,0],0x414e53,cube);
    shape(floor,[24,.06,14],[3,-.031,0],0xd5c4ab,cube);
    for(const z of [-4.7,-.7,3.05])shape(floor,[17.4,.025,z===3.05?2.65:2.7],[0,.012,z],z===3.05?0x718b85:0x56636a,cube);
    shape(floor,[24.15,2.85,.18],[3,1.42,-7.05],0x37474e,cube);
    shape(floor,[.18,2.85,14.1],[-9.04,1.42,0],0x52636a,cube);
    for(let i=0;i<6;i++){const x=-7.5+i*3;shape(floor,[2.54,1.72,.07],[x,1.29,-6.91],0xabc7c8,cube);shape(floor,[.08,1.72,.09],[x,1.29,-6.85],0x43555b,cube);}
    sign(floor,'PULSE FITNESS',2.52,-6.82,4.2,C.paper,textures,materials);
    shape(floor,[5.6,.026,13.5],[11.75,.012,0],0xb8c7c6,cube);
    shape(floor,[.16,2.65,13.8],[14.92,1.32,0],0x52636a,cube);
    sign(floor,'РАЗДЕВАЛКИ · ДУШ',2.45,-6.81,5.0,C.paper,textures,materials);floor.children.at(-1)!.position.x=11.75;
    const gymLampLens=new THREE.MeshStandardMaterial({color:0xf8f2e4,emissive:0xffedc9,emissiveIntensity:.7,roughness:.65});materials.push(gymLampLens);
    for(const x of [-6,-2,2,6,10,14]){
      shape(floor,[1.2,.10,.18],[x,2.68,-6.78],0x63767b,cube);
      shape(floor,[1.10,.065,.045],[x,2.68,-6.67],0xf8e9ce,cube).material=gymLampLens;
    }
    for(const x of [-8.1,8.0])shape(floor,[.14,1.65,.10],[x,.83,-6.76],0x17272d,cube);
    const clerk=marketCashier(resources,{title:'Администратор',color:0x167d78,shirt:0xeeeeee,animated:true});clerk.position.set(-6.7,0,6.37);clerk.rotation.y=Math.PI;root.add(clerk);
    const coaches=buildFitnessCoaches(root),visitors=buildFitnessVisitors(root);disposeSalon=()=>{coaches.dispose();visitors.dispose();};
    animateCafe=(seconds)=>{const motion=clerk.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.y=Math.sin(seconds*.48)*.10;motion.arms.forEach((a,i)=>a.rotation.x=Math.sin(seconds*.7+i)*.04);coaches.update(seconds,root.userData.fitnessCoachTargets);root.userData.fitnessCoachQA=coaches.snapshot();const activeCoaches=Object.values(coaches.snapshot()).filter(c=>c.visible);visitors.update(seconds,root.userData.fitnessBlocked,root.userData.fitnessMinute,activeCoaches.length,[...(root.userData.fitnessPeople??[]),...activeCoaches.flatMap(c=>c.position?[c.position]:[])]);root.userData.fitnessVisitorQA=visitors.snapshot();};
  } else if(place==='industrial'){
    shape(floor,[18.8,.35,13.5],[0,-.20,.25],0x646c63,cube);
    shape(floor,[18.5,.055,13.2],[0,-.026,.25],0xb9bcb2,cube);
    shape(floor,[18.3,.024,3.2],[0,.008,3.65],0x646e74,cube);
    for(let i=0;i<11;i++)shape(floor,[.85,.013,.055],[-8.2+i*1.64,.026,3.65],0xe2ddca,cube);
    shape(floor,[3.1,.023,3.4],[-2.75,.009,5.0],0x646e74,cube);
    for(const x of [-4.65,4.65]){
      shape(floor,[5.8,.02,1.2],[x,.013,.74],0xd7d5c8,cube);
      for(const side of [-1,1])shape(floor,[.065,.012,1.16],[x+side*2.77,.031,.74],0xe3c55e,cube);
    }
    for(const x of [-8.65,8.65])for(const z of [-5.5,-1.1,5.9]){
      shape(floor,[.10,2.6,.10],[x,1.30,z],0x555e63,drum);
      shape(floor,[.30,.09,.20],[x,2.61,z],0xe1d9b8,cube);
    }
    for(let i=0;i<11;i++){
      const x=-8.8+i*1.76;
      shape(floor,[.07,1.2,.07],[x,.60,-5.85],0x626e70,cube);
      if(i<10)shape(floor,[1.72,.75,.035],[x+.88,.65,-5.85],0xa5ada7,cube);
    }
  } else if(place==='garden-shop'){
    buildGardenShop(floor,textures,materials);
    const clerk=marketCashier(resources,{title:'Продавец',color:0x567b68,shirt:0xf0dfbb,animated:true});
    clerk.position.set(3.75,0,.79);
    root.add(clerk);
  } else if(place==='electronics'){
    shape(floor,[17.3,.40,10.3],[2.5,-.23,0],0x526774,softCube,true);
    shape(floor,[17,.06,10],[2.5,-.031,0],0xc6d3d9,cube);
    for(let x=-5.5;x<11;x++)for(let z=-4.5;z<5;z++)shape(floor,[.98,.012,.98],[x,.003,z],Math.round(x+z)%2?0xc0cdd4:0xd7e1e5,cube);
    shape(floor,[17.2,2.91,.19],[2.5,1.46,-5.01],0xbbcec3,cube);
    shape(floor,[.19,2.91,10.1],[-6.05,1.46,0],0xa4b8b1,cube);
    shape(floor,[16.9,.49,.025],[2.5,.51,-4.895],0x536e80,cube);
    for(const y of [.12,.81,2.82])shape(floor,[16.96,.07,.07],[2.5,y,-4.87],0x7394a1,cube);
    for(const x of [-4.6,-1.7,1.2,4.1,7,9.9]){shape(floor,[.045,1.12,.035],[x,1.42,-4.87],0x8caab1,cube);}
    shape(floor,[4.10,.012,1.34],[3.75,.019,-1.22],0xb4c9d1,cube);
    shape(floor,[4.15,.02,7.6],[8.2,.017,-.5],0xaebfce,cube);
    sign(floor,'ИГРОВОЙ ОТДЕЛ',2.5,-4.88,3.4,C.paper,textures,materials);floor.children.at(-1)!.position.x=8.15;
  } else if(place==='buildshop'){
    shape(floor,[12.3,.40,10.3],[0,-.23,0],0x575d5a,softCube,true);
    shape(floor,[12,.06,10],[0,-.031,0],0xd0c8b7,cube);
    for(let x=-5.5;x<6;x++)for(let z=-4.5;z<5;z++)shape(floor,[.98,.012,.98],[x,.003,z],Math.round(x+z)%2?0xc6beb0:0xd9d3c7,cube);
    shape(floor,[12.15,2.85,.18],[0,1.42,-5.05],0xb8a78d,cube);
    shape(floor,[.18,2.85,10.1],[-6.04,1.42,0],0xc8bcab,cube);
    shape(floor,[11.9,.29,.025],[0,.48,-4.94],0xa3733a,cube);
    shape(floor,[4.7,.50,.08],[0,2.37,-4.91],0x9d713e);sign(floor,'ДОМСТРОЙ · РЕМОНТ',2.37,-4.84,4.4,C.paper,textures,materials);
    for(const x of [-5.0,5.0])shape(floor,[.06,.008,7.8],[x,.018,-.50],0xb58a52,cube);
    for(const x of [-3.75,0,3.75])shape(floor,[1.15,.009,.08],[x,.019,-1.50],0xb58a52,cube);
    const cashier=marketCashier(resources,{title:'Консультант',color:0x9d713e,shirt:0xf2eee6,animated:true});cashier.position.set(3.65,0,.48);root.add(cashier);
    animateCafe=(seconds)=>{const motion=cashier.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.y=Math.sin(seconds*.48)*.13;motion.arms.forEach((a,i)=>a.rotation.x=Math.sin(seconds*.7+i)*.055);};
  } else if(place==='pub'){
    const waiter=buildPubWaiter(root);disposeSalon=waiter.dispose;animateCafe=seconds=>{waiter.update(seconds,root.userData.pubHousehold);root.userData.pubWaiterQA=waiter.snapshot();};
    shape(floor,[12.3,.40,10.3],[0,-.23,0],0x554331,softCube,true);
    shape(floor,[12,.06,10],[0,-.031,0],0x75563b,cube);
    for(let i=0;i<30;i++)for(let j=0;j<5;j++)shape(floor,[.397,.012,1.99],[-5.8+i*.4,.003,-4+j*2], [0x77583e,0x856147,0x6c513b,0x906a48][(i+j*3)%4],cube);
    shape(floor,[12.2,2.93,.19],[0,1.46,-5.01],0x845d4c,cube);shape(floor,[.19,2.93,10.1],[-6.05,1.46,0],0x705043,cube);
    for(const y of [.12,.78,2.80])shape(floor,[12,.10,.08],[0,y,-4.88],0x3e3027,cube);
    for(let i=0;i<22;i++)for(let j=0;j<7;j++)shape(floor,[.51,.19,.035],[-5.76+i*.54+(j%2)*.14,.91+j*.22,-4.88], [0x906450,0x815747,0x9b6c56][(i+j)%3],cube);
    sign(floor,'ХМЕЛЬ И СОЛОД',2.52,-4.83,4.6,0xf5dfb1,textures,materials);
    for(const x of [-4.7,4.7]){shape(floor,[1.30,1.05,.10],[x,1.98,-4.78],0x314d41,cube);sign(floor,'CRAFT BEER',1.98,-4.71,1.2,0xf3d7a2,textures,materials);floor.children.at(-1)!.position.x=x;}
    for(const [x,z] of [[-3.12,-.95],[3.12,-.95],[-3.12,2.75],[3.12,2.75]]){shape(floor,[.035,.72,.035],[x,2.63,z],0x372b23,drum);shape(floor,[.58,.22,.58],[x,2.24,z],0xa37c45,drum);shape(floor,[.48,.055,.48],[x,2.11,z],0xffe6b3,drum);}
  } else if (place === 'market') {
    buildMarket(floor, resources);
    const fallback=marketCashier(resources);root.add(fallback);
    const shoppers=buildMarketVisitors(root);disposeSalon=shoppers.dispose;
    animateCafe=(seconds)=>{shoppers.update(seconds,root.userData.marketPeople??[],root.userData.marketMinute??720);fallback.visible=!shoppers.ready();root.userData.marketVisitorQA=shoppers.snapshot();root.userData.marketQueueBusy=shoppers.busy();};
  } else if (place === 'education') buildEducationCenter(floor, resources);
  else if (!animateWork) {
    shape(floor, [outdoor?21.3:place==='cafe'?16.3:12.3, .40, outdoor?14.3:10.3], [outdoor?2.5:place==='cafe'?2:0, -.23, 0], outdoor ? 0x536649 : C.walnut, softCube, true);
    shape(floor, [outdoor?21:place==='cafe'?16:12, .06, outdoor?14:10], [outdoor?2.5:place==='cafe'?2:0, -.031, 0], outdoor ? 0xa7b586 : 0xc69b6c, cube);
    if (!outdoor) {
      const map=painted(resources,512,512,ctx=>{const colors=place==='cafe'?['#ad8259','#c39b70','#d0af87','#b88d60']:place==='petshop'?['#b5c7b1','#d3decd','#c2d0bf','#a9bda7']:['#c9b7b9','#e2d4cf','#d1c0c1','#bca6aa'];ctx.fillStyle='#8d8a80';ctx.fillRect(0,0,512,512);const tw=place==='cafe'?32:64,th=place==='cafe'?112:64;for(let j=0;j*th<512;j++)for(let i=-1;i*tw<512;i++){const x=i*tw+(j%2)*tw*.5,y=j*th;ctx.fillStyle=colors[((i+4)*3+j*5)%4];ctx.fillRect(x+1,y+1,tw-2,th-2);ctx.fillStyle='#ffffff36';ctx.fillRect(x+2,y+2,tw-4,1);if(place==='cafe')for(let k=0;k<4;k++){ctx.fillStyle='#714e3030';ctx.fillRect(x+4+k*6,y+3,1,th-6);}}});
      const surface=new THREE.MeshStandardMaterial({map,color:map?0xffffff:0xc5ae91,roughness:.88});materials.push(surface);const tile=new THREE.Mesh(plane,surface);tile.rotation.x=-Math.PI/2;tile.scale.set(place==='cafe'?16:12,10,1);tile.position.set(place==='cafe'?2:0,.003,0);floor.add(tile);
      shape(floor, [place==='cafe'?16.2:12.2, 2.91, .19], [place==='cafe'?2:0, 1.46, -5.01], place === 'cafe' ? 0xd3b89b : 0xbbcec3, cube);
      shape(floor, [.19, 2.91, 10.1], [-6.05, 1.46, 0], place === 'cafe' ? 0x9fac88 : 0xa4b8b1, cube);
      // Store-specific wall cladding in the existing rear wall footprint.
      const accent=place==='cafe'?0x627d68:place==='petshop'?0x82a28a:0xa88992;
      shape(floor,[place==='cafe'?15.9:11.9,.49,.025],[place==='cafe'?2:0,.51,-4.895],accent,cube);
      for (const y of [.25, .78, 2.86]) {
        shape(floor, [place==='cafe'?16.2:12.2, .13, .23], [place==='cafe'?2:0, y, -4.95], C.paper);
        shape(floor, [.23, .13, 10.1], [-5.99, y, 0], C.paper);
      }
    }
  }
  if(place==='petshop'){
    sign(floor,'ЛАПКИ · ЗООМАГАЗИН',2.55,-4.88,4.5,C.paper,textures,materials);
    shape(floor,[2.6,.025,3.3],[0,.016,.25],0xa9c5a6,cube);
    const cashier=marketCashier(resources,{title:'Продавец',color:0x588e72,shirt:0xf4e3c8,animated:true});cashier.position.set(3.65,0,.48);root.add(cashier);
    animateCafe=(seconds)=>{const motion=cashier.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.y=Math.sin(seconds*.48)*.13;motion.arms.forEach((a,i)=>a.rotation.x=Math.sin(seconds*.7+i)*.055);};
  }
  if(place==='electronics'){
    sign(floor,'ИМПУЛЬС · ТЕХНИКА',2.55,-4.88,4.5,C.paper,textures,materials);
    shape(floor,[2.6,.025,3.3],[0,.016,.25],0xaebec8,cube);
    const cashier=marketCashier(resources,{title:'Продавец',color:0x396d8c,shirt:0xe2edf1,animated:true});cashier.position.set(3.65,0,.48);root.add(cashier);
    animateCafe=(seconds)=>{const motion=cashier.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.y=Math.sin(seconds*.48)*.13;motion.arms.forEach((a,i)=>a.rotation.x=Math.sin(seconds*.7+i)*.055);};
  }
  if(place==='clothing'){
    sign(floor,'СТИЛЬ',2.55,-4.88,3.2,C.paper,textures,materials);
    shape(floor,[2.5,.025,3.1],[0,.016,-.28],0xc6b7c4,cube);
    const cashier=marketCashier(resources,{title:'Продавец',color:0x9b8395,shirt:0xf0e3db,animated:true});
    cashier.position.set(3.70,0,.53);root.add(cashier);
    animateCafe=(seconds)=>{const motion=cashier.userData.motion as {head:THREE.Group;arms:THREE.Group[]};motion.head.rotation.y=Math.sin(seconds*.48)*.12;motion.arms.forEach((a,i)=>a.rotation.x=Math.sin(seconds*.7+i)*.045);};
    for(const x of [-4.55,4.55]){
      shape(floor,[1.38,.08,.50],[x,.78,-4.32],0xded1be);
      for(let i=0;i<3;i++)shape(floor,[.35,.12,.35],[x+(i-1)*.39,.88,-4.32],accents[i]);
    }
  }
  if (place === 'park') {
    shape(floor, [3.12, .23, 2.53], [-.08, .13, -1.94], C.limestone, softCube, true);
    shape(floor, [2.88, .08, 2.28], [-.08, .22, -1.94], 0x527f78);
    parkWater=makeWater('park');materials.push(parkWater);
    const water=new THREE.Mesh(new THREE.PlaneGeometry(2.84,2.24),parkWater);water.name='Park water surface';water.rotation.x=-Math.PI/2;water.position.set(-.08,.301,-1.94);floor.add(water);
    for (const [x, z] of [[-1, -2.3], [.6, -2.5], [.93, -1.2]]) {
      shape(floor, [.15, .034, .125], [x, .313, z], C.leaf, drum);
      shape(floor, [.049, .06, .039], [x - .01, .344, z], 0xd1a6a2, orb);
    }
  }
  if (outdoor) {
    const greenery=new THREE.Group();
    greenery.name='Park landscaping';
    root.add(greenery);
    const animateLandscape=parkLandscaping(greenery,resources);animatePark=seconds=>{animateLandscape(seconds);if(parkWater)updateWater(parkWater,seconds,parkWater.uniforms.night.value);};
    for (const [x, z] of [[-1.93, -3.84], [1.87, -3.84], [2.9, 4.77]]) {
      shape(floor, [.064, 1.89, .064], [x, .95, z], C.ink, drum);
      const bulb = shape(floor, [.13, .14, .13], [x, 1.98, z], C.paper, orb) as typeof bulbs[number];
      bulb.material = bulb.material.clone();
      bulb.material.emissive.setHex(0xffbc68);
      materials.push(bulb.material);
      bulbs.push(bulb);
    }
  } else if (place === 'cafe') {
    shape(floor, [4.6, .65, .54], [0, .37, -4.56], C.clay);
    shape(floor, [4.58, .55, .18], [0, .83, -4.73], C.coral);
    const coffee = new THREE.Group();
    coffee.position.set(1.1, 0, -4.2);
    shape(coffee, [1.36, 1.0, .67], [0, .51, 0], C.oak);
    shape(coffee, [.64, .54, .38], [-.21, 1.30, -.07], C.ink);
    shape(coffee, [.51, .085, .27], [-.21, 1.19, .15], C.brass);
    for (const x of [-.40, -.11, .40]) shape(coffee, [.087, .11, .087], [x, 1.105, .17], C.paper, drum);
    floor.add(coffee);
    batchRigidParts(coffee);
    const waiter=buildCafeWaiter(root),visitors=buildCafeVisitors(root);disposeSalon=()=>{waiter.dispose();visitors.dispose();};
    root.userData.cafeTableReady=waiter.tableReady;
    animateCafe=(seconds)=>{waiter.update(seconds,root.userData.cafeOrders,root.userData.cafeMinute,root.userData.cafeClaimed,root.userData.cafeGuests);root.userData.cafeWaiterQA=waiter.snapshot();visitors.update(seconds,root.userData.cafeBlockedTables,root.userData.cafeMinute);root.userData.cafeVisitorQA=visitors.snapshot();};
    shape(floor,[1.85,1.00,.56],[-1.35,.50,-3.36],C.walnut,softCube,true);
    shape(floor,[1.96,.10,.65],[-1.35,1.04,-3.36],C.oat);
    shape(floor,[.37,.27,.14],[-1.65,1.22,-3.39],C.ink);
    sign(floor, 'ТЁПЛЫЙ УГОЛ', 2.38, -4.89, 3.02, C.paper, textures, materials);
    // Lounge extension: shallow window art, solid frames and baked-looking pendants.
    const windowMap=painted(resources,512,256,ctx=>{
      const sky=ctx.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#a5c5ce');sky.addColorStop(.6,'#ebd6b2');sky.addColorStop(1,'#78917b');ctx.fillStyle=sky;ctx.fillRect(0,0,512,256);
      for(let i=0;i<13;i++){const x=i*45-14,y=106+Math.sin(i*2.7)*24;ctx.fillStyle=i%2?'#8aaba0':'#91b0a5';ctx.beginPath();ctx.ellipse(x,y+64,39,65,0,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='#80927c';ctx.fillRect(0,211,512,45);ctx.fillStyle='#d5c4a4';ctx.fillRect(0,231,512,25);
    });
    const windowMat=new THREE.MeshBasicMaterial({map:windowMap,color:windowMap?0xffffff:0xabc4bd});materials.push(windowMat);
    const windowPane=new THREE.Mesh(plane,windowMat);windowPane.scale.set(3.96,1.76,1);windowPane.position.set(7.7,1.66,-4.84);floor.add(windowPane);
    for(const x of [5.66,6.68,7.70,8.72,9.74])shape(floor,[.08,1.86,.12],[x,1.66,-4.77],C.walnut,cube);
    for(const y of [.72,2.60])shape(floor,[4.17,.09,.18],[7.7,y,-4.77],C.walnut,cube);
    shape(floor,[4.25,.09,.37],[7.7,.67,-4.71],C.oat,cube);
    for(const z of [-1.65,1.65]){
      // wall-less cutaway remains usable; pendant is purely decorative.
      shape(floor,[.025,.58,.025],[7.05,2.67,z],C.ink,drum);
      shape(floor,[.46,.17,.46],[7.05,2.30,z],C.brass,drum);
      shape(floor,[.36,.055,.36],[7.05,2.19,z],0xf5dfad,drum);
    }
    shape(floor,[.38,.46,.65],[9.36,.23,3.75],C.clay,softCube);
    for(let i=0;i<5;i++){const a=i*2.4;const leaf=shape(floor,[.18,.40,.10],[9.36+Math.sin(a)*.12,.65+(i%2)*.08,3.75+Math.cos(a)*.12],0x698964,orb);leaf.rotation.z=Math.sin(a)*.36;}

  }
  const optimizeFloor=optimizeStaticFloor&&(STATIC_FLOOR_PLACES as readonly string[]).includes(place);
  // Garden instances already bake individual transforms and tint into one draw per shape.
  // The legacy floor merger cannot preserve those instance transforms.
  if(place!=='garden-shop')batchRigidParts(floor, optimizeFloor||place === 'market' || place === 'education' || Boolean(animateWork),optimizeFloor);
  if(optimizeFloor)freezeLocalTransforms(floor);
  for (const station of STATIONS[place]) {
    const custom = place==='sea-breeze'&&station.action.kind==='sea-breeze'?seaPickGroup(station,resources):place==='snow-valley'&&station.action.kind==='snow-valley'?snowPickGroup(station,resources):place==='dev-studio'?devStudioStation(station):place==='grooming'?groomingStation(station,resources):place==='resort'?resortStation(station,resources):place==='lake'?lakeStation(station,resources):place==='venue'&&station.action.kind==='arena-preview'?buildArenaWingZone(station.action.zone):place === 'venue'&&station.action.kind==='venue' ? buildVenueStation(station,textures,materials) : place === 'fitness' ? fitnessStation(station,textures,materials) : place === 'market' ? marketStation(station, resources)
        : place === 'education' ? educationStation(station, resources)
          : isCareerPlace(place)&&station.action.kind==='career' ? careerStation(station,careerAt(place),resources) : null;
    let pub:THREE.Group|undefined;
    if(place==='pub'&&station.action.kind==='pub'){pub=new THREE.Group();pub.position.set(station.center.x,0,station.center.z);pub.userData.station=station.id;
      if(isPubTable(station.id)){const t=PUB_TABLES[station.id];shape(pub,[t.width,.085,t.depth],[0,PUB_TABLE_TOP-.0425,0],0x9a6b45,softCube,true);for(const x of [-t.width*.34,t.width*.34]){shape(pub,[.15,.72,.12],[x,.36,0],0x302822,cube);shape(pub,[.12,.06,t.depth*.75],[x,.04,0],0x302822,cube);}for(const seat of pubSeats(station.id)){const chair=new THREE.Group();chair.position.set(seat.x-t.x,0,seat.z-t.z);chair.rotation.y=seat.yaw;shape(chair,[.54,.09,.55],[0,PUB_SEAT_TOP-.045,0],0x355448,softCube,true);shape(chair,[.54,.47,.09],[0,.77,-.24],0x355448,softCube);for(const x of [-.21,.21])for(const z of [-.21,.21])shape(chair,[.06,.40,.06],[x,.20,z],0x3c2b21,cube);pub.add(chair);shape(pub,[.24,.006,.22],[seat.x-t.x,PUB_TABLE_TOP+.003,(seat.z-t.z)*.38],0xa38565,cube);}}
      else{shape(pub,[station.width,.98,station.depth],[0,.49,0],0x3a493c,softCube,true);shape(pub,[station.width+.16,.11,station.depth+.16],[0,1.035,0],0x9c6e43,softCube);for(let i=0;i<10;i++){const x=-3.7+i*.82;shape(pub,[.065,.42,.065],[x,1.30,-.10],0xb8a17b,drum);shape(pub,[.22,.065,.09],[x,1.48,.01],0xb8a17b,cube);shape(pub,[.07,.15,.07],[x,1.59,-.10],0x392c22,drum);shape(pub,[.23,.08,.23],[x,1.17,.23],0xe2cdaa,drum);}for(let i=0;i<14;i++){shape(pub,[.14,.24,.14],[-3.7+i*.56,1.95,-.62],0x63725a,drum);}}
      pub.traverse(o=>{if(o instanceof THREE.Mesh)o.userData.station=station.id;});batchRigidParts(pub);}
    const group = pub ?? custom ?? buildStation(station, textures, materials);
    if(place==='resort'&&station.id==='resort-exit')sign(group,'ЛАЗУРНЫЙ БЕРЕГ',2.72,.17,2.8,0xf5ebda,textures,materials);
    if(place==='lake'&&station.id==='lake-rental')sign(group,'КЕМПИНГ И РЫБАЛКА',2.45,1.66,4.7,0xf5ebda,textures,materials);
    if(place==='lake'&&station.id==='lake-exit')sign(group,'ЛЕСНОЕ ОЗЕРО',2.53,.17,2.7,0xf5ebda,textures,materials);
    if(station.action.kind==='venue')group.name=station.action.facility;
    stations.set(station.id, group);
    root.add(group);
  }
  if(place==='park'){const course=new THREE.Group();course.name='Verdell agility course';for(const action of AGILITY_ACTIONS){const d=DOG_AGILITY[action],g=new THREE.Group();g.position.set(d.x,0,d.z);g.name=action;course.add(g);shape(g,[1.15,.016,2.4],[0,.012,0],0x819d76,cube);if(action==='dogHurdle'){for(const x of [-.47,.47]){shape(g,[.10,.42,.12],[x,.21,0],0xe8c071);shape(g,[.22,.055,.40],[x,.027,0],0x4e8d86);}shape(g,[.90,.075,.075],[0,.20,0],0xd4a15b,cube);for(const x of [-.28,.0,.28])shape(g,[.10,.078,.079],[x,.20,0],0xf4ead8,cube);}else if(action==='dogTunnel'){const tube=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,1.26,24,1,true),finish(0x578f89,'fabric'));tube.rotation.x=Math.PI/2;tube.position.y=.525;g.add(tube);tube.material.side=THREE.DoubleSide;for(const z of [-.60,-.30,0,.30,.60])shape(g,[.52,.52,.10],[0,.525,z],z===0?0xe4bb73:0x79a9a0,torus);}else if(action==='dogSlalom'){for(const z of [-.70,-.23,.23,.70]){shape(g,[.07,.58,.07],[0,.29,z],0xe5bd73,drum);shape(g,[.075,.13,.075],[0,.37,z],0xf5ebd6,drum);shape(g,[.19,.045,.19],[0,.023,z],0x588f83,drum);}}else{shape(g,[.64,.09,.96],[0,.145,0],0xc7a779,cube);for(const z of [-.72,.72]){const ramp=shape(g,[.64,.065,.56],[0,.065,z],0xc7a779,cube);ramp.rotation.x=z>0?.30:-.30;}for(const z of [-.30,.30])shape(g,[.54,.12,.12],[0,.06,z],0x587d70,cube);for(let i=0;i<5;i++)shape(g,[.61,.012,.025],[0,.196,-.38+i*.19],0x765d45,cube);}batchRigidParts(g);}root.add(course);}
  if(place==='electronics'){const demos=buildImpulseDemos(stations,resources);root.userData.impulseDemoSelect=demos.select;const baseAnimate=animateCafe;animateCafe=seconds=>{baseAnimate?.(seconds);demos.update(seconds);};}
  // These five builders return decorative, non-interactive architecture only.
  // They are independent of all station and NPC animation callbacks.
  const decor=[
    polishShopInterior(root,place,resources),
    addLocationFinish(root,place,resources),
    addShopDetail(root,place,resources),
    addLeisureDetail(root,place,resources),
    addWorkOutdoorDetail(root,place,resources),
  ];
  if(optimizeStaticFloor)for(const group of decor)if(group)freezeLocalTransforms(group);
  root.updateMatrixWorld(true);
  const corners = ({ min, max }: THREE.Box3): XYZ[] => {
    const result: XYZ[] = [];
    for (const x of [min.x,max.x]) for (const y of [min.y,max.y]) for (const z of [min.z,max.z]) result.push([x,y,z]);
    return result;
  };
  // Large locations formerly walked the whole scene graph twice for the same bounds.
  const vertical = corners(new THREE.Box3().setFromObject(root));
  const horizontal = (['resort','lake','fitness','clinic','salon','dev-studio','barber','electronics','spa','venue','grooming','buildshop','cafe','pub','clothing','petshop','education','garden-shop'].includes(place)||isCareerPlace(place))?vertical:place === 'market' ? marketOutline
    : [...stations.values()].flatMap(station => corners(new THREE.Box3().setFromObject(station)));
  return {
    root, stations, horizontal, vertical, snowArt, seaArt,
    animate: place==='work-clinic'?(seconds:number)=>{const dummy=stations.get('service')?.getObjectByName('vet-training-patient');if(dummy)dummy.visible=!root.userData.healthVetVisit;animateWork?.(seconds);}:animateWork ?? animatePark ?? animateCafe,
    setNight(night: boolean) { resortArt?.setNight(night);lakeArt?.setNight(night);if(parkWater)parkWater.uniforms.night.value=night?1:0;for (const bulb of bulbs) bulb.material.emissiveIntensity = night ? 1.2 : .02; },
    dispose() {
      disposeSalon?.();
      snowArt?.dispose();
      seaArt?.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      root.traverse(object => {
        // InstancedMesh owns instanceMatrix/instanceColor GPU buffers in
        // addition to its geometry. Geometry.dispose alone cannot free them.
        if(object instanceof THREE.InstancedMesh)object.dispose();
        if ((object instanceof THREE.Mesh || object instanceof THREE.LineSegments) && !shared.has(object.geometry))
          geometries.add(object.geometry);
      });
      for (const geometry of geometries) geometry.dispose();
      for (const map of new Set(textures)) map.dispose();
      for (const material of new Set(materials)) material.dispose();
      root.clear();stations.clear();textures.length=0;materials.length=0;bulbs.length=0;
    },
  };
}

export function homeExtensions() {
  const group = new THREE.Group();
  const stations = new Map<string, THREE.Group>();
  const doors = new Map<string, THREE.Group>();
  const stock = new Map<string, THREE.Group[]>();
  const parcel = new THREE.Group();
  let gateLeaf:THREE.Group|undefined;
  for (const station of HOME_STATIONS) {
    // World owns car geometry; never create a generic wall cupboard for it.
    if (station.action.kind === 'waypoint'||station.action.kind==='courier'||station.action.kind==='car'||station.action.kind==='garden') continue;
    if(station.action.kind==='wardrobe'){
      const cabinet=buildFurnishingModel('wardrobe-tall',station.id==='wardrobe-alina'?'ivory':'oak');
      cabinet.position.set(station.center.x,0,station.center.z);
      cabinet.rotation.y=Math.PI;
      group.add(cabinet);stations.set(station.id,cabinet);continue;
    }
    if (station.action.kind === 'career') {
      const laptop = careerStation(station,'marketing');
      group.add(laptop); stations.set(station.id,laptop); continue;
    }
    const root = new THREE.Group();
    root.position.set(station.center.x, 0, station.center.z);
    group.add(root);
    stations.set(station.id, root);
    if (station.action.kind === 'door') {
      root.rotation.y = Math.PI;
      shape(root, [1.15, .08, .36], [0, .06, 0], C.pine);
      shape(root, [.74, .07, .11], [0, .105, .09], C.brass);
      if(station.id==='home-gate'){
        gateLeaf=new THREE.Group();gateLeaf.position.set(-.67,.08,0);
        for(const y of [.17,.47])shape(gateLeaf,[1.34,.09,.09],[.67,y,0],C.oak);
        for(let i=0;i<6;i++)shape(gateLeaf,[.135,.55,.065],[.12+i*.22,.30,0],C.walnut);
        shape(gateLeaf,[.07,.10,.10],[1.17,.34,.065],C.brass);
        root.add(gateLeaf);
      }
    } else if (station.action.kind === 'parcel') {
      const marker = shape(root, [.55, .035, .31], [0, .028, 0], C.oat);
      marker.name = 'parcel-mat';
      packageBox(parcel, 0, 0, C.oat);
      packageBox(parcel, .34, -.07, C.coral).scale.setScalar(.71);
      root.add(parcel);
      parcel.visible = false;
    } else if (station.action.kind === 'unpack') {
      // The visible shopping bags are rendered by World only while purchases await unpacking.
    } else {
      const fridge = station.action.kind === 'fridge';
      const shelves = new THREE.Group();
      const h = fridge ? 2.10 : .81;
      const w = station.width;
      const d = station.depth;
      if (!fridge) root.position.y = 1.34;
      shape(root, [w, .10, d], [0, h, 0], C.limestone);
      shape(root, [w, .10, d], [0, .11, 0], C.limestone);
      shape(root, [w, h, .06], [0, h / 2, -d * .45], C.oat, cube);
      for (const x of [-w / 2, w / 2]) shape(root, [.075, h, d], [x, h / 2, 0], C.limestone);
      root.add(shelves);
      for (const y of [h * .18, h * .47, h * .74]) shape(shelves, [w - .10, .035, d - .07], [0, y, 0], 0xf3e6cc);
      const products: THREE.Group[] = [];
      for (let i = 0; i < 9; i++) {
        const p = new THREE.Group();
        const level = Math.floor(i / 3);
        p.position.set((i % 3 - 1) * w * .25, h * [.18, .47, .74][level] + .02, 0);
        if (!fridge) p.scale.setScalar(.77);
        shape(p, [.15, .19, .13], [0, .10, 0], accents[i % accents.length]);
        shape(p, [.11, .063, .015], [0, .108, .069], C.paper, cube);
        shelves.add(p); products.push(p);
      }
      stock.set(station.id, products);
      const door = new THREE.Group();
      door.position.set(-w / 2, 0, d / 2);
      if (fridge) {
        shape(door, [w, 1.39, .085], [w / 2, .74, 0], 0xd9e2db, softCube, true);
        shape(door, [w, .60, .085], [w / 2, 1.76, 0], 0xd9e2db, softCube, true);
        for (const y of [1.18, 1.67]) shape(door, [.055, .29, .08], [w * .82, y, .067], C.brass);
        shape(door, [.18, .13, .018], [.30, 1.94, .055], C.pine);
        shape(door, [.15, .17, .012], [.33, 1.03, .055], C.paper).rotation.z = -.13;
        shape(door, [.045, .045, .023], [.33, 1.105, .067], C.coral);
      } else {
        shape(door, [w, h - .07, .067], [w / 2, h / 2, 0], C.walnut, softCube, true);
        shape(door, [.039, .22, .057], [w * .85, h * .54, .065], C.brass);
      }
      root.add(door);
      doors.set(station.id, door);
    }
  }
  return { group, stations, doors, stock, parcel,gateLeaf };
}

export function carryingBag() {
  const root = new THREE.Group();
  const bag = packageBox(root, 0, 0, C.oat);
  bag.scale.setScalar(.74);
  return root;
}
