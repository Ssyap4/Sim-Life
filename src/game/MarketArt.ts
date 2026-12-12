import {marketBasketStand} from './MarketProps106';
import {marketTrolley} from './MarketGoods106';
import * as THREE from 'three';
import { batchRigidParts, colors as C, type XYZ } from './ArtKit';
import { CASHIER_SPOT } from '../shared/locationLayout';
import { type Station } from '../shared/locations';
import { bud, lettering, part, paving, round, shortCylinder, smallOrb, trim, type LocationResources } from './LocationArt';

type Display = 'cold' | 'baked' | 'produce' | 'packages' | 'bottles' | 'meat' | 'fish' | 'ready' | 'pet';
const displays: Record<string, { kind: Display; palette: number[]; frame: number; sign: [string,string] }> = {
  dairy: {kind:'cold',palette:[0xe5cfaa,0x9cbbad,0xa6b8b7,0x9a908b],frame:0x659188,sign:['#deebe1','#3f645e']},
  bakery: {kind:'baked',palette:[0xd7a362,0xc5864d,0xd9ac6c,0xbe8356],frame:0xae7953,sign:['#f6e0b6','#764b33']},
  meat: {kind:'meat',palette:[0xb9726b,0xaa615e,0xc18a75,0xc27974],frame:0x956a6a,sign:['#efdbd3','#6e4648']},
  produce: {kind:'produce',palette:[0xbda75c,0xc97859,0xd79a58,0x709572],frame:0x678571,sign:['#e4ead0','#44604c']},
  pantry: {kind:'packages',palette:[0xc29969,0x7f9a89,0xa8746e,0xceac69],frame:0x9f8869,sign:['#f0e3c6','#68583f']},
  drinks: {kind:'bottles',palette:[0x819f9f,0xc6a168,0xb47d76,0x7a9e8a],frame:0x6c8c91,sign:['#d9e8e5','#376168']},
  ready: {kind:'ready',palette:[0xd7ad82,0xa49777,0x9bada1,0xc3836b],frame:0xc0876d,sign:['#f1dbc4','#754a41']},
  fish: {kind:'fish',palette:[0x91a5a9,0xc99079,0xb6b8ad,0x829799],frame:0x527f89,sign:['#dcebf0','#365e6c']},
  sweets: {kind:'packages',palette:[0xc6808b,0xd4b073,0x927caa,0xa5bc99],frame:0xad7890,sign:['#f5ddeb','#734b64']},
  grill: {kind:'packages',palette:[0x6a6860,0xbe855c,0xa4a681,0x97816a],frame:0x786c56,sign:['#f2dfbe','#6a503c']},
  gifts: {kind:'packages',palette:[0xc77988,0xe0b278,0x8caaa0,0xb495bd],frame:0xa27b94,sign:['#f5e4ec','#794d70']},
  'pet-shelf': {kind:'pet',palette:[0x98a387,0xc2a16c,0xa4899d,0x81a3a5],frame:0x8c8095,sign:['#ece2e8','#68566d']},
};

function labelOnBox(root: THREE.Group, x: number, y: number, z: number, w: number, h: number, ink: number) {
  part(root,[w,h,.008],[x,y,z],0xf1dec0);
  part(root,[w*.53,h*.20,.009],[x,y+.002,z+.004],ink);
}

function groceries(root: THREE.Group, kind: Display, row: number, tones: number[], base: number, count:number, spacing:number) {
  for(let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*spacing;
    const color=tones[(i+row)%tones.length];
    if (kind==='baked' || kind==='produce') {
      for(const z of [-.065,.134]) {
        const loaf=kind==='baked';
        const y=base+(loaf ? .077 : .082);
        // Produce shelves show the new greenhouse-compatible vegetables too.
        if(!loaf&&row>=1){
          const type=(i+row*2)%6;
          if(type===0){part(root,[.11,.094,.11],[x,y,z],0x83a957,smallOrb);for(let k=0;k<4;k++){const a=k*Math.PI/2;part(root,[.072,.035,.065],[x+Math.sin(a)*.035,y+.024,z+Math.cos(a)*.035],0xa7be76,smallOrb);}continue;}
          if(type===1){part(root,[.087,.076,.084],[x,y,z],0x93424f,smallOrb);part(root,[.022,.044,.035],[x,y+.063,z],0x648457);continue;}
          if(type===2){for(let k=0;k<3;k++)part(root,[.054,.087,.055],[x+Math.sin(k*2.1)*.025,y,z+Math.cos(k*2.1)*.025],i%2?0xd95c42:0xe9b547,smallOrb);part(root,[.018,.037,.018],[x,y+.077,z],0x527749);continue;}
          if(type===3||type===4){const veg=part(root,[.071,.058,.137],[x,y,z],type===3?0x698b49:0x624365,smallOrb);veg.rotation.y=i*.4;part(root,[.036,.025,.037],[x,y+.03,z+.095],0x4c7648,smallOrb);continue;}
          if(type===5){for(let k=0;k<4;k++)part(root,[.055,.031,.065],[x+.03*Math.sin(k*2.4),y+.008*k,z+.03*Math.cos(k*2.4)],0x658e4d,smallOrb);continue;}
        }
        const item=part(root,loaf ? [.120,.071,.085] : [.080,.078,.073],
          [x,y,z],color,loaf ? smallOrb : bud);
        item.rotation.y=i*.53;
        if (loaf) {
          for(const offset of [-.042,.026]) {
            const score=part(root,[.014,.008,.088],[x+offset,y+.058,z],0xe9b874);
            score.rotation.y=.44;
          }
        } else {
          part(root,[.014,.043,.018],[x+.009,y+.079,z],0x557562);
        }
      }
    } else if (kind==='cold' || kind==='bottles') {
      const bottle=kind==='bottles' || row===2;
      const height=kind==='cold' && row===0 ? .14 : .24+(i%2)*.045;
      const y=base+height/2;
      part(root,bottle ? [.075,height,.075] : [.148,height,.157],[x,y,.075],color,bottle ? shortCylinder : undefined);
      if (bottle) {
        part(root,[.041,.07,.041],[x,base+height+.018,.075],color,shortCylinder);
        part(root,[.048,.034,.048],[x,base+height+.055,.075],i%2 ? 0x4b7661 : C.paper,shortCylinder);
      } else {
        part(root,[.13,.04,.15],[x,base+height+.012,.075],0xf0ddbb);
      }
      labelOnBox(root,x,y,.155,.099,.071,kind==='cold' ? 0x72998f : color);
    } else if (kind==='meat' || kind==='fish' || kind==='ready') {
      const takeout=kind==='ready';
      trim(root,[.253,.07,.214],[x,base+.046,.081],takeout ? color : 0x614f51);
      if(takeout) {
        part(root,[.243,.054,.20],[x,base+.106,.081],0xe9d5b3);
        part(root,[.064,.010,.213],[x-.033,base+.136,.082],color);
      } else {
        if(kind==='fish'){part(root,[.105,.043,.058],[x-.015,base+.125,.083],color,smallOrb);const tail=part(root,[.058,.018,.052],[x+.065,base+.115,.083],0x819ca4,smallOrb);tail.rotation.y=.35;}else part(root,[.093,.047,.078],[x-.011,base+.097,.083],color,smallOrb);
        part(root,[.135,.011,.034],[x+.012,base+.137,.13],0xf4e4c8);
      }
    } else {
      const bag=kind==='pet' || (row+i)%3!==1;
      const height=.18+(i%2)*.08;
      const z=.089;
      if (bag) {
        trim(root,[.172,height,.151],[x,base+height/2,z],color);
        part(root,[.157,.019,.114],[x,base+height+.011,z],0xdac29d);
      } else {
        part(root,[.075,height,.075],[x,base+height/2,z],color,shortCylinder);
        part(root,[.077,.018,.077],[x,base+height+.006,z],0xe5cda6,shortCylinder);
      }
      labelOnBox(root,x,base+height*.53,.168,.113,.072,color);
    }
  }
}

function shelf(station: Station, resources: LocationResources): THREE.Group {
  const root = new THREE.Group();
  root.position.set(station.center.x,0,station.center.z);
  const {kind,palette,frame,sign}=displays[station.id];
  const w=station.width,d=station.depth,count=w>2.5?8:w>2?7:5,spacing=(w-.32)/count;
  const wall=station.center.z< -5;
  const tall=wall ? 1.80 : kind==='produce' ? 1.18 : kind==='baked' ? 1.48 : 1.50;
  const back=kind==='cold'||kind==='meat'||kind==='fish' ? 0x91aca0 : 0xb59b7a;
  const levels=wall ? [.27,.66,1.07] : kind==='produce' ? [.35,.76] : [.29,.68];
  trim(root,[w,.15,d],[0,.098,0],0x596f62);
  part(root,[w-.034,tall-.19,.058],[0,tall/2+.015,-d*.40],back);
  for (const x of [-w/2+.043,w/2-.043]) {
    trim(root,[.071,tall-.13,d],[x,tall/2+.031,0],frame);
    part(root,[.031,tall-.13,.024],[x,tall/2+.031,d*.502],0xd9c4a1);
  }
  for(const [row,base] of levels.entries()){
    trim(root,[w-.095,.072,d-.046],[0,base,0],kind==='produce' ? 0xa08061 : frame);
    part(root,[w-.067,.061,.036],[0,base+.018,d*.489],0xd1b788);
    for(let i=0;i<count;i++) {
      const x=(i-(count-1)/2)*spacing;
      part(root,[.141,.031,.008],[x,base+.019,d*.52],C.paper);
      part(root,[.035,.011,.008],[x+.023,base+.019,d*.528],0x89947c);
    }
    groceries(root,kind,row,palette,base+.047,count,spacing);
    if(kind==='produce')for(const x of [-.60,0,.60]){
      part(root,[.035,.10,.46],[x,base+.10,.02],0xb18a61);
      part(root,[.54,.038,.028],[x,base+.06,.30],0xc09a70);
    }
    if(kind==='cold'||kind==='meat'||kind==='fish'){
      for(const x of [-w/2+.11,w/2-.11])part(root,[.034,.23,.025],[x,base+.18,.327],0xb2d0c6);
      part(root,[w-.16,.032,.024],[0,base+.30,.33],0xa8c6bc);
    }
    part(root,[w-.15,.025,.024],[0,base+.072,d*.48],kind==='cold'||kind==='meat'||kind==='fish'?0xb4e1da:0xe8c99a);
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*spacing;
      part(root,[.056,.009,.009],[x-.025,base+.021,d*.531],0x526359);
      part(root,[.017,.017,.009],[x+.053,base+.021,d*.531],palette[(i+row)%palette.length]);
    }
  }
  trim(root,[w,.12,d],[0,tall-.013,-.003],frame);
  part(root,[w-.095,.035,.025],[0,tall-.036,d*.51],0xe4c79b);
  const signWidth=w-.14;
  const title=lettering(root,resources,[0,tall+.128,.32],signWidth,.29,station.name,sign);
  title.rotation.x=-.24;
  batchRigidParts(root,true);
  return root;
}

function checkout(station: Station, resources: LocationResources): THREE.Group {
  const group=new THREE.Group();
  group.position.set(station.center.x,0,station.center.z);
  trim(group,[1.60,.85,.74],[0,.45,0],0x536f64);
  trim(group,[1.73,.11,.82],[0,.921,0],0xe0c29b);
  trim(group,[1.19,.10,.33],[.16,.986,.13],0x3d5051);
  part(group,[1.14,.016,.25],[.158,1.036,.122],0x526461);
  for(let i=0;i<8;i++) part(group,[.012,.009,.245],[i*.145-.34,1.047,.122],0x62746d);
  for(const x of [-.67,.67]) trim(group,[.087,.68,.024],[x,.46,.384],0x8ca292);
  part(group,[1.45,.082,.057],[0,.159,.379],0x374d46);

  round(group,.057,.15,[-.51,1.03,-.121],0x3c5150);
  const monitor=trim(group,[.53,.30,.086],[-.511,1.23,-.15],0x364b4c);
  monitor.rotation.x=-.19;
  part(group,[.454,.231,.014],[-.511,1.233,-.102],0x83a9a4).rotation.x=-.19;
  const terminal=trim(group,[.18,.071,.214],[.57,1.06,.287],0x445b58);
  terminal.rotation.x=-.12;
  part(group,[.124,.021,.063],[.57,1.098,.239],0xa2c3aa);
  for(const x of [.533,.581,.625]) part(group,[.023,.011,.027],[x,1.10,.307],x>.62 ? 0xbb9468 : 0xc1c6a9);
  trim(group,[.29,.042,.25],[-.12,1.052,.20],0x293d3b);part(group,[.21,.008,.016],[-.12,1.077,.20],0xd47e64);
  const tag=lettering(group,resources,[0,.563,.417],1.01,.267,'КАССА',['#ead5ad','#3c5a4c']);
  tag.rotation.x=-.12;
  batchRigidParts(group,true);
  return group;
}

function sculptFace(group: THREE.Group, skin = 0xbd896d) {
  // A tapered jaw, hair cap and separate lids make the face readable at shop scale.
  const outline = [[.004,-.239],[.074,-.226],[.121,-.178],[.163,-.115],[.185,-.029],
    [.183,.087],[.159,.164],[.114,.216],[.037,.237],[.004,.241]];
  const head = new THREE.LatheGeometry(outline.map(([radius,y])=>new THREE.Vector2(radius,y)),22);
  part(group,[1,1,.93],[0,1.595,.049],skin,head);
  for(const side of [-1,1]){
    const x = side*.080;
    part(group,[.031,.060,.028],[side*.180,1.571,.063],skin,smallOrb);
    part(group,[.014,.019,.012],[side*.188,1.537,.081],0xd2ac74,smallOrb);
    part(group,[.047,.023,.019],[x,1.603,.192],0xf4e2c8,smallOrb).rotation.y=side*.22;
    part(group,[.019,.0195,.010],[x+.005,1.604,.208],0x526c60,smallOrb);
    part(group,[.0085,.014,.004],[x+.007,1.604,.217],0x382c29,smallOrb);
    part(group,[.0047,.0054,.003],[x+.003,1.611,.218],0xffedd4,smallOrb);
    part(group,[.041,.009,.013],[x,1.651,.197],0x513731,smallOrb).rotation.z=side*-.14;
    part(group,[.038,.026,.023],[side*.122,1.553,.176],0xc38572,smallOrb).rotation.y=side*.26;
  }
  part(group,[.027,.037,.038],[0,1.570,.217],skin,smallOrb);
  const middle=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.042,1.506,.192),
    new THREE.Vector3(.006,1.484,.25),new THREE.Vector3(.047,1.509,.190));
  part(group,[1,1,1],[0,0,0],0x86554d,new THREE.TubeGeometry(middle,8,.0055,5,false));

  const points: number[]=[];
  const faces: number[]=[];
  const ribs = 24, rings=9;
  for(let row=0;row<=rings;row++) for(let side=0;side<=ribs;side++){
    const angle=side*Math.PI*2/ribs;
    const edge=1.47-.49*Math.cos(angle)+.12*Math.sin(angle);
    const phase=.013+(edge-.013)*row/rings;
    const r=Math.sin(phase);
    points.push(r*Math.sin(angle)*.213, 1.622+Math.cos(phase)*.254, .049+r*Math.cos(angle)*.209);
    if(row<rings && side<ribs){
      const a=row*(ribs+1)+side, b=a+ribs+1;
      faces.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const hair=new THREE.BufferGeometry();
  hair.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  hair.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(points.length/3*2),2));
  hair.setIndex(faces);
  hair.computeVertexNormals();
  part(group,[1,1,1],[0,0,0],0x49322d,hair);
  const sweep=part(group,[.117,.042,.106],[-.055,1.817,.130],0x563930,smallOrb);
  sweep.rotation.z=-.37;
  part(group,[.104,.18,.107],[.022,1.574,-.099],0x52372c,smallOrb);
  part(group,[.116,.044,.091],[0,1.485,-.096],0x7a8873,smallOrb);
}

export function marketCashier(resources: LocationResources, costume?: { title: string; color: number; animated?: boolean; skin?: number; shirt?: number; medical?: boolean }) {
  const group=new THREE.Group();
  group.name=costume?.title ?? 'Cashier';
  group.position.set(CASHIER_SPOT.x,0,CASHIER_SPOT.z);
  group.rotation.y=-.13;
  const shirt=costume?.shirt ?? 0xd7c9a8, apron=costume?.color ?? 0x496e61, skin=costume?.skin ?? 0xbd896d;
  for(const x of [-.098,.098]){
    trim(group,[.151,.72,.162],[x,.404,.010],0x424d4b);
    trim(group,[.179,.106,.239],[x,.071,.046],0x33443d);
  }
  trim(group,[.347,.475,.236],[0,1.068,0],shirt);
  part(group,[.069,.177,.061],[0,1.321,.029],skin,shortCylinder);
  trim(group,[.289,.42,.075],[0,1.02,.129],apron);
  if(costume?.medical){for(const x of [-.114,.114]){trim(group,[.128,.48,.088],[x,.99,.153],shirt);trim(group,[.10,.09,.024],[x,.91,.205],0xd4e3df);}trim(group,[.31,.24,.25],[0,.785,.0],shirt);}
  for(const x of [-.119,.119]) {
    const strap=trim(group,[.044,.211,.030],[x,1.208,.115],apron);
    strap.rotation.z=x*.44;
  }
  trim(group,[.120,.066,.018],[.077,1.16,.174],0xe7cfac);
  part(group,[.016,.026,.008],[.040,1.163,.184],0xb39362);
  part(group,[.069,.010,.008],[.078,1.164,.185],0x799584);
  const arms: THREE.Group[] = [];
  for(const side of [-1,1]){
    const arm = costume?.animated ? new THREE.Group() : group;
    const pivot = costume?.animated ? 1.17 : 0;
    part(arm,[.102,.122,.095],[side*.182,1.171-pivot,.001],shirt,smallOrb).rotation.z=side*.24;
    part(arm,[.060,.115,.055],[side*.239,1.046-pivot,.057],costume?.medical?shirt:skin,smallOrb).rotation.x=-.38;
    part(arm,[.059,.065,.138],[side*.208,.958-pivot,.158],skin,smallOrb).rotation.y=side*-.46;
    part(arm,[.049,.039,.068],[side*.172,.934-pivot,.274],skin,smallOrb).rotation.y=side*-.58;
    if (costume?.animated) { arm.position.y = pivot; arms.push(arm); }
  }
  if (costume?.animated) {
    const head = new THREE.Group();
    const face = new THREE.Group();
    sculptFace(face,skin);
    batchRigidParts(face,true);
    face.position.y=-1.51;
    head.position.y=1.51;
    head.add(face);
    batchRigidParts(group,true);
    for (const arm of arms) batchRigidParts(arm,true);
    group.add(head,...arms);
    group.userData.motion = { head, arms };
  } else {
    sculptFace(group);
    batchRigidParts(group,true);
  }
  lettering(group,resources,[0,2.017,.055],costume ? 1.29 : .69,.186,costume?.title ?? 'Кассир',['#fcf0d6','#3d594c'],undefined,true);
  return group;
}

function tileGrid(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle='#b8c2bb'; ctx.fillRect(-9,-8,18,14);
  const tones=['#e8e5da','#e1e4dc','#e9e9df','#dce2da'];
  for(let row=0;row<23;row++) for(let col=0;col<30;col++){
    ctx.fillStyle=tones[(col*17+row*11+col*row)%tones.length];
    ctx.fillRect(-8.7+.6*col+.012,-8+.6*row+.012,.576,.576);
  }
  ctx.fillStyle='#91aa9c';ctx.fillRect(-8.46,-7.87,16.92,.17);
  for(const x of [-8.44,8.27])ctx.fillRect(x,-7.7,.17,12.42);
  for(const x of [0,4.1]){
    ctx.fillStyle='#d3e2d7';ctx.fillRect(x-.92,2.4,1.84,1.58);
    ctx.strokeStyle='#77998b';ctx.lineWidth=.055;ctx.strokeRect(x-.92,2.4,1.84,1.58);
    ctx.fillStyle='#77998b';
    ctx.beginPath();ctx.moveTo(x-.16,3.35);ctx.lineTo(x,3.13);ctx.lineTo(x+.16,3.35);ctx.fill();
  }
}
export function buildMarket(floor: THREE.Group, resources: LocationResources) {
  trim(floor,[17.3,.40,13.3],[0,-.223,-1.5],0x68776e);
  paving(floor,resources,17.08,13.04,-1.5,tileGrid,0xe5e6db);
  part(floor,[17.16,3.12,.18],[0,1.56,-8.002],0xdbe4d9);
  part(floor,[.18,3.12,13.1],[-8.54,1.56,-1.5],0xc6d8cf);
  for(const y of [.12,.78,2.81,3.08]){
    part(floor,[17.15,.075,.12],[0,y,-7.89],0x719487);
    part(floor,[.12,.075,13.1],[-8.43,y,-1.5],0x719487);
  }
  for(const x of [-6,-2,2,6]){
    trim(floor,[2.65,.55,.10],[x,2.41,-7.87],0x8aa99c);
    part(floor,[2.45,.40,.025],[x,2.41,-7.80],0xc2ded3);
    for(const dx of [-.61,0,.61])part(floor,[.035,.40,.035],[x+dx,2.41,-7.78],0xf1eddd);
    part(floor,[2.64,.045,.15],[x,2.1,-7.84],0x799a8c);
  }
  lettering(floor,resources,[0,2.98,-7.79],4.7,.44,'СУПЕРМАРКЕТ',['#285e50','#f6f7df'],'Свежие продукты каждый день');
  // Keep the sight line between aisles open; all department signs are mounted on fixtures.
  for(const x of [-7.3,7.3]){part(floor,[.9,.045,1.2],[x,.035,3.75],0x668d7d);}

  lettering(floor,resources,[-7.3,.07,3.38],.74,.22,'КОРЗИНЫ',['#dce8da','#3d6556']).rotation.x=-Math.PI/2;
  lettering(floor,resources,[7.3,.07,3.38],.74,.22,'ТЕЛЕЖКИ',['#dce8da','#3d6556']).rotation.x=-Math.PI/2;
  // Flush wall-mounted graphic strips do not introduce new collision geometry.
  for(const x of [-6,-2,2,6]){
    part(floor,[2.72,.20,.035],[x,1.92,-7.84],0x527f70);
    part(floor,[2.60,.045,.04],[x,1.92,-7.815],0xb8cfc0);
  }
}

function selfCheckout(station:Station,resources:LocationResources){
  const g=new THREE.Group();g.position.set(station.center.x,0,station.center.z);
  trim(g,[1.42,.15,.86],[0,.08,0],0x527e72);
  trim(g,[.60,.79,.60],[-.36,.53,-.05],0xe8ebe5);
  trim(g,[.70,.10,.72],[-.36,.98,.08],0x527e72);
  trim(g,[.12,.34,.12],[-.35,1.18,-.23],0x48635d);
  trim(g,[.64,.46,.085],[-.35,1.44,-.23],0x344c50).rotation.x=-.14;
  part(g,[.54,.34,.016],[-.35,1.44,-.177],0xa8d8c6).rotation.x=-.14;
  lettering(g,resources,[-.35,1.44,-.158],.48,.21,'ОПЛАТА',['#a8d8c6','#31564d']);
  trim(g,[.36,.018,.30],[-.36,1.045,.27],0x273b3d);
  part(g,[.29,.009,.018],[-.36,1.06,.27],0xd77b67);
  trim(g,[.16,.06,.15],[-.61,1.082,.32],0x425855);
  part(g,[.12,.012,.07],[-.61,1.12,.30],0x98bdb0);
  part(g,[.10,.018,.018],[-.54,1.08,.38],0x324846);
  trim(g,[.64,.81,.62],[.38,.52,.02],0xb8c9c1);
  trim(g,[.66,.08,.64],[.38,.97,.02],0x697e7b);
  for(const x of [.10,.65])part(g,[.024,.10,.60],[x,1.04,.02],0xcbd6cb);
  part(g,[.085,.25,.085],[-.60,1.77,-.23],0x4a9a78,shortCylinder);
  lettering(g,resources,[0,.64,.44],1.28,.27,'САМООБСЛУЖИВАНИЕ',['#377867','#f7f5e7']);
  batchRigidParts(g,true);return g;
}

function marketExit(station: Station, resources: LocationResources): THREE.Group {
  const group = new THREE.Group();
  group.position.set(station.center.x,0,station.center.z);
  trim(group,[1.21,2.21,.23],[0,1.105,0],0xd4ba92);
  trim(group,[.99,1.98,.14],[0,1.02,-.072],0x557669);
  for (const x of [-.238,.238]) {
    trim(group,[.383,.59,.038],[x,1.43,-.151],0xacbeb0);
    part(group,[.386,.045,.026],[x,1.16,-.177],0xd4ba92);
  }
  part(group,[.65,.044,.055],[0,.934,-.164],0xceaa78);
  trim(group,[1.27,.079,.48],[0,.051,-.11],0xc7ba9f);
  lettering(group,resources,[0,2.31,-.123],1.15,.25,'ВЫХОД',['#406557','#f4e5c7']).rotation.y = Math.PI;
  batchRigidParts(group,true);
  return group;
}

export function marketStation(station: Station, resources: LocationResources): THREE.Group | null {
  if(station.action.kind==='market-carrier'){
    const group=station.action.carrier==='basket'?marketBasketStand():new THREE.Group();
    if(station.action.carrier==='trolley'){
      group.name='Entrance trolley row';
      for(const [i,x] of [[0,-.23],[1,.23]] as const){
        const cart=marketTrolley().root;cart.name='Entrance trolley '+i;cart.position.x=x;group.add(cart);
      }
    }
    // The thin basket/metal bars have holes. Provide a generous ray target
    // inside the physical footprint without rendering an extra solid object.
    const height=station.action.carrier==='basket'?.58:1.04;
    const touch=new THREE.Mesh(new THREE.BoxGeometry(station.action.carrier==='basket'?.40:.92,height,.66),new THREE.MeshBasicMaterial({visible:false}));
    touch.name='Market carrier touch target';touch.position.y=height/2;group.add(touch);
    group.position.set(station.center.x,0,station.center.z);return group;
  }
  if (station.action.kind==='shelf') return shelf(station,resources);
  if (station.action.kind==='checkout') return station.id==='self-checkout'?selfCheckout(station,resources):checkout(station,resources);
  if (station.action.kind==='door') return marketExit(station,resources);
  return null;
}

export const marketOutline: XYZ[] = [[-8.12,1.58,-7.62],[8.12,1.58,-7.62],[-8.12,0,4.62],[8.12,0,4.62]];
