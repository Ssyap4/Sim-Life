// The household is server-authoritative. Never cache game HTML, credentials,
// assets, media, health responses, or snapshots here. Only a failed top-level
// home navigation receives this stateless, self-contained offline notice.
const offlinePage = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#203b33"><title>SimOurHome</title><style>html{background:#203b33;color:#fff4db;font:16px system-ui}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center}main{max-width:320px;padding:24px;text-align:center}h1{font:40px Georgia,serif;margin:0 0 24px}p{line-height:1.55;color:#e3e7dd}a{display:block;background:#e8c68b;color:#203b33;border-radius:14px;padding:15px;margin-top:24px;text-decoration:none;font-weight:700}</style></head><body><main><h1>SimOurHome</h1><p>Дом пока вне сети.</p><p>Для игры вдвоём нужно соединение с вашим сервером. Прогресс хранится на сервере.</p><a href="">Попробовать снова</a></main></body></html>';
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||request.mode!=='navigate'||url.origin!==self.location.origin||
    (url.pathname!=='/'&&url.pathname!=='/index.html'))return;
  event.respondWith(fetch(request).catch(()=>new Response(offlinePage,{status:503,headers:{
    'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'
  }})));
});
