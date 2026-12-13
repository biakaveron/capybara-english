const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:800,height:1100}});
  const errors=[];
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
  p.setDefaultTimeout(6000);
  const target=process.argv[2]||path.resolve(__dirname,'../docs/index.html');
  await p.goto(target.startsWith('https://')?target:pathToFileURL(path.resolve(target)).href,{timeout:30000});
  const ev=fn=>p.evaluate(fn);
  const click=selector=>p.locator(selector).click();
  const pick=id=>click('[data-pick="'+id+'"]');
  const shot=async label=>{if(process.env.TOPIC_SHOTS)await p.screenshot({path:process.env.TOPIC_SHOTS+label+'.png'});};
  async function checkLayout(){
   for(const width of [360,1280,800]){
    await p.setViewportSize({width,height:1100});
    assert.ok(await ev(()=>document.documentElement.scrollWidth<=innerWidth&&(!$('topic-picker').open||$('topic-picker').scrollWidth<=$('topic-picker').clientWidth)),'width '+width);
   }
  }
  await checkLayout();await shot('today');
  await click('[data-plan="topic"]');await pick('animals');
  await click('[data-plan="main"]');await pick('section:to-be');await pick('be-age');
  await click('[data-plan="extra"]');await pick('none');
  await click('#daily-start');
  assert.ok(await ev(()=>state.practice.items.length===10&&state.practice.items.every(q=>['words-animals','be-age'].includes(q.moduleId))));
  const run=await ev(()=>state.practice.id);
  await click('[data-nav="today"]');await click('[data-plan="topic"]');await pick('sport');
  await click('[data-plan="main"]');await pick('section:to-be');await pick('level:questions');
  await click('[data-nav="games"]');await shot('games');
  await click('[data-play="memory"]');
  assert.equal(await ev(()=>new Set(game.cards.map(c=>c.w.topic)).size),5);
  await click('#game-theme');await checkLayout();await shot('picker');
  assert.equal(await p.locator('#topic-picker [data-pick]').count(),18);
  await pick('food');
  assert.ok(await ev(()=>game.cards.every(c=>c.w.topic==='food')));
  await click('[data-card="0"]');await shot('memory');
  await click('#game-theme');await pick('food');
  assert.equal(await ev(()=>game.shown.length),1);
  await p.reload({timeout:30000});await click('[data-nav="games"]');
  assert.deepEqual(await ev(()=>[state.journey.gameTopic,state.plan.topic,state.plan.main,state.plan.level,state.plan.extra,state.practice.id]),['food','sport','to-be','questions','none',run]);
  await click('#settings');await click('.parent-details>summary');
  await p.locator('.overall').scrollIntoViewIfNeeded();await shot('parent');
  assert.equal(await p.locator('.overall .week-stat').count(),17);
  assert.equal(await p.locator('#parent-content select,#parent-content [data-plan]').count(),0);
  await p.keyboard.press('Escape');
  await ev(()=>{
   const fail=(msg,id)=>{throw Error(msg+' '+id);};
   for(const {id} of TOPICS){
    const t=gameTopics[id];if(!t||t.group.length<5||t.riddles.length<5||t.snow.length<5)fail('content',id);
    if(!t.group.every(w=>WORDS.get(w)?.topic===id))fail('group',id);
    for(const [w,...clues] of t.riddles)if(WORDS.get(w)?.topic!==id||clues.length!==3)fail(w,id);
    for(const chain of t.snow){
     const [text,correct,pos,wrong,why,mid]=fixPhrase(chain);
     if(!chain.every((v,i)=>!i||v.startsWith(chain[i-1]+' '))||!MODULES.has(mid)||!why||new Set([...wrong,correct]).size!==3||!wrong.includes(text.split(' ')[pos]))fail('invalid '+text,id);
    }
    const covered=new Set();
    for(let i=0;i<25;i++){
     const cards=memoryPairs(id),pairs=cards.filter(c=>c.en).map(c=>c.w);
     if(cards.length!==10||new Set(pairs.map(w=>w.ru)).size!==5||pairs.some(w=>w.topic!==id)||closeMeanings.some(group=>pairs.filter(w=>group.includes(w.en)).length>1))fail('ambiguous pair',id);
     pairs.forEach(w=>covered.add(w.en));
    }
    if(covered.size!==VOCAB.filter(w=>w.topic===id).length)fail('coverage',id);
    state.journey.gameTopic=id;
    for(const kind of ['memory','fix','snow','detective','odd']){
     navigate('games');beginGame(kind);
     if(kind==='memory')continue;
     for(const row of game.rows){
      if(kind==='odd'&&(new Set(row.slice(0,4)).size!==4||!row.slice(0,3).every(w=>WORDS.get(w).topic===id)||WORDS.get(row[3]).topic===id))fail('odd',id);
      if(kind==='detective'&&(new Set(row.slice(0,3)).size!==3||!row.slice(0,3).every(w=>WORDS.get(w).topic===id)))fail('detective',id);
     }
    }
   }
   for(const m of CURRICULUM.modules.filter(m=>!m.practiceOnly)){
    state.plan.main=m.id;
    if(schoolItems().length!==10||schoolItems(true).length!==12)fail('lesson length',m.id);
   }
  });
  assert.deepEqual(errors,[]);
  console.log('PASS 17 topics, 330 memory words, mixed games, lesson choice, persistence, unfinished lesson, parent summary',target);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
