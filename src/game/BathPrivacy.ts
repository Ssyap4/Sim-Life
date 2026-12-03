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
export type WaterLook='bath'|'swim'|'vest';
function swimFabric(color:number,skin:number,kind:'torso'|'shorts'|'vest'|'leg'){
 const size=64,rgba=new Uint8Array(size*size*4),fabric=new THREE.Color(color),tone=new THREE.Color(skin);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/(size-1),v=y/(size-1),front=Math.cos(u*Math.PI*2);
  const c=kind==='leg'&&v<.80?tone.clone():fabric.clone();
  if(kind==='leg'&&v>=.80&&v<.83)c.multiplyScalar(.72);
  if(kind==='torso'&&v>.86)c.copy(tone);
  if(kind==='torso'&&v<.86&&Math.abs(front)<.20)c.multiplyScalar(.78);
  if(kind==='vest'){
   if(v>.89)c.copy(tone);
   else if(v>.25&&v<.29||v>.53&&v<.57)c.set(0x263e48);
   else if(Math.abs(u-.5)<.027)c.set(0x283c42);
   else c.multiplyScalar(.93+.07*Math.cos(u*32));
  }
  if(kind==='shorts'&&v>.84&&v<.92)c.multiplyScalar(.72);
  c.convertLinearToSRGB();const i=(y*size+x)*4;
  rgba[i]=Math.round(255*c.r);rgba[i+1]=Math.round(255*c.g);rgba[i+2]=Math.round(255*c.b);rgba[i+3]=255;
 }
 const tex=new THREE.DataTexture(rgba,size,size,THREE.RGBAFormat);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;
 return new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.83});
}
function bodyProfile(rings:readonly Section[]){
 const mesh=loft(rings,28,30);
 const pos=mesh.getAttribute('position'),uv=mesh.getAttribute('uv');
 const bottom=rings[0][0],height=rings[rings.length-1][0]-bottom;
 for(let i=0;i<pos.count;i++)uv.setY(i,(pos.getY(i)-bottom)/height);
 return mesh;
}
/** A continuous, two-joint leg surface. The actual character knee controls
 * the second bone, so there is no separate intersecting calf shell. */
function legSurface(rig:CharacterRig,male:boolean,material:THREE.Material){
 const t=rig.thighLength,s=rig.shinLength;
 const g=bodyProfile([
  [-t-s-.035,.043,.045],[-t-s+.045,.045,.046],
  [-t-s*.68,male?.059:.052,male?.065:.058,-.004],
  [-t-s*.36,male?.080:.072,male?.088:.081,-.012],
  [-t-s*.15,male?.074:.066,.072,-.009],
  [-t,.066,.070,.009],[-t+.065,.072,.077,.006],
  [-t*.54,male?.092:.087,male?.094:.091],
  [-t*.23,male?.100:.102,male?.105:.102],
  [-.035,male?.104:.109,male?.105:.106],
  [.065,.091,.090],
 ]);
 const pos=g.getAttribute('position'),indices:number[]=[],weights:number[]=[];
 for(let i=0;i<pos.count;i++){
  const w=1-THREE.MathUtils.smoothstep(pos.getY(i),-t-.085,-t+.085);
  indices.push(0,1,0,0);weights.push(1-w,w,0,0);
 }
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));
 g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const root=new THREE.Bone(),bend=new THREE.Bone();bend.position.y=-t;root.add(bend);
 const mesh=new THREE.SkinnedMesh(g,material);mesh.add(root);
 mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton([root,bend]),new THREE.Matrix4());
 mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-t*.5,0),t+s+.20);
 mesh.frustumCulled=false;return {mesh,bend};
}
/** Foot profile with a rounded heel, narrower arch, broad forefoot and
 * tapered toe outline. Mirrored for each side, anchored to the ankle. */
function footSurface(male:boolean,side:number){
 const k=male?1:.91;
 const g=loft([
  [-.078*k,.023*k,.033*k,.021*k],[-.059*k,.051*k,.044*k,.030*k],
  [-.023*k,.059*k,.053*k,.030*k],[.026*k,.045*k,.042*k,.036*k],
  [.079*k,.061*k,.030*k,.047*k],[.121*k,.067*k,.025*k,.048*k],
  [.155*k,.054*k,.020*k,.052*k],[.179*k,.024*k,.010*k,.056*k],
  [.184*k,.001,.001,.056*k],
 ],28,30,(x,z,vertical,a)=>{
  const toe=THREE.MathUtils.smoothstep(z,.08*k,.18*k);
  const medial=-side*x;
  const outline=z+toe*(medial*.36-.010*k*Math.cos(a*5));
  return [x-side*.012*k*toe,-vertical,outline];
 });
 return g;
}
const isBelow=(o:THREE.Object3D,parent:THREE.Object3D)=>{for(let p:THREE.Object3D|null=o;p;p=p.parent)if(p===parent)return true;return false;};

/** Presentation-only bathing look. The rig, state, purchased outfits and
 * animation contacts stay untouched. There is deliberately no naked body asset. */
export class BathPrivacy{
 private readonly parts:THREE.Object3D[]=[];
 private readonly originals:THREE.Object3D[]=[];
 private readonly saved=new Map<THREE.Object3D,boolean>();
 private active=false;
 private look:WaterLook='bath';
 private readonly bathMaterials=new Map<THREE.Mesh,THREE.Material|THREE.Material[]>();
 private swimMaterials?:{torso:THREE.Material;shorts:THREE.Material;leg:THREE.Material;vest:THREE.Material;skin:THREE.Material};
 private built=false;
 private readonly legBends:{bone:THREE.Bone;source:THREE.Object3D}[]=[];
 update(){
  if(!this.active)return;
  for(const {bone,source} of this.legBends)bone.quaternion.copy(source.quaternion);
 }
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
  for(const [i,leg] of [joints.leftLeg,joints.rightLeg].entries()){
   const {mesh,bend}=legSurface(rig,male,skin);
   mesh.name='Bath continuous leg';mesh.userData.bathPrivacy=true;mesh.visible=false;
   leg.add(mesh);this.parts.push(mesh);this.legBends.push({bone:bend,source:rig.knees[i]});
  }
  // Neutral, stylized limb surfaces preserve the silhouette and hand contacts
  // where the approved clothing assets also provide limb geometry.
  for(const arm of [joints.leftArm,joints.rightArm])
   add(arm,orb,skin,[0,-rig.upperArm*.47,0],[.076,rig.upperArm*.58,.073],'Bath upper arm');
  if(!this.authored)for(const elbow of rig.elbows)
   add(elbow,orb,skin,[0,-rig.lowerArm*.48,0],[.056,rig.lowerArm*.57,.054],'Bath forearm');
  for(const [i,ankle] of rig.ankles.entries())
   add(ankle,footSurface(male,i===0?-1:1),skin,[0,0,0],[1,1,1],'Bath sculpted foot');
 }
 set(enabled:boolean,look:WaterLook='bath'){
  if(enabled===this.active&&(!enabled||look===this.look))return;
  if(enabled&&this.active)this.set(false);
  if(enabled){
   this.build();
   if(look!=='bath'){
    const male=this.role==='vlad',tone=male?0xdca789:0xe9b79b,color=male?0x176c84:0x9c3d65;
    this.swimMaterials??={torso:swimFabric(color,tone,'torso'),shorts:swimFabric(color,tone,'shorts'),leg:swimFabric(color,tone,'leg'),vest:swimFabric(0xf09b3f,tone,'vest'),skin:finish(tone,'skin')};
    for(const o of this.parts){
     if(!(o instanceof THREE.Mesh))continue;
     this.bathMaterials.set(o,o.material);const m=this.swimMaterials;
     if(o.name==='Bath suit torso'||o.name==='Bath mosaic chest')o.material=look==='vest'?m.vest:male?m.skin:m.torso;
     if(o.name==='Bath mosaic lap')o.material=m.shorts;
     if(o.name==='Bath continuous leg')o.material=m.leg;
    }
   }
   this.look=look;
  }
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
   this.update();
  }else{
   // Restore before the next render; no geometry or outfit ownership changes.
   for(const [o,visible] of this.saved)o.visible=visible;
   this.saved.clear();
   for(const [o,material] of this.bathMaterials)o.material=material;this.bathMaterials.clear();
   this.look='bath';
   for(const o of this.parts)o.visible=false;
   this.active=false;
  }
 }
 qa(){return {active:this.active,look:this.look,covered:this.parts.filter(o=>o.visible&&o.name.startsWith('Bath mosaic')).length,garments:this.originals.filter(o=>o.visible).length,parts:this.parts.length};}
}
