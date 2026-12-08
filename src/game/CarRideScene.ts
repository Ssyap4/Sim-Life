import * as THREE from 'three';
import {buildFamilyCar} from './FamilyCarArt';
import {buildMiniCooper} from './MiniCooperArt';
import {batchRigidParts} from './ArtKit';
import {weatherAt} from '../shared/weather';
import type {GameClock} from '../shared/life';
import type {CarRide} from '../shared/carRide';
import {rideProgress,rideLandscape} from '../shared/carRide';

/** Deterministic cinematic easing: independent of render FPS and network arrival. */
export function rideCameraPose(progress:number,aspect:number,reduced=false,mini=false){
  const p=THREE.MathUtils.clamp(progress,0,1),a=Math.max(.35,aspect);
  const smooth=p*p*p*(p*(p*6-15)+10);
  const angle=reduced?-.42:-.42-2.05*smooth;
  const distance=Math.max(9.8,6.65/(2*Math.tan(53*Math.PI/360)*a))*(mini?.90:1);
  return {angle,distance,height:reduced?4.8:4.8+.52*Math.sin(Math.PI*p)**2,aspect:a,targetY:mini?.89:1.05};
}

/** Single cached lightweight scene, rendered by the game's existing WebGL renderer. */
export class CarRideScene {
  readonly scene=new THREE.Scene();
  readonly camera=new THREE.PerspectiveCamera(53,1,.1,135);
  private readonly car=buildFamilyCar(true);
  private readonly mini=buildMiniCooper(true);
  private readonly taxi=buildFamilyCar(true,true);
  private readonly headlamps:THREE.SpotLight[]=[];
  private readonly miniLights:THREE.Mesh[]=[];
  private readonly forestDetails:THREE.Group[]=[];
  private readonly coastDetails:THREE.Group[]=[];
  private readonly sunsetDisc:THREE.Mesh;
  private readonly skyDome:THREE.Mesh;
  private readonly skyMaterial:THREE.ShaderMaterial;
  private readonly ground=new THREE.MeshStandardMaterial({color:0x829c64});
  private readonly road=new THREE.MeshStandardMaterial({color:0x525b62});
  private readonly verge=new THREE.MeshStandardMaterial({color:0xb8aa8e});
  private readonly foliage=new THREE.MeshStandardMaterial({color:0x567b46});
  private readonly grass=new THREE.MeshStandardMaterial({color:0x729351,roughness:1});
  private readonly hill=new THREE.MeshStandardMaterial({color:0x708e70,roughness:1});
  private readonly warmWindow=new THREE.MeshStandardMaterial({color:0x88afbd,roughness:.7,emissive:0xffbd70,emissiveIntensity:0});
  private readonly roadGlow=new THREE.MeshBasicMaterial({color:0xffdca2,transparent:true,opacity:.08,depthWrite:false});
  private readonly lamp=new THREE.MeshBasicMaterial({color:0xe9ddd0});
  private readonly ambient=new THREE.HemisphereLight(0xe8f4ff,0xb6a28d,2);
  private readonly sun=new THREE.DirectionalLight(0xffe6c6,2.4);
  private readonly segments:THREE.Group[]=[];
  private readonly lamps:THREE.Mesh[]=[];
  private readonly lights:THREE.Mesh[]=[];
  private readonly precipitation:THREE.Points;
  private readonly drops=new Float32Array(150*3);
  private snowy=false;
  private weather='clear';
  private readonly coast=new THREE.Group();
  private readonly easternHills=new THREE.Group();
  private readonly winterCaps:THREE.Group[]=[];
  private readonly coastalRails:THREE.Group[]=[];
  private readonly coastalWater=new THREE.MeshStandardMaterial({color:0x438fa9,roughness:.65});
  private key='';
  private readonly reducedMotion=typeof matchMedia!=='undefined'?matchMedia('(prefers-reduced-motion: reduce)'):undefined;
  constructor(){
    const scene=this.scene;
    scene.add(this.ambient,this.sun);this.sun.position.set(-12,20,-8);
    // Shared 32x32 radial falloff for all decorative lamp pools: 4 KB,
    // no actual additional lights or per-frame texture writes.
    const falloff=new Uint8Array(32*32*4);
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const i=(y*32+x)*4,r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
      falloff[i]=falloff[i+1]=falloff[i+2]=255;
      falloff[i+3]=Math.round(255*Math.max(0,1-r*r)**2);
    }
    const glowTexture=new THREE.DataTexture(falloff,32,32,THREE.RGBAFormat);
    glowTexture.magFilter=glowTexture.minFilter=THREE.LinearFilter;glowTexture.needsUpdate=true;
    this.roadGlow.map=glowTexture;

    const box=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(1,1,7),sphere=new THREE.IcosahedronGeometry(1,1);
    const mat=(color:number)=>new THREE.MeshStandardMaterial({color,roughness:.9});
    const white=mat(0xece6d6),bark=mat(0x736047),pine=mat(0x365a42),wall=mat(0xe6cfb0),roof=mat(0x805a50),metal=mat(0x677780),windowMat=this.warmWindow;
    const fence=mat(0xa89880),stone=mat(0x8e9694),signBlue=mat(0x39778a),trim=mat(0xd7d8c9),dark=mat(0x515e58);
    const glowDisk=new THREE.CircleGeometry(1,24),snow=mat(0xe4edf0);
    const houseWalls=[wall,mat(0xc5c8bb),mat(0xd0b7a2)],houseRoofs=[roof,mat(0x59666c),mat(0x796c57)];
    const gableGeometry=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-2.35,0),new THREE.Vector2(2.35,0),new THREE.Vector2(0,1.30)]),{depth:5.4,bevelEnabled:false});
    gableGeometry.translate(0,0,-2.7);
    const snowBand=new THREE.CylinderGeometry(.575,.945,.37,7,1,true);
    const birch=mat(0xc9c6b8),birchMark=mat(0x736d62),fern=mat(0x68825d),sandGrass=mat(0x9b9b66);
    // One static gradient sky, no postprocessing, textures or extra lights.
    this.skyMaterial=new THREE.ShaderMaterial({
      uniforms:{top:{value:new THREE.Color(0x8ac6e8)},horizon:{value:new THREE.Color(0xd5e7ee)}},
      vertexShader:'varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'varying vec3 vDir; uniform vec3 top; uniform vec3 horizon; void main(){float h=smoothstep(0.0,0.65,normalize(vDir).y);gl_FragColor=vec4(mix(horizon,top,h),1.0);\n#include <colorspace_fragment>\n}',
      side:THREE.BackSide,depthWrite:false,depthTest:false
    });
    this.skyDome=new THREE.Mesh(new THREE.SphereGeometry(105,16,8),this.skyMaterial);
    this.skyDome.name='ride-sky';this.skyDome.renderOrder=-100;this.skyDome.frustumCulled=false;scene.add(this.skyDome);
    this.sunsetDisc=new THREE.Mesh(new THREE.SphereGeometry(2.4,12,8),new THREE.MeshBasicMaterial({color:0xffe6b2,fog:false}));
    this.sunsetDisc.name='ride-sunset';this.sunsetDisc.position.set(65,13,4);this.sunsetDisc.visible=false;scene.add(this.sunsetDisc);
    const mesh=(parent:THREE.Object3D,g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{
      const v=new THREE.Mesh(g,m);v.position.set(x,y,z);v.scale.set(w,h,d);parent.add(v);return v;
    };
    mesh(scene,box,this.ground,0,-.23,22,150,.25,185);
    mesh(scene,box,this.verge,0,-.10,22,9.7,.1,185);
    mesh(scene,box,this.road,0,-.04,22,7.4,.08,185);
    for(const side of [-1,1])mesh(scene,box,white,side*3.47,.012,22,.12,.02,185);
    // Sea-side trips have a distant shoreline; the driving lane is unchanged.
    this.coast.name='ride-coast';this.coast.visible=false;scene.add(this.coast);
    mesh(this.coast,box,mat(0xdac59d),11.5,-.085,22,11,.12,185);
    mesh(this.coast,box,this.coastalWater,54,-.065,22,77,.12,185);
    for(let i=0;i<5;i++)mesh(this.coast,box,mat(i===0?0xd4e7e2:0x91c4c9),16.7+i*2.5,.005,22,i===0?.37:.12,.015,185);
    // Distant low-poly silhouettes give the moving foreground a sense of depth.
    scene.add(this.easternHills);
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=side*(32+(i%2)*12),z=-50+i*40;
      mesh(side===1?this.easternHills:scene,sphere,this.hill,x,-1.7,z,15+(i%3)*6,5+(i%2)*2.5,26);
    }
    const snowCap=(parent:THREE.Group,x:number,y:number,z:number,r:number,h:number)=>{
      const height=h*.48;
      mesh(parent,cone,snow,x,y+h*.5-height*.5+.02,z,r*.48+.045,height,r*.48+.045);
      mesh(parent,snowBand,snow,x,y-h*.235,z,r,h,r);
    };
    for(let i=0;i<9;i++){
      const segment=new THREE.Group();this.segments.push(segment);scene.add(segment);
      const caps=new THREE.Group();caps.name='ride-winter-caps';caps.visible=false;segment.add(caps);this.winterCaps.push(caps);
      const rail=new THREE.Group();rail.name='ride-coast-rail';rail.visible=false;segment.add(rail);this.coastalRails.push(rail);
      mesh(rail,box,metal,4.92,.59,0,.12,.17,23.9);
      for(const z of [-10,-5,0,5,10])mesh(rail,box,metal,4.99,.32,z,.11,.64,.12);
      batchRigidParts(rail);
      for(const z of [-8,0,8])mesh(segment,box,white,0,.015,z,.13,.025,3.8);
      const detail=new THREE.Group();detail.name='ride-road-detail';segment.add(detail);
      const forestDetail=new THREE.Group();forestDetail.name='ride-forest-detail';forestDetail.visible=false;segment.add(forestDetail);this.forestDetails.push(forestDetail);
      const coastDetail=new THREE.Group();coastDetail.name='ride-coast-detail';coastDetail.visible=false;segment.add(coastDetail);this.coastDetails.push(coastDetail);
      // Subtle shoulder gravel and reflectors, batched by material.
      for(const side of [-1,1]){
        for(let j=0;j<5;j++)mesh(detail,box,stone,side*(3.92+(j%3)*.10),.004,-9+j*4.4,.22,.014,.47+(j%2)*.27);
        if(i%2===0)mesh(detail,box,trim,side*3.79,.019,-5,.085,.025,.18);
      }
      // Birch grove silhouettes and fern patches alternate with existing pine clusters.
      if(i%3!==1){
        const bx=8.5+(i%3)*1.25,bz=-8+(i%2)*2,h=4.5+(i%3)*.45;
        mesh(forestDetail,box,birch,bx,h*.43,bz,.18,h*.86,.18);
        for(let k=0;k<4;k++)mesh(forestDetail,box,birchMark,bx-.094,.65+k*.78,bz,.016,.085+(k%2)*.055,.16);
        mesh(forestDetail,sphere,this.foliage,bx,h-.5,bz,1.35,1.35,1.12);
        mesh(forestDetail,sphere,this.foliage,bx+.65,h-.8,bz+.25,.82,.96,.80);
      }
      for(let j=0;j<3;j++){
        const x=5.8+(j%2)*.8,z=-6+j*5;
        mesh(forestDetail,sphere,fern,x,.27,z,.55,.30,.48);
        mesh(coastDetail,cone,sandGrass,11.4+(j%2)*1.5,.20,z,.24,.40,.22);
      }
      if(i%3===0)mesh(coastDetail,sphere,stone,13.7,.26,7,.90,.48,.65);
      batchRigidParts(detail);batchRigidParts(forestDetail);batchRigidParts(coastDetail);
      for(const side of [-1,1]){
        const x=side*(side===1?7.6+(i%3)*1.6:23.5+(i%3)*1.6),z=(side===1?4:-4);
        mesh(segment,box,bark,x,1.15,z,.26,2.3,.26);
        if(i%2){
          for(let tier=0;tier<3;tier++){mesh(segment,cone,pine,x,2.65+tier*.82,z,1.55-tier*.37,2.35-tier*.23,1.55-tier*.37);
            snowCap(caps,x,2.65+tier*.82,z,1.55-tier*.37,2.35-tier*.23);}
        }else{
          mesh(segment,sphere,this.foliage,x,3.15,z,1.42,1.75,1.36);
          mesh(segment,sphere,this.foliage,x+.85,2.95,z+.32,1.05,1.23,1.02);
          mesh(segment,sphere,this.foliage,x-.64,3.31,z-.32,.91,1.21,.94);
        }
        for(let tier=0;tier<3;tier++){const xx=side*(side===1?12:27),yy=2.25+tier;mesh(segment,cone,pine,xx,yy,z+7,1.85-tier*.42,3.1-tier*.38,1.85-tier*.42);snowCap(caps,xx,yy,z+7,1.85-tier*.42,3.1-tier*.38);}
        mesh(segment,sphere,this.foliage,side*6.6,.43,z+5,.85,.55,.72);
        for(let j=0;j<4;j++){
          const gx=side*(5.3+(j%2)*.7),gz=z-5+j*2.7;
          mesh(segment,cone,this.grass,gx,.15,gz,.19,.3+(j%3)*.07,.15);
        }
        // Low reflector posts and stones are kept clear of the driving lane.
        if(i%2===1){mesh(segment,box,trim,side*4.25,.36,z,.11,.72,.13);mesh(segment,box,dark,side*4.25,.58,z-.075,.12,.13,.025);}
        if(i%3===1)mesh(segment,sphere,stone,side*6.3,.16,z-1.6,.48,.28,.37);
        const forest=new THREE.Group();forest.name='roadside-forest';segment.add(forest);
        const fx=side*(side===1?9.6+(i%3)*1.5:24.5+(i%3)*1.5),fz=z-5;
        mesh(forest,box,bark,fx,1.35,fz,.22,2.7,.22);
        const forestCaps=new THREE.Group();forestCaps.name='ride-winter-caps';forestCaps.visible=false;forest.add(forestCaps);this.winterCaps.push(forestCaps);
        for(let tier=0;tier<3;tier++){mesh(forest,cone,pine,fx,2.7+tier*.92,fz,1.7-tier*.4,2.7-tier*.25,1.7-tier*.4);snowCap(forestCaps,fx,2.7+tier*.92,fz,1.7-tier*.4,2.7-tier*.25);}
        batchRigidParts(forestCaps);
        mesh(forest,sphere,this.foliage,side*8.6,.65,z+1,1.2,.7,.9);batchRigidParts(forest);
        const building=new THREE.Group();building.name='roadside-house';segment.add(building);
        if(i%3!==2){
          const variant=(i+(side===1?0:1))%3,bx=side*(side===1?10.9:23.7),bz=z-7,h=variant===1?4.7:3.5;
          building.userData.roadsideVariant=variant;
          const facade=houseWalls[variant],roofColor=houseRoofs[variant];
          mesh(building,box,facade,bx,h/2,bz,4.7,h,5.4);
          mesh(building,box,stone,bx,.19,bz,4.78,.38,5.48);
          if(variant===2){
            mesh(building,box,roofColor,bx,h+.12,bz,5.05,.24,5.76);
            for(const edge of [-1,1])mesh(building,box,roofColor,bx+edge*2.35,h+.30,bz,.14,.20,5.6);
            mesh(building,box,roofColor,bx,h+.30,bz-2.67,4.7,.20,.14);
          }else{
            mesh(building,gableGeometry,facade,bx,h,bz,1,1,1);
            for(const edge of [-1,1]){
              const panel=mesh(building,box,roofColor,bx+edge*1.175,h+.65,bz,Math.hypot(2.35,1.3)+.35,.17,5.88);
              panel.rotation.z=-edge*Math.atan2(1.3,2.35);
            }
            mesh(building,box,bark,bx+1.25,h+1.05,bz-1.6,.38,1.25,.42);
          }
          const face=bx-side*2.38;
          for(const wz of [-1.6,1.55]){
            mesh(building,box,trim,face,h*.65,bz+wz,.10,1.18,1.35);
            mesh(building,box,windowMat,face-side*.06,h*.65,bz+wz,.035,.92,1.12);
            mesh(building,box,trim,face-side*.09,h*.65,bz+wz,.035,.96,.045);
            mesh(building,box,stone,face-side*.12,h*.65-.52,bz+wz,.32,.10,1.48);
            if(variant===1){mesh(building,box,trim,face,1.24,bz+wz,.10,.95,1.1);mesh(building,box,windowMat,face-side*.065,1.24,bz+wz,.035,.73,.89);}
          }
          // Visible gable ends have windows as well, rather than a blank wall.
          for(const end of [-1,1]){
            const zz=bz+end*2.71;
            for(const xx of [-1.12,1.12]){
              mesh(building,box,trim,bx+xx,h*.58,zz,.91,1.05,.08);
              mesh(building,box,windowMat,bx+xx,h*.58,zz+end*.05,.73,.85,.025);
              mesh(building,box,trim,bx+xx,h*.58,zz+end*.069,.042,.85,.025);
              mesh(building,box,stone,bx+xx,h*.58-.51,zz+end*.04,1.03,.095,.23);
            }
            if(variant!==2){
              mesh(building,box,trim,bx,h+.42,zz,.55,.55,.08);
              mesh(building,box,windowMat,bx,h+.42,zz+end*.05,.39,.39,.025);
            }
          }
          mesh(building,box,bark,face-side*.07,.95,bz,.12,1.9,.85);
          mesh(building,box,stone,bx-side*2.75,.075,bz,.8,.15,1.3);
          mesh(building,box,roofColor,face-side*.42,2.13,bz,.92,.13,1.48);
          mesh(building,box,trim,face-side*.11,1.02,bz+.24,.06,.12,.06);
          mesh(building,box,stone,side*(side===1?7.1:20),.025,bz,2.6,.05,1.02);
          const f=side*(side===1?7.1:20.0);
          for(const dz of [-3,-1,1,3])mesh(building,box,fence,f,.48,bz+dz,.12,.96,.13);
          for(const y of [.29,.68])mesh(building,box,fence,f,y,bz,.08,.105,6.1);
          batchRigidParts(building);
        }
        if(i%3===2&&side===1){
          building.userData.roadsideVariant='shelter';
          const sx=7.1,sz=z-5;
          mesh(building,box,stone,sx,.045,sz,2.0,.09,3.8);
          mesh(building,box,metal,sx,.50,sz+1.55,.09,1,.09);
          for(const dz of [-1.6,1.6]){
            mesh(building,box,metal,sx+.75,1.24,sz+dz,.10,2.48,.10);
            mesh(building,box,metal,sx-.75,1.24,sz+dz,.10,2.48,.10);
          }
          mesh(building,box,signBlue,sx+.76,1.45,sz,.08,1.60,3.22);
          mesh(building,box,trim,sx,2.54,sz,1.85,.13,3.60);
          mesh(building,box,bark,sx+.34,.54,sz,.48,.12,2.5);
          for(const dz of [-.9,.9])mesh(building,box,metal,sx+.34,.26,sz+dz,.12,.52,.12);
          batchRigidParts(building);
        }
        if(i%4===2&&side===1){
          const sx=side*4.9,sz=z+3;
          mesh(building,box,metal,sx,1.05,sz,.085,2.1,.085);
          mesh(building,box,trim,sx,2.04,sz,.86,.54,.10);
          mesh(building,box,signBlue,sx,2.04,sz-.061,.75,.43,.025);
          // Simple directional arrow, not a fictional street name.
          mesh(building,box,trim,sx,2.04,sz-.08,.09,.26,.01);
          const a=mesh(building,box,trim,sx-.065,2.13,sz-.08,.09,.18,.01);a.rotation.z=-Math.PI/4;
          const b=mesh(building,box,trim,sx+.065,2.13,sz-.08,.09,.18,.01);b.rotation.z=Math.PI/4;
          batchRigidParts(building);
        }
        if(i%2===0&&side===1){
          mesh(segment,box,metal,side*4.5,2.7,0,.12,5.4,.12);
          mesh(segment,box,metal,side*4.15,5.35,0,.82,.1,.12);
          this.lamps.push(mesh(segment,box,this.lamp,side*3.85,5.27,0,.48,.12,.24));
          const glow=mesh(segment,glowDisk,this.roadGlow,side*3.1,.018,0,1.9,2.8,1);glow.rotation.x=-Math.PI/2;
        }
      }
      batchRigidParts(caps);batchRigidParts(segment);
    }
    this.car.position.set(1.7,.025,0);this.car.rotation.y=0;scene.add(this.car);this.mini.position.set(1.7,.025,0);this.mini.rotation.y=0;this.mini.visible=false;scene.add(this.mini);this.taxi.position.set(1.7,.025,0);this.taxi.rotation.y=0;this.taxi.visible=false;scene.add(this.taxi);
    const shade=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:0x171d24,transparent:true,opacity:.32,depthWrite:false}));shade.rotation.x=-Math.PI/2;shade.position.set(1.7,.018,0);shade.scale.set(1.12,2.52,1);scene.add(shade);
    const lightMat=new THREE.MeshBasicMaterial({color:0xfff0cc});
    const rearMat=new THREE.MeshBasicMaterial({color:0xc23836});
    for(const side of [-1,1]){
      this.lights.push(mesh(this.car,box,lightMat,side*.69,1.025,2.40,.29,.12,.025));
      this.lights.push(mesh(this.car,box,rearMat,side*.865,1.07,-2.405,.11,.21,.025));
      this.lights.push(mesh(this.taxi,box,lightMat,side*.69,1.025,2.40,.29,.12,.025));this.lights.push(mesh(this.taxi,box,rearMat,side*.865,1.07,-2.405,.11,.21,.025));
      const miniFront=mesh(this.mini,sphere,lightMat,side*.56,.88,1.85,.150,.178,.035);miniFront.name='ride-mini-front-light';this.miniLights.push(miniFront);
      const miniRear=mesh(this.mini,sphere,rearMat,side*.66,.82,-1.908,.088,.145,.024);miniRear.name='ride-mini-rear-light';this.miniLights.push(miniRear);
      const light=new THREE.SpotLight(0xffe6bc,40,22,.38,.72,1.5);light.position.set(1.7+side*.69,1.02,2.45);light.target.position.set(1.7+side*.45,.0,13);light.castShadow=false;scene.add(light,light.target);this.headlamps.push(light);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(this.drops,3));
    this.precipitation=new THREE.Points(geo,new THREE.PointsMaterial({color:0xe5f0ff,size:.09,transparent:true,opacity:.65}));
    this.precipitation.frustumCulled=false;scene.add(this.precipitation);
    // Local geometry is fixed; children still inherit moving segment/car
    // matrices. Do not freeze any transform written by frame().
    const moving=new Set<THREE.Object3D>([...this.segments,this.car,this.mini,this.taxi,...this.headlamps]);
    scene.traverse(object=>{
      if(moving.has(object)||object.name==='travel-wheel')return;
      object.updateMatrix();object.matrixAutoUpdate=false;
    });
  }
  frame(ride:CarRide,clock:GameClock,aspect:number,now=Date.now()):void{
    const mini=ride.vehicle==='mini',taxi=ride.vehicle==='taxi';
    const key=ride.startedAt+':'+ride.from+':'+ride.to+':'+(ride.vehicle??'family');
    if(key!==this.key){
      this.key=key;
      this.car.visible=!mini&&!taxi;this.mini.visible=mini;this.taxi.visible=taxi;
      for(const [i,l] of this.headlamps.entries())l.position.set(1.7+(i===0?-1:1)*(mini?.56:.69),mini?.88:1.02,mini?1.98:2.45);
      const w=weatherAt(clock),night=clock.minute<360||clock.minute>=1200,evening=!night&&(clock.minute>=1080||clock.minute<450);
      const landscape=rideLandscape(ride.from,ride.to),rural=landscape==='forest'||landscape==='winter';
      this.weather=w.kind;this.snowy=w.snow>.4||landscape==='winter';
      this.coast.visible=landscape==='coast';
      this.winterCaps.forEach(c=>c.visible=this.snowy);
      this.coastalRails.forEach(c=>c.visible=landscape==='coast');
      this.forestDetails.forEach(c=>c.visible=landscape==='forest');
      this.coastDetails.forEach(c=>c.visible=landscape==='coast');
      this.easternHills.visible=landscape!=='coast';
      this.coastalWater.color.setHex(night?0x28485f:evening?0x6f9ca7:0x438fa9);
      const cloudy=['overcast','rain','storm','fog','snow'].includes(w.kind);
      const horizon=night?0x344961:evening?0xe5b998:cloudy?0xb7c7cf:0xd5e7ee;
      this.scene.background=new THREE.Color(horizon);this.scene.fog=new THREE.Fog(horizon,w.kind==='fog'?9:24,w.kind==='fog'?41:110);
      this.skyMaterial.uniforms.top.value.setHex(night?0x10213c:evening?0x7994bf:cloudy?0x869ba9:0x8ac6e8);
      this.skyMaterial.uniforms.horizon.value.setHex(horizon);
      this.sunsetDisc.visible=evening&&!cloudy;
      this.ambient.intensity=night?1.28:cloudy?1.8:2.2;
      this.sun.color.setHex(night?0xa9c8ff:evening?0xffc798:0xffe6c6);
      this.sun.intensity=night?.7:cloudy?.65:evening?1.65:2.3;
      this.ground.color.setHex(this.snowy?0xdbe4e6:landscape==='coast'?0xb5b78a:w.season==='autumn'?0x999064:0x829c64);
      this.foliage.color.setHex(this.snowy?0x748879:w.season==='autumn'?0xb78a48:0x567b46);
      this.grass.color.setHex(this.snowy?0xcbd6d4:landscape==='coast'?0x9da774:w.season==='autumn'?0xa99a64:0x729351);
      this.hill.color.setHex(this.snowy?0xc8d4d8:w.season==='autumn'?0x99926f:0x708e70);
      this.warmWindow.emissiveIntensity=night?.48:evening?.2:0;
      this.roadGlow.opacity=night?.29:evening?.12:0;
      this.road.color.setHex(w.kind==='rain'||w.kind==='storm'?0x3c474f:0x525b62);
      this.lamp.color.setHex(night||evening?0xffd697:0xbfc6c4);
      this.lights.forEach(l=>l.visible=night||evening||cloudy);
      this.miniLights.forEach(l=>l.visible=night||evening||cloudy);
      this.headlamps.forEach(l=>l.visible=night||evening||w.kind==='fog'||w.kind==='rain'||w.kind==='storm');
      for(const s of this.segments)for(const child of s.children){
        if(child.name==='roadside-house')child.visible=!rural&&landscape!=='coast';
        if(child.name==='roadside-forest')child.visible=rural;
      }
      this.precipitation.visible=['rain','storm','snow'].includes(w.kind);
      (this.precipitation.material as THREE.PointsMaterial).size=w.kind==='snow'?.13:.055;
    }
    const p=rideProgress(ride,now),t=p*(ride.endsAt-ride.startedAt)/1000;
    for(let i=0;i<this.segments.length;i++)this.segments[i].position.z=((i*24-t*14+72)%216+216)%216-72;
    const model=taxi?this.taxi:mini?this.mini:this.car;model.position.y=.025+Math.sin(t*9)*.012;
    for(const child of model.children)if(child.name==='travel-wheel')child.rotation.x=t*14/(mini?.31:.43);
    const shot=rideCameraPose(p,aspect,this.reducedMotion?.matches??false,mini);
    if(this.camera.aspect!==shot.aspect){this.camera.aspect=shot.aspect;this.camera.updateProjectionMatrix();}
    this.camera.position.set(1.7+Math.sin(shot.angle)*shot.distance,shot.height,-Math.cos(shot.angle)*shot.distance);
    this.camera.lookAt(1.7,shot.targetY,.10);
    if(this.precipitation.visible){
      for(let i=0;i<150;i++){this.drops[3*i]=((i*73%137)/137-.5)*17;
        this.drops[3*i+1]=((i*.713-t*(this.weather==='snow'?.8:5))%7+7)%7;
        this.drops[3*i+2]=((i*37%139)/139*28-t*5%28+28)%28-12;}
      this.precipitation.geometry.attributes.position.needsUpdate=true;
    }
  }
}
