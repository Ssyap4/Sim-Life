import * as THREE from 'three';
import {
  CROPS, CROP_IDS, GARDEN_BEDS, GARDEN_ENTRY, GARDEN_TAP, GREENHOUSE, GARDEN_SHOP_DISPLAY, gardenStage, gardenWet,
  type CropId, type GardenState,
} from '../shared/garden';

const box = new THREE.BoxGeometry(1, 1, 1);
const round = new THREE.SphereGeometry(1, 10, 7);
const tube = new THREE.CylinderGeometry(.70, 1, 1, 6);
const pebble = new THREE.IcosahedronGeometry(1,0);
const bulb = new THREE.SphereGeometry(1, 10, 8);
const positions = [-1,0,0, -.55,0,.37, .1,0,.48, .66,0,.32, 1,0,0, .66,0,-.32, .1,0,-.48, -.55,0,-.37, 0,.22,0];
const leaf = new THREE.BufferGeometry();
leaf.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
leaf.setIndex([8,1,0,8,2,1,8,3,2,8,4,3,8,5,4,8,6,5,8,7,6,8,0,7]);
leaf.computeVertexNormals();
const pickOnly=new THREE.MeshBasicMaterial({visible:false});
const matte = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.83 });
const leafMat = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.87, side:THREE.DoubleSide });
const glass = new THREE.MeshBasicMaterial({ color:0xaedfd5, transparent:true, opacity:.15, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true });
const slope = new THREE.PlaneGeometry(1,1);
export const gardenSharedGeometry=[box,round,tube,bulb,leaf,slope,pebble];
const frameColor = 0x42635c, agedMetal = 0x73928a, potColor=0xb06c4c;
const soilDry=0x594237,soilWet=0x392d27;
class Shapes {
  private bins=new Map<THREE.BufferGeometry,{ matrix:THREE.Matrix4; color:THREE.Color }[]>();
  private transform=new THREE.Object3D();
  add(g:THREE.BufferGeometry,color:number|string,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0){
    this.transform.position.set(x,y,z);
    this.transform.scale.set(w,h,d);
    this.transform.rotation.set(rx,ry,rz);
    this.transform.updateMatrix();
    const parts=this.bins.get(g)??[];
    parts.push({matrix:this.transform.matrix.clone(),color:new THREE.Color(color)});
    this.bins.set(g,parts);
  }
  block(c:number|string,x:number,y:number,z:number,w:number,h:number,d:number,rz=0){
    this.add(box,c,x,y,z,w,h,d,0,0,rz);
  }
  bar(c:number,x:number,y:number,z:number,tx:number,ty:number,tz:number,r:number){
    const from = new THREE.Vector3(x,y,z), to = new THREE.Vector3(tx,ty,tz);
    const delta = to.clone().sub(from), mid = from.lerp(to,.5);
    this.transform.position.copy(mid);
    this.transform.scale.set(r,delta.length(),r);
    this.transform.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,delta.normalize());
    this.transform.updateMatrix();
    const parts=this.bins.get(tube)??[];
    parts.push({matrix:this.transform.matrix.clone(),color:new THREE.Color(c)});
    this.bins.set(tube,parts);
  }
  merge(source:Shapes,x:number,z:number){
    for(const [g,parts] of source.bins){
      const combined=this.bins.get(g)??[];
      for(const part of parts){
        part.matrix.elements[12]+=x;
        part.matrix.elements[14]+=z;
        combined.push(part);
      }
      this.bins.set(g,combined);
    }
  }
  mesh(parent:THREE.Group){
    for(const [g,parts] of this.bins){
      const o=new THREE.InstancedMesh(g,g===leaf?leafMat:matte,parts.length);
      parts.forEach(({matrix,color},i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color);});
      o.computeBoundingSphere();
      parent.add(o);
    }
  }
}

function panel(parent:THREE.Group,x:number,y:number,z:number,w:number,h:number,rx=0,ry=0){
  const mesh=new THREE.Mesh(slope,glass);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,1);
  mesh.rotation.set(rx,ry,0,'YXZ');
  parent.add(mesh);
}

// Preserve each camera cutaway group, but draw all of its panes in one call.
function batchGlass(parent:THREE.Group){
  const panes=parent.children.filter((o):o is THREE.Mesh=>o instanceof THREE.Mesh&&o.geometry===slope&&o.material===glass);
  if(panes.length<2)return;
  const batch=new THREE.InstancedMesh(slope,glass,panes.length);
  batch.name='Garden glazing';
  for(const [i,pane] of panes.entries()){
    pane.updateMatrix();batch.setMatrixAt(i,pane.matrix);pane.removeFromParent();
  }
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();parent.add(batch);
}
function label(parent:THREE.Group,title:string,subtitle:string,w:number,h:number,x:number,y:number,z:number) {
  if(typeof document==='undefined'){
    const texture=new THREE.Texture(),material=new THREE.MeshBasicMaterial({color:0x284d43});
    const sign=new THREE.Mesh(slope,material);
    sign.position.set(x,y,z);sign.scale.set(w,h,1);parent.add(sign);
    return {texture,material};
  }
  const page=document.createElement('canvas');
  page.width=768;page.height=192;
  const ctx=page.getContext('2d')!;
  ctx.fillStyle='#284d43';ctx.fillRect(0,0,768,192);
  ctx.strokeStyle='#92ad87';ctx.lineWidth=3;ctx.strokeRect(12,12,744,168);
  ctx.beginPath();ctx.ellipse(76,88,24,43,.62,0,Math.PI*2);ctx.fillStyle='#a7c3a0';ctx.fill();
  ctx.beginPath();ctx.moveTo(52,127);ctx.lineTo(98,54);ctx.strokeStyle='#507863';ctx.lineWidth=4;ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fcf1d8';ctx.font='600 55px Georgia';ctx.fillText(title,421,79,620);
  ctx.fillStyle='#c8dcc0';ctx.font='500 23px sans-serif';ctx.fillText(subtitle,421,134,590);
  const texture=new THREE.CanvasTexture(page);texture.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.MeshBasicMaterial({map:texture});
  const sign=new THREE.Mesh(slope,material);
  sign.position.set(x,y,z);sign.scale.set(w,h,1);
  parent.add(sign);
  return {texture,material};
}

export const GARDEN_SOIL_Y=.49;
const colors = {
  tomato:[0x3e773c,0x538b42,0x76a054], cucumber:[0x47774a,0x6a944e,0x8aaa60],
  potato:[0x537947,0x68934c,0x84a563], carrot:[0x47854b,0x6c9a48,0x8aaf5b],
  onion:[0x537d64,0x6b9774,0x8faf82], garlic:[0x749475,0x8ca78a,0xafbc93],
  herbs:[0x467c40,0x659849,0x89ae54], rosemary:[0x456750,0x66866b,0x8a9e77],
  mint:[0x377e59,0x57a271,0x83b179],
  beet:[0x537448,0x748f52,0x91ab62], cabbage:[0x57814b,0x84a85f,0xa9c77b], bellPepper:[0x39734b,0x558d4c,0x83a45d],
  zucchini:[0x47774a,0x67984a,0x87a65a], eggplant:[0x47704d,0x64865b,0x83a06f], basil:[0x387848,0x5b974b,0x8ab065],
};
const stageScale=[0,0,.25,.63,.88,1];
function plantStem(crop:CropId,stage:number,seed:number,i:number){
  const vine=crop==='tomato'||crop==='cucumber',size=stageScale[stage];
  const height=(vine?(crop==='tomato'?.94:1.04):crop==='mint'?.34:.44)*size;
  return {x:(vine&&i===1?-GARDEN_BEDS[seed].side*.40:i%2===0?-.23:.21)+.026*Math.sin(seed*18+i*5),
    z:(vine?-.48:-.54)+i*(vine?.45:.211),
    top:GARDEN_SOIL_Y+height*(.84+.12*Math.sin(i+seed)+.05*i/(vine?3:6))};
}
function vineFruit(stem:ReturnType<typeof plantStem>,i:number,j:number,side:number){
  const angle=i===1&&j===0?-side*Math.PI/2:i*1.2+j*2.15;
  return {angle,x:stem.x+Math.sin(angle)*.14,y:stem.top-(j+1)*.126,z:stem.z+Math.cos(angle)*.15};
}
export function gardenHarvestPoint(index:number,crop?:CropId){
  const bed=GARDEN_BEDS[index];
  if(crop==='tomato'||crop==='cucumber'){
    const stem=1,fruit=0;
    const target=vineFruit(plantStem(crop,5,index,stem),stem,fruit,bed.side);
    return {x:bed.x+target.x,y:target.y-(crop==='cucumber'?.035:0),z:bed.z+target.z};
  }
  if(crop==='bellPepper'){const t=plantStem(crop,5,index,2);return {x:bed.x+t.x,y:t.top-.12,z:bed.z+t.z+.12};}
  return {x:bed.x-bed.side*.54,y:GARDEN_SOIL_Y+.09,z:bed.z};
}
function botanicals(s:Shapes,crop:CropId,stage:number,seed:number){
  const palette=colors[crop],size=stageScale[stage];
  if(stage<2){
    if(stage===1)for(let i=0;i<5;i++)s.add(round,0x45352b,(i%2?.23:-.23),.486,-.51+i*.25,.105,.017,.087);
    return;
  }
  const vine=crop==='tomato'||crop==='cucumber', roots=crop==='carrot'||crop==='onion'||crop==='garlic';
  const narrow=crop==='rosemary'||crop==='herbs'||crop==='carrot'||crop==='onion'||crop==='garlic';
  for(let i=0;i<(vine?3:6);i++){
    const stem=plantStem(crop,stage,seed,i),{x,z,top}=stem;
    if(vine&&stage>=3){
      s.bar(0xa48659,x+.085,.46,z+.06,x+.10,1.63,z+.06,.022);
      if(i<2)s.bar(0xa48659,x+.085,1.56,z+.06,(i%2===0?.31:-.14),1.56,z+.51,.014);
      s.block(0xc3b992,x+.06,top-.12,z+.03,.115,.019,.027);
    }
    if(crop==='cabbage'){
      for(let k=0;k<8;k++){const a=k*2.39;const r=.14*size; s.add(leaf,palette[k%3],x+Math.cos(a)*r,.51+.065*size,z+Math.sin(a)*r,.24*size,.13*size,.16*size,0,a,.4);}
      if(stage>=4)s.add(bulb,palette[2],x,.52+.11*size,z,.15*size,.12*size,.15*size);
      continue;
    }
    // Bulbs produce upright leaves from the soil, not branching miniature trees.
    if(crop==='onion'||crop==='garlic'){
      for(let k=0;k<6;k++){
        const angle=k*2.39+seed*.8+i*1.1;
        const height=(crop==='onion'?.43:.37)*size*(.72+.28*Math.sin(k*1.7+i));
        const lean=(crop==='onion'?.055:.10)*size;
        const cx=x+Math.cos(angle)*lean,cz=z+Math.sin(angle)*lean;
        s.add(leaf,palette[k%3],cx,.49+height*.48,cz,height*.52,.10*size,
          (crop==='onion'?.016:.035)*size,0,-angle,1.21+.18*Math.sin(k));
      }
      if(stage>=4){
        s.add(bulb,crop==='onion'?0xc89453:0xd9c8b3,x,.508,z,.058*size,.036,.067*size);
        if(crop==='garlic')for(let j=0;j<4;j++)s.add(bulb,0xe6d7c5,x+Math.sin(j*1.57)*.032,.509,z+Math.cos(j*1.57)*.032,.030,.023,.032);
      }
      continue;
    }
    const branches=narrow?5:vine?6:5;
    s.bar(palette[0],x,.475,z,x+.025,top,z,.017*size+.006);
    for(let k=0;k<branches;k++) {
      const angle=k*2.39+seed*.8+i*1.1;
      const yy=.50+(top-.50)*(vine?(k+1)/(branches+1):.56+.04*k);
      const spread=(vine?.25:narrow?.19:.22)*size*(1-k*.045);
      const lx=x+Math.sin(angle)*spread,lz=z+Math.cos(angle)*spread;
      s.bar(palette[k%3],x,yy,z,lx,yy+.075*size,lz,.010*size+.003);
      const scale=(crop==='tomato'?.23:crop==='cucumber'?.22:crop==='carrot'?.19:narrow?.17:crop==='mint'?.19:.18)*size;
      const width=narrow?(crop==='rosemary'?.19:crop==='carrot'?.32:.35):crop==='cucumber'?.86:crop==='tomato'?.56:.78;
      s.add(leaf,palette[k%3],lx,yy+.081*size,lz,scale,.17*size,scale*width,.22*Math.sin(k),angle,.48*Math.cos(k));
      if(crop==='tomato'||crop==='herbs'||crop==='rosemary'){
        for(const side of [-1,1]){
          const fork=crop==='tomato'?.65:.55;
          s.add(leaf,palette[(k+1)%3],lx+side*scale*.43,yy+.061*size,lz+scale*.42,scale*fork,.11*size,scale*.26,.19,angle+side*1.04,.21*side);
        }
      }
    }
    if(vine&&stage>=4){
      for(let j=0;j<(crop==='tomato'?3:2);j++){
        const {angle:a,x:fx,y:fy,z:fz}=vineFruit(stem,i,j,GARDEN_BEDS[seed].side),green=stage===4;
        s.bar(palette[0],x,fy+.11,z,fx,fy+.035,fz,.011);
        if(crop==='tomato'){
          s.add(bulb,green?(j===0?0xce935c:0x9cae50):[0xc83330,0xe45437,0xf07143][j],
            fx,fy,fz,.070+stage*.009,.067+stage*.007,.072+stage*.009,0,a);
          for(let petal=0;petal<4;petal++)s.add(leaf,0x47753c,fx,fy+.078,fz,.059,.044,.039,0,petal*Math.PI/2);
        } else {
          s.add(bulb,green?0x91aa58:0x3c6b3b,fx,fy-.037,fz,.047,.14,.047,0,a,.20*(j?1:-1));
          for(let dot=0;dot<4;dot++)s.add(round,0x9eae61,fx+.044*Math.cos(dot*2),fy-.096+dot*.041,fz+.044*Math.sin(dot*2),.006,.010,.006);
        }
      }
      if(crop==='cucumber')s.add(bulb,0xf0cd67,x-.12,top,z,.047,.034,.042);
    }
    if((crop==='zucchini'||crop==='eggplant')&&stage>=4){
      const a=i*2.39,fx=x+Math.sin(a)*.12,fz=z+Math.cos(a)*.12,fy=crop==='zucchini'?.55:top-.13;
      s.add(bulb,stage===4?0x8fa856:crop==='zucchini'?0x628743:0x503455,fx,fy,fz,.062,crop==='zucchini'?.074:.12,crop==='zucchini'?.15:.064,0,a,.13);
      s.add(leaf,0x527c43,fx,fy+.065,fz,.050,.04,.05,0,a);
    }
    if(crop==='beet'&&stage>=4)s.add(bulb,0x9b3851,x,.515,z,.066*size,.04,.067*size);
    if(crop==='bellPepper'&&stage>=4)for(let k=0;k<3;k++){
      const a=k*2.1,fx=x+Math.sin(a)*.12,fz=z+Math.cos(a)*.12,fy=top-.12;
      s.bar(palette[0],x,top, z,fx,fy+.05,fz,.012);
      for(let l=0;l<3;l++)s.add(bulb,stage===4?0x63914b:[0xd44938,0xe9b33f,0xd78d3c][k],fx+Math.cos(l*2.1)*.025,fy,fz+Math.sin(l*2.1)*.025,.040,.065,.040);
    }
    if(roots&&stage>=4)s.add(bulb,0xe08a39,x,.508,z,.058*size,.036,.067*size);
    if(crop==='potato'&&stage>=4){
      for(let j=0;j<5;j++)s.add(round,0xe2d6d6,x+Math.sin(j*1.26)*.034,top+.035,z+Math.cos(j*1.26)*.034,.022,.012,.022);
      s.add(round,0xe4c25f,x,top+.034,z,.013,.012,.013);
    }
  }
}

export function buildGardenArt(scene:THREE.Group | THREE.Scene,track:(id:string,object:THREE.Group)=>void){
  const yard=new THREE.Group(), project=new THREE.Group(), installed=new THREE.Group();
  scene.add(yard);yard.add(project,installed);
  installed.position.set(GREENHOUSE.x,0,GREENHOUSE.z);
  const stake=new Shapes();
  stake.block(0x7d6953,GARDEN_ENTRY.x-.85,.16,GARDEN_ENTRY.z,.11,.32,.11);
  stake.block(0x36554a,GARDEN_ENTRY.x-.85,.31,GARDEN_ENTRY.z,.47,.19,.075);
  stake.mesh(project);
  const projectSign=label(project,'Теплица','МЕСТО ДЛЯ МОНТАЖА',.45,.15,GARDEN_ENTRY.x-.85,.315,GARDEN_ENTRY.z+.039);
  track('garden-install',project);
  project.visible=false;installed.visible=false;
  const fixed=new Shapes(), roof=new THREE.Group(), equipment=new THREE.Group();
  const west=new THREE.Group(),east=new THREE.Group(),north=new THREE.Group(),south=new THREE.Group();
  installed.add(west,east,north,south,roof,equipment);
  fixed.block(0x9b9180,0,.016,0,5.75,.050,9.02);
  fixed.block(0x726655,0,.047,0,5.63,.018,8.94);
  for(let zi=0;zi<14;zi++)for(let xi=0;xi<4;xi++){
    const c=[0xbdad95,0xc3b69e,0xb6a58f,0xcbbea7][(xi*3+zi*7)%4];
    fixed.block(c,(xi-1.5)*.49+(zi%2?.014:-.014),.063,-4.18+zi*.641,.477,.026,.625);
  }
  fixed.block(0xaa9780,0,.019,4.93,1.60,.036,.85);
  for(const z of [-4.47,4.47])for(const x of [-2.84,2.84])fixed.block(0x777e70,x,.16,z,.28,.31,.29);
  for(const x of [-2.85,2.85])fixed.block(frameColor,x,.115,0,.15,.13,9.01);
  fixed.block(frameColor,0,.115,-4.50,5.70,.13,.12);
  for(const side of [-1,1])fixed.block(frameColor,side*1.86,.125,4.50,2.0,.13,.14);
  const roofParts=new Shapes();
  for(const x of [-2.85,2.85]){
    const target=new Shapes(), walls=x<0?west:east;
    for(let i=0;i<=6;i++){
      const z=-4.5+i*1.5;
      target.block(frameColor,x,1.074,z,.072,2.04,.078);
      if(i<6)panel(walls,x,1.19,z+.75,1.42,1.91,0,Math.PI/2);
    }
    target.block(agedMetal,x,1.06,0,.055,.036,9);
    target.block(frameColor,x,2.095,0,.108,.103,9.06);
    target.block(agedMetal,x+(x<0?-.07:.07),2.055,0,.11,.062,9.23);
    target.mesh(walls);
  }
  for(const z of [-4.5,4.5]){
    const frontFace=z>0,target=new Shapes(),walls=frontFace?south:north;
    for(const x of [-2.85,-1.92,-.86,.86,1.92,2.85])target.block(frameColor,x,1.095,z,.073,2.05,.078);
    for(const x of [-1.87,1.87]){
      panel(walls,x,1.1,z,1.86,1.88);
      target.block(agedMetal,x,1.06,z,1.93,.035,.057);
    }
    if(!frontFace)panel(walls,0,1.1,z,1.64,1.88);
    target.block(frameColor,0,2.09,z,5.76,.11,.09);
    target.mesh(walls);
  }
  // An open hinged door leaves the actual portal clear; beams and panels cut away from a high camera.
  const door=new Shapes();
  door.block(frameColor,.90,1.05,4.13,.060,1.95,.067);
  door.block(frameColor,.90,1.05,3.54,.060,1.95,.067);
  for(const y of [.10,.99,2.02])door.block(frameColor,.90,y,3.83,.061,.063,.64);
  door.block(0xbab9a0,.922,1.04,3.59,.065,.044,.12);
  panel(south,.90,1.10,3.84,.53,1.76,0,Math.PI/2);
  door.mesh(south);
  for(let i=0;i<=3;i++){
    const z=-4.50+i*3;
    for(const side of [-1,1]){
      roofParts.block(frameColor,side*1.425,2.57,z,3.01,.077,.075,-side*.327);
      if(i<3)panel(roof,side*1.425,2.575,z+1.50,3.0,2.96,-Math.PI/2,0);
    }
  }
  for(const panelMesh of [...roof.children]){
    const side=Math.sign(panelMesh.position.x);
    panelMesh.rotation.set(-Math.PI/2,0,0);
    panelMesh.rotateOnWorldAxis(new THREE.Vector3(0,0,1),-side*.327);
  }
  roofParts.block(frameColor,0,3.065,0,.133,.105,9.1);
  roofParts.mesh(roof);
  for(const side of [west,east,north,south,roof])batchGlass(side);
  fixed.mesh(installed);
  const greenhouseSign=label(south,'Домашняя теплица','ОВОЩИ И ПРЯНЫЕ ТРАВЫ',1.22,.25,-1.87,1.62,4.55);
  const entrancePlaque=south.children.at(-1)!;entrancePlaque.name='Greenhouse entrance plaque';

  const support=new Shapes(),tap=new THREE.Group();
  tap.position.set(GARDEN_TAP.x-GREENHOUSE.x,0,GARDEN_TAP.z-GREENHOUSE.z);
  installed.add(tap);track('garden-water',tap);
  support.block(0x6e5542,.53,.42,0,1.03,.095,.59);
  for(const x of [.14,.91])for(const z of [-.22,.22])support.block(0x615044,x,.25,z,.065,.38,.065);
  support.block(0xa1835f,.54,.56,-.15,.84,.21,.23);
  support.block(0x827252,.73,.60,.12,.43,.20,.30);
  support.bar(0x727d64,.07,.17,.04,.07,1.02,.04,.038);
  support.bar(0xb89c62,.07,1.00,.04,-.11,1.00,.04,.032);
  support.bar(0xb89c62,-.11,1.00,.04,-.11,.90,.04,.032);
  support.block(0xa66e4f,.08,1.043,.04,.12,.036,.045);
  support.mesh(tap);
  const controlSign=label(tap,'Полив','СОСТОЯНИЕ ГРЯДОК',.61,.17,.48,.73,.279);
  const can=new THREE.Group(),hose=new THREE.Group(),drip=new THREE.Group();
  equipment.add(can,hose,drip);
  makeCan(can,.18,.51,.10,.9);
  can.position.copy(tap.position);
  hose.position.copy(tap.position);
  const coil=new Shapes();
  for(let i=0;i<21;i++){
    const a=2*Math.PI*i/21,b=2*Math.PI*(i+1)/21;
    for(let turn=0;turn<3;turn++){
      const radius=.20+turn*.038;
      coil.bar(0x3d7460,1.03,.57+Math.sin(a)*radius,Math.cos(a)*radius,1.03,.57+Math.sin(b)*radius,Math.cos(b)*radius,.022);
    }
  }
  coil.mesh(hose);
  const lines=new Shapes();
  for(const side of [-1,1]){
    lines.bar(0x263c3a,side*2.53,.145,3.6,side*2.53,.145,-3.22,.032);
    for(const bed of GARDEN_BEDS.filter(b=>b.side===side)){
      const z=bed.z-GREENHOUSE.z,x=bed.x-GREENHOUSE.x;
      lines.bar(0x324742,side*2.53,.14,z,side*2.37,.50,z,.021);
      lines.bar(0x324742,side*2.37,.50,z,x,.50,z,.021);
      lines.bar(0x314743,x,.51,z-.69,x,.51,z+.69,.022);
      for(const oz of [-.48,0,.48])lines.block(0xcda05d,x,.53,z+oz,.073,.038,.045);
    }
  }
  lines.block(0x375850,1.57,.79,3.58,.27,.25,.17);
  lines.block(0x82a59a,1.57,.835,3.68,.17,.066,.029);
  lines.mesh(drip);

  const timberBeds=new Shapes(),soilMat=new THREE.MeshStandardMaterial({color:soilDry,roughness:.98});
  const soil=new THREE.InstancedMesh(box,soilMat,GARDEN_BEDS.length);
  const soilTransform=new THREE.Object3D();
  const bedParts=GARDEN_BEDS.map((bed,index)=>{
    const g=new THREE.Group(),w=GREENHOUSE.bedWidth,d=GREENHOUSE.bedDepth;
    g.position.set(bed.x-GREENHOUSE.x,0,bed.z-GREENHOUSE.z);
    installed.add(g);
    const trim=new Shapes();
    for(const y of [.207,.326,.438]){
      const wood=y===.326?0x986a47:0xad7e56;
      for(const side of [-1,1]){
        trim.block(wood,side*(w/2-.038),y,0,.081,.112,d);
        trim.block(wood,0,y,side*(d/2-.036),w-.12,.112,.081);
      }
    }
    for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])trim.block(0x815e44,x,.314,z,.095,.405,.094);
    for(const x of [-w/2,w/2])trim.block(0xc49b70,x,.511,0,.092,.04,d+.045);
    for(const z of [-d/2,d/2])trim.block(0xc49b70,0,.511,z,w+.045,.04,.092);
    for(let i=0;i<24;i++){
      trim.add(pebble,i%3?0x765643:0x9a7757,Math.sin(i*17.82+index)*.576,.475,Math.cos(i*13.31+index)*.635,.031+(i%3)*.008,.016,.027);
    }
    trim.block(0xa9946c,-bed.side*.50,.625,-.60,.027,.29,.037);
    const markerX=-bed.side*.50,markerZ=-.60;
    // Numbered aisle-facing markers; digits share the timber batch (no textures).
    trim.block(0xe4d2a2,markerX,.754,markerZ,.032,.105,.15);
    const digitSegments=['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'][index];
    const segments=[['a',0,.034,.054,.010],['b',.031,.017,.010,.030],['c',.031,-.017,.010,.030],
      ['d',0,-.034,.054,.010],['e',-.031,-.017,.010,.030],['f',-.031,.017,.010,.030],['g',0,0,.054,.010]] as const;
    for(const [id,dz,dy,w,h] of segments)if(digitSegments.includes(id))
      trim.block(0x415b48,markerX-bed.side*.019,.754+dy,markerZ+bed.side*dz,.006,h,w);
    timberBeds.merge(trim,g.position.x,g.position.z);
    soilTransform.position.copy(g.position);soilTransform.position.y=.36;
    soilTransform.scale.set(w-.146,.24,d-.143);
    soilTransform.updateMatrix();
    soil.setMatrixAt(index,soilTransform.matrix);
    // The full bed, including the plant canopy, is one touch target.
    const touch=new THREE.Mesh(box,pickOnly);
    touch.scale.set(w,.54,d);touch.position.y=.57;g.add(touch);
    track('garden-bed-'+index,g);
    const leaves=new THREE.Group();g.add(leaves);
    return {leaves,key:''};
  });
  soil.computeBoundingSphere();installed.add(soil);
  timberBeds.mesh(installed);
  const garden={active:false,
    sync(g:GardenState|undefined,minute:number){
      this.active=g?.installed===true;
      project.visible=!this.active&&g?.equipment.kit===true;installed.visible=this.active;
      if(!g?.installed)return;
      can.visible=g.equipment.can===true;hose.visible=g.equipment.hose===true;drip.visible=g.drip;
      soilMat.color.setHex(gardenWet(g,minute)?soilWet:soilDry);
      g.beds.forEach(({plant},index)=>{
        const b=bedParts[index],key=plant?plant.crop+':'+gardenStage(plant):'';
        if(b.key===key)return;
        b.key=key;
        disposeGardenInstances(b.leaves);b.leaves.clear();if(!plant)return;
        const plants=new Shapes();botanicals(plants,plant.crop,gardenStage(plant),index);plants.mesh(b.leaves);
      });
    },
    cutaway(camera:THREE.Vector3) {
      if(!this.active)return;
      const x=camera.x-GREENHOUSE.x,z=camera.z-GREENHOUSE.z;
      const angle=Math.atan2(camera.y-.6,Math.hypot(x,z));
      roof.visible=angle<.44;
      const cut=angle>=.55;
      east.visible=!cut||x<0;west.visible=!cut||x>=0;
      south.visible=!cut||z<0;north.visible=!cut||z>=0;
      // Preserve the exterior plaque, but remove it from close action views.
      entrancePlaque.visible=Math.hypot(x,z)>7.4;
    },
    dispose(){
      projectSign.texture.dispose();projectSign.material.dispose();
      greenhouseSign.texture.dispose();greenhouseSign.material.dispose();
      controlSign.texture.dispose();controlSign.material.dispose();
      soilMat.dispose();
      disposeGardenInstances(yard);
      yard.removeFromParent();
    },
  };
  return garden;
}

function makeCan(root:THREE.Group,x:number,y:number,z:number,scale:number){
  const s=new Shapes(),green=0x598573;
  s.add(tube,green,x,y+.12*scale,z,.12*scale,.24*scale,.096*scale);
  s.add(round,0xabbb94,x,y+.24*scale,z,.081*scale,.020*scale,.078*scale);
  s.bar(green,x,y+.095*scale,z+.08*scale,x,y+.25*scale,z+.28*scale,.028*scale);
  s.add(round,0x879c81,x,y+.25*scale,z+.279*scale,.062*scale,.047*scale,.031*scale,.36);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    s.bar(green,x,y+(.16+Math.sin(a)*.129)*scale,z+Math.cos(a)*.155*scale,x,y+(.16+Math.sin(b)*.129)*scale,z+Math.cos(b)*.155*scale,.016*scale);
  }
  s.mesh(root);
}

export function buildGardenProp(kind:'plant'|'water'|'harvest'|'fertilize'|'remove',crop?:CropId,hose=false){
  const root=new THREE.Group(),s=new Shapes();
  root.name='Garden tool '+kind;
  const water=new THREE.Group();
  water.name='Garden water streams';
  const nozzle=new THREE.Vector3(0,hose?-.01:-.0365,hose?.15:.260);
  // One reusable instanced mesh; its segments are updated only while watering.
  const streams=kind==='water'?new THREE.InstancedMesh(tube,matte,15):undefined;
  if(streams){streams.name='Garden water segments';streams.frustumCulled=false;streams.instanceMatrix.setUsage(THREE.DynamicDrawUsage);}
  const transform=new THREE.Object3D();
  const localEnd=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),delta=new THREE.Vector3();
  const endpoints=Array.from({length:3},()=>new THREE.Vector3());
  function aimWater(worldGround:THREE.Vector3){
    if(!streams)return;
    localEnd.copy(worldGround);root.worldToLocal(localEnd);
    // Each strand starts at the rose/nozzle and meets the ground in a small fan.
    for(let i=0;i<3;i++){
      const side=i-1,end=endpoints[i].copy(localEnd);end.x+=side*.036;
      const sample=(out:THREE.Vector3,t:number)=>out.copy(nozzle).lerp(end,t).addScaledVector(THREE.Object3D.DEFAULT_UP,.095*Math.sin(Math.PI*t));
      for(let j=0;j<5;j++){
        sample(a,j/5);sample(b,(j+1)/5);
        a.x+=side*.012*(1-j/5);b.x+=side*.012*(1-(j+1)/5);
        delta.subVectors(b,a);
        transform.position.copy(a).lerp(b,.5);
        transform.scale.set(.0055,delta.length(),.0055);
        transform.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,delta.normalize());
        transform.updateMatrix();streams.setMatrixAt(i*5+j,transform.matrix);
      }
    }
    streams.instanceMatrix.needsUpdate=true;
  }
  if(kind==='water') {
    if(!hose)makeCan(root,0,-.269,0,.93);
    else {
      s.add(tube,0x46685b,0,-.01,.05,.024,.20,.027,Math.PI/2);
      s.add(round,0xa9a280,0,-.01,.15,.028,.028,.032);
      s.bar(0x526953,0,-.01,.015,0,-.12,-.06,.021);
      s.bar(0x687f64,0,-.12,-.06,0,-.48,-.17,.019);
    }
    for(let i=0;i<15;i++)streams!.setColorAt(i,new THREE.Color(i%2?0xa9d4db:0x8bbfcc));
    water.add(streams!);root.add(water);water.visible=false;
  } else if (kind==='harvest'||kind==='remove'){
    s.add(tube,0x9e6843,0,-.095,0,.175,.16,.12,0,0,Math.PI);
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=(i+1)*Math.PI/4,r=.154+j*.004;
      s.bar(j%2?0xd39b67:0xbe8652,r*Math.cos(a),-.166+j*.038,.111*Math.sin(a),r*Math.cos(b),-.166+j*.038,.111*Math.sin(b),.012);
    }
    for(let i=0;i<10;i++){
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
      s.bar(0xc2966d,.173*Math.cos(a),-.022+.13*Math.sin(a),0,.173*Math.cos(b),-.022+.13*Math.sin(b),0,.012);
    }
    for(let i=0;i<7;i++){
      const y=-.018+(i%3)*.019,x=((i%3)-1)*.070,z=((i/3|0)-1)*.056;
      const color=crop?CROPS[crop].color:0x6e8952;
      if(crop==='carrot'){
        s.add(tube,color,x,y,z,.018,.128,.018,Math.PI/4,i*.73,Math.PI*.83);
        s.add(leaf,0x51814f,x,y+.024,z+.034,.040,.075,.039,0,i*.8);
      }else if(crop==='garlic'){
        for(let j=0;j<4;j++)s.add(bulb,0xded1b8,x+Math.cos(j*1.57)*.022,y,z+Math.sin(j*1.57)*.022,.027,.032,.027);
        s.add(tube,0x8c9768,x,y+.033,z,.010,.035,.01);
      }else if(crop==='cabbage'){
        s.add(bulb,0xa9c77b,x,y,z,.055,.046,.055);for(let j=0;j<3;j++)s.add(leaf,0x84a85f,x,y+.015,z,.055,.055,.045,0,j*2.1,.4);
      }else if(crop==='bellPepper'){
        for(let j=0;j<3;j++)s.add(bulb,i%2?0xd44938:0xe9b33f,x+Math.cos(j*2.1)*.018,y,z+Math.sin(j*2.1)*.018,.034,.052,.034);s.add(tube,0x51814f,x,y+.042,z,.009,.020,.009);
      }else if(crop==='mint'||crop==='herbs'||crop==='rosemary'||crop==='basil'){
        for(let j=0;j<4;j++)s.add(leaf,j%2?0x5c9460:color,x,y+.009*j,z,.073,.12,.064,0,j*1.85,.3);
      }else{
        s.add(bulb,color,x,y,z,crop==='potato'?.052:.041,.039,crop==='cucumber'?.082:.045,0,i*.73);
        if(crop==='potato')s.add(round,0x805a3b,x+.014,y+.032,z,.009,.006,.008);
        else if(crop==='onion')s.add(tube,0x9c8b59,x,y+.041,z,.011,.029,.010);
        else s.add(leaf,0x51814f,x,y+.034,z,.045,.081,.047,0,i*.8);
      }
    }
  } else if(kind==='fertilize'){
    s.add(bulb,0xcfbfa1,0,-.092,.039,.084,.112,.046,.09,0,-.24);
    s.block(0x628471,0,-.072,.081,.105,.062,.010);
    s.block(0xe1d2b1,0,.004,.037,.106,.014,.049);
  } else {
    s.block(0xe2c69a,0,-.03,.031,.067,.109,.016,-.16);
    s.block(crop?CROPS[crop].color:0x58865f,0,-.025,.041,.047,.060,.005,-.16);
  }
  s.mesh(root);
  return {root,water,aimWater};
}
export function disposeGardenInstances(root:THREE.Object3D) {
  root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});
}

export function buildGardenShopCounter(root:THREE.Group,section:'seeds'|'equipment'|'fertilizer'|'checkout',
  width:number, depth:number, name:string, textures:THREE.Texture[], materials:THREE.Material[]){
  const s=new Shapes();
  const base=0x4e6d5f, timber=0xa98d69, edge=0xc4a781;
  if(section==='checkout'){
    s.block(base,0,.46,0,width,.90,depth);
    s.block(edge,0,.95,0,width+.10,.12,depth+.11);
    for(let i=0;i<18;i++)s.block(i%2?0x77917b:0x647e6e,-width/2+.1+i*.115,.47,depth/2+.014,.031,.71,.026);
    s.block(0x324744,.59,1.035,-.08,.40,.047,.27);
    s.block(0x344c47,.59,1.205,-.13,.31,.19,.063,-.08);
    s.block(0x91a6a0,.59,1.21,-.092,.26,.145,.013,-.08);
    s.block(0x435349,.07,1.035,.13,.18,.07,.25,.04);
    s.block(0xdac6a0,-.50,1.031,.02,.28,.058,.24);
    s.block(0xaac09c,-.50,1.069,.02,.22,.025,.17);
  }else if(section==='seeds'){
    s.block(base,0,1.10,-depth*.38,width,2.12,.16);
    for(const x of [-width*.48,width*.48])s.block(timber,x,1.08,0,.091,2.12,depth+.05);
    for(let row=0;row<4;row++){
      const y=.18+row*.43;
      s.block(timber,0,y,0,width,.085,depth);
      s.block(edge,0,y+.045,depth*.49,width,.070,.041);
      for(let column=0;column<9;column++){
        const id=CROP_IDS[(column+row*2)%CROP_IDS.length],x=(column-4)*.287;
        const color=CROPS[id].color;
        for(const z of [-.13,.07,.23]){
          s.block(0xf0e3c2,x,y+.197,z,.174,.256,.023,column%2?.03:-.06);
          s.block(color,x,y+.196,z+.015,.13,.130,.009,column%2?.03:-.06);
          s.block(0x3f653e,x,y+.288,z+.014,.144,.038,.009,column%2?.03:-.06);
          s.block(0xae9a7c,x,y+.101,z+.014,.087,.014,.006,column%2?.03:-.06);
        }
      }
    }
  } else if(section==='fertilizer'){
    s.block(timber,0,.12,0,width,.17,depth);
    for(let j=0;j<5;j++)s.block(edge,0,.214,-.82+j*.41,width,.055,.35);
    for(let row=0;row<3;row++)for(let i=0;i<4;i++){
      const x=(i%2?.28:-.28)+(row%2?.04:0),z=(i<2?-.69:.55);
      s.add(bulb,i<2?0xcfc29a:0xb8c493,x,.30+row*.22,z,.31,.164,.39,.01,-.08*(i+row));
      s.block(i<2?0x768c5c:0x486853,x,.35+row*.22,z+.374,.36,.13,.055,-.05);
    }
    for(let i=0;i<3;i++){
      s.add(tube,0x947d61,0,.32+i*.134,-.055,.33,.14,.34);
      s.add(tube,0xb6a18a,0,.394+i*.134,-.055,.369,.05,.369);
    }
  } else {
    s.block(base,0,.39,0,width,.74,depth);
    s.block(edge,0,.794,0,width+.12,.105,depth+.10);
    for(const x of [-1.95,-.58,.57,1.95])s.block(timber,x,.406,depth*.49,.047,.65,.04);
    const miniature=-.72;
    s.block(0x6d7159,miniature,.88,-.03,1.54,.075,.82);
    for(let i=0;i<3;i++){
      const z=-.40+i*.40;
      for(const side of [-1,1]){
        const x=miniature+side*.73;
        s.block(agedMetal,x,1.13,z,.039,.47,.034);
        s.block(frameColor,miniature+side*.36,1.42,z,.80,.039,.042,-side*.39);
      }
    }
    s.block(frameColor,miniature,1.578,-.01,.061,.045,.81);
    for(const side of [-1,1]){
      const x=miniature+side*.73;
      panel(root,x,1.135,-.01,.78,.47,0,Math.PI/2);
      s.block(frameColor,x,1.365,-.01,.057,.044,.81);
      for(const z of [-.25,.25])s.block(0xa08660,miniature+side*.43,.932,z,.42,.103,.38);
    }
    const small=new THREE.Group();root.add(small);makeCan(small,.72,.852,.13,.91);makeCan(small,1.31,.852,.20,.73);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      for(const r of [.22,.25,.28])s.bar(0x477560,1.58+r*Math.sin(a),1.22+r*Math.cos(a),-.31,1.58+r*Math.sin(b),1.22+r*Math.cos(b),-.31,.018);
    }
    s.block(0xc8bd98,.96,1.30,-.34,.274,.32,.097);
    s.block(0x608879,.96,1.33,-.286,.19,.09,.028);
    // Display samples of fittings and the controller, all on the existing counter.
    s.block(0x806d52,-1.69,.872,.25,.54,.07,.39);
    for(let i=0;i<4;i++){
      s.add(tube,0x4b6660,-1.86+i*.114,.964,.25,.043,.15,.043,0,0,Math.PI/2);
      s.add(tube,0xc0ad76,-1.86+i*.114,.982,.25,.055,.038,.055);
    }
    s.block(0x44685d,.13,.958,.31,.25,.18,.13);
    s.block(0xb3cbb0,.13,1.007,.383,.18,.07,.015);
    for(let i=0;i<3;i++)s.block(0xdac6a0,.067+i*.063,.947,.383,.032,.027,.014);
  }
  s.mesh(root);
  const sign=label(root,name,section==='checkout'?'ЗЕЛЁНЫЙ УГОЛОК':'ДЛЯ ДОМА И САДА',Math.min(width,2.45),.34,0,
    section==='seeds'?2.17:section==='fertilizer'?1.26:section==='equipment'?1.94:.555,section==='checkout'?depth/2+.040:-depth/2+.06);
  textures.push(sign.texture);materials.push(sign.material);
}

export function buildGardenShop(shell:THREE.Group,textures:THREE.Texture[],materials:THREE.Material[]){
  const s=new Shapes();
  s.block(0x797f68,0,-.193,0,12.25,.37,10.18);
  s.block(0x6b796e,0,-.026,0,12,.06,10);
  for(let x=-5.5;x<=5.5;x++)for(let z=-4.5;z<=4.5;z++)s.block([0xd1c9b5,0xc6bea9,0xcac7b2,0xdacfb6][Math.abs(Math.round(x*13+z*2))%4],x,.006,z,.988,.013,.988);
  s.block(0xe4dbc5,0,1.46,-5.01,12.14,2.92,.17);
  s.block(0x668473,-6.03,1.45,-.08,.17,2.9,10.05);
  s.block(0xa1ad96,6.03,.48,-.37,.16,.96,9.32);
  s.block(0x365e51,0,2.75,-4.89,12,.27,.20);
  s.block(0x6a866a,0,.24,-4.88,12,.40,.16);
  for(const x of [-3.88,0,3.88]){
    s.block(0x6b856f,x,1.70,-4.89,3.11,1.13,.17);
    s.block(0xb8d3c4,x,1.70,-4.77,2.92,.94,.068);
    s.block(0x6d8976,x,1.70,-4.72,.065,.97,.077);
    s.block(0xb2a58b,x,1.20,-4.68,3.21,.112,.35);
  }
  for(const x of [-4.83,-2.62,2.62,4.83]){
    s.block(0x547566,x,2.07,4.88,2.17,.12,.20);
    s.block(0x728677,x,1.06,4.88,2.20,.12,.20);
    panel(shell,x,1.53,4.91,2.10,.91);
    s.block(0x426b5b,x,.48,4.89,2.18,.92,.16);
  }
  for(const x of [-1.24,1.24])s.block(0x486e5c,x,1.17,4.89,.12,2.28,.15);
  s.block(0x466c5c,0,2.35,4.87,2.65,.21,.25);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.269;
    s.block(i%2?0xf0e5c4:0x68977e,x,2.379,5.12,.266,.047,.78,0);
    s.block(i%2?0xe9dbb9:0x5e8973,x,2.302,5.50,.266,.17,.042);
  }
  // A low-profile welcome runner and display-zone edging; all walkable.
  s.block(0x567565,0,.021,3.54,2.32,.014,1.22);
  s.block(0x9aaf90,0,.030,2.99,2.23,.004,.04);
  s.block(0x9aaf90,0,.030,4.09,2.23,.004,.04);
  for(const x of [-1.10,1.10])s.block(0x9aaf90,x,.030,3.54,.04,.004,1.14);
  s.block(0x76876b,0,.01,4.29,2.57,.04,.55);
  s.block(0x9d9a83,0,-.04,5.22,2.92,.17,.57);
  s.block(0xc3b99f,0,.041,5.20,2.94,.035,.57);
  for(const x of [-3.88,-1.37,1.37,3.88])s.block(0x456b5c,x,1.53,4.88,.059,.97,.113);
  const plants=[[-5.34,-3.85],[5.41,-3.81],[-4.67,3.60],[4.77,3.68],[-2.15,4.42],[2.18,4.42]];
  for(const [x,z] of plants){
    s.add(tube,potColor,x,.205,z,.31,.38,.31,0,0,Math.PI);
    s.add(tube,0x9c5e46,x,.396,z,.292,.056,.292);
    for(let i=0;i<8;i++){
      const a=i*2.4,dx=Math.sin(a)*.25,dz=Math.cos(a)*.25,y=.68+(i%4)*.105;
      s.bar(0x668358,x,.4,z,x+dx,y,z+dz,.014);
      s.add(leaf,i%2?0x588965:0x7c9a65,x+dx,y,z+dz,.233,.22,.16,0,a,.5);
      if(i%4===0)s.add(bulb,0xc68a73,x+dx,y+.051,z+dz,.053,.042,.053);
    }
  }
  // A low double-sided sample island, leaving both shopping aisles open.
  const display=GARDEN_SHOP_DISPLAY,dx=display.x,dz=display.z,w=display.width,d=display.depth;
  s.block(0x41685a,dx,.38,dz,w-.12,.66,d-.12);
  s.block(0xb69b77,dx,.745,dz,w,.095,d);
  s.block(0x83694e,dx,.095,dz,w-.06,.13,d-.06);
  for(const side of [-1,1]){
    for(let i=0;i<13;i++)s.block(0x668674,dx+side*(w/2-.042),.39,dz+(i-6)*.14,.026,.55,.033);
    for(const oz of [-.55,.55])s.block(0xa58c68,dx+side*.28,.23,dz+oz,.37,.11,.73);
  }
  // Sample seed packets, propagation trays and a miniature drip demonstration.
  for(const oz of [-.66,-.16]){
    s.block(0x72583e,dx,.825,dz+oz,.92,.07,.39);
    for(let i=0;i<4;i++){
      const crop=CROP_IDS[(i+(oz<-.5?0:4))%CROP_IDS.length],x=dx+(i-1.5)*.212;
      s.block(0xeadcc0,x,.961,dz+oz,.162,.232,.038,-.06);
      s.block(CROPS[crop].color,x,.953,dz+oz+.024,.115,.125,.009,-.06);
      s.block(0x577d53,x,1.035,dz+oz+.024,.126,.024,.009,-.06);
    }
  }
  s.block(0x745a41,dx,.84,dz+.48,.91,.105,.64);
  s.block(0x4c3a2d,dx,.905,dz+.48,.83,.03,.55);
  for(const sx of [-.26,0,.26])for(const sz of [.31,.59]){
    s.add(tube,0x92755a,dx+sx,.97,dz+sz,.105,.13,.105,0,0,Math.PI);
    s.add(round,0x564437,dx+sx,1.035,dz+sz,.079,.014,.079);
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2+sx;
      s.add(leaf,k%2?0x75a161:0x538652,dx+sx+Math.sin(a)*.045,1.10,dz+sz+Math.cos(a)*.045,.084,.085,.043,0,a,.34);
    }
  }
  s.bar(0x324742,dx-.40,.93,dz+.79,dx+.40,.93,dz+.79,.022);
  for(const sx of [-.26,0,.26]){
    s.bar(0x324742,dx+sx,.93,dz+.79,dx+sx,.93,dz+.62,.014);
    s.block(0xc3a068,dx+sx,.945,dz+.62,.044,.035,.038);
  }
  s.mesh(shell);
  batchGlass(shell);
  const behind=label(shell,'Зелёный уголок','САДОВЫЙ ЦЕНТР',4.04,.51,0,2.53,-4.64);
  const fascia=label(shell,'Зелёный уголок','СЕМЕНА · ТЕПЛИЦЫ · ПОЛИВ',2.92,.47,0,2.72,4.99);
  for(const sign of [behind,fascia]){textures.push(sign.texture);materials.push(sign.material);}
}
