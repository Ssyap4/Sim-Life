export type StaticEncoding = 'br' | 'gzip' | 'identity';

/** Select only available precompressed variants; explicit q=0 overrides '*'.
 * Identity is the fallback unless explicitly rejected or preferred. */
export function chooseStaticEncoding(header:string|undefined,available:ReadonlySet<StaticEncoding>):StaticEncoding|null {
  if(!header)return available.has('identity')?'identity':null;
  const entries=new Map<string,number>();
  for(const entry of header.toLowerCase().split(',')){
    const [coding,...parameters]=entry.trim().split(';');
    if(!coding)continue;
    const parameter=parameters.find(p=>/^\s*q\s*=/.test(p));
    const raw=parameter?.split('=')[1]?.trim();
    const q=parameter===undefined?1:raw!==undefined&&/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(raw)?Number(raw):0;
    entries.set(coding.trim(),q);
  }
  const wildcard=entries.get('*');
  const identity=entries.get('identity')??(wildcard===0?0:1);
  const variants=(['br','gzip'] as const).filter(e=>available.has(e))
    .map(e=>({encoding:e,q:entries.get(e)??wildcard??0}))
    .filter(e=>e.q>0).sort((a,b)=>b.q-a.q);
  const first=variants[0];
  if(first&&(!(entries.has('identity')&&identity>first.q)||!available.has('identity')))return first.encoding;
  return identity>0&&available.has('identity')?'identity':null;
}
