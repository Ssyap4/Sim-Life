import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { cube, drum, finish, orb, softCube } from './ArtKit';
import { NEIGHBORS } from '../shared/neighbors';
import {contactProfile,type CloseContactId} from '../shared/closeContacts125';

export interface NeighborRig {
  root:THREE.Group;
  leftArm:THREE.Bone; rightArm:THREE.Bone;
  leftLeg:THREE.Bone; rightLeg:THREE.Bone;
  torso:THREE.Bone; head:THREE.Bone;
  leftElbow:THREE.Bone; rightElbow:THREE.Bone;
  leftKnee:THREE.Bone; rightKnee:THREE.Bone;
  leftFoot:THREE.Bone; rightFoot:THREE.Bone;
  phone:THREE.Mesh; wateringCan:THREE.Group; cup:THREE.Group; guestGlass:THREE.Group; guestPlate:THREE.Group; guestFork:THREE.Group;guestBrush:THREE.Group;guestFeedScoop:THREE.Group;rightWrist:THREE.Bone;
  book:THREE.Group; tongs:THREE.Group; trowel:THREE.Group; basket:THREE.Group;
  letter:THREE.Mesh; marketBag:THREE.Group; tote:THREE.Group;
  face:THREE.SkinnedMesh;
  materials:THREE.MeshStandardMaterial[];
}

const guestGlassShell144=new THREE.MeshStandardMaterial({color:0xd9eef0,transparent:true,opacity:.27,depthWrite:false,roughness:.22});
function detail(parent:THREE.Object3D,geometry:THREE.BufferGeometry,color:number,
  dimensions:readonly [number,number,number],position:readonly [number,number,number]) {
  const mesh=new THREE.Mesh(geometry,finish(color));
  mesh.scale.set(...dimensions);mesh.position.set(...position);parent.add(mesh);
  mesh.visible=true;
  return mesh;
}

export function createNeighborModel(asset:GLTF,index:number,contact?:CloseContactId):NeighborRig {
  const {scene}=asset;
  const identity=scene.getObjectByName('Resident')?.userData;
  if(contact&&contact!=='alinaMom'){
    if(identity?.closeContactId!==contact||identity.eyewear!==false)throw new Error('Close contact GLB identity mismatch');
  }else if(identity?.neighborIndex!==index)throw new Error('Neighbor GLB identity mismatch');
  const joint=(name:string)=>{
    const found=scene.getObjectByName(name);
    if(!(found instanceof THREE.Bone))throw new Error('Missing neighbor bone '+name);
    return found;
  };
  const skins=scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
  const face=skins.find(mesh=>mesh.morphTargetDictionary?.CloseLids!==undefined);
  if(!face||!skins[0].skeleton||skins.some(mesh=>mesh.skeleton!==skins[0].skeleton))throw new Error('Invalid neighbor skin');
  const root=new THREE.Group();
  root.name=contact?contactProfile(contact).name:NEIGHBORS[index].name;
  root.add(scene);
  const hands=[joint('WristL'),joint('WristR')] as const;
  const phone=detail(hands[1],cube,0x354446,[.058,.109,.013],[.017,-.067,.051]);
  const letter=detail(hands[1],cube,0xe9dbc5,[.107,.073,.011],[.024,-.049,.083]);
  const wateringCan=new THREE.Group();
  wateringCan.position.set(.017,-.117,.051);hands[1].add(wateringCan);
  detail(wateringCan,drum,0x829886,[.089,.103,.093],[0,-.043,0]);
  detail(wateringCan,drum,0x829886,[.021,.121,.021],[.089,-.021,.04]).rotation.z=1.03;
  detail(wateringCan,orb,0xd2d9b9,[.041,.022,.041],[.148,.012,.04]);
  const cup=new THREE.Group();
  cup.position.set(.02,-.075,.055);hands[1].add(cup);
  detail(cup,drum,0xe9d7b9,[.043,.062,.043],[0,.022,0]);
  detail(cup,orb,0xb99374,[.020,.021,.015],[.037,.025,0]);
  detail(cup,drum,0x65402b,[.037,.002,.037],[0,.053,0]).name='Guest cup liquid';
  const guestGlass=new THREE.Group();guestGlass.position.set(.02,-.075,.055);hands[1].add(guestGlass);guestGlass.visible=false;
  const glassShell=detail(guestGlass,drum,0xd1d9d6,[.043,.096,.043],[0,.034,0]);glassShell.material=guestGlassShell144;glassShell.renderOrder=2;
  detail(guestGlass,drum,0xad7550,[.040,.054,.040],[0,.020,0]).name='Guest drink liquid';
  const guestPlate=new THREE.Group();guestPlate.position.set(-.018,-.075,.045);hands[0].add(guestPlate);guestPlate.visible=false;
  detail(guestPlate,drum,0xe8e5df,[.115,.012,.115],[0,.015,0]);
  detail(guestPlate,orb,0xbd9861,[.078,.024,.067],[.01,.032,0]);
  detail(guestPlate,orb,0x6b8c43,[.033,.018,.028],[-.04,.034,.014]);
  const guestFork=new THREE.Group();guestFork.position.set(.01,-.06,.04);hands[1].add(guestFork);guestFork.visible=false;
  detail(guestFork,cube,0xb7bdc1,[.009,.095,.009],[0,-.021,0]);
  detail(guestFork,cube,0xb7bdc1,[.018,.027,.005],[0,-.078,0]);
  const guestBrush=new THREE.Group();guestBrush.position.set(.012,-.072,.035);hands[1].add(guestBrush);guestBrush.visible=false;
  if(contact==='alinaMom'){detail(guestBrush,softCube,0x96674b,[.036,.12,.026],[0,-.032,0]);detail(guestBrush,softCube,0x634737,[.068,.068,.025],[0,-.096,0]);for(const x of [-.022,0,.022])for(const y of [-.12,-.10,-.08])detail(guestBrush,cube,0xeee1cf,[.007,.007,.021],[x,y,.019]);}
  const guestFeedScoop=new THREE.Group();guestFeedScoop.position.set(.012,-.074,.042);hands[1].add(guestFeedScoop);guestFeedScoop.visible=false;
  if(contact==='alinaMom'){detail(guestFeedScoop,drum,0x729695,[.058,.09,.058],[0,-.045,0]);detail(guestFeedScoop,drum,0xa37a48,[.052,.008,.052],[0,-.004,0]);detail(guestFeedScoop,softCube,0x729695,[.022,.025,.095],[0,-.044,.07]);}
  const marketBag=new THREE.Group();
  marketBag.position.set(-.039,-.077,.029);hands[0].add(marketBag);
  detail(marketBag,softCube,0xc6a276,[.155,.191,.102],[0,-.094,0]);
  for(const x of [-.062,.061])detail(marketBag,softCube,0xe9d8b7,[.019,.087,.018],[x,.021,0]);
  const tote=new THREE.Group();
  tote.position.set(-.029,-.06,-.015);
  hands[0].add(tote);
  detail(tote,softCube,NEIGHBORS[index].accent,[.183,.193,.085],[-.004,-.116,.033]);
  detail(tote,softCube,0x928679,[.023,.14,.024],[-.079,-.034,.034]);
  const book=new THREE.Group();
  book.position.set(-.023,-.065,.08);hands[0].add(book);
  for(const side of [-1,1]){
    const panel=detail(book,softCube,index%2?0xc5b69a:0xdbd1b8,
      [.094,.011,.128],[side*.045,.008,-.023]);
    panel.rotation.z=side*.14;
  }
  detail(book,softCube,0x876a51,[.018,.011,.128],[0,.006,-.024]);
  const tongs=new THREE.Group();tongs.position.set(.012,-.11,.062);hands[1].add(tongs);
  for(const side of [-1,1]){
    const grip=detail(tongs,cube,0xb3b8b1,[.016,.20,.019],[side*.026,-.077,0]);
    grip.rotation.z=side*.15;
    detail(tongs,cube,0x515854,[.052,.045,.021],[side*.038,-.179,0]);
  }
  const trowel=new THREE.Group();trowel.position.set(.015,-.087,.044);hands[1].add(trowel);
  detail(trowel,cube,0xa07857,[.024,.19,.028],[0,-.068,0]);
  detail(trowel,softCube,0x718980,[.088,.105,.025],[0,-.175,.009]);
  const basket=new THREE.Group();basket.position.set(-.043,-.113,.025);hands[0].add(basket);
  detail(basket,drum,0x9a7652,[.16,.15,.12],[0,-.078,0]);
  detail(basket,drum,0xcbb493,[.165,.023,.122],[0,-.003,0]);
  const materials:THREE.MeshStandardMaterial[]=[];
  for(const mesh of skins){
    if(mesh.material instanceof THREE.MeshStandardMaterial) materials.push(mesh.material);
    mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.76);
  }
  return {root, face, materials,phone,letter,wateringCan,cup,guestGlass,guestPlate,guestFork,guestBrush,guestFeedScoop,rightWrist:hands[1],marketBag,tote,book,tongs,trowel,basket,
    leftArm:joint('ArmL'),rightArm:joint('ArmR'),leftLeg:joint('ThighL'),rightLeg:joint('ThighR'),
    leftElbow:joint('ElbowL'),rightElbow:joint('ElbowR'),leftKnee:joint('KneeL'),rightKnee:joint('KneeR'),
    leftFoot:joint('AnkleL'),rightFoot:joint('AnkleR'),torso:joint('Chest'),head:joint('Head')};
}

export function paintNeighborExpression(face:THREE.SkinnedMesh,blink:number,smile:number) {
  const dictionary=face.morphTargetDictionary!, weights=face.morphTargetInfluences!;
  weights[dictionary.CloseLids]=blink;
  if(dictionary.Smile!==undefined) weights[dictionary.Smile]=smile;
}
