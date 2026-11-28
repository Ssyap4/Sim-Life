// Persistent generated salon identities. Version 1 catalogs are append-only.
// Appearance parameters are logical design specs; geometry compatibility is
// certified separately before a generated profile can be booked.
export const GENERATED_BASES=[0,2,4,6,8,10,12] as const;
export const GENERATED_HAIR_SHAPES=['straight','softWave','wave','curl','volume'] as const;
export const GENERATED_HAIR_COLORS=['black','espresso','chestnut','chocolate','copper','auburn','darkBlond','honey','lightBlond'] as const;
export const GENERATED_LENGTHS=['bob','shoulder','medium','long'] as const;
export const GENERATED_DENSITIES=['fine','normal','thick'] as const;
export const GENERATED_CLOTHES=['cream','sage','navy','charcoal','rose','denim','sand','plum'] as const;
export const GENERATED_FACE_WIDTHS=['narrow','natural','wide'] as const;
const FIRST=['Анастасия','Кристина','Марина','Полина','Оксана','Вероника','Валерия','Алина','Ксения','Вера','Татьяна','Светлана','Александра','Милана','Евгения','Варвара','Наталья','Людмила','Диана','Карина','Арина','Василиса','Алиса','Яна','Лилия','Маргарита','Злата','Инна','Лариса','Регина'] as const;
const LAST=['Соколова','Орлова','Кузнецова','Волкова','Лебедева','Смирнова','Морозова','Крылова','Романова','Павлова','Белова','Савельева','Виноградова','Федорова','Котова','Громова','Ильина','Голубева','Мельникова','Семенова'] as const;
export const GENERATED_GOALS={
 volume:{label:'Лёгкость и объём',service:'salonLight',min:2700,max:4400},
 texture:{label:'Сохранить естественную текстуру',service:'salonWave',min:3900,max:5600},
 softness:{label:'Мягкость и увлажнение',service:'salonMoisture',min:3500,max:5600},
 color:{label:'Ухоженный вид окрашенной длины',service:'salonColor',min:4900,max:7000},
 repair:{label:'Постепенно улучшить внешний вид повреждённой длины',service:'salonRepair',min:6200,max:8500},
 care:{label:'Комплексный косметический уход',service:'salonCare',min:4600,max:6600}
} as const;
export const GENERATED_HISTORIES=['natural','heat','colored','lightened','dry','mixed'] as const;
export const GENERATED_PRIORITIES=['quality','budget','comfort','time'] as const;
type Value<T extends readonly unknown[]>=T[number];
export type GeneratedSalonAppearance={base:Value<typeof GENERATED_BASES>;shape:Value<typeof GENERATED_HAIR_SHAPES>;color:Value<typeof GENERATED_HAIR_COLORS>;length:Value<typeof GENERATED_LENGTHS>;density:Value<typeof GENERATED_DENSITIES>;clothes:Value<typeof GENERATED_CLOTHES>;faceWidth:Value<typeof GENERATED_FACE_WIDTHS>};
export type GeneratedSalonClient={id:`salon-gen-${number}`;version:1;serial:number;createdDay:number;first:Value<typeof FIRST>;last:Value<typeof LAST>;age:number;appearance:GeneratedSalonAppearance;goal:keyof typeof GENERATED_GOALS;history:Value<typeof GENERATED_HISTORIES>;priority:Value<typeof GENERATED_PRIORITIES>;budget:number;before:number};
export type GeneratedSalonDirectory={version:1;seed:number;nextSerial:number;profiles:GeneratedSalonClient[]};
const int=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const member=<T extends readonly unknown[]>(values:T,v:unknown):v is T[number]=>values.includes(v);
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const MAX_SERIAL=1_000_000_000;
const RECENT=24;
const EXACT_RECENT=128;
const BASE_COOLDOWN=2;
export function initialGeneratedSalonDirectory(seed:number):GeneratedSalonDirectory{
 if(!int(seed,0,0xffffffff))throw new Error('Invalid salon directory seed');
 return {version:1,seed,nextSerial:1,profiles:[]};
}
// Stable 32-bit PRNG; no clock or Math.random in profile generation.
function rng(seed:number,serial:number,attempt:number){
 let state=(seed^Math.imul(serial,0x9e3779b1)^Math.imul(attempt+1,0x85ebca6b))>>>0;
 return ()=>{state=(state+0x6d2b79f5)>>>0;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
function candidate(seed:number,serial:number,day:number,attempt:number):GeneratedSalonClient{
 const random=rng(seed,serial,attempt),pick=<T extends readonly unknown[]>(v:T):T[number]=>v[Math.floor(random()*v.length)];
 const range=(a:number,b:number)=>a+Math.floor(random()*(b-a+1));
 const shape=pick(GENERATED_HAIR_SHAPES),length=pick(GENERATED_LENGTHS),density=pick(GENERATED_DENSITIES),history=pick(GENERATED_HISTORIES);
 // Constrain the narrative and suggested program to coherent hair profiles.
 const goals:(keyof typeof GENERATED_GOALS)[]=['softness','care'];
 if(density!=='thick')goals.push('volume');
 if(shape!=='straight')goals.push('texture');
 if(history==='colored'||history==='lightened'||history==='mixed')goals.push('color');
 if(history==='heat'||history==='lightened'||history==='mixed')goals.push('repair');
 const goal=pick(goals),spec=GENERATED_GOALS[goal];
 return {id:`salon-gen-${serial}`,version:1,serial,createdDay:day,first:pick(FIRST),last:pick(LAST),age:range(19,63),
 appearance:{base:pick(GENERATED_BASES),shape,color:pick(GENERATED_HAIR_COLORS),length,density,clothes:pick(GENERATED_CLOTHES),faceWidth:pick(GENERATED_FACE_WIDTHS)},
 goal,history,priority:pick(GENERATED_PRIORITIES),budget:range(Math.ceil(spec.min/100),Math.floor(spec.max/100))*100,
 before:goal==='repair'?range(25,49):goal==='color'?range(32,61):range(38,72)};
}
// Adjacent pigments and silhouettes should not count as a completely new look.
// The order reflects the rendered palette rather than alphabetic labels.
const tone={black:0,espresso:1,chocolate:2,chestnut:2,auburn:3,copper:4,darkBlond:5,honey:6,lightBlond:7} satisfies Record<GeneratedSalonAppearance['color'],number>;
const texture={straight:0,softWave:1,wave:2,curl:3,volume:1} satisfies Record<GeneratedSalonAppearance['shape'],number>;
export function salonAppearanceDistance(a:GeneratedSalonAppearance,b:GeneratedSalonAppearance){
 const c=a.color===b.color?0:Math.abs(tone[a.color]-tone[b.color])<=1?.5:2;
 const t=a.shape===b.shape?0:Math.abs(texture[a.shape]-texture[b.shape])<=1?1:2;
 const l=Math.min(2,Math.abs(GENERATED_LENGTHS.indexOf(a.length)-GENERATED_LENGTHS.indexOf(b.length)));
 return (a.base!==b.base?4:0)+t+c+l+(a.density!==b.density?.5:0)+(a.clothes!==b.clothes?.25:0)+(a.faceWidth!==b.faceWidth?.5:0);
}
export function salonAppearancesTooClose(a:GeneratedSalonAppearance,b:GeneratedSalonAppearance){
 return salonAppearanceDistance(a,b)<4.5;
}
export function salonAppearanceKey(a:GeneratedSalonAppearance){
 // Stable semantic signature; clothes do not make a face/hair identity new.
 return [a.base,a.shape,a.color,a.length,a.density,a.faceWidth].join(':');
}
// Pure allocation: existing records are never rewritten; caller must persist
// the returned directory atomically. No allocation from a client command yet.
export function allocateGeneratedSalonClient(directory:GeneratedSalonDirectory,day:number){
 if(!int(day,1,1e9)||!int(directory.nextSerial,1,MAX_SERIAL))throw new Error('Invalid salon allocation');
 const recent=directory.profiles.slice(-RECENT),serial=directory.nextSerial;
 const exact=new Set(directory.profiles.slice(-EXACT_RECENT).map(p=>salonAppearanceKey(p.appearance)));
 const recentBases=new Set(directory.profiles.slice(-BASE_COOLDOWN).map(p=>p.appearance.base));
 for(let attempt=0;attempt<256;attempt++){
  const profile=candidate(directory.seed,serial,day,attempt);
  if(recentBases.has(profile.appearance.base)||exact.has(salonAppearanceKey(profile.appearance))||recent.some(p=>salonAppearancesTooClose(p.appearance,profile.appearance)||(p.first===profile.first&&p.last===profile.last)))continue;
  return {profile,directory:{...directory,nextSerial:serial+1,profiles:[...directory.profiles,profile]}};
 }
 // Never silently accept a near-duplicate if the candidate pool is exhausted.
 return undefined;
}
export function generatedSalonClient(directory:GeneratedSalonDirectory|undefined,id:string){
 if(!directory||!/^salon-gen-[1-9][0-9]{0,9}$/.test(id))return undefined;
 const serial=Number(id.slice(10)),profiles=directory.profiles;
 let lo=0,hi=profiles.length-1;
 while(lo<=hi){const mid=(lo+hi)>>>1,p=profiles[mid];if(p.serial===serial)return p.id===id?p:undefined;if(p.serial<serial)lo=mid+1;else hi=mid-1;}
 return undefined;
}
export function validGeneratedSalonClient(p:unknown):p is GeneratedSalonClient{
 if(!object(p)||p.version!==1||!int(p.serial,1,MAX_SERIAL)||p.id!==`salon-gen-${p.serial}`||!int(p.createdDay,1,1e9)||!member(FIRST,p.first)||!member(LAST,p.last)||!int(p.age,19,63)||!member(GENERATED_HISTORIES,p.history)||!member(GENERATED_PRIORITIES,p.priority)||typeof p.goal!=='string'||!Object.hasOwn(GENERATED_GOALS,p.goal)||!object(p.appearance))return false;
 const a=p.appearance,g=GENERATED_GOALS[p.goal as keyof typeof GENERATED_GOALS];
 if(!member(GENERATED_BASES,a.base)||!member(GENERATED_HAIR_SHAPES,a.shape)||!member(GENERATED_HAIR_COLORS,a.color)||!member(GENERATED_LENGTHS,a.length)||!member(GENERATED_DENSITIES,a.density)||!member(GENERATED_CLOTHES,a.clothes)||!member(GENERATED_FACE_WIDTHS,a.faceWidth))return false;
 if(p.goal==='texture'&&a.shape==='straight'||p.goal==='volume'&&a.density==='thick'||p.goal==='color'&&!['colored','lightened','mixed'].includes(p.history)||p.goal==='repair'&&!['heat','lightened','mixed'].includes(p.history))return false;
 const bounds=p.goal==='repair'?[25,49]:p.goal==='color'?[32,61]:[38,72];
 return int(p.budget,g.min,g.max)&&p.budget%100===0&&int(p.before,bounds[0],bounds[1]);
}
export function validGeneratedSalonDirectory(d:unknown):d is GeneratedSalonDirectory{
 if(!object(d)||d.version!==1||!int(d.seed,0,0xffffffff)||!int(d.nextSerial,1,MAX_SERIAL+1)||!Array.isArray(d.profiles))return false;
 let previous=0;
 for(const p of d.profiles){
  if(!validGeneratedSalonClient(p)||p.serial<=previous||p.serial>=d.nextSerial)return false;
  previous=p.serial;
 }
 return true;
}
