import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {contextAvailable,NEARBY_TALK_TOPICS,type SocialActivity,type SocialGroup} from './socialLife';

export type NearbyFilter='recommended'|SocialGroup;
export const NEARBY_PAGE_SIZE=6;
const contextual=new Set(['nearTalk:couple139:workResult','nearTalk:couple139:recentMoment','nearTalk:couple139:foodAtHome']);
const friendly=['nearTalk:day','nearTalk:couple139:dayDetails','nearTalk:couple139:sofaBanter','nearTalk:love','nearTalk:simba','nearTalk:verdell','nearTalk:plans','nearTalk:compliment','nearTalk:couple139:flirtAtHome','nearTalk:couple139:weekendMood'];
const norm=(s:string)=>s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
const greetings=new Set(['nearTalk:welcomeHome','nearTalk:goodMorning','nearTalk:goodNight']);
export function nearbyTopicsFor(s:GameState,role:CharacterId):SocialActivity[]{
 return NEARBY_TALK_TOPICS.filter(a=>contextAvailable(a,s,role));
}
/** Recommendations are only a short view of the same catalogue; no duplicate offers or hidden unlocks. */
export function nearbyRecommendations(topics:readonly SocialActivity[],s:GameState,role:CharacterId):SocialActivity[]{
 const now=gameMinutes(s.clock),partner=role==='vlad'?'alina':'vlad';
 const recent=new Set(s.relationship.recent.filter(e=>e.at<=now&&now-e.at<360).map(e=>e.action));
 const rank=(a:SocialActivity)=>{
  if(greetings.has(a.id))return -100;
  const repeat=recent.has(a.id)?30:0;
  if(contextual.has(a.id))return -55+repeat;
  if(a.context)return -35+repeat;
  if(s.characters[partner].energy<45&&['nearTalk:couple139:hardDay','nearTalk:listen','nearTalk:tired'].includes(a.id))return -50+repeat;
  if(s.clock.minute>=1020&&a.id==='nearTalk:evening')return -45+repeat;
  const i=friendly.indexOf(a.id);
  if(i>=0)return ((i+s.clock.day+Math.floor(s.clock.minute/180)+(role==='alina'?3:0))%friendly.length)+repeat;
  return 60+repeat;
 };
 return [...topics].sort((a,b)=>rank(a)-rank(b)).slice(0,NEARBY_PAGE_SIZE);
}
export function nearbyMatches(topics:readonly SocialActivity[],s:GameState,role:CharacterId,filter:NearbyFilter,query:string):SocialActivity[]{
 const q=norm(query);
 if(q){
  const words=q.split(/\s+/).filter(Boolean);
  return topics.filter(a=>{
   const title=norm(a.title),aliases=a.id==='nearTalk:verdell'?' куборь верделл собака':a.id==='nearTalk:simba'?' кот кошка симба':'';
   return words.every(w=>(title+aliases).includes(w));
  });
 }
 return filter==='recommended'?nearbyRecommendations(topics,s,role):topics.filter(a=>a.group===filter);
}
