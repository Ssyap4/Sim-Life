import {SPECIALTY_REQUIREMENTS} from './professionalSpecialties';
import {FOLLOWUPS} from './flagshipClients';
import {skillRank,SKILLS,type EducationProfile,type SkillId,type KnowledgeRequirement} from './education';
import type {HomeJobId} from './jobs';
// Starter contracts intentionally have no requirements. Each subsequent contract
// has one primary and at most one supporting skill; no career-only XP currency.
export const PROJECT_REQUIREMENTS:Record<string,KnowledgeRequirement>={
 'coffee-site':{},'pet-bot':{},'portfolio-web':{},
 'game-demo':{skills:{technology:1,attention:1}},
 'delivery-bot':{skills:{logic:1}},
 'mobile-audit':{skills:{technology:2,attention:1}},
 'booking-app':{skills:{technology:3,logic:2}},
 'budget-app':{skills:{logic:3,technology:2}},
 'shop-report':{skills:{organization:3,logic:3}},
 'pet-game':{skills:{technology:4,creativity:2}},
 'cozy-game':{skills:{technology:5,attention:3}},
 'crm-service':{skills:{technology:5,organization:3}},
 'coop-game':{skills:{technology:6,logic:4}},
 'release-support':{skills:{attention:6,technology:5}},
 'studio-clinic':{skills:{technology:4,organization:3}},
 'studio-market':{skills:{technology:5,logic:4}},
 'studio-world':{skills:{technology:6,attention:5}},
 'care-first':{},'care-course':{},'care-budget':{},
 'care-color':{skills:{practical:1}},
 'care-curly':{skills:{practical:1,communication:1}},
 'care-bridal':{skills:{communication:2,organization:1}},
 'care-team':{skills:{communication:3,practical:2}},
 'care-repeat':{skills:{practical:3,attention:2}},
 'care-return':{skills:{practical:4,communication:2}},
 'care-workshop':{skills:{communication:4,practical:3}},
 'care-master':{skills:{communication:5,practical:4}},
 'care-salon-quality':{skills:{attention:4,organization:3}},
 'care-mentoring':{skills:{communication:6,practical:4}},
 'care-academy':{skills:{communication:6,organization:4}},
 ...Object.fromEntries(FOLLOWUPS.map(f=>[f.contract.id,f.requirement])),
 ...SPECIALTY_REQUIREMENTS,
};
export function projectSkillNeeds(profile:EducationProfile,id:string){
 const requirements=PROJECT_REQUIREMENTS[id]?.skills??{};
 return Object.entries(requirements).map(([skill,need])=>{
  const key=skill as SkillId;return {skill:key,label:SKILLS[key][1],level:skillRank(profile.xp[key]).level,need:need!};
 });
}
export const missingProjectSkills=(profile:EducationProfile,id:string)=>projectSkillNeeds(profile,id).filter(s=>s.level<s.need);
export const missingProjectCertificates=(p:EducationProfile,id:string)=>(PROJECT_REQUIREMENTS[id]?.certificates??[]).filter(c=>!p.certificates.includes(c));
export const STAGE_SKILLS:Partial<Record<HomeJobId,readonly [SkillId,SkillId]>>={
 vibeSite:['technology','creativity'],vibeBot:['logic','technology'],gameFix:['technology','attention'],automation:['organization','logic'],
 hairConsult:['practical','communication'],hairLesson:['communication','practical'],
};
// Tiny bounded advantages even for masters. At 0, the original project balance
// is unchanged. Hardware speed and skill speed are independently locked at start.
export function projectSkillEffects(profile:EducationProfile,job:HomeJobId){
 const pair=STAGE_SKILLS[job];if(!pair)return {quality:0,speed:0};
 const [primary,secondary]=pair.map(k=>skillRank(profile.xp[k]).level);
 return {quality:Math.min(10,Math.floor((primary*2+secondary)/6)),speed:Math.min(10,Math.floor((primary*2+secondary)/8)*2)};
}
export const DECISION_SKILLS:Record<string,{skill:SkillId;level:number}>={
 'delivery-bot':{skill:'technology',level:2},'budget-app':{skill:'technology',level:4},
 'coop-game':{skill:'attention',level:4},'crm-service':{skill:'attention',level:4},
 'care-workshop':{skill:'communication',level:5},'care-salon-quality':{skill:'communication',level:5},
 'care-mentoring':{skill:'practical',level:5},'care-academy':{skill:'communication',level:7},
};
// Only an optional second choice can be locked, never the entire negotiation.
export function decisionSkillNeed(profile:EducationProfile,id:string,choice:number){
 const req=choice===1?DECISION_SKILLS[id]:undefined;
 if(!req)return undefined;
 const level=skillRank(profile.xp[req.skill]).level;
 return {skill:req.skill,label:SKILLS[req.skill][1],level,need:req.level};
}
