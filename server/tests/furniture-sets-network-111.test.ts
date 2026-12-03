import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket,{type RawData} from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
import {FURNITURE_DELIVERY,FURNITURE_SET_BY_ID,furnitureSetPrice} from '../../src/shared/furniture';

function next(ws:WebSocket,predicate:(message:ServerPacket)=>boolean):Promise<ServerPacket>{
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{ws.off('message',listener);reject(new Error('Furniture set network timeout'));},6000);
    function listener(raw:RawData){
      const packet=JSON.parse(raw.toString()) as ServerPacket;
      if(!predicate(packet))return;
      clearTimeout(timer);ws.off('message',listener);resolve(packet);
    }
    ws.on('message',listener);
  });
}
test('server accepts a curated furniture set as one checkout and rejects early bundle unpacking',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'sim-life-furniture-set-network-'));
  const files=openServerFiles(dir);const initial=files.load();initial.money=100000;files.save(initial);
  const server=await startServer({port:0,dataDir:dir,taskTimeScale:.1});
  let ws:WebSocket|undefined;
  try{
    ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');await once(ws,'open');
    const ready=next(ws,p=>p.type==='ready'||p.type==='error');
    ws.send(JSON.stringify({type:'auth',role:'vlad',code:files.access.vlad}));
    assert.equal((await ready).type,'ready');
    const set=FURNITURE_SET_BY_ID.get('pet-corner')!;
    const count=set.items.reduce((sum,item)=>sum+item.quantity,0);
    const total=furnitureSetPrice(set.id)+FURNITURE_DELIVERY.express.fee;
    const snapshot=next(ws,p=>p.type==='snapshot'&&p.state.furnishing.orders.length===count);
    ws.send(JSON.stringify({type:'furniture_set_order',setId:set.id,finish:'sage',shipping:'express'}));
    const packet=await snapshot;assert.equal(packet.type,'snapshot');
    assert.equal(packet.state.money,100000-total);
    assert.equal(new Set(packet.state.furnishing.orders.map(item=>item.bundleId)).size,1);
    assert.ok(packet.state.furnishing.orders.every(item=>item.bundle===set.id));
    const bundleId=packet.state.furnishing.orders[0].bundleId!;
    const denied=next(ws,p=>p.type==='error');
    ws.send(JSON.stringify({type:'furniture_set_unbox',bundleId}));
    assert.equal((await denied).type,'error');
    assert.equal(files.load().furnishing.orders.length,count);
  }finally{ws?.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});
