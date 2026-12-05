import * as THREE from 'three';
import {softCube,orb,finish} from './ArtKit';
import {GUEST_DICE_ROLL_MINUTES,type GuestDiceRound} from '../shared/guestVisits125';

const up=new THREE.Vector3(0,1,0);
const normals=[up,new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,-1,0)];
const dots:readonly (readonly (readonly [number,number])[])[]=[
 [[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],
 [[-1,-1],[-1,1],[1,-1],[1,1]],
 [[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],
 [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]
];
const faceFrames=normals.map(n=>new THREE.Quaternion().setFromUnitVectors(up,n));
function die(color:number,pip:number){
 const group=new THREE.Group(),body=new THREE.Mesh(softCube,finish(color));
 body.scale.setScalar(.12);group.add(body);
 const pips=new THREE.InstancedMesh(orb,finish(pip),21),o=new THREE.Object3D();
 let i=0;
 dots.forEach((face,f)=>face.forEach(([x,z])=>{
  o.position.set(x*.032,.0605,z*.032).applyQuaternion(faceFrames[f]);
  o.quaternion.copy(faceFrames[f]);o.scale.set(.009,.0018,.009);o.updateMatrix();pips.setMatrixAt(i++,o.matrix);
 }));
 pips.instanceMatrix.needsUpdate=true;pips.computeBoundingSphere();group.add(pips);
 return group;
}
/** Two ordinary six-sided dice. No stakes, inventory purchase or currency. */
export function createGuestDiceArt(){
 const root=new THREE.Group();root.name='Guest tabletop dice';root.visible=false;
 const player=die(0xece4d5,0x35424b),guest=die(0x466e91,0xf4eee2);root.add(player,guest);
 return {root,player,guest};
}
export function poseGuestDiceArt(art:ReturnType<typeof createGuestDiceArt>,round:GuestDiceRound,at:number,slot:0|1,station:'pergola'|'yardTable'){
 const p=THREE.MathUtils.clamp((at-round.startAt)/GUEST_DICE_ROLL_MINUTES,0,1);
 const roll=1-THREE.MathUtils.smoothstep(p,.54,.91),side=slot===0?1:-1;
 const top=station==='pergola'?.5225:.86,forward=station==='pergola'?.99:.72;
 for(const [i,d,value] of [[0,art.player,round.player],[1,art.guest,round.guest]] as const){
  const shift=side*(.29+(i===0?-.085:.085));
  d.position.set(shift+.055*Math.sin(p*15+i)*roll,top+.061+Math.abs(Math.sin(p*20+i*.9))*.13*roll,forward+(i===0?.10:-.10)+.075*Math.cos(p*17+i)*roll);
  const target=faceFrames[value-1].clone().invert();
  target.premultiply(new THREE.Quaternion().setFromAxisAngle(up,i===0?.23:-.41));
  const spin=new THREE.Quaternion().setFromEuler(new THREE.Euler(p*19+i,p*13,p*22+i*.7));
  d.quaternion.copy(target).slerp(spin,roll);
 }
 art.root.visible=true;
}
