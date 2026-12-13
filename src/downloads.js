// Каждый файл хранится целиком. В ключе нет номера версии уроков.
const CLIP_CACHE='capybara-song-files';
const builtInSongs=SONGS.every(song=>song.video.startsWith('data:'));
const filesBySong=SONGS.map(song=>Object.entries(song.files).map(([field,meta])=>({
 ...meta,field,title:song.title,url:song[field]
})));
const songFiles=filesBySong.flat();
const fileCaption={video:'с голосом',karaoke:'караоке',poster:'обложка'};
const downloads={saved:new Set(),old:new Set(),ready:false,error:'',notice:'',job:null,persistent:null,scan:0};
function songSource(song,field){
 if(builtInSongs||location.protocol==='file:')return song[field];
 return song[field]+'?clip='+song.files[field].hash;
}
const fileTotal=list=>list.reduce((sum,f)=>sum+f.bytes,0);
const missingFiles=list=>list.filter(f=>!downloads.saved.has(f.url));
const fileSize=n=>n<1000000?Math.ceil(n/1000)+' КБ':(n/1000000).toLocaleString('ru-RU',{maximumFractionDigits:1})+' МБ';
async function scanDownloads(){
 const scan=++downloads.scan;
 if(builtInSongs)return;
 if(!window.isSecureContext||!window.caches||!navigator.serviceWorker||!window.crypto?.subtle||location.protocol==='file:'){
  downloads.error='Для загрузки открой сайт в обычной вкладке Chrome через HTTPS.';return;
 }
 try{
  const cache=await caches.open(CLIP_CACHE),saved=new Set(),old=new Set();
  for(const f of songFiles){
   const res=await cache.match(f.url);
   if(res&&res.headers.get('X-Clip-Hash')===f.hash&&Number(res.headers.get('Content-Length'))===f.bytes)saved.add(f.url);
   else if(res)old.add(f.url);
  }
  const script=document.querySelector('script[src^="app.js"]');
  const ready=!!(navigator.serviceWorker.controller&&script&&await caches.match(script.src)&&await caches.match(new URL('index.html',document.baseURI)));
  const persistent=await navigator.storage?.persisted?.().catch(()=>null);
  if(scan!==downloads.scan)return;
  Object.assign(downloads,{saved,old,ready,persistent,error:''});
 }catch{
  if(scan===downloads.scan)downloads.error='Не удалось открыть хранилище браузера. Проверь разрешения сайта и свободное место.';
 }
}
function songDownloadStatus(){
 const info=$('song-offline'),open=$('manage-downloads');
 if(!info)return;
 const i=SONGS.findIndex(s=>s.id===activeSongId);
 const files=filesBySong[i]||[],missing=missingFiles(files);
 const other=SONGS.find((song,index)=>index!==i&&missingFiles(filesBySong[index]).length);
 const ready=!missing.length&&downloads.ready;
 info.textContent=builtInSongs?'Видео и караоке уже в этом файле.':downloads.error||
  (downloads.job?'Идёт загрузка. Оставь приложение открытым.':
  ready?'Песня сохранена. Можно смотреть без сети.'+(other?' Ещё можно скачать «'+other.title+'».':''):
  'Скачай песню вместе с караоке, чтобы смотреть без сети.');
 open.hidden=builtInSongs;
 open.onclick=()=>{$('settings').click();$('downloads').scrollIntoView({block:'start'});};
 if(!downloads.job&&!builtInSongs){
  open.innerHTML=icon('download')+(missing.length||other?'Скачать в настройках':'Мои загрузки');
 }
}
function paintDownloads(){
 const el=$('downloads'),d=downloads;
 songDownloadStatus();
 const heading='<h3 id="download-title">Без интернета</h3>';
 if(builtInSongs){el.innerHTML=heading+'<p>Уроки, словарь, видео и караоке уже встроены в этот файл.</p>';return;}
 if(d.error){el.innerHTML=heading+'<p>'+esc(d.error)+'</p><button class="secondary" id="check-storage">Проверить ещё раз</button>';$('check-storage').onclick=showDownloads;return;}
 const pending=missingFiles(songFiles),stored=songFiles.filter(f=>d.saved.has(f.url)||d.old.has(f.url));
 const busy=d.job,lock=busy||!d.ready?'disabled':'';
 el.innerHTML=heading+`<p class="offline-state">${d.ready?'✓ Уроки и словарь сохранены':'Ждём сохранения уроков и словаря. При первом открытии нужен интернет.'}</p>
 <div class="download-list">${SONGS.map((s,i)=>{
  const files=filesBySong[i],missing=missingFiles(files);
  const local=files.some(f=>d.saved.has(f.url)||d.old.has(f.url));
  const status=missing.length?(missing.length<files.length?'Осталось скачать · ':'')+fileSize(fileTotal(missing)):'✓ Сохранено · '+fileSize(fileTotal(files));
  return `<div class="download-item"><div><strong lang="en">${esc(s.title)}</strong><small>${s.karaoke?'С голосом и караоке':'С голосом'} · ${status}</small></div>
  <div class="download-actions">${missing.length?`<button class="secondary" data-fetch-song="${i}" ${lock}>${files.some(f=>d.old.has(f.url))?'Обновить':'Скачать'}</button>`:''}
  ${local?`<button class="text-button" data-erase-song="${i}" ${busy?'disabled':''}>Удалить</button>`:''}</div></div>`;
 }).join('')}</div>
 ${busy?`<div class="download-track"><p id="file-progress"></p><progress id="download-progress" max="100" value="0" aria-label="Загружено"></progress><p id="byte-progress"></p>
 <p class="muted">Оставь приложение открытым до завершения.</p><button class="secondary" id="cancel-download">Остановить</button></div>`:
 `<div class="button-row">${pending.length?`<button class="primary" id="download-all" ${lock}>${icon('download')}${stored.length?'Докачать всё':'Скачать всё'} · ${fileSize(fileTotal(pending))}</button>`:''}
 ${stored.length?'<button class="text-button" id="erase-all">Удалить все видео</button>':''}
 ${!d.ready?'<button class="text-button" id="check-storage">Проверить ещё раз</button>':''}</div>`}
 <p role="status" id="download-notice">${esc(d.notice||(!pending.length&&d.ready?'Всё готово для занятий без интернета.':''))}</p>
 <p class="muted">${d.persistent?'Браузер разрешил постоянное хранение.':'При нехватке места браузер может удалить загрузки.'} Видео хранятся на этом устройстве. Удаление видео не затрагивает прогресс.</p>`;
 if($('check-storage'))$('check-storage').onclick=showDownloads;
 if($('download-all'))$('download-all').onclick=()=>downloadSongs(songFiles);
 if($('erase-all'))$('erase-all').onclick=()=>eraseSongs(songFiles,'Удалить все скачанные видео и обложки?');
 el.querySelectorAll('[data-fetch-song]').forEach(b=>b.onclick=()=>downloadSongs(filesBySong[+b.dataset.fetchSong]));
 el.querySelectorAll('[data-erase-song]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.eraseSong;eraseSongs(filesBySong[i],'Удалить загруженные файлы песни «'+SONGS[i].title+'»?');
 });
 if(busy){
  paintProgress();
  $('cancel-download').onclick=()=>{busy.controller.abort();$('cancel-download').disabled=true;};
 }
}
function paintProgress(){
 const job=downloads.job;if(!job||!$('download-progress'))return;
 const percent=Math.min(99,Math.floor(100*job.received/job.total));
 $('download-progress').value=percent;
 $('file-progress').textContent=job.label;
 $('byte-progress').textContent=percent+'% · '+fileSize(job.received)+' из '+fileSize(job.total);
}
async function showDownloads(){
 if(downloads.job){paintDownloads();return;}
 await scanDownloads();paintDownloads();
}
async function downloadFile(f,job,cache){
 const {signal}=job.controller;
 job.label=f.title+' · '+fileCaption[f.field];paintProgress();
 const response=await fetch(f.url+'?save='+f.hash,{cache:'no-store',signal});
 if(response.status!==200||!response.body)throw Error('fetch');
 const data=new Uint8Array(f.bytes),reader=response.body.getReader();
 let offset=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(offset+value.length>data.length)throw Error('size');
   data.set(value,offset);offset+=value.length;job.received+=value.length;
   if(performance.now()-job.lastPaint>90){paintProgress();job.lastPaint=performance.now();}
  }
 }finally{reader.cancel().catch(()=>{});}
 if(offset!==f.bytes)throw Error('size');
 job.label='Проверяем файл · '+f.title;paintProgress();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==f.hash)throw Error('hash');
 if(signal.aborted)return;
 await cache.put(f.url,new Response(data,{headers:{
  'Content-Type':f.field==='poster'?'image/jpeg':'video/mp4',
  'Content-Length':String(f.bytes),'Accept-Ranges':'bytes','X-Clip-Hash':f.hash
 }}));
 downloads.saved.add(f.url);downloads.old.delete(f.url);paintDownloads();
}
async function downloadSongs(files){
 const d=downloads,pending=missingFiles(files);
 if(d.job||!pending.length||!d.ready)return;
 const job=d.job={total:fileTotal(pending),received:0,label:'Проверяем место на устройстве…',lastPaint:0,controller:new AbortController()};
 d.notice='';paintDownloads();
 try{
  if(!d.persistent&&navigator.storage?.persist)d.persistent=await navigator.storage.persist().catch(()=>false);
  const estimate=await navigator.storage?.estimate?.().catch(()=>null);
  if(estimate&&estimate.quota-estimate.usage<job.total)throw Error('space');
  const cache=await caches.open(CLIP_CACHE);
  for(const f of pending){
   if(job.controller.signal.aborted)break;
   await downloadFile(f,job,cache);
  }
  d.notice=job.controller.signal.aborted?'Загрузка остановлена. Готовые файлы сохранены.':'✓ Загружено 100%. Можно смотреть без сети.';
 }catch(e){
  d.notice=job.controller.signal.aborted?'Загрузка остановлена. Готовые файлы сохранены.':
   e.name==='QuotaExceededError'||e.message==='space'?'Недостаточно места. Освободи память устройства и повтори загрузку.':
   ['size','hash'].includes(e.message)?'Файл не прошёл проверку. Повтори загрузку позже.':'Не удалось скачать файл. Проверь интернет и попробуй снова. Готовые файлы сохранены.';
 }finally{
  await scanDownloads();d.job=null;paintDownloads();
  if(!$('settings-dialog').open)toast(d.notice);
  const player=$('song-player');if(player?.error)player.load();
 }
}
async function eraseSongs(files,question){
 if(downloads.job||!confirm(question))return;
 try{
  const cache=await caches.open(CLIP_CACHE);
  for(const f of files)await cache.delete(f.url);
  downloads.notice='Загрузки удалены. Учебный прогресс сохранён.';
 }catch{downloads.notice='Часть файлов не удалось удалить. Повтори удаление.';}
 await showDownloads();
}
function watchDownloads(){
 if(builtInSongs)return;
 const refresh=async()=>{
  if(downloads.job)return;
  await scanDownloads();songDownloadStatus();
  if($('settings-dialog').open)paintDownloads();
 };
 refresh();
 navigator.serviceWorker?.addEventListener('controllerchange',refresh);
 window.addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
}
