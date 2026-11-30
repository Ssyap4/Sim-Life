import {chromium} from 'playwright';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {guardPointLightChunk,rangePointLightChunk} from '../src/game/LightingExperiment.ts';

const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const page=await browser.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('http://lighting-qa.local/**',async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'});
  if(path==='/three.module.js'||path==='/three.core.js')return route.fulfill({contentType:'application/javascript',path:resolve('node_modules/three/build/'+path.slice(1))});
  if(path==='/favicon.ico')return route.fulfill({status:204});
  return route.fulfill({status:404});
 });
 await page.goto('http://lighting-qa.local/');
 const report=await page.evaluate(async({original,guarded,originalPars,rangePars})=>{
  const T=await import('/three.module.js');
  const W=192,H=144;
  function render(mode,night){
   T.ShaderChunk.lights_fragment_begin=mode==='guarded'||mode==='range'?guarded:original;
   T.ShaderChunk.lights_pars_begin=mode==='range'?rangePars:originalPars;
   const renderer=new T.WebGLRenderer({antialias:false});renderer.setSize(W,H,false);
   const target=new T.WebGLRenderTarget(W,H,{depthBuffer:true});
   const scene=new T.Scene();scene.background=new T.Color(0x263645);
   const camera=new T.PerspectiveCamera(42,W/H,.1,80);camera.position.set(6,5,9);camera.lookAt(0,.3,0);
   const hemi=new T.HemisphereLight(0xffe6c6,0x69768b,.6),sun=new T.DirectionalLight(0xffe2c1,.8);sun.position.set(4,8,2);scene.add(hemi,sun);
   const lights=[new T.PointLight(0xffd5a5,0,14,2),new T.PointLight(0xffc48c,night?10:0,4,2),new T.PointLight(0xffc98d,night?9:0,5.2,2)];
   lights[0].position.set(-2,3,2);lights[1].position.set(-2,2,1);lights[2].position.set(2,2,0);
   if(mode==='baseline'&&!night){lights[1].visible=false;lights[2].visible=false;}scene.add(...lights);
   const geo=new T.SphereGeometry(.9,24,16),floorGeo=new T.PlaneGeometry(12,10);
   const mats=[new T.MeshStandardMaterial({color:0xb68b63,roughness:.65}),new T.MeshPhysicalMaterial({color:0x83aeb2,roughness:.24,metalness:.2,clearcoat:.7,clearcoatRoughness:.35}),new T.MeshStandardMaterial({color:0x8caa8a,roughness:.8})];
   for(let i=0;i<2;i++){const m=new T.Mesh(geo,mats[i]);m.position.set(i?2:-2,.9,0);scene.add(m);}
   const floor=new T.Mesh(floorGeo,mats[2]);floor.rotation.x=-Math.PI/2;scene.add(floor);
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   const data=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(target,0,0,W,H,data);
   const programs=renderer.info.programs.length;renderer.setRenderTarget(null);target.dispose();geo.dispose();floorGeo.dispose();mats.forEach(m=>m.dispose());renderer.dispose();
   return {data,programs};
  }
  const rows=[];
  for(const night of [false,true]){
   const base=render('baseline',night);
   for(const mode of ['stable','guarded','range']){
    const next=render(mode,night);let max=0,changed=0,sum=0;
    for(let i=0;i<base.data.length;i++){const d=Math.abs(base.data[i]-next.data[i]);max=Math.max(max,d);if(d)changed++;sum+=d;}
    rows.push({night,mode,max,changed,mean:sum/base.data.length,programs:next.programs});
   }
  }
  T.ShaderChunk.lights_fragment_begin=original;T.ShaderChunk.lights_pars_begin=originalPars;return rows;
 },{original:THREE.ShaderChunk.lights_fragment_begin,guarded:guardPointLightChunk(THREE.ShaderChunk.lights_fragment_begin),originalPars:THREE.ShaderChunk.lights_pars_begin,rangePars:rangePointLightChunk(THREE.ShaderChunk.lights_pars_begin)});
 console.log('POINT_LIGHT_PIXEL_COMPARE',JSON.stringify(report));
 for(const r of report){assert.ok(r.max<=2&&r.mean<=.05,JSON.stringify(r));assert.ok(r.programs>0);}
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
