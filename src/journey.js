// Сведения об активности не содержат записей голоса и текстов ответов.
function readJourney(raw={}){
 const integers=o=>Object.fromEntries(Object.entries(o||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>=0));
 const goodMap=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 return {
  gameTopic:TOPICS.some(t=>t.id===raw?.gameTopic)?raw.gameTopic:'mix',
  recentCards:Object.fromEntries(Object.entries(raw?.recentCards||{}).filter(([id,a])=>(id==='mix'||TOPICS.some(t=>t.id===id))&&Array.isArray(a)).map(([id,a])=>[id,a.filter(w=>WORDS.has(w)).slice(-30)])),
  coins:Number.isSafeInteger(raw?.coins)&&raw.coins>=0?raw.coins:0,
  bought:Array.isArray(raw?.bought)?raw.bought.filter(k=>shop.some(s=>s[1]===k)):[],
  worn:goodMap(raw?.worn),place:places.some(p=>p[0]===raw?.place)?raw.place:'home',
  wins:integers(raw?.wins),dialogues:integers(raw?.dialogues),awards:integers(raw?.awards),
  days:goodMap(raw?.days),skills:goodMap(raw?.skills),badges:integers(raw?.badges)
 };
}
function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function logActivity(type,value=1){
 const days=state.journey.days,day=days[dateKey()]||={};
 day[type]=(day[type]||0)+value;
 if(Object.keys(days).length>366)delete days[Object.keys(days).sort()[0]];
}
let previousTouch=0;
function trackTime(){
 const active=!document.hidden&&!$('settings-dialog').open&&(view==='session'||game||conversation||tab==='dictionary'&&activeWord||view==='module'||view==='own-family'||tab==='songs'&&$('song-player')&&!$('song-player').paused);
 const t=now();
 if(previousTouch&&t>previousTouch&&t-previousTouch<90000)logActivity('ms',t-previousTouch);
 previousTouch=active?t:0;
}
function watchStudy(){
 for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,trackTime,true);
 document.addEventListener('visibilitychange',()=>{previousTouch=0;save();});
 window.addEventListener('pagehide',()=>{leaveLine();save();});
}
const beRules={
 I:['am','I am — так говорю о себе.',['at the zoo','in the garden','a pupil','ready','hungry','on the bus']],
 you:['are','С you ставь are, даже когда говоришь с одним другом.',['at home','kind','my friend','tall','in the park','late']],
 he:['is','He — это он. Говорим he is.',['at the lake','my cousin','in the garden','a dancer','happy today','eight now']],
 she:['is','She — это она. Говорим she is.',['in the kitchen','my aunt','a good friend','at the zoo','tired today','a singer']],
 it:['is','Для одного предмета или животного подходит it is.',['a toy','a red kite','under the desk','a small frog','on my bed','my bag']],
 we:['are','We значит мы. Говорим we are.',['at the lake','a team','in the car','sisters','ready now','at the shop']],
 they:['are','They значит они. Говорим they are.',['on the bus','my grandparents','at the lake','new here','good friends','in the kitchen']]
};
function registerExtraPractice(){
 for(const [key,[answer,rule,lines]] of Object.entries(beRules)){
  const name=key[0].toUpperCase()+key.slice(1);
  lines.forEach((text,i)=>{
   const id='focus-'+key+'-'+i,complete=name+' '+answer+' '+text+'.';
   TASKS.set(id,{id,moduleId:'be',checkOnly:true,prompt:'Выбери форму глагола.',kind:'choice',stimulus:name+' ___ '+text+'.',
    choices:['am','is','are'].map(text=>({text,lang:'en'})),correct:['am','is','are'].indexOf(answer),complete,explanation:rule+' '+complete});
  });
 }
}
function skillKey(q){
 if(q.wordMode)return 'word:'+q.word;
 const m=MODULES.get(q.moduleId);
 if(m?.section==='to-be'&&!['be-question','be-answer','be-wh','be-short'].includes(m.id)){
  const found=/^(I|He|She|It|We|You|They) (?:___|am\b|is\b|are\b)/i.exec(q.stimulus||q.complete||'');
  if(found)return 'be:'+ (found[1].toLowerCase()==='i'?'I':found[1].toLowerCase());
 }
 return q.moduleId;
}
function rememberSkill(q,success){
 if(q.manual)return;
 const key=skillKey(q);
 const s=state.journey.skills[key]||={wrong:0,run:0,recent:[]};
 if(q.id)s.recent=[q.id,...s.recent.filter(x=>x!==q.id)].slice(0,6);
 if(success){if(++s.run>=3)s.wrong=0;}
 else{s.wrong=Math.min(s.wrong+1,9);s.run=0;}
 s.at=now();
}
function skillInfo(key){
 if(key.startsWith('be:')){
  const p=key.slice(3),rule=beRules[p];if(!rule)return;
  return {title:p+' '+rule[0],rule:rule[1],items:rule[2].map((_,i)=>TASKS.get('focus-'+p+'-'+i))};
 }
 if(key.startsWith('word:')){
  const w=WORDS.get(key.slice(5));if(!w)return;
  return {title:w.en,rule:w.en+' — '+w.ru+'. '+w.example,items:['listen','read','letters','write'].map(mode=>wordTask(w,mode))};
 }
 const m=MODULES.get(key);if(!m||m.adventure)return;
 return {title:m.title,rule:m.rules[0],items:m.tasks.filter(q=>!q.manual)};
}
function difficulties(min=3){
 return Object.entries(state.journey.skills).filter(([,s])=>s?.wrong>=min&&s.run<3)
  .sort((a,b)=>b[1].wrong-a[1].wrong||b[1].at-a[1].at)
  .map(([key,s])=>({key,s,...skillInfo(key)})).filter(a=>a.items?.length);
}
function freshExamples(d){
 const rank=q=>d.s.recent.includes(q.id)?10-d.s.recent.indexOf(q.id):state.review[q.id]?1:0;
 return shuffled(d.items).sort((a,b)=>rank(a)-rank(b)).slice(0,3);
}
function focusCards(limit){
 const list=difficulties().slice(0,limit);
 if(!list.length)return '';
 return `<section class="focus-box"><h2>Разберём вместе</h2>${list.map(d=>`<article><strong>${mixed(d.title)}</strong><p>${mixed(d.rule)}</p><button class="secondary" data-focus="${esc(d.key)}">Закрепить · ${Math.min(3,d.items.length)} упр.</button></article>`).join('')}</section>`;
}
function startFocus(key){
 const d=difficulties(1).find(d=>d.key===key);if(!d)return;
 if(state.practice?.skill===key){resumePractice();return;}
 const run=makeRun(freshExamples(d),'review','review');run.skill=key;
 if(replacePractice(run))resumePractice();
}
function learnedWords(){
 return VOCAB.filter(w=>{
  const ok=mode=>state.review[wordKey(mode,w.en)]?.streak>0;
  return ok('listen')&&ok('read')&&(ok('write')||ok('letters'));
 });
}
function dashboard(){
 const days=state.journey.days,learned=learnedWords(),difficult=difficulties(1);
 const offset=n=>{const d=new Date();d.setDate(d.getDate()+n);return d;};
 const weeks=[3,2,1,0].map(n=>{
  const start=-n*7-((new Date().getDay()+6)%7);
  const items=Array.from({length:7},(_,i)=>offset(start+i));
  const sum=k=>items.reduce((a,d)=>a+(days[dateKey(d)]?.[k]||0),0);
  return {items,sum};
 });
 const format=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'numeric'});
 const duration=ms=>ms<60000?(ms?'менее минуты':'—'):Math.round(ms/60000)+' мин';
 const focus=difficult[0],w=weeks[3];
 const plan=focus?`Начните с «${mixed(focus.title)}». ${mixed(focus.rule)} После трёх самостоятельных успехов подряд рекомендация исчезнет.`:
 `Продолжайте «${mixed(recommend().title)}». Потренируйте слова по теме «${esc(TOPICS.find(t=>t.id===state.plan.topic).title)}» и пройдите проверку недели.`;
 return `<section class="dashboard"><h3>Как идут занятия</h3><p>На этой неделе · ${duration(w.sum('ms'))} · выполнено заданий — ${w.sum('done')} · реплик — ${w.sum('talk')} · игр — ${w.sum('games')}</p>
 <div class="calendar">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>`<b>${x}</b>`).join('')}
 ${weeks.flatMap(x=>x.items).map(d=>{
  const day=days[dateKey(d)]||{},count=(day.done||0)+(day.game||0)+(day.talk||0);
  return `<button type="button" class="${count||day.ms?'active-day':''}" data-day="${dateKey(d)}" ${d>new Date()?'disabled':''} aria-label="${format(d)}">${d.getDate()}</button>`;
 }).join('')}</div><p id="day-summary" role="status">Нажмите на дату для подробностей.</p>
 <h3>По неделям</h3>${weeks.map(({items,sum})=>`<div class="week-stat"><small>${format(items[0])}–${format(items[6])}</small><span>${duration(sum('ms'))}</span><b>${sum('tries')?sum('right')+' / '+sum('tries')+' · '+Math.round(100*sum('right')/sum('tries'))+'%':'—'}</b></div>`).join('')}
 <p class="muted">Справа — верные первые ответы без подсказок в заданиях и проверках. Время примерное, между действиями с перерывами до 90 секунд. Статистика собирается с обновления.</p>
 <details><summary>Закреплено слов · ${learned.length} из ${VOCAB.length}</summary><p>Слово засчитывается после успешного слушания, перевода и сборки по буквам или диктанта.</p>${TOPICS.map(t=>{const rows=learned.filter(w=>w.topic===t.id);return rows.length?`<p><b>${esc(t.title)}</b> · ${rows.map(w=>esc(w.en)).join(', ')}</p>`:'';}).join('')}</details>
 <h3>Что повторить</h3>${difficult.slice(0,5).map(d=>`<details><summary>${mixed(d.title)} · затруднений — ${d.s.wrong}</summary><p>${mixed(d.rule)}</p></details>`).join('')||'<p>Пока нет отмеченных трудностей.</p>'}
 <h3>На следующую неделю</h3><p>${plan}</p></section>`;
}
function bindDashboard(){
 document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{
  const d=state.journey.days[b.dataset.day]||{};
  $('day-summary').textContent=b.dataset.day.split('-').reverse().join('.')+' · '+Math.round((d.ms||0)/1000)+' сек. · заданий — '+(d.done||0)+' · игр — '+(d.games||0)+' · реплик — '+(d.talk||0);
 });
}
