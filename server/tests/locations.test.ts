import {isResidentialPlace} from '../../src/shared/residentialHomes';
import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { applyWorld, localActivity } from '../locations';
import { advanceLife } from '../life';
import { openServerFiles } from '../storage';
import { beginShift } from '../jobs';
import { buildFurniture } from '../../src/game/InteriorArt';
import { createHomeDistrict, createLocation } from '../../src/game/LocationScene';
import { findRoute, pointIsClear, segmentIsClear } from '../../src/game/navigation';
import { Box3, InstancedMesh, LineSegments, Matrix4, Mesh, PerspectiveCamera, Sprite } from 'three';
import { initialState, type GameState, type CharacterId } from '../../src/shared/protocol';
import { CAFE_MENU, DELIVERY_FEE, STATIONS, DISTRICT_STATIONS, approachFor, floorFor, meeting, placeObstacles, spawn, type PlaceId } from '../../src/shared/locations';
import { CASHIER_SPOT } from '../../src/shared/locationLayout';
import { DISTRICT_BEDS, DISTRICT_FOUNTAIN, DISTRICT_POND, DISTRICT_OFFSET_Z, DISTRICT_TREES, DISTRICT_SITES, DISTRICT_OBSTACLES, DISTRICT_FLOOR, DISTRICT_PATHS, districtArrival, districtPoint, districtStation, inHomeGrounds, HOME_GATE_APPROACH, HOME_GATE_INSIDE, sitePoint } from '../../src/shared/district';
import { besideTrail } from '../../src/game/DistrictTrail';
import { NEIGHBOR_HOMES, homeStops, yardFeatures } from '../../src/shared/neighborHomes';
import { doorwayArrival } from '../../src/shared/locations';
import { HOME_YARD } from '../../src/shared/home';
import { GROCERIES } from '../../src/shared/food';
import {FRIDGE_CAPACITY} from '../../src/shared/storageSpace';
import {READY_FOOD_SLOTS} from '../../src/shared/readyFood';

const send = (state: GameState, role: CharacterId, command: Record<string, unknown>) => {
  const result = applyWorld(state, role, command);
  if (!result.ok) assert.fail(result.reason);
  return result.state;
};
const at = (state: GameState, role: CharacterId, station: string) =>
  send(state, role, { type: 'approach', place: state.world.places[role], station });
const travel = (state: GameState, role: CharacterId, place: PlaceId, dog = false):GameState=>{
  const here=state.world.places[role];
  if(here===place)return state;
  const next=here==='home'?'district':here==='district'?place:'district';
  const station=here==='home'?'home-gate':here==='district'?(place==='home'?'district-gate':districtStation(place)):STATIONS[here].find(s=>s.action.kind==='door'&&s.action.destination==='district')?.id;
  if(!station)throw Error('No door from '+here+' to '+next);
  const entered=send(at(state,role,station),role,{type:'travel',place:next,via:station,dog:dog&&here==='home'});
  return next===place?entered:travel(entered,role,place);
};

test('Both spawns and every physical station are reachable in every scene', () => {
  for (const [place, stations] of Object.entries(STATIONS) as [PlaceId, typeof STATIONS.home][]) {
    const obstacles = placeObstacles(place);
    if (place === 'home') {
      buildFurniture((id, group) => {
        if (id === 'shower') return;
        group.updateMatrixWorld(true);
        const b = new Box3().setFromObject(group);
        obstacles.push({ minX: b.min.x - .27, maxX: b.max.x + .27, minZ: b.min.z - .27, maxZ: b.max.z + .27 });
      });
    } else if(place==='district'){
      assert.equal(createHomeDistrict().entries.size,stations.length);
    } else {
      const scene = createLocation(place);
      assert.equal(scene.stations.size, stations.length);
      let disposed = 0;
      scene.root.traverse(object => {
        if ('geometry' in object) (object.geometry as import('three').BufferGeometry).addEventListener('dispose', () => disposed++);
      });
      scene.dispose();
      assert.equal(scene.root.children.length, 0);
      assert.ok(disposed > 0);
    }
    for (const role of ['vlad', 'alina'] as const) {
      const ends = [...stations.map(station => approachFor(station, role)), meeting(place, role)];
      for (const start of [spawn(place, role), ...ends]) for (const end of ends)
        assert.ok(findRoute(start, end, obstacles, floorFor(place)), JSON.stringify({ place, start, end }));
    }
  }
});

test('Home and district keep the physical gate and all street buildings across transitions', () => {
  const stage = createHomeDistrict();
  // Textured name boards live above the roofs, outside the near/far
  // facade swap; every actual commercial building must have one.
  for(const site of DISTRICT_SITES.filter(site=>site.place!=='park')){
    const building=stage.entries.get(districtStation(site.place));
    const roofSign=building?.getObjectByName('Roof sign: '+site.place);
    assert.ok(roofSign,site.place+' is missing its rooftop sign');
    assert.ok(roofSign.getObjectByName(site.sign),site.sign+' is not labelled');
    const bounds=new Box3().setFromObject(roofSign);
    assert.ok(bounds.min.y>3,site.place+' sign is below the roofline');
    assert.ok(bounds.max.y-bounds.min.y>.9,site.place+' sign is too small');
    assert.ok(roofSign.parent===building,site.place+' sign must stay visible with distant LOD');
  }
  const jets = stage.root.getObjectByName('Fountain streams');
  assert.ok(jets instanceof LineSegments);
  stage.animate(2);
  assert.ok(jets.rotation.y > 0);
  assert.equal(stage.entries.has('street-home'),false);

  const floor = floorFor('district');
  const obstacles = placeObstacles('district');
  let state = initialState();
  for (const role of ['vlad', 'alina'] as const) {
    assert.ok(inHomeGrounds(state.characters[role]));
    assert.ok(pointIsClear(HOME_GATE_INSIDE,placeObstacles('home'),floorFor('home')));
    assert.ok(pointIsClear(HOME_GATE_APPROACH,obstacles,floor));
    state=travel(state,role,'district');
    const start=state.characters[role];
    const {gate}=HOME_YARD;
    assert.equal(segmentIsClear({x:gate.x+2,z:gate.z-.5},{x:gate.x+2,z:gate.z+.5},obstacles,floor),false);
    for (const object of [DISTRICT_FOUNTAIN, ...DISTRICT_BEDS, ...DISTRICT_TREES.map(([x,z])=>({x,z}))]) {
      assert.equal(applyWorld(state, role, { type: 'walk', place: 'district', ...districtPoint(object) }).ok, false);
    }
    const target = districtPoint({ x: -11.00, z: -6.15 });
    const walk = applyWorld(state, role, { type: 'walk', place: 'district', ...target });
    assert.ok(walk.ok && walk.path && walk.path.length > 1);
    assert.ok(walk.path.every((end, index, path) => segmentIsClear(path[index - 1] ?? start, end, obstacles, floor)));
    assert.equal(walk.state.world.places[role],'district');
    assert.equal(inHomeGrounds(walk.state.characters[role]),false);
    state = walk.state;
    for (const station of DISTRICT_STATIONS) {
      if (station.action.kind !== 'door'||station.action.destination==='home'||isResidentialPlace(station.action.destination)) continue;
      const destination = station.action.destination;
      state = send(at(state, role, station.id), role, { type: 'travel', place: destination, via: station.id });
      assert.equal(state.world.places[role], destination);
      assert.deepEqual({ x: state.characters[role].x, z: state.characters[role].z }, doorwayArrival(destination,'district',role));
      const exit = STATIONS[destination].find(item => item.action.kind === 'door' && item.action.destination === 'district');
      assert.ok(exit);
      state = send(at(state, role, exit.id), role, { type: 'travel', place: 'district', via: exit.id });
      assert.deepEqual({x:state.characters[role].x,z:state.characters[role].z},districtArrival(destination,role));
    }
    state=at(travel(state,role,'home'),role,'home-doorstep');
    assert.ok(inHomeGrounds(state.characters[role]));
  }
});

test('The garden walk stays open and plant detail scales down without removing trees',()=>{
  const route=[{x:14.3,z:7.3},{x:18.8,z:14.3},{x:16.86,z:20.59},{x:21.20,z:26.55},{x:26.05,z:22.33}];
  for(const [i,point] of route.entries()){
    assert.ok(besideTrail(point.x,point.z,0));
    assert.ok(pointIsClear(point,DISTRICT_OBSTACLES,DISTRICT_FLOOR));
    if(i)assert.ok(findRoute(route[i-1],point,DISTRICT_OBSTACLES,DISTRICT_FLOOR));
  }
  for(const [x,z] of DISTRICT_TREES)assert.equal(besideTrail(x,z,.51),false);
  for(const {x,z} of DISTRICT_BEDS)assert.equal(besideTrail(x,z,.23),false);

  const stage=createHomeDistrict(),camera=new PerspectiveCamera();
  const matrix=new Matrix4();
  let tufts=0;
  stage.root.traverse(object=>{
    if(!(object instanceof InstancedMesh)||object.name!=='Grass tufts')return;
    for(let i=0;i<object.count;i++){
      object.getMatrixAt(i,matrix);
      const x=matrix.elements[12], z=matrix.elements[14];
      assert.equal(besideTrail(x,z,.20),false);
      assert.equal(DISTRICT_PATHS.some(p=>Math.abs(x-p.x)<p.w/2+.22&&Math.abs(z-p.z)<p.d/2+.22),false);
      tufts++;
    }
  });
  assert.ok(tufts>200);
  const countVisible=(name:string)=>{
    let count=0;
    stage.root.traverseVisible(object=>{ if(object.name===name)count++; });
    return count;
  };
  camera.position.set(20,5,DISTRICT_OFFSET_Z+20);
  stage.animate(1,camera);
  assert.ok(countVisible('Tree crowns, branches and bark')>0);
  assert.ok(countVisible('Flowerbeds and shrubs')>0);
  // Medium altitude deliberately keeps full-quality vegetation in 0.21.
  camera.position.y=70;
  stage.animate(2,camera);
  assert.ok(countVisible('Tree crowns, branches and bark')>0);
  // Only a genuinely far overhead map should switch to distant crowns.
  camera.position.y=115;
  stage.animate(3,camera);
  assert.equal(countVisible('Tree crowns, branches and bark'),0);
  assert.ok(countVisible('Distant tree crowns')>0);
  assert.equal(countVisible('Grass tufts'),0);
});

test('Neither player can enter the garden pond, routes go around it and existing saves reopen on land',()=>{
  const pond=districtPoint(DISTRICT_POND);
  const west=districtPoint({x:DISTRICT_POND.x-3.14,z:DISTRICT_POND.z});
  const east=districtPoint({x:DISTRICT_POND.x+3.30,z:DISTRICT_POND.z});
  const obstacles=placeObstacles('district'), floor=floorFor('district');
  const state=initialState();state.world.places={vlad:'district',alina:'district'};
  assert.ok(pointIsClear(west,obstacles,floor));
  assert.ok(pointIsClear(east,obstacles,floor));
  assert.equal(segmentIsClear(west,east,obstacles,floor),false);
  for(const role of ['vlad','alina'] as const){
    Object.assign(state.characters[role],west);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      const point={x:pond.x+Math.cos(angle)*DISTRICT_POND.radiusX*.92,
        z:pond.z+Math.sin(angle)*DISTRICT_POND.radiusZ*.92};
      assert.equal(applyWorld(state,role,{type:'walk',place:'district',...point}).ok,false);
    }
    assert.equal(applyWorld(state,role,{type:'walk',place:'district',...pond}).ok,false);
    const detour=applyWorld(state,role,{type:'walk',place:'district',...east});
    assert.ok(detour.ok&&detour.path&&detour.path.length>1);
    assert.ok(detour.path.every((point,i,path)=>segmentIsClear(path[i-1]??west,point,obstacles,floor)));
  }
  const dir=mkdtempSync(join(tmpdir(),'sim-life-district-pond-'));
  try{
    const files=openServerFiles(dir);
    Object.assign(state.characters.vlad,pond);
    files.save(state);
    const restored=files.load();
    assert.ok(pointIsClear(restored.characters.vlad,obstacles,floor));
    assert.equal(restored.money,state.money);
    assert.equal(restored.world.places.vlad,'district');
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Four playable cottage yards protect furniture and crop plots without blocking paths',()=>{
  const reserved:{x:number;z:number}[]=[];
  for(const [i,home] of NEIGHBOR_HOMES.entries()){
    const yard=yardFeatures(home,i),stops=homeStops(home);
    for(const [name,point] of Object.entries({bench:yard.bench,grill:yard.grill,patch:yard.patch})){
      assert.equal(pointIsClear(point,DISTRICT_OBSTACLES,DISTRICT_FLOOR),false,
        home.id+' '+name+' needs a solid footprint');
      reserved.push(point);
    }
    for(const [name,point] of Object.entries({
      gate:stops.gate,sidewalk:stops.sidewalk,porch:stops.porch,
      bookApproach:yard.benchApproach,grillApproach:yard.grillApproach,
      cropApproach:yard.patchApproach,flowerApproach:yard.flowerApproach,guest:yard.guestSpot,
    })){
      assert.ok(pointIsClear(point,DISTRICT_OBSTACLES,DISTRICT_FLOOR),
        home.id+' '+name+' is blocked');
      assert.ok(findRoute(stops.sidewalk,point,DISTRICT_OBSTACLES,DISTRICT_FLOOR),
        home.id+' '+name+' cannot be approached');
    }
  }
  assert.equal(reserved.length,12);
  assert.ok(pointIsClear({x:0,z:-15.35},DISTRICT_OBSTACLES,DISTRICT_FLOOR));
});

test('All four neighbors can reach each public shop doorway without crossing buildings',()=>{
  for(const home of NEIGHBOR_HOMES){
    const start=homeStops(home).sidewalk;
    assert.ok(pointIsClear(start,DISTRICT_OBSTACLES,DISTRICT_FLOOR),home.id+' sidewalk blocked');
    for(const site of DISTRICT_SITES.filter(site=>site.place==='market'||site.place==='cafe')){
      const doorway=sitePoint(site,0,site.d/2+.45);
      assert.ok(pointIsClear(doorway,DISTRICT_OBSTACLES,DISTRICT_FLOOR),
        site.place+' entry is inside an obstacle');
      const route=findRoute(start,doorway,DISTRICT_OBSTACLES,DISTRICT_FLOOR);
      assert.ok(route,home.id+' cannot reach '+site.place);
      assert.ok(route.every((point,index)=>segmentIsClear(route[index-1]??start,point,
        DISTRICT_OBSTACLES,DISTRICT_FLOOR)),home.id+' crosses an obstacle en route to '+site.place);
      const backwards=[...route].reverse();
      assert.ok(backwards.every((point,index)=>segmentIsClear(backwards[index-1]??doorway,point,
        DISTRICT_OBSTACLES,DISTRICT_FLOOR)),home.id+' cannot return from '+site.place);
    }
  }
});

test('The decoration stays behind checkout and leaves the shopper approach open', () => {
  const market = createLocation('market');
  const cashier = market.root.getObjectByName('Cashier');
  assert.ok(cashier);
  assert.ok(cashier.getObjectByName('Кассир') instanceof Sprite);
  assert.ok(![...market.stations.values()].some(station => station === cashier));
  const checkout = market.stations.get('checkout');
  const cashierBody = cashier.children.find(child => child instanceof Mesh);
  assert.ok(checkout && cashierBody);
  assert.ok(new Box3().setFromObject(cashierBody).max.z < new Box3().setFromObject(checkout).min.z);
  market.dispose();
});

function expectedModernSave<T extends object>(legacy:T){return {dartsHistory:[],jengaHistory:[],poolHistory:[],hockeyHistory:[],bowlingHistory:[],mediaLibrary:{unfinished:{vlad:[],alina:[]},favorites:{vlad:[],alina:[]},watchLater:{vlad:[],alina:[]},together:[],history:{vlad:[],alina:[]}},familyAlbum:[],familyMessages:{nextId:1,items:[],read:{vlad:0,alina:0}},...legacy};}
test('A 0.6 save relocates only residents standing on the new fountain or cashier', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-plaza-migration-'));
  try {
    const files = openServerFiles(dir);
    let legacy = travel(initialState(), 'alina', 'market');
    legacy = send(at(legacy, 'alina', 'checkout'), 'alina', {
      type: 'store_pay', sequence: 0, lines: [{ id: 'grocery:milk', quantity: 1 }],
    });
    legacy.world.places.vlad='district';
    legacy.characters.vlad = { ...legacy.characters.vlad, ...districtPoint(DISTRICT_FOUNTAIN) };
    legacy.characters.alina = { ...legacy.characters.alina, x: CASHIER_SPOT.x, z: CASHIER_SPOT.z };
    files.save(legacy);
    const restored = files.load();
    for (const role of ['vlad', 'alina'] as const) {
      const place = legacy.world.places[role];
      const { x, z } = restored.characters[role];
      assert.ok(pointIsClear({ x, z }, placeObstacles(place), floorFor(place)));
      legacy.characters[role].x = x;
      legacy.characters[role].z = z;
    }
    assert.deepEqual(restored, expectedModernSave(legacy));
    const edge = { x: .48, z: 10.22 };
    const expanded = send(travel(restored,'vlad','home'), 'vlad', { type: 'walk', place: 'home', ...edge });
    files.save(expanded);
    assert.deepEqual(files.load(), expanded);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('A 0.20 household on the old plaza keeps its progress and wakes at the corresponding district entrance',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sim-life-district-migration-'));
  try {
    const old=initialState();
    Object.assign(old.world.places,{vlad:'street'});
    delete old.world.districtLayout;
    Object.assign(old.characters.vlad,{x:.11,z:-3.25,skill:47});
    old.money=7357;
    old.pantry.milk=8;
    const files=openServerFiles(dir);
    files.save(old);
    const restored=files.load();
    assert.equal(restored.world.districtLayout,4);
    assert.equal(restored.world.places.vlad,'district');
    assert.deepEqual({x:restored.characters.vlad.x,z:restored.characters.vlad.z},districtArrival('market','vlad'));
    assert.equal(restored.characters.vlad.skill,47);
    assert.equal(restored.money,7357);
    assert.deepEqual(restored.pantry,old.pantry);
    assert.deepEqual(restored.furnishing,old.furnishing);
    assert.deepEqual(files.load(),restored);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('Both residents can save in the yard and walk back through the house threshold', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-yard-'));
  try {
    const files = openServerFiles(dir);
    const floor = floorFor('home');
    const obstacles = placeObstacles('home');
    let state = initialState();
    for (const [role, point] of [['vlad', { x: -3, z: 9.3 }], ['alina', { x: 1.9, z: 8.6 }]] as const) {
      const inside = state.characters[role];
      assert.equal(segmentIsClear({ x: point.x, z: 4.4 }, point, obstacles, floor), false);
      const result = applyWorld(state, role, { type: 'walk', place: 'home', ...point });
      assert.ok(result.ok && result.path);
      assert.deepEqual(result.path.at(-1), point);
      assert.ok(result.path.every((end, index, path) => segmentIsClear(path[index - 1] ?? inside, end, obstacles, floor)));
      state = result.state;
    }
    files.save(state);
    state = files.load();
    assert.equal(state.characters.vlad.z, 9.3);
    assert.equal(state.characters.alina.z, 8.6);
    assert.deepEqual(state.world.places, { vlad: 'home', alina: 'home' });
    for (const role of ['vlad', 'alina'] as const) {
      assert.ok(applyWorld(state, role, { type: 'approach', place: 'home', station: 'fridge' }).ok);
      assert.equal(applyWorld(state, role, { type: 'walk', place: 'home', x: 0, z: 13 }).ok, true);
      assert.equal(applyWorld(state, role, { type: 'walk', place: 'home', x: 0, z: floor.maxZ+1 }).ok, false);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Paid store goods auto-store at home with no packets, table, duplicate grant or extra charge', () => {
  const cart = { type: 'store_pay', sequence: 0, lines: [
    { id: 'grocery:milk', quantity: 1 },{id:'grocery:bread',quantity:1},
  ]};
  let state=initialState();
  state.furnishing.soldFixtures=['table'];
  state.money=2500;
  assert.equal(applyWorld(state,'vlad',cart).ok,false);
  state=travel(state,'vlad','market');
  assert.equal(applyWorld(state,'vlad',cart).ok,false);
  state=at(state,'vlad','checkout');
  const before=state.money;
  state=send(state,'vlad',cart);
  assert.equal(state.money,before-GROCERIES.milk.price-GROCERIES.bread.price);
  assert.equal(state.pantry.milk,initialState().pantry.milk+GROCERIES.milk.quantity);
  assert.equal(state.pantry.bread,initialState().pantry.bread+GROCERIES.bread.quantity);
  assert.equal(state.world.bags.vlad,1,'one grocery bag carried from the checkout');
  assert.equal(state.world.tableBags,0,'no groceries staged on dining table');
  assert.equal(applyWorld(state,'vlad',cart).ok,false,'cannot pay same basket twice');
  const groceries=structuredClone(state.pantry),cash=state.money;
  state=at(travel(state,'vlad','home'),'vlad','home-doorstep');
  assert.equal(state.world.bags.vlad,0);
  assert.equal(state.world.tableBags,0);
  assert.deepEqual(state.pantry,groceries,'the fridge/cupboard stock was already paid for');
  assert.equal(state.money,cash,'returning home never charges again');
  assert.equal(applyWorld(state,'alina',{type:'approach',place:'home',
    station:'shopping-table'}).ok,false,'the removed unpack waypoint is not interactable');
  assert.equal(localActivity(state,'alina','unpack','shopping-table').ok,false);
});

test('Several store visits accumulate shared food but never leave table packets', () => {
  let state=initialState();
  state.furnishing.soldFixtures=['table'];
  for(let n=0;n<2;n++){
    state=at(travel(state,'vlad','market'),'vlad','checkout');
    state=send(state,'vlad',{type:'store_pay',sequence:n,
      lines:[{id:'grocery:bread',quantity:1}]});
    assert.equal(state.world.bags.vlad,1);
    state=travel(state,'vlad','district');
    assert.equal(state.world.bags.vlad,1,'carry bag outside until reaching home');
    state=at(travel(state,'vlad','home'),'vlad','home-doorstep');
    assert.equal(state.world.bags.vlad,0);
    assert.equal(state.world.tableBags,0);
    assert.equal(state.pantry.bread,initialState().pantry.bread+GROCERIES.bread.quantity*(n+1));
  }
  assert.equal(localActivity(state,'alina','unpack','shopping-table').ok,false);
});

test('Older saves discard staged bag models but keep stock, away carriers and one-time backup', () => {
  const dir=mkdtempSync(join(tmpdir(),'sim-life-bag-migration-'));
  try{
    const files=openServerFiles(dir);
    const legacy=initialState();
    legacy.world.tableBags=3;
    legacy.world.bags={vlad:2,alina:1};
    legacy.world.places.alina='market';
    legacy.pantry.milk=5;
    legacy.money=5124;
    writeFileSync(join(dir,'household.json'),JSON.stringify(legacy));
    const migrated=files.load();
    assert.deepEqual(migrated.world.bags,{vlad:0,alina:1});
    assert.equal(migrated.world.tableBags,0);
    assert.equal(migrated.pantry.milk,5);
    assert.equal(migrated.money,5124);
    const backup=join(dir,'household.pre-auto-groceries.json');
    assert.ok(existsSync(backup),'a pre-migration backup must exist');
    assert.equal(JSON.parse(readFileSync(backup,'utf-8')).world.tableBags,3);
    const second=files.load();
    assert.equal(second.world.tableBags,0,'migration idempotent');
    const back=at(travel(second,'alina','home'),'alina','home-doorstep');
    assert.deepEqual(back.world.bags,{vlad:0,alina:0});
    assert.equal(back.world.tableBags,0);
    assert.equal(back.pantry.milk,5);
    assert.equal(back.money,5124);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Layout 1 positions move into the joined home once and preserve an outside carrier', () => {
  const dir=mkdtempSync(join(tmpdir(),'sim-life-joined-save-'));
  try {
    const old=initialState();
    old.world.districtLayout=1;
    Object.assign(old.world.places,{vlad:'street'});
    const outside=districtArrival('cafe','vlad');
    Object.assign(old.characters.vlad,{x:outside.x,z:outside.z-DISTRICT_OFFSET_Z});
    old.world.bags.vlad=2;
    old.money=8150;
    const files=openServerFiles(dir);
    files.save(old);
    const restored=files.load();
    assert.equal(restored.world.places.vlad,'district');
    assert.deepEqual({x:restored.characters.vlad.x,z:restored.characters.vlad.z},outside);
    assert.deepEqual(restored.characters.alina,old.characters.alina);
    assert.deepEqual(restored.world.bags,old.world.bags);
    assert.equal(restored.money,old.money);
    assert.ok(existsSync(join(dir,'household.pre-unified-district.json')));
    assert.deepEqual(files.load(),restored);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('Moving the street preserves a resident and purchases on an occupied former building footprint', () => {
  const dir=mkdtempSync(join(tmpdir(),'sim-life-street-redesign-'));
  try {
    const state=initialState();
    state.world.districtLayout=2;
    Object.assign(state.characters.vlad,{x:-23.8,z:41.5-.5});
    state.world.bags.vlad=2;
    state.pantry.milk=7;
    const files=openServerFiles(dir);
    files.save(state);
    const migrated=files.load();
    assert.equal(migrated.world.districtLayout,4);
    assert.ok(pointIsClear(migrated.characters.vlad,placeObstacles('district'),floorFor('district')));
    assert.equal(migrated.world.bags.vlad,2);
    assert.equal(migrated.pantry.milk,7);
    assert.ok(existsSync(join(dir,'household.pre-street-redesign.json')));
    assert.deepEqual(files.load(),migrated);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('A paid delivery survives restart and a full fridge, then can be collected once', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-delivery-'));
  try {
    const start = initialState();
    const queued = send(start, 'vlad', { type: 'delivery_order', sequence: 0, lines: [{ id: 'grocery:milk', quantity: 1 }] });
    assert.equal(queued.money, start.money - GROCERIES.milk.price - DELIVERY_FEE);
    assert.equal(queued.pantry.milk, 0);
    const [order] = queued.world.deliveries;
    const take = { type: 'delivery_claim', id: order.id };
    assert.equal(applyWorld(at(queued, 'alina', 'parcel'), 'alina', take).ok, false);
    const progressed = advanceLife(queued, 24, ['alina']);
    progressed.meals.omelette = FRIDGE_CAPACITY / READY_FOOD_SLOTS;
    progressed.pantry.eggs = 60;
    openServerFiles(dir).save(progressed);
    let state = openServerFiles(dir).load();
    assert.equal(state.world.deliveries[0].id, order.id);
    state=send(at(state,'alina','courier-handoff'),'alina',{type:'delivery_handoff',id:order.id});
    state = at(state, 'alina', 'parcel');
    assert.equal(applyWorld(state, 'alina', take).ok, false);
    assert.equal(state.world.deliveries.length, 1);
    state.meals.omelette = FRIDGE_CAPACITY / READY_FOOD_SLOTS - 4;
    state = send(state, 'alina', take);
    assert.equal(state.pantry.milk, GROCERIES.milk.quantity);
    assert.equal(state.money, queued.money);
    assert.equal(applyWorld(state, 'alina', take).ok, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Two cafe orders, a shared table and one leash retain independent state', () => {
  let s = initialState();
  for (const role of ['vlad', 'alina'] as const) {
    s = at(travel(s, role, 'cafe'), role, 'terminal');
    s = send(s, role, { type: 'cafe_order', item: 'cappuccino', sequence: 0 });
  }
  assert.equal(s.money, 10000 - CAFE_MENU.cappuccino.price * 2);
  s = advanceLife(s, 3, ['vlad', 'alina']);
  for (const role of ['vlad', 'alina'] as const) {
    s = send(at(s, role, 'pickup'), role, { type: 'cafe_pickup' });
    s = at(s, role, 'cafe-left');
    const meal = localActivity(s, role, 'dine', 'cafe-left');
    assert.ok(meal.ok);
    assert.ok(meal.state.characters[role].hunger > s.characters[role].hunger);
    s = meal.state;
    assert.equal(s.world.cafe[role], undefined);
  }
  s = travel(travel(s, 'vlad', 'home'), 'vlad', 'park', true);
  assert.equal(s.world.dogWalker, 'vlad');
  s = at(travel(s, 'alina', 'park'), 'alina', 'park-dog');
  assert.equal(applyWorld(s, 'alina', { type: 'dog_leash' }).ok, false);
  const play = localActivity(s, 'alina', 'dog', 'park-dog');
  assert.ok(play.ok);
  assert.ok(play.state.pets.verdell.bond > s.pets.verdell.bond);
  s = travel(play.state, 'vlad', 'home');
  assert.equal(s.world.dogWalker, null);
  const shift = beginShift(s, 'vlad', 'taxi');
  assert.ok(shift.ok);
  assert.equal(applyWorld(shift.state, 'vlad', { type: 'travel', place: 'park' }).ok, false);
});

test('Old saves acquire home locations without changing economy, jobs or pets', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sim-life-migrate-location-'));
  try {
    const start = initialState();
    start.money = 4321;
    start.pantry.milk = 7;
    start.pets.verdell.bond = 73;
    start.characters.alina.skill = 48;
    const shift = beginShift(start, 'vlad', 'taxi');
    assert.ok(shift.ok);
    const { world: _removed, ...old } = shift.state;
    writeFileSync(join(dir, 'household.json'), JSON.stringify(old));
    const recovered = openServerFiles(dir).load();
    const { world, ...payload } = recovered;
    assert.deepEqual(payload, expectedModernSave(old));
    assert.deepEqual(world.places, { vlad: 'home', alina: 'home' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('park leash cannot summon a dog already in another location',()=>{
 const s=initialState();s.world.places.vlad='park';
 Object.assign(s.characters.vlad,approachFor(STATIONS.park.find(x=>x.id==='park-dog')!,'vlad'));
 s.world.groomVisit={owner:'alina',pet:'verdell'};
 const before=structuredClone(s);
 assert.equal(applyWorld(s,'vlad',{type:'dog_leash'}).ok,false);
 assert.deepEqual(s,before);
 delete s.world.groomVisit;
 assert.ok(applyWorld(s,'vlad',{type:'dog_leash'}).ok);
});
