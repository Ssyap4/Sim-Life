/** Only a bounded, non-sensitive diagnostic is shown on the startup screen. */
export function bootFailureKind(error:unknown):string{
 const e=error instanceof Error?error:null;
 const message=e?.message??'';
 if(/^CSS-(HTTP-\d{3}|MIME|EMPTY|NETWORK|ORIGIN)$/.test(message))return message;
 if(/preload CSS/i.test(message))return 'CSS-LOAD';
 if(/failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|module script|loading chunk/i.test(message))return 'MODULE-LOAD';
 if(e?.name==='SyntaxError')return 'MODULE-SYNTAX';
 if(e?.name==='TypeError')return 'MODULE-TYPE';
 if(e?.name==='ReferenceError')return 'MODULE-REFERENCE';
 return 'MODULE-OTHER';
}
