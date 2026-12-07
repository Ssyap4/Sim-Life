// Add eight outfits using approved skinned garment cuts. Shared geometry and joints;
 // only new color accessors are allocated. Existing nodes and binary data stay intact.
import fs from 'node:fs';
const designs={
 vlad:[
 ['urbanGraphite',['street','30343d'],['cargo','444b50'],'teeBlack'],
 ['sandCasual',['polo','b29b7a'],['city','5b626a'],'weekend'],
 ['sportBurgundy',['trackNavy','78374a'],['trackForest','31353e'],'trackNavy'],
 ['oceanHoodie',['cozy','315d73'],['denim','607186'],'teeRetro'],
 ],
 alina:[
 ['lavenderCity',['street','a192c1'],['wide','48475c'],'cozy'],
 ['sageLounge',['lounge','8da899'],['cozy','707e77'],'city'],
 ['roseSport',['sportshort','b66f89'],['highrise','424657'],'sportshort'],
 ['creamEvening',['datePearl','d8bda2'],['city','83645b'],'datePearl'],
 ]};
const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
const rgb=hex=>[0,2,4].map(i=>linear(parseInt(hex.slice(i,i+2),16)));
const lum=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722;
const copy=o=>structuredClone(o);
for(const [role,looks] of Object.entries(designs)){
 const path=new URL('../src/assets/characters/remake/'+role+'.glb',import.meta.url);
 const old=fs.readFileSync(path),jsonSize=old.readUInt32LE(12);
 const j=JSON.parse(old.subarray(20,20+jsonSize).toString());
 const bin=old.subarray(28+jsonSize),chunks=[bin];let length=bin.length;
 const originals=j.nodes.length;
 function colors(index,target){
  const a=j.accessors[index],v=j.bufferViews[a.bufferView];
  if(a.componentType!==5123||a.type!=='VEC3'||!a.normalized||(v.byteStride&&v.byteStride!==8)||a.sparse)throw Error('Unsupported colors');
  const src=bin.subarray((v.byteOffset??0)+(a.byteOffset??0),(v.byteOffset??0)+(a.byteOffset??0)+a.count*(v.byteStride??6));
  const c=Array.from({length:a.count},(_,i)=>[0,2,4].map(k=>src.readUInt16LE(i*(v.byteStride??6)+k)/65535));
  const values=c.map(lum).sort((a,b)=>a-b),mid=Math.max(.006,values[Math.floor(values.length*.5)]);
  const base=rgb(target),dst=Buffer.alloc(a.count*8);
  for(let i=0;i<c.length;i++){
   const l=lum(c[i]),relative=Math.sqrt(l/mid);
   // Preserve the original light/dark textile detailing, with restrained contrast.
   const highlight=Math.min(.32,Math.max(0,relative-1.6)*.18);
   for(let k=0;k<3;k++){
    const value=Math.min(1,Math.max(0,base[k]*relative*(1-highlight)+highlight));
    dst.writeUInt16LE(Math.round(value*65535),i*8+k*2);
   }
  }
  const view=j.bufferViews.push({buffer:0,byteOffset:length,byteLength:dst.length,byteStride:8,target:34962})-1;
  chunks.push(dst);length+=dst.length;
  const accessor={...a,bufferView:view,byteOffset:0};delete accessor.min;delete accessor.max;
  return j.accessors.push(accessor)-1;
 }
 for(const [id,upper,lower,shoe] of looks)for(const [slot,source,tint] of [['upper',...upper],['lower',...lower],['footwear',shoe]]){
  const garmentId=role+'-'+id+'-'+slot;
  if(j.nodes.some(n=>n.extras?.garmentId===garmentId))continue;
  const oldIndex=j.nodes.findIndex(n=>n.extras?.garmentId===role+'-'+source+'-'+slot);
  const sourceNode=j.nodes[oldIndex];if(!sourceNode||sourceNode.skin===undefined)throw Error('Missing source '+source);
  const parents=[...j.nodes.map(n=>n.children),...j.scenes.map(s=>s.nodes)].filter(n=>n?.includes(oldIndex));if(parents.length!==1)throw Error('Unexpected parent');
  const node=copy(sourceNode);node.name=garmentId;node.extras={...node.extras,garmentId,garmentDefault:false};
  if(tint){
   const mesh=copy(j.meshes[node.mesh]);mesh.name=garmentId;
   for(const p of mesh.primitives)p.attributes.COLOR_0=colors(p.attributes.COLOR_0,tint);
   node.mesh=j.meshes.push(mesh)-1;
  }
  parents[0].push(j.nodes.push(node)-1);
 }
 if(j.nodes.length===originals)continue;
 j.buffers[0].byteLength=length;
 const raw=Buffer.from(JSON.stringify(j)),json=Buffer.alloc(Math.ceil(raw.length/4)*4,32);raw.copy(json);
 const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+length,8);
 header.writeUInt32LE(json.length,12);header.write('JSON',16);
 const binHeader=Buffer.alloc(8);binHeader.writeUInt32LE(length);binHeader.write('BIN\0',4);
 fs.writeFileSync(path,Buffer.concat([header,json,binHeader,...chunks]));
 console.log(role, j.nodes.length-originals,'new garment nodes',length-bin.length,'new binary bytes');
}
