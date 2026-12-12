import {selectedDogLeash,type DogWalkCommand} from './shared/districtDogWalk';
import {dogLeashProduct} from './shared/petShop';
import {seaGuest} from './shared/seaBreeze';
import {snowAccess} from './shared/snowValley';
import {resortPetPortions,RESORT_FEEDER_CAPACITY,resortAccess} from './shared/resort';
import {petIcons,prependIcon} from './uiIcons';
import {petAway} from './shared/grooming';
import {workContext} from './shared/workContext';
import {freshFish} from './shared/lake';
import {FURNITURE_REACTIONS} from './shared/petPreferences';
import {FURNITURE_BY_ID} from './shared/furniture';
import {feedingStation,feederReserve,dryRefills} from './shared/petFeeders';
import {DOG_COMMANDS,DOG_COMMAND_NAMES,commandSkill,trainingLevel,type DogTrainingAction} from './shared/dogTraining';
import {toysFor,toyOwned,TOY_REACTIONS} from './shared/petToys';
import { nextPetFood,petFoodProduct,FOOD_REACTIONS } from './shared/petShop';
import {
  PETS, PET_IDS, PET_ACTION_NAMES, PET_BOWL_CAPACITY, petHungerLevel,treatsRemaining, type PetId, type PetAction,
} from './shared/pets';
import type { GameState } from './shared/protocol';
import { catPerchCandidates } from './shared/CatPerches';
import {petBeds,petScratchers} from './shared/petFurniture';
import {DOG_STAIRS,dogStairUsable} from './shared/dogBed';
import { petWish } from './shared/petWishes';

/** Small touch-friendly family panel driven by persistent server state. */
export function renderPetChoices(
  container: HTMLElement,
  state: GameState,
  selected: PetId | null,
  choose: (id: PetId) => void,
  send: (id: PetId, action: PetAction) => boolean,
  manualPlay?:()=>void,
  role?:import('./shared/protocol').CharacterId,
  adjustStairs?:(id:number)=>void,
  resortCare?:()=>void,
  districtWalk?:(command:DogWalkCommand)=>boolean,
): void {
  const tabs = document.createElement('div');
  tabs.className = 'pet-tabs';
  for (const id of PET_IDS) {
    const pet = PETS[id];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pet-tab' + (selected === id ? ' selected' : '');
    const hunger = petHungerLevel(state.pets[id].satiety);
    button.textContent = pet.emoji + ' ' + pet.name + (hunger === 'critical' ? ' ❗' : hunger === 'warning' ? ' ⚠️' : '');
    button.title = 'Сытость: ' + Math.round(state.pets[id].satiety) + '%';
    button.addEventListener('click', () => choose(id));
    tabs.appendChild(button);
  }
  container.appendChild(tabs);
  if (!selected) {
    // First tap on the Pets panel shows both personalities immediately;
    // opening individual stats/actions remains optional.
    for (const id of PET_IDS) {
      const wish = petWish(state, id);
      const overview = document.createElement('button');
      overview.type = 'button';
      overview.className = 'pet-wish pet-wish-preview' + (wish.urgent ? ' pet-wish-urgent' : '');
      const title = document.createElement('strong');
      title.textContent = PETS[id].emoji + ' ' + PETS[id].name + ' · ' + wish.title;
      const phrase = document.createElement('span');
      phrase.textContent = wish.message;
      const tip = document.createElement('small');
      tip.textContent = 'Подробнее о питомце и его потребностях';
      overview.append(title, phrase, tip);
      overview.addEventListener('click', () => choose(id));
      container.appendChild(overview);
    }
    return;
  }
  const pet = PETS[selected];
  const stats = state.pets[selected];
  const resortPet=!!state.world.resort?.pets?.includes(selected);
  const description = document.createElement('p');
  description.className = 'pet-note';
  description.textContent = pet.species + ' · запас: ' + state.petFood[selected] + ' насыпаний' +
    ' · миска: ' + state.petBowls[selected] + '/' + PET_BOWL_CAPACITY + ' порций';
  const detailsInfo=document.createElement('details');detailsInfo.className='pet-wish pet-info';const infoTitle=document.createElement('summary');infoTitle.textContent='Запасы, мебель и любимые игрушки';detailsInfo.append(infoTitle,description);
  const station=feedingStation(state.furnishing,selected),reserve=feederReserve(stats).length,capacity=station.model?.capacity??0;
  if(station.model||reserve){const note=document.createElement('p');note.className='pet-note';note.textContent=(station.model?.name??'Обычная миска')+(capacity?' · бункер '+reserve+'/'+capacity+' · автоподача':reserve?' · в запасе бункера '+reserve:'');detailsInfo.appendChild(note);}
  const food=nextPetFood(stats),bowl=petFoodProduct(stats.bowlFood);
  if(food||bowl||stats.foodPreferences){const note=document.createElement('p');note.className='pet-note';note.textContent=[bowl?'В миске: '+bowl.name:'',food?'Следующее насыпание: '+food.name:'',...Object.entries(stats.foodPreferences??{}).map(([id,value])=>petFoodProduct(id)?.name+': '+FOOD_REACTIONS[value])].filter(Boolean).join(' · ');detailsInfo.appendChild(note);}
  if(state.petFood[selected]+reserve===0){
    const note=document.createElement('p');note.className='pet-note';
    note.textContent='Корм закончился. Купи его в зоомагазине, супермаркете или закажи доставку продуктов.';
    detailsInfo.appendChild(note);
  }
  const beds=petBeds(state.furnishing,selected);
  const petFurniture=document.createElement('p');
  petFurniture.className='pet-note';
  const favorite=beds.some(item=>item.id===stats.favoriteBedId);
  petFurniture.textContent='🏡 Лежанки: '+beds.length+(favorite?' · есть любимая':'')+
    (selected==='simba'?' · когтеточки: '+petScratchers(state.furnishing).length:'');
  detailsInfo.appendChild(petFurniture);
  const installed=new Set(state.furnishing.placed.map(i=>i.sku));const known=Object.entries(stats.furniturePreferences??{}).filter(([key])=>installed.has(key.split(':')[0]));
  if(known.length){const details=document.createElement('details');details.className='pet-wish';const title=document.createElement('summary');title.textContent='🏡 Предпочтения мебели · '+known.length;details.append(title);for(const [key,value] of known){const [sku,entry]=key.split(':'),p=document.createElement('p');p.className='pet-note';p.textContent=(FURNITURE_BY_ID.get(sku)?.name??sku)+(entry==='inside'?' · внутри':entry==='jump'?' · крыша':'')+' — '+FURNITURE_REACTIONS[value];details.append(p);}detailsInfo.append(details);}
  const toys=toysFor(selected).filter(p=>toyOwned(stats,p.id));
  if(toys.length){const note=document.createElement('p');note.className='pet-note';note.textContent='🧸 Игрушки: '+toys.map(p=>p.name+' · '+(stats.toyPreferences?.[p.id]===undefined?'ещё не играл':TOY_REACTIONS[stats.toyPreferences[p.id]])).join('; ');detailsInfo.appendChild(note);}
  const wish = petWish(state, selected);
  const thoughts = document.createElement('section');
  thoughts.className = 'pet-wish' + (wish.urgent ? ' pet-wish-urgent' : '');
  const title = document.createElement('strong');
  title.textContent = '💭 Что хочет ' + pet.name + '? · ' + wish.title;
  const phrase = document.createElement('p');
  phrase.textContent = wish.message;
  const tip = document.createElement('small');
  tip.textContent = 'Подсказка: ' + wish.advice;
  thoughts.append(title, phrase, tip);
  container.appendChild(thoughts);
  const hungerLevel = petHungerLevel(stats.satiety);
  if (hungerLevel !== 'normal') {
    const hungry = document.createElement('p');
    hungry.className = 'pet-note';
    hungry.setAttribute('role','status');
    hungry.textContent = (hungerLevel === 'critical' ? '❗ Критический голод' : '⚠️ Проголодался') +
      ' · сытость ' + Math.round(stats.satiety) + '%.' +
      (resortPet?' На курорте кормушка подаст корм автоматически.':state.petBowls[selected] === 0
        ? ' Миска пуста: насыпь корм или заполни кормушку, чтобы ' + pet.name + ' смог поесть.'
        : ' В миске есть корм: ' + pet.name + ' сможет самостоятельно поесть.');
    container.appendChild(hungry);
  }

  const status = document.createElement('div');
  status.className = 'pet-status';
  const meters: Array<[string, number, string]> = [
    ['Сытость', stats.satiety, 'food'],
    ['Энергия', stats.energy, 'happy'],
    ['Туалет', stats.bladder, 'bond'],
    ['Радость', stats.happiness, 'happy'],
    ['Привязанность', stats.bond, 'bond'],
    ...(selected==='verdell'?[['Чистота',stats.cleanliness??100,'food'] as [string,number,string]]:[]),
  ];
  for (const [label, value, className] of meters) {
    const line = document.createElement('div');
    line.className = 'pet-meter';
    const legend = document.createElement('span');
    legend.textContent = label + ' · ' + Math.round(value) + '%';
    const track = document.createElement('div');
    track.className = 'pet-meter-track';
    const fill = document.createElement('i');
    fill.className = className;
    fill.style.width = value + '%';
    track.append(fill);
    line.append(legend, track);
    status.appendChild(line);
  }
  const statsBox=document.createElement('details');statsBox.className='pet-wish pet-info';const statsSummary=document.createElement('summary');statsSummary.textContent='Потребности · сытость '+Math.round(stats.satiety)+'% · радость '+Math.round(stats.happiness)+'%';statsBox.append(statsSummary,status);container.append(statsBox);

  if(state.world.seaVisit?.pets?.includes(selected)){
    const note=document.createElement('p');note.className='pet-note';
    note.textContent='Морской бриз · в кормушке '+(state.world.seaVisit.petSupplies?.[selected]??RESORT_FEEDER_CAPACITY)+' порций';
    container.append(note);
    if(role&&seaGuest(state,role)&&resortCare){
      const b=document.createElement('button');b.type='button';b.className='food-action pet-action';
      b.textContent='К лежанкам на курорте';b.onclick=resortCare;container.append(b);
    }
    return;
  }
  if(state.world.snowValley?.pets?.includes(selected)){
    const note=document.createElement('p');note.className='pet-note';
    note.textContent='Снежная долина · в кормушке '+(state.world.snowValley.petSupplies?.[selected]??12)+' порций';
    container.append(note);
    if(role&&snowAccess(state,role)&&resortCare){
      const b=document.createElement('button');b.type='button';b.className='food-action pet-action';
      b.textContent='К уголку питомцев';b.onclick=resortCare;container.append(b);
    }
    return;
  }
  if(resortPet){const note=document.createElement('p');note.className='pet-note';note.textContent='Лазурный берег · автокормушка '+resortPetPortions(state.world.resort,selected)+'/'+RESORT_FEEDER_CAPACITY+' порций. Вода, лежанка и туалет включены в аренду.';container.append(note);if(role&&resortAccess(state,role)&&resortCare){const b=document.createElement('button');b.type='button';b.className='food-action pet-action';b.textContent='Перейти к уходу на курорте';b.onclick=resortCare;container.append(b);}return;}
  const away=petAway(state,selected)||selected==='verdell'&&!!state.world.dogWalker||!!role&&state.world.places[role]!=='home';
  const working=!!role&&!!workContext(state,role);
  const unavailable=away?'Питомец или хозяин сейчас не дома':working?'Сначала закончи смену':'';
  if(unavailable){const notice=document.createElement('p');notice.className='pet-note';notice.textContent=unavailable;container.append(notice);}
  if(selected==='verdell'&&role&&districtWalk&&state.world.places[role]==='home'&&!state.world.districtDogWalk){
    const inventory=state.world.dogWalkInventory;
    const leash=selectedDogLeash(inventory,role);
    const group=document.createElement('section');
    group.className='feeder-install-list';
    const note=document.createElement('p');
    note.className='pet-note';
    note.textContent=leash?'Поводок для прогулки по району':'Для прогулки купи поводок в зоомагазине «Лапки».';
    group.append(note);
    if(inventory?.owned.length){
      const choice=document.createElement('select');
      choice.setAttribute('aria-label','Поводок Верделла');
      choice.dataset.dogLeashChoice='';
      for(const id of inventory.owned){
        const product=dogLeashProduct(id)!;
        const option=document.createElement('option');
        option.value=id;
        option.textContent=product.name+' · '+product.detail;
        choice.append(option);
      }
      choice.value=leash??'';
      choice.onchange=()=>{
        const product=dogLeashProduct(choice.value);
        if(product&&!districtWalk({type:'district_dog_select',leash:product.id}))choice.value=leash??'';
      };
      group.append(choice);
    }
    const start=document.createElement('button');
    start.type='button';
    start.className='food-action pet-action';
    start.dataset.districtDogStart='';
    start.textContent='Пойти гулять по району';
    start.disabled=!!unavailable||!leash;
    start.onclick=()=>districtWalk({type:'district_dog_start'});
    group.append(start);
    container.append(group);
  }
  const training=document.createDocumentFragment();
  if(selected==='verdell'){
    const box=document.createElement('details');box.className='pet-wish';const heading=document.createElement('summary');heading.textContent='🎓 Дрессировка · '+DOG_COMMANDS.filter(c=>commandSkill(stats,c).xp===100).length+'/7 освоено';box.appendChild(heading);
    if(stats.routine?.training){const note=document.createElement('p');note.className='pet-note';note.textContent=stats.routine.training.awaitingArrival?'Верделл идёт к хозяину — тренировка ещё не началась.':'Верделл выполняет команду: '+DOG_COMMAND_NAMES[stats.routine.training.command];box.appendChild(note);box.open=true;}
    if(stats.lastTraining){const last=document.createElement('p');last.className='pet-note';last.textContent='Последняя команда: '+DOG_COMMAND_NAMES[stats.lastTraining.command]+' — '+(stats.lastTraining.success?'получилось!':'ещё учится');box.appendChild(last);}
    for(const c of DOG_COMMANDS){const skill=commandSkill(stats,c),b=document.createElement('button');b.type='button';b.className='food-action pet-action';b.disabled=!!unavailable||!!stats.routine?.training||stats.energy<40||stats.satiety<45||stats.bladder<45;const name=document.createElement('strong');name.textContent=DOG_COMMAND_NAMES[c]+' · '+skill.xp+'%';const hint=document.createElement('small');hint.textContent=unavailable||trainingLevel(skill.xp)+' · '+skill.successes+'/'+skill.attempts+' успешно'+(b.disabled?' · сейчас нужно восстановить силы или дождаться завершения тренировки':'');b.append(name,hint);b.addEventListener('click',()=>send(selected,('train-'+c) as DogTrainingAction));box.appendChild(b);}
    training.append(box);
  }
  const manual=document.createDocumentFragment();
  if(selected==='simba'&&manualPlay){const b=document.createElement('button');b.type='button';b.className='food-action pet-action';b.dataset.catPlay='open';const name=document.createElement('strong');name.textContent='🎯 Играть с Симбой самостоятельно';const hint=document.createElement('small');hint.textContent=toys.some(t=>t.manual)?'Выбери игрушку и управляй ею на полу':'Удочка, мышка, лазер и мячик продаются в зоомагазине';b.append(name,hint);b.disabled=!!unavailable||!toys.some(t=>t.manual);b.onclick=manualPlay;manual.append(b);}
  const actions: Array<{ action: PetAction; icon: string; hint: string; disabled: boolean }> = [
    {
      action: 'feed', icon: '🥣',
      hint: '−1 насыпание из пачки · +3 порции в миску · питомец ест сам при сытости 40% и ниже',
      disabled: state.petFood[selected]+reserve < 1 || state.petBowls[selected] > 0,
    },
    {
      action: 'play', icon: '🎾',
      hint: 'Радость и дружба · немного энергии игрока',
      disabled: stats.satiety < 8 || !!role&&state.characters[role].energy<5,
    },
    { action: 'pet', icon: '❤️', hint: 'Ласка, настроение и доверие', disabled: false },
    { action: 'brush', icon: '🪮', hint: 'Уход за шерстью и привязанность', disabled: false },

  ];
  const stairs=selected==='verdell'?state.furnishing.placed.filter(i=>i.sku===DOG_STAIRS):[];
  const hasStairs=stairs.some(i=>dogStairUsable(state,i));
  if(selected==='verdell')actions.unshift({action:stats.routine?.kind==='bedTogether'?'leaveBed':'bedTogether',icon:'🛏️',hint:stats.routine?.dogBed?.awaitingPlacement?'Алина и Верделл идут к кровати':role==='alina'&&!hasStairs?'Алина поднимет Верделла на кровать · лесенка не нужна':hasStairs?'Лесенка доступна · Верделл отдыхает рядом с вами':stairs.length?'Лесенка стоит неудобно · подбери место у кровати':'Нужна мягкая лесенка из зоомагазина',disabled:!!stats.routine?.dogBed?.awaitingPlacement||stats.routine?.kind!=='bedTogether'&&role!=='alina'&&!hasStairs});
  if(capacity)actions.unshift({action:'loadFeeder',icon:'🥣',hint:'Загрузить сухой корм в бункер · '+reserve+'/'+capacity,disabled:reserve>=capacity||dryRefills(state,selected)<=0});
  // These are new server-owned routes, not copies of the existing pet/play actions.
  actions.unshift({
    action:'mat',icon:'🧺',hint:'Сам идёт на реально купленную и установленную лежанку',
    disabled:!beds.length||stats.satiety<40||stats.bladder<35||stats.energy<20,
  });
  if(selected==='simba')actions.unshift({
    action:'scratch',icon:'🐾',hint:'Симба идёт к установленной когтеточке и точит когти',
    disabled:!petScratchers(state.furnishing).length||stats.satiety<40||stats.bladder<35||stats.energy<20,
  });
  actions.unshift({
    action:'call',icon:'📣',hint:'Питомец сам подходит к хозяину, обходя мебель',
    disabled:stats.satiety<40||stats.bladder<35||stats.energy<20,
  });
  if(selected==='simba')actions.splice(1,0,{
    action:'perch',icon:'🛋️',hint:'Запрыгнуть на доступную кровать, диван или кресло',
    disabled:stats.satiety<40||stats.bladder<35||stats.energy<20||
      catPerchCandidates(state.furnishing).length===0,
  });
  else actions.splice(1,0,{
    action:'fetch',icon:'🎾',hint:'Пробежать к мячику и принести его обратно',
    disabled:stats.satiety<40||stats.bladder<35||stats.energy<42,
  });
  if(selected==='verdell')actions.unshift({action:'bathe',icon:'🛁',hint:'Купание в ванной · чистота 100% · привязанность +7',disabled:stats.routine?.kind==='bath'||stats.satiety<20||stats.energy<15||stats.bladder<18});
  actions.unshift({action:'toy',icon:'🧸',hint:'Питомец идёт к купленной игрушке. Повтори, чтобы сменить её.',disabled:!toys.length||stats.satiety<40||stats.bladder<35||stats.energy<45});
  actions.unshift({action:'treat',icon:'🦴',hint:'+30 сытости · +12 настроение · +8 привязанность · осталось '+treatsRemaining(stats,state.clock.day)+'/3',disabled:treatsRemaining(stats,state.clock.day)<=0});
  if(selected==='simba')actions.unshift({action:'fishTreat',icon:'🐟',hint:'Приготовленная рыба без костей · сытость и настроение 100 · привязанность +35 · улов '+freshFish(state).length,disabled:!freshFish(state).length||state.world.fishing?.treatDay===state.clock.day});
  const groups:readonly [string,readonly PetAction[]][]=[
    ['Забота и кормление',['feed','loadFeeder','treat','fishTreat','pet','brush','bathe']],
    ['Игры и общение',['call','play','fetch','toy']],
    ['Отдых и привычки',['mat','bedTogether','leaveBed','perch','scratch']],
  ];
  for(const [label,ids] of groups){
    const rows=ids.flatMap(id=>actions.filter(row=>row.action===id));
    if(!rows.length)continue;
    const group=document.createElement('details');group.className='pet-wish pet-action-group';group.dataset.petGroup=label==='Забота и кормление'?'care':label==='Игры и общение'?'play':'rest';group.open=label===(wish.kind==='play'?'Игры и общение':wish.kind==='rest'||wish.kind==='sleeping'?'Отдых и привычки':'Забота и кормление');const heading=document.createElement('summary');heading.textContent=label+' · '+rows.length;group.append(heading);container.append(group);
    if(label==='Игры и общение')group.append(manual);
    if(label==='Отдых и привычки'&&selected==='verdell'&&!hasStairs&&stairs.length&&adjustStairs&&!unavailable){const b=document.createElement('button');b.type='button';b.className='food-action pet-action';b.textContent='🐾 Подобрать место для лесенки';b.onclick=()=>adjustStairs(stairs[0].id);group.append(b);}
    for(const row of rows){
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-action pet-action';
    button.dataset.petAction=row.action;button.disabled = row.disabled||!!unavailable;
    const title = document.createElement('strong');
    title.textContent = (row.action==='bedTogether'&&role==='alina'&&!hasStairs?'Уложить на кровать':PET_ACTION_NAMES[row.action]);prependIcon(title,petIcons[row.action]??'paw','gold');
    const hint = document.createElement('small');
    const reason=row.action==='feed'?(state.petBowls[selected]>0?'В миске уже есть корм':'Нет корма в запасе'):row.action==='loadFeeder'?(reserve>=capacity?'Бункер уже заполнен':'Нет сухого корма'):row.action==='treat'?'Лимит лакомств на сегодня исчерпан':row.action==='fishTreat'?(!freshFish(state).length?'Нет свежего улова':'Рыбное лакомство уже давали сегодня'):row.action==='bedTogether'?row.hint:row.action==='mat'&&!beds.length?'Нет установленной лежанки':row.action==='scratch'&&!petScratchers(state.furnishing).length?'Нет установленной когтеточки':row.action==='toy'&&!toys.length?'Сначала купи игрушку':stats.routine?.kind==='bath'?'Питомец купается':stats.satiety<40?'Сначала покорми питомца':stats.bladder<35?'Питомцу нужно в туалет':stats.energy<45?'Питомцу нужно отдохнуть':row.hint;
    hint.textContent=unavailable|| (row.disabled?reason:row.hint);
    button.append(title, hint);
    button.addEventListener('click', () => send(selected, row.action));
    group.appendChild(button);
    }
  }
  container.append(training,detailsInfo);
}
