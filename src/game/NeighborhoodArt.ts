import * as THREE from 'three';
import {batchRigidParts,cube,drum,finish,orb,softCube} from './ArtKit';
import {freezeLocalTransforms} from './StaticTransforms';
import {NEIGHBOR_HOMES} from '../shared/neighborHomes';
import {RESIDENTIAL_LOTS,RESIDENTIAL_STYLES,RESIDENTIAL_WING,residentialGate,residentialPorchWidth} from '../shared/residentialHomes';
import {buildNeighborYard} from './NeighborYardArt';
import {painted,type LocationResources} from './LocationArt';

export type XYZ = [number,number,number];
export type ResidenceSurface = NonNullable<Parameters<typeof finish>[1]>;
export const residenceBox=(parent:THREE.Object3D,size:XYZ,at:XYZ,color:number,surface:ResidenceSurface='wood',geometry:THREE.BufferGeometry=cube)=>{
  const mesh=new THREE.Mesh(geometry,finish(color,surface));
  mesh.position.set(...at);
  mesh.scale.set(...size);
  parent.add(mesh);
  return mesh;
};
export function residenceRod(parent:THREE.Object3D,a:XYZ,b:XYZ,r:number,color:number,surface:ResidenceSurface='wood'){
  const direction=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const mesh=residenceBox(parent,[r,direction.length(),r],[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],color,surface,drum);
  mesh.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,direction.normalize());
}
export function residencePlant(root:THREE.Object3D,x:number,z:number,size:number,color=0x657f4a,y=0){
  residenceBox(root,[size*.40,size*.26,size*.40],[x,y+size*.13,z],0xa67156,'ceramic',drum);
  for(let i=0;i<7;i++){
    const a=i*2.39,b=size*(.1+.05*(i%3)),h=size*(.39+.08*(i%3));
    const f=residenceBox(root,[size*.16,size*.42,size*.12],[x+Math.cos(a)*b,y+h,z+Math.sin(a)*b],i%3?color:0x9ca562,'wood',orb);
    f.rotation.set(Math.sin(a)*.70,0,-Math.cos(a)*.70);
  }
}
function tree(root:THREE.Group,x:number,z:number,scale:number,color:number){
  residenceRod(root,[x,0,z],[x+.11*scale,2.4*scale,z],.085*scale,0x806248);
  for(let i=0;i<5;i++){
    const a=i*2.4,h=(1.68+(i%3)*.33)*scale,r=(i===4?.14:.43)*scale;
    residenceRod(root,[x,1.15*scale,z],[x+Math.cos(a)*r,h,z+Math.sin(a)*r],.055*scale,0x917455);
    residenceBox(root,[.92*scale,.79*scale,.86*scale],[x+Math.cos(a)*r,h,z+Math.sin(a)*r],i===3?0x9aab63:color,'wood',orb);
  }
}
function hedge(root:THREE.Group,x:number,z:number,r:number,color:number){
  for(let j=0;j<4;j++)residenceBox(root,[r*.57,r*.54,r*.52],[x+(j-1.5)*r*.23,r*(.39+(j%2)*.07),z+Math.sin(j*3)*r*.11],
    j%2?color:0x81a05e,'wood',orb);
}

type Lot=typeof RESIDENTIAL_LOTS[number];
const eaveFor=(lot:Lot)=>lot.contact==='vanya'?2.78:lot.contact==='kuzya'?2.86:2.72;
function profile(lot:Lot):[number,number][]{
  const roof=RESIDENTIAL_STYLES[lot.contact].roof;
  if(roof==='flat')return [[-.5,.10],[.5,.10]];
  if(roof==='shed')return [[-.5,.13],[.5,1.02]];
  if(roof==='butterfly')return [[-.5,.83],[.11,.12],[.5,.71]];
  if(roof==='saltbox')return [[-.5,.02],[-.20,1.39],[.5,.02]];
  if(roof==='dutch')return [[-.5,.02],[-.35,.96],[-.15,1.24],[.15,1.24],[.35,.96],[.5,.02]];
  return [[-.5,.02],[0,roof==='gable'?1.48:1.10],[.5,.02]];
}
function roof(root:THREE.Group,lot:Lot,eave:number,detailed:boolean){
  const style=RESIDENTIAL_STYLES[lot.contact], [wall,color,trim]=style.colors;
  const w=lot.width,d=lot.depth, points=profile(lot),hip=style.roof==='hip';
  const leaves:number[]=[];
  const triangle=(a:XYZ,b:XYZ,c:XYZ)=>leaves.push(...a,...b,...c);
  if(hip){
    const l=w/2+.24,n=d/2+.24,k=n*.37;
    const a:XYZ=[-l,eave,n],b:XYZ=[l,eave,n],c:XYZ=[l,eave,-n],q:XYZ=[-l,eave,-n];
    const p:XYZ=[0,eave+1.24,k],s:XYZ=[0,eave+1.24,-k];
    triangle(a,b,p);triangle(b,c,s);triangle(b,s,p);triangle(c,q,s);triangle(q,a,p);triangle(q,p,s);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));g.computeVertexNormals();
    const slope=new THREE.Mesh(g,finish(color,'ceramic'));
    slope.name='Скаты вальмовой крыши';
    root.add(slope);
  }else{
    for(let i=1;i<points.length;i++){
      const [x0,h0]=points[i-1],[x1,h1]=points[i],span=(x1-x0)*w;
      const angle=Math.atan2(h1-h0,span),len=Math.hypot(span,h1-h0);
      const top=residenceBox(root,[len+.17,.155,d+.62],[(x0+x1)*w/2,eave+(h0+h1)/2,0],color,'ceramic');
      top.rotation.z=angle;
      if(detailed){
        for(let z=-d/2-.22;z<d/2+.24;z+=.52){
          const seam=residenceBox(root,[len+.13,.030,.023],[top.position.x,top.position.y+.084,z],color===0x353d40?0x65706b:0x9a856f,'ceramic');
          seam.rotation.z=angle;
        }
      }
      for(const s of [-1,1]){
        const face=residenceBox(root,[len+.21,.097,.083],[top.position.x,top.position.y-.012,s*(d/2+.33)],trim,'wood');
        face.rotation.z=angle;
        const z=s*(d/2+.008),a:XYZ=[x0*w,eave,z],b:XYZ=[x1*w,eave,z],c:XYZ=[x1*w,eave+h1,z],q:XYZ=[x0*w,eave+h0,z];
        const positions=s>0?[...a,...b,...c,...a,...c,...q]:[...a,...c,...b,...a,...q,...c];
        const shape=new THREE.BufferGeometry();
        shape.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));shape.computeVertexNormals();
        const uv=new THREE.Float32BufferAttribute(new Float32Array(12),2);shape.setAttribute('uv',uv);
        root.add(new THREE.Mesh(shape,finish(wall,'ceramic')));
      }
    }
  }
  if(style.roof==='cross'){
    const nw=w*.43,nx=-w*.26,dormerD=d*.72;
    residenceBox(root,[nw,1.08,dormerD],[nx,eave+.22,d*.24],wall,'ceramic');
    for(const s of [-1,1]){
      const r=residenceBox(root,[nw*.60,.16,dormerD+.48],[nx+s*nw*.252,eave+.86,d*.24],color,'ceramic');
      r.rotation.z=-s*.465;
    }
  }
  if(style.roof==='gable'||style.roof==='saltbox'||style.roof==='hip')
    residenceBox(root,[.48,1.32,.56],[w*.31,eave+.55,-d*.20],0xa27766,'ceramic',softCube);
}
function glazing(root:THREE.Group,x:number,z:number,w:number,h:number,y:number,trim:number,glass:THREE.Material,shutter?:number){
  residenceBox(root,[w+.18,h+.17,.13],[x,y,z],trim,'wood',softCube);
  const pane=new THREE.Mesh(cube,glass);
  pane.scale.set(w,h,.06);pane.position.set(x,y,z+.09);root.add(pane);
  for(const s of [-1,1]) {
    residenceBox(root,[w,.045,.080],[x,y+s*h*.24,z+.129],trim);
    if(shutter)residenceBox(root,[.21,h+.03,.09],[x+s*(w/2+.25),y,z],shutter,'wood',softCube);
  }
  residenceBox(root,[.043,h,.08],[x,y,z+.13],trim);
  residenceBox(root,[w+.24,.08,.28],[x,y-h*.51,z+.09],trim,'ceramic',softCube);
}

function shell(lot:Lot,glass:THREE.Material,detailed:boolean){
  const group=new THREE.Group(),style=RESIDENTIAL_STYLES[lot.contact];
  const [wall,roofColor,trim,accent]=style.colors,w=lot.width,d=lot.depth,face=d/2,eave=eaveFor(lot);
  group.position.set(lot.x,0,lot.z);
  residenceBox(group,[w+.24,.20,d+.24],[0,-.055,0],0xb4a58c,'ceramic',softCube);
  residenceBox(group,[w,eave,d-.23],[0,eave*.5,-.116],wall,'ceramic');
  const jamb=(w-1.10)/2;
  for(const side of [-1,1])residenceBox(group,[jamb,eave,.24],[side*(.55+jamb/2),eave*.5,face-.12],wall,'ceramic');
  residenceBox(group,[1.12,eave-2.00,.24],[0,2+(eave-2)*.5,face-.12],wall,'ceramic');
  residenceBox(group,[w+.045,.18,d+.043],[0,.14,0],trim,'ceramic');
  roof(group,lot,eave,detailed);
  const wide=style.roof==='flat'||style.roof==='butterfly'||style.roof==='shed';
  for(const side of [-1,1]){
    const tall=style.roof==='dutch'||wide&&side===1,wx=side*w*(wide?.32:.29);
    glazing(group,wx,face+.075,tall?1.73:style.roof==='cross'?1.6:1.28,tall?1.48:.96,tall?1.42:1.57,trim,glass,!wide?accent:undefined);
    if(detailed){
      const bay=new THREE.Group();
      bay.rotation.y=side*Math.PI/2;bay.position.set(side*(w*.5+.045),0,-d*.19);
      glazing(bay,0,0,tall?1.53:1.12,1,1.58,trim,glass);
      bay.updateMatrix();
      for(const mesh of [...bay.children]){mesh.applyMatrix4(bay.matrix);group.add(mesh);}
    }
  }
  if(detailed&&wide){
    const trimEnd=w*.18;
    for(let n=0;n<11;n++){
      const x=-trimEnd+n*.135;
      residenceBox(group,[.046,eave-.29,.069],[x,eave*.5+.10,face+.062],trim,'wood');
    }
  }else if(detailed){
    for(let i=1;i<13;i++)residenceBox(group,[w-.032,.019,.019],[0,.19+i*.17,face+.018],wall===0xc3b899?0xab9c7d:0xc2b7a3,'ceramic');
  }
  residenceBox(group,[1.34,2.07,.15],[0,1.12,face+.085],trim,'wood',softCube);
  const leaf=new THREE.Group();
  leaf.name=detailed?'neighbor-door-'+(lot.old!==undefined?NEIGHBOR_HOMES[lot.old].id:lot.contact):'Distant entrance';
  leaf.position.set(-.51,.10,face+.174);
  residenceBox(leaf,[1.02,1.90,.12],[.51,.95,0],accent,'wood',softCube);
  for(const y of [.63,1.37])residenceBox(leaf,[.76,.42,.025],[.51,y,.068],accent,'ceramic',softCube);
  residenceBox(leaf,[.035,.13,.055],[.85,.99,.096],0xe2c082,'metal');
  group.add(leaf);
  if(detailed&&lot.contact==='vityok'){
    // Weathered exterior: irregular faded cladding and chipped lower trim.
    for(let i=0;i<16;i++){
      const side=i%2?1:-1,x=side*(.91+((i*37)%13)/13*(w*.5-1.25));
      const y=.30+Math.floor(i/4)*.16;
      residenceBox(group,[.12+(i%3)*.10,.032+(i%2)*.021,.003],[x,y,face+.033],i%3?0xa89878:0x95836b,'ceramic');
    }
    for(const side of [-1,1]){
      const x=side*w*.29;
      for(let j=0;j<4;j++)residenceBox(group,[.16,.012,.005],[x+side*.69,1.22+j*.13,face+.10],0x8c8067,'wood');
    }
  }
  const canopyWidth=residentialPorchWidth(lot.contact);
  residenceBox(group,[canopyWidth,.14,1.23],[0,2.22,face+.44],roofColor,'wood',softCube);
  residenceBox(group,[canopyWidth+.07,.11,1.14],[0,.040,face+.48],trim,'ceramic',softCube);
  for(const x of [-canopyWidth/2+.16,canopyWidth/2-.16])
    residenceBox(group,[.11,2.07,.11],[x,1.08,face+.91],trim,'wood');
  return group;
}

function yardPart(root:THREE.Group,lot:Lot,entry:THREE.Group,numberMap:THREE.Material,glow:THREE.Material,picking:THREE.Material){
  const [wall,roof,trim,accent]=RESIDENTIAL_STYLES[lot.contact].colors;
  const w=lot.width,f=lot.front,g=lot.gateZ+.55;
  const style=RESIDENTIAL_STYLES[lot.contact].yard;
  // Gate piers belong to the picking group, while the nearby foliage is scenery.
  for(const side of [-1,1]){
    const x=lot.x+side*.90;
    residenceBox(entry,[.18,1.0,.22],[x,.5,g],roof,'wood',softCube);
    residenceBox(entry,[.24,.072,.25],[x,1.03,g],trim,'ceramic');
  }
  const numbers=new THREE.Mesh(new THREE.PlaneGeometry(.31,.245),numberMap);
  const u=numbers.geometry.getAttribute('uv'),index=(lot.number-2)/2;
  for(let i=0;i<u.count;i++)u.setX(i,(index+u.getX(i))/8);
  numbers.position.set(lot.x+.90,.82,g+.115);entry.add(numbers);
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const x=lot.x+side*(1.08+i*(w*.5-1.17)/8);
      const height=style==='lounge'?.86:style==='utility'?.66:.75;
      const worn=lot.contact==='vityok';
      const ph=height*(worn&&i%4===0?.85:1);
      const p=residenceBox(root,[.087,ph,.095],[x,ph*.5,g],worn?[0x9b9279,0xc0ad8e,0x827a62][i%3]:i%2?trim:wall,'wood',softCube);
      p.rotation.z=worn&&i%3===0?(i%2?.13:-.09):0;
    }
    const length=w*.5-.86;
    for(const y of [.26,.54])residenceBox(root,[length,.075,.095],[lot.x+side*(.86+length*.5),y,g],style==='lounge'?roof:accent,'wood');
    const x=lot.x+side*w*.5;
    for(const z of [f+.25,f+2.42,g])residenceBox(root,[.14,.90,.14],[x,.45,z],trim,'wood',softCube);
    for(const y of [.31,.59])residenceBox(root,[.087,.076,g-f],[x,y,(g+f)/2],accent,'wood');
  }
  for(let k=0;k<11;k++){
    const z=f+1.04+k*.56;
    if(z>RESIDENTIAL_WING.walkZ+.2)break;
    residenceBox(root,[1.18,.042,.49],[lot.x,.016,z],[0xd0bda0,0xe3cfb0,0xc3af94][k%3],'ceramic',softCube);
  }
  const bx=lot.bayX,parkingZ=RESIDENTIAL_WING.walkZ-.09;
  residenceBox(root,[2.19,.027,3.55],[bx,.009,parkingZ],0xa1a097,'ceramic');
  for(const x of [bx-1,bx+1])residenceBox(root,[.035,.012,3.30],[x,.030,parkingZ],0xf4eadc,'ceramic');
  if(lot.old===undefined)for(const s of [-1,1]){
    const x=lot.x+s*(w*.29);
    residenceBox(root,[1.51,.135,.58],[x,.085,f+1.30],style==='utility'?0x9c7e62:0xbba380,'ceramic',softCube);
    for(let i=0;i<6;i++){
      if(lot.contact==='vityok'&&i%2===0)continue;
      const tx=x+(i-2.5)*.24,tz=f+1.30+Math.sin(i*7)*.14;
      residenceRod(root,[tx,.12,tz],[tx+.013,.31,tz],.024,0x668753);
      residenceBox(root,[.15,.12,.15],[tx,.32+(i%3)*.05,tz],[accent,0xe1bb63,0xe9a999][(i+lot.number)%3],'wood',orb);
    }
  }
  if(lot.old===undefined){
    const x=lot.x-w*.27,z=f+2.83;
    residenceBox(root,[2.08,.055,1.72],[x,.021,z],trim,'ceramic',softCube);
    for(const s of [-1,1])residenceBox(root,[.10,.47,.461],[x+s*.62,.235,z],roof);
    residenceBox(root,[1.56,.14,.56],[x,.47,z],accent,'fabric',softCube);
    residenceBox(root,[1.54,.42,.12],[x,.68,z-.25],accent,'fabric',softCube);
    tree(root,lot.x+w*.38,f+2.0,style==='utility'?.63:.78,style==='lounge'?0x968960:0x7d9954);
  }
  if(['deck','pergola','reading'].includes(style)){
    const x=lot.x+w*.31,z=f+2.4;
    for(const dx of [-.70,.70])for(const dz of [-.61,.61])
      residenceBox(root,[.077,1.91,.083],[x+dx,.955,z+dz],trim);
    for(let j=0;j<6;j++)residenceBox(root,[1.61,.094,.072],[x,1.91,z-.69+j*.27],accent);
  }
  residenceBox(root,[.10,.78,.11],[lot.x+1.38,.40,g-.29],trim);
  residenceBox(root,[.33,.24,.25],[lot.x+1.38,.85,g-.29],accent,'metal',softCube);
  residenceBox(root,[.18,.029,.023],[lot.x+1.38,.881,g-.157],trim,'metal');
  const label=new THREE.Mesh(cube,picking);
  label.scale.set(1.48,.78,.21);label.position.set(lot.x,.42,g);entry.add(label);
  const lamp=new THREE.Mesh(softCube,glow);lamp.scale.set(.18,.26,.14);lamp.position.set(lot.x+.86,1.93,f+.23);root.add(lamp);
}

export function buildNeighborhood(parent:THREE.Object3D,
  resources:LocationResources={textures:[],materials:[]},glass:THREE.Material=finish(0xa6c8c3,'ceramic')){
  const root=new THREE.Group();root.name='Жилая улица · 8 домов';parent.add(root);
  const ground=new THREE.Group();root.add(ground);
  const w=RESIDENTIAL_WING, span=w.limit-w.edge;
  for(const side of [-1,1]){
    const x=side*(w.limit+w.edge)/2;
    residenceBox(ground,[span+.08,.26,w.south-w.north+.46],[x,-.15,(w.south+w.north)/2],0x8da574,'ceramic');
    residenceBox(ground,[span+3,.055,1.62],[x-side*1.48,-.005,w.walkZ],0xd0bd9e,'ceramic');
    for(let i=0;i<6;i++){
      const x=side*(w.edge+1.8+i*3.44);
      residenceBox(ground,[2.73,.038,.055],[x,.026,w.walkZ+.66],0xe8d7b6,'ceramic');
      if(i%2===0)hedge(ground,x,w.north+.28,.62,0x688d57);
    }
    const road=new THREE.Group();
    residenceBox(road,[span+2.8,.07,2.64],[x-side*1.28,-.105,w.roadZ],0x787c77,'ceramic');
    for(let n=0;n<10;n++){
      const px=side*(w.edge-1+n*2.18);
      residenceBox(road,[.91,.009,.038],[px,-.061,w.roadZ],0xb9b19e,'ceramic');
    }
    batchRigidParts(road,true);root.add(road);
  }
  // Fill the rear foundation behind the existing lots without widening the plaza.
  residenceBox(ground,[57,.21,4.0],[0,-.133,w.north+1.75],0x91a675,'ceramic');
  batchRigidParts(ground,true);
  const numbers=painted(resources,512,64,ctx=>{
    for(let i=0;i<8;i++){
      ctx.fillStyle='#484846';ctx.fillRect(i*64+3,4,58,56);
      ctx.strokeStyle='#d5c7aa';ctx.lineWidth=2;ctx.strokeRect(i*64+6,7,52,50);
      ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff0d6';
      ctx.fillText(String(2+i*2),i*64+32,34);
    }
  });
  const plaque=new THREE.MeshStandardMaterial({map:numbers??null,color:0xe9dfcb,roughness:.7});
  const glow=new THREE.MeshStandardMaterial({color:0xf6d8a1,emissive:0xffbb72,emissiveIntensity:.05,roughness:.5});
  const picking=new THREE.MeshBasicMaterial({visible:false});
  resources.materials.push(plaque,glow,picking);
  const halo=painted(resources,64,64,ctx=>{
    const radial=ctx.createRadialGradient(32,32,1,32,32,32);
    radial.addColorStop(0,'rgba(255,221,157,.39)');
    radial.addColorStop(.58,'rgba(255,190,115,.17)');
    radial.addColorStop(1,'rgba(255,190,115,0)');
    ctx.fillStyle=radial;ctx.fillRect(0,0,64,64);
  });
  const lampWash=new THREE.MeshBasicMaterial({map:halo??null,transparent:true,opacity:halo?1:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  resources.materials.push(lampWash);
  const pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(3.1,2.44),lampWash,RESIDENTIAL_LOTS.length);
  const pool=new THREE.Object3D();
  pool.rotation.x=-Math.PI/2;
  for(const [index,lot] of RESIDENTIAL_LOTS.entries()){
    pool.position.set(lot.x+.53,.061,lot.front+1.12);pool.updateMatrix();pools.setMatrixAt(index,pool.matrix);
  }
  pools.visible=false;root.add(pools);
  const entries=new Map<string,THREE.Group>();
  const homes=RESIDENTIAL_LOTS.map(lot=>{
    const house=shell(lot,glass,true),model=shell(lot,glass,false);
    const yard=new THREE.Group(),entry=new THREE.Group();
    root.add(house,model,yard,entry);
    house.name=RESIDENTIAL_STYLES[lot.contact].title;model.visible=false;
    const frozen=new THREE.Group();
    if(lot.old!==undefined){
      // These small yards still belong to the existing ambient route and prop system.
      const old=NEIGHBOR_HOMES[lot.old];
      frozen.position.set(old.x,0,old.z);buildNeighborYard(frozen,old,lot.old);yard.add(frozen);
    }
    yardPart(yard,lot,entry,plaque,glow,picking);
    batchRigidParts(house,true);batchRigidParts(model,true);batchRigidParts(yard,true);
    freezeLocalTransforms(model);
    entries.set(residentialGate(lot.contact),entry);
    return {house,model,yard,lot};
  });
  return {root,entries,homes,setNight(night:boolean){glow.emissiveIntensity=night?1.24:.045;pools.visible=night;}};
}
