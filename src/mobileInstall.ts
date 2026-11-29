/** Installation is optional and cannot delay or prevent normal game startup.
 * The service worker never owns saves, authentication or game assets. */
export function registerMobileShell():void{
 if(typeof window==='undefined'||!window.isSecureContext||!('serviceWorker' in navigator))return;
 void navigator.serviceWorker.register('/mobile-shell.js',{scope:'/',updateViaCache:'none'})
   .catch(error=>console.warn('Optional mobile shell unavailable:',error));
}
