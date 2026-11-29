import type {IncomingMessage,ServerResponse} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import type {CharacterId} from '../src/shared/protocol';
import type {openDevices} from './devices';

export const ADMISSION_CODE='PUBLIC-COOKIE-SESSION'; // protocol selector, never a secret
const NAME='__Host-simourhome';
const MAX_AGE=30*24*60*60;
const PUBLIC_FILES=new Set(['/app.webmanifest','/simourhome.svg','/icons/home-180.png','/icons/home-192.png','/icons/home-512.png','/icons/home-maskable-512.png','/mobile-shell.js']);
const same=(a:string,b:string)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function cookie(value:string,age:number){return NAME+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict';}
function page(message='',status=200,res:ServerResponse){
 res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
 res.end('<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#203b33"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/icons/home-180.png"><title>SimOurHome</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;background:#203b33;color:#fff4db;font:16px system-ui;display:grid;place-items:center;padding:24px}main{width:min(100%,360px)}h1{font:40px Georgia;margin:12px 0}p{line-height:1.5;color:#e3e7dd}label,select,input,button{display:block;width:100%;margin:12px 0}select,input,button{font:inherit;border:0;border-radius:12px;min-height:48px;padding:12px}button{background:#e8c68b;color:#203b33;font-weight:700}img{width:64px;height:64px}</style></head><body><main><img src="/icons/home-180.png" alt=""><h1>SimOurHome</h1><p>Наш дом. Наша жизнь.</p><form method="post" action="/admission/login"><label for="role">Персонаж</label><select name="role" id="role"><option value="vlad">Влад</option><option value="alina">Алина</option></select><label for="code">Личный код персонажа</label><input id="code" name="code" type="password" minlength="12" maxlength="48" autocomplete="off" required><button>Войти домой</button></form><p role="status">'+message+'</p><p>На этом устройстве вход сохраняется до 30 дней.</p></main></body></html>');
}
export function createAdmission(origin:string,access:Record<CharacterId,string>,devices:ReturnType<typeof openDevices>,onRevoked:(token:string)=>void=()=>{}){
 let attempts=0,windowStart=Date.now();
 function session(req:IncomingMessage):{role:CharacterId;token:string}|null{
  const cookies=(req.headers.cookie??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(NAME+'='));
  if(cookies.length!==1)return null;
  const match=/^__Host-simourhome=(vlad|alina)\.([a-f0-9]{64})$/.exec(cookies[0]);
  if(!match)return null;
  const role=match[1] as CharacterId,token=match[2];
  return devices.verify(role,token)?{role,token}:null;
 }
 function deny(res:ServerResponse,status=401){res.writeHead(status,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('Private household');}
 function handle(req:IncomingMessage,res:ServerResponse):boolean{
  let path:string;try{path=new URL(req.url??'/',origin).pathname;}catch{deny(res,400);return true;}
  if(path==='/admission/login'||path==='/admission/logout'){
   if(req.method!=='POST'||req.headers.origin!==origin){deny(res,403);return true;}
   if(path==='/admission/logout'){
    const current=session(req);
    try{if(current){devices.revoke(current.token);onRevoked(current.token);}}catch{deny(res,500);return true;}
    res.writeHead(204,{...headers,'Set-Cookie':cookie('',0)});res.end();return true;
   }
   if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']??'')){deny(res,415);return true;}
   const now=Date.now();
   if(now-windowStart>=5*60*1000){windowStart=now;attempts=0;}
   // Bounded global admission attempts, independent of sockets and spoofed proxy headers.
   if(attempts>=30){page('Слишком много попыток. Попробуйте через несколько минут.',429,res);req.resume();return true;}
   attempts++;
   let size=0,ended=false;const chunks:Buffer[]=[];
   const timer=setTimeout(()=>{if(!ended){ended=true;deny(res,408);req.destroy();}},5000);timer.unref();
   req.on('data',(chunk:Buffer)=>{if(ended)return;size+=chunk.length;if(size>1024){ended=true;clearTimeout(timer);deny(res,413);req.destroy();return;}chunks.push(chunk);});
   req.on('error',()=>{ended=true;clearTimeout(timer);});
   req.on('end',()=>{
    clearTimeout(timer);if(ended)return;ended=true;
    const fields=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),role=fields.get('role'),code=fields.get('code');
    if((role!=='vlad'&&role!=='alina')||code===null||code.length>48||fields.getAll('role').length!==1||fields.getAll('code').length!==1||!same(code,access[role])){page('Неверный личный код.',401,res);return;}
    try{
     const token=devices.issue(role);
     res.writeHead(303,{...headers,Location:'/','Set-Cookie':cookie(role+'.'+token,MAX_AGE)});res.end();
    }catch{deny(res,503);}
   });
   return true;
  }
  if((req.method==='GET'||req.method==='HEAD')&&PUBLIC_FILES.has(path))return false;
  if(session(req))return false;
  if(req.method==='GET'&&(path==='/'||path==='/index.html')){page('',200,res);return true;}
  deny(res);return true;
 }
 return {session,handle};
}
