import * as THREE from 'three';
import {drawTvProgramMoment} from './TvProgramMoments';
import {RESIDENTIAL_TV,type ResidentialTvProgram} from '../shared/residentialLife134';
import {batchRigidParts,cube,drum,orb,plane,softCube,torus} from './ArtKit';
import {freezeLocalTransforms} from './StaticTransforms';
import {painted,type LocationResources} from './LocationArt';
import {RESIDENTIAL_COUNTER_HEIGHT as COUNTER,RESIDENTIAL_TABLE_HEIGHT as TABLE,RESIDENTIAL_SEAT_HEIGHT as SEAT,
  RESIDENTIAL_BED_HEIGHT as BED,RESIDENTIAL_FURNITURE,RESIDENTIAL_EXIT,residentialDeckPosts,residentialPlan,residentialWalls,type ResidentialItem,type ResidentialPlace} from '../shared/residentialHomes';
import {residenceBox as box,residenceRod as rod,residencePlant as plant,type XYZ} from './NeighborhoodArt';

type Plan=ReturnType<typeof residentialPlan>;
const cream=0xf5ebd6, dark=0x32353a, brass=0xc6a06a, metal=0x798684;
const frame=(root:THREE.Object3D,w:number,h:number,x:number,y:number,z:number,color=brass)=>box(root,[w,h,.035],[x,y,z],color,'metal',softCube);
const soft=(root:THREE.Object3D,size:XYZ,at:XYZ,color:number)=>box(root,size,at,color,'fabric',softCube);
const ceramic=(root:THREE.Object3D,size:XYZ,at:XYZ,color:number)=>box(root,size,at,color,'ceramic',softCube);
const cylinder=(root:THREE.Object3D,w:number,h:number,at:XYZ,color:number)=>box(root,[w,h,w],at,color,'ceramic',drum);
const ball=(root:THREE.Object3D,w:number,at:XYZ,color:number)=>box(root,[w,w,w],at,color,'fabric',orb);

function mixer(a:number,b:number,mix:number){return new THREE.Color(a).lerp(new THREE.Color(b),mix).getHex();}
function legs(root:THREE.Group,w:number,d:number,h:number,color:number){
  for(const x of [-w*.40,w*.40])for(const z of [-d*.37,d*.37]){
    const leg=box(root,[.056,h,.056],[x,h*.5,z],color,'wood');
    leg.rotation.z=Math.sign(x)*.067;
  }
}
function handles(root:THREE.Group,w:number,y:number,z:number){
  box(root,[w,.025,.048],[0,y,z],brass,'metal',softCube);
}
function cup(root:THREE.Group,x:number,y:number,z:number,color:number){
  cylinder(root,.0415,.086,[x,y+.042,z],color);
  cylinder(root,.033,.007,[x,y+.085,z],0x725440);
  const lip=box(root,[.022,.019,.012],[x+.047,y+.048,z],color,'ceramic',torus);lip.rotation.z=Math.PI/2;
}
function books(root:THREE.Group,y:number,z:number,w:number,accent:number){
  for(let n=0;n<6;n++){
    const x=(n-2.5)*w/6,h=.125+(n%3)*.035;
    const book=box(root,[w/8,h,.124],[x,y+h/2,z],n%3===0?accent:n%3===1?0xccb286:0x728a76,'fabric');
    book.rotation.z=n===5?.13:0;
    box(root,[w/8+.003,.012,.026],[x,y+h*.68,z+.062],cream,'ceramic');
  }
}
function appliance(root:THREE.Group,x:number,y:number,z:number,accent:number) {
  ceramic(root,[.27,.33,.31],[x,y+.165,z],dark);
  ceramic(root,[.22,.058,.15],[x,y+.083,z+.11],metal);
  ceramic(root,[.185,.045,.02],[x,y+.255,z+.16],accent);
  cylinder(root,.027,.02,[x+.052,y+.266,z+.17],brass);
  cup(root,x,y+.10,z+.17,cream);
}
function lamp(root:THREE.Group,x:number,y:number,z:number,h:number,glow:THREE.Material,tall=false){
  cylinder(root,tall?.28:.15,.035,[x,y+.019,z],0x85694d);
  rod(root,[x,y+.017,z],[x,y+h-.09,z],tall?.040:.023,brass,'metal');
  const shade=new THREE.Mesh(drum,glow);
  shade.scale.set(tall?.37:.25,tall?.195:.133,tall?.37:.25);shade.position.set(x,y+h,z);root.add(shade);
  cylinder(root,tall?.39:.27,.024,[x,y+h-.073,z],0xc6a174);
}
function art(root:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,accent:number,number:number){
  frame(root,w,h,x,y,z,0x806a56);
  frame(root,w-.045,h-.045,x,y,z+.024,cream);
  frame(root,w-.094,h-.105,x,y,z+.051,mixer(accent,cream,.46));
  for(let i=0;i<4;i++){
    const bw=w*(.11+i*.057),bh=h*(.12+(i+number)%3*.109);
    const m=box(root,[bw,bh,.006],[x-w*.25+i*w*.155,y-h*.17+bh*.27,z+.073],
      [accent,0xb38362,0x789688,0xe9c89b][(number+i)%4],'ceramic',i%2?orb:softCube);
    m.rotation.z=(i-1)*.19;
  }
}
function desktop(root:THREE.Group,x:number,y:number,w:number,color:number){
  ceramic(root,[w,.017,.24],[x,y+.017,.20],0x6a5457);
  ceramic(root,[w,.021,.242],[x,y+.043,.067],dark).rotation.x=.85;
  const screen=ceramic(root,[w*.88,.013,.205],[x,y+.048,.075],color);
  screen.rotation.x=.85;
  for(let i=0;i<4;i++)box(root,[w*(.57-i*.083),.013,.009],[x-.025,y+.028+i*.031,.151-i*.028],i%2?0xa9d2bc:cream,'ceramic');
}
function monitor(root:THREE.Group,x:number,y:number,z:number,w:number,accent:number){
  box(root,[w*.43,.035,.16],[x,y+.033,z],dark,'metal',softCube);
  box(root,[.055,.16,.047],[x,y+.107,z],dark,'metal');
  frame(root,w,.34,x,y+.31,z,dark);
  frame(root,w-.043,.294,x,y+.31,z+.027,accent);
  for(let i=0;i<5;i++){
    const a=box(root,[w*(.67-(i%3)*.145),.010,.012],[x-w*.065,y+.377-i*.033,z+.048],
      i%3?0xe5cc92:0x85c5b5,'ceramic');
    a.rotation.z=i===4?.015:0;
  }
}
function drone(root:THREE.Group,x:number,y:number,z:number,size:number){
  const g=new THREE.Group();
  g.position.set(x,y,z);g.scale.setScalar(size);root.add(g);
  ceramic(g,[.24,.104,.29],[0,.068,0],dark);
  for(const a of [-1,1])for(const b of [-1,1]){
    rod(g,[0,.06,0],[.185*a,.083,.181*b],.042,metal,'metal');
    cylinder(g,.058,.075,[.185*a,.077,.181*b],dark);
    const blade=box(g,[.16,.009,.028],[.185*a,.124,.181*b],0x4c7f7e,'metal',softCube);
    blade.rotation.y=a*.45;
  }
  ceramic(g,[.11,.064,.065],[0,.043,.157],0xa7c2b9);
}
function shelf(root:THREE.Group,w:number,d:number,wood:number,accent:number){
  for(const x of [-w/2+.033,w/2-.033])box(root,[.065,1.58,d],[x,.79,0],wood);
  box(root,[w,1.55,.045],[0,.78,-d/2+.025],mixer(wood,dark,.24));
  for(const y of [.14,.59,1.02,1.54]){
    box(root,[w,.053,d],[0,y,0],wood);
    if(y<1.50)books(root,y+.03,.045,w*.72,accent);
  }
  plant(root,w*.30,-.04,.25,0x547457,1.58);
}
function hobby(root:THREE.Group,plan:Plan,m:ResidentialItem,wood:number,accent:number){
  const special=plan.style.decor,y=.76,w=m.w,d=m.d;
  if(special==='nursery'){
    if(m.id==='studio-desk'){
      legs(root,w,d,.38,wood);
      ceramic(root,[w,.12,d],[0,.42,0],0xe9c799);
      soft(root,[w*.79,.085,d*.79],[0,.50,0],0xb1b98a);
      soft(root,[.34,.08,d*.55],[-w*.28,.56,0],cream);
      for(const x of [-w*.46,w*.46])for(const z of [-d*.40,d*.42])box(root,[.045,.56,.052],[x,.46,z],wood);
      for(const t of [-1,1])box(root,[.045,.062,d*.91],[t*w*.46,.74,0],wood);
    }else{
      ceramic(root,[w,.37,d],[0,.19,0],0xd4ae83);
      for(let i=0;i<4;i++)ball(root,.18,[(i%2-.5)*.28,.45,(Math.floor(i/2)-.5)*.26],[0xa88b5d,0xc97965,0x709a8e,0xc4a258][i]);
      ball(root,.19,[.08,.64,0],0xc79974);
      for(const x of [-.01,.17])ball(root,.077,[x,.73,0],0xb89062);
    }
    return;
  }
  if(special==='electronics'){
    box(root,[w,.65,d],[0,.325,0],wood,'wood',softCube);
    ceramic(root,[w+.02,.08,d+.02],[0,.68,0],dark);
    drone(root,0,.72,.05,1.27);
    for(let i=0;i<3;i++)box(root,[.06,.023,.20],[-.22+i*.099,.731,-.19],i%2?0xbc9361:0x748e8e,'metal');
    return;
  }
  if(special==='sportFishing'||special==='office'){
    if(special==='sportFishing'){
      for(const x of [-.21,.17]){
        rod(root,[x,.09,.16],[x+.27,1.59,-.28],.022,0x5f6353,'metal');
        cylinder(root,.077,.044,[x+.05,.42,.11],0xab9b82);
      }
      ceramic(root,[.56,.31,.39],[0,.16,.16],0x62746b);
      handles(root,.20,.327,.16);
    }else{
      soft(root,[w*.81,.065,d],[0,.04,0],accent);
      for(const x of [-.17,.23]){
        rod(root,[x-.09,.13,0],[x+.09,.13,0],.053,metal,'metal');
        for(const e of [-1,1])cylinder(root,.132,.061,[x+e*.09,.112,0],dark).rotation.z=Math.PI/2;
      }
    }
    return;
  }
  if(special==='dressing'){
    box(root,[w,1.71,d*.72],[0,.855,-.05],wood);
    rod(root,[-w*.44,1.41,.03],[w*.44,1.41,.03],.035,brass,'metal');
    for(let i=0;i<5;i++)soft(root,[.092,.55,.28],[(i-2)*.13,1.05,.15],
      [0x8980a5,0xd1a2a3,0x6e8d92,0xe0c2ae,0xae9bb2][i]);
    return;
  }
  if(special==='library'){shelf(root,w,d,wood,accent);return;}
  legs(root,w,d,y-.06,wood);
  ceramic(root,[w,.07,d],[0,y-.035,0],wood);
  if(special==='teaDog'){
    cylinder(root,.15,.13,[-.11,y+.065,0],0xa58357);
    cup(root,.12,y,.17,cream);
    cylinder(root,.29,.085,[.03,.047,.18],0x81907a);
    cylinder(root,.23,.012,[.03,.09,.18],0x90b5ad);
  }else appliance(root,0,y,0,accent);
}

function furnish(parent:THREE.Group,plan:Plan,m:ResidentialItem,glow:THREE.Material,glass:THREE.Material){
  const root=new THREE.Group();
  root.position.set(m.x,m.y,m.z);root.rotation.y=m.yaw;root.name=m.id;
  parent.add(root);
  const [wall,wood,cloth,accent]=plan.style.inside;
  const {w,d,kind}=m;
  const worn=plan.contact==='vityok';
  // Small worn patches remain within the existing furniture envelope.
  const scuff=(x:number,y:number,z:number,ww:number,hh:number,base:number)=>{
    for(let i=0;i<5;i++){
      const n=(i*17+3)%11/11;
      const p=box(root,[ww*(.20+n*.45),hh*(.38+n*.46),.003],[x+(n-.5)*ww*.60,y+(i-2)*hh*.16,z+i*.0005],mixer(base,i%2?0x493b2d:cream,.25),'wood');
      p.rotation.z=(i-2)*.08;
    }
  };
  const profile=RESIDENTIAL_FURNITURE[plan.contact];
  if(kind==='armchair'){
    const modern=['kuzya','vanya','ksyusha'].includes(plan.contact);
    legs(root,w,d,.22,modern?dark:wood);
    soft(root,[w,.20,d],[0,.28,0],mixer(cloth,wood,.21));
    const chairCloth=worn?(m.id.endsWith('2')?0x8b6550:0x777e70):cloth;
    soft(root,[w*.72,.126,d*.72],[0,SEAT-.063,.04],chairCloth);
    soft(root,[w*.91,.48,.15],[0,.65,-d*.37],chairCloth).rotation.x=.12;
    if(worn){
      soft(root,[.14,.007,.13],[.10,SEAT+.004,.10],mixer(chairCloth,cream,.28)).rotation.y=.12;
      scuff(-.14,.31,d*.50,.13,.06,wood);
    }
    for(const x of [-w*.42,w*.42])soft(root,[w*.15,.22,d*.87],[x,.49,0],modern?mixer(cloth,dark,.24):cloth);
    soft(root,[w*.44,.21,.10],[0,.61,-d*.22],accent).rotation.z=.13;
  }else if(kind==='sofa'||kind==='bench'){
    const form=kind==='bench'?(plan.style.yard==='utility'?'plain':plan.style.yard==='deck'||plan.style.yard==='pergola'?'loft':plan.style.yard==='lounge'?'velvet':plan.style.yard==='family'?'family':'cottage'):profile.sofa;
    const metalBase=form==='loft'||form==='modular';
    if(metalBase){
      for(const x of [-w*.39,w*.39]){
        box(root,[.045,.22,d*.81],[x,.11,0],dark,'metal');
        box(root,[.19,.045,d*.82],[x,.023,0],dark,'metal');
      }
    }else if(form==='classic'||form==='cottage'||form==='family'){
      box(root,[w*.91,.14,d*.83],[0,.07,0],wood,'wood',softCube);
    }else legs(root,w,d,.23,wood);
    soft(root,[w,.22,d],[0,.27,0],mixer(cloth,wood,.28));
    const tailored=plan.contact==='kuzya'||plan.contact==='vanya';
    const plush=plan.contact==='alisa'||plan.contact==='sonya'||plan.contact==='alinaMom';
    if(form==='family'||form==='modular'||form==='cottage'){
      const count=kind==='bench'?4:w>=2.4?3:2;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*w*.83/count;
        soft(root,[w*.81/count,form==='family'?.55:.45,.19],[x,.63,-d*.37],cloth).rotation.x=.12;
      }
    }else{
      const back=soft(root,[w*.96,plush?.53:.45,tailored?.15:.19],[0,plush?.62:.59,-d*.40],cloth);back.rotation.x=tailored?.05:.10;
    }
    if(form==='velvet')for(let i=0;i<9;i++)soft(root,[.021,.39,.027],[(i-4)*w*.09,.65,-d*.29],mixer(cloth,dark,.13));
    if(form==='loft')for(const x of [-w*.46,w*.46])box(root,[.035,.33,d*.85],[x,.39,0],dark,'metal');
    if(kind==='sofa'&&tailored)box(root,[w*.91,.038,d*.83],[0,.17,0],dark,'metal',softCube);
    const places=kind==='bench'?4:w>=2.4?3:2;
    for(let i=0;i<places;i++){
      const x=(i-(places-1)*.5)*(kind==='bench'?.57:places===3?.62:.72);
      const cover=worn?mixer(cloth,i%2?0xa38c69:0x8c8a7b,.30):mixer(cloth,cream,.07);
      soft(root,[w*.76/places,.125,d*.73],[x,SEAT-.063,.04],cover);
      if(worn&&kind==='sofa'){
        const patch=soft(root,[.14,.008,.18],[x+.09,SEAT+.003,.11],mixer(cover,cream,.28));patch.rotation.y=i%2?.13:-.09;
        for(let j=0;j<4;j++)soft(root,[.007,.004,.025],[x+.035+j*.034,SEAT+.009,.032],mixer(cover,dark,.24));
      }
    }
    for(const x of [-w*.438,w*.438]){
      if(form==='curved'||form==='classic'){
        const arm=box(root,[.105,.105,d*.43],[x,.52,0],cloth,'fabric',orb);
        arm.scale.y=.17;
      }else if(form==='plain'){
        box(root,[.12,.25,d*.84],[x,.49,0],wood,'wood',softCube);
      }else soft(root,[plush?.21:.14,tailored?.23:.31,d*.87],[x,tailored?.475:.515,0],cloth);
      const p=soft(root,[.30,.28,.13],[x*.74,.594,-d*.24],x>0?accent:cream);p.rotation.z=Math.sign(x)*.24;p.rotation.x=.16;
    }
    if(kind==='sofa'&&['alisa','sonya','alinaMom'].includes(plan.contact)){
      soft(root,[.39,.035,.48],[-.59,.48,.12],mixer(cream,accent,.19));
      soft(root,[.37,.19,.021],[-.59,.385,d*.397],mixer(cream,accent,.19));
    }
  }else if(kind==='tv'){
    const open=plan.contact==='kuzya'||plan.contact==='vityok';
    const modern=plan.contact==='vanya'||plan.contact==='ksyusha';
    const base=modern?mixer(wood,dark,.45):wood;
    if(open){
      for(const x of [-w*.46,w*.46])box(root,[.044,.36,d],[x,.18,0],plan.contact==='kuzya'?dark:wood,'wood');
      box(root,[w,.05,d],[0,.11,0],base);
      box(root,[w,.06,d],[0,.35,0],base);
      ceramic(root,[.27,.09,.21],[-w*.22,.19,0],dark);
    }else{
      if(modern)box(root,[w*.83,.09,d*.77],[0,.065,0],dark,'metal');
      else legs(root,w,d,.13,wood);
      box(root,[w,.24,d],[0,.245,0],base,'wood',softCube);
      const n=plan.contact==='alinaMom'||plan.contact==='sonya'?2:3;
      for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*w/n;
        frame(root,w*.91/n,.165,x,.245,d*.51,mixer(base,cream,.21));
        if(!modern)box(root,[.075,.022,.035],[x,.26,d*.55],brass,'metal',softCube);
      }
    }
    if(worn){
      // Older compact TV with a thick bezel, buttons and a deep back.
      box(root,[w*.69,w*.43,.21],[0,.382+w*.22,-.045],0x494947,'ceramic',softCube);
      frame(root,w*.64,w*.38,0,.382+w*.22,.071,0x353837);
      frame(root,w*.54,w*.30,-w*.029,.382+w*.237,.096,0x59645f);
      for(let j=0;j<3;j++)box(root,[.025,.023,.012],[w*.268,.44+j*.04,.102],0xaaa597,'metal',orb);
      box(root,[w*.31,.027,.12],[0,.385,.045],0x4a4943,'wood');
      scuff(w*.36,.351,d*.51,.17,.036,base);
      ceramic(root,[.15,.027,.061],[w*.34,.394,.105],0x545450);
    }else{
    frame(root,w*.94,w*.51,0,.382+w*.256,-.026,dark);
    frame(root,w*.90,w*.466,0,.382+w*.256,-.003,mixer(accent,dark,.69));
    const casting=frame(root,w*.23,w*.466,w*.21,.382+w*.256,.018,mixer(accent,dark,.42));casting.rotation.z=.018;
    }
    ceramic(root,[.29,.047,.15],[-w*.27,.394,.095],worn?0x9b998d:cream);
    ceramic(root,[.16,.058,.14],[w*.26,.402,.095],dark);
    if(plan.contact==='yura')for(const s of [-1,1]){
      ceramic(root,[.136,.302,.126],[s*w*.399,.527,.12],dark);
      for(const y of [.472,.597])box(root,[.072,.072,.020],[s*w*.399,y,.19],0x758986,'metal',orb);
    }
  }else if(kind==='coffeeTable'||kind==='dining'||kind==='sideTable'||kind==='sideboard'){
    const y=kind==='dining'?TABLE:kind==='coffeeTable'?.485:kind==='sideTable'?.61:.82;
    if(kind==='dining'||kind==='coffeeTable'){
      const form=profile.dining,round=form==='round'||form==='oval'||form==='capsule';
      const finishColor=form==='industrial'?0x65554b:form==='slab'?0x535f60:form==='round'?0xc2b7c8:form==='oval'?0xd8b4a1:wood;
      const h=y-.075;
      if(form==='industrial'){
        for(const x of [-w*.37,w*.37]){
          for(const z of [-d*.37,d*.37])box(root,[.045,h,.045],[x,h/2,z],dark,'metal');
          box(root,[.045,.045,d*.79],[x,.10,0],dark,'metal');
        }
      }else if(form==='farmhouse'||form==='trestle'){
        for(const x of [-w*.33,w*.33]){
          box(root,[.095,h,.095],[x,h/2,0],wood,'wood',softCube);
          box(root,[.15,.095,d*.86],[x,.06,0],wood,'wood',softCube);
        }
        box(root,[w*.72,.075,.075],[0,.16,0],wood);
        if(form==='farmhouse')for(const z of [-d*.37,d*.37])box(root,[w*.84,.11,.045],[0,h-.065,z],wood);
      }else if(form==='slab'){
        for(const x of [-w*.36,w*.36])box(root,[.095,h,d*.84],[x,h/2,0],dark,'wood',softCube);
      }else if(form==='round'||form==='oval'){
        box(root,[w*.13,h,d*.20],[0,h/2,0],form==='round'?brass:wood,form==='round'?'metal':'wood',drum);
        box(root,[w*.28,.055,d*.32],[0,.035,0],form==='round'?brass:wood,'wood',drum);
      }else if(form==='capsule'){
        for(const x of [-w*.29,w*.29])box(root,[.085,h,d*.45],[x,h/2,0],wood,'wood',softCube);
      }else legs(root,w,d,h,wood);
      if(round){
        box(root,[w/2,.071,d/2],[0,y-.035,0],finishColor,'wood',drum);
      }else{
        box(root,[w,.071,d],[0,y-.035,0],finishColor,'wood',form==='simple'?cube:softCube);
        if(form==='industrial'||form==='slab')box(root,[w*.97,.016,d*.97],[0,y-.065,0],dark,'metal');
        if(worn){
          for(let i=0;i<7;i++){
            const scratch=box(root,[.07+(i%3)*.035,.0018,.005],[((i*37)%11/11-.5)*w*.73,y+.001,((i*19)%7/7-.5)*d*.65],i%2?0x9a7956:0xd3b78a,'wood');
            scratch.rotation.y=(i-3)*.38;
          }
          box(root,[.11,.018,.009],[w*.26,y-.028,d*.502],0x8b6947,'wood');
          scuff(-w*.26,y-.035,d*.503,.13,.035,wood);
        }
      }
    }else{
      const floating=kind==='sideTable'&&['kuzya','vanya','ksyusha'].includes(plan.contact);
      if(floating){
        box(root,[w*.72,.12,d*.73],[0,.06,0],dark,'wood',softCube);
        box(root,[w,.43,d],[0,.335,0],mixer(wood,cream,.15),'wood',softCube);
      }else legs(root,w,d,y-.075,wood);
      ceramic(root,[w,.071,d],[0,y-.035,0],wood);
    }
    if(kind==='sideboard'||kind==='sideTable'){
      const drawers=kind==='sideTable'&&['kuzya','vanya','ksyusha','alinaMom','alisa'].includes(plan.contact)?2:1;
      if(drawers===2){
        for(let i=0;i<2;i++){
          const yy=y-.16-i*.17;
          box(root,[w*.91,.15,d*.88],[0,yy,0],wood,'wood',softCube);
          frame(root,w*.80,.117,0,yy,d*.47,mixer(wood,cream,.23));
          box(root,[w*.25,.022,.025],[0,yy+.018,d*.50],brass,'metal',softCube);
        }
      }else{
        box(root,[w*.91,.22,d*.88],[0,y-.165,0],wood,'wood',softCube);handles(root,w*.24,y-.153,d*.48);
      }
    }
    if(kind==='dining'){
      if(profile.dining==='farmhouse'||profile.dining==='trestle'||profile.dining==='capsule')
        soft(root,[w*.45,.012,.16],[0,y+.004,0],mixer(accent,cream,.38));
      // Derive every setting from the authored chair, including six-person
      // tables and opposing-side seating. Keep cups away from plate centres.
      const sin=Math.sin(m.yaw),cos=Math.cos(m.yaw);
      for(const chair of plan.items.filter(item=>item.room==='kitchen'&&item.id.startsWith('dining-chair-'))){
        const dx=chair.x-m.x,dz=chair.z-m.z;
        const x=dx*cos-dz*sin,z=dx*sin+dz*cos;
        if(Math.abs(x)>w/2){
          const end=Math.sign(x);
          cylinder(root,.075,.014,[end*w*.34,y+.009,0],cream);
          cup(root,end*w*.29,y,-d*.22,accent);
        }else{
          const edge=Math.sign(z);
          const cx=Math.max(-w*.26,Math.min(w*.26,x));
          cylinder(root,.075,.014,[cx,y+.009,edge*d*.30],cream);
          cup(root,cx+.085,y,edge*d*.115,accent);
        }
      }
      plant(root,0,0,.115,0x6e925c,y);
    }else if(kind==='sideTable'){
      lamp(root,-w*.19,y,-d*.12,worn?.29:.38,glow);
      if(worn){
        const book=box(root,[.15,.027,.12],[w*.20,y+.016,d*.17],0x746e52,'wood');book.rotation.y=.18;
      }
    }
    else if(kind==='coffeeTable'){
      ceramic(root,[.24,.031,.18],[-.13,y+.015,0],accent);
      cup(root,.16,y,.07,worn?0x9c9885:cream);
      if(worn&&m.id==='living-table'){
        // Loose old newspaper and a scratched remote stay on the tabletop.
        const paper=box(root,[.20,.005,.14],[-w*.20,y+.003,-d*.20],0xb8b09a,'ceramic');paper.rotation.y=.18;
        for(let i=0;i<4;i++)box(root,[.13,.002,.006],[-w*.20,y+.007,-d*.28+i*.025],0x777566,'ceramic').rotation.y=.18;
        const remote=box(root,[.047,.018,.13],[w*.32,y+.012,-d*.24],0x4b4c43,'ceramic',softCube);remote.rotation.y=-.23;
      }
      if(m.id==='terrace-table'&&['pergola','deck'].includes(plan.style.yard)){
        cylinder(root,.145,.16,[.04,y+.081,-.09],0x567b78);
        rod(root,[.04,y+.08,-.09],[.04,y+.29,-.09],.036,brass,'metal');
        cylinder(root,.08,.055,[.04,y+.31,-.09],0x825c48);
        rod(root,[.12,y+.14,-.07],[.23,y+.035,-.15],.018,accent,'fabric');
      }
    }else{ceramic(root,[.24,.025,.11],[0,y+.016,0],cream);plant(root,.25,0,.24,0x6e925c,y);}
  }else if(kind==='chair'){
    const oldIndex=worn&&m.id.startsWith('dining-chair-')?Number(m.id.split('-').pop()):0;
    const metalFrame=plan.contact==='kuzya'||plan.contact==='vanya'||plan.contact==='ksyusha'||oldIndex===3;
    if(plan.contact==='vanya'){for(const x of [-w*.39,w*.39]){box(root,[.035,SEAT-.065,.035],[x,(SEAT-.065)/2,-d*.33],dark,'metal');box(root,[.035,.035,d*.74],[x,.025,0],dark,'metal');box(root,[.035,SEAT-.065,.035],[x,(SEAT-.065)/2,d*.33],dark,'metal');}}else legs(root,w,d,SEAT-.065,metalFrame?dark:wood);
    const seatCover=worn?[0x87836c,0x8a674e,0x8c876e,0x686b63,0x9d8b72][oldIndex%5]:cloth;
    soft(root,[w,.095,d],[0,SEAT-.047,0],seatCover);
    if(worn&&oldIndex!==3)soft(root,[.11,.005,.12],[-.07,SEAT+.003,.055],mixer(seatCover,cream,.24));
    if(plan.contact==='alinaMom'||plan.contact==='vityok'||plan.contact==='yura'){
      for(const x of [-w*.40,w*.40])box(root,[.046,.39,.048],[x,.64,-d*.40],wood,'wood',softCube);
      for(const y of plan.contact==='vityok'?[.68,.78]:[.61,.71,.81])box(root,[w*.86,.062,.060],[0,y,-d*.41],wood,'wood',softCube);
    }else{
      soft(root,[w*.91,metalFrame?.31:.37,.10],[0,.665,-d*.41],mixer(cloth,accent,.24)).rotation.x=.10;
      if(plan.contact==='alisa'||plan.contact==='ksyusha')soft(root,[w*.63,.022,.015],[0,.69,-d*.35],mixer(cloth,cream,.30));
    }
  }else if(kind==='kitchen'){
    const modern=plan.contact==='kuzya'||plan.contact==='vanya';
    const classic=plan.contact==='yura'||plan.contact==='alinaMom'||plan.contact==='sonya';
    const body=worn?0xa5a08a:plan.contact==='kuzya'?0x485153:plan.contact==='vanya'?0x737b7a:plan.contact==='alinaMom'?0xc6c0a5:plan.contact==='ksyusha'?0xb1a3b8:plan.contact==='alisa'?0xe2c8bc:plan.contact==='sonya'?0x84917d:mixer(wall,wood,.30);
    const counterColor=modern?0x474d4d:plan.contact==='vityok'?0xa88d70:plan.contact==='sonya'||plan.contact==='alinaMom'?0xc6a47b:cream;
    box(root,[w-.032,COUNTER-.075,d-.032],[0,(COUNTER-.075)*.5,0],body);
    box(root,[w-.14,.13,d-.09],[0,.065,0],wood);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w/4;
      const panelColor=i%2?mixer(body,cream,.12):body;
      if(i===2&&plan.contact!=='vityok'){
        // Real oven front below the hob, recessed handle and control strip.
        ceramic(root,[w*.231,.63,.043],[x,.465,d*.485],dark);
        ceramic(root,[w*.194,.38,.012],[x,.434,d*.522],0x38494d);
        ceramic(root,[w*.166,.29,.010],[x,.435,d*.535],0x566367);
        box(root,[w*.16,.024,.035],[x,.661,d*.549],metal,'metal',softCube);
        for(const t of [-1,1])box(root,[.024,.024,.014],[x+t*w*.071,.75,d*.535],metal,'metal',orb);
      }else if(i===3&&(modern||plan.contact==='ksyusha')){
        for(let j=0;j<3;j++){
          const yy=.26+j*.207;
          ceramic(root,[w*.235,.196,.045],[x,yy,d*.485],panelColor);
          box(root,[w*.13,.018,.018],[x,yy+.065,d*.525],modern?dark:brass,'metal');
        }
      }else{
        ceramic(root,[w*.235,.60,.045],[x,.469,d*.485],panelColor);
        if(classic){
          frame(root,w*.185,.48,x,.462,d*.515,mixer(panelColor,wood,.18));
          frame(root,w*.148,.425,x,.462,d*.54,panelColor);
        }
        const pull=box(root,[modern?.13:.075,.021,.025],[x,.674,d*.55],modern?metal:brass,'metal',softCube);
        pull.rotation.z=i===1&&!modern?Math.PI/2:0;
      }
      ceramic(root,[w*.233,.124,.043],[x,.79,d*.486],worn&&i===1?0xb7ac92:body);
      if(worn){
        scuff(x-w*.055,.22,d*.514,w*.12,.07,body);
        if(i===2)box(root,[.022,.31,.006],[x+w*.096,.48,d*.517],0x8c7c62,'wood');
      }
    }
    const sinkX=-w*.245,sinkW=.46;
    for(const [x,span] of [[(-w/2+sinkX-sinkW/2)*.5,w/2+sinkX-sinkW/2],[(sinkX+sinkW/2+w/2)*.5,w/2-sinkX-sinkW/2]])
      ceramic(root,[span,.065,d+.045],[x,COUNTER-.032,0],counterColor);
    for(const z of [-.285,.268])ceramic(root,[sinkW,.065,.139],[sinkX,COUNTER-.032,z],counterColor);
    ceramic(root,[sinkW,.023,.414],[sinkX,COUNTER-.095,-.011],metal);
    cylinder(root,.047,.011,[sinkX,COUNTER-.079,-.04],dark);
    rod(root,[sinkX,COUNTER,-.264],[sinkX,COUNTER+.177,-.264],.032,metal,'metal');
    rod(root,[sinkX,COUNTER+.177,-.264],[sinkX,COUNTER+.18,-.087],.032,metal,'metal');
    const heat=w*.21;
    ceramic(root,[.43,.018,.38],[heat,COUNTER+.009,-.038],dark);
    for(const x of [-.11,.11])for(const z of [-.134,.05]){
      const ring=box(root,[.112,.112,.02],[heat+x,COUNTER+.02,z],0x9a8d7e,'metal',torus);ring.rotation.x=Math.PI/2;
    }
    if(plan.style.decor==='coffeeVanity'||plan.style.decor==='library'||plan.style.decor==='teaDog')appliance(root,w*.40,COUNTER,-.15,accent);
    else{ceramic(root,[.14,.024,.09],[w*.43,COUNTER+.012,-.18],0xc3a17d);
      for(let i=0;i<2;i++)ball(root,.049,[w*.43-.032+i*.064,COUNTER+.041,-.18],i%2?0xc99c4e:0x929e62);}
    // Each kitchen has a separate upper-storage configuration.
    const backsplash=modern?0x8c9996:plan.contact==='alisa'?0xe9ddd5:plan.contact==='ksyusha'?0xc8bdcf:0xd9cbb4;
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)
      box(root,[w*.121,.153,.018],[(i-3.5)*w/8,1.02+j*.16,-d*.485],mixer(backsplash,cream,(i+j)%3*.07),'ceramic');
    const upper=(x:number,span:number)=>{
      ceramic(root,[span,.61,.30],[x,1.90,-.17],mixer(body,cream,.24));
      for(const s of [-1,1]){
        ceramic(root,[span*.47,.55,.033],[x+s*span*.245,1.90,-.005],mixer(body,cream,.31));
        if(classic)frame(root,span*.36,.42,x+s*span*.245,1.90,.017,mixer(body,cream,.41));
        box(root,[.022,.12,.028],[x+s*.045,1.79,.035],modern?metal:brass,'metal');
      }
    };
    const openShelf=(x:number,span:number)=>{
      for(const y of [1.60,1.94]){
        box(root,[span,.045,.30],[x,y,-.17],wood,'wood',softCube);
        for(let i=0;i<3;i++){
          const px=x+(i-1)*span*.27;
          if(y<1.8)cup(root,px,y+.025,-.12,i%2?accent:cream);
          else{
            cylinder(root,.043,.15,[px,y+.10,-.14],i%2?0xa9b8a4:cream);
            cylinder(root,.045,.025,[px,y+.185,-.14],wood);
          }
        }
      }
    };
    if(plan.contact==='vityok'||plan.contact==='sonya'){openShelf(0,w*.85);}
    else if(plan.contact==='alisa'||plan.contact==='alinaMom'){upper(-w*.26,w*.45);openShelf(w*.24,w*.42);}
    else if(plan.contact==='kuzya'||plan.contact==='vanya'){
      upper(-w*.26,w*.45);
      box(root,[w*.36,.13,.32],[w*.23,1.67,-.16],dark,'metal',softCube);
      box(root,[.20,.36,.19],[w*.23,1.89,-.21],metal,'metal',softCube);
    }else{upper(-w*.26,w*.45);upper(w*.24,w*.45);}
    const strip=new THREE.Mesh(cube,glow);strip.scale.set(w*.85,.018,.038);strip.position.set(0,1.56,-.11);root.add(strip);
  }else if(kind==='fridge'){
    const steel=plan.contact==='kuzya'||plan.contact==='vanya';
    const retro=plan.contact==='alisa'||plan.contact==='sonya';
    const color=steel?0x9ca5a6:retro?(plan.contact==='alisa'?0xe3c1b6:0xb1beaa):cream;
    ceramic(root,[w,1.79,d],[0,.895,0],mixer(color,dark,.09));
    const compartments=steel?[[1.17,1.17],[.57,.29]]:[[.57,1.477],[1.16,.578]];
    for(const [h,y] of compartments){
      ceramic(root,[w*.97,h,.057],[0,y,d*.48],color);
      if(retro)box(root,[.19,.035,.038],[w*.15,y+h*.32,d*.54],brass,'metal',softCube);
      else box(root,[.025,.24,.032],[w*.342,y-.033,d*.55],metal,'metal',softCube);
    }
    if(worn){
      scuff(-w*.22,.14,d*.525,.16,.085,0x938e7c);
      scuff(w*.24,.89,d*.525,.12,.045,0x8f8873);
      box(root,[.06,.08,.008],[w*.24,1.34,d*.54],0xd0c6a9,'ceramic');
    }
    if(steel)frame(root,.105,.055,.08,1.46,d*.54,0x465b5e);
    else for(let i=0;i<3;i++)frame(root,.053,.061,(i-1)*.10,1.22+i*.058,d*.54,[0xd2a367,accent,0x7d977b][i]);
  }else if(kind==='bed'){
    const modern=plan.contact==='kuzya'||plan.contact==='vanya';
    const timber=plan.contact==='vityok'||plan.contact==='sonya'||plan.contact==='alinaMom';
    const frameColor=modern?mixer(wood,dark,.55):wood;
    if(modern)box(root,[w*.77,.19,d*.79],[0,.095,0],dark,'wood',softCube);
    else if(plan.contact==='yura'||plan.contact==='alinaMom'){
      box(root,[w*.93,.22,d*.94],[0,.11,0],wood,'wood',softCube);
      for(const side of [-1,1])for(const z of [-d*.24,d*.24]){
        box(root,[.028,.16,d*.43],[side*w*.47,.17,z],mixer(wood,cream,.14),'wood',softCube);
        box(root,[.025,.024,.10],[side*w*.492,.18,z],brass,'metal',softCube);
      }
    }else legs(root,w,d,.18,wood);
    box(root,[w,.25,d],[0,.282,0],frameColor,'wood',softCube);
    soft(root,[w*.967,BED-.38,d*.969],[0,(BED+.38)*.5,0],cream);
    if(timber){
      for(const x of [-w*.46,w*.46])box(root,[.09,.84,.105],[x,.68,-d*.463],wood,'wood',softCube);
      if(plan.contact==='vityok'||plan.contact==='sonya'){
        for(let i=0;i<7;i++)box(root,[.073,.50,.07],[(i-3)*w*.12,.72,-d*.463],wood,'wood',softCube);
        box(root,[w,.10,.12],[0,1.015,-d*.463],wood,'wood',softCube);
      }else{
        box(root,[w*.91,.58,.095],[0,.72,-d*.463],wood,'wood',softCube);
        frame(root,w*.78,.43,0,.72,-d*.43,mixer(wood,cream,.19));
      }
    }else if(plan.contact==='ksyusha'){
      soft(root,[w,.87,.13],[0,.68,-d*.46],cloth);
      for(let i=0;i<7;i++)soft(root,[w*.125,.68,.06],[(i-3)*w*.132,.70,-d*.405],mixer(cloth,cream,.13));
    }else if(plan.contact==='alisa'){
      soft(root,[w,.56,.14],[0,.62,-d*.46],cloth);
      box(root,[w*.47,.19,.075],[0,.89,-d*.46],cloth,'fabric',orb);
    }else{
      soft(root,[w,modern?.49:.75,.13],[0,modern?.55:.625,-d*.477],cloth);
      if(modern)box(root,[w*.93,.027,.014],[0,.76,-d*.405],accent,'metal');
    }
    const duvet=worn?0x8e816b:mixer(cloth,accent,.22);
    soft(root,[w*.965,.097,d*.70],[0,BED+.014,d*.118],duvet);
    soft(root,[w*.966,.17,.071],[0,.47,d*.485],duvet);
    for(const x of [-w*.231,w*.231]){
      soft(root,[w*.416,.123,d*.21],[x,BED+.053,-d*.315],cream).rotation.y=x*.13;
    }
    if(plan.contact==='sonya'||plan.contact==='alinaMom'){
      for(let i=0;i<7;i++)soft(root,[w*.92,.012,.026],[0,BED+.071,d*.10+i*.052],mixer(duvet,cream,.28));
    }else if(plan.contact==='yura'||plan.contact==='vityok'){
      for(const x of [-w*.24,0,w*.24])soft(root,[.023,.014,d*.64],[x,BED+.067,d*.12],mixer(duvet,cream,.23));
    }else soft(root,[w*.98,.032,.29],[0,BED+.066,d*.285],mixer(accent,cream,.22));
    if(worn){
      const cover=soft(root,[w*.42,.023,.47],[-w*.20,BED+.079,d*.26],0x777b70);cover.rotation.y=.075;
      for(let i=0;i<4;i++)soft(root,[w*.34,.004,.014],[-w*.20,BED+.094,d*.13+i*.08],0x979483);
    }
  }else if(kind==='wardrobe'){
    const sliding=plan.contact==='vanya'||plan.contact==='kuzya';
    const mirror=plan.contact==='ksyusha'||plan.contact==='alisa';
    const classic=plan.contact==='alinaMom'||plan.contact==='sonya'||plan.contact==='yura';
    const color=sliding?mixer(wood,dark,.35):mirror?mixer(wall,cream,.45):wood;
    box(root,[w,1.80,d],[0,.90,0],color,'wood',softCube);
    for(const x of [-w*.242,w*.242]){
      const door=mirror&&x>0?0xb5c8c8:mixer(color,cream,.21);
      ceramic(root,[w*.461,1.64,.049],[x,.93,d*.485],door);
      if(classic)for(const y of [.57,1.25]){
        frame(root,w*.37,.55,x,y,d*.515,mixer(door,wood,.25));
        frame(root,w*.30,.47,x,y,d*.54,door);
      }
      if(sliding)box(root,[.018,1.45,.035],[x*.17,.94,d*.535],metal,'metal');
      else box(root,[.025,.155,.037],[x*.37,1.01,d*.532],brass,'metal',softCube);
    }
    if(classic)box(root,[w,.065,d],[0,1.79,0],wood,'wood',softCube);
  }else if(kind==='shower'){
    ceramic(root,[w,.081,d],[0,.04,0],cream);
    for(const x of [-w/2+.025,w/2-.025]){
      const pane=new THREE.Mesh(cube,glass);
      pane.scale.set(.026,1.91,d);pane.position.set(x,1.04,0);root.add(pane);
      for(const z of [-d/2+.02,d/2-.02])rod(root,[x,.06,z],[x,2.01,z],.024,metal,'metal');
    }
    rod(root,[0,.52,-d*.43],[0,1.94,-d*.43],.024,metal,'metal');
    rod(root,[0,1.94,-d*.43],[0,1.94,-.04],.024,metal,'metal');
    cylinder(root,.139,.047,[0,1.915,-.04],metal);
  }else if(kind==='toilet'){
    ceramic(root,[w*.76,.37,d*.60],[0,.185,.088],cream);
    ceramic(root,[w*.99,.22,d*.72],[0,.378,.082],cream);
    box(root,[w*.73,.084,d*.55],[0,.467,.084],0xb9c6c1,'ceramic',orb);
    ceramic(root,[w*.96,.58,d*.32],[0,.52,-d*.322],cream);
    cylinder(root,.054,.03,[.075,.826,-d*.32],metal);
  }else if(kind==='basin'){
    const floating=plan.contact==='kuzya'||plan.contact==='vanya'||plan.contact==='ksyusha';
    const cabinetColor=plan.contact==='alisa'?0xe0c2b6:plan.contact==='sonya'?0xa2ad96:mixer(wall,wood,.22);
    if(floating){
      ceramic(root,[w,.49,d],[0,.475,0],cabinetColor);
      for(const y of [.36,.60]){frame(root,w*.88,.19,0,y,d*.52,mixer(cabinetColor,cream,.12));box(root,[w*.38,.018,.025],[0,y+.056,d*.55],metal,'metal');}
    }else{
      ceramic(root,[w,.72,d],[0,.36,0],cabinetColor);
      for(const x of [-w*.24,w*.24]){
        frame(root,w*.44,.59,x,.39,d*.52,mixer(cabinetColor,cream,.16));
        box(root,[.022,.09,.028],[x*.33,.56,d*.55],brass,'metal');
      }
    }
    ceramic(root,[w+.075,.11,d+.025],[0,.788,0],cream);
    const bowl=box(root,[w*.73,.069,d*.64],[0,.842,.04],0xbfcfca,'ceramic',orb);
    bowl.scale.y=.035;
    rod(root,[.12,.84,-.16],[.12,.976,-.16],.023,metal,'metal');
    rod(root,[.12,.976,-.16],[.12,.978,-.08],.023,metal,'metal');
    // Mirror is part of the actual bathroom wall, not a floating sink prop.
  }else if(kind==='desk'){
    const tech=plan.contact==='kuzya'||plan.contact==='vanya';
    const vanity=plan.contact==='alisa'||plan.contact==='ksyusha';
    const surface=tech?0x4f5659:vanity?mixer(wall,cream,.38):wood;
    if(tech){
      for(const x of [-w*.44,w*.44]){
        box(root,[.045,TABLE-.06,.045],[x,(TABLE-.06)/2,-d*.38],dark,'metal');
        box(root,[.045,TABLE-.06,.045],[x,(TABLE-.06)/2,d*.38],dark,'metal');
        box(root,[.045,.04,d*.85],[x,.027,0],dark,'metal');
      }
    }else legs(root,w,d,TABLE-.055,wood);
    ceramic(root,[w,.061,d],[0,TABLE-.031,0],surface);
    if(vanity){
      for(const x of [-w*.36,w*.36]){
        box(root,[w*.22,.54,d*.87],[x,.31,-.018],surface,'wood',softCube);
        for(let j=0;j<3;j++){
          frame(root,w*.20,.155,x,.17+j*.17,d*.44,mixer(surface,cream,.23));
          box(root,[.053,.023,.025],[x,.17+j*.17,d*.47],brass,'metal',softCube);
        }
      }
    }else{
      box(root,[w*.25,.54,d*.87],[w*.347,.31,-.018],surface,'wood',softCube);
      for(let j=0;j<3;j++){
        frame(root,w*.225,.155,w*.347,.17+j*.17,d*.44,mixer(surface,cream,.12));
        box(root,[w*.09,.02,.025],[w*.347,.17+j*.17,d*.47],tech?metal:brass,'metal');
      }
    }
    if(plan.style.decor==='electronics'){
      for(const x of [-.46,.24])monitor(root,x,TABLE,-.11,.57,x<0?0x325a61:0x326e78);
      ceramic(root,[.39,.024,.135],[-.17,TABLE+.011,.16],dark);
      ball(root,.073,[.17,TABLE+.044,.18],0x7e9c98);
      drone(root,-.94,TABLE,-.15,.84);
      // Soldering station and parts tray in the remaining right-hand workspace.
      ceramic(root,[.23,.14,.18],[.96,TABLE+.07,-.12],dark);
      frame(root,.13,.06,.96,TABLE+.08,-.018,0x83a59c);
      rod(root,[.87,TABLE+.03,.17],[1.10,TABLE+.09,.12],.022,metal,'metal');
      ceramic(root,[.24,.018,.16],[.88,TABLE+.012,.15],0x748e78);
    }else if(plan.style.decor==='dressing'||plan.style.decor==='coffeeVanity'){
      const mirror=box(root,[.62,.65,.053],[0,1.172,-.285],brass,'metal',orb);
      mirror.rotation.z=-.014;
      box(root,[.55,.57,.036],[0,1.17,-.247],0xbeb9c4,'ceramic',orb);
      for(let i=0;i<5;i++)cylinder(root,.032,.09+(i%3)*.036,[-.67+i*.092,TABLE+.054,-.031],i%2?accent:cream);
      if(plan.contact==='ksyusha'){
        for(const x of [-.32,.32])for(let i=0;i<5;i++){
          const bulb=new THREE.Mesh(orb,glow);bulb.scale.setScalar(.032);bulb.position.set(x,1.0+i*.09,-.205);root.add(bulb);
        }
        ceramic(root,[.28,.032,.18],[.51,TABLE+.025,.12],dark);
        for(let i=0;i<6;i++)cylinder(root,.020,.013,[.42+(i%3)*.07,TABLE+.049,.08+Math.floor(i/3)*.075],mixer(accent,cream,i*.10));
      }else{
        ceramic(root,[.25,.04,.18],[.47,TABLE+.025,.12],mixer(accent,cream,.3));
        cylinder(root,.047,.12,[.48,TABLE+.087,.12],0xf1dfcc);
        cylinder(root,.025,.05,[.48,TABLE+.17,.12],brass);
      }
    }else if(plan.style.decor==='library'||plan.style.decor==='teaDog'){
      books(root,TABLE,-.17,w*.60,accent);
      cup(root,-.44,TABLE,.15,cream);
      lamp(root,.56,TABLE,-.07,.387,glow);
    }else{
      desktop(root,-.22,TABLE,.42,0x4b7678);lamp(root,.62,TABLE,-.07,.328,glow);
      if(plan.contact==='vanya'){
        ceramic(root,[.26,.035,.19],[.24,TABLE+.018,-.10],0x566a70);
        for(let i=0;i<3;i++)box(root,[.15,.008,.012],[.24,TABLE+.04,-.15+i*.045],cream,'ceramic');
        cylinder(root,.036,.10,[.67,TABLE+.05,.17],metal);
      }else if(plan.contact==='vityok'){
        ball(root,.09,[.55,TABLE+.09,.13],0xc88856);
        rod(root,[-.63,TABLE+.02,.14],[-.40,TABLE+.045,.10],.018,metal,'metal');
      }
      ceramic(root,[.24,.021,.18],[.28,TABLE+.012,.14],accent);
    }
  }else if(kind==='shelf'){
    const tech=plan.contact==='kuzya'||plan.contact==='vanya';
    if(tech){
      for(const x of [-w*.46,w*.46])for(const z of [-d*.41,d*.41])box(root,[.035,1.62,.035],[x,.81,z],dark,'metal');
      for(const y of [.14,.58,1.02,1.52]){
        box(root,[w,.044,d],[0,y,0],mixer(wood,dark,.31),'wood');
        if(y<1.50){
          for(let i=0;i<3;i++){
            const x=(i-1)*w*.29;
            ceramic(root,[w*.25,.17,d*.73],[x,y+.11,0],i%2?0x677975:0x505c5f);
            frame(root,.08,.04,x,y+.12,d*.37,cream);
          }
        }
      }
      if(plan.contact==='kuzya')drone(root,0,1.55,0,.70);
      else books(root,1.55,0,w*.65,accent);
    }else if(plan.contact==='yura'||plan.contact==='alinaMom'||plan.contact==='alisa'){
      const color=plan.contact==='alisa'?mixer(wall,cream,.38):wood;
      box(root,[w,.76,d],[0,.38,0],color,'wood',softCube);
      box(root,[w,.72,.035],[0,1.10,-d*.46],color,'wood');
      for(const x of [-w*.475,w*.475])box(root,[.045,.72,d],[x,1.10,0],color,'wood');
      for(const x of [-w*.245,w*.245]){
        ceramic(root,[w*.45,.67,.045],[x,.42,d*.48],mixer(color,cream,.23));
        box(root,[.025,.10,.03],[x*.37,.52,d*.53],brass,'metal');
      }
      for(const y of [.83,1.18,1.45])box(root,[w*.94,.044,d*.93],[0,y,0],color,'wood');
      for(const y of [.85,1.20]){
        if(plan.contact==='yura'){
          for(let i=0;i<3;i++)ceramic(root,[w*.24,.14,d*.7],[(i-1)*w*.28,y+.07,0],i%2?0xd4ac7f:0x829eaa);
        }else{
          books(root,y,.02,w*.55,accent);
          cup(root,w*.32,y,.04,cream);
        }
      }
      plant(root,-w*.30,0,.25,0x547457,1.47);
    }else shelf(root,w,d,wood,accent);
  }
  else if(kind==='planter')plant(root,0,0,.71);
  else if(kind==='hobby')hobby(root,plan,m,wood,accent);
  else if(kind==='grill'){
    legs(root,w,d,.71,dark);
    ceramic(root,[w,.17,d],[0,.80,0],dark);
    ceramic(root,[w,.20,d],[0,.985,-.03],mixer(accent,dark,.40));
    handles(root,.24,1.025,d*.45);
    for(const x of [-w*.46,w*.46])cylinder(root,.094,.035,[x,.12,-d*.42],metal);
  }else if(kind==='yardFeature'){
    const darkWood=mixer(wood,dark,.24);
    if(plan.contact==='yura'){
      // Low enclosed sandpit with a toy bucket and ball.
      box(root,[w,.12,d],[0,.06,0],wood,'wood',softCube);
      ceramic(root,[w-.13,.035,d-.12],[0,.12,0],0xd9be8f);
      for(const x of [-w*.47,w*.47])box(root,[.065,.13,d],[x,.13,0],wood,'wood',softCube);
      for(const z of [-d*.44,d*.44])box(root,[w,.13,.065],[0,.13,z],wood,'wood',softCube);
      cylinder(root,.13,.10,[-.28,.19,.04],0x769aab);ball(root,.12,[.24,.19,-.04],0xcd8c68);
    }else if(plan.contact==='vityok'){
      // Firewood rack for the grill, distinct from a flowerbed.
      for(const x of [-w*.45,w*.45])box(root,[.055,.66,d],[x,.33,0],dark,'metal');
      box(root,[w,.055,d],[0,.065,0],darkWood);
      for(let row=0;row<3;row++)for(let n=0;n<5-row;n++){
        const log=box(root,[.17,.40,.17],[(n-(4-row)*.5)*.186,.15+row*.143,0],0x9b7752,'wood',drum);
        log.rotation.x=Math.PI/2;
        cylinder(root,.135,.009,[(n-(4-row)*.5)*.186,.15+row*.143,.207],0xc7a779).rotation.x=Math.PI/2;
      }
    }else if(plan.contact==='kuzya'||plan.contact==='vanya'){
      // Compact outdoor cabinet with doors, tools or sports accessories.
      legs(root,w,d,.12,dark);
      ceramic(root,[w,.57,d],[0,.39,0],plan.contact==='kuzya'?0x566564:0x85918a);
      for(const x of [-w*.24,w*.24]){
        ceramic(root,[w*.45,.45,.04],[x,.39,d*.48],plan.contact==='kuzya'?0x657472:0xadb3ab);
        box(root,[.026,.13,.034],[x*.45,.42,d*.53],metal,'metal',softCube);
      }
      ceramic(root,[w,.055,d],[0,.70,0],darkWood);
      if(plan.contact==='kuzya'){
        ceramic(root,[.32,.16,.24],[-.24,.806,0],dark);
        handles(root,.11,.906,0);
      }else{
        ball(root,.19,[-.28,.82,0],0xc89361);
        for(const x of [.09,.29]){
          rod(root,[x-.09,.77,0],[x+.09,.77,0],.035,metal,'metal');
          for(const e of [-1,1])box(root,[.07,.14,.14],[x+e*.09,.77,0],dark,'metal',drum).rotation.z=Math.PI/2;
        }
      }
    }else{
      // Flowers for Alisa/Ksyusha, herbs for mum, greenery for Sonya.
      const herb=plan.contact==='alinaMom',reading=plan.contact==='sonya';
      const planter=herb?wood:reading?0xa38569:plan.contact==='alisa'?0xd3ad9c:0xa8a5ae;
      box(root,[w,.24,d],[0,.12,0],planter,'wood',softCube);
      box(root,[w-.12,.021,d-.12],[0,.245,0],0x625747,'ceramic');
      for(let i=0;i<5;i++){
        const x=(i-2)*w*.16,z=(i%2-.5)*d*.28;
        for(let j=0;j<3;j++){
          const a=j*2.39;
          const leaf=box(root,[.07,.18+(i%3)*.035,.056],[x+Math.cos(a)*.045,.34,z+Math.sin(a)*.05],j%2?0x759861:0x5c8255,'wood',orb);
          leaf.rotation.z=Math.cos(a)*.48;
        }
        if(!herb&&!reading){
          const color=plan.contact==='alisa'?(i%2?0xdba7ae:0xf0d6cb):(i%2?0xc6b4d7:0xf0e3c9);
          rod(root,[x,.28,z],[x,.46,z],.017,0x678759);
          ball(root,.10,[x,.48,z],color);
        }
      }
    }
  }else if(kind==='dogBed'){
    soft(root,[w,.16,d],[0,.082,0],mixer(cloth,cream,.25));
    soft(root,[w*.80,.073,d*.79],[0,.117,0],cream);
    for(const x of [-w*.43,w*.43])soft(root,[.11,.13,d],[x,.13,0],cloth);
  }
}

function collectMeshes(from:THREE.Group,into:THREE.Group){
  from.updateMatrixWorld(true);
  from.traverse(o=>{
    if(!(o instanceof THREE.Mesh))return;
    const mesh=new THREE.Mesh(o.geometry,o.material);
    o.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale);
    into.add(mesh);
  });
}
// A house has its own material language, not just a tint on the same furniture.
const finishProfiles:Record<Plan['contact'],{tile:readonly string[];rug:number;edge:number;path:number;deck:number;weave:'stripe'|'border'|'grid'|'diamond'}>={
  kuzya:{tile:['#565e60','#686e70','#777e7c','#626b6c'],rug:0x626e70,edge:0xb39c77,path:0x8e9796,deck:0x77614e,weave:'grid'},
  yura:{tile:['#d4c6b6','#c6bba9','#e2d7c6','#cfc5b5'],rug:0xd9ceb6,edge:0x7d9aab,path:0xb9a68e,deck:0x9d7958,weave:'border'},
  vityok:{tile:['#a4a094','#b2ac9b','#9c988b','#bcb7a6'],rug:0x9a9677,edge:0x695e48,path:0xb1a692,deck:0xb5aa94,weave:'stripe'},
  vanya:{tile:['#a5adae','#b9bec0','#ced0cc','#aeb6b7'],rug:0x9a9d9a,edge:0x454e54,path:0xa0a5a4,deck:0x80614a,weave:'grid'},
  alisa:{tile:['#ead9d1','#e6d3cc','#f1e4dc','#dfc8c0'],rug:0xe4c3b9,edge:0xb27d83,path:0xd7b8ac,deck:0xb99478,weave:'border'},
  alinaMom:{tile:['#c9bba5','#dfd1b9','#d5c6ae','#bfb49e'],rug:0xc9c3a6,edge:0x76876b,path:0xc2b295,deck:0xb28b66,weave:'diamond'},
  ksyusha:{tile:['#c6c2ce','#d8d1dd','#bfb9c9','#e0d9e1'],rug:0xb5a6c5,edge:0x65577b,path:0xb7afc1,deck:0x9a8180,weave:'diamond'},
  sonya:{tile:['#d7c6b2','#c9b49c','#e4d4bf','#d3c0a9'],rug:0xcda58d,edge:0x678276,path:0xc0ad95,deck:0x94775e,weave:'stripe'},
};
function makeFinish(resources:LocationResources,wood:number,accent:number,profile:typeof finishProfiles[Plan['contact']],worn=false){
  const floor=painted(resources,256,256,ctx=>{
    const seed=(i:number)=>((i*97+i*i*31+29)%137)/137;
    const pick=new THREE.Color(wood);
    for(let row=0;row<8;row++){
      ctx.fillStyle=pick.clone().multiplyScalar(worn?.72+seed(row)*.39:.92+seed(row)*.19).getStyle();
      ctx.fillRect(0,row*32,256,32);
      for(let i=0;i<15;i++){
        const y=row*32+2+seed(row*33+i)*28;
        ctx.strokeStyle=i%3?'#3f2a1c24':'#ffe6c13b';ctx.lineWidth=.55;
        ctx.beginPath();ctx.moveTo(0,y);
        ctx.bezierCurveTo(75,y+Math.sin(i)*3,168,y-Math.sin(i)*2,256,y);ctx.stroke();
      }
      ctx.fillStyle='#59453555';ctx.fillRect(0,row*32,256,1);
      const end=(row*71+13)%256;ctx.fillRect(end,row*32,1,32);
      if(worn){
        for(let j=0;j<5;j++){
          ctx.fillStyle=j%2?'#4d3d2c22':'#d7c49c50';
          ctx.fillRect(seed(row*23+j)*225,row*32+4+seed(j*11+row)*24,8+seed(j+row)*25,1.2);
        }
      }
    }
  });
  const tile=painted(resources,128,128,ctx=>{
    for(let z=0;z<4;z++)for(let x=0;x<4;x++){
      ctx.fillStyle=profile.tile[(x+z*3)%4];
      ctx.fillRect(x*32,z*32,31,31);
      ctx.strokeStyle=worn?'#584c3d55':'#ffffff32';ctx.strokeRect(x*32+.5,z*32+.5,30,30);
      if(worn&&(x+z*2)%5===0){
        ctx.strokeStyle='#6d625444';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x*32+2,z*32+11);ctx.lineTo(x*32+14,z*32+17);ctx.lineTo(x*32+19,z*32+29);ctx.stroke();
      }
    }
  });
  const shadow=painted(resources,64,64,ctx=>{
    const grad=ctx.createRadialGradient(32,32,1,32,32,31);
    grad.addColorStop(0,'rgba(49,34,25,.35)');grad.addColorStop(.55,'rgba(49,34,25,.23)');grad.addColorStop(1,'rgba(49,34,25,0)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  });
  for(const map of [floor,tile])if(map)map.wrapS=map.wrapT=THREE.RepeatWrapping;
  const planks=new THREE.MeshStandardMaterial({map:floor??null,color:floor?0xffffff:wood,roughness:.89});
  const tiles=new THREE.MeshStandardMaterial({map:tile??null,color:tile?0xffffff:0xabb4a7,roughness:.71});
  const glow=new THREE.MeshStandardMaterial({color:0xf9dfaa,emissive:0xffbc75,emissiveIntensity:.20,roughness:.65});
  const glass=new THREE.MeshStandardMaterial({color:0x9fcbc8,opacity:.27,transparent:true,side:THREE.DoubleSide,forceSinglePass:true,roughness:.31,depthWrite:false});
  const ambient=new THREE.MeshBasicMaterial({map:shadow??null,transparent:true,opacity:shadow?.94:0,depthWrite:false});
  resources.materials.push(planks,tiles,glow,glass,ambient);
  return {planks,tiles,glow,glass,ambient,accent};
}
function paving(root:THREE.Group,material:THREE.Material,x:number,z:number,w:number,d:number,y:number,s:number){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);
  const uv=mesh.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*s,uv.getY(i)*d*s);
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);root.add(mesh);
}

function architecture(root:THREE.Group,plan:Plan,mat:ReturnType<typeof makeFinish>){
  const boundary=new THREE.Group(),slab=new THREE.Group(),wallBase=new THREE.Group(),pergola=new THREE.Group();
  const [wall,wood,cloth,accent]=plan.style.inside;
  const profile=finishProfiles[plan.contact];
  const {width:w,depth:d,front}=plan;
  root.add(boundary,slab,wallBase,pergola);
  box(slab,[w+.04,.29,d+.10],[0,-.153,0],0xb1a087,'ceramic');
  box(slab,[w+2.25,.25,4.87],[0,-.141,front+2.37],0x899f73,'ceramic',softCube);
  paving(slab,mat.planks,0,0,w,d,0,.53);
  for(const room of [plan.rooms.bath,plan.rooms.kitchen]){
    const width=room.maxX-room.minX,depth=room.maxZ-room.minZ;
    paving(slab,mat.tiles,(room.minX+room.maxX)*.5,(room.minZ+room.maxZ)*.5,width,depth,.006,.42);
  }
  for(const room of [plan.rooms.living,plan.rooms.bedroom,plan.rooms.studio]){
    const x=(room.minX+room.maxX)/2,z=(room.minZ+room.maxZ)/2;
    const width=(room.maxX-room.minX)*(room.id==='studio'?.68:.79),depth=Math.min(2.64,(room.maxZ-room.minZ)*(room.id==='bedroom'?.60:.71));
    const rug=room.id==='bedroom'?mixer(profile.rug,cream,.22):profile.rug;
    soft(slab,[width,.014,depth],[x,.011,z],rug);
    if(plan.contact==='vityok'){
      // Faded nap and a few frayed edge threads; no physical obstruction.
      for(let j=0;j<13;j++){
        const px=x-width*.40+(j%5)*width*.19,pz=z-depth*.34+Math.floor(j/5)*depth*.30;
        soft(slab,[.14+(j%3)*.08,.003,.085],[px,.022,pz],mixer(rug,j%2?wood:cream,.19)).rotation.y=j*.47;
      }
    }
    for(const s of [-1,1]){
      soft(slab,[width-.10,.009,.038],[x,.022,z+s*(depth/2-.10)],profile.edge);
      soft(slab,[.038,.009,depth-.20],[x+s*(width/2-.10),.022,z],profile.edge);
      if(profile.weave==='border')soft(slab,[width-.30,.008,.024],[x,.023,z+s*(depth/2-.21)],mixer(profile.edge,cream,.45));
    }
    if(profile.weave==='stripe'||profile.weave==='grid'){
      for(let i=1;i<7;i++)soft(slab,[width-.26,.006,.026],[x,.023,z-depth/2+i*depth/7],mixer(profile.edge,rug,.40));
      if(profile.weave==='grid')for(let i=1;i<6;i++)soft(slab,[.022,.006,depth-.26],[x-width/2+i*width/6,.024,z],mixer(profile.edge,rug,.58));
    }else if(profile.weave==='diamond'){
      for(let i=-1;i<=1;i++){
        const motif=box(slab,[.32,.006,.32],[x+i*width*.21,.023,z],mixer(profile.edge,rug,.23),'fabric');
        motif.rotation.y=Math.PI/4;
        const center=box(slab,[.14,.005,.14],[x+i*width*.21,.027,z],cream,'fabric');center.rotation.y=Math.PI/4;
      }
    }
  }
  for(let i=0;i<7;i++)ceramic(slab,[1.31,.026,.441],[plan.entryX,.008,front+.60+i*.53],i%2?profile.path:mixer(profile.path,cream,.24));
  const { yard }=plan.rooms;
  for(const sign of [-1,1]){
    const y=yard.maxZ-.15,x=sign*(w/2+.04);
    box(boundary,[.07,.65,y-front],[x,.325,(y+front)*.5],wood);
    for(let i=0;i<6;i++)box(boundary,[.13,.81,.13],[x,.405,front+i*.80],accent,'wood',softCube);
    box(boundary,[.09,.07,y-front],[x,.68,(y+front)*.5],cream);
  }
  for(const s of [-1,1]){
    const x=plan.entryX+s*.89,g=yard.maxZ-.08;
    box(boundary,[.18,.88,.18],[x,.44,g],wood);
    plant(boundary,s*(w*.42),front+.52,.74,0x698c59);
    plant(boundary,s*(w*.46),front+3.89,.59,0x78965c);
  }
  const bx=plan.items.find(m=>m.id==='terrace-bench')!.x;
  box(boundary,[3.31,.05,2.42],[bx,.004,front+1.85],profile.deck,'wood',softCube);
  if(plan.style.yard!=='utility')for(let i=0;i<8;i++)box(boundary,[3.12,.009,.018],[bx,.033,front+.80+i*.30],mixer(profile.deck,dark,.24),'wood');
  const posts=residentialDeckPosts(plan);
  if(posts.length){
    for(const {x,z} of posts)box(boundary,[.102,2.12,.103],[x,1.06,z],wood);
    for(let i=0;i<8;i++)box(pergola,[2.91,.094,.091],[bx,2.12,front+.723+i*.31],wood);
    batchRigidParts(pergola,true);
  }
  const walls: {group:THREE.Group; axis:'x'|'z'; fixed:number; exterior:boolean; midpoint:number}[]=[];
  for(const spec of plan.walls){
    const group=new THREE.Group();group.name='Жилой дом · стена';root.add(group);
    const {axis,fixed}=spec;
    const h=2.57;
    const face=(size:XYZ,at:XYZ,color:number)=>box(group,axis==='x'?size:[size[2],size[1],size[0]],
      axis==='x'?[at[0],at[1],fixed+at[2]]:[fixed+at[2],at[1],at[0]],color,'ceramic');
    const span=(a:number,b:number,y:number,height:number,color:number,thickness=.14)=>face([b-a,height,thickness],[(a+b)/2,y,0],color);
    for(const [a,b] of residentialWalls(spec)){
      const len=b-a,mid=(a+b)*.5;
      box(wallBase,axis==='x'?[len,.115,.145]:[.145,.115,len],
        axis==='x'?[mid,.056,fixed]:[fixed,.056,mid],wood,'ceramic');
      if(spec.exterior&&len>2.65){
        const half=Math.min(.79,len*.25),sill=.86,top=2.13;
        span(a,mid-half,h/2,h,wall);span(mid+half,b,h/2,h,wall);
        span(mid-half,mid+half,sill/2,sill,wall);span(mid-half,mid+half,(h+top)/2,h-top,wall);
        const pane=new THREE.Mesh(cube,mat.glass);
        pane.scale.set(axis==='x'?2*half: .035,top-sill,axis==='x'?.035:2*half);
        pane.position.set(axis==='x'?mid:fixed,(sill+top)/2,axis==='x'?fixed:mid);
        group.add(pane);
        for(const x of [mid-half,mid,mid+half])face([.047,top-sill,.163],[x,(top+sill)/2,0],wood);
        for(const y of [sill,top,(sill+top)/2])face([2*half+.09,.050,.181],[mid,y,0],wood);
        face([2*half+.22,.065,.285],[mid,sill-.022,0],cream);
        if(['teaDog','coffeeVanity','library','nursery'].includes(plan.style.decor)){
          const side=axis==='x'?(fixed<0?1:-1):(fixed<0?1:-1);
          for(const k of [-1,1])for(let i=0;i<4;i++)
            face([.073,1.43,.078],[mid+k*(half+.024+i*.059),1.459,side*.102+(i%2)*.024],mixer(cloth,cream,.39));
        }
      }else span(a,b,h/2,h,wall);
      span(a,b,.055,.107,wood,.178);
      if(plan.contact==='vityok'){
        const inward=spec.exterior?(fixed<0?1:-1):1;
        for(let j=0;j<3;j++){
          const along=a+len*(.18+j*.28);
          face([Math.min(.13,len*.12),.045+(j%2)*.05,.004],[along,.19+j*.08,inward*.072],mixer(wall,0x8f8067,.32));
        }
      }
      span(a,b,2.514,.067,cream,.166);
      if(!spec.exterior&&len>1.17){
        const paint=new THREE.Group();
        paint.position.set(axis==='x'?mid:fixed-.079,1.48,axis==='x'?fixed+.079:mid);
        if(axis==='z')paint.rotation.y=-Math.PI/2;
        art(paint,0,0,0,Math.min(.76,len*.63),.49,accent,Math.round(a*6)%3+3);group.add(paint);
      }
    }
    if(spec.opening!==undefined){
      const size=spec.gap??1.38;
      for(const side of [-1,1])face([.09,2.10,.195],[spec.opening+side*(size/2-.025),1.06,0],wood);
      face([size+.03,.09,.184],[spec.opening,2.12,0],wood);
      span(spec.opening-size/2,spec.opening+size/2,2.355,.393,wall);
    }

    // Fit the mirror on a solid wall segment behind the basin.
    const basin=plan.items.find(m=>m.id==='bath-basin')!;
    if(axis==='z'&&fixed===plan.rooms.bath.maxX&&residentialWalls(spec).some(([a,b])=>a<=basin.z-.22&&b>=basin.z+.22)){
      const mirror=new THREE.Group();
      mirror.position.set(fixed-.09,1.36,basin.z);mirror.rotation.y=-Math.PI/2;group.add(mirror);
      if(plan.contact==='alisa'||plan.contact==='ksyusha'){
        box(mirror,[.219,.28,.022],[0,0,0],brass,'metal',orb);
        box(mirror,[.196,.253,.017],[0,0,.025],0xb6c9c7,'ceramic',orb);
      }else{
        frame(mirror,.44,.55,0,0,0,['kuzya','vanya'].includes(plan.contact)?dark:brass);
        frame(mirror,.39,.50,0,0,.025,0xb6c9c7);
      }
    }
    // Wall fixtures are attached to the wall and disappear with the cutaway.
    // No unsupported ceiling discs floating over a roofless plan.
    if(spec.exterior){
      const inward=fixed<0?1:-1;
      const sconce=(along:number)=>{
        face([.14,.20,.045],[along,2.04,inward*.094],wood);
        face([.18,.065,.17],[along,2.08,inward*.153],brass);
        const shade=new THREE.Mesh(['kuzya','vanya'].includes(plan.contact)?cube:drum,mat.glow);
        shade.scale.set(.18,.16,.18);
        shade.position.set(axis==='x'?along:fixed+inward*.19,2.19,axis==='x'?fixed+inward*.19:along);
        group.add(shade);
      };
      if(axis==='x'&&fixed===plan.back){
        for(const room of [plan.rooms.bedroom,plan.rooms.studio]){
          const center=(room.minX+room.maxX)*.5;
          sconce(center+.66);
          const gallery=new THREE.Group();
          gallery.position.set(center-.16,1.66,fixed+.086);group.add(gallery);
          if(room.id==='studio'&&plan.contact==='kuzya'){
            frame(gallery,.94,.52,0,0,0,dark);
            for(let i=0;i<5;i++)for(let j=0;j<3;j++)
              frame(gallery,.021,.021,-.35+i*.175,-.15+j*.15,.024,metal);
            rod(gallery,[-.21,-.16,.045],[-.21,.17,.045],.033,brass,'metal');
            rod(gallery,[.10,-.13,.045],[.24,.15,.045],.028,metal,'metal');
          }else if(room.id==='studio'&&plan.contact==='yura'){
            art(gallery,-.23,0,0,.37,.45,0x829eaa,1);
            art(gallery,.23,0,0,.37,.45,0xe2bd85,2);
          }else if(room.id==='studio'&&['alisa','ksyusha'].includes(plan.contact)){
            // Mirror already stands on the table; flank it with smaller prints.
            art(gallery,-.63,.18,0,.32,.41,accent,2);
            art(gallery,.63,.18,0,.32,.41,accent,4);
          }else if(room.id==='studio'&&plan.contact==='sonya'){
            art(gallery,0,0,0,.85,.48,0x71866c,3);
          }else{
            art(gallery,0,0,0,room.id==='bedroom'?.95:.70,.46,accent,room.id==='bedroom'?1:4);
          }
        }
      }else if(axis==='z'){
        sconce(plan.front-1.12);
        sconce(plan.back+1.12);
      }
    }
    batchRigidParts(group,true);freezeLocalTransforms(group);
    walls.push({group,axis,fixed,exterior:!!spec.exterior,midpoint:(spec.from+spec.to)/2});
  }
  batchRigidParts(boundary,true);batchRigidParts(slab,true);batchRigidParts(wallBase,true);
  return {walls,pergola};
}

export function buildResidentialInterior(root:THREE.Group,place:ResidentialPlace,resources:LocationResources){
  const plan=residentialPlan(place),[,wood,,accent]=plan.style.inside;
  const stage=new THREE.Group();root.add(stage);
  const mat=makeFinish(resources,wood,accent,finishProfiles[plan.contact],plan.contact==='vityok');
  const {walls,pergola}=architecture(stage,plan,mat);
  const staging=new THREE.Group(),fittings=new THREE.Group();
  const grillItem=plan.items.find(item=>item.kind==='grill'),grillLid=new THREE.Group(),grillFood=new THREE.Group(),grillVeg=new THREE.Group();
  for(const item of plan.items)if(item.kind!=='grill')furnish(staging,plan,item,mat.glow,mat.glass);
  if(grillItem){
    const g=grillItem,{w,d}=g,grill=new THREE.Group();grill.position.set(g.x,g.y,g.z);grill.rotation.y=g.yaw;stage.add(grill);
    const body=new THREE.Group();grill.add(body);legs(body,w,d,.71,dark);
    ceramic(body,[w,.17,d],[0,.80,0],dark);
    for(const x of [-w*.46,w*.46])cylinder(body,.094,.035,[x,.12,-d*.42],metal);
    for(let i=0;i<9;i++)rod(body,[-w*.43,.89,-d*.40+i*d*.10],[w*.43,.89,-d*.40+i*d*.10],.018,metal,'metal');
    batchRigidParts(body,true);freezeLocalTransforms(body);
    grillLid.position.set(0,.895,-d*.45);grill.add(grillLid);
    ceramic(grillLid,[w,.20,d],[0,.09,d*.45-.03],mixer(accent,dark,.40));
    handles(grillLid,.24,.13,d*.90);
    grill.add(grillFood,grillVeg);
    for(let i=0;i<3;i++){
      const piece=soft(grillFood,[.12,.035,.10],[(i-1)*.19,.915,-.03],0xb77b46);
      piece.rotation.y=i*.4;
      for(const z of [-.023,.024])box(grillFood,[.085,.006,.012],[(i-1)*.19,.936,z-.03],0x62412d,'ceramic');
    }
    for(let i=0;i<6;i++)soft(grillVeg,[.065,.033,.075],[(i%3-1)*.16,.915,(Math.floor(i/3)-.5)*.12],[0x9d7638,0x829e4a,0xc96a43][i%3]);
    grillFood.visible=grillVeg.visible=false;
  }
  const setGrill=(active:boolean,vegetables=false)=>{
    if(!grillItem)return;
    grillLid.rotation.x=active?-1.35:0;grillFood.visible=active&&!vegetables;grillVeg.visible=active&&vegetables;
  };
  const tv=plan.items.find(item=>item.kind==='tv')!,tvGroup=new THREE.Group(),w=tv.w,old=plan.contact==='vityok';
  tvGroup.position.set(tv.x,tv.y,tv.z);tvGroup.rotation.y=tv.yaw;stage.add(tvGroup);
  const canvas=typeof document==='undefined'?undefined:document.createElement('canvas');if(canvas){canvas.width=256;canvas.height=144;}
  const ctx=canvas?.getContext('2d'),texture=ctx&&canvas?new THREE.CanvasTexture(canvas):null;if(texture){texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;resources.textures.push(texture);}
  const displayMat=new THREE.MeshBasicMaterial({map:texture,color:texture?0xffffff:0x263b4e,toneMapped:false});resources.materials.push(displayMat);
  const display=new THREE.Mesh(new THREE.PlaneGeometry(w*(old?.53:.89),w*(old?.29:.46)),displayMat);display.position.set(old?-w*.029:0,.382+w*(old?.237:.256),old?.114:.042);tvGroup.add(display);display.visible=false;
  let lastFrame=-1,lastProgram:ResidentialTvProgram|undefined;
  const setTelevision=(program:ResidentialTvProgram|undefined,seconds=0)=>{
    display.visible=!!program;if(!program){lastProgram=undefined;return;}if(!ctx||!texture)return;
    const tick=Math.floor(seconds*6);if(tick===lastFrame&&program===lastProgram)return;
    lastFrame=tick;lastProgram=program;const t=tick/6;
    const bg=ctx.createLinearGradient(0,0,0,144);bg.addColorStop(0,'#263b4e');bg.addColorStop(1,'#789b99');ctx.fillStyle=bg;ctx.fillRect(0,0,256,144);
    if(program==='broadcast'){ctx.fillStyle='#759ba8';ctx.fillRect(12,13,232,101);ctx.fillStyle='#254052';ctx.fillRect(20,21,216,85);ctx.fillStyle='#92c6ce';for(let i=0;i<5;i++)ctx.fillRect(32+i*39,84-(i%3)*13,25,12+(i%3)*13);ctx.fillStyle='#c9a88a';ctx.beginPath();ctx.arc(128,43,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#394b60';ctx.fillRect(110,55,36,39);ctx.fillStyle='#dfded4';ctx.fillRect(119,56,18,24);ctx.fillStyle='#192532';ctx.fillRect(68,79,120,21);ctx.fillStyle='#e7e8e1';ctx.font='bold 10px system-ui';ctx.fillText('ВЕЧЕРНИЙ ЭФИР',84,93);ctx.fillStyle='#d5ac71';ctx.fillRect(18+(t*22)%190,110,30,3);}else drawTvProgramMoment(ctx,program,t);ctx.fillStyle='#192532';ctx.fillRect(0,118,256,26);ctx.fillStyle='#f6ead3';ctx.font='bold 11px system-ui';ctx.fillText(RESIDENTIAL_TV[program],8,134);texture.needsUpdate=true;
  };
  const room=plan.rooms.living;
  lamp(staging,plan.style.mirror?room.maxX-.32:room.minX+.32,0,plan.front-.36,1.51,mat.glow,true);
  collectMeshes(staging,fittings);batchRigidParts(fittings,true);freezeLocalTransforms(fittings);stage.add(fittings);
  const shadows=new THREE.InstancedMesh(plane,mat.ambient,plan.items.length);
  const transform=new THREE.Object3D();
  for(let i=0;i<plan.items.length;i++){
    const m=plan.items[i];
    transform.position.set(m.x,.035,m.z);transform.rotation.set(-Math.PI/2,0,m.yaw);
    transform.scale.set(m.w+.38,m.d+.38,1);transform.updateMatrix();shadows.setMatrixAt(i,transform.matrix);
  }
  shadows.computeBoundingSphere();stage.add(shadows);
  const exit=new THREE.Group();
  for(const sign of [-1,1])box(exit,[.155,.87,.183],[plan.entryX+sign*.82,.435,plan.front+4.22],wood,'wood',softCube);
  const pick=new THREE.Mesh(new THREE.PlaneGeometry(1.48,.63),new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  resources.materials.push(pick.material);pick.position.set(plan.entryX,.37,plan.front+4.22);exit.add(pick);
  stage.add(exit);
  const stations=new Map([[RESIDENTIAL_EXIT,exit]]);
  const lamps=[plan.rooms.living,plan.rooms.kitchen].map((r,i)=>{
    const light=new THREE.PointLight(i?0xffdda6:0xffc28b,0,7,1.55);
    light.position.set((r.minX+r.maxX)*.5,2.03,(r.minZ+r.maxZ)*.5);
    light.visible=false;stage.add(light);return light;
  });
  const setLight=(minute:number)=>{
    const hour=((minute%1440)+1440)%1440;
    const day=THREE.MathUtils.smoothstep(hour,320,480)*(1-THREE.MathUtils.smoothstep(hour,1085,1255));
    const night=1-day;
    for(const lamp of lamps){lamp.visible=night>.14;lamp.intensity=2.22*night;}
    mat.glow.emissiveIntensity=.08+.84*night;
  };
  return {
    stations,plan,setLight,setTelevision,setGrill,
    cutaway(camera:THREE.Vector3,target:THREE.Vector3){
      pergola.visible=target.z>plan.front-.15;
      for(const {group,axis,fixed,exterior,midpoint} of walls){
        const from=axis==='x'?camera.z:camera.x,to=axis==='x'?target.z:target.x;
        const beside=axis==='x'?target.x:target.z;
        const between=(from-fixed)*(to-fixed)<0&&Math.abs(from-fixed)>.12;
        group.visible=exterior?!((fixed>0?from>fixed:from<fixed)&&Math.abs(beside-midpoint)<8):
          !((between&&Math.abs(beside-midpoint)<3.05)||camera.y>8.6);
      }
    },
  };
}
