import {
  CROPS, CROP_IDS, FERTILIZERS, GARDEN_EQUIPMENT, GARDEN_PRODUCTS, GARDEN_STAGES, gardenStage, gardenYield,
  gardenWet, growthMinutes, initialGarden, isCrop, isGardenEquipment, type CropId, type FertilizerId,
  type GardenProduct, type GardenCommand, type GardenBedWork,
} from './shared/garden';
import { formatRub } from './shared/economy';
import { gameMinutes } from './shared/life';
import type { Station } from './shared/locations';
import type { GameState } from './shared/protocol';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
function action(label: string, run: () => void, disabled = false, secondary = false) {
  const b = el('button', 'action-button' + (secondary ? ' garden-secondary' : ''), label);
  b.type = 'button';
  b.disabled = disabled;
  b.onclick = run;
  return b;
}
const duration = (minutes: number) => minutes >= 1440 ?
  Math.floor(minutes / 1440) + ' д. ' + Math.floor(minutes % 1440 / 60) + ' ч.' : Math.max(1, Math.ceil(minutes / 60)) + ' ч.';

export function gardenPanel() {
  let tab: number | null = null;
  let crop: CropId = 'tomato';
  let fertilizer: FertilizerId = 'universal';
  let removing = false;
  let pending: number | null = null;
  let quantity = 1;
  const cart = new Map<GardenProduct, number>();
  const changeStation = (station: Station) => {
    if (station.action.kind === 'garden') tab = station.action.bed ?? null;
    removing = false;
  };
  return {
    changeStation,
    title(station:Station){
      return station.action.kind==='garden'&&!station.action.setup?(tab===null?'Теплица':'Грядка '+(tab+1)):station.name;
    },
    reset() { cart.clear(); pending = null; },
    reject() { pending = null; },
    purchased() { cart.clear(); pending = null; },
    draw(parent: HTMLElement, station: Station, state: GameState,
      send: (op: GardenCommand) => boolean, approach: (id: string) => boolean, refresh: () => void, close: () => void) {
      const site = station.action;
      const garden = state.garden ?? initialGarden();
      parent.classList.add('garden-options');
      const heading = (title: string, note?: string) => {
        const bar = el('div', 'garden-intro');
        bar.append(el('strong', '', title));
        if (note) bar.append(el('small', '', note));
        parent.append(bar);
      };
      if (site.kind === 'garden-shop') {
        const section = site.section;
        const sections = { seeds: 'Посадочный материал', equipment: 'Оборудование', fertilizer: 'Удобрения', checkout: 'Садовая корзина' };
        const selection = section === 'seeds' ? CROP_IDS : section === 'equipment' ? Object.keys(GARDEN_EQUIPMENT) as GardenProduct[] :
          section === 'fertilizer' ? Object.keys(FERTILIZERS) as GardenProduct[] : [...cart.keys()];
        const total = [...cart].reduce((sum, [id, count]) => sum + GARDEN_PRODUCTS[id].price * count, 0);
        const count = [...cart.values()].reduce((sum, value) => sum + value, 0);
        heading(sections[section], section === 'checkout' ? 'Семейный бюджет · ' + formatRub(state.money) : 'Зелёный уголок · в корзине ' + count);
        if(section!=='checkout'&&count)parent.append(action('К кассе · '+formatRub(total),()=>{if(approach('garden-checkout'))close();}));
        if (section !== 'checkout' && section !== 'equipment') {
          const label = el('label', 'garden-select', section === 'seeds' ? 'Наборов за раз' : 'Упаковок за раз');
          const select = el('select');
          for (let n = 1; n <= 8; n++) { const item = el('option', '', String(n)); item.value = String(n); select.append(item); }
          select.value = String(quantity);
          select.onchange = () => { quantity = Number(select.value); };
          label.append(select);
          parent.append(label);
        }
        for (const id of selection) {
          const product = GARDEN_PRODUCTS[id];
          const equipment = isGardenEquipment(id);
          const title = isCrop(id) ? CROPS[id].seed : product.name;
          const card = el('div', 'garden-product');
          card.append(el('strong', '', title), el('small', '', formatRub(product.price)));
          if (isCrop(id)) {
            const item = CROPS[id];
            card.append(el('small', '', item.days + ' игр. д. · урожай ' + item.yield + ' · дома ' + (garden.seeds[id] ?? 0)));
          } else if (id === 'kit') {
            const plan=el('div','garden-plan');
            plan.setAttribute('aria-hidden','true');
            for(let bed=0;bed<8;bed++)plan.append(el('span'));
            card.append(plan,el('small','','5,7 × 9 м · 8 грядок и центральный проход. Установка одним действием во дворе слева от дома.'));
          } else if (id === 'drip') card.append(el('small', '', 'Полив всех грядок круглые сутки. Требуется установка в теплице.'));
          else if (!equipment) card.append(el('small', '', '8 применений · урожай +' + FERTILIZERS[id].bonus + '%'));
          const inCart = cart.get(id) ?? 0;
          if (section === 'checkout') {
            card.append(el('small', '', inCart + ' × ' + formatRub(product.price)),
              action('Убрать одну', () => { if (inCart > 1) cart.set(id, inCart - 1); else cart.delete(id); refresh(); }, pending !== null, true));
          } else {
            const owned = equipment && !!garden.equipment[id];
            card.append(action(owned ? 'Уже куплено' : inCart ? 'Добавить · в корзине ' + inCart : 'В корзину', () => {
              cart.set(id, Math.min(8, inCart + (equipment ? 1 : quantity)));
              refresh();
            }, owned || inCart >= (equipment ? 1 : 8) || pending !== null));
          }
          parent.append(card);
        }
        if (section === 'checkout') {
          if (!count) parent.append(el('small', '', 'Выбери товары на стеллажах магазина.'));
          parent.append(action('Оплатить · ' + formatRub(total), () => {
            if (send({ type: 'garden_checkout', lines: [...cart].map(([item, quantity]) => ({ item, quantity })), version: garden.shopVersion })) {
              pending = garden.shopVersion;
              refresh();
            }
          }, !count || total > state.money || pending !== null));
          if (total > state.money) parent.append(el('small', '', 'Не хватает ' + formatRub(total - state.money)));
          const displays = el('div', 'garden-quick');
          for (const [label, id] of [['Семена','garden-seeds'],['Оборудование','garden-equipment'],['Удобрения','garden-fertilizer']]) {
            displays.append(action(label, () => { if (approach(id)) close(); }, pending !== null, true));
          }
          parent.append(displays);
        }
        return;
      }
      if (!garden.installed) {
        heading('Площадка слева от дома', '5,7 × 9 м · восемь высоких грядок. В теплице растения растут даже зимой.');
        parent.append(el('small', '', garden.equipment.kit ? 'Подготовь свободную площадку для монтажа.' : 'Комплект продаётся в «Зелёном уголке». Магазин есть в разделе «Покупки и дела» обоих автомобилей.'));
        parent.append(action('Установить теплицу', () => { if (send({type:'garden_setup',item:'kit'})) close(); }, !garden.equipment.kit));
        return;
      }
      const now = gameMinutes(state.clock);
      const wet = gardenWet(garden, now);
      const ripe = garden.beds.filter(bed => bed.plant?.remaining !== undefined).length;
      const growing = garden.beds.filter(({ plant }) => plant && plant.remaining === undefined).length;
      const hasTool = garden.equipment.can || garden.equipment.hose;
      heading('Состояние грядок', (garden.drip ? 'Автополив включён' : wet ? 'Влажная почва · ещё ' + duration(garden.wetUntil-now) :
        growing ? 'Сухая почва · рост приостановлен' : 'Полив пока не нужен') + ' · созрело ' + ripe + ' из 8');
      if (!hasTool && !garden.drip) parent.append(el('small', '', 'Для полива нужна лейка или шланг из садового магазина.'));
      const selector = (kind: 'crop' | 'fertilizer') => {
        const label = el('label', 'garden-select', kind === 'crop' ? 'Посадочный материал' : 'Удобрение');
        const select = el('select');
        if (kind === 'crop') {
          for (const id of CROP_IDS) { const opt = el('option', '', CROPS[id].name + ' · ' + (garden.seeds[id] ?? 0)); opt.value=id; select.append(opt); }
          select.value = crop;
          select.onchange = () => { crop = select.value as CropId; refresh(); };
        } else {
          for (const id of Object.keys(FERTILIZERS) as FertilizerId[]) { const f=FERTILIZERS[id];const opt = el('option', '', f.name + ' · +' + f.bonus + '% · ' + (garden.fertilizer[id] ?? 0)); opt.value=id; select.append(opt); }
          select.value = fertilizer;
          select.onchange = () => { fertilizer = select.value as FertilizerId; refresh(); };
        }
        label.append(select);
        parent.append(label);
      };
      const run = (work: GardenCommand) => { if (send(work)) close(); };
      if (tab === null) {
        const controls = el('div', 'garden-quick garden-primary');
        const waterLabel = garden.drip ? 'Автополив работает' : !hasTool ? 'Нужна лейка / шланг' :
          !growing ? 'Полив не нужен' : wet && garden.wetUntil-now>1410 ? 'Уже полито' : 'Полить теплицу';
        controls.append(action(waterLabel, () => run({type:'garden_work',action:'water',version:garden.waterVersion}),
          !hasTool || garden.drip || !growing || wet && garden.wetUntil-now>1410),
        action(ripe ? 'Собрать всё · '+ripe : 'Нет урожая', () => run({type:'garden_batch',action:'harvest'}), !ripe));
        parent.append(controls);
        const bedList = el('div', 'garden-bed-list');
        for (const [index, {plant}] of garden.beds.entries()) {
          const bed = action('', () => { tab = index; refresh(); }, false, true);
          bed.dataset.gardenBed = String(index);
          if (plant) bed.style.setProperty('--crop', CROPS[plant.crop].color);
          const stage=gardenStage(plant);
          const percent=plant?Math.floor(100*plant.grown/growthMinutes(plant.crop)):0;
          bed.dataset.gardenStage=String(stage);
          bed.append(el('strong', '', (index + 1) + ' · ' + (plant ? CROPS[plant.crop].name : 'Свободно')),
            el('small', '', !plant?'Выбрать культуру':plant.remaining!==undefined?'Урожай · '+plant.remaining:GARDEN_STAGES[stage]+' · '+percent+'%'));
          if(plant){
            const progress=el('progress','garden-progress garden-bed-progress');
            progress.max=100;progress.value=percent;
            progress.setAttribute('aria-label','Рост '+percent+'%');bed.append(progress);
          }
          bedList.append(bed);
        }
        parent.append(bedList);
        if (garden.equipment.drip && !garden.drip) parent.append(action(station.id==='garden-water'?'Установить автополив':'Подойти к узлу полива', () => {
          if (station.id !== 'garden-water') { if (approach('garden-water')) close(); return; }
          run({type:'garden_setup',item:'drip'});
        }));
        selector('crop');
        const planting=Math.min(garden.seeds[crop]??0,garden.beds.filter(b=>!b.plant).length);
        parent.append(action(planting?'Посадить · '+planting+' гряд.':!garden.seeds[crop]?'Нет семян выбранной культуры':'Нет свободных грядок', () => run({type:'garden_batch',action:'plant',crop}), !planting));
        selector('fertilizer');
        const feeding=Math.min(garden.fertilizer[fertilizer]??0,garden.beds.filter(({plant})=>plant&&!plant.fertilizer&&plant.remaining===undefined).length);
        parent.append(action(feeding?'Удобрить · '+feeding+' гряд.':!garden.fertilizer[fertilizer]?'Нет удобрения':'Нет подходящих посадок', () => run({type:'garden_batch',action:'fertilize',fertilizer}), !feeding));
        return;
      }
      const index = tab;
      const { plant, version } = garden.beds[index];
      const work = (operation: GardenBedWork) => run({ ...operation, type: 'garden_work', bed:index, version });
      parent.append(action('‹ Все грядки', () => { tab = null; removing = false; refresh(); }, false, true));
      parent.append(el('strong', '', plant ? CROPS[plant.crop].name : 'Свободная грядка'));
      if (!plant) {
        selector('crop');
        parent.append(action('Посадить', () => work({action:'plant',crop}), !garden.seeds[crop]));
        return;
      }
      const required = growthMinutes(plant.crop);
      const progress = el('progress', 'garden-progress');
      progress.max = required;
      progress.value = plant.grown;
      progress.setAttribute('aria-label', 'Прогресс роста');
      parent.append(progress, el('small', '', GARDEN_STAGES[gardenStage(plant)] + ' · ' + Math.floor(100 * plant.grown / required) + '%'));
      if (plant.remaining === undefined) {
        parent.append(el('small', '', 'До сбора ' + duration(required - plant.grown) + ' полива · ожидается ' + gardenYield(plant)));
        if (!plant.fertilizer) {
          selector('fertilizer');
          parent.append(action('Внести удобрение', () => work({action:'fertilize',fertilizer}), !garden.fertilizer[fertilizer]));
        } else parent.append(el('small', '', FERTILIZERS[plant.fertilizer].name + ' внесено'));
      } else parent.append(action('Собрать урожай · ' + plant.remaining, () => work({action:'harvest'})));
      if (removing) {
        parent.append(el('small', '', 'Посадка будет удалена, материал и урожай потеряются.'));
        const confirm = el('div', 'garden-quick');
        confirm.append(action('Убрать посадку', () => work({action:'remove'})), action('Отмена', () => { removing=false; refresh(); }, false, true));
        parent.append(confirm);
      } else parent.append(action('Убрать посадку…', () => { removing=true; refresh(); }, false, true));
    },
  };
}
