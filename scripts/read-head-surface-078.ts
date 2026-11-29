import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
export function headSurface(file:string){
 const buf=readFileSync(file),n=buf.readUInt32LE(12),doc=JSON.parse(buf.subarray(20,20+n).toString());
 const bin=20+n+8;
 const primitive=doc.meshes.find((m:any)=>m.name==='Portrait and eyelids').primitives[0];
 function accessor(id:number){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],offset=bin+(v.byteOffset??0)+(a.byteOffset??0);
  const items=a.type==='VEC3'?3:1;
  const bytes=a.componentType===5126||a.componentType===5125?4:2;
  const stride=v.byteStride??items*bytes;
  const arr=new (a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array)(a.count*items);
  for(let i=0;i<a.count;i++)for(let j=0;j<items;j++){
   const k=offset+i*stride+j*bytes;arr[i*items+j]=a.componentType===5126?buf.readFloatLE(k):a.componentType===5125?buf.readUInt32LE(k):buf.readUInt16LE(k);
  }
  return new THREE.BufferAttribute(arr,items);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',accessor(primitive.attributes.POSITION));g.setIndex(accessor(primitive.indices));
 const head=doc.nodes.find((x:any)=>x.name==='Head');
 assert.ok(head?.translation);
 return {g,y:head.translation[1]};
}
