import * as THREE from 'three';
import {seaFloor,seaShore,seaSurface} from '../shared/seaMotion';
import type {LocationResources} from './LocationArt';

// The leading harmonics match seaSurface() so boards, boats and water share a datum.
const shore = 'float coast(float x){return 3.4+.62*sin(x*.21)+.29*sin(x*.47);}';
const waves = 'float wave(vec2 p,float t){return -.2+.068*sin(.40*p.x+1.21*p.y-t*1.78)+.035*sin(.83*p.x-.72*p.y-t*2.31)+.092*sin(.19*p.x+.56*p.y-t*1.16);}';
const display = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

export function buildSeaSurface(root:THREE.Group,resources:LocationResources) {
  const palette = {
    sand: new THREE.Color(0xe4c58e), wet: new THREE.Color(0xae9168), shallow: new THREE.Color(0x33dccc),
    deep: new THREE.Color(0x0c5d91), sky: new THREE.Color(0x74c9ec), horizon: new THREE.Color(0xc9f0e9),
    sunlight: new THREE.Color(0xffe6bb), dusk:0,
  };
  const time={value:0}, sun={value:new THREE.Vector3(-.57,.35,-.84).normalize()};
  const quality={value:1}, underwater={value:0};
  const uColor=(key:'sand'|'wet'|'shallow'|'deep'|'sky'|'horizon'|'sunlight')=>({value:palette[key]});
  const normalMap=typeof window==='undefined'?
    new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1):
    new THREE.TextureLoader().load(new URL('../assets/sea-breeze/ocean-normal.png',import.meta.url).href);
  normalMap.wrapS=normalMap.wrapT=THREE.RepeatWrapping;
  normalMap.minFilter=THREE.LinearMipmapLinearFilter;normalMap.magFilter=THREE.LinearFilter;
  resources.textures.push(normalMap);
  const ocean=new THREE.ShaderMaterial({
    uniforms:{t:time,sun,low:quality,uUnder:underwater,normals:{value:normalMap},skyTop:uColor('sky'),shallow:uColor('shallow'),deep:uColor('deep'),sky:uColor('horizon'),shine:uColor('sunlight'),sand:uColor('sand')},
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:`
      uniform float t; varying vec3 vWorld;
      ${waves}
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        p.y=wave(p.xz,t);
        vWorld=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 vWorld;
      uniform float t,low,uUnder;
      uniform vec3 shallow,deep,sky,skyTop,shine,sand,sun;
      uniform sampler2D normals;
      ${shore}
      ${waves}
      float hash(vec2 p){return fract(sin(dot(mod(p,vec2(167.)),vec2(159.7,51.3)))*15617.184);}
      float field(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=vWorld.xz;
        float tide=.30*sin(t*.71+p.x*.15)+.15*sin(t*1.39-p.x*.28);
        float d=coast(p.x)+tide-p.y;
        if(d<-.19)discard;
        float depth=smoothstep(-.30,16.4,d), farFade=smoothstep(42.,152.,length(cameraPosition.xz-p));
        float angle1=.40*p.x+1.21*p.y-t*1.78;
        float angle2=.83*p.x-.72*p.y-t*2.31;
        float angle3=.19*p.x+.56*p.y-t*1.16;
        vec2 slope=.068*cos(angle1)*vec2(.40,1.21)+.035*cos(angle2)*vec2(.83,-.72)+.092*cos(angle3)*vec2(.19,.56);
        vec2 drift=.24*vec2(sin(p.x*.25+p.y*.18-t*.38),cos(p.x*.31-p.y*.16+t*.31));
        vec2 textureA=texture2D(normals,p*.085+drift+vec2(-.012*t,.031*t)).rg*2.-1.;
        vec2 detail=textureA*.19;
        if(low>.5){
          vec2 crossUV=vec2(dot(p,vec2(.92,.39)),dot(p,vec2(-.39,.92)));
          detail+=(texture2D(normals,crossUV*.193-drift+vec2(.018*t,-.027*t)).rg*2.-1.)*.11;
        }
        float rippleFade=1.-.82*smoothstep(18.,100.,length(cameraPosition.xz-p));
        vec3 n=normalize(vec3(-slope.x*1.08+detail.x*rippleFade,1.,-slope.y*1.08+detail.y*rippleFade));
        vec3 viewDir=normalize(cameraPosition-vWorld);
        float noV=clamp(viewDir.y+.18*(dot(n,viewDir)-viewDir.y),0.,1.);
        float fresnel=.035+.39*pow(1.-noV,4.);
        vec3 reflection=reflect(-viewDir,n);
        vec3 skyReflection=mix(sky,skyTop,smoothstep(-.40,1.,reflection.y));
        float haze=pow(max(0.,dot(reflection,sun)),12.);
        skyReflection=mix(skyReflection,shine,haze*.19);
        float structure=sin(angle3+sin(angle1)*1.3+textureA.y*.65)*.5+cos(angle2+sin(angle1)*.85+textureA.x)*.5;
        vec3 water=mix(shallow,deep,depth)*(1.+structure*.07+textureA.x*.05*rippleFade);
        float caustic=pow(abs(sin(p.x*4.2+p.y*1.6+t*.67)*cos(p.y*4.4-p.x*1.6+t*.58)),3.1);
        water=mix(water,sand*(.70+.14*caustic),(1.-smoothstep(-.05,4.8,d))*.43);
        vec3 c=mix(water,skyReflection,fresnel);
        c=mix(c,sky,farFade*.28);
        float glare=pow(max(0.,dot(n,normalize(sun+viewDir))),low>.5?68.:42.);
        float sparkle=pow(max(0.,dot(n,normalize(sun+viewDir))),144.)*smoothstep(.06,.25,textureA.x);
        c+=shine*(glare*.065+sparkle*.12)*(1.-.85*farFade);
        float foam=0.;
        if(d<3.2){
          float swirl=field(vec2(p.x*2.6-t*.31,p.y*5.2+t*.83));
          float tears=field(vec2(p.x*8.7+t*.2,p.y*8.3-t*.95));
          float crest=d-.24-(swirl-.5)*.51-.09*sin(p.x*4.4+t*1.8);
          foam=(1.-smoothstep(.064,.31,abs(crest)))*(.54+tears*.46);
          foam+=.62*(1.-smoothstep(.07,.38,abs(d-1.10-(swirl-.5)*.83)))*smoothstep(.22,.75,tears);
          foam+=.28*(1.-smoothstep(.09,.40,abs(d-2.27-(swirl-.5)*1.17)))*smoothstep(.35,.85,tears);
          foam=max(foam,.23*smoothstep(.68,.92,swirl)*(1.-smoothstep(.6,2.4,d)));
        }
        float rock=1.-smoothstep(.21,.70,abs(length((p-vec2(23.3,1.6))*vec2(.73,1.0))-3.2-.17*sin(t+p.x)));
        foam=max(foam,rock*.54);
        c=mix(c,shine*.30+vec3(.49,.65,.63),clamp(foam,0.,.94));
        c=mix(c,sky,farFade*.82);
        if(uUnder>.5){float window=pow(max(0.,-viewDir.y),1.7);c=mix(deep*.65,shallow*.64,window);c=mix(c,sky,clamp(window*.39+glare*.20,0.,1.));}
        float a=mix(.43,.88,smoothstep(.5,16.4,d))+.22*fresnel+.32*foam+farFade;
        if(uUnder>.5)a=.75+.2*fresnel;
        gl_FragColor=vec4(c,clamp(a,.40,1.));
        ${display}
      }
    `,
  });
  const seaGeo=waveGrid();
  const surface=new THREE.Mesh(seaGeo,ocean);
  surface.name='Wind swell, layered normals and beach break';surface.renderOrder=1;root.add(surface);
  const sandGeo=new THREE.PlaneGeometry(64,57,80,74);
  sandGeo.rotateX(-Math.PI/2);
  sandGeo.translate(0,0,1.3);
  const sandVertices=sandGeo.getAttribute('position');
  for(let i=0;i<sandVertices.count;i++){
    const x=sandVertices.getX(i),z=sandVertices.getZ(i);
    sandVertices.setY(i,seaFloor(x,z));
  }
  sandGeo.computeVertexNormals();
  const terrainMat=new THREE.ShaderMaterial({
    uniforms:{t:time,low:quality,uUnder:underwater,warm:uColor('sand'),wet:uColor('wet'),shine:uColor('sunlight')},
    vertexShader:`
      varying vec3 vWorld;
      void main(){vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}
    `,
    fragmentShader:`
      varying vec3 vWorld;
      uniform float t,low,uUnder;
      uniform vec3 warm,wet,shine;
      ${shore}
      void main(){
        vec2 p=vWorld.xz;
        float edge=p.y-coast(p.x);
        float coarse=.22*sin(p.x*.55+p.y*.23)+.14*sin(p.y*1.83-p.x*.44)+.12*sin(.53*p.x*p.y);
        float grain=fract(sin(dot(mod(floor(p*100.),vec2(173.)),vec2(92.1,71.9)))*3216.12)-.5;
        grain*=1.-smoothstep(8.,30.,distance(cameraPosition,vWorld));
        float ripple=sin(17.*p.y+3.1*sin(1.33*p.x)+.24*p.x*p.x);
        vec3 col=mix(wet,warm,smoothstep(-.3,2.1,edge+coarse));
        col*=.94+coarse*.13+grain*.07+ripple*.013;
        col=mix(col,col*shine,min(.30,length(shine-vec3(.95))*.35));
        if(uUnder>.5){
          float caustic=pow(abs(sin(p.x*4.2+p.y*1.6+t*.67)*cos(p.y*4.4-p.x*1.6+t*.58)),3.1);
          col=mix(vec3(.032,.21,.23),col*.67+vec3(.08,.14,.12)*caustic,smoothstep(-30.,1.,p.y));
          col=mix(col,vec3(.025,.19,.23),smoothstep(3.,21.,distance(cameraPosition,vWorld)));
          col*=.88+.12*sin(p.x*1.1+p.y*.92+t*.23);
        }
        gl_FragColor=vec4(col,1.);
        ${display}
      }
    `,
  });
  const terrain=new THREE.Mesh(sandGeo,terrainMat); terrain.name='Dry sand, wet sand and reef shallows';root.add(terrain);
  const skyMat=new THREE.ShaderMaterial({
    uniforms:{top:uColor('sky'),horizon:uColor('horizon'),shine:uColor('sunlight'),sun,uUnder:underwater},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 skyDir;
      void main(){skyDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec3 skyDir;
      uniform vec3 top,horizon,shine,sun;
      uniform float uUnder;
      void main(){
        vec3 dir=normalize(skyDir);
        float height=smoothstep(-.08,.64,dir.y);
        float a=max(0.,dot(dir,sun));
        float cloud=pow(max(0.,sin(dir.x*29.+dir.y*63.)*sin(dir.x*37.-dir.y*8.)),4.)*smoothstep(.12,.38,dir.y)*(1.-smoothstep(.48,.75,dir.y));
        vec3 c=mix(horizon,top,height)+cloud*.045;
        c=mix(c,shine,pow(a,12.)*.36+smoothstep(.9983,.99935,a)*.63);
        if(uUnder>.5)c=vec3(.026,.22,.28);
        gl_FragColor=vec4(c,1.);
        ${display}
      }
    `,
  });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(164,24,16),skyMat);
  sky.frustumCulled=false;sky.renderOrder=-10;root.add(sky);
  resources.materials.push(ocean,terrainMat,skyMat);
  return {
    height:(x:number,z:number)=>seaSurface(x,z,time.value),
    setTime(minute:number) {
      const hour=((minute%1440)+1440)%1440;
      const night=1-(THREE.MathUtils.smoothstep(hour,315,495)*(1-THREE.MathUtils.smoothstep(hour,1135,1245)));
      const gold=THREE.MathUtils.smoothstep(hour,970,1139)*(1-THREE.MathUtils.smoothstep(hour,1180,1240));
      const dawn=THREE.MathUtils.smoothstep(hour,285,373)*(1-THREE.MathUtils.smoothstep(hour,382,540));
      const warm=Math.max(gold,dawn);
      palette.sand.set(0xe5c694).lerp(new THREE.Color(0xeaa77a),warm*.55).multiplyScalar(1-.68*night);
      palette.wet.set(0xb99c72).multiplyScalar(1-.65*night);
      palette.shallow.set(0x30cfc4).lerp(new THREE.Color(0x71d2c2),warm).lerp(new THREE.Color(0x245d70),night);
      palette.deep.set(0x105f88).lerp(new THREE.Color(0x7d7299),gold*.51).lerp(new THREE.Color(0x172b52),night);
      palette.sky.set(0x60bdea).lerp(new THREE.Color(0x6979ae),warm*.73).lerp(new THREE.Color(0x172540),night);
      palette.horizon.set(0xd0f5e9).lerp(new THREE.Color(0xf8a68b),warm*.95).lerp(new THREE.Color(0x526581),night);
      palette.sunlight.set(0xffecc4).lerp(new THREE.Color(0xffba70),warm).lerp(new THREE.Color(0xacd7fc),night);
      sun.value.set(mixSun(warm,night),Math.max(.055,.54-.47*warm-.24*night),-.87).normalize();
      palette.dusk=Math.max(night,gold*.62);
    },
    update(seconds:number,camera:THREE.Camera,low:boolean){
      time.value=seconds;quality.value=low?0:1;
      underwater.value=camera.position.y<-.31?1:0;
      sky.position.copy(camera.position);
    },
    dusk:()=>palette.dusk,
    coast:seaShore,
  };
}
const mixSun=(t:number,n:number)=>-.46+t*.14+n*.78;

function waveGrid(){
  const xs:number[]=[],zs:number[]=[];
  for(let x=-130;x< -36;x+=6)xs.push(x);
  for(let x=-36;x<=36;x+=.82)xs.push(x);
  for(let x=36;x<=132;x+=6)xs.push(x);
  for(let z=-173;z< -32;z+=5)zs.push(z);
  for(let z=-32;z<=12;z+=.69)zs.push(z);
  const points:number[]=[],indices:number[]=[];
  for(const z of zs)for(const x of xs)points.push(x,0,z);
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
    const a=j*xs.length+i,b=a+xs.length;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeBoundingSphere();
  return geo;
}
