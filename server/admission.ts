import type {IncomingMessage,ServerResponse} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import type {CharacterId} from '../src/shared/protocol';
import type {openDevices} from './devices';

export const ADMISSION_CODE='PUBLIC-COOKIE-SESSION'; // protocol selector, never a secret
const NAME='__Host-simourhome';
const MAX_AGE=30*24*60*60;
const PUBLIC_FILES=new Set(['/app.webmanifest','/simourhome.svg','/icons/home-180.png','/icons/home-192.png','/icons/home-512.png','/icons/home-maskable-512.png','/mobile-shell.js','/entry-garden.svg','/entry-garden.webp','/entry-logo.svg']);
const same=(a:string,b:string)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
function cookie(value:string,age:number){return NAME+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict';}
function page(message='',status=200,res:ServerResponse){
 res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
 res.end(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#203b33"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/icons/home-180.png"><title>SimOurHome</title><style>*{box-sizing:border-box}
html{color-scheme:dark;background:#152b23}
body{margin:0;min-height:100vh;min-height:100dvh;background:linear-gradient(180deg,#0b201a08,#0b201a20),url('/entry-garden.webp') center 50%/cover no-repeat,url('/entry-garden.svg') center 50%/cover no-repeat,#19352b;color:#fff4db;font:16px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;padding:max(18px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
main{margin:auto;width:min(100%,350px);background:linear-gradient(150deg,#182a22e6,#101f1ae6 72%,#2d3628e6);border:1px solid #d6ae6e;border-radius:27px;padding:23px 20px 19px;box-shadow:0 18px 54px #07181385,inset 0 1px 0 #f7e3ab6b}
header{text-align:center;margin:0 0 22px}
header img{width:112px;height:79px;object-fit:contain}
h1{font:500 clamp(34px,10.5vw,46px)/1.08 Georgia,serif;letter-spacing:-.045em;margin:7px 0 6px;white-space:nowrap;color:#fff4db}
h1 span{color:#f4d18e}
.tagline{font-size:15px;line-height:1.4;margin:0;color:#ead6b2}
form{display:grid;gap:9px}
label{display:flex;gap:8px;align-items:center;color:#f4e5c8;font-size:14px;font-weight:650}
svg{width:21px;height:21px;flex:none;color:#edc98a}
select,input,button{display:block;width:100%;margin:0 0 8px;min-height:50px;border:1px solid #c6ad7c;border-radius:13px;padding:12px 14px;font:inherit}
select,input{background:#12251ee8;color:#fff3dc;outline-offset:3px}
select{appearance:auto}
button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:55px;margin:7px 0 0;background:linear-gradient(165deg,#fff1c9,#efc477 48%,#c88a42);border-color:#ffe6ae;color:#213629;font-weight:800;font-size:18px;box-shadow:0 5px 16px #0a171680,inset 0 1px 0 #fff8df;cursor:pointer}
button svg{width:24px;height:24px;color:inherit}
:focus-visible{outline:2px solid #ffe2a6;outline-offset:3px}
.status{color:#ffcfb2;font-size:13px;line-height:1.4;margin:9px 0 0;overflow-wrap:anywhere}
.status:empty{display:none}
.notice{display:flex;align-items:flex-start;justify-content:center;gap:10px;color:#e6dcc3;font-size:13px;line-height:1.45;margin:17px 0 0}
.notice svg{margin-top:2px}
@media(max-height:620px){main{padding:16px 16px 14px}header{margin-bottom:14px}header img{width:85px;height:60px}body{background-attachment:scroll} .notice{margin-top:12px}}</style></head><body><main><header><img src="/entry-logo.svg" alt=""><h1><span>Sim</span>OurHome</h1><p class="tagline">Наш дом. Наша жизнь.</p></header><form method="post" action="/admission/login"><label for="role"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" fill="currentColor" fill-opacity=".12"/></svg>Персонаж</label><select name="role" id="role"><option value="vlad">Влад</option><option value="alina">Алина</option></select><label for="code"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M5.5 16a3.5 3.5 0 0 1 7 0M15 10h3M15 14h3"/></svg>Личный код персонажа</label><input id="code" name="code" type="password" minlength="12" maxlength="48" autocomplete="off" required><button type="submit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-6h4v6"/><path d="M15 5V3h3v5"/></svg>Войти домой</button></form><p class="status" role="status">${message}</p><p class="notice"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z" fill="currentColor" fill-opacity=".12"/><path d="m8 12 3 3 5-6"/></svg><span>На этом устройстве вход сохраняется до 30 дней.</span></p></main></body></html>`);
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
