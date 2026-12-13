'use strict';
const CACHE = 'school-bag-assets-v27';
const FILES = ['index.html','style.css?v=27','app.js?v=27','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','assets/backpack.svg','assets/pencil.svg','assets/pen.svg','assets/book-open.svg','assets/eye.svg','assets/hand.svg','assets/heart.svg','assets/volume-2.svg','assets/check.svg','assets/arrow-right.svg','assets/rotate-ccw.svg','assets/settings-2.svg','assets/star.svg','assets/x.svg','assets/download.svg','assets/desk.svg','assets/capybara.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);const root=new URL('./',self.location.href);for(const file of FILES){const request=new Request(new URL(file,root),{cache:'reload'});const response=await fetch(request);if(!response.ok||response.redirected||response.url&&new URL(response.url).origin!==root.origin)throw new Error('Asset could not be cached');await cache.put(request,response);}await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('school-bag-assets-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})()));
// У видео свой кеш. Он переживает смену версии уроков.
const MEDIA = 'capybara-song-files';
const root = new URL('./',self.location.href);
async function playMedia(request,url){
 const hash=url.searchParams.get('clip');
 url.search='';
 let cached;
 try{cached=await caches.match(url.href,{cacheName:MEDIA});}catch{}
 if(!cached||cached.headers.get('X-Clip-Hash')!==hash)return fetch(request);
 const range=request.headers.get('Range');
 if(!range)return cached;
 // Плеер запрашивает части MP4 при запуске и перемотке.
 const size=Number(cached.headers.get('Content-Length'));
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
 if(!match||(!match[1]&&!match[2]))return cached;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
 if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const headers=new Headers(cached.headers);
 headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
 headers.set('Content-Length',String(end-start+1));
 const blob=await cached.blob();
 return new Response(blob.slice(start,end+1,headers.get('Content-Type')),{status:206,headers});
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==root.origin)return;
 if(url.pathname.startsWith(root.pathname+'media/')&&url.searchParams.has('clip')){
  event.respondWith(playMedia(request,url));return;
 }
 if(request.mode==='navigate'){
  if(url.pathname!==root.pathname&&url.pathname!==root.pathname+'index.html')return;
  event.respondWith((async()=>{
   try{const response=await fetch(request);if(response.ok)return response;}catch{}
   return await caches.match(new URL('index.html',root).href,{cacheName:CACHE})||
    new Response('Для первой загрузки занятия нужен интернет.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());return;
 }
 if(FILES.some(file=>new URL(file,root).pathname===url.pathname)){
  event.respondWith(caches.match(request,{cacheName:CACHE}).then(cached=>cached||fetch(request)));
 }
});
