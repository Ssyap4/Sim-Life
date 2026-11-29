// Bounded, scene-local async asset loading. A failed request never launches
// every frame, and assets arriving after disposal are released immediately.
export function createSalonLoadGate<K,A>(release:(asset:A)=>void,limit=1){
 const pending=new Set<K>(),failures=new Map<K,{attempts:number;retryAt:number}>();let closed=false;
 const request=(id:K,seconds:number,load:()=>Promise<A>,mount:(asset:A)=>void)=>{
  const old=failures.get(id);if(closed||pending.has(id)||pending.size>=limit||old&&(old.attempts>=3||seconds<old.retryAt))return;
  pending.add(id);
  void Promise.resolve().then(load).then(asset=>{if(closed){release(asset);return;}mount(asset);failures.delete(id);}).catch(()=>{
   if(!closed){const attempts=(failures.get(id)?.attempts??0)+1;failures.set(id,{attempts,retryAt:seconds+attempts*3});}
  }).finally(()=>pending.delete(id));
 };
 const retain=(ids:readonly K[])=>{for(const id of failures.keys())if(!ids.includes(id)&&!pending.has(id))failures.delete(id);};
 return {request,retain,status:(id:K)=>({pending:pending.has(id),attempts:failures.get(id)?.attempts??0,failed:(failures.get(id)?.attempts??0)>=3}),dispose:()=>{closed=true;failures.clear();}};
}
