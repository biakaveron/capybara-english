const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 try{
 const page=await browser.newPage({viewport:{width:800,height:1100}});
 const errors=[];page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 page.on('dialog',d=>d.accept());page.setDefaultTimeout(4500);
 await page.addInitScript(()=>{
  window.answerDemo=(wrong=false)=>{
    const q=currentTask();
    if(q.kind==='choice')document.querySelector('[data-choice="'+((q.correct+Number(wrong))%q.choices.length)+'"]').click();
    else if(q.kind==='input'){const field=document.querySelector('#written-answer');field.value=wrong?'oops':q.acceptedText[0];field.dispatchEvent(new Event('input'));document.querySelector('#submit-answer').click();}
    else if(q.kind==='build'){
     for(const token of (wrong?[...q.answer].reverse():q.answer)){
      const el=[...document.querySelectorAll('#word-bank [data-token]')].find(e=>q.tokens[Number(e.dataset.token)]===token);el.click();
     }
     document.querySelector('#submit-answer').click();
    }else if(q.kind==='matching'){
     q.pairs.forEach((p,i)=>{document.querySelector('[data-match-left="'+i+'"]').click();document.querySelector('[data-match-right="'+i+'"]').click()});document.querySelector('#submit-answer').click();
    }else throw Error(q.kind);
    if(!solved)throw Error('Not solved: '+q.id);
  };
  window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
  Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices:()=>[{lang:'en-GB',voiceURI:'test'}],addEventListener(){},speak(u){window.lastSpeech=u.text;u.onstart?.();u.onend?.();}}});
  if(!localStorage.getItem('capybara-english-curriculum-v1'))localStorage.setItem('capybara-english-curriculum-v1',JSON.stringify({version:1,words:['mother'],training:{be:{done:{'be-01':{at:1234}}}}}));
 });
 const file=process.argv[2]||path.resolve(__dirname,'../docs/index.html');
 await page.goto(pathToFileURL(path.resolve(file)).href);
 const ev=fn=>page.evaluate(fn);
 const click=async sel=>page.locator(sel).first().click();

 const screen=async()=>{for(const width of [360,1280,800]){await page.setViewportSize({width,height:1100});assert.ok(await ev(()=>document.documentElement.scrollWidth<=innerWidth),'layout '+width)}};
 await screen();
 for(const id of ['games','speak','pet']){
  await page.evaluate(id=>navigate(id),id);await screen();
 }
 await ev(()=>{
  for(const [sentence,answer,pos,wrong,why,mid] of PLAY_DATA.fix){
   if(!wrong.includes(sentence.split(' ')[pos].replace(/[^a-z]/ig,''))||!MODULES.has(mid))throw Error(sentence);
  }
  for(const id of Object.keys(games)){
   navigate('games');beginGame(id);
   const button=(txt)=>[...document.querySelectorAll('.game-options button:not(:disabled)')].find(e=>e.textContent===txt).click();
   let limit=8;
   while(game&&limit-->0){
    const row=game.rows[game.steps[game.n]];
    if(id==='family')document.querySelector('[data-relative="'+row[0]+'"]').click();
    if(id==='fix'){document.querySelector('[data-fix="'+row[2]+'"]').click();button(row[1]);}
    if(id==='snow'){for(const line of row){$('snow-ready').click();line.split(' ').forEach(button);}}
    if(id==='memory')for(let i=0;i<game.cards.length;i++){
     if(game.cards[i].en){
      const other=game.cards.findIndex(c=>!c.en&&c.w===game.cards[i].w);
      document.querySelector('[data-card="'+i+'"]').click();document.querySelector('[data-card="'+other+'"]').click();
     }
    }
    if(id==='odd'||id==='detective')button(row[id==='odd'?3:0]);
    if($('game-next').hidden)throw Error(id+' not done');$('game-next').click();
   }
   if(!state.journey.wins[id])throw Error(id+' not recorded');
  }
  navigate('pet');
 });
 assert.equal(await ev(()=>state.journey.coins),18);
 await click('[data-shop="cap"]');await click('[data-shop="ball"]');await click('[data-shop="flowers"]');
 await page.reload();await click('#pet-go');
 assert.deepEqual(await ev(()=>[state.journey.coins,state.journey.worn.hat,state.journey.worn.toy,state.journey.worn.decor]),[7,'cap','ball','flowers']);
 await click('[data-shop="cap"]');await click('[data-shop="cap"]');assert.equal(await ev(()=>state.journey.coins),7);
 await click('[data-nav="speak"]');await click('[data-talk="0"]');await screen();
 await click('#record-line');await page.waitForFunction(()=>!!recording);await page.waitForTimeout(600);await click('#record-line');
 await page.waitForFunction(()=>!!voiceClip);await ev(()=>$('my-voice').play());await click('#talk-model');
 assert.equal(await ev(()=>lastSpeech),'My name is Lily.');await click('#delete-line');assert.equal(await ev(()=>voiceClip),'');
 await click('#record-line');await page.waitForFunction(()=>!!recording);await click('#talk-next');assert.ok(await ev(()=>!recording&&!voiceClip));
 await page.reload();await click('[data-nav="speak"]');await click('[data-talk="0"]');assert.equal(await ev(()=>conversation.n),1);
 await ev(()=>{for(let i=0;i<4;i++)$('talk-next').click();});
 assert.equal(await ev(()=>state.journey.coins),10);
 await ev(()=>{
  for(const m of CURRICULUM.modules.filter(m=>m.section==='grammar-by-steps')){
   for(const q of [...m.tasks,...m.assessmentTasks]){
    state.practice=makeRun([q],'module',m.id);view='session';render();answerDemo();
    if(!validSnapshot(currentTask()))throw Error(q.id);
   }
  }
  state.practice=null;navigate('pet');
 });
 await click('[data-place="beach"]');
 await ev(()=>{
  for(let i=0;i<3;i++){
   const q=MODULES.get('be').tasks.find(q=>q.stimulus.startsWith('He '));
   state.practice=makeRun([q],'module','be');view='session';render();
   document.querySelector('[data-choice="'+((currentTask().correct+1)%3)+'"]').click();
   answerDemo();state.practice=null;
  }
  navigate('review');
 });
 await click('[data-focus="be:he"]');
 assert.ok(await ev(()=>state.practice.items.length===3&&state.practice.items.every(q=>q.id.startsWith('focus-he'))));
 await page.reload();await click('#resume-practice');await ev(()=>{for(let i=0;i<3;i++){answerDemo();$('next-question').click();}});
 assert.ok(await ev(()=>!difficulties().some(d=>d.key==='be:he')));
 await click('#settings');await page.locator('.parent-details').evaluate(e=>e.open=true);
 await page.locator('.dashboard').scrollIntoViewIfNeeded();await click('.active-day');await screen();
 assert.ok(await ev(()=>state.journey.days[dateKey()].tries>250&&state.journey.days[dateKey()].games===6&&state.journey.days[dateKey()].talk===5));
 await page.keyboard.press('Escape');
 await ev(()=>{
   navigate('speak');document.querySelector('[data-talk="1"]').click();
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{throw new Error('denied');}});
 });
 await click('#record-line');assert.match(await page.locator('#mic-status').innerText(),/Нет доступа/);
 await click('#talk-model');assert.equal(await ev(()=>lastSpeech),'This is my grandma.');
 await click('#talk-next');assert.ok(await ev(()=>conversation.n===1&&!recording));
 await ev(()=>{
   const prompts=new Set();
   for(const d of PLAY_DATA.speak)for(const [q] of d.lines){
    if(prompts.has(q))throw Error('Repeated dialogue prompt: '+q);prompts.add(q);
   }
   for(const t of TOPICS){
    state.journey.gameTopic=t.id;navigate('games');beginGame('memory');
    if(game.cards.length!==10||new Set(game.cards.map(c=>c.w.ru)).size!==5||game.cards.some(c=>c.w.topic!==t.id))throw Error('Memory '+t.id);
   }
   for(const m of CURRICULUM.modules.filter(m=>m.section==='grammar-by-steps')){
    state.plan.main=m.id;state.plan.extra='none';
    if(schoolItems().length!==10||schoolItems(true).length!==12)throw Error('Daily/weekly '+m.id);
   }
   for(const id of ['fix','odd','snow','detective','family','memory']){
    navigate('games');beginGame(id);
   }
 });
 assert.deepEqual(errors,[]);
 console.log('PASS 6 games, virtual microphone and discard, 270 course exercises, focus review and dashboard, coins, shop, locations, reload, layout',file);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
