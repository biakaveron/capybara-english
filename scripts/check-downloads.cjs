// node scripts/check-downloads.cjs [https://.../] — в отдельном профиле Chromium.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const docs=path.resolve(__dirname,'../docs');
let failure='',requests=[];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),name=url.pathname.replace(/^\/capybara-english\//,'')||'index.html';
 const file=path.resolve(docs,name);
 if(!file.startsWith(docs+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.mp4':'video/mp4','.jpg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
 const size=fs.statSync(file).size;
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
 if(url.searchParams.has('save')){
  requests.push(name);
  if(failure==='interrupt'&&name.includes('karaoke')){res.writeHead(503).end();return;}
  if(failure==='bad'){res.end(Buffer.alloc(size));return;}
  if(failure==='wait'){res.write(Buffer.alloc(100000));return;}
 }
 res.setHeader('Content-Length',size);
 const stream=fs.createReadStream(file);
 stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
});
(async()=>{
 const online=process.argv[2];let browser;
 try{
  if(!online)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const site=online||'http://127.0.0.1:'+server.address().port+'/capybara-english/';
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:800,height:1100}});
  const errors=[];
  async function tab(){
   const page=await context.newPage();page.setDefaultTimeout(online?90000:12000);
   page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
   page.on('dialog',d=>d.accept());
   await page.goto(site);await page.waitForFunction(()=>downloads.ready);
   return page;
  }
  let p=await tab();
  const click=selector=>p.locator(selector).click();
  const ev=fn=>p.evaluate(fn);
  const idle=()=>p.waitForFunction(()=>!downloads.job&&document.querySelector('#download-notice')?.textContent);
  const count=()=>ev(()=>downloads.saved.size);
  await ev(()=>{state.journey.coins=37;state.words=['mother'];save();});
  await click('#settings');await p.locator('#download-all').waitFor();
  assert.equal(await count(),0);
  for(const width of [360,1280,800]){
   await p.setViewportSize({width,height:1100});
   assert.ok(await ev(()=>$('settings-dialog').scrollWidth<=$('settings-dialog').clientWidth));
  }
  if(process.env.DOWNLOAD_SHOT)await p.screenshot({path:process.env.DOWNLOAD_SHOT});
  if(!online){
   failure='wait';await click('#download-all');await p.waitForFunction(()=>downloads.job.received>0);
   await click('#cancel-download');await idle();assert.equal(await count(),0);
   failure='bad';await click('[data-fetch-song="0"]');await idle();assert.equal(await count(),0);
   assert.match(await p.innerText('#download-notice'),/не прошёл/);
   failure='interrupt';await click('#download-all');await idle();
   assert.equal(await count(),1);
   requests=[];failure='';await click('[data-fetch-song="0"]');await idle();
   assert.equal(await count(),3);assert.equal(requests.length,2);
   assert.ok(requests.every(n=>n.includes('karaoke')||n.endsWith('.jpg')));
   requests=[];
  }
  await click('#download-all');await idle();
  const status=await p.innerText('#downloads');
  assert.equal(await count(),6,status);
  if(!online)assert.ok(requests.length===3&&requests.every(n=>n.includes('jill')));
  console.log('Saved',await count(),'files. Closing page and disabling network.');
  await p.close();await context.setOffline(true);
  p=await tab();assert.equal(await count(),6);
  await click('[data-nav="songs"]');
  for(const song of ['ni-hao-china','jill-and-the-nutcracker']){
   await click('[data-song="'+song+'"]');
   for(const mode of ['original','karaoke']){
    await click('[data-song-mode="'+mode+'"]');
    await p.waitForFunction(()=>{const v=$('song-player');return v.readyState>=2&&!v.seeking;});
    if(mode==='karaoke')assert.ok(await ev(()=>Math.abs($('song-player').currentTime-60)<1));
    await ev(async()=>{
     const v=$('song-player');v.muted=true;v.currentTime=v.duration-7;await v.play();
    });
    await p.waitForFunction(()=>{const v=$('song-player');return !v.paused&&!v.seeking&&v.currentTime>v.duration-6.8;});
    await ev(()=>{const v=$('song-player');v.pause();v.currentTime=60;});
    await p.waitForFunction(()=>!$('song-player').seeking);
    console.log('Offline play and seek',song,mode);
   }
  }
  const ranges=await ev(async()=>{
   const out=[];
   for(const range of ['bytes=57-100','bytes=-32','bytes=999999999-']){
    const r=await fetch($('song-player').src,{headers:{Range:range}});
    out.push([r.status,(await r.arrayBuffer()).byteLength]);
   }
   return out;
  });
  assert.deepEqual(ranges,[[206,44],[206,32],[416,0]]);
  await click('#manage-downloads');await click('[data-erase-song="0"]');
  await p.waitForFunction(()=>downloads.saved.size===3);
  assert.ok(await ev(()=>filesBySong[1].every(f=>downloads.saved.has(f.url))));
  await click('#erase-all');await p.waitForFunction(()=>downloads.saved.size===0);
  await p.reload();await p.waitForFunction(()=>downloads.ready);
  assert.deepEqual(await ev(()=>[state.journey.coins,state.words,downloads.saved.size]),[37,['mother'],0]);
  assert.deepEqual(errors,[]);
  console.log('PASS offline media, range, removal, lessons and progress',site);
 }finally{
  await browser?.close();
  if(server.listening){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
