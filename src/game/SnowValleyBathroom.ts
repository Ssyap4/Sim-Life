import * as THREE from 'three';
import { cube,drum,plane,softCube,batchRigidParts,type XYZ } from './ArtKit';
import { part,painted,type LocationResources } from './LocationArt';
import { SNOW_LAYOUT,SNOW_BATH_CONTACT as C } from '../shared/snowValley';

function rounded(path:THREE.Path,w:number,d:number,r:number){
  const x=w/2,z=d/2;
  path.moveTo(-x+r,-z);path.lineTo(x-r,-z);path.quadraticCurveTo(x,-z,x,-z+r);
  path.lineTo(x,z-r);path.quadraticCurveTo(x,z,x-r,z);path.lineTo(-x+r,z);
  path.quadraticCurveTo(-x,z,-x,z-r);path.lineTo(-x,-z+r);path.quadraticCurveTo(-x,-z,-x+r,-z);
}

/** Compact fixtures stay within the existing navigation footprints. All water
 * effects are local, bounded and disabled while the fixture is not in use. */
export function buildSnowBathroom(root:THREE.Group,resources:LocationResources){
  const g=new THREE.Group();g.name='Snow chalet bathroom';root.add(g);
  const ceramic=0xf5eee1,metal=0xa7babd,timber=0x8c694e;
  const shape=(size:XYZ,at:XYZ,color:number,geo:THREE.BufferGeometry=softCube,surface:'ceramic'|'metal'|'wood'|'fabric'='ceramic')=>part(g,size,at,color,geo,surface);
  const {bath,toilet,shower,basin}=SNOW_LAYOUT;
  const shell=new THREE.Shape();rounded(shell,1.52,.88,.24);
  const hollow=new THREE.Path();rounded(hollow,1.29,.65,.19);shell.holes.push(hollow);
  const rim=new THREE.ExtrudeGeometry(shell,{depth:.38,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,curveSegments:5});
  rim.rotateX(-Math.PI/2);
  shape([1,1,1],[bath.x,.186,bath.z],ceramic,rim);
  shape([1.37,.17,.76],[bath.x,.105,bath.z],ceramic);
  shape([.43,.047,.60],[bath.x-.32,C.seat-.0235,bath.z],ceramic);
  const outline=new THREE.Shape();rounded(outline,1.30,.66,.19);
  const waterGeo=new THREE.ShapeGeometry(outline,6);waterGeo.rotateX(-Math.PI/2);
  const waterMat=new THREE.MeshStandardMaterial({color:0x90bfc8,roughness:.31,metalness:.03});
  resources.materials.push(waterMat);
  const bathWater=new THREE.Mesh(waterGeo,waterMat);bathWater.name='Bath water surface';bathWater.position.set(bath.x,C.water,bath.z);g.add(bathWater);
  shape([.044,.17,.044],[bath.x+.61,.65,bath.z-.29],metal,drum,'metal');
  shape([.04,.04,.19],[bath.x+.61,.73,bath.z-.22],metal,softCube,'metal');
  shape([.12,.025,.038],[bath.x+.61,.67,bath.z-.35],metal,softCube,'metal');
  // Toilet: separate seat, recessed bowl and cistern, instead of solid block.
  shape([.46,.36,.53],[toilet.x,.19,toilet.z+.08],ceramic);
  const seat=new THREE.Shape();rounded(seat,.54,.60,.21);const opening=new THREE.Path();rounded(opening,.34,.39,.15);seat.holes.push(opening);
  const seatGeo=new THREE.ExtrudeGeometry(seat,{depth:.055,bevelEnabled:false,curveSegments:6});seatGeo.rotateX(-Math.PI/2);
  shape([1,1,1],[toilet.x,C.toiletSeat-.055,toilet.z+.045],ceramic,seatGeo);
  shape([.32,.018,.35],[toilet.x,.35,toilet.z+.045],0xb4ccd0,softCube);
  shape([.54,.56,.23],[toilet.x,.49,toilet.z-.29],ceramic);
  shape([.58,.055,.27],[toilet.x,.797,toilet.z-.29],ceramic);
  shape([.077,.014,.049],[toilet.x+.13,.832,toilet.z-.27],metal,softCube,'metal');
  // Vanity: timber drawers, porcelain bowl, tap, towel and non-reflective mirror.
  shape([.78,.76,.55],[basin.x,.40,basin.z],0x53676a,softCube,'wood');
  for(const side of [-1,1]){
    shape([.34,.57,.03],[basin.x+side*.183,.41,basin.z+.285],timber,softCube,'wood');
    shape([.14,.027,.035],[basin.x+side*.183,.61,basin.z+.31],metal,softCube,'metal');
  }
  shape([.83,.085,.60],[basin.x,.82,basin.z],ceramic);
  const bowl=new THREE.Shape();rounded(bowl,.61,.41,.13);const cavity=new THREE.Path();rounded(cavity,.43,.27,.11);bowl.holes.push(cavity);
  const bowlGeo=new THREE.ExtrudeGeometry(bowl,{depth:.063,bevelEnabled:false,curveSegments:5});bowlGeo.rotateX(-Math.PI/2);
  shape([1,1,1],[basin.x,.86,basin.z+.015],ceramic,bowlGeo);
  shape([.42,.022,.265],[basin.x,.872,basin.z+.015],0x9ebfc5);
  shape([.042,.17,.042],[basin.x,.96,basin.z-.20],metal,drum,'metal');
  shape([.041,.035,.15],[basin.x,1.03,basin.z-.145],metal,softCube,'metal');
  shape([.10,.022,.034],[basin.x,1.0,basin.z-.24],metal,softCube,'metal');
  shape([.72,.76,.05],[basin.x,1.52,basin.z-.26],timber,softCube,'wood');
  const mirrorMap=painted(resources,128,128,ctx=>{
    const tint=ctx.createLinearGradient(0,0,128,128);tint.addColorStop(0,'#e4edf0');tint.addColorStop(.52,'#9fb6bf');tint.addColorStop(1,'#d7e5e7');ctx.fillStyle=tint;ctx.fillRect(0,0,128,128);
  });
  const mirrorMat=new THREE.MeshBasicMaterial({map:mirrorMap,color:mirrorMap?0xffffff:0xb9cbd0});resources.materials.push(mirrorMat);
  const mirror=new THREE.Mesh(plane,mirrorMat);mirror.scale.set(.65,.69,1);mirror.position.set(basin.x,1.52,basin.z-.231);g.add(mirror);
  shape([.14,.033,.15],[basin.x+.32,.89,basin.z+.16],0xbda891,softCube,'fabric');
  shape([.065,.11,.065],[basin.x-.32,.925,basin.z-.17],0x708e8a,drum);
  // Walk-in shower: two fixed glass sides, clear entrance towards the station approach.
  shape([.93,.077,.96],[shower.x,.041,shower.z],ceramic);
  shape([.83,.01,.85],[shower.x,.083,shower.z],0x9aafb1);
  shape([.09,.009,.09],[shower.x+.28,.091,shower.z-.24],metal,drum,'metal');
  const glass=new THREE.MeshStandardMaterial({color:0xc2e0e5,transparent:true,opacity:.115,roughness:.2,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  resources.materials.push(glass);
  for(const side of ['back','right'] as const){
    const pane=new THREE.Mesh(plane,glass);pane.scale.set(.90,1.89,1);
    pane.position.set(shower.x+(side==='right'?.455:0),1.04,shower.z+(side==='back'?-.455:0));
    if(side==='right')pane.rotation.y=Math.PI/2;g.add(pane);
  }
  for(const [dx,dz] of [[-.45,-.45],[.45,-.45],[.45,.45]])shape([.027,1.95,.027],[shower.x+dx,1.06,shower.z+dz],metal,cube,'metal');
  shape([.027,1.94,.027],[shower.x+.36,1.07,shower.z-.36],metal,drum,'metal');
  shape([.36,.033,.036],[shower.x+.18,C.showerHead+.035,shower.z-.36],metal,softCube,'metal');
  shape([.028,.034,.36],[shower.x,C.showerHead+.035,shower.z-.18],metal,softCube,'metal');
  shape([.25,.039,.25],[shower.x,C.showerHead,shower.z],metal,drum,'metal');
  shape([.21,.009,.21],[shower.x,C.showerHead-.024,shower.z],0x516568,drum,'metal');
  shape([.042,.075,.075],[shower.x+.40,1.06,shower.z-.19],metal,drum,'metal');
  shape([.15,.038,.23],[shower.x+.32,1.20,shower.z+.17],ceramic);
  shape([.062,.105,.062],[shower.x+.32,1.27,shower.z+.17],0x8da99e,drum);
  batchRigidParts(g,true,true);
  const n=18,positions=new Float32Array(n*6);
  const geo=new THREE.BufferGeometry();const attr=new THREE.BufferAttribute(positions,3);attr.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',attr);
  const mat=new THREE.LineBasicMaterial({color:0xbde2f1,transparent:true,opacity:.48,depthWrite:false});resources.materials.push(mat);
  const stream=new THREE.LineSegments(geo,mat);stream.name='Shower rain stream';stream.position.set(shower.x,0,shower.z);stream.frustumCulled=false;stream.visible=false;g.add(stream);
  return {update(seconds:number,showering:boolean,bathing:boolean){
    stream.visible=showering;bathWater.visible=true;
    waterMat.color.setHex(bathing?0x9bc7ce:0x90bfc8);
    if(showering){
      for(let i=0;i<n;i++){
        const a=i*2.39996323,r=.035+(i%5)*.021,y=C.showerHead-.045-((seconds*2.8+i*.113)%1.77);
        const x=Math.cos(a)*r,z=Math.sin(a)*r,j=i*6;
        positions.set([x,y,z,x*1.14,Math.max(.09,y-.21),z*1.14],j);
      }
      attr.needsUpdate=true;
    }
  }};
}
