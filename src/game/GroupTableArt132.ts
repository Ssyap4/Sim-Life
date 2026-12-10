import * as THREE from 'three';
import {softCube,finish} from './ArtKit';
import {groupTableView,jengaPoint,tableFan,tablePlayerSeat,type GroupTable} from '../shared/groupTableView132';
import type {UnoCard} from '../shared/groupTable132';
const colors={red:0xca454b,blue:0x366ca9,yellow:0xe9bd45,green:0x42985d};
const valueText=(v:UnoCard['value'])=>typeof v==='number'?String(v):v==='skip'?'⊘':v==='reverse'?'↻':v==='draw2'?'+2':v==='draw4'?'+4':'★';
export function makeGroupTableArt(root:THREE.Group,game:'venueUno'|'venueJenga',textures:THREE.Texture[],materials:THREE.Material[]){
 const group=new THREE.Group();group.name='GroupTable132';group.visible=false;root.add(group);
 const mesh=(size:[number,number,number],color:number)=>{const m=new THREE.Mesh(softCube,finish(color,'wood'));m.scale.set(...size);group.add(m);return m;};
 if(game==='venueJenga'){
  const blocks=Array.from({length:36},(_,i)=>mesh([.204,.043,.064],i%3===1?0xc99b66:0xe2bb85));
  return (t:number,match?:GroupTable)=>{group.visible=!!match;if(!match||'ranking' in match)return;const v=groupTableView(match,t);if(v.kind!=='jenga')return;let i=0;
   for(let row=0;row<v.rows.length;row++)for(let slot=0;slot<3;slot++){if(!(v.rows[row]&(1<<slot)))continue;const b=blocks[i++];const moved=v.moving&&row===v.turn.row&&slot===v.turn.slot,point=moved?v.point:jengaPoint(row,slot);b.visible=true;b.position.set(point.x,point.y,point.z);b.rotation.set(0,row%2?Math.PI/2:0,0);if(moved&&!v.turn.collapsed&&v.f.phase>.43)b.rotation.y=THREE.MathUtils.lerp(b.rotation.y,(v.turn.after.length-1)%2?Math.PI/2:0,Math.min(1,(v.f.phase-.43)/.22));if(v.collapsed){b.position.set(THREE.MathUtils.lerp(point.x,Math.sin(i*2.39)*.46,v.fall),THREE.MathUtils.lerp(point.y,.83+(i%3)*.033,v.fall),THREE.MathUtils.lerp(point.z,Math.cos(i*2.39)*.32,v.fall));b.rotation.z=v.fall*Math.sin(i*1.77)*1.4;}}
   for(;i<blocks.length;i++)blocks[i].visible=false;
  };
 }
 const deck=mesh([.095,.035,.14],0x383c46),top=mesh([.095,.009,.14],0xd34b4c),moving=mesh([.095,.009,.14],0xd34b4c);
 const fans=Array.from({length:4},()=>Array.from({length:8},()=>mesh([.085,.008,.125],0xeee3d1)));
 const backGeo=new THREE.PlaneGeometry(.078,.118);let backMat:THREE.Material=finish(0x9e343c);if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=96;c.height=144;const ctx=c.getContext('2d')!;ctx.fillStyle='#252735';ctx.fillRect(0,0,96,144);ctx.strokeStyle='#f6e8d1';ctx.lineWidth=4;ctx.strokeRect(5,5,86,134);ctx.save();ctx.translate(48,72);ctx.rotate(-.43);ctx.fillStyle='#c13b40';ctx.beginPath();ctx.ellipse(0,0,35,52,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0c7';ctx.font='bold 27px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('UNO',0,0);ctx.restore();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;textures.push(tex);backMat=new THREE.MeshBasicMaterial({map:tex});materials.push(backMat);}const backs=fans.map(fan=>fan.map(()=>{const b=new THREE.Mesh(backGeo,backMat);b.rotation.x=-Math.PI/2;group.add(b);return b;}));
 const faceMaterials=new Map<string,THREE.Material>();
 const face=(c:UnoCard)=>{const key=c.color+'|'+c.value;let m=faceMaterials.get(key);if(!m){if(typeof document==='undefined')m=finish(c.color?colors[c.color]:0x242934);else{const canvas=document.createElement('canvas');canvas.width=96;canvas.height=144;const ctx=canvas.getContext('2d')!;ctx.fillStyle=c.color?'#'+colors[c.color].toString(16).padStart(6,'0'):'#292c36';ctx.fillRect(0,0,96,144);ctx.strokeStyle='#fff7e6';ctx.lineWidth=5;ctx.strokeRect(5,5,86,134);ctx.fillStyle='#fff7e6';ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(valueText(c.value),48,72);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;textures.push(tex);m=new THREE.MeshBasicMaterial({map:tex});materials.push(m);}faceMaterials.set(key,m);}return m;};
 // Flat top faces share cached rank/color textures, no canvas work per frame.
 const topFace=new THREE.Mesh<THREE.PlaneGeometry,THREE.Material>(new THREE.PlaneGeometry(.09,.135),finish(0xffffff)),moveFace=new THREE.Mesh<THREE.PlaneGeometry,THREE.Material>(topFace.geometry,finish(0xffffff));
 for(const [b,f] of [[top,topFace],[moving,moveFace]] as const){f.rotation.x=-Math.PI/2;group.add(f);f.position.copy(b.position);}
 return (t:number,match?:GroupTable)=>{group.visible=!!match;if(!match||!('ranking' in match))return;const v=groupTableView(match,t);if(v.kind!=='uno')return;
  deck.position.set(.15,.83,0);deck.scale.y=.012+.027*v.state.deck.length/108;deck.visible=v.state.deck.length>0;
  top.position.set(-.15,.82,0);topFace.position.set(-.15,.826,0);const c=v.state.discard.at(-1)!;topFace.material=face(c);top.material=finish(c.color?colors[c.color]:0x292c36);
  fans.forEach((fan,i)=>{const id=match.players[i],count=id?v.state.hands[i].length:0;for(let j=0;j<fan.length;j++){const b=fan[j];const back=backs[i][j],movingFromHand=v.moving&&v.turn.player===id&&!v.turn.drawn.length&&j===Math.min(8,count)-1;b.visible=back.visible=j<Math.min(8,count)&&!movingFromHand;if(b.visible){const p=tableFan(match,id,j,count),yaw=tablePlayerSeat(match,id).yaw;b.position.set(p.x,p.y,p.z);b.rotation.y=yaw;back.position.set(p.x,p.y+.005,p.z);back.rotation.set(-Math.PI/2,0,yaw);}}});
  moving.visible=moveFace.visible=v.moving;if(v.moving&&v.card){const p=v.point;moving.position.set(p.x,p.y,p.z);moveFace.position.set(p.x,p.y+.006,p.z);moving.material=finish(v.card.color?colors[v.card.color]:0x292c36);moveFace.material=face(v.card);}
 };
}
