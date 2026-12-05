import {buildSpaStaff} from './SpaStaff';
import * as THREE from 'three';
import {cube,softCube,drum,orb,batchRigidParts,finish,type XYZ} from './ArtKit';
import {PlantBatch,growTree,growShrub,growFlowers} from './LandscapePlants';
import {RESORT_MEAL_DISHES,RESORT_PET_ANCHORS,RESORT_PEDAL,RESORT_WATER,RESORT_WELLNESS,RESORT_GRILL,RESORT_TREE_GROUPS,RESORT_PATH_LIGHTS,RESORT_LOUNGER_SEAT,RESORT_CABANA,RESORT_MASSAGE_TABLE,RESORT_FLOAT_BREAKFAST,isResortPremiumDish,resortMedia,type ResortGrill,type ResortMeal,resortService} from '../shared/resort';
import {paintGround} from './LandscapeGround';
import {painted} from './LocationArt';
import {drawConsoleFrame} from './ConsoleFrames';
import {drawNamedMedia} from '../mediaArt';
import {buildConsoleModel} from './ConsoleArt';
import type {ConsoleMatch} from '../shared/consoleCatalog';
import {marketCashier} from './MarketArt';
import {selectIndoorDish,ceramicPlate} from './MealArt';
import {makeWater,updateWater} from './WaterArt';
import type {Station} from '../shared/locations';
type Resources={textures:THREE.Texture[];materials:THREE.Material[]};
const oak=0xa58057,stone=0xded6c7,ink=0x303b3b,cream=0xf0e9dd,sage=0x657871,blue=0x438e9e;
function kit(){return (p:THREE.Object3D,size:XYZ,pos:XYZ,color:number,geo:THREE.BufferGeometry=cube,surface:'wood'|'metal'|'ceramic'|'fabric'|'leather'='wood')=>{const mesh=new THREE.Mesh(geo,finish(color,surface));const radiusPrimitive=geo===drum||geo===orb;mesh.scale.set(size[0]*(radiusPrimitive?.5:1),size[1]*(geo===orb?.5:1),size[2]*(radiusPrimitive?.5:1));mesh.position.set(...pos);mesh.receiveShadow=true;p.add(mesh);return mesh;};}
const lakeRadius=(a:number)=>1+.065*Math.sin(a*3+.4)+.04*Math.sin(a*5-.7)+.035*Math.cos(a*2);
function lakeShape(geometry:THREE.BufferGeometry,flat:boolean){const p=geometry.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),z=flat?-p.getY(i):p.getZ(i),k=lakeRadius(Math.atan2(z,x));p.setX(i,x*k);if(flat)p.setY(i,-z*k);else p.setZ(i,z*k);}p.needsUpdate=true;geometry.computeVertexNormals();return geometry;}
export function buildResort(root:THREE.Group,r:Resources){
 const staff=buildSpaStaff(root,'resort');const g=new THREE.Group(),b=kit();g.name='Azure Shore resort landscape';root.add(g);
 b(g,[42,.25,36],[1,-.17,1],0x819d68);const groundMap=painted(r,1024,1024,ctx=>paintGround(ctx,{x:1,z:1,w:42,d:36},[{x:12,z:1,w:16,d:14,ink:[189,178,132],opacity:.60},{x:-18,z:0,w:4,d:30,ink:[58,104,61],opacity:.45},{x:0,z:13,w:30,d:6,ink:[114,145,72],opacity:.35}],8701,'lawn'));const groundMat=new THREE.MeshStandardMaterial({map:groundMap,color:groundMap?0xffffff:0x819d68,roughness:1});r.materials.push(groundMat);const lawn=new THREE.Mesh(new THREE.PlaneGeometry(42,36),groundMat);lawn.rotation.x=-Math.PI/2;lawn.position.set(1,-.018,1);lawn.receiveShadow=true;root.add(lawn);b(g,[6,.07,12],[-14,-.01,10],stone);b(g,[14,.08,2],[-7,.01,12],stone);b(g,[2,.07,11],[3,.01,10],stone);
 // Cottage with open camera-facing side, panoramic glass, stone plinth and timber accents.
 b(g,[16,.18,12],[-8,.02,-8],stone);
 for(let i=0;i<32;i++)b(g,[.493,.025,11.8],[-15.75+i*.5,.125,-8],i%3===0?0xb09677:0xb69b7a);
 b(g,[16,3,.18],[-8,1.58,-14],ink);b(g,[.18,3,12],[-16,1.58,-8],ink);
 for(let i=0;i<27;i++)b(g,[.09,2.85,.10],[-15.7+i*.59,1.55,-13.86],oak);
 b(g,[.13,3,7],[-.05,1.58,-10.5],ink);
 // Interior fitted storage, wood headboard, textured rugs and indirect lighting.
 b(g,[3.2,.09,3.8],[-13,.15,-12.25],0xc1bba7);b(g,[3.9,.09,4.0],[-7,.16,-8.7],0xb3c3b9);for(let i=0;i<13;i++)b(g,[3.80,.008,.035],[-7,.212,-10.48+i*.30],0xcbd6ca);
 for(const x of [-15,-11]){b(g,[.68,.64,.65],[x,.44,-12.1],oak,softCube);b(g,[.38,.025,.025],[x,.51,-11.76],ink);b(g,[.10,.32,.10],[x,.92,-12.1],ink,drum);b(g,[.35,.22,.35],[x,1.13,-12.1],cream,drum);}
 b(g,[2.8,2.1,.68],[-13,1.18,-13.6],oak);for(let i=0;i<3;i++){b(g,[.88,1.94,.04],[-13.94+i*.94,1.2,-13.22],i===1?cream:oak);b(g,[.025,.34,.045],[-13.65+i*.94,1.23,-13.18],ink);}
 b(g,[2.4,.36,.78],[-7,.31,-12.9],oak,softCube);for(let i=0;i<4;i++)b(g,[.47,.10,.46],[-7.72+i*.48,.55,-12.9],sage,softCube);b(g,[.34,.83,.34],[-9.35,.54,-12.65],ink,drum);b(g,[.50,.33,.50],[-9.35,1.1,-12.65],cream,drum);
 b(g,[2.4,.16,1.4],[-2.2,.20,-6.5],0xb9c4c0,softCube);b(g,[1.6,.64,.86],[-2.2,.60,-6.5],cream,softCube);b(g,[1.5,.04,.68],[-2.2,.94,-6.5],0xd0c8b7,softCube);
 b(g,[.72,1.9,.70],[-.85,1.06,-13.28],0xabb9b8,softCube);b(g,[.025,.46,.045],[-.57,1.14,-12.90],ink);b(g,[.65,.035,.68],[-.85,.85,-13.28],ink);b(g,[.40,.065,.30],[-2.6,1.16,-13.30],0xc2a077,softCube);b(g,[.34,.33,.31],[-3.4,1.30,-13.31],ink,softCube);b(g,[.27,.12,.04],[-3.4,1.38,-13.13],0x72817d,softCube);b(g,[.20,.04,.16],[-3.4,1.155,-13.03],0x9ca9a2,softCube);b(g,[.075,.095,.075],[-3.4,1.22,-13.04],cream,drum,'ceramic');b(g,[.22,.25,.22],[-1.78,1.28,-13.34],0x859896,drum,'metal');b(g,[.17,.035,.17],[-1.78,1.42,-13.34],ink,drum);b(g,[.05,.15,.045],[-1.62,1.28,-13.34],ink,softCube);b(g,[.20,.045,.18],[-2.6,1.21,-13.30],cream,softCube);
 // Private tiled bathroom annex, open toward the camera like the cottage.
 b(g,[5.15,.18,6.2],[2.55,.02,-10.9],stone);for(let i=0;i<10;i++)for(let j=0;j<12;j++)b(g,[.49,.018,.49],[.25+i*.50,.125,-13.65+j*.50],(i+j)%2?0xd6cfc3:0xe8e1d5);b(g,[5.15,2.85,.17],[2.55,1.52,-14],0xc6b8a6);for(let i=0;i<5;i++)for(let j=0;j<3;j++)b(g,[.99,.89,.018],[.55+i*1.0,.62+j*.92,-13.904],(i+j)%3===0?0xc6bdb0:0xd9d0c3);b(g,[.17,2.85,6.2],[5.13,1.52,-10.9],cream);b(g,[.14,1.95,2.25],[2.47,1.08,-12.85],0xc8bca9);b(g,[.18,.055,2.29],[2.47,2.08,-12.85],0xdcd5c9);for(let i=0;i<10;i++)b(g,[.47,.07,.07],[.28+i*.5,2.14,-13.86],oak);b(g,[5.2,.15,.55],[2.55,2.97,-13.75],oak);for(const x of [.48,4.65]){b(g,[.07,.54,.07],[x,1.26,-13.77],0xb79a67,drum);b(g,[.34,.57,.10],[x,1.12,-13.68],0xe9e1d4,softCube);}
 const glass=new THREE.MeshStandardMaterial({color:0xb8dce2,transparent:true,opacity:.22,roughness:.18,depthWrite:false});r.materials.push(glass);
 for(let i=0;i<4;i++){const p=new THREE.Mesh(cube,glass);p.scale.set(3.55,2.25,.04);p.position.set(-14+i*4,1.48,-2.05);if(i%2===0)g.add(p);else{p.geometry=cube;p.scale.x=.84;p.position.x+=1.36;g.add(p);}b(g,[.10,2.55,.14],[-15.8+i*4,1.45,-2.06],ink);}
 b(g,[16,.10,.10],[-8,2.66,-2.06],ink);for(const x of [-14,-6])b(g,[3.55,.13,.20],[x,.23,-2.06],ink);for(const x of [-15.45,-11.45,-7.45,-3.45]){b(g,[.36,2.35,.13],[x,1.45,-1.96],cream,softCube);for(let j=0;j<4;j++)b(g,[.048,2.3,.04],[x-.12+j*.08,1.45,-1.87],0xd7cfba);}
 // Short pergola beams leave the cutaway view open.
 const roofOutline=new THREE.Group();roofOutline.name='rental-roof-outline';root.add(roofOutline);
 for(let i=0;i<9;i++)b(roofOutline,[.15,.16,.68],[-15.3+i*1.82,2.91,-1.69],oak);
 // Open cutaway roof outline and veranda deck.
 b(roofOutline,[16.5,.20,1.0],[-8,3.05,-14],oak);batchRigidParts(roofOutline,true);b(g,[.22,3.0,.22],[-15.9,1.5,-1.7],oak);b(g,[.22,3.0,.22],[-.2,1.5,-1.7],oak);
 b(g,[15,.17,5],[-8,.04,.5],oak);for(let i=0;i<30;i++)b(g,[.493,.025,4.9],[-15.25+i*.5,.14,.5],i%2?0xc3a17a:0xbf9a74);
 // Interior partition accents, cabinets, kitchen worktop and bath screen.
 b(g,[.14,2.5,4.7],[-10,1.35,-11.6],cream);b(g,[.14,2.5,3.2],[-4,1.35,-12.4],cream);
 for(const x of [-3.5,-2.6,-1.7]){b(g,[.82,.9,.68],[x,.59,-13.3],0x64665e);b(g,[.86,.09,.75],[x,1.08,-13.3],stone,softCube,'ceramic');b(g,[.76,.66,.025],[x,.62,-12.94],0x6f7068);b(g,[.27,.025,.035],[x,.85,-12.91],0xc4a36a,cube,'metal');b(g,[.86,.53,.42],[x,2.24,-13.65],0xa88761,softCube);b(g,[.83,.025,.34],[x,1.95,-13.62],0xf4db9d,softCube);}b(g,[2.68,.78,.035],[-2.6,1.52,-13.77],0xd4c9b9,softCube,'ceramic');

 for(const x of [-3.6,-2]){b(g,[.48,.10,.48],[x,.61,-8.8],oak,drum);b(g,[.08,.54,.08],[x,.30,-8.8],ink,drum);}
 // Separate sanitary areas: litter away from food, outdoor dog relief patch.
 const cat=RESORT_PET_ANCHORS.simba.toilet,dog=RESORT_PET_ANCHORS.verdell.toilet;
 b(g,[1.15,.09,.75],[cat.x,.165,cat.z],ink,softCube);
 b(g,[1.03,.04,.63],[cat.x,.23,cat.z],0xc8bc9e,softCube);
 for(const x of [-.545,.545])b(g,[.065,.14,.75],[cat.x+x,.225,cat.z],0xb6b9b1,softCube);
 for(const z of [-.345,.345])b(g,[1.04,.10,.055],[cat.x,.225,cat.z+z],0xb6b9b1,softCube);
 b(g,[.95,.022,.49],[cat.x,.14,cat.z+.65],0x778783,softCube);
 b(g,[1.55,.09,1.35],[dog.x,.035,dog.z],0x617c4d,softCube);
 for(const x of [-.73,.73])b(g,[.11,.12,1.40],[dog.x+x,.08,dog.z],oak,softCube);
 b(g,[1.50,.12,.10],[dog.x,.08,dog.z-.63],oak,softCube);
 for(let i=0;i<6;i++)b(g,[.11,.48,.11],[dog.x-.65+i*.26,.25,dog.z-.67],oak,softCube);
 b(g,[.30,.21,.045],[dog.x-.49,.57,dog.z-.72],cream,softCube);
 // Resort perimeter, planted islands and warm path lanterns.
 for(let i=0;i<20;i++){const x=-18+i*1.9;for(const z of [-16,16]){b(g,[.18,.72,.18],[x,.36,z],oak);b(g,[1.78,.09,.10],[x+.83,.60,z],oak);}}
 const plants=new PlantBatch();let seed=314;const treeScale=(x:number,z:number,scale:number)=>z>=14&&x>=3?scale*.47:scale;
 for(const [x,z] of RESORT_TREE_GROUPS[0]){growTree(plants,x,z,seed%3?'spruce':'birch',treeScale(x,z,.90+(seed%4)*.08),seed++,true);growShrub(plants,x+.45,0,z+.55,.85,.53,.85,0,seed++);}
 for(const [x,z] of [[-15,3],[-1,1],[6,11],[7,-9],[15,11]]){growFlowers(plants,x,0,z,1.3,.35,.65,0,seed++);}
 for(const [x,z] of RESORT_TREE_GROUPS[1]){growTree(plants,x,z,seed%2?'spruce':'birch',treeScale(x,z,.88+(seed%5)*.11),seed++,true);growShrub(plants,x+.75,0,z+.55,1.25,.62,.9,0,seed++);}
 for(const [x,z] of [[6,-8],[9,-7],[14,-7],[17,-5],[18,8],[12,10],[-18,3.8],[-17,8],[-11,14],[-5,14]]){growShrub(plants,x,0,z,1.15,.57,.8,0,seed++);growFlowers(plants,x-.42,0,z+.38,1.4,.33,.70,0,seed++);}
 for(const [x,z] of [[-19,-15],[-19,-10],[-19,-4],[-19,4],[-19,10],[-19,17],[-12,17],[-6,17],[0,17],[4,17],[10,17],[15,17],[20,17],[21,8],[21,-2],[21,-9],[20,-15],[12,-15]]){growTree(plants,x,z,seed%2?'spruce':'birch',treeScale(x,z,1.0+(seed%4)*.1),seed++,true);growShrub(plants,x-.45,0,z+.45,.85,.55,.8,0,seed++);}
 plants.attach(root,'Azure Shore planted landscaping');
 for(const [x,z] of RESORT_PATH_LIGHTS){b(g,[.13,.85,.13],[x,.43,z],ink);const glow=b(g,[.24,.20,.24],[x,.94,z],0xffe6ad,softCube);glow.material=new THREE.MeshStandardMaterial({color:0xffe6ad,emissive:0xffc475,emissiveIntensity:.75});r.materials.push(glow.material);}
 // Path stone stepping slabs, shoreline planting and low evening illumination.
 for(let i=0;i<7;i++)b(g,[.95,.045,.58],[4.35+i*.30,.02,-5.7+i*.75],stone,softCube);
 for(let i=0;i<8;i++)b(g,[.64,.045,.48],[7.2+i*.92,.015,-6.5+.25*Math.sin(i)],stone,softCube);
 for(let i=0;i<6;i++)b(g,[.84,.045,.64],[13.6,.02,8.0+i*.72],stone,softCube,'ceramic');
 for(let i=0;i<5;i++)b(g,[.64,.045,.84],[13.6+i*.63,.02,9.55],stone,softCube,'ceramic');
 const lightPool=painted(r,128,128,ctx=>{const grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,215,145,0.60)');grad.addColorStop(.38,'rgba(255,190,103,0.25)');grad.addColorStop(1,'rgba(255,180,90,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);});const poolMat=new THREE.MeshBasicMaterial({map:lightPool,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});r.materials.push(poolMat);for(const [x,y,z,size] of [[-13,.155,-11,3.1],[-7,.22,-9,4.8],[-8,.18,.4,5.1],[-13,.18,.6,3.2],[-15,.15,5,4.0],[-8,.55,6,3.2],[2.5,.15,-11,4.1],[4,.08,10,3.5],[11.5,.16,12,3.2],[18,.155,12,4.0],[-2.8,.14,-10,3.5],[-6,.14,-4.8,3.1],...RESORT_PATH_LIGHTS.map(([x,z])=>[x,.08,z,2.4])]){const p=new THREE.Mesh(new THREE.PlaneGeometry(size,size),poolMat);p.rotation.x=-Math.PI/2;p.position.set(x,y,z);root.add(p);}

 // Three distinct water surfaces use the existing world-space shader.
 const showerDrops=new THREE.Group();root.add(showerDrops);const dropMat=new THREE.MeshBasicMaterial({color:0xc9f0ff,transparent:true,opacity:.65,depthWrite:false});r.materials.push(dropMat);for(let i=0;i<24;i++){const m=new THREE.Mesh(cube,dropMat);m.scale.set(.012,.13,.012);m.visible=false;showerDrops.add(m);}
 const water:THREE.ShaderMaterial[]=[];
 const ripples=new THREE.Group();root.add(ripples);const rippleGeo=new THREE.RingGeometry(.90,1,40);rippleGeo.rotateX(-Math.PI/2);const rippleMats:THREE.MeshBasicMaterial[]=[];for(let i=0;i<8;i++){const m=new THREE.MeshBasicMaterial({color:0xc2f4ee,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});r.materials.push(m);rippleMats.push(m);const mesh=new THREE.Mesh(rippleGeo,m);mesh.visible=false;ripples.add(mesh);}const jets=new THREE.Group();root.add(jets);const jetMat=new THREE.MeshBasicMaterial({color:0xe1faf5,transparent:true,opacity:.57,depthWrite:false});r.materials.push(jetMat);for(let i=0;i<16;i++){const mesh=new THREE.Mesh(orb,jetMat);mesh.scale.setScalar(.024+(i%3)*.008);mesh.visible=false;jets.add(mesh);}
 function surface(kind:'home'|'jacuzzi'|'pond',w:number,d:number,x:number,z:number,y:number){const m=makeWater(kind);if(kind==='pond'){m.uniforms.shallow.value.set(.20,.59,.56);m.uniforms.deepColor.value.set(.018,.23,.32);m.uniforms.amplitude.value=.92;m.fragmentShader=m.fragmentShader.replace('pow(abs(sin(p.x*7.+a*.9)*sin(p.y*8.+b*.8)),3.)','pow(max(0.,sin(dot(p,vec2(4.3,2.1))+1.8*sin(dot(p,vec2(-1.7,2.6))+t*.46)+a*.7)),5.)*(.45+.55*sin(dot(p,vec2(.8,2.3))+b*.6)*sin(dot(p,vec2(.8,2.3))+b*.6))*.45');}else{m.uniforms.shallow.value.set(.29,.75,.80);m.uniforms.deepColor.value.set(.045,.38,.55);m.uniforms.indoor.value=0;}const mesh=new THREE.Mesh(kind==='pond'?lakeShape(new THREE.CircleGeometry(1,96),true):new THREE.PlaneGeometry(1,1),m);mesh.rotation.x=-Math.PI/2;mesh.scale.set(kind==='pond'?w/2:w,kind==='pond'?d/2:d,1);mesh.position.set(x,y,z);root.add(mesh);water.push(m);r.materials.push(m);}
 b(g,[9.5,.12,6.6],[0,.01,6],stone);b(g,[8.0,.16,5.0],[0,.08,6],0x8db5b8);b(g,[7.3,.10,4.3],[0,.10,6],blue);surface('home',RESORT_WATER.pool.width,RESORT_WATER.pool.depth,RESORT_WATER.pool.x,RESORT_WATER.pool.z,RESORT_WATER.pool.surface);
 for(const z of [3.70,8.30])b(g,[7.95,.12,.36],[0,.25,z],cream);for(const x of [-3.80,3.80])b(g,[.36,.12,4.55],[x,.25,6],cream);
 for(let i=0;i<3;i++)b(g,[1.42,.09,.38],[-2.70,.14+i*.03,4.65-i*.34],0xc2ded9);for(const x of [-3.24,-2.12]){b(g,[.055,.70,.055],[x,.56,3.60],0xa7bab9,drum);b(g,[.055,.055,.62],[x,.88,3.83],0xa7bab9);}
 // Lounger meshes belong to resortStation so taps select the actual activity.
 for(const x of [-2.75,4.85]){b(g,[.12,2.1,.12],[x,1.12,12.25],oak,drum);const canopy=b(g,[1.05,.20,1.05],[x,2.22,12.25],cream,drum);canopy.scale.set(1.05,.20,1.05);}

 b(g,[4.9,.14,4.9],[-8,.03,6],oak);
 b(g,[3.48,.14,3.48],[-8,.13,6],stone,softCube,'ceramic');
 for(const x of [-9.58,-6.42]){b(g,[.30,.62,3.42],[x,.44,6],0x70685d,softCube);b(g,[.37,.095,3.44],[x,.77,6],cream,softCube,'ceramic');}
 for(const z of [4.42,7.58]){b(g,[2.91,.62,.30],[-8,.44,z],0x70685d,softCube);b(g,[3.0,.095,.37],[-8,.77,z],cream,softCube,'ceramic');}
 b(g,[2.94,.075,2.94],[-8,.24,6],0x8db0b0,softCube,'ceramic');
 b(g,[2.60,.14,.64],[-8,.38,5.30],cream,softCube,'ceramic');
 b(g,[2.60,.13,.54],[-8,.34,6.70],cream,softCube,'ceramic');
 surface('jacuzzi',2.84,2.84,-8,6,RESORT_WATER.jacuzzi.surface);
 for(let i=0;i<6;i++)b(g,[.075,.025,.075],[-9.05+i*.42,.47,5.35],0x718886,drum,'metal');
 for(const x of [-9.32,-6.68])b(g,[.35,.07,.45],[x,.81,4.93],0x75837d,softCube,'fabric');
 b(g,[1.3,.17,.50],[-8,.17,8.36],oak,softCube);b(g,[1.3,.34,.45],[-8,.25,7.98],oak,softCube);b(g,[1.3,.51,.36],[-8,.34,7.67],oak,softCube);
 const lake=RESORT_WATER.lake;const shore=b(g,[lake.shoreX,.14,lake.shoreZ],[lake.x,.01,lake.z],0xdccda4,lakeShape(new THREE.CylinderGeometry(1,1,1,96),false));shore.scale.set(lake.shoreX,.14,lake.shoreZ);surface('pond',lake.width,lake.depth,lake.x,lake.z,lake.surface);
 for(let i=0;i<42;i++){const a=i*Math.PI/21;if(a>1.10&&a<2.05)continue;b(g,[.25+(i%4)*.11,.14+(i%3)*.07,.35],[lake.x+(lake.shoreX-.33)*lakeRadius(a)*Math.cos(a),.10,lake.z+(lake.shoreZ-.32)*lakeRadius(a)*Math.sin(a)],i%2?0xbdb6a1:stone,softCube).rotation.y=a;}
 const reeds=new PlantBatch();for(let i=0;i<32;i++){const a=i*Math.PI/16;if(a>1.10&&a<2.05)continue;const x=lake.x+(lake.shoreX-.17)*lakeRadius(a)*Math.cos(a),z=lake.z+(lake.shoreZ-.20)*lakeRadius(a)*Math.sin(a);for(let j=0;j<4;j++){reeds.stem(0x68845b,[x,0,z],[x+.06*j,.28+.10*j,z+.03*j],.012);reeds.blade(0x839d64,[x,.14,z],[.045,.27,.04],a,.50);}}reeds.attach(root,'Azure shoreline reeds');
 b(g,[2.8,.12,2.5],[lake.x,.12,6.2],oak);for(let i=0;i<8;i++)b(g,[2.76,.035,.27],[lake.x,.20,5.15+i*.30],oak);for(const x of [lake.x-1.28,lake.x+1.28])b(g,[.12,.62,.12],[x,.42,5.25],oak);
 batchRigidParts(g,true);
 const screenCanvas=typeof document==='undefined'?null:document.createElement('canvas');if(screenCanvas){screenCanvas.width=256;screenCanvas.height=144;}const ctx=screenCanvas?.getContext('2d')??null;const tex=ctx&&screenCanvas?new THREE.CanvasTexture(screenCanvas):null;if(tex){tex.colorSpace=THREE.SRGBColorSpace;r.textures.push(tex);}const screenMat=new THREE.MeshBasicMaterial({map:tex,color:tex?0xffffff:0x192b32});r.materials.push(screenMat);const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.84,1.48),screenMat);screen.position.set(-7,1.55,-9.66);root.add(screen);let lastFrame=-2;
 const waiter=marketCashier(r,{title:'Официант',color:0x344c50,shirt:0xf8efdf,animated:true});waiter.visible=false;root.add(waiter);const tray=new THREE.Group();tray.position.set(0,.96,.36);waiter.add(tray);b(tray,[.58,.04,.35],[0,0,0],ink,softCube);for(const x of [-.15,.15]){b(tray,[.22,.025,.22],[x,.035,0],cream,drum);b(tray,[.18,.075,.18],[x,.075,0],stone,softCube);}batchRigidParts(tray,true);
 const plates=new Map<string,THREE.Group>();for(const meal of Object.keys(RESORT_MEAL_DISHES) as ResortMeal[])for(const role of ['vlad','alina'] as const){const group=new THREE.Group();group.name='Served '+meal+' '+role;group.visible=false;group.position.set(-8+(role==='vlad'?-.80:.80),.872,.4);for(let i=0;i<3;i++){const dish=new THREE.Group();dish.position.set(i===0?0:i===1?-.30:.30,0,i===0?.12:-.22);selectIndoorDish(dish,RESORT_MEAL_DISHES[meal][i]);group.add(dish);}root.add(group);plates.set(meal+role,group);}
 const floatingTrays=new Map<string,THREE.Group>();for(const role of ['vlad','alina'] as const){const g=new THREE.Group(),f=RESORT_FLOAT_BREAKFAST;g.name='Floating breakfast '+role;g.position.set(RESORT_WATER.pool.x+(role==='vlad'?-1:1)*f.offset,RESORT_WATER.pool.surface+.045,f.trayZ);g.visible=false;root.add(g);b(g,[f.trayWidth,.095,f.trayDepth],[0,0,0],0xb58a5d,softCube,'wood');b(g,[f.trayWidth-.06,.018,f.trayDepth-.055],[0,.052,0],0xf1dfbe,softCube,'wood');for(const x of [-.365,.365])b(g,[.045,.075,.49],[x,.066,0],0xba986a,softCube,'wood');for(const z of [-.25,.25])b(g,[.70,.075,.035],[0,.066,z],0xba986a,softCube,'wood');for(const [id,x,z] of [['butterCroissant',-.16,-.02],['fruitSalad',.16,-.02]] as const){const plate=new THREE.Group();plate.position.set(x,.063,z);plate.scale.setScalar(.78);plate.add(ceramicPlate());const food=new THREE.Group();food.position.y=.032;selectIndoorDish(food,id);plate.add(food);g.add(plate);}for(const [id,x] of [['blackTeaCup',-.22],['orangeJuice',.20]] as const){const drink=new THREE.Group();drink.position.set(x,.065,.185);drink.scale.setScalar(.85);selectIndoorDish(drink,id);g.add(drink);}batchRigidParts(g,true);floatingTrays.set(role,g);}
 const skewers=new Map<ResortGrill,THREE.Group>();for(const [id,d] of Object.entries(RESORT_GRILL)){const group=new THREE.Group();group.position.set(-13,1.10,.6);if(isResortPremiumDish(id)){for(const x of [-.32,.32]){const dish=new THREE.Group();dish.position.set(x,.04,0);dish.scale.setScalar(1.7);selectIndoorDish(dish,`resortDish-${id}`);group.add(dish);if(id==='mussels'||id==='fondue'||id==='camembert')b(group,[.49,.045,.49],[x,.015,0],0x384043,drum,'metal');}}else for(let i=0;i<4;i++){const x=-.48+i*.30;b(group,[.025,.025,.70],[x,0,0],stone);for(let j=0;j<4;j++){const z=-.21+j*.14;b(group,[.14,.085,.11],[x,.045,z],d.color,softCube);b(group,[.11,.008,.018],[x,.090,z],0x644331);}}batchRigidParts(group,true);group.visible=false;root.add(group);skewers.set(id as ResortGrill,group);}
 // Two boards and one shared pedal catamaran, with separate moving rig and water wake.
 const craftDecks=new Map<string,THREE.Group>();
 const deck=(name:string,kind:'sup'|'cat',color:number)=>{
  const craft=new THREE.Group();craft.name=name;root.add(craft);
  if(kind==='sup'){
   b(craft,[.74,.135,2.38],[0,.068,0],cream,softCube);
   b(craft,[.67,.055,2.20],[0,.133,0],color,softCube);
   b(craft,[.53,.022,1.30],[0,.169,-.08],0x526560,softCube);
   for(let i=0;i<6;i++)b(craft,[.49,.008,.018],[0,.183,-.59+i*.19],0x9aa99e);
   b(craft,[.16,.038,.045],[0,.19,.09],ink,softCube);
   for(const z of [.77,.92])b(craft,[.42,.022,.035],[0,.169,z],ink,softCube);
   b(craft,[.045,.13,.22],[0,-.045,-.81],ink,softCube);
  }else{
   for(const x of [-.67,.67]){
    b(craft,[.56,.30,2.32],[x,.12,0],color,softCube);
    b(craft,[.53,.075,2.10],[x,.28,0],cream,softCube);
    b(craft,[.32,.08,.19],[x,.34,.82],ink,softCube);
   }
   b(craft,[1.55,.10,1.60],[0,.18,-.03],0xdedbd0,softCube);
   b(craft,[1.34,.10,.55],[0,.215,-.40],ink,softCube);
   for(const x of [-.43,.43]){
    b(craft,[.58,.16,.42],[x,.31,0],0x687d7a,softCube);
    b(craft,[.65,.105,.52],[x,RESORT_PEDAL.seatTop-.0525,0],0xa7bab2,softCube);
    b(craft,[.65,.40,.10],[x,RESORT_PEDAL.seatTop+.14,-.27],0xa7bab2,softCube);
    const crank=new THREE.Group();crank.name='crank';crank.position.set(x,RESORT_PEDAL.centerY,RESORT_PEDAL.centerZ);craft.add(crank);
    b(craft,[.095,.19,.095],[x,.265,RESORT_PEDAL.centerZ],0x718681,softCube);
    for(const side of [-1,1]){const pedal=new THREE.Group();pedal.name='pedal';pedal.position.set(side*.14,side*RESORT_PEDAL.radius,0);crank.add(pedal);b(pedal,[.19,.04,.20],[0,0,0],ink,softCube);for(let i=0;i<3;i++)b(pedal,[.155,.008,.015],[0,.024,-.06+i*.06],0x61706e,softCube);b(crank,[.035,RESORT_PEDAL.radius,.035],[side*.14,side*RESORT_PEDAL.radius*.5,0],0x9ca5a2,drum);}
   }
   b(craft,[.06,.21,.06],[0,.35,.28],ink,drum);b(craft,[.24,.04,.045],[0,.47,.28],ink,softCube);
   b(craft,[1.55,.06,.12],[0,.36,-.92],oak,softCube);
  }
  batchRigidParts(craft,true,true);craftDecks.set(name,craft);return craft;
 };
 deck('sup-vlad','sup',0x328c92);deck('sup-alina','sup',0xc18d79);deck('cat','cat',0x527e85);
 const wakeGeo=new THREE.RingGeometry(.72,.79,40),wakeMat=new THREE.MeshBasicMaterial({color:0xc2e6df,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});r.materials.push(wakeMat);
 const wakes=Array.from({length:3},()=>{const m=new THREE.Mesh(wakeGeo,wakeMat);m.rotation.x=-Math.PI/2;m.visible=false;root.add(m);return m;});
 const animateCrafts=(t:number)=>{
  const frames=(root.userData.resortCraftFrames??[]) as (ReturnType<typeof import('../shared/resort').resortCraftTimeline>&{role:'vlad'|'alina';paired:boolean})[];
  const active=frames.length>0,cat=frames.find(f=>f.kind==='resortCatamaran');
  for(const [name,craft] of craftDecks){
   const f=name==='cat'?cat:frames.find(f=>f.kind==='resortSup'&&name==='sup-'+f.role);
   craft.visible=!!f||!active;
   if(f){craft.position.set(f.x,f.y,f.z);craft.rotation.set(.018*Math.sin(f.phase*4),f.yaw,.025*Math.cos(f.phase*3));for(const child of craft.children)if(child.name==='crank'){child.rotation.x=f.pedalTime*4;for(const pedal of child.children)if(pedal.name==='pedal')pedal.rotation.x=-child.rotation.x;}}
   else if(!active){const lake=RESORT_WATER.lake,dx=name==='cat'?0:name==='sup-vlad'?-1.45:1.45;craft.position.set(lake.x+dx,lake.surface+.035,lake.z+3.62);craft.rotation.set(0,0,0);}
  }
  const visible=frames.filter(f=>f.kind==='resortSup'||f===cat);
  for(let i=0;i<wakes.length;i++){const f=visible[i],w=wakes[i];w.visible=!!f&&!f.walking;if(f){w.position.set(f.x-Math.sin(f.yaw)*.85,RESORT_WATER.lake.surface+.008,f.z-Math.cos(f.yaw)*.85);w.scale.set(1+.12*Math.sin(t*2),1.35,1);}}
 };
 animateCrafts(0);
 const steamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tint:{value:new THREE.Color(0xf8f5e9)}},vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 tint; varying vec3 n; varying vec3 v; void main(){float a=pow(max(0.,dot(normalize(n),normalize(v))),1.8)*.23;gl_FragColor=vec4(tint,a);}'});r.materials.push(steamMat);
 const steamGeo=new THREE.SphereGeometry(1,8,5),steamDummy=new THREE.Object3D();
 const steamGroups=(['sauna','tub'] as const).map(kind=>{const mesh=new THREE.InstancedMesh(steamGeo,steamMat,22);mesh.name='Wellness steam '+kind;mesh.visible=false;mesh.frustumCulled=false;root.add(mesh);return {kind,mesh};});
 let night=0,lastProgress=-1,from=0,lastKey='';return {animate:(t:number)=>{for(const [role,tray] of floatingTrays){tray.visible=!!root.userData.resortBreakfasts?.[role];if(tray.visible){const phase=t*1.35+(role==='vlad'?0:1.9);tray.position.y=RESORT_WATER.pool.surface+.045+.008*Math.sin(phase);tray.rotation.z=.012*Math.sin(phase);tray.rotation.x=.014*Math.cos(phase);}}staff.update(t,root.userData.resortMassages??{},root.userData.resortMassageKinds??{});root.userData.resortStaffQA=staff.snapshot();for(const role of ['vlad','alina'] as const){const fallback=root.getObjectByName('resort-massage-fallback-'+role);if(fallback){fallback.visible=!!root.userData.resortMassages?.[role]&&!staff.ready(role);if(fallback.visible){const motion=fallback.userData.motion;motion.head.rotation.x=.22;motion.arms.forEach((arm:THREE.Group,i:number)=>{arm.rotation.x=-.3+.10*Math.sin(t*2.7+i*Math.PI);});}}}water.forEach(m=>updateWater(m,t,night));animateCrafts(t);for(const role of ['vlad','alina'] as const){const whisk=root.getObjectByName('resort-whisk-'+role);if(whisk)whisk.visible=root.userData.resortWellness?.[role]!=='resortSauna';}const tub=root.getObjectByName("resort-tub-water") as THREE.Mesh<THREE.BufferGeometry,THREE.ShaderMaterial>|undefined;if(tub)updateWater(tub.material,t,night);const bath=root.getObjectByName('resort-indoor-bath-water') as THREE.Mesh<THREE.BufferGeometry,THREE.ShaderMaterial>|undefined;if(bath)updateWater(bath.material,t,0);for(const {kind,mesh} of steamGroups){const active=Object.values(root.userData.resortWellness??{}).includes(kind==="sauna"?"resortSauna":"resortTub");mesh.visible=active;if(!active)continue;const c=RESORT_WELLNESS[kind];for(let i=0;i<22;i++){const p=(t*.24+i*.137)%1,a=i*2.39996;steamDummy.position.set(c.x+Math.cos(a)*(.25+p*.65),.9+p*1.6,c.z+Math.sin(a)*(.25+p*.65));steamDummy.scale.set(.12+p*.36,.08+p*.23,.12+p*.36);steamDummy.updateMatrix();mesh.setMatrixAt(i,steamDummy.matrix);}mesh.instanceMatrix.needsUpdate=true;}const users=root.userData.resortWaterUsers as {x:number;z:number;y:number}[]|undefined;for(const [i,mesh] of ripples.children.entries()){const u=users?.[Math.floor(i/4)],p=(t*.69+i*.25)%1;mesh.visible=!!u;if(u){mesh.position.set(u.x,u.y+.008,u.z);mesh.scale.setScalar(.24+p*.73);rippleMats[i].opacity=.30*(1-p);}}const shower=Object.keys(root.userData.resortShowers??{}).length>0;for(const [i,m] of showerDrops.children.entries()){m.visible=shower;m.position.set(3.65+((i%5)-2)*.08,1.94-((t*2.7+i*.117)%1)*1.75,-12.5+(Math.floor(i/5)-2)*.07);}const active=!!root.userData.resortJacuzzi;for(const [i,mesh] of jets.children.entries()){const p=(t*1.1+i*.061)%1,a=i*Math.PI/8;mesh.visible=active;mesh.position.set(-8+Math.cos(a)*(.75+p*.24),RESORT_WATER.jacuzzi.surface+.006+p*.08,6+Math.sin(a)*(.75+p*.24));}const play=root.userData.resortMedia as {id:string;started:number;match?:ConsoleMatch}|undefined,media=resortMedia(play?.id),elapsed=play?Math.max(0,t-play.started):0,frame=media?Math.floor(elapsed*12):-1;if(ctx&&tex&&frame!==lastFrame){lastFrame=frame;if(media?.game)drawConsoleFrame(ctx,media.game,elapsed,play?.match);else if(media?.selection)drawNamedMedia(ctx,media.selection,elapsed);else{ctx.fillStyle='#192b32';ctx.fillRect(0,0,256,144);ctx.fillStyle='#c8e3dc';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('ЛАЗУРНЫЙ БЕРЕГ',128,61);ctx.font='12px sans-serif';ctx.fillText('NETFLIX  ·  NINTENDO',128,90);}tex.needsUpdate=true;}const service=root.userData.resortService as ReturnType<typeof resortService>;const key=service?.key??'';if(key!==lastKey){lastProgress=-1;lastKey=key;}if(service&&service.progress!==lastProgress){lastProgress=service.progress;from=t;}waiter.visible=!!service&&!service.served; if(waiter.visible&&service){const p=Math.min(.99,service.progress+Math.max(0,t-from)/12);const x=-14+5.25*p,z=3.25-1.9*p;waiter.position.set(x,.04+Math.abs(Math.sin(t*7))*.035,z);waiter.rotation.y=Math.PI/2+.35;const arms=waiter.userData.motion.arms as THREE.Group[];for(const arm of arms)arm.rotation.x=-.19;}
 for(const [id,group] of plates){group.visible=!!service?.served&&service.remaining.some(role=>id===service.meal+role);if(group.visible){const role=id.endsWith('vlad')?'vlad':'alina';group.children[0].visible=!root.userData.resortDining?.[role];}}const grilling=Object.values(root.userData.resortGrill??{});for(const [id,group] of skewers)group.visible=grilling.includes(id);},setNight:(n:boolean)=>{night=n?1:0;poolMat.opacity=n?.92:0;},dispose:staff.dispose};
}
export function resortStation(s:Station,r:Resources){
 const g=new THREE.Group(),b=kit();g.position.set(s.center.x,0,s.center.z);g.name=s.name;
 const f=s.action.kind==='resort'?s.action.facility:'exit';
 if(f==='lounger'){
  // Keep the existing three models at their original world coordinates.
  // World.trackStation registers these meshes with the shared lounger activity.
  for(const x of [-1.3,1.3,3.9]){
   b(g,[RESORT_LOUNGER_SEAT.width,.20,RESORT_LOUNGER_SEAT.length],[x,.24,0],oak,softCube);
   const mattress=b(g,[.88,.16,2.16],[x,.42,0],cream,softCube);mattress.name='resort-lounger-mattress';
   b(g,[.76,.018,.32],[x,.509,-.86],sage,softCube);
   for(let i=0;i<5;i++)b(g,[.74,.013,.012],[x,.505,-.35+i*.24],0xd4c9b8,softCube);
   for(const dx of [-.30,.30])b(g,[.08,.22,.08],[x+dx,.14,.65],ink);
  }
 }
 if(f==='cabana'||f==='massage'){
  const cabana=f==='cabana',w=cabana?3.0:4.7,d=cabana?2.65:3.65,h=2.65;
  b(g,[w,.12,d],[0,.01,0],0xc8b79c,softCube);
  for(const x of [-w*.47,w*.47])for(const z of [-d*.46,d*.46])b(g,[.12,h,.12],[x,h/2,z],oak);
  const roof=new THREE.Group();roof.name='resort-'+f+'-roof';g.add(roof);
  for(const z of [-d*.46,d*.46])b(roof,[w,.14,.13],[0,h-.05,z],oak);
  for(let i=0;i<11;i++){const x=-w*.46+i*w*.092;b(roof,[.10,.10,d],[x,h+.03,0],oak);}
  // Open front and restrained fabric canopy keep both guests visible to the camera.
  b(roof,[w-.15,.035,d*.62],[0,h-.12,-d*.13],cream,softCube,'fabric');
  for(const x of [-w*.46,w*.46])for(let i=0;i<5;i++)b(g,[.045,2.18,.16],[x,1.46,-d*.40+i*.15],0xe9e1d4,softCube,'fabric');
  batchRigidParts(roof,true);
  if(cabana){
   b(g,[2.48,.28,2.30],[0,.26,0],oak,softCube);
   const mattress=b(g,[RESORT_CABANA.width,.20,RESORT_CABANA.length],[0,.50,0],cream,softCube,'fabric');mattress.name='resort-cabana-mattress';
   for(const x of [-.59,.59])b(g,[1.02,.022,.32],[x,.611,-.88],0xa6c0b9,softCube,'fabric');
   b(g,[.022,.008,2.1],[0,.604,0],0xc7b8a2);
   for(const x of [-1.22,1.22])b(g,[.16,.19,2.23],[x,.49,0],oak,softCube);
   for(const x of [-1.40,1.40]){b(g,[.38,.50,.42],[x,.31,.89],oak,softCube);b(g,[.40,.07,.45],[x,.59,.89],stone,softCube);b(g,[.18,.025,.17],[x,.64,.89],0xc3b7a3,drum,'ceramic');b(g,[.10,.15,.10],[x,.72,.89],0x9caea3,drum,'ceramic');}
  }else{
   for(const side of [-1,1]){const x=side*RESORT_MASSAGE_TABLE.offset;
    for(const dx of [-.33,.33])for(const z of [-.78,.78])b(g,[.09,.66,.09],[x+dx,.33,z],oak);
    b(g,[.90,.13,2.12],[x,.66,0],oak,softCube);
    const mattress=b(g,[.83,.13,2.04],[x,.76,0],cream,softCube,'fabric');mattress.name='resort-massage-mattress-'+(side<0?'vlad':'alina');
    b(g,[.70,.045,.29],[x,.84,-.848],0xe9f1e8,softCube,'fabric');
    const fallback=marketCashier(r,{title:'Массажист',color:0x52847c,shirt:0xf5ebda,animated:true});fallback.name='resort-massage-fallback-'+(side<0?'vlad':'alina');fallback.position.set(x+side*.65,0,-.18);fallback.rotation.y=side<0?Math.PI/2:-Math.PI/2;fallback.visible=false;g.add(fallback);
   }
   b(g,[.44,.68,.58],[0,.34,-1.27],oak,softCube);b(g,[.52,.07,.64],[0,.72,-1.27],stone,softCube);
   for(let i=0;i<5;i++)b(g,[.085,.14,.085],[-.18+i*.085,.83,-1.27],i%2?0xa9b8a3:0x927d55,drum,'ceramic');
   for(let i=0;i<5;i++)b(g,[.085,.045,.065],[-.18+i*.085,.78,-1.08],0x414948,orb);
  }
 }
 if(f==='bar'){b(g,[4.3,.14,3.8],[0,.06,0],stone);// Rear canopy only: the open serving side preserves the isometric view of guests and the adjacent dog relief area.
 b(g,[4.4,.15,1.35],[0,2.65,-1.62],oak);for(let i=0;i<9;i++)b(g,[.10,.10,.46],[-1.95+i*.48,2.57,-.80],oak);for(const x of [-2,2])b(g,[.15,2.65,.15],[x,1.32,-1.7],ink);for(let i=0;i<3;i++){b(g,[3.0,.07,.45],[0,1.20+i*.42,-1.55],oak);for(let j=0;j<8;j++){const x=-1.24+j*.35,y=1.38+i*.42;b(g,[.16,.27,.15],[x,y,-1.55],[0x54765d,0x805241,0x9d8b63,0x476879][(i+j)%4],drum);b(g,[.065,.085,.065],[x,y+.16,-1.55],ink,drum);}}}
 if(f==='reception'||f==='bar'){b(g,[s.width,.98,s.depth],[0,.49,0],oak);b(g,[s.width+.12,.09,s.depth+.12],[0,1.04,0],stone);for(let i=0;i<7;i++)b(g,[.12,.29,.12],[-.9+i*.30,1.23,-.12],[0x698a68,0x966b4c,0x4e7893][i%3],drum);}
 if(f==='pets'){
  // Two individual smart feeders with visibly filled reservoirs and matching water dishes.
  for(const [i,x] of [-.60,.60].entries()){
   b(g,[.98,.11,.76],[x,.17,-.17],i?0xbcb2a0:oak,softCube);
   b(g,[.82,.09,.59],[x,.23,-.17],cream,softCube);
   b(g,[.78,.11,.12],[x,.30,-.47],i?0x9ca9a2:0xbba78e,softCube);
   const fx=x-.18;
   b(g,[.37,.105,.48],[fx,.19,.53],ink,softCube);
   b(g,[.33,.34,.29],[fx,.36,.15],cream,softCube);
   b(g,[.285,.17,.275],[fx,.585,.15],0xc3b69a,softCube);
   b(g,[.275,.038,.270],[fx,.69,.15],ink,softCube);
   b(g,[.11,.12,.021],[fx,.38,.311],0x384746,softCube);
   b(g,[.075,.035,.024],[fx,.41,.323],0x8acbb4,softCube);
   b(g,[.28,.070,.26],[fx,.20,.63],0x606d70,drum);
   b(g,[.24,.020,.23],[fx,.239,.63],0xa68054,drum);
   for(let j=0;j<7;j++){const a=j*2.39996; b(g,[.035,.023,.032],[fx+Math.cos(a)*.075,.256,.63+Math.sin(a)*.075],j%2?0x866344:0xb08b60,softCube);}
   b(g,[.29,.085,.29],[x+.22,.19,.54],blue,drum);b(g,[.25,.012,.25],[x+.22,.238,.54],0xa4d4d7,drum);
   b(g,[.08,.04,.04],[fx,.718,.15],i?0xc28a6e:0x659387,softCube);
  }
  const toy=b(g,[.18,.18,.18],[-.92,.25,-.54],0xb87050,orb);toy.rotation.y=.6;
  b(g,[.30,.07,.29],[.93,.16,-.54],oak,softCube);b(g,[.14,.66,.14],[.93,.51,-.54],0xc7b48e,drum);
  for(let i=0;i<8;i++)b(g,[.15,.016,.15],[.93,.25+i*.065,-.54],0xa99570,drum);
 }
 if(f==='bed'){b(g,[2.8,.38,2.65],[0,.28,0],oak,softCube);b(g,[2.66,.25,2.5],[0,.60,0],cream,softCube);b(g,[2.7,.14,1.82],[0,.80,.29],sage,softCube);for(const x of [-.65,.65])b(g,[.95,.18,.52],[x,.81,-.83],cream,softCube);b(g,[2.9,1.18,.15],[0,.74,-1.35],oak,softCube);}
 if(f==='media'){b(g,[3.3,.52,.62],[0,.26,-.8],oak);b(g,[3.02,1.65,.13],[0,1.55,-.77],0x19262d,softCube);b(g,[2.85,1.49,.02],[0,1.55,-.68],0x466678);const console=buildConsoleModel('console-switch2');console.position.set(.9,.53,-.72);console.scale.setScalar(1.35);g.add(console);b(g,[3.2,.35,1.02],[0,.29,1.1],cream,softCube);b(g,[3.2,.53,.26],[0,.67,1.58],sage,softCube);for(const x of [-1.4,1.4])b(g,[.33,.55,.95],[x,.52,1.1],cream,softCube);}
 if(f==='terrace'){b(g,[2.8,.10,1.25],[0,.80,0],0xefe9dd,softCube);b(g,[2.68,.045,1.15],[0,.735,0],0x70685d,softCube);for(const x of [-1.05,1.05])b(g,[.20,.73,.85],[x,.37,0],ink,softCube);for(const x of [-.8,.8])for(const z of [-1.12,1.12]){b(g,[.67,.12,.65],[x,.45,z],0xc0ad95,softCube);b(g,[.67,.49,.15],[x,.71,z+Math.sign(z)*.30],0xc0ad95,softCube);for(const dx of [-.22,.22])b(g,[.06,.45,.06],[x+dx,.22,z],oak);}for(const x of [-.8,.8]){b(g,[.34,.025,.34],[x,.868,-.28],0xddd2bb,drum,'ceramic');b(g,[.26,.012,.26],[x,.888,-.28],cream,drum,'ceramic');for(const dx of [-.25,.25])b(g,[.025,.018,.20],[x+dx,.868,.10],0x9caeaa,softCube);b(g,[.11,.16,.11],[x+.3,.93,-.2],blue,drum);}b(g,[.17,.23,.17],[0,.98,-.38],0x657871,drum,'ceramic');b(g,[.35,.012,1.10],[0,.857,0],0xbfae92,softCube,'fabric');for(let i=0;i<5;i++){const a=i*2.4;b(g,[.04,.21,.07],[Math.cos(a)*.08,1.20,-.38+Math.sin(a)*.08],0x8c9c69,softCube);}}
 if(f==='dining'){
  b(g,[2.2,.085,1.12],[0,.77,0],0xe7ded0,softCube,'ceramic');b(g,[.52,.012,.98],[0,.819,0],0xb2a28a,softCube,'fabric');
  for(const x of [-.78,.78])b(g,[.18,.72,.72],[x,.38,0],0x62584d,softCube);
  for(const x of [-.65,.65])for(const z of [-.86,.86]){b(g,[.59,.12,.58],[x,.45,z],0xada091,softCube,'fabric');b(g,[.59,.49,.15],[x,.71,z+Math.sign(z)*.24],0xada091,softCube,'fabric');for(const dx of [-.21,.21])for(const dz of [-.21,.21])b(g,[.052,.40,.052],[x+dx,.23,z+dz],ink);}
  b(g,[.19,.25,.19],[0,.94,0],0x5b7467,drum);for(let i=0;i<5;i++){const a=i*2.4;b(g,[.045,.22,.07],[Math.cos(a)*.08,1.14,Math.sin(a)*.08],0x879a68,softCube);}
 }
 if(f==='sauna'){
  b(g,[4.3,.16,3.9],[0,.05,0],0x9b7754);
  for(let i=0;i<22;i++){const x=-2.03+i*.19;b(g,[.18,2.5,.15],[x,1.37,-1.85],i%3?oak:0x906e4b);}
  for(const x of [-2.04,2.04])for(let i=0;i<17;i++)b(g,[.14,2.5,.19],[x,1.37,-1.73+i*.20],oak);
  b(g,[4.4,.15,.65],[0,2.69,-1.61],ink);for(const x of [-1.65,1.65])b(g,[.82,.13,.18],[x,2.62,1.76],oak);
  for(const x of [-2.04,2.04])b(g,[.16,2.52,.16],[x,1.37,1.76],ink);b(g,[.68,2.48,.13],[-1.64,1.36,1.76],oak);b(g,[.68,2.48,.13],[1.64,1.36,1.76],oak);b(g,[.11,2.52,.13],[-1.25,1.37,1.76],ink);b(g,[.11,2.52,.13],[1.25,1.37,1.76],ink);// Open camera-facing lintel, consistent with the cottage cutaway.
  for(const x of [-1.52,1.52]){b(g,[.16,.045,.08],[x,1.86,1.66],0xbca16b);b(g,[.32,.56,.11],[x,1.52,1.60],cream,softCube);}
  for(let i=0;i<18;i++){const x=-1.74+i*.20;b(g,[.18,.10,.79],[x,.62,-.85],0xc69b69,softCube);b(g,[.18,.10,.42],[x,.34,.03],oak);b(g,[.18,.43,.06],[x,.98,-1.23],oak);}
  b(g,[.65,.69,.65],[1.30,.45,.95],0x41494a,softCube);b(g,[.16,2.1,.16],[1.30,1.76,.95],0x535b59,drum);
  for(let i=0;i<11;i++){const a=i*2.4;b(g,[.16,.11,.14],[1.30+Math.cos(a)*.21,.85+(i%3)*.035,.95+Math.sin(a)*.21],0x666762,softCube);}
  b(g,[.34,.27,.34],[-1.28,.25,.97],oak,drum);for(const y of [.17,.34])b(g,[.35,.035,.35],[-1.28,y,.97],ink,drum,'metal');b(g,[.29,.018,.29],[-1.28,.392,.97],0x769ca1,drum,'ceramic');b(g,[.038,.43,.038],[-1.23,.54,.97],oak,drum);b(g,[.12,.065,.12],[-1.23,.75,.97],oak,orb);
  // Bench supports, wooden foot grate and two bundled birch whisks.
  for(const x of [-1.55,0,1.55]){b(g,[.12,.48,.12],[x,.32,-1.08],oak);b(g,[.12,.23,.12],[x,.21,.03],oak);}
  for(let i=0;i<8;i++)b(g,[.065,.035,.43],[-.42+i*.12,.16,.87],0xc39c70,softCube);
  for(const [x,z] of [[-.43,-1.17],[.12,-1.17]]){const whisk=new THREE.Group();whisk.name=x<0?'resort-whisk-vlad':'resort-whisk-alina';whisk.position.set(x,.71,z);whisk.rotation.y=.25+x;g.add(whisk);b(whisk,[.055,.045,.30],[0,0,.13],0x8a6743,softCube);for(let i=0;i<7;i++){const a=(i-3)*.14;const stem=b(whisk,[.018,.027,.30],[a*.25,.015,-.09],0x8d754b,softCube);stem.rotation.y=a;for(let j=0;j<3;j++){const leaf=b(whisk,[.105,.025,.145],[a*(.17+j*.12),.04+j*.012,-.075-j*.075],i%2?0x607a42:0x829852,orb);leaf.rotation.y=a;}}b(whisk,[.063,.054,.035],[0,.008,.075],0xc9ae82,softCube);}
  b(g,[1.15,.095,.15],[0,2.15,-1.72],0xffda92,softCube);b(g,[1.24,.055,.20],[0,2.23,-1.72],oak);for(const x of [-.54,-.27,0,.27,.54])b(g,[.042,.13,.06],[x,2.15,-1.60],0xb0875a);b(g,[.21,.25,.045],[1.40,1.79,-1.70],0x554737,softCube);b(g,[.15,.19,.012],[1.40,1.79,-1.67],cream,softCube);const needle=b(g,[.014,.083,.012],[1.40,1.79,-1.66],0xb66a4d,softCube);needle.rotation.z=-.66;b(g,[.44,.07,.29],[-1.40,.707,-.85],0xded1b7,softCube,'fabric');b(g,[.34,.07,.23],[-1.40,.777,-.85],cream,softCube,'fabric');
 }
 if(f==='tub'){
  b(g,[4.4,.15,4.4],[0,.035,0],oak);for(let i=0;i<22;i++)b(g,[.194,.025,4.35],[-2.10+i*.20,.125,0],i%2?0xa88155:0xb18a60);
  // Octagonal steel vessel with real open cavity and two integrated underwater seats.
  const sides=12,rad=1.38;
  b(g,[2.35,.17,2.35],[0,.23,0],ink,drum);
  for(let i=0;i<sides;i++){const a=i*2*Math.PI/sides,m=a+Math.PI/sides;const x=Math.sin(m)*rad,z=Math.cos(m)*rad;
   const panel=b(g,[.74,.72,.115],[x,.64,z],0x434b4c,softCube,'metal');panel.rotation.y=m;
   const rim=b(g,[.77,.12,.20],[x,.99,z],0xb58a5c,softCube);rim.rotation.y=m;
   const liner=b(g,[.68,.56,.035],[Math.sin(m)*1.30,.65,Math.cos(m)*1.30],0x8e9997,cube,'metal');liner.rotation.y=m;
  }
  const waterMat=makeWater('jacuzzi');waterMat.uniforms.shallow.value.set(.31,.47,.47);waterMat.uniforms.deepColor.value.set(.05,.20,.25);r.materials.push(waterMat);
  const surface=new THREE.Mesh(new THREE.CircleGeometry(1.27,48),waterMat);surface.rotation.x=-Math.PI/2;surface.position.y=.87;surface.name='resort-tub-water';g.add(surface);
  for(const x of [-.56,.56])b(g,[.62,.12,.66],[x,.44,-.43],oak,softCube);
  for(let i=0;i<12;i++){const a=i*2.39996,rr=.35+(i%4)*.22;const cx=Math.cos(a)*rr,cz=Math.sin(a)*rr;const slice=b(g,[.145,.017,.145],[cx,.884,cz],i%3?0xe9ca83:0xf0bb8f,drum);slice.rotation.y=a;b(g,[.118,.009,.118],[cx,.896,cz],i%3?0xe8c25d:0xc97773,drum);}
  b(g,[.85,.22,.43],[0,.20,1.82],oak,softCube);b(g,[.85,.42,.33],[0,.29,1.49],oak,softCube);
  b(g,[.58,.65,.58],[1.53,.48,-1.28],ink,softCube);b(g,[.19,2.45,.19],[1.53,1.72,-1.28],0x747f7e,drum,'metal');b(g,[.32,.08,.32],[1.53,2.98,-1.28],ink,drum);
  for(const x of [-2.07,2.07])for(const z of [-2.07,2.07])b(g,[.13,.95,.13],[x,.59,z],oak);
  for(const x of [-2.07,2.07])for(const y of [.60,1.04])b(g,[.07,.08,4.1],[x,y,0],y>.9?oak:ink);
  b(g,[4.13,.09,.13],[0,1.04,-2.07],oak);b(g,[.58,.075,.56],[-1.68,.64,1.39],0x625e56,softCube);for(const x of [-1.88,-1.48])b(g,[.055,.52,.055],[x,.36,1.39],ink);b(g,[.36,.055,.27],[-1.68,.70,1.39],cream,softCube);
 }
 if(f==='swing'){
  for(const x of [-1.22,1.22])for(const z of [-.68,.68]){const beam=b(g,[.11,2.3,.12],[x,1.09,z*.59],ink);beam.rotation.x=-Math.sign(z)*.26;}
  b(g,[2.72,.14,.15],[0,2.19,0],oak,softCube);
  const pivot=new THREE.Group();pivot.name='resort-swing-pivot';pivot.position.y=2.14;g.add(pivot);
  for(const x of [-.99,.99])for(const z of [-.28,.28])b(pivot,[.034,1.53,.034],[x,-.80,z],ink,drum);
  b(pivot,[2.14,.12,.65],[0,-1.64,0],oak,softCube);b(pivot,[2.02,.12,.60],[0,-1.56,0],cream,softCube);b(pivot,[2.05,.48,.13],[0,-1.34,-.30],sage,softCube);
 }
 if(f==='grill'){b(g,[1.45,.48,.75],[0,.8,0],ink,softCube);for(const x of [-.58,.58])b(g,[.09,.77,.09],[x,.39,0],ink);for(let i=0;i<10;i++)b(g,[.035,.035,.68],[-.62+i*.14,1.06,0],stone);b(g,[.65,.07,.74],[1.05,1.03,0],oak);}
 if(f==='toilet'){b(g,[.40,.43,.48],[0,.265,-.04],cream,softCube);b(g,[.48,.16,.59],[0,.49,.055],cream,softCube);const rim=new THREE.RingGeometry(.63,1,40);rim.rotateX(-Math.PI/2);b(g,[.255,1,.31],[0,.585,.075],cream,rim);b(g,[.29,.018,.37],[0,.515,.075],0xa6c8c9,softCube);b(g,[.53,.61,.25],[0,.72,-.34],cream,softCube);b(g,[.16,.025,.08],[0,1.04,-.34],0x8caaa9);}
 if(f==='shower'){b(g,[1.54,.12,1.54],[0,.07,0],cream,softCube);b(g,[1.38,.025,1.38],[0,.14,0],0x8caaa9);const glass=new THREE.MeshStandardMaterial({color:0xc2e7ec,transparent:true,opacity:.23,depthWrite:false});r.materials.push(glass);for(const x of [-.72,.72]){const p=new THREE.Mesh(cube,glass);p.scale.set(.045,1.93,1.48);p.position.set(x,1.12,0);g.add(p);b(g,[.045,2.05,.045],[x,1.1,-.72],ink);}b(g,[.07,1.85,.07],[0,1.13,-.64],0xa0b9ba,drum);b(g,[.07,.07,.48],[0,2.04,-.42],0xa0b9ba);b(g,[.40,.045,.40],[0,2.02,-.20],0xc4a36a,drum);b(g,[.38,.025,.38],[0,1.99,-.20],ink,drum);b(g,[.23,.20,.045],[.38,1.17,-.65],0xc4a36a,softCube);b(g,[.08,.12,.07],[.38,1.18,-.60],ink,drum);b(g,[1.46,.045,.045],[0,2.09,.70],0xc4a36a);b(g,[.045,1.98,.045],[.70,1.12,.70],0xc4a36a);const back=new THREE.Mesh(cube,glass);back.scale.set(1.40,1.93,.035);back.position.set(0,1.12,-.72);g.add(back);const doorPane=new THREE.Mesh(cube,glass);doorPane.scale.set(.55,1.93,.035);doorPane.position.set(-.44,1.12,.70);g.add(doorPane);b(g,[.035,1.96,.035],[-.16,1.12,.70],0xc4a36a);b(g,[.035,.25,.07],[-.23,1.11,.74],0xc4a36a,softCube);for(const x of [-.60,.60])b(g,[.04,.04,1.42],[x,.16,0],ink);b(g,[.36,.018,.65],[0,.162,.26],0xc6d8d1,softCube);b(g,[.29,.07,.17],[-.50,1.10,-.62],oak);b(g,[.06,.17,.06],[-.50,1.22,-.62],cream,drum);}
 if(f==='indoorBath'){
  // Freestanding hydromassage bath: hollow shell, actual seat, inset water and brass fittings.
  b(g,[2.12,.16,1.38],[0,.12,0],stone,softCube);
  b(g,[1.94,.18,1.18],[0,.25,0],cream,softCube);
  for(const x of [-.92,.92])b(g,[.25,.42,1.24],[x,.44,0],cream,softCube);
  for(const z of [-.54,.54])b(g,[1.70,.42,.24],[0,.44,z],cream,softCube);
  const bathWater=makeWater('jacuzzi');bathWater.uniforms.shallow.value.set(.31,.60,.59);bathWater.uniforms.deepColor.value.set(.08,.30,.34);r.materials.push(bathWater);const bathSurface=new THREE.Mesh(new THREE.PlaneGeometry(1.59,.84),bathWater);bathSurface.name='resort-indoor-bath-water';bathSurface.rotation.x=-Math.PI/2;bathSurface.position.y=.56;g.add(bathSurface);
  b(g,[.56,.075,.46],[-.44,.27,0],cream,softCube,'ceramic');
  b(g,[.14,.14,.48],[-.92,.62,0],0x7d8881,softCube,'fabric');
  for(let i=0;i<5;i++)for(const z of [-.43,.43])b(g,[.055,.052,.022],[-.60+i*.30,.49,z],0x9ca9a6,drum);
  b(g,[.065,.36,.065],[.76,.69,-.38],0xc09a59,drum);
  b(g,[.065,.065,.30],[.76,.84,-.23],0xc09a59,softCube);
  b(g,[.22,.04,.16],[.73,.63,.36],0xb29b73,softCube);
 }
 if(f==='bath'){b(g,[1.25,.75,.62],[0,.49,0],0x65655d,softCube);b(g,[1.3,.12,.68],[0,.90,0],0xe8e1d5,softCube);b(g,[.62,.055,.40],[0,.964,.06],0xb3b6b0,softCube);b(g,[.07,.23,.07],[0,1.10,-.18],0xc4a36a,drum);b(g,[.83,.80,.06],[0,1.65,-.31],0xc0d0cc,softCube);}
 if(f==='kitchen'){b(g,[2.65,.83,1.02],[0,.48,0],0x595b56,softCube);b(g,[2.80,.10,1.20],[0,.98,0],0xe8e1d5,softCube);for(let i=0;i<3;i++){const x=-.85+i*.85;b(g,[.79,.65,.028],[x,.52,.52],0x696b64);b(g,[.40,.028,.04],[x,.78,.55],0xc6aa76);}b(g,[.73,.42,.045],[-.83,.47,-.53],ink,softCube);b(g,[.61,.26,.025],[-.83,.48,-.56],0x252e2f);b(g,[.68,.04,.05],[-.83,.71,-.58],0xa6a7a1);b(g,[.58,.018,.50],[-.78,1.035,0],ink,softCube);for(const x of [-.96,-.60])for(const z of [-.13,.13])b(g,[.16,.009,.16],[x,1.05,z],0x677170,drum);b(g,[.55,.032,.38],[.72,1.055,-.05],0xb18a61,softCube);b(g,[.23,.045,.16],[.73,1.094,-.05],0xe8dfce,softCube);b(g,[.25,.012,.055],[.60,1.087,.14],0xb7c2bf,softCube);b(g,[.11,.025,.052],[.42,1.087,.14],ink,softCube);b(g,[.24,.14,.24],[-.78,1.12,-.12],0x586766,drum,'metal');b(g,[.27,.023,.27],[-.78,1.202,-.12],0x879a97,drum,'metal');b(g,[.07,.034,.07],[-.78,1.23,-.12],ink,drum);for(const dx of [-.17,.17])b(g,[.11,.035,.05],[-.78+dx,1.16,-.12],ink,softCube);for(const [x,z] of [[.28,-.38],[.43,-.38]]){b(g,[.12,.18,.12],[x,1.12,z],cream,drum,'ceramic');b(g,[.12,.025,.12],[x,1.22,z],oak,drum);}b(g,[.15,.22,.15],[1.14,1.14,-.38],0x718880,drum,'ceramic');b(g,[.11,.16,.11],[1.14,1.30,-.38],0x879a68,softCube);}
 if(f==='exit'){for(const x of [-1.4,1.4])b(g,[.22,2.8,.22],[x,1.4,0],oak);b(g,[3.1,.42,.24],[0,2.72,0],ink);}
 if(f==='pool'||f==='lake'||f==='jacuzzi'){b(g,[.32,.08,.32],[0,.08,s.depth/2+.1],cream);}
 if(f==='swing'){const pivot=g.getObjectByName('resort-swing-pivot');if(pivot)batchRigidParts(pivot,true);}batchRigidParts(g,true,true);return g;
}
