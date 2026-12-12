import * as THREE from 'three';
import { DOG_LEASHES, type DogLeashId } from '../shared/petShop';
import { finish } from './ArtKit';
function box(group:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),finish(color,'metal'));
  mesh.position.set(x,y,z);
  group.add(mesh);
}

type Product = typeof DOG_LEASHES[number];

export function leashHandle(product:Product) {
  const grip=new THREE.Group();
  const trim=product.id==='hunter-premium'?0xd1a76b:0x9ca5a7;
  if(product.retractable){
    const caseMesh=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),finish(product.color,'wood'));
    caseMesh.scale.set(.051,.046,.023);
    caseMesh.position.set(0,.026,.072);
    grip.add(caseMesh);
    const loop=new THREE.Mesh(new THREE.TorusGeometry(.035,.009,5,14),finish(0x282731,'wood'));
    loop.scale.set(.88,1.3,1);
    loop.position.set(0,-.013,.018);
    loop.rotation.y=Math.PI/2;
    grip.add(loop);
    box(grip,.029,.012,.034,0,.066,.059,0x332127);
  }else{
    const loop=new THREE.Mesh(new THREE.TorusGeometry(.037,.007,4,16),finish(product.color,'fabric'));
    loop.rotation.y=Math.PI/2;
    loop.scale.set(1,1.51,1.15);
    loop.position.z=.022;
    grip.add(loop);
    box(grip,.021,.022,.036,0,-.025,.058,trim);
    if(product.id==='hunter-premium')box(grip,.020,.008,.027,0,.036,.034,0xbeb9a3);
  }
  return grip;
}

const rings=17, sides=5, flecks=10;


export class DistrictLeash {
  readonly root=new THREE.Group();
  private readonly models=new Map(DOG_LEASHES.map(product=>[product.id,leashHandle(product)]));
  private readonly geometry=new THREE.BufferGeometry();
  private readonly positions=new THREE.BufferAttribute(new Float32Array(rings*sides*3),3).setUsage(THREE.DynamicDrawUsage);
  private readonly material=new THREE.MeshStandardMaterial({roughness:.88});
  private readonly line=new THREE.Mesh(this.geometry,this.material);
  private readonly clip=new THREE.Mesh(new THREE.TorusGeometry(.018,.0047,5,10),finish(0xb7af99,'metal'));
  private readonly spray=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.021),new THREE.MeshBasicMaterial({color:0xffffff}),flecks);
  private readonly burst=new THREE.Object3D();
  private readonly along=new THREE.Vector3();
  private readonly span=new THREE.Vector3();
  private readonly across=new THREE.Vector3();
  private readonly normal=new THREE.Vector3();
  private readonly p=new THREE.Vector3();
  private readonly start=new THREE.Vector3();
  private readonly trim=new THREE.Vector3(0,0,.065);

  constructor(){
    const indices:number[]=[];
    for(let i=0;i<rings-1;i++)for(let j=0;j<sides;j++){
      const a=i*sides+j,b=i*sides+(j+1)%sides,c=b+sides,d=a+sides;
      indices.push(a,b,d,b,c,d);
    }
    this.geometry.setIndex(indices);
    this.geometry.setAttribute('position',this.positions);
    this.line.frustumCulled=false;
    this.spray.frustumCulled=false;
    for(let i=0;i<flecks;i++)this.spray.setColorAt(i,new THREE.Color(i%3===0?0x657944:0x9b775e));
    this.models.forEach(model=>this.root.add(model));
    this.root.add(this.line,this.clip,this.spray);
    this.root.visible=false;
  }

  update(scene:THREE.Scene,id:DogLeashId,palm:THREE.Vector3,collar:THREE.Vector3,attached:boolean,holding:boolean,
    yaw:number,spray?:{age:number;yaw:number;side:number;point:THREE.Vector3}){
    if(this.root.parent!==scene)scene.add(this.root);
    this.root.visible=true;
    const product=DOG_LEASHES.find(item=>item.id===id)!;
    const handle=this.models.get(id)!;
    this.models.forEach(model=>{model.visible=model===handle&&holding;});
    handle.position.copy(palm);
    const dx=collar.x-palm.x,dz=collar.z-palm.z;
    // The outlet faces the dog, not his arbitrary head/body direction.
    // Near clipping contact keep a stable heading rather than spinning.
    handle.rotation.set(.16,Math.hypot(dx,dz)>.12?Math.atan2(dx,dz):yaw,0);
    this.line.visible=this.clip.visible=attached;
    this.spray.visible=!!spray;
    if(spray){
      for(let i=0;i<flecks;i++){
        const t=Math.max(0,Math.min(1,spray.age/.23-i*.023));
        const x=(i%2===0?1:-1)*spray.side*(.018+i%4*.039)*t;
        this.burst.position.set(x,.012+Math.sin(Math.PI*t)*(.043+i%3*.033),-t*(.22+i%5*.055))
          .applyAxisAngle(THREE.Object3D.DEFAULT_UP,spray.yaw).add(spray.point);
        this.burst.position.y=Math.max(.014,this.burst.position.y-.012);
        this.burst.rotation.set(t*9, i, t*5);
        this.burst.scale.setScalar(Math.min(1,t*17,(1-t)*4));
        this.burst.updateMatrix();
        this.spray.setMatrixAt(i,this.burst.matrix);
      }
      this.spray.instanceMatrix.needsUpdate=true;
    }
    if(!attached)return;
    this.start.copy(this.trim).applyEuler(handle.rotation).add(palm);
    this.clip.position.copy(collar);
    this.clip.rotation.y=yaw+Math.PI/2;
    this.span.subVectors(collar,this.start);
    const length=this.span.length();
    const slack=product.retractable?.052+.08*Math.max(0,1-length):Math.min(.20,Math.max(.018,(product.length-length)*.26));
    const radius=product.retractable?.0044:product.id==='hunter-premium'?.010:.008;
    this.material.color.setHex(product.color);
    for(let i=0;i<rings;i++){
      const t=i/(rings-1);
      this.p.lerpVectors(this.start,collar,t);
      this.p.y=Math.max(.06,this.p.y-4*slack*t*(1-t));
      this.along.copy(this.span);
      this.along.y-=4*slack*(1-2*t);
      this.along.normalize();
      this.across.set(-this.along.z,0,this.along.x).normalize();
      if(this.across.lengthSq()<.01)this.across.set(1,0,0);
      this.normal.crossVectors(this.across,this.along).normalize();
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides;
        const c=Math.cos(a)*radius,s=Math.sin(a)*radius*(product.retractable?1:.53);
        this.positions.setXYZ(i*sides+j,this.p.x+this.across.x*c+this.normal.x*s,this.p.y+this.across.y*c+this.normal.y*s,
          this.p.z+this.across.z*c+this.normal.z*s);
      }
    }
    this.positions.needsUpdate=true;
    this.geometry.computeVertexNormals();
  }
}
