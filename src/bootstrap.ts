import {registerMobileShell} from './mobileInstall';
import {bootFailureKind} from './core/bootFailure';

// Installation must never prevent the game from loading.
try { registerMobileShell(); } catch { /* Optional PWA feature. */ }
void import('./main').catch(error=>{
  console.error(error);
  const app=document.querySelector('#app');
  if(!app)return;
  const kind=bootFailureKind(error);
  const browser=navigator.userAgent.match(/(?:Chrome|CriOS|Version)\/(\d+)/)?.[1]??'unknown';
  app.innerHTML='<div id="boot-cover" role="alert"><strong>SimOurHome</strong><p>Не удалось загрузить игру.</p><p id="boot-detail"></p><a href="/">Попробовать снова</a></div>';
  const detail=document.querySelector('#boot-detail');
  if(detail)detail.textContent='Диагностика: '+kind+' / браузер '+browser;
});
