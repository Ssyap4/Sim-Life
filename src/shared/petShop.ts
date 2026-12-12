import type {PetId,PetState} from './pets';
export type FoodTier=0|1|2|3;
export type FoodForm='dry'|'wet';
export interface PetFoodProduct {id:string;pet:PetId;name:string;price:number;refills:number;satiety:number;happiness:number;lasting:number;color:number}
// Stable first four IDs retain their original game balance and save compatibility.
// New products use the same simulated nutrition profiles, not real-world nutrition claims.
const products={
  "verdell": {
    "dry": [
      "PEDIGREE · Миниатюрные породы, говядина",
      "Brit Care · Mini Grain Free Adult Lamb",
      "Royal Canin · Pomeranian Adult",
      "Farmina N&D · Pumpkin Chicken & Pomegranate Adult Mini",
      "Royal Canin · Mini Adult",
      "Farmina N&D · Pumpkin Boar & Apple Adult Mini",
      "Farmina N&D · Ocean Cod, Pumpkin & Orange Adult Mini",
      "Farmina N&D · Pumpkin Duck & Cantaloupe Melon Adult Mini"
    ],
    "wet": [
      "PEDIGREE · Паштет с говядиной для мелких пород",
      "Brit Care · Mini Lamb Fillets in Gravy",
      "Royal Canin · Mini Adult, в соусе",
      "Farmina N&D · Pumpkin Lamb, Pumpkin & Blueberry Adult Mini",
      "PEDIGREE · Кролик и индейка",
      "Farmina N&D · Ocean Cod & Pumpkin Adult Mini",
      "Farmina N&D · Pumpkin Duck & Pumpkin Adult Mini",
      "Farmina N&D · Pumpkin Quail & Pumpkin Adult Mini"
    ]
  },
  "simba": {
    "dry": [
      "WHISKAS · Подушечки с курицей и индейкой",
      "Purina ONE · Для взрослых кошек, курица",
      "PRO PLAN · Sterilised Renal Plus, лосось",
      "Farmina N&D · Prime Lamb & Blueberry Adult",
      "Purina ONE · Для взрослых кошек, говядина",
      "Purina ONE · Для стерилизованных кошек, лосось",
      "Farmina N&D · Pumpkin Lamb, Pumpkin & Blueberry Neutered",
      "Farmina N&D · Pumpkin Quail, Pumpkin & Pomegranate Neutered"
    ],
    "wet": [
      "WHISKAS · Рагу с телятиной и языком",
      "Purina ONE · Курица и зелёная фасоль, Sterilised",
      "PRO PLAN · Sterilised Maintenance, индейка в желе",
      "Royal Canin · Sterilised, в соусе",
      "WHISKAS · Паштет с говядиной и печенью",
      "PRO PLAN · Sterilised Maintenance, лосось в соусе",
      "Farmina N&D · Pumpkin Lamb, Pumpkin & Blueberry",
      "Farmina N&D · Pumpkin Duck & Pumpkin"
    ]
  }
} as const;
const extraTiers:Record<PetId,Record<FoodForm,FoodTier[]>>={
  verdell:{dry:[2,3,3,3],wet:[0,3,3,3]},
  simba:{dry:[1,1,3,3],wet:[0,2,3,3]}
};
const colors=[0xcaa16c,0x72a58e,0x6b85b6,0x976da5,0xd3a34f,0x698eab,0xc58268,0x83a06d];
export const PET_SHOP_FOOD:PetFoodProduct[]=(['verdell','simba'] as const).flatMap(pet=>
  (['dry','wet'] as const).flatMap(form=>products[pet][form].map((name,i)=>{
    const tier=i<4?i:extraTiers[pet][form][i-4];
    return {id:pet+'-'+form+'-'+i,pet,name,
      price:(form==='dry'?[390,850,1690,3290]:[560,1090,2390,4190])[tier],refills:10,
      satiety:(form==='dry'?[30,39,47,56]:[33,42,50,60])[tier],happiness:[1,4,7,10][tier],
      lasting:[0,45,105,180][tier],color:colors[i]};
  })));
export const petFoodProduct=(id:unknown)=>typeof id==='string'?PET_SHOP_FOOD.find(p=>p.id===id):undefined;
export type FoodPreference=0|1|2|3;
export const FOOD_REACTIONS=['Не в восторге','Нормально','Нравится','Любимый корм'] as const;
export function discoverFoodPreference(pet:PetState,id:string,random=Math.random):FoodPreference {
  const known=pet.foodPreferences?.[id];if(known!==undefined)return known;
  const r=random();const value:FoodPreference=r<.20?0:r<.55?1:r<.85?2:3;
  (pet.foodPreferences??={})[id]=value;return value;
}
export function nextPetFood(pet:PetState):PetFoodProduct|undefined {
  return petFoodProduct(pet.foodQueue?.[0]);
}
export function petFoodBenefit(p:PetFoodProduct){return p.refills+' насыпаний · сытость +'+p.satiety+' · радость +'+p.happiness+(p.lasting?' · дольше сыт ('+p.lasting+' игр. мин)':'');}
export function validPetFoodExtras(pet:PetState,id:PetId,total:number,bowl:number):boolean {
  const compatible=(key:unknown)=>petFoodProduct(key)?.pet===id;
  return (pet.foodQueue===undefined||Array.isArray(pet.foodQueue)&&pet.foodQueue.length<=total&&pet.foodQueue.every(compatible))&&
    (pet.bowlFood===undefined||bowl>0&&compatible(pet.bowlFood))&&
    (pet.foodPreferences===undefined||!!pet.foodPreferences&&typeof pet.foodPreferences==='object'&&!Array.isArray(pet.foodPreferences)&&Object.entries(pet.foodPreferences).every(([key,n])=>compatible(key)&&[0,1,2,3].includes(n)))&&
    (pet.foodFullUntil===undefined||Number.isSafeInteger(pet.foodFullUntil)&&pet.foodFullUntil>=0);
}

export const DOG_LEASHES = [
  { id: 'trixie-classic', name: 'Trixie Classic', detail: 'Чёрный тканевый поводок', price: 690, color: 0x262933, retractable: false, length: 1.65 },
  { id: 'flexi-new-classic', name: 'Flexi New Classic', detail: 'Красный поводок-рулетка', price: 1490, color: 0xb82e37, retractable: true, length: 1.85 },
  { id: 'hunter-premium', name: 'Hunter Premium', detail: 'Синий тканевый поводок', price: 2290, color: 0x245a9e, retractable: false, length: 1.65 },
] as const;
export type DogLeashId = typeof DOG_LEASHES[number]['id'];
export const dogLeashProduct = (id: unknown) => DOG_LEASHES.find(product => product.id === id);
