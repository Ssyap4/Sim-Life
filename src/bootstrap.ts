import {registerMobileShell} from './mobileInstall';
import {bootFailureKind} from './core/bootFailure';

// The production HTML links one complete stylesheet directly. If a WebView
// fails to attach it, retry using an explicit same-origin authenticated GET.
async function ensureStyle():Promise<void>{
 const link=document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="/assets/"]');
 if(!link||link.sheet)return;
 const url=new URL(link.href,location.href);
 if(url.origin!==location.origin)throw Error('CSS-ORIGIN');
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('CSS-HTTP-'+response.status);
  if(!/^text\/css(?:;|$)/i.test(response.headers.get('content-type')??''))throw Error('CSS-MIME');
  const css=await response.text();
  if(!css.trim())throw Error('CSS-EMPTY');
  if(!link.sheet){
   const style=document.createElement('style');style.textContent=css;document.head.append(style);
  }
 }catch(error){
  if(error instanceof Error&&/^CSS-(HTTP-\d{3}|MIME|EMPTY)$/.test(error.message))throw error;
  throw Error('CSS-NETWORK');
 }finally{clearTimeout(timeout);}
}
try { registerMobileShell(); } catch { /* Optional PWA feature. */ }
void ensureStyle().then(()=>import('./main')).catch(error=>{
  console.error(error);
  const app=document.querySelector('#app');
  if(!app)return;
  const kind=bootFailureKind(error);
  const browser=navigator.userAgent.match(/(?:Chrome|CriOS)\/(\d+)/)?.[1]??navigator.userAgent.match(/Version\/(\d+)/)?.[1]??'unknown';
  app.innerHTML='<div id="boot-cover" role="alert"><strong>SimOurHome</strong><p>Не удалось загрузить игру.</p><p id="boot-detail"></p><a href="/">Попробовать снова</a></div>';
  const detail=document.querySelector('#boot-detail');
  if(detail)detail.textContent='Диагностика: '+kind+' / браузер '+browser;
});
