// Refine only stage-126 variants, after wardrobe-palette-126.mjs.
// Preserve original rig, weights, topology, ankle height and all older garments.
import fs from 'node:fs';
const designs={
 vlad:{
  urbanGraphite:{upper:.08,lower:.10,shoe:[.14,.11,.012,'3d4149']},
  sandCasual:{lower:.04,shoe:[.045,.055,.005,'b2a08a']},
  sportBurgundy:{shoe:[.15,.12,.015,'7e4654']},
  oceanHoodie:{upper:.11,lower:.15,shoe:[.07,.08,.008,'426782']},
 },
 alina:{
  lavenderCity:{upper:.09,lower:.12,shoe:[.10,.07,.009,'a89aba']},
  sageLounge:{lower:.06,shoe:[.08,.06,.008,'839b8d']},
  roseSport:{shoe:[.13,.10,.013,'b7798d']},
  creamEvening:{lower:.05,shoe:[.045,.045,.005,'c6a88f']},
 }};
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const norm=a=>{const n=Math.hypot(...a);if(n<1e-8)throw Error('Degenerate normal');return a.map(x=>x/n)};
const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
for(const [role,looks] of Object.entries(designs)){
 const path=new URL('../src/assets/characters/remake/'+role+'.glb',import.meta.url);
 const old=fs.readFileSync(path),size=old.readUInt32LE(12),j=JSON.parse(old.subarray(20,20+size));
 const bin=old.subarray(28+size),chunks=[bin];let length=bin.length,changed=0;
 function attr(index,component,bytes){
  const a=j.accessors[index],v=j.bufferViews[a.bufferView];
  if(a.type!=='VEC3'||a.componentType!==component||a.sparse)throw Error('Unsupported accessor');
  const stride=v.byteStride??3*bytes,offset=(v.byteOffset??0)+(a.byteOffset??0);
  return {a,read:i=>[0,1,2].map(k=>bytes===4?bin.readFloatLE(offset+i*stride+k*4):bin.readUInt16LE(offset+i*stride+k*2)/65535)};
 }
 function append(values,source,bytes,bounds=false){
  const stride=bytes===4?12:8,dst=Buffer.alloc(values.length*stride);
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  values.forEach((v,i)=>v.forEach((x,k)=>{
   if(!Number.isFinite(x))throw Error('Nonfinite coordinate');
   if(bytes===4){dst.writeFloatLE(x,i*stride+k*4);x=dst.readFloatLE(i*stride+k*4);}
   else dst.writeUInt16LE(Math.round(clamp(x)*65535),i*stride+k*2);
   min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x);
  }));
  const bufferView=j.bufferViews.push({buffer:0,byteOffset:length,byteLength:dst.length,target:34962,...(bytes===2?{byteStride:8}:{})})-1;
  chunks.push(dst);length+=dst.length;
  const a={...source,bufferView,byteOffset:0};delete a.min;delete a.max;
  if(bounds){a.min=min;a.max=max;}return j.accessors.push(a)-1;
 }
 function shape(slot,cfg){
  return ([x,y,z])=>{
   if(slot==='upper'){
    // More fabric around the lower torso, blended out before the shoulder/arms.
    const blend=(1-smooth(.98,1.20,y))*(1-smooth(.15,.23,Math.abs(x)));
    return [x*(1+cfg.upper*blend),y,z*(1+cfg.upper*blend)];
   }
   if(slot==='lower'){
    // Relaxed lower leg; the pelvis and knee remain exactly as authored.
    const blend=smooth(.055,.105,y)*(1-smooth(.29,.43,y));
    const center=Math.sign(x)*.111;
    return [center+(x-center)*(1+cfg.lower*blend),y,z*(1+cfg.lower*.70*blend)];
   }
   const [width,toe,sole]=cfg.shoe,center=Math.sign(x)*.111;
   const low=1-smooth(.035,.105,y),front=smooth(-.015,.15,z);
   // Subtle thicker sole and wider toe, no change to ground or ankle opening.
   return [center+(x-center)*(1+width*low),y+sole*smooth(.004,.033,y)*(1-smooth(.045,.105,y)),z+toe*Math.max(0,z)*front*low];
  };
 }
 function transformNormal(p,n,f){
  const epsilon=.00005,columns=[0,1,2].map(k=>{
   const a=[...p],b=[...p];a[k]+=epsilon;b[k]-=epsilon;
   return sub(f(a),f(b)).map(v=>v/(2*epsilon));
  });
  const [a,b,c]=columns,co=[cross(b,c),cross(c,a),cross(a,b)],det=dot(a,co[0]);
  if(det<.25)throw Error('Invalid deformation');
  return norm([0,1,2].map(k=>(co[0][k]*n[0]+co[1][k]*n[1]+co[2][k]*n[2])/det));
 }
 for(const [look,cfg] of Object.entries(looks))for(const slot of ['upper','lower','footwear']){
  if(slot==='upper'&&!cfg.upper||slot==='lower'&&!cfg.lower)continue;
  const n=j.nodes.find(n=>n.extras?.garmentId===role+'-'+look+'-'+slot);
  if(!n)throw Error('Run palette generator first');
  if(n.extras.stage126Shape)continue;
  const mesh=structuredClone(j.meshes[n.mesh]),f=shape(slot,cfg);
  for(const p of mesh.primitives){
   const pa=attr(p.attributes.POSITION,5126,4),na=attr(p.attributes.NORMAL,5126,4);
   const coords=Array.from({length:pa.a.count},(_,i)=>pa.read(i));
   p.attributes.POSITION=append(coords.map(f),pa.a,4,true);
   p.attributes.NORMAL=append(coords.map((x,i)=>transformNormal(x,na.read(i),f)),na.a,4);
   if(slot==='footwear'){
    const ca=attr(p.attributes.COLOR_0,5123,2),hex=cfg.shoe[3],base=[0,2,4].map(i=>linear(parseInt(hex.slice(i,i+2),16)));
    const values=coords.map((point,i)=>{
     const c=ca.read(i),l=dot(c,[.2126,.7152,.0722]);
     const preserve=Math.max(1-smooth(.035,.055,point[1]),smooth(.60,.88,l));
     return c.map((v,k)=>v*preserve+base[k]*(.72+.65*l)*(1-preserve));
    });
    p.attributes.COLOR_0=append(values,ca.a,2);
   }
  }
  mesh.name=n.extras.garmentId+'-fitted';n.mesh=j.meshes.push(mesh)-1;n.extras.stage126Shape=true;changed++;
 }
 if(!changed)continue;
 j.buffers[0].byteLength=length;
 const raw=Buffer.from(JSON.stringify(j)),json=Buffer.alloc(Math.ceil(raw.length/4)*4,32);raw.copy(json);
 const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+length,8);
 header.writeUInt32LE(json.length,12);header.write('JSON',16);
 const binHeader=Buffer.alloc(8);binHeader.writeUInt32LE(length);binHeader.write('BIN\0',4);
 fs.writeFileSync(path,Buffer.concat([header,json,binHeader,...chunks]));
 console.log(role,changed,'refined fitted parts',length-bin.length,'new bytes');
}
