import * as THREE from 'three';
import {freezeLocalTransforms} from './StaticTransforms';
import {distinctiveFurniture} from './FurnitureDesigns';
import {HOME_GARDEN_SWING} from '../shared/home';
import { GRILL_RECIPES, type RecipeId } from '../shared/food';
import { DINING_TOP, HOME_YARD, HOME_FLOOR, HOME_PERIMETER_TREES, HOME_PERIMETER_FENCE_HEIGHT, LOUNGE_HOOKAH_BASE, HOME_VERANDA, HOME_PERGOLA, HOME_REAR_BEDS, HOME_REAR_NOOK, HOME_REAR_NOOK_FLOWERS, furniturePosition } from '../shared/home';
import { batchRigidParts, colors as C, cube, drum, finish, orb, paintedMap, plane, softCube, type XYZ } from './ArtKit';

import {seasonalMaterial} from './SeasonalPalette';
import { snowPreview } from './LandscapePalette';
import { growFlowers, growShrub, growTree, PlantBatch } from './LandscapePlants';
import {buildYardLandscape} from './YardLandscape';

const edging = 0xb29e83;

function shape(parent: THREE.Object3D, size: XYZ, position: XYZ, color: number,
  geometry: THREE.BufferGeometry = softCube, shadow = false, surface: Parameters<typeof finish>[1] = 'fabric') {
  const mesh = new THREE.Mesh(geometry, finish(color, surface));
  mesh.scale.set(...size);
  mesh.position.set(...position);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function skewerFood(recipe: RecipeId, food: THREE.Group) {
  const vegetables = recipe === 'grillVegetables';
  for (const [i, x] of [-.069, .036].entries()) {
    shape(food, [.014, .016, .276], [x, .016, 0], C.oat, cube, false, 'wood');
    for (const [j, z] of [-.078, -.026, .029, .082].entries()) {
      const colors = vegetables ? [0x9a9e58, 0xc57a3f, 0xb86448] : [0x945441, 0xd09459, 0xa88b50];
      shape(food, [.064, .048, .048], [x, .033, z], colors[(i + j) % colors.length], softCube, false, 'wood');
      if (!vegetables && j % 2 === 0) shape(food, [.045, .006, .010], [x, .058, z], 0x704832, cube, false, 'wood');
    }
  }
}

let foodModels: THREE.Group | undefined;
export function grilledFood(): THREE.Group {
  if (foodModels) return foodModels.clone();
  const food = new THREE.Group();
  food.name = 'Grilled serving';
  for (const recipe of GRILL_RECIPES) {
    const serving = new THREE.Group();
    serving.name = recipe;
    if (recipe === 'grillSteak') {
      shape(serving, [.138, .044, .218], [0, .031, 0], 0x995947, softCube, false, 'wood').rotation.y = .15;
      for (const z of [-.055, -.02, .02, .057])
        shape(serving, [.109, .008, .009], [0, .055, z], 0x694132, cube, false, 'wood').rotation.y = -.19;
    } else if (recipe === 'grillBurgers') {
      for (const [y, radius, h, color] of [[.027, .103, .035, 0xc88e55], [.052, .10, .024, 0x815345],
        [.067, .111, .012, 0x688253], [.085, .108, .031, 0xe0a761]]) {
        const bun = shape(serving, [radius, h, radius], [0, y, 0], color, drum, false, 'wood');
        bun.rotation.y = .12;
      }
    } else {
      skewerFood(recipe, serving);
    }
    batchRigidParts(serving, true);
    serving.visible = false;
    food.add(serving);
  }
  foodModels = food;
  return foodModels.clone();
}

export function selectGrilledFood(group: THREE.Object3D, recipe: RecipeId): void {
  for (const meal of group.children) meal.visible = meal.name === recipe;
}

function grillAndTable() {
  const grill = new THREE.Group();
  const grillPosition = furniturePosition('grill');
  grill.position.set(grillPosition.x, 0, grillPosition.z);
  for (const x of [-.39, .39]) for (const z of [-.24, .24]) {
    shape(grill, [.063, .68, .063], [x, .35, z], C.ink, cube);
  }
  shape(grill, [.89, .11, .50], [0, .22, 0], C.ink, softCube);
  shape(grill, [1.12, .27, .70], [0, .72, 0], 0x39474a, softCube, true, 'metal');
  for (let i = -4; i <= 4; i++)
    shape(grill, [.026, .023, .55], [.105 * i, .865, .016], 0x9b9b8a, cube, false, 'metal');
  const lid = new THREE.Group();
  lid.position.set(0, .87, -.33);
  shape(lid, [.52, .25, .31], [0, .04, .288], C.ink, orb, true, 'metal');
  shape(lid, [.37, .05, .076], [0, .09, .65], C.oak, softCube, false, 'wood');
  for (const x of [-.22, 0, .22]) {
    shape(grill, [.049, .043, .049], [x, .67, .368], C.oat, drum).rotation.x = Math.PI / 2;
  }
  batchRigidParts(lid, true);
  batchRigidParts(grill, true);
  const contents = grilledFood();
  contents.scale.setScalar(2);
  contents.position.set(.11, .867, .028);
  contents.visible = false;
  grill.add(lid, contents);
  // A few reusable ember glows and rising smoke puffs, visible ONLY while
  // grilling. No particles, dynamic geometry, or new textures per frame.
  const embers = new THREE.Group();
  for(let i=0;i<6;i++){
    const glow=new THREE.Mesh(orb,new THREE.MeshBasicMaterial({
      color:i%2?0xe88732:0xdf5b32,transparent:true,opacity:.88,depthWrite:false
    }));
    glow.position.set((i%3-1)*.23,.827,Math.floor(i/3)*.18-.10);
    glow.scale.set(.075,.035,.05);
    embers.add(glow);
  }
  embers.visible=false;
  const smoke = new THREE.Group();
  for(let i=0;i<5;i++){
    const puff=new THREE.Mesh(orb,new THREE.MeshBasicMaterial({
      color:0xd5d6cd,transparent:true,opacity:.12,depthWrite:false
    }));
    puff.scale.setScalar(.08);
    smoke.add(puff);
  }
  smoke.visible=false;
  grill.add(embers,smoke);

  const table = new THREE.Group();
  const { x, z } = furniturePosition('yardTable');
  table.position.set(x, 0, z);
  // Modern outdoor dining table: uninterrupted warm stone top and dark sled legs.
  shape(table,[1.98,.085,.83],[0,DINING_TOP-.0425,0],0xd0bda5,softCube,true,'ceramic');
  shape(table,[1.88,.038,.74],[0,DINING_TOP-.098,0],0x383c3b,softCube,false,'metal');
  for(const dx of [-.70,.70]){
    for(const dz of [-.26,.26])shape(table,[.075,.73,.075],[dx,.37,dz],0x303535,softCube,true,'metal');
    shape(table,[.09,.075,.62],[dx,.045,0],0x303535,softCube,false,'metal');
  }
  // Two broad upholstered seats, keeping the original seat height/food anchors.
  shape(table,[2.04,.17,.62],[0,.39,.75],0x3e4543,softCube,true,'metal');
  for(const dx of [-.47,.47]){
    shape(table,[.94,.13,.54],[dx,.456,.72],0x879a90,softCube,true,'fabric');
    shape(table,[.94,.49,.19],[dx,.76,.98],0xa7b8ac,softCube,true,'fabric');
    const pillow=shape(table,[.29,.29,.15],[dx+(dx<0?-.30:.30),.75,.88],dx<0?0xc47769:0xe6ccaf,softCube,false,'fabric');pillow.rotation.z=dx<0?-.17:.17;
  }
  for(const dx of [-.98,.98])shape(table,[.12,.19,.56],[dx,.64,.75],0x454947,softCube,true,'metal');
  for (const dx of [-.71, .71])
    shape(table, [.102, .433, .18], [dx, .225, .80], C.walnut, softCube, true, 'wood');
  // Matching two-place bench opposite the hosts; separate back and cushions.
  const guestBench=new THREE.Group();guestBench.name='Veranda guest bench';guestBench.rotation.y=Math.PI;table.add(guestBench);
  shape(guestBench,[2.04,.17,.62],[0,.39,.75],0x3e4543,softCube,true,'metal');
  for(const dx of [-.47,.47]){
    shape(guestBench,[.94,.13,.54],[dx,.456,.72],0x879a90,softCube,true,'fabric');
    shape(guestBench,[.94,.49,.19],[dx,.76,.98],0xa7b8ac,softCube,true,'fabric');
  }
  for(const dx of [-.98,.98])shape(guestBench,[.12,.19,.56],[dx,.64,.75],0x454947,softCube,true,'metal');
  for(const dx of [-.71,.71])shape(guestBench,[.102,.433,.18],[dx,.225,.80],C.walnut,softCube,true,'wood');
  for(const mesh of [...guestBench.children])table.attach(mesh);
  table.remove(guestBench);
  // No fabric runner or accessories in the serving area.
  // Floor hookah, inspired by a dark metal stem and smoked glass silhouette.
  const hookah=new THREE.Group();hookah.name='Lounge floor hookah';hookah.position.set(LOUNGE_HOOKAH_BASE.x,0,LOUNGE_HOOKAH_BASE.z);
  const lathe=(name:string,profile:number[][],material:THREE.Material)=>{const mesh=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(p[0],p[1])),24),material);mesh.name=name;hookah.add(mesh);return mesh;};
  lathe('Smoked glass base',[[0,.014],[.12,.014],[.165,.035],[.17,.071],[.145,.112],[.094,.147],[.061,.19],[.055,.27],[.067,.29],[.067,.305],[0,.305]],new THREE.MeshStandardMaterial({color:0x53676a,roughness:.19,metalness:.22,transparent:true,opacity:.83,depthWrite:false}));
  lathe('Black turned stem',[[0,.30],[.075,.30],[.075,.34],[.043,.35],[.027,.39],[.023,.46],[.036,.49],[.028,.51],[.022,.57],[.035,.60],[.026,.62],[.028,.68],[.043,.70],[.043,.72],[0,.72]],finish(0x25282b,'metal'));
  shape(hookah,[.125,.025,.125],[0,.73,0],0x292c2e,drum,false,'metal');
  lathe('Terracotta bowl',[[0,.745],[.039,.745],[.038,.78],[.071,.81],[.077,.85],[.073,.87],[0,.87]],finish(0xc38362,'ceramic'));
  for(const dx of [-.065,.065]){const port=shape(hookah,[.042,.085,.042],[dx,.32,0],0x282b2d,drum,false,'metal');port.rotation.z=dx<0?.85:-.85;}
  hookah.userData.interactable='yardTable';
  batchRigidParts(hookah,true);
  batchRigidParts(table, true);

  const shadeMap=paintedMap('picnic-contact',64,48,ctx=>{
    ctx.scale(32,24);
    const shade=ctx.createRadialGradient(1,1,.26,1,1,1);
    shade.addColorStop(0,'#4036266b');shade.addColorStop(.56,'#40362640');shade.addColorStop(1,'#40362600');
    ctx.fillStyle=shade;ctx.fillRect(0,0,2,2);
  });
  if(shadeMap){
    const shadow=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(2.18,1.54,1);shadow.position.set(0,.014,.19);
    shadow.raycast=()=>{};
    table.add(shadow);
  }

  const platter = new THREE.Group();
  platter.name = 'Grill platter';
  platter.position.set(x, DINING_TOP, z);
  const servings = new Map<RecipeId, THREE.Group>();
  for (const [i, recipe] of GRILL_RECIPES.entries()) {
    const plate = new THREE.Group();
    plate.position.set((i - 1.5) * .39, 0, -.14);
    shape(plate, [.175, .033, .15], [0, .021, 0], C.paper, drum, false, 'ceramic');
    const serving = grilledFood();
    serving.position.y = .039;
    serving.rotation.y = Math.PI / 2;
    selectGrilledFood(serving, recipe);
    plate.add(serving);
    plate.visible = false;
    platter.add(plate);
    servings.set(recipe, plate);
  }
  platter.visible = false;
  return { grill, table, lid, contents, platter, servings, embers, smoke,hookah };
}

function fence(yard: THREE.Group): void {
  const { gate, sideOpening } = HOME_YARD;
  const left = gate.x - gate.width / 2;
  const right = gate.x + gate.width / 2;
  const drivewayEdge = 3.1;
  for (const [start, end] of [[-6, left], [right, drivewayEdge], [drivewayEdge, 6]]) {
    const center = (start + end) / 2;
    const width = end - start - .22;
    shape(yard, [width, .21, .23], [center, .105, gate.z], edging, cube);
    shape(yard, [width, HOME_PERIMETER_FENCE_HEIGHT-.21, .09], [center, (HOME_PERIMETER_FENCE_HEIGHT+.21)/2, gate.z], C.oak, cube, false, 'wood');
    shape(yard, [width, .075, .15], [center, HOME_PERIMETER_FENCE_HEIGHT+.03, gate.z], C.oat, softCube, false, 'wood');
  }
  for (const x of [-6, left, right, drivewayEdge, 6]) {
    shape(yard, [.18, 1.78, .22], [x, .89, gate.z], C.walnut, softCube, false, 'wood');
    shape(yard, [.23, .07, .26], [x, 1.79, gate.z], C.oat, softCube);
  }
  shape(yard, [1.30, .025, .43], [gate.x, .016, gate.z - .14], C.oat);
  for(const [x,a,b] of [[-5.98,5.22,10.12],[5.98,5.22,sideOpening.minZ],[5.98,sideOpening.maxZ,10.12]]){
    const d=b-a-.24,z=(a+b)/2;
    shape(yard,[.23,.21,d],[x,.105,z],edging,cube);
    shape(yard,[.115,.58,d],[x,.50,z],C.oak,cube,false,'wood');
    shape(yard,[.16,.075,d],[x,.82,z],C.oat,cube,false,'wood');
    for(const at of [a+.02,b-.02]){shape(yard,[.19,.94,.20],[x,.47,at],C.walnut,softCube,false,'wood');shape(yard,[.25,.07,.25],[x,.95,at],C.oat,softCube);}
  }
}

function garden(yard: THREE.Group): THREE.Group {
  const { x, z: center } = HOME_YARD.planter;
  shape(yard, [.58, .22, 3.8], [x, .115, center], C.walnut, softCube, false, 'wood');
  shape(yard, [.49,.031,3.69], [x,.219,center], 0x6d503b, softCube);
  const gardenPlants=new THREE.Group();gardenPlants.name='Ordinary garden plants';yard.add(gardenPlants);
  const plants = new PlantBatch();
  for (const [i, dz] of [-1.58,-.89,-.19,.50,1.24].entries()) {
    growShrub(plants,x,.225,center+dz,.42,.43,.59,i%3,700+i*71);
    growFlowers(plants,x+.03,.255,center+dz+.18,.39,.50,i%4,8,737+i*88);
  }
  // Climbing roses on a timber espalier within the existing planter.
  for(const dz of [-1.66,0,1.66])
    shape(gardenPlants,[.045,1.37,.045],[x-.13,.90,center+dz],C.walnut,cube,false,'wood');
  for(const y of [.58,.89,1.20,1.50])
    shape(gardenPlants,[.036,.028,3.46],[x-.13,y,center],C.oak,cube,false,'wood');
  const blush=[0xc84c75,0xf293ab,0xffc4d3];
  for(let cane=0;cane<6;cane++){
    const z=center-1.43+cane*.55;
    const top=.89+.52*Math.abs(Math.sin(cane*1.80+.31));
    plants.stem(0x6b7154,[x,.25,z-.09],[x-.12,top,z+.12],.023);
    for(let j=0;j<6;j++){
      const y=.46+(top-.46)*j/5, angle=cane*2.4+j*1.86;
      const p:XYZ=[x-.07+Math.cos(angle)*.075,y,z+j*.036];
      plants.blade(j%2?0x708b60:0x48715c,p,[.098,.09,.16],angle,-.5);
      if(j>=2){plants.bloom(blush[(cane+j)%3],p,.115,angle,.75);if(j%2===0)plants.bloom(blush[(cane+j+1)%3],[p[0]+.08,p[1]-.06,p[2]+.08],.078,angle+.8,.5);}
    }
  }
  plants.attach(gardenPlants,'Flowers and shrubs in the family garden');batchRigidParts(gardenPlants,true);
  // The mailbox and its light are fixed to the gate post, outside the
  // furniture placement surface and the open central lane.
  const { gate }=HOME_YARD;
  const post=gate.x-gate.width/2-.23;
  shape(yard,[.32,.24,.25],[post,.72,gate.z+.10],0x52766a,softCube,false,'metal');
  shape(yard,[.21,.023,.034],[post,.75,gate.z+.235],0xd6be95,cube,false,'metal');
  shape(yard,[.12,.057,.17],[post,.87,gate.z+.10],0xe4c9a0,softCube);
  return gardenPlants;
}

// Mounted to the existing courtyard fence, entirely inside its footprint.
export const YARD_WARM_LAMPS=[{x:-5.98,z:7.18},{x:5.98,z:5.78}] as const;
function gardenLampFixtures(yard:THREE.Group){
 const fixtures=new THREE.Group();fixtures.name='Two courtyard fence lanterns';
 for(const {x,z} of YARD_WARM_LAMPS){
  const lantern=new THREE.Group();lantern.name='Fence lantern';lantern.position.set(x,0,z);
  shape(lantern,[.23,.13,.23],[0,.88,0],0x38413e,softCube,false,'metal');
  shape(lantern,[.12,.18,.12],[0,1.015,0],0x39413e,cube,false,'metal');
  shape(lantern,[.23,.29,.23],[0,1.24,0],0xe9d8b7,softCube,false,'ceramic');
  for(const dx of [-.105,.105])for(const dz of [-.105,.105])shape(lantern,[.026,.31,.026],[dx,1.24,dz],0x323d38,cube,false,'metal');
  shape(lantern,[.30,.05,.30],[0,1.08,0],0x303b36,softCube,false,'metal');
  shape(lantern,[.32,.08,.32],[0,1.41,0],0x303b36,softCube,false,'metal');
  shape(lantern,[.22,.10,.22],[0,1.49,0],0x45524a,softCube,false,'metal');
  batchRigidParts(lantern,true);fixtures.add(lantern);
 }
 fixtures.traverse(o=>{o.raycast=()=>{};});yard.add(fixtures);
}
function eveningGarden(parent:THREE.Group){
  const glow=paintedMap('yard-lantern-pool',64,64,ctx=>{const g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,201,115,.58)');g.addColorStop(.45,'rgba(255,181,89,.24)');g.addColorStop(1,'rgba(255,181,89,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);});
  const night=new THREE.Group();night.name='Warm garden lantern pools';night.visible=false;
  if(glow){const material=new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false});const positions:number[]=[],uvs:number[]=[],indices:number[]=[];for(const [x,z] of [[.48,6.15],[.48,10.95],[-4.95,8.15],...YARD_WARM_LAMPS.map(p=>[p.x*.87,p.z])]){const j=positions.length/3;positions.push(x-1.05,.017,z-1.05,x+1.05,.017,z-1.05,x+1.05,.017,z+1.05,x-1.05,.017,z+1.05);uvs.push(0,0,1,0,1,1,0,1);indices.push(j,j+2,j+1,j,j+3,j+2);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);const mesh=new THREE.Mesh(geo,material);mesh.raycast=()=>{};night.add(mesh);}
  // Warm white ambience after dusk: baked pool and emissive strips, no shadow lights.
  const warm=paintedMap('lounge-warm-pool-v3',128,128,ctx=>{const g=ctx.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'rgba(255,222,167,.62)');g.addColorStop(.55,'rgba(255,199,123,.32)');g.addColorStop(1,'rgba(255,199,123,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);});
  if(warm){const pool=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:warm,transparent:true,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.scale.set(4.5,HOME_VERANDA.depth,1);pool.position.set(HOME_VERANDA.x,.023,HOME_VERANDA.z);pool.raycast=()=>{};night.add(pool);}
  const stripMat=new THREE.MeshBasicMaterial({color:0xffdfac}),strips=new THREE.Group();
  for(const z of [HOME_VERANDA.back+.02,HOME_VERANDA.front-.02]){const strip=new THREE.Mesh(cube,stripMat);strip.name='Warm evening strip';strip.position.set(-3.38,2.40,z);strip.scale.set(4.50,.022,.028);strips.add(strip);}
  for(const x of [-5.65,-1.11]){const strip=new THREE.Mesh(cube,stripMat);strip.position.set(x,2.40,HOME_VERANDA.z);strip.scale.set(.028,.022,HOME_VERANDA.depth-.09);strips.add(strip);}
  batchRigidParts(strips);for(const strip of [...strips.children]){strip.name='Warm evening strip';strip.raycast=()=>{};night.add(strip);}
  const glowCore=new THREE.MeshBasicMaterial({color:0xffd49a});
  const glass=new THREE.InstancedMesh(softCube,glowCore,YARD_WARM_LAMPS.length);glass.name='Lit lantern glass';glass.raycast=()=>{};const transform=new THREE.Object3D();
  for(const [i,p] of YARD_WARM_LAMPS.entries()){transform.position.set(p.x,1.24,p.z);transform.scale.set(.234,.286,.234);transform.updateMatrix();glass.setMatrixAt(i,transform.matrix);}
  glass.computeBoundingSphere();night.add(glass);
  parent.add(night);return night;
}

/** Four real seat surfaces, open side approaches and a lightweight slatted roof. */
export function buildHomePergola(){
  const p=HOME_PERGOLA,g=new THREE.Group();g.name='Home garden pergola';g.position.set(p.x,0,p.z);
  const wood=0x9b7757,trim=0x494744;
  shape(g,[p.width,.035,p.depth],[0,-.013,0],wood,cube,false,'wood');
  for(let i=0;i<24;i++)shape(g,[.194,.012,p.depth-.08],[-2.3+i*.2,.011,0],i%3===0?0xc1a080:0xb2916f,cube,false,'wood');
  for(const x of [-2.18,2.18])for(const z of [-1.50,1.50]){
    shape(g,[.17,2.62,.17],[x,1.31,z],wood,cube,false,'wood');
    shape(g,[.24,.12,.24],[x,.06,z],trim,cube,false,'metal');
  }
  for(const z of [-1.50,1.50])shape(g,[4.62,.18,.18],[0,2.62,z],wood,cube,false,'wood');
  for(const x of [-2.18,2.18])shape(g,[.18,.18,3.30],[x,2.62,0],wood,cube,false,'wood');
  const slats=new THREE.Group();slats.name='Pergola roof slats';g.add(slats);
  for(let i=0;i<13;i++)shape(slats,[.105,.105,3.44],[-2.18+i*4.36/12,2.77,0],wood,cube,false,'wood');
  batchRigidParts(slats,true);
  for(const side of [-1,1]){
    const seat=new THREE.Group();seat.name='Pergola two-seat sofa';seat.position.z=side*1.08;seat.rotation.y=side===1?0:Math.PI;g.add(seat);
    shape(seat,[2.10,.28,.82],[0,.28,.03],trim,softCube,false,'metal');
    for(const x of [-.56,.56]){
      shape(seat,[1.02,.16,.68],[x,.45,0],0x81958a,softCube,false,'fabric');
      shape(seat,[1.02,.50,.17],[x,.76,.35],0x9aaca0,softCube,false,'fabric');
    }
    for(const x of [-1.11,1.11])shape(seat,[.15,.42,.83],[x,.54,.04],wood,softCube,false,'wood');
    for(const mesh of [...seat.children])g.attach(mesh);
    g.remove(seat);
  }
  shape(g,[.99,.065,.66],[0,.49,0],0xd4c0a3,softCube,false,'wood');
  for(const x of [-.36,.36])for(const z of [-.22,.22])shape(g,[.065,.45,.065],[x,.235,z],trim,cube,false,'metal');
  batchRigidParts(g,true);g.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});return g;
}

/** Cut away only the overhead slats when the camera ray to the seating
 * area actually crosses the roof. Keep the beams and posts visible. */
export function pergolaRoofVisible(eye:{x:number;y:number;z:number},target:{x:number;y:number;z:number}):boolean{
  const p=HOME_PERGOLA,roofY=2.77;
  if(eye.y<=roofY+.08||target.y>=roofY||Math.abs(target.x-p.x)>p.width/2+.6||Math.abs(target.z-p.z)>p.depth/2+.6)return true;
  const t=(roofY-target.y)/(eye.y-target.y);
  const x=target.x+(eye.x-target.x)*t,z=target.z+(eye.z-target.z)*t;
  return Math.abs(x-p.x)>p.width/2||Math.abs(z-p.z)>p.depth/2;
}
export function buildYard(scene: THREE.Scene,volumetricGrass=false) {
  const yard = new THREE.Group();
  const plot=HOME_FLOOR,w=plot.maxX-plot.minX+.5,d=plot.maxZ-plot.minZ+.9;
  const cx=(plot.maxX+plot.minX)/2,cz=(plot.maxZ+plot.minZ)/2;
  shape(yard,[w,.26,d],[cx,-.39,cz],0x94775e,cube);
  const base=shape(yard,[w,.10,d],[cx,-.079,cz],snowPreview()?0xe1e8ec:0x82965d,cube);
  base.material=seasonalMaterial(base.material.clone(),'lawn');
  // The perimeter panels share the existing footprint and open front gate.
  // Leave the two inner courtyard dividers and their lanterns low.
  const h=HOME_PERIMETER_FENCE_HEIGHT;
  const perimeter=new THREE.Group();perimeter.name='Raised outer privacy fence';yard.add(perimeter);
  function panel(x:number,z:number,length:number,alongX:boolean){
    const span=(width:number,height:number,depth:number):XYZ=>alongX?[width,height,depth]:[depth,height,width];
    shape(perimeter,span(length,.21,.23),[x,.105,z],edging,cube);
    shape(perimeter,span(length,h-.21,.14),[x,(h+.21)/2,z],C.oak,cube,false,'wood');
    shape(perimeter,span(length,.075,.22),[x,h+.03,z],C.oat,cube,false,'wood');
    const bays=Math.ceil(length/2.1);
    for(let i=0;i<=bays;i++){
      const off=-length/2+i*length/bays,px=x+(alongX?off:0),pz=z+(alongX?0:off);
      shape(perimeter,[.20,1.78,.20],[px,.89,pz],0x927b60,cube,false,'wood');
      shape(perimeter,[.25,.075,.25],[px,1.79,pz],C.oat,softCube);
    }
  }
  for(const x of [plot.minX-.24,plot.maxX+.24])
    panel(x,(plot.minZ-.24+HOME_YARD.gate.z)/2,HOME_YARD.gate.z-(plot.minZ-.24),false);
  panel(cx,plot.minZ-.24,w,true);
  for(const [a,b] of [[plot.minX-.24,-6],[6,plot.maxX+.24]])
    panel((a+b)/2,HOME_YARD.gate.z,b-a,true);
  // One batched mesh for a restrained evergreen border; no new light or grass systems.
  const borderPlants=new PlantBatch();
  for(const [i,t] of HOME_PERIMETER_TREES.entries()){
    growTree(borderPlants,t.x,t.z,t.kind,t.size,8129+i*137);
    const bed=shape(yard,[t.radius*.90,.035,t.radius*.90],[t.x,.012,t.z],0x75634d,drum);
    bed.castShadow=false;bed.raycast=()=>{};
  }
  borderPlants.attach(yard,'Curated perimeter evergreens');
  yard.getObjectByName('Curated perimeter evergreens')?.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});
  batchRigidParts(perimeter,true);
  const grounds=new THREE.Group();grounds.name="Yard landscape";yard.add(grounds);
  const landscape=buildYardLandscape(grounds,volumetricGrass);
  const {parking}=HOME_YARD;
  const mini=HOME_YARD.miniParking;
  for(const dx of [-1.12,1.12])shape(yard,[.055,.006,4.32],[mini.x+dx,.017,mini.z+.08],C.paper,cube);
  shape(yard,[2.24,.006,.055],[mini.x,.017,mini.z+2.10],C.paper,cube);
  shape(yard,[1.45,.105,.14],[mini.x,.054,mini.z+2.28],0x8a7e6d,softCube);
  for (const dx of [-1.23, 1.23]) {
    shape(yard, [.055, .006, 4.69], [parking.x + dx, .017, parking.z + .08], C.paper, cube);
  }
  shape(yard, [2.38, .006, .055], [parking.x, .017, parking.z+2.26], C.paper, cube);
  shape(yard, [1.59, .105, .14], [parking.x, .054, parking.z + 2.52], 0x8a7e6d, softCube);

  // Built-in lounge: timber deck and slim transparent canopy.
  // No ground posts in the existing grill, seating or pet routes.
  shape(yard,[HOME_VERANDA.width,.036,HOME_VERANDA.depth],[HOME_VERANDA.x,-.012,HOME_VERANDA.z],0xab8863,cube,false,'wood');
  for(let i=0;i<24;i++)shape(yard,[.188,.009,HOME_VERANDA.depth-.04],[-5.62+i*.19,.012,HOME_VERANDA.z],i%3===0?0xc0a17b:0xb69a78,cube,false,'wood');
  const canopy=new THREE.Group();canopy.name='Lounge glass canopy';
  const graphite=0x42494b;
  for(const x of [-5.65,-1.11])shape(canopy,[.065,2.42,.065],[x,1.21,5.27],graphite,cube,false,'metal');
  for(const z of [HOME_VERANDA.back,HOME_VERANDA.front])shape(canopy,[4.64,.055,.055],[-3.38,2.46,z],graphite,cube,false,'metal');
  for(const x of [-5.65,-1.11])shape(canopy,[.055,.065,HOME_VERANDA.depth],[x,2.46,HOME_VERANDA.z],graphite,cube,false,'metal');
  // Single lightweight pane, no reflection/refraction or shadow pass.
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(4.51,HOME_VERANDA.depth-.09),new THREE.MeshBasicMaterial({color:0xc2dde2,transparent:true,opacity:.085,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));
  glass.name='Lounge transparent roof';glass.rotation.x=-Math.PI/2;glass.position.set(HOME_VERANDA.x,2.475,HOME_VERANDA.z);glass.castShadow=false;glass.receiveShadow=false;glass.raycast=()=>{};canopy.add(glass);
  for(const x of [-4.14,-2.62]){const seam=shape(canopy,[.013,.018,HOME_VERANDA.depth-.09],[x,2.476,HOME_VERANDA.z],0xb6c4c6,cube,false,'metal');seam.material=new THREE.MeshStandardMaterial({color:0xb6c4c6,transparent:true,opacity:.25,depthWrite:false,roughness:.65});}
  canopy.traverse(o=>{o.raycast=()=>{};});batchRigidParts(canopy,true);yard.add(canopy);
  // Two compact planters beside the barbecue pad, outside the walking lane.
  const shrubs=new PlantBatch();
  for(const [x,z,i] of [[-5.65,7.85,0],[-5.82,5.58,1]]){growShrub(shrubs,x,0,z,.42,.34,.38,i,622+i);growFlowers(shrubs,x,0,z,.38,.36,i,5,999+i);}
  shrubs.attach(yard,'Barbecue garden accents');
  // Low planted borders: one static planter group and one seasonal plant batch.
  const rearBeds=new THREE.Group();rearBeds.name='Rear garden flower borders';yard.add(rearBeds);
  const rearPlants=new PlantBatch(),rearFlowers=new PlantBatch();
  for(const [i,p] of HOME_REAR_BEDS.entries()){
    shape(rearBeds,[p.width,.20,p.depth],[p.x,.10,p.z],0x9d8b72,softCube,false,'ceramic');
    shape(rearBeds,[p.width-.12,.035,p.depth-.12],[p.x,.213,p.z],0x66503c,cube,false,'wood');
    for(let j=0;j<4;j++){
      const x=p.x-.81+j*.54;
      growShrub(rearPlants,x,.23,p.z,.47,.30,.48,(i+j)%3,1931+i*31+j);
      growFlowers(rearFlowers,x,.24,p.z,.43,.45,(i+j)%4,5,2261+i*31+j);
    }
  }
  batchRigidParts(rearBeds,true);rearPlants.attach(rearBeds,'Rear garden shrubs');rearFlowers.attach(rearBeds,'Rear garden seasonal flowers');
  rearBeds.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});
  const nook=new THREE.Group();nook.name='Rear garden quiet nook';yard.add(nook);
  const {x:nx,z:nz}=HOME_REAR_NOOK;
  // Slatted timber bench, graphite legs and a low planted pair of borders.
  for(const x of [-.70,.70]){
    shape(nook,[.08,.46,.53],[nx+x,.23,nz],0x434b48,softCube,false,'metal');
    shape(nook,[.065,.76,.065],[nx+x,.61,nz-.27],0x434b48,cube,false,'metal');
    shape(nook,[.075,.07,.46],[nx+x,.72,nz],0x434b48,softCube,false,'metal');
  }
  for(let i=0;i<5;i++)shape(nook,[1.90,.055,.098],[nx,.465,nz-.224+i*.112],0xa87e54,softCube,false,'wood');
  for(let i=0;i<4;i++)shape(nook,[1.90,.085,.055],[nx,.65+i*.105,nz-.305],0xa87e54,softCube,false,'wood');
  const nookPlants=new PlantBatch(),nookFlowers=new PlantBatch();
  for(const [i,p] of HOME_REAR_NOOK_FLOWERS.entries()){
    shape(nook,[p.width,.19,p.depth],[p.x,.095,p.z],0x9d8b72,softCube,false,'ceramic');
    shape(nook,[p.width-.09,.026,p.depth-.09],[p.x,.194,p.z],0x66503c,cube,false,'wood');
    growShrub(nookPlants,p.x,.21,p.z,.46,.34,.45,i,4141+i);
    growFlowers(nookFlowers,p.x,.22,p.z,.62,.48,i,10,4181+i);
  }
  batchRigidParts(nook,true);nookPlants.attach(nook,'Rear nook shrubs');nookFlowers.attach(nook,'Rear nook seasonal blooms');
  nook.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});
  const gardenPlants=garden(yard);
  fence(yard);
  gardenLampFixtures(yard);
  batchRigidParts(yard, true);
  const night=eveningGarden(yard);
  // The yard shell changes visibility and shader uniforms only; furniture
  // and grill effects below retain their live transforms.
  freezeLocalTransforms(yard);
  scene.add(yard);
  const pergola=buildHomePergola();freezeLocalTransforms(pergola);yard.add(pergola);
  const furniture = grillAndTable();
  // Smoke and ember FX are visual-only overlays. Detach them from the
  // clickable grill: this preserves the established static furniture mesh
  // budget and prevents a raycast against translucent puffs on low-end phones.
  for(const effect of [furniture.embers,furniture.smoke]){
    effect.removeFromParent();
    effect.position.copy(furniture.grill.position);
    scene.add(effect);
  }
  scene.add(furniture.platter,furniture.hookah);
  // Click volumes cover only the two benches, not the roof or walkable deck.
  const pergolaTouch=new THREE.Group();
  for(const side of [-1,1]){
    const target=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({transparent:true,opacity:.006,depthWrite:false}));
    target.position.set(HOME_PERGOLA.x,.55,HOME_PERGOLA.z+side*1.08);target.scale.set(2.4,.95,.8);pergolaTouch.add(target);
  }
  const swing=distinctiveFurniture('leisure-swing','sage')!;swing.name='Home garden swing';swing.position.set(HOME_GARDEN_SWING.x,0,HOME_GARDEN_SWING.z);batchRigidParts(swing,true);scene.add(swing);
  const gardenSwingPivot=swing.getObjectByName('Leisure swing pivot')!;
  const gardenSwingTouch=new THREE.Group();const swingHit=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({visible:false}));swingHit.position.set(HOME_GARDEN_SWING.x,.82,HOME_GARDEN_SWING.z);swingHit.scale.set(1.90,1.18,.8);gardenSwingTouch.add(swingHit);
  swing.traverse(o=>{o.raycast=()=>{};o.castShadow=false;});
  const gardenBenchTouch=new THREE.Group();
  const benchHit=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({visible:false}));
  benchHit.position.set(HOME_REAR_NOOK.x,.55,HOME_REAR_NOOK.z);benchHit.scale.set(1.95,.96,.68);gardenBenchTouch.add(benchHit);
  const seasonalBlooms=[rearBeds.getObjectByName('Rear garden seasonal flowers')!,nook.getObjectByName('Rear nook seasonal blooms')!];
  return {...furniture,night,landscape,gardenPlants,gardenBenchTouch,gardenSwingTouch,gardenSwingPivot,seasonalBlooms,pergolaTouch,pergolaRoof:pergola.getObjectByName('Pergola roof slats')!};
}
