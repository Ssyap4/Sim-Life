import * as THREE from 'three';

/**
 * Preserve the largest connected component (the Blender scalp/hairline).
 * Replace isolated cylindrical locks with a continuous double-layer curtain.
 * Geometry is authored in the existing skin's bind space, not in world space.
 */
export type SalonHairStyle={length:number;wave:number;hem:number;volume:number;part:number;frequency:number;opening?:number};
export function buildSalonHairGeometry(mesh:THREE.SkinnedMesh,head:THREE.Bone,style:SalonHairStyle,refineEdge=false){
 const old=mesh.geometry,p=old.getAttribute('position'),index=old.index;
 if(!index)throw new Error('Salon hair requires indexed Blender geometry');
 const parent=Array.from({length:p.count},(_,i)=>i);
 const find=(i:number):number=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<index.count;i+=3){const a=find(index.getX(i));parent[find(index.getX(i+1))]=a;parent[find(index.getX(i+2))]=a;}
 const counts=new Map<number,number>();for(let i=0;i<p.count;i++){const k=find(i);counts.set(k,(counts.get(k)??0)+1);}
 const scalp=[...counts].sort((a,b)=>b[1]-a[1])[0][0];
 const names=['position','color','skinIndex','skinWeight'] as const;
 const values:Record<typeof names[number],number[]>={position:[],color:[],skinIndex:[],skinWeight:[]};
 const source=Object.fromEntries(names.map(n=>[n,old.getAttribute(n)])) as Record<typeof names[number],THREE.BufferAttribute>;
 if(names.some(n=>!source[n]))throw new Error('Incomplete Blender hair attributes');
 const remap=new Map<number,number>(),triangles:number[]=[];
 for(let i=0;i<p.count;i++)if(find(i)===scalp){
  remap.set(i,remap.size);
  for(const name of names){const a=source[name];for(let j=0;j<a.itemSize;j++)values[name].push(a.getComponent(i,j));}
 }
 for(let i=0;i<index.count;i+=3){const a=remap.get(index.getX(i)),b=remap.get(index.getX(i+1)),c=remap.get(index.getX(i+2));if(a!==undefined&&b!==undefined&&c!==undefined)triangles.push(a,b,c);}
 const headIndex=mesh.skeleton.bones.indexOf(head);if(headIndex<0)throw new Error('Missing hair joint');
 const offset=remap.size,n=72,m=24,layerSize=(n+1)*(m+1);
 const pigment=new THREE.Color();const sample=source.color;
 for(const i of remap.keys()){pigment.r+=sample.getX(i);pigment.g+=sample.getY(i);pigment.b+=sample.getZ(i);}
 // Color constructor initializes white; remove this tiny constant from the sum.
 pigment.r-=1;pigment.g-=1;pigment.b-=1;pigment.multiplyScalar(1/remap.size);
 const h=head.position.y;
 for(let layer=0;layer<2;layer++)for(let row=0;row<=m;row++)for(let j=0;j<=n;j++){
  const t=row/m,u=j/n;
  // Round the temple silhouette: the front edge begins behind the temple,
  // then gradually sweeps forward, rather than forming a rectangular corner.
  const opening=(refineEdge?1.38-.60*THREE.MathUtils.smoothstep(t,.08,.54):.94-.16*THREE.MathUtils.smoothstep(t,.04,.48))+(style.opening??0)*THREE.MathUtils.smoothstep(t,0,.35);
  const a=opening+u*(2*Math.PI-2*opening),side=Math.abs(Math.sin(a)),front=Math.max(0,Math.cos(a));
  const edgeRound=refineEdge?1-THREE.MathUtils.smoothstep(Math.min(u,1-u),0,.085):0;
  const edge=Math.sin(Math.PI*u)**.45;
  const length=style.length-.038*front+style.hem*Math.sin(a*4+.4)+.007*Math.cos(a*11)+style.part*Math.sin(a);
  const y=h+.129-t*(length+.025)+.017*Math.sin(Math.PI*t)*front+(refineEdge?.009*edgeRound*Math.pow(t,3):0);
  const wave=style.wave*Math.sin(t*Math.PI*style.frequency+a*2.7)*Math.sin(Math.PI*t*.85);
  const fold=(.003+.003*t)*Math.cos(a*18+t*5+Math.sin(a*4)*.7);
  const taper=THREE.MathUtils.smoothstep(t,.80,1);
  // Start the length under the existing scalp and emerge smoothly, rather
  // than exposing a rectangular top edge at the temple.
  const tuck=1-THREE.MathUtils.smoothstep(t,0,.24);
  const thickness=refineEdge?.012-.007*edgeRound:.012;
  const round=edgeRound*.008*Math.sin(Math.PI*t);
  const rx=.157+(.043+style.volume)*Math.sin(t*Math.PI*.72)+wave+fold-.008*taper-.044*tuck-round-(layer?thickness:0);
  const rz=.158+(.041+style.volume)*Math.sin(t*Math.PI*.73)+wave*.8+fold-.007*taper-.039*tuck-round-(layer?thickness:0);
  // Side-swept outline with a soft asymmetric hem, no exposed tube ends.
  const x=Math.sin(a)*rx+.008*Math.sin(t*Math.PI)*Math.cos(a*2);
  const z=Math.cos(a)*rz-.025+.014*side*t-.015*front*t;
  values.position.push(x,y+.012*(1-edge)*t,z);
  const variation=.91+.085*Math.cos(a*18+t*5)+.028*Math.cos(a*39+t*11)+(layer?-.08:.025);
  const c=source.color.itemSize;values.color.push(pigment.r*variation,pigment.g*variation,pigment.b*variation);if(c===4)values.color.push(1);
  values.skinIndex.push(headIndex,0,0,0);values.skinWeight.push(1,0,0,0);
 }
 const at=(l:number,r:number,j:number)=>offset+l*layerSize+r*(n+1)+j;
 for(let l=0;l<2;l++)for(let r=0;r<m;r++)for(let j=0;j<n;j++){
  const a=at(l,r,j),b=at(l,r,j+1),c=at(l,r+1,j),d=at(l,r+1,j+1);
  if(l===0)triangles.push(a,c,b,b,c,d);else triangles.push(a,b,c,b,d,c);
 }
 for(let j=0;j<n;j++){const a=at(0,m,j),b=at(0,m,j+1),c=at(1,m,j),d=at(1,m,j+1);triangles.push(a,c,b,b,c,d);}
 for(const j of [0,n])for(let r=0;r<m;r++){const a=at(0,r,j),b=at(0,r+1,j),c=at(1,r,j),d=at(1,r+1,j);triangles.push(a,b,c,b,d,c);}
 const geometry=new THREE.BufferGeometry();
 for(const name of names){const size=source[name].itemSize;geometry.setAttribute(name,name==='skinIndex'?new THREE.Uint16BufferAttribute(values[name],size):new THREE.Float32BufferAttribute(values[name],size));}
 geometry.setIndex(triangles);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 mesh.geometry=geometry;old.dispose();
 return {scalp:offset,curtainVertices:layerSize*2,triangles:triangles.length/3};
}

// Precompute the actual face surface at the sides of the head, in bind space.
// A small radial clearance prevents cheek/temple cuts without growing the
// whole hairstyle. Both layers move coherently; scalp is never modified.
export function salonCheekClearance(face:THREE.SkinnedMesh,headY:number){
 const rows=40,cols=48,low=-.212,high=.104,minAngle=.55,maxAngle=1.65,centerZ=-.02;
 const profile=new Float32Array((rows+1)*(cols+1)*2);
 const p=face.geometry.getAttribute('position'),index=face.geometry.index;
 if(!index)throw new Error('Salon cheek requires indexed face');
 // Slice the face into horizontal contours once, rather than performing
 // thousands of full triangle-mesh raycasts on the mobile main thread.
 for(let row=0;row<=rows;row++){
  const y=headY+THREE.MathUtils.lerp(low,high,row/rows),segments:number[][]=[];
  for(let i=0;i<index.count;i+=3){
   const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)],points:number[]=[];
   for(let j=0;j<3;j++){
    const a=ids[j],b=ids[(j+1)%3],ya=p.getY(a),yb=p.getY(b);
    if((ya<=y&&yb>y)||(yb<=y&&ya>y)){
     const t=(y-ya)/(yb-ya);points.push(THREE.MathUtils.lerp(p.getX(a),p.getX(b),t),THREE.MathUtils.lerp(p.getZ(a),p.getZ(b),t)-centerZ);
    }
   }
   if(points.length===4)segments.push(points);
  }
  for(let side=0;side<2;side++)for(let col=0;col<=cols;col++){
   const angle=THREE.MathUtils.lerp(minAngle,maxAngle,col/cols),dx=Math.sin(angle)*(side?1:-1),dz=Math.cos(angle);
   let radius=0;
   for(const [x,z,bx,bz] of segments){
    const sx=bx-x,sz=bz-z,den=dx*sz-dz*sx;if(Math.abs(den)<1e-10)continue;
    const t=(x*sz-z*sx)/den,u=(x*dz-z*dx)/den;
    if(u>=0&&u<=1&&t>radius&&t<.4)radius=t;
   }
   profile[(side*(rows+1)+row)*(cols+1)+col]=radius;
  }
 }
 return (x:number,y:number,z:number,outer:boolean)=>{
  const local=y-headY,angle=Math.atan2(Math.abs(x),z-centerZ);
  if(local<low||local>high||angle<minAngle||angle>maxAngle)return 0;
  // Fade where the affected temple section meets the untouched scalp.
  const blend=THREE.MathUtils.smoothstep(local,low,low+.025)*(1-THREE.MathUtils.smoothstep(local,.067,high));
  const row=THREE.MathUtils.clamp((local-low)/(high-low)*rows,0,rows-.000001);
  const col=THREE.MathUtils.clamp((angle-minAngle)/(maxAngle-minAngle)*cols,0,cols-.000001);
  const r=Math.floor(row),c=Math.floor(col),offset=(x>0?(rows+1)*(cols+1):0)+r*(cols+1)+c;
  const surface=THREE.MathUtils.lerp(THREE.MathUtils.lerp(profile[offset],profile[offset+1],col-c),THREE.MathUtils.lerp(profile[offset+cols+1],profile[offset+cols+2],col-c),row-r);
  return Math.max(0,surface+(outer?.020:.010)-Math.hypot(x,z-centerZ))*blend;
 };
}
