import assert from 'node:assert/strict';
import test from 'node:test';
import {initialState} from '../../src/shared/protocol';
import {STATIONS, floorFor, placeObstacles, approachFor, spawn} from '../../src/shared/locations';
import {findRoute, pointIsClear} from '../../src/game/navigation';
import {MARKET_VISITOR_STOPS, marketVisitorRoute,marketLane,MARKET_SELF,MARKET_REGULAR} from '../../src/game/MarketVisitors106';
import {marketBasket,marketReachTarget,disposeMarketProp} from '../../src/game/MarketProps106';
import {Vector3} from 'three';
import {createLocation} from '../../src/game/LocationScene';
import {MARKET_PRODUCTS} from '../../src/shared/market';
import {GROCERIES} from '../../src/shared/food';
import {applyWorld} from '../locations';

test('Expanded market serves every catalog category and every station has a reachable approach',()=>{
 const stations=STATIONS.market, floor=floorFor('market'), blocks=placeObstacles('market');
 const categories=stations.flatMap(s=>s.action.kind==='shelf'?s.action.categories:[]);
 for(const p of MARKET_PRODUCTS) if(p.kind!=='pet')assert.ok(categories.includes(p.category),p.id);
 for(const role of ['vlad','alina'] as const){
  const stops=stations.map(s=>approachFor(s,role));
  for(const start of [spawn('market',role),...stops])for(const end of stops)
   assert.ok(findRoute(start,end,blocks,floor),JSON.stringify({role,start,end}));
 }
 const scene=createLocation('market');
 assert.equal(scene.stations.size,stations.length);
 assert.ok(scene.stations.has('self-checkout'));
 for(const [id,names] of [['market-baskets',['Entrance basket 0','Entrance basket 1','Entrance basket 2']],['market-trolleys',['Entrance trolley 0','Entrance trolley 1']]] as const){
  const stand=scene.stations.get(id)!;
  assert.ok(stand);
  for(const name of names)assert.ok(stand.getObjectByName(name),name);
  assert.ok(stand.getObjectByName('Market carrier touch target'));
 }
 scene.dispose();
});

test('Two shopper routes stay clear of shelves and checkout',()=>{
 for(const stops of Object.values(MARKET_VISITOR_STOPS))for(let i=0;i<stops.length;i++){
  assert.ok(pointIsClear(stops[i],placeObstacles('market'),floorFor('market')));
  assert.ok(marketVisitorRoute(stops[i],stops[(i+1)%stops.length]));
 }
});

test('Self checkout preserves authority, grants stock once and rejects repeat payment',()=>{
 const s=initialState(),role='vlad',station=STATIONS.market.find(x=>x.id==='self-checkout')!;
 const cmd={type:'store_pay',sequence:0,lines:[{id:'grocery:milk',quantity:1}]};
 assert.equal(applyWorld(s,role,cmd).ok,false);
 s.world.places[role]='market';
 Object.assign(s.characters[role],spawn('market',role));
 assert.equal(applyWorld(s,role,cmd).ok,false);
 Object.assign(s.characters[role],approachFor(station,role));
 const r=applyWorld(s,role,cmd);
 assert.ok(r.ok);
 assert.equal(r.state.money,s.money-GROCERIES.milk.price);
 assert.equal(r.state.pantry.milk,s.pantry.milk+GROCERIES.milk.quantity);
 assert.equal(r.state.world.bags[role],1);
 assert.equal(applyWorld(r.state,role,cmd).ok,false);
});

test('NPC checkout choice prefers regular, then self service, then waits',()=>{
 assert.equal(marketLane([],false,false),'regular');
 assert.equal(marketLane([MARKET_REGULAR],false,false),'self');
 assert.equal(marketLane([],true,false),'self');
 assert.equal(marketLane([MARKET_REGULAR,MARKET_SELF],false,false),null);
 assert.equal(marketLane([],true,true),null);
 assert.ok(marketVisitorRoute(MARKET_VISITOR_STOPS['guest-b'][2],MARKET_SELF));
});
test('Physical basket count is bounded and checkout motion targets the actual self scanner',()=>{
 const basket=marketBasket();
 try{
  basket.setCount(0);assert.equal(basket.products.filter(x=>x.visible).length,0);
  basket.setCount(3);assert.equal(basket.products.filter(x=>x.visible).length,3);
  basket.setCount(40);assert.equal(basket.products.filter(x=>x.visible).length,6);
  const station=STATIONS.market.find(s=>s.id==='self-checkout')!;
  const target=marketReachTarget(station,station.approach,new Vector3(),'pay',.85,new Vector3());
  assert.ok(Math.abs(target.x-(station.center.x-.36))<.001);
  assert.ok(Math.abs(target.z-(station.center.z+.32))<.001);
 }finally{disposeMarketProp(basket.root);}
});

test('Trolley stays within market aisles, with safe side parking',async()=>{
 const {marketTrolleyPosition,marketTrolley}=await import('../../src/game/MarketGoods106');
 const floor=floorFor('market'),blocks=placeObstacles('market');
 const moving=marketTrolleyPosition({x:0,z:-4.3},0,true,blocks,floor);
 assert.ok(moving&&moving.pushing);
 const occupied=marketTrolleyPosition({x:0,z:-4.3},0,true,blocks,floor,[moving!]);
 assert.ok(!occupied||(!occupied.pushing&&Math.hypot(occupied.x-moving!.x,occupied.z-moving!.z)>.68));
 for(const s of STATIONS.market)for(const role of ['vlad','alina'] as const){
  const pos=approachFor(s,role),park=marketTrolleyPosition(pos,Math.PI,false,blocks,floor);
  if(park){assert.ok(pointIsClear(park,blocks,floor));assert.equal(park.pushing,false);}
 }
 const trolley=marketTrolley();assert.equal(trolley.wheels.length,4);trolley.setGoods(['fruit','bread','bottle']);assert.ok(trolley.root.getObjectByName('Market goods fruit'));
 trolley.setGoods(['fish']);assert.ok(!trolley.root.getObjectByName('Market goods fruit'));assert.ok(trolley.root.getObjectByName('Market goods fish'));
});
test('Every catalog item has a safe physical representation and payment phases use both checkout layouts',async()=>{
 const {marketGoodsKind,buildMarketGoods,marketPaymentStage,marketPaymentTarget}=await import('../../src/game/MarketGoods106');
 const kinds=new Set(MARKET_PRODUCTS.map(p=>marketGoodsKind(p.id)));assert.ok(kinds.size>=9);
 for(const kind of kinds){const g=buildMarketGoods(kind);assert.ok(g.children.length);disposeMarketProp(g);}
 for(const id of ['checkout','self-checkout']){const station=STATIONS.market.find(s=>s.id===id)!;
  const scan=marketPaymentTarget(station,station.approach,.80,new Vector3());
  assert.equal(scan.x,station.center.x+(id==='self-checkout'?-.36:-.12));
  assert.deepEqual([.6,1.5,2.2,2.9].map(marketPaymentStage),['scan','pack','card','receipt']);
  for(const t of [0,.5,1.1,1.8,2.1,2.6,3.1])assert.ok(marketPaymentTarget(station,station.approach,t,new Vector3()).toArray().every(Number.isFinite));
 }
});
