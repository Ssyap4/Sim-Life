import * as THREE from 'three';
import {orb,finish} from './ArtKit';
import {loft,type Section} from './SculptMesh';
import type {CharacterRig,Pivots} from './CharacterArt';
import type {CharacterId} from '../shared/protocol';

/** A small, soft pixel pattern printed directly onto an opaque, seamless
 * bathing suit. It never needs a screen-space overlay or a hidden body mesh. */
function privacyMaterial(color:number,region:'chest'|'lap'){
 const size=96,rgba=new Uint8Array(size*size*4);
 const base=[color>>16,(color>>8)&255,color&255];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/(size-1),v=y/(size-1);
  const band=region==='chest'?.69:.52;
  const vertical=1-THREE.MathUtils.smoothstep(Math.abs(v-band),region==='chest'?.105:.29,region==='chest'?.17:.44);
  const front=region==='chest'?THREE.MathUtils.smoothstep(Math.cos(u*Math.PI*2),-.08,.30):1;
  const blend=vertical*front;
  const px=Math.floor(x/9),py=Math.floor(y/9);
  const shade=[.76,1.08,.88,1.17,.95,1.03][(px*17+py*7+px*py)%6];
  for(let c=0;c<3;c++)rgba[(y*size+x)*4+c]=Math.min(255,Math.round(base[c]*(1+(shade-1)*blend)));
  rgba[(y*size+x)*4+3]=255;
 }
 const tex=new THREE.DataTexture(rgba,size,size,THREE.RGBAFormat);
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;
 return new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.80,metalness:0,transparent:false,opacity:1,depthWrite:true});
}
function bodyProfile(rings:readonly Section[]){
 const mesh=loft(rings,28,30);
 const pos=mesh.getAttribute('position'),uv=mesh.getAttribute('uv');
 const bottom=rings[0][0],height=rings[rings.length-1][0]-bottom;
 for(let i=0;i<pos.count;i++)uv.setY(i,(pos.getY(i)-bottom)/height);
 return mesh;
}
const isBelow=(o:THREE.Object3D,parent:THREE.Object3D)=>{for(let p:THREE.Object3D|null=o;p;p=p.parent)if(p===parent)return true;return false;};

/** Presentation-only bathing look. The rig, state, purchased outfits and
 * animation contacts stay untouched. There is deliberately no naked body asset. */
export class BathPrivacy{
 private readonly parts:THREE.Object3D[]=[];
 private readonly originals:THREE.Object3D[]=[];
 private readonly saved=new Map<THREE.Object3D,boolean>();
 private active=false;
 private built=false;
 constructor(private figure:THREE.Group,private rig:CharacterRig,private joints:Pivots,private role:CharacterId,private authored:boolean){
  figure.traverse(o=>{
   if(!(o instanceof THREE.Mesh))return;
   if(authored){
    if(o.userData.garmentId||o.userData.bathAccessory||o.name==='Small gold hoops')this.originals.push(o);
   }else if(!isBelow(o,rig.head)&&!rig.wrists.some(w=>isBelow(o,w)))this.originals.push(o);
  });
 }
 private build(){
  if(this.built)return;this.built=true;
  const {rig,joints}=this;
  const male=this.role==='vlad',tone=male?0xdca789:0xe9b79b;
  const skin=finish(tone,'skin');
  const add=(parent:THREE.Object3D,geometry:THREE.BufferGeometry,material:THREE.Material,position:number[],scale:number[],name:string)=>{
   const m=new THREE.Mesh(geometry,material);m.name=name;m.userData.bathPrivacy=true;
   m.position.set(position[0],position[1],position[2]);m.scale.set(scale[0],scale[1],scale[2]);
   m.visible=false;parent.add(m);this.parts.push(m);
  };
  // Continuous, neutral suit geometry; no garment seams or anatomical detail.
  const hip=rig.waistY+.061,shoulder=joints.leftArm.position.y+.04,neck=rig.head.position.y-.235;
  const torso=bodyProfile([
   [hip-.035,.171,.112],[hip+.03,.198,.126],
   [hip+.18,male?.183:.168,.115],[shoulder-.19,male?.216:.195,.132],
   [shoulder-.055,male?.225:.204,.119],[shoulder+.025,.154,.088],[neck+.035,.079,.068],
  ]);
  add(rig.chest,torso,male?skin:privacyMaterial(tone,'chest'),[0,0,0],[1,1,1],male?'Bath suit torso':'Bath mosaic chest');
  const lap=bodyProfile([[hip-.18,.155,.091],[hip-.125,.188,.113],[hip-.02,.207,.131],[hip+.06,.191,.117],[hip+.095,.174,.109]]);
  add(this.figure,lap,privacyMaterial(tone,'lap'),[0,0,0],[1,1,1],'Bath mosaic lap');
  for(const leg of [joints.leftLeg,joints.rightLeg])
   add(leg,bodyProfile([[-rig.thighLength-.048,.067,.067],[-rig.thighLength+.01,.074,.073],[-rig.thighLength*.5,.092,.093],[-.045,.105,.104],[.059,.092,.089]]),skin,[0,0,0],[1,1,1],'Bath suit thigh');
  // Neutral, stylized limb surfaces preserve the silhouette and hand contacts
  // where the approved clothing assets also provide limb geometry.
  for(const arm of [joints.leftArm,joints.rightArm])
   add(arm,orb,skin,[0,-rig.upperArm*.47,0],[.076,rig.upperArm*.58,.073],'Bath upper arm');
  if(!this.authored)for(const elbow of rig.elbows)
   add(elbow,orb,skin,[0,-rig.lowerArm*.48,0],[.056,rig.lowerArm*.57,.054],'Bath forearm');
  for(const knee of rig.knees)
   add(knee,orb,skin,[0,-rig.shinLength*.47,0],[.068,rig.shinLength*.59,.069],'Bath shin');
  for(const ankle of rig.ankles)
   add(ankle,orb,skin,[0,-.035,.051],[.074,.052,.118],'Bath bare foot');
 }
 set(enabled:boolean){
  if(enabled===this.active)return;
  if(enabled){
   this.build();
   this.active=true;
   // Conceal actual clothes and temporary SPA feet. Keep exact prior flags.
   const hide=(o:THREE.Object3D)=>{if(!this.saved.has(o))this.saved.set(o,o.visible);o.visible=false;};
   for(const o of this.originals)hide(o);
   this.figure.traverse(o=>{
    if(o.userData.spaFoot||o.userData.garmentId)hide(o);
    if(o.userData.bodyRegion==='forearms'){
     if(!this.saved.has(o))this.saved.set(o,o.visible);
     o.visible=true;
    }
   });
   for(const o of this.parts)o.visible=true;
  }else{
   // Restore before the next render; no geometry or outfit ownership changes.
   for(const [o,visible] of this.saved)o.visible=visible;
   this.saved.clear();
   for(const o of this.parts)o.visible=false;
   this.active=false;
  }
 }
 qa(){return {active:this.active,covered:this.parts.filter(o=>o.visible&&o.name.startsWith('Bath mosaic')).length,garments:this.originals.filter(o=>o.visible).length,parts:this.parts.length};}
}
