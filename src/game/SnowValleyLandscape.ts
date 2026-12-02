import * as THREE from 'three';
import type { LocationResources } from './LocationArt';
import { SNOW_FLOOR } from '../shared/snowValley';

// All relief beyond the playable rectangle is scenery. Keep it independent of
// the authoritative navigation floor, with no collision or pick targets.
export function buildSnowLandscape(root:THREE.Group,resources:LocationResources) {
  const scenery=new THREE.Group();scenery.name='Snow valley • distant landscape';root.add(scenery);
  const N=96,cx=(SNOW_FLOOR.minX+SNOW_FLOOR.maxX)/2;
  const halfX=(SNOW_FLOOR.maxX-SNOW_FLOOR.minX)/2,halfZ=(SNOW_FLOOR.maxZ-SNOW_FLOOR.minZ)/2;
  const boundary=(a:number)=>Math.min(halfX/Math.max(.00001,Math.abs(Math.cos(a))),halfZ/Math.max(.00001,Math.abs(Math.sin(a))));
  const ripple=(a:number)=>Math.sin(a*7+.7)*.5+Math.cos(a*11)*.27+Math.sin(a*19)*.23;
  const peak=(a:number)=>.5+.5*Math.sin(a*5+.9)*Math.cos(a*3-.4);
  const color=new THREE.Color();
  function terrain(name:string,rows:number,vertex:(row:number,a:number)=>[number,number,number,number]) {
    const positions:number[]=[],colors:number[]=[],indices:number[]=[];
    for(let row=0;row<rows;row++)for(let i=0;i<N;i++){
      const a=i/N*Math.PI*2,[x,y,z,tint]=vertex(row,a);
      positions.push(x,y,z);color.setHex(tint);colors.push(color.r,color.g,color.b);
      if(row){const j=row*N+i,next=row*N+(i+1)%N;indices.push(j-N,next-N,j,next-N,next,j);}
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    const material=name.startsWith('Alpine ridge')?
      new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}):
      new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    resources.materials.push(material);
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;scenery.add(mesh);return mesh;
  }
  terrain('Snowfields outside the playable floor',5,(row,a)=>{
    const r=[boundary(a)-.18,boundary(a)+2.4,29,43,78][row];
    const y=[-.028,-.08+Math.max(0,ripple(a))*.22,.12+ripple(a)*1.25,1.3+ripple(a)*1.7,-2][row];
    const tint=[0xdce9ee,0xd5e4ed,0xcbdde9,0xc2d7e4,0xb6cbde][row];
    return [cx+Math.cos(a)*r,y,Math.sin(a)*r,tint];
  });
  // A low foothill ridge and a more jagged distant chain, both genuinely 3D.
  for(const [layer,base] of [[0,34],[1,53]] as const)terrain('Alpine ridge '+layer,5,(row,a)=>{
    const v=a+layer*.63,ridge=peak(v),detail=ripple(v);
    // The north-facing lookout deserves a nearer, more legible alpine skyline.
    const north=Math.max(0,-Math.sin(a))**6;
    const r=base+[0,5,12,21,30][row]+(row===2?detail*2:0)-north*(layer===0?4:2);
    const crag=Math.sin(v*17)*.72+Math.cos(v*29)*.28;
    const height=(layer===0?7+ridge*8+detail*2.4:12+ridge*13+detail*3.1)+north*(layer===0?1:2)+crag*(layer===0?1.8:3.1);
    const y=[.55,2.1+ridge*2.8+detail*.9,height,height*.36,-1][row];
    // Muted exposed rock on the rising faces, brighter snow along the crest.
    // Stronger value separation survives the winter daylight fill.
    const tint=row===2?(detail>.22?0xb4c9d8:0xe9f1f7):row===1?(detail>-.12?0x5d748b:0x829eb4):row===3?0x92a9be:0xaebfce;
    return [cx+Math.cos(a)*r,y,Math.sin(a)*r,tint];
  });
  // Low-poly treeline: two instanced batches, no individual scene nodes or lights.
  const n=72,cone=new THREE.ConeGeometry(1,1,7,1),dummy=new THREE.Object3D();
  for(const snow of [false,true]){
    const material=new THREE.MeshLambertMaterial({color:0xffffff});
    resources.materials.push(material);
    const trees=new THREE.InstancedMesh(cone,material,n*2);
    trees.name=snow?'Distant fir snow caps':'Distant fir crowns';
    for(let i=0;i<n;i++){
      const a=i*2.39996323,r=Math.max(boundary(a)+2.3,25)+(i%5)*1.85;
      const x=cx+Math.cos(a)*r,z=Math.sin(a)*r,h=2.2+(i%9)*.26;
      const base=.05+ripple(a)*.35;
      for(let tier=0;tier<2;tier++){
        const radius=h*(tier?.205:.28)*(snow?.82:1);
        dummy.position.set(x,base+h*(tier?.77:.43)+(snow?h*.10:0),z);
        dummy.scale.set(radius,h*(tier?.56:.70)*(snow?.80:1),radius);
        dummy.rotation.set(0,i*1.7,0);dummy.updateMatrix();
        trees.setMatrixAt(i*2+tier,dummy.matrix);
        trees.setColorAt(i*2+tier,color.setHex(snow?(i%3?0xe5f0f6:0xd5e5ee):(i%3?0x456866:0x365958)));
      }
    }
    trees.computeBoundingSphere();scenery.add(trees);
  }
  return scenery;
}
