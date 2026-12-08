import {buildDistrictTownscape} from './Townscape131';
import {freezeLocalTransforms} from './StaticTransforms';
import {seasonalMaterial} from './SeasonalPalette';
import * as THREE from 'three';
import { batchRigidParts, colors as C, cube, plane, torus, type XYZ } from './ArtKit';
import { lettering, painted, part, round, trim, type LocationResources } from './LocationArt';
import { DISTRICT_FOUNTAIN, DISTRICT_OFFSET_Z, DISTRICT_WORLD_FLOOR, DISTRICT_PLAZA, DISTRICT_PATHS, DISTRICT_SITES,
  DISTRICT_BEDS, DISTRICT_LAMPS, districtStation, districtYaw, sitePoint } from '../shared/district';
import { buildDistrictFacade, buildRoofBillboard, distantDistrictFacade } from './DistrictBuildings';
import { buildDistrictPlants, districtGroundPatches } from './DistrictPlants';
import { paintGround } from './LandscapeGround';
import { districtTrailGeometry, districtTrailGravelGeometry } from './DistrictTrail';
import { buildDistrictPond } from './DistrictPond';
import { detailLimit } from './DistrictDetail';
import { NEIGHBOR_HOMES } from '../shared/neighborHomes';
import { buildNeighborhood } from './NeighborhoodArt';

function planeSurface(root:THREE.Group,resources:LocationResources,texture:THREE.Texture|null,
  x:number,z:number,w:number,d:number,y:number,fallback:number,repeat?:number) {
  const material=seasonalMaterial(new THREE.MeshStandardMaterial({map:texture??null,color:texture?0xffffff:fallback,roughness:.95}),repeat===undefined?'ground':'paving');
  resources.materials.push(material);
  const geometry=plane.clone();
  const uv=geometry.getAttribute('uv');
  if(repeat!==undefined)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*repeat,uv.getY(i)*d*repeat);
  const model=new THREE.Mesh(geometry,material);
  model.rotation.x=-Math.PI/2;model.position.set(x,y,z);model.scale.set(w,d,1);
  root.add(model);
}

function pavingPaint(resources:LocationResources) {
  const stone=painted(resources,256,256,ctx=>{
    ctx.fillStyle='#a7977f';ctx.fillRect(0,0,256,256);
    const shades=['#c6b296','#cfbea0','#b5a38d','#d9c5a9','#c8bba6','#baa88b','#bda98d'];
    for(let y=0;y<8;y++)for(let x=-1;x<7;x++){
      const l=x*43+(y%2)*22,t=y*32;
      ctx.fillStyle=shades[(x*7+y*5+x*y+71)%shades.length];
      ctx.beginPath();ctx.roundRect(l+1,t+1,41,30,2);ctx.fill();
      ctx.fillStyle='#eddbc059';ctx.fillRect(l+4,t+4,34,2);
    }
    for(let n=0;n<1800;n++){
      const x=(n*43+n*n*5)%256,y=(n*71+n*n*3)%256;
      ctx.fillStyle=n%5?'#907b6240':'#f7dec03d';
      ctx.fillRect(x,y,1+(n%4===0?1:0),1);
    }
    // Thin pores, old mortar scratches and moss: baked once, no draw calls.
    for(let i=0;i<195;i++){
      const x=(i*97+i*i*7)%256,y=(i*71+i*i*11)%256;
      ctx.lineWidth=.35+(i%3)*.22;
      ctx.strokeStyle=i%5===0?'#5e79543b':'#7f6f5d3c';
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+3+(i%6),y+(i%3-1)*1.3);ctx.stroke();
    }
  });
  if(stone)stone.wrapS=stone.wrapT=THREE.RepeatWrapping;
  return stone;
}

function landscaping(root:THREE.Group,resources:LocationResources) {
  const stone=pavingPaint(resources);
  const {minX,maxX,minZ,maxZ}=DISTRICT_WORLD_FLOOR;
  const w=maxX-minX+1.7,d=maxZ-minZ+1.7,z=(minZ+maxZ)/2-DISTRICT_OFFSET_Z;
  const turf=painted(resources,768,1024,ctx=>paintGround(ctx,{x:0,z,w,d},districtGroundPatches,7122));
  trim(root,[w+.7,.49,d+.7],[0,-.29,z],0x736853);
  trim(root,[w+.32,.15,d+.28],[0,-.14,z],0x998965);
  planeSurface(root,resources,turf,0,z,w,d,-.020,0x91ab76);
  let stoneLayer=.012;
  function path(x:number,z:number,w:number,d:number,wide=false) {
    part(root,[w+.231,.055,d+.231],[x,-.02,z],0xa49a80,cube,'ceramic');
    part(root,[w+.11,.041,d+.11],[x,-.012,z],0xcec0a3,cube,'ceramic');
    stoneLayer+=.0005;
    planeSurface(root,resources,stone,x,z,w,d,wide?.022:stoneLayer,0xc6b394,wide?.42:.58);
    if(wide){
      part(root,[w-.27,.026,.056],[x,.028,z-d/2+.24],0xe2d3b6,cube,'ceramic');
      part(root,[w-.27,.026,.056],[x,.028,z+d/2-.24],0xe2d3b6,cube,'ceramic');
      for(const side of [-1,1])part(root,[.058,.028,d-.46],[x+side*(w/2-.24),.028,z],0xe2d3b6,cube,'ceramic');
    }
  }
  for(const p of DISTRICT_PATHS)path(p.x,p.z,p.w,p.d);
  part(root,[3.1,.045,5.1],[25.65,.017,-5.50],0x8b9291,cube,'ceramic');
  for(const x of [24.27,27.03])part(root,[.065,.012,4.65],[x,.047,-5.50],0xe8e0c9,cube,'ceramic');
  part(root,[2.80,.012,.065],[25.65,.047,-7.80],0xe8e0c9,cube,'ceramic');
  // Paint-only parking details: no collision volumes or navigation changes.
  for(const z of [-3.45,-7.55]){
    for(const x of [24.57,26.73])part(root,[.54,.008,.075],[x,.049,z],0xe8e0c9,cube,'ceramic');
  }
  for(const z of [-6.55,-4.45])for(const x of [24.40,26.90])
    part(root,[.20,.008,.52],[x,.049,z],0xc6ceca,cube,'ceramic');
  // Subtle inlaid approach strips give every shop a readable entrance.
  // They sit on the existing porch paving, not on walkable obstacles.
  path(23.1,-3.4,1.0,6.9);
  path(DISTRICT_PLAZA.x,DISTRICT_PLAZA.z,DISTRICT_PLAZA.w,DISTRICT_PLAZA.d,true);
  for(const site of DISTRICT_SITES) {
    const porch=sitePoint(site,0,site.d/2+.86);
    path(porch.x,porch.z,Math.abs(site.turn)%2?2.4:2.2,Math.abs(site.turn)%2?2.2:2.46);
    for(const side of [-1,1]){
      const marker=sitePoint(site,side*.88,site.d/2+.92);
      part(root,[.38,.006,.10],[marker.x,.041,marker.z],0xc3b89e,cube,'ceramic').rotation.y=districtYaw(site);
    }

  }
  const trailMaterial = new THREE.MeshStandardMaterial({
    map:stone??null,color:stone?0xffffff:0xd4bb93,vertexColors:true,roughness:1,
  });
  seasonalMaterial(trailMaterial,'paving');resources.materials.push(trailMaterial);
  const trail=new THREE.Mesh(districtTrailGeometry(),trailMaterial);
  trail.name='Curved garden walk';
  root.add(trail);
  const gravel=new THREE.Mesh(districtTrailGravelGeometry(),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
  gravel.name='Trail edge gravel and scattered chips';
  resources.materials.push(gravel.material as THREE.Material);
  root.add(gravel);
  for(const [i,bed] of DISTRICT_BEDS.entries()){
    const trimColor=[0xb39b7e,0xd2bf9f,0x93765b,0xc0ad91][i%4];
    const soilColor=[0x564633,0x624a36,0x544836][i%3];
    const height=i%4===0?.13:i%4===1?.20:.16;
    trim(root,[bed.w,.12,bed.d],[bed.x,.065,bed.z],trimColor);
    trim(root,[bed.w-.09,.053,bed.d-.09],[bed.x,.13,bed.z],soilColor);
    for(const edge of [-1,1]){
      if(i%4===1){ // cut stone blocks instead of a single uniform border
        const segments=Math.max(3,Math.floor(bed.w/.47));
        for(let n=0;n<segments;n++){
          const x=bed.x-bed.w*.5+(n+.5)*bed.w/segments;
          trim(root,[bed.w/segments-.014,.10,.085],[x,.16,bed.z+edge*(bed.d/2-.044)],
            n%3===0?0xc7b7a1:trimColor);
        }
      }else{
        trim(root,[bed.w-.04,.08,.075],[bed.x,.14+height*.2,bed.z+edge*(bed.d/2-.040)],trimColor);
      }
      trim(root,[.087,.09,bed.d-.15],[bed.x+edge*(bed.w/2-.050),.17,bed.z],
        i%3===0?0xa88f70:trimColor);
    }
  }
  for(const [x,z] of [[-15.7,-6],[-5.4,1.8],[5.3,-10.9],[17.4,4.0],[10.7,8.8],[-25.8,3.4],[-23.4,-19.0]]){
    for(let i=0;i<4;i++){
      const stone=trim(root,[.18+i*.12,.106+i*.04,.20+i*.087],[x+Math.sin(i*2.4)*.54,.043+i*.023,z+Math.cos(i*2.4)*.56],
        [0xa2977f,0x8e8870,0xb3a68a][i%3]);
      stone.rotation.y=i*.84;
    }
  }
}

function fixtures(root:THREE.Group,resources:LocationResources, bulb:THREE.MeshStandardMaterial) {
  const lightGeometry=new THREE.CylinderGeometry(.19,.12,.24,8,1,false);
  for(const [i,[x,z]] of DISTRICT_LAMPS.entries()){
    round(root,.224,.12,[x,.055,z],C.ink);
    round(root,.065,2.20,[x,1.09,z],C.ink);
    part(root,[.35,.041,.059],[x+.12,2.18,z],0x425855,cube,'metal');
    const glow=new THREE.Mesh(lightGeometry,bulb);
    glow.position.set(x+.23,2.06,z);
    root.add(glow);
    round(root,.21,.069,[x+.23,2.22,z],0x435754);
    round(root,.13,.036,[x+.23,1.94,z],0x435754);
    if (i%4===0){
      round(root,.19,.36,[x+.46,.19,z+.46],0x757d67);
      round(root,.195,.052,[x+.46,.39,z+.46],0x3f5a51);
    }
  }
  const cursor = new THREE.Vector3();
  const signsAt=[
    {x:-16.19,z:1.7,labels:['Кафе','Продукты']},
    {x:-2.38,z:-11.08,labels:['Домой','Парк']},
    {x:12.24,z:6.21,labels:['Одежда','Импульс']},
  ];
  for(const {x,z,labels} of signsAt){
    round(root,.055,1.72,[x,.85,z],C.walnut);
    for(const [i,name] of labels.entries()){
      const dx=i?.21:-.18,y=i?1.33:1.60;
      trim(root,[1.02,.25,.075],[x+dx,y,z],0x526c60);
      lettering(root,resources,cursor.set(x+dx,y,z+.046).toArray(),.96,.21,name,['#56726b','#fff1d5']);
    }
  }
  // Low perimeter posts articulate the entrance gaps without closing routes.
  for(const side of [-1,1])for(const z of [-23,-18,-13,-8,-3,2,7,12])
    trim(root,[.11,.62,.11],[side*27.9,.30,z],0xc9b692);
}

function fountain(group: THREE.Group, resources: LocationResources) {
  const {x,z,radius}=DISTRICT_FOUNTAIN;
  round(group,radius,.135,[x,.073,z],0xc6b190);
  round(group,radius-.075,.21,[x,.231,z],0xdfcaae);
  round(group,radius-.13,.042,[x,.354,z],0x76a8a2);
  const rim=part(group,[radius-.16, radius-.16, .72],[x,.376,z],0xeedac0,torus);
  rim.rotation.x=-Math.PI/2;
  for(let i=0;i<10;i++) {
    const angle=i*Math.PI/5;
    part(group,[.037,.15,.068],[x+Math.sin(angle)*(radius-.062),.24,z+Math.cos(angle)*(radius-.062)],0xe7d3b6).rotation.y=angle;
  }
  round(group,.32,.14,[x,.392,z],0xdcbe9c);
  round(group,.15,.55,[x,.64,z],0xe6c9a7);
  const bowl=new THREE.CylinderGeometry(.56,.25,.18,20);
  part(group,[1,1,1],[x,.84,z],0xf0d5b0,bowl);
  round(group,.52,.04,[x,.94,z],0x91b8ac);
  round(group,.136,.115,[x,1,z],0xc49e74);

  const lines: number[]=[];
  for (let i=0;i<7;i++) {
    const angle=i*2*Math.PI/7;
    for(let j=0;j<8;j++){
      for(const n of [j,j+1]) {
        const u=n/8,r=.056+u*.437;
        lines.push(Math.cos(angle)*r,1.01+Math.sin(Math.PI*u)*.34-u*.05,Math.sin(angle)*r);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));
  const material = new THREE.LineBasicMaterial({color:0xc7e6dd,transparent:true,opacity:.78,depthWrite:false});
  resources.materials.push(material);
  const jets = new THREE.LineSegments(geometry,material);
  jets.name='Fountain streams';
  jets.position.set(x,0,z);
  group.add(jets);
  return (seconds: number) => {
    jets.rotation.y = seconds * .24;
    material.opacity = .76 + Math.sin(seconds * 3.2)*.12;
  };
}


export function buildDistrict(root:THREE.Group,resources:LocationResources) {
  const terrain=new THREE.Group();root.add(terrain);
  landscaping(terrain,resources);
  const lantern=new THREE.MeshStandardMaterial({color:0xe3caa2,emissive:0xffb763,emissiveIntensity:.04,roughness:.52});
  resources.materials.push(lantern);
  fixtures(terrain,resources,lantern);
  const cottageWindows=new THREE.MeshStandardMaterial({color:0xaac3bd,emissive:0xf4b67a,emissiveIntensity:0,roughness:.57});
  cottageWindows.userData.window=true;resources.materials.push(cottageWindows);
  const cottages=buildNeighborhood(terrain,cottageWindows);
  const distantCottages=NEIGHBOR_HOMES.map(home=>{
    const model=new THREE.Group();model.position.set(home.x,0,home.z);
    part(model,[home.width,2.68,home.depth],[0,1.34,0],home.plaster,cube,'ceramic');
    for(const side of [-1,1]){
      const angle=Math.atan2(.95,home.width/2);
      const roof=part(model,[Math.hypot(home.width/2,.95)+.25,.17,home.depth+.40],
        [side*home.width/4,3.16,0],home.roof,cube,'ceramic');
      roof.rotation.z=-side*angle;
      part(model,[1.02,.84,.09],[side*home.width*.29,1.56,home.depth/2+.06],0x92aaaa,cube,'ceramic');
    }
    part(model,[.94,1.71,.13],[0,.88,home.depth/2+.07],home.shutters,cube,'ceramic');
    batchRigidParts(model,true);
    terrain.add(model);model.visible=false;
    return {model,detail:cottages.getObjectByName('Фоновый дом · '+home.id)!};
  });
  const animateWater=fountain(terrain,resources);
  batchRigidParts(terrain,true);
  const animatePlants=buildDistrictPlants(terrain,resources.materials);
  const animatePond=buildDistrictPond(terrain,resources);
  const facades=DISTRICT_SITES.map(site=>{
    const building=new THREE.Group();building.name=site.name;
    building.position.set(site.x,0,site.z);building.rotation.y=districtYaw(site);
    const detail=buildDistrictFacade(site,resources,lantern);
    detail.position.set(0,0,0);detail.rotation.y=0;
    const model=distantDistrictFacade(site);model.visible=false;
    building.add(detail,model);
    // Keep the rooftop nameboard readable independently of the facade LOD.
    if(site.place!=='park')building.add(buildRoofBillboard(site,resources));
    root.add(building);
    return {id:districtStation(site.place),building,model,detail};
  });
  const townscape=buildDistrictTownscape(resources);root.add(townscape.root);freezeLocalTransforms(townscape.root);Object.assign(root.userData,{districtBays:townscape.root.userData.districtBays,streetLane:townscape.root.userData.streetLane,streetWalk:townscape.root.userData.streetWalk});
  const entries=new Map(facades.map(({id,building})=>[id,building]));
  const {minX,maxX,minZ,maxZ}=DISTRICT_WORLD_FLOOR;
  const bounds:XYZ[] = [[minX,0,minZ],[maxX,0,minZ],[minX,3,maxZ],[maxX,3,maxZ]];
  const cameraLocal=new THREE.Vector3();
  return {
    entries,bounds,
    setNight(night:boolean) { townscape.setNight(night);animatePond.setNight(night);
      lantern.emissiveIntensity=night?1.00:.04;
      for(const material of resources.materials)if(material.userData.window&&material instanceof THREE.MeshStandardMaterial)
        material.emissiveIntensity=night?.39:0;
    },
    animate(seconds:number,camera?:THREE.Camera){
      animateWater(seconds);
      animatePond.animate(seconds);
      if(!camera)return;
      cameraLocal.copy(camera.position);cameraLocal.z-=DISTRICT_OFFSET_Z;
      const compactLow=Boolean(camera.userData.compactLow);
      animatePlants(cameraLocal,compactLow,seconds);
      for(const {building,detail,model} of facades){
        const far=building.position.distanceTo(cameraLocal)>
          detailLimit('building',model.visible,compactLow);
        model.visible=far;detail.visible=!far;
      }
      for(const {model,detail} of distantCottages){
        const far=model.position.distanceTo(cameraLocal)>
          detailLimit('cottage',model.visible,compactLow);
        model.visible=far;detail.visible=!far;
      }
    },
  };
}
