import {readFileSync,writeFileSync} from 'node:fs';
import {MeshoptSimplifier as M} from 'meshoptimizer/simplifier';
await M.ready;
const roles=['vlad','alina'],names=new Set(['Portrait and eyelids','Sculpted hairstyle','Sculpted exposed skin','Eyes']);
const result={};
for(const role of roles){
 const b=readFileSync('src/assets/characters/remake/'+role+'.glb'),jsonSize=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+jsonSize).toString()),bin=20+jsonSize+8;
 function attr(i){
  const a=g.accessors[i],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],size=t=>({5121:1,5123:2,5125:4,5126:4}[t]),sz=size(a.componentType);
  if(!n||!sz)throw Error('unsupported accessor');
  const get=(p,t)=>t===5126?b.readFloatLE(p):t===5121?b.readUInt8(p):t===5123?b.readUInt16LE(p):b.readUInt32LE(p);
  const out=new Float32Array(a.count*n),scale=a.normalized?2**(sz*8)-1:1;
  if(a.bufferView!==undefined){const v=g.bufferViews[a.bufferView];for(let j=0;j<a.count;j++)for(let k=0;k<n;k++)out[j*n+k]=get(bin+(v.byteOffset??0)+(a.byteOffset??0)+j*(v.byteStride??n*sz)+k*sz,a.componentType)/scale;}
  if(a.sparse){const s=a.sparse,iv=g.bufferViews[s.indices.bufferView],vv=g.bufferViews[s.values.bufferView],is=size(s.indices.componentType);
   for(let j=0;j<s.count;j++){const index=get(bin+(iv.byteOffset??0)+(s.indices.byteOffset??0)+j*is,s.indices.componentType);for(let k=0;k<n;k++)out[index*n+k]=get(bin+(vv.byteOffset??0)+(s.values.byteOffset??0)+(j*n+k)*sz,a.componentType)/scale;}
  }
  return {out,n,count:a.count};
 }
 const rows=[];
 for(const node of g.nodes.filter(n=>names.has(n.name))){
  const p=g.meshes[node.mesh].primitives[0],pos=attr(p.attributes.POSITION),index=Uint32Array.from(attr(p.indices).out);
  const fields=[],weights=[];const add=(a,w)=>{fields.push(a);for(let i=0;i<a.n;i++)weights.push(w);};
  add(attr(p.attributes.NORMAL),.25);
  if(p.attributes.TEXCOORD_0!==undefined)add(attr(p.attributes.TEXCOORD_0),.35);
  if(p.attributes.COLOR_0!==undefined)add(attr(p.attributes.COLOR_0),.3);
  const joints=attr(p.attributes.JOINTS_0),skin=attr(p.attributes.WEIGHTS_0),boneCount=g.skins[node.skin].joints.length;
  // Preserve the actual weight on every joint rather than interpolating joint IDs.
  const blend=new Float32Array(pos.count*boneCount);
  for(let i=0;i<pos.count;i++)for(let j=0;j<4;j++)blend[i*boneCount+joints.out[i*4+j]]+=skin.out[i*4+j];
  add({out:blend,n:boneCount},.8);
  for(const t of p.targets??[])if(t.POSITION!==undefined)add(attr(t.POSITION),1.5);
  // meshoptimizer accepts <=32 attributes. Use only joints with nonzero weights.
  const active=[];let offset=0;for(const f of fields){for(let k=0;k<f.n;k++){if(f.out.some((x,i)=>i%f.n===k&&x!==0))active.push({f,k,w:weights[offset+k]});}offset+=f.n;}
  if(active.length>32)throw Error('too many attributes '+active.length);
  const data=new Float32Array(pos.count*active.length);for(let i=0;i<pos.count;i++)active.forEach(({f,k},j)=>data[i*active.length+j]=f.out[i*f.n+k]);
  const [low,error]=M.simplifyWithAttributes(index,pos.out,3,data,active.length,active.map(a=>a.w),null,Math.floor(index.length*.40/3)*3,.009,['LockBorder']);
  if(low.length>=index.length||low.length%3||low.some(i=>i>=pos.count))throw Error('bad LOD '+node.name);
  const bytes=Buffer.alloc(low.length*2);low.forEach((v,i)=>bytes.writeUInt16LE(v,i*2));
  rows.push({name:node.name,vertices:pos.count,full:index.length,low:low.length,error,index:bytes.toString('base64')});
  console.log(role,node.name,index.length/3,low.length/3,error);
 }
 result[role]=rows;
}
writeFileSync('src/assets/characters/overview-indices.json',JSON.stringify(result)+'\n');
