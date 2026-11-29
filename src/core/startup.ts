/** A failed/invalid health check must never enable code-free access. */
export async function readStartupConfig(fetcher:typeof fetch=fetch,timeoutMs=6000):Promise<{preview:boolean;admittedRole:'vlad'|'alina'|null}|null>{
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{
  const response=await fetcher('/health',{cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const body:unknown=await response.json();
  if(!body||typeof body!=='object')return {preview:false,admittedRole:null};
  const preview='testNoCodes' in body&&body.testNoCodes===true;
  const role='admittedRole' in body?body.admittedRole:null;
  return {preview,admittedRole:!preview&&(role==='vlad'||role==='alina')?role:null};
 }catch{return null;}finally{clearTimeout(timer);}
}

export async function readPreviewConfig(fetcher:typeof fetch=fetch,timeoutMs=6000):Promise<boolean|null>{
 const config=await readStartupConfig(fetcher,timeoutMs);return config?.preview??null;
}

/** Bound network transfer, including body download, but don't time out local
 * GLTF parsing. A slow mobile connection must not silently swap character art. */
export const MODEL_TRANSFER_TIMEOUT_MS=45000;
export async function fetchModelBytes(url:string,fetcher:typeof fetch=fetch,timeoutMs=MODEL_TRANSFER_TIMEOUT_MS):Promise<ArrayBuffer>{
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{
  const response=await fetcher(url,{signal:controller.signal});
  if(!response.ok)throw new Error('HTTP '+response.status);
  return await response.arrayBuffer();
 }finally{clearTimeout(timer);}
}
