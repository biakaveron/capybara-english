const defaultPlan={topic:'family',main:'to-be',extra:'pronouns',level:'basic'};
function schoolSummary(){
 const p=state.plan;
 const main=p.main==='auto'?'По порядку курса':planOptions().find(m=>m.id===p.main).title;
 const extra=MODULES.get(p.extra)?.title;
 return `<div class="side-card"><h3>Сейчас в школе</h3><p>${mixed(main)}</p>${extra?'<p>'+mixed(extra)+'</p>':''}<p>${esc(TOPICS.find(t=>t.id===p.topic).title)}</p><button class="text-button" id="edit-school">Выбрать темы</button></div>`;
}
function planOptions(){
 return [{id:'to-be',title:'Глагол to be'},...CURRICULUM.modules.filter(m=>!m.practiceOnly&&m.section!=='to-be')];
}
function readPlan(p){
 return {
  topic:TOPICS.some(t=>t.id===p?.topic)?p.topic:defaultPlan.topic,
  main:planOptions().some(m=>m.id===p?.main)||p?.main==='auto'?p.main:defaultPlan.main,
  extra:p?.extra==='none'||MODULES.get(p?.extra)?.assessmentTasks?.length?p.extra:defaultPlan.extra,
  level:['basic','questions','all'].includes(p?.level)?p.level:defaultPlan.level
 };
}
function planModules(){
 const p=state.plan;
 if(p.main==='auto')return [];
 if(p.main!=='to-be')return [MODULES.get(p.main)];
 return CURRICULUM.modules.filter(m=>m.section==='to-be').slice(0,{basic:5,questions:9,all:10}[p.level]);
}
function schoolFocus(){
 const list=planModules();
 return list.find(m=>moduleCount(m.id)<m.tasks.length)||list.slice().sort((a,b)=>(latest(a.id)?.score||0)-(latest(b.id)?.score||0))[0];
}
function scheduledWords(count,test){
 const pool=VOCAB.filter(w=>w.topic===state.plan.topic);
 const modes=test?['listen','read','write','letters']:['listen','read','letters'];
 const used=new Set();
 return modes.slice(0,count).map((mode,i)=>{
  const candidates=shuffled(pool.filter(w=>!used.has(w.en)));
  const seen=w=>state.words.includes(w.en)||Object.keys(wordModes).some(k=>state.review[wordKey(k,w.en)]);
  const priority=w=>test?(seen(w)?0:1):wordPriority(w,mode);
  const w=candidates.sort((a,b)=>priority(a)-priority(b))[0];used.add(w.en);
  return wordTask(w,mode,!!(i%2&&Math.random()<.5));
 });
}
function schoolItems(test=false){
 const p=state.plan,focus=recommend();
 const primary=planModules();
 const practiced=primary.filter(m=>moduleCount(m.id)>0);
 const core=test&&practiced.length?practiced:[test&&focus.practiceOnly?MODULES.get('be'):focus];
 const family=p.topic==='family'?['family-find','family-roles','family-story'].map(id=>MODULES.get(id)):[];
 const extra=MODULES.get(p.extra);
 const items=[],previous=new Set(state.tests.weekly?.history[0]?.items?.map(q=>q.id));
 function add(q){if(q&&!q.manual&&!items.some(x=>x.id===q.id))items.push(q);}
 function take(modules,n){
  const pool=shuffled(modules.flatMap(m=>test?m.assessmentTasks:m.tasks));
  const rank=q=>test?Number(previous.has(q.id)):Number(!!state.training[q.moduleId]?.done[q.id]);
  for(const q of pool.sort((a,b)=>rank(a)-rank(b))){
   if(!n)break;
   if(!items.some(x=>x.id===q.id)){add(q);n--;}
  }
 }
 if(!test){
  const scope=new Set([focus.id,p.extra,'words-'+p.topic,...family.map(m=>m.id)]);
  if(p.main==='to-be')scope.add('be');
  const difficult=difficulties().find(d=>scope.has(d.items[0].moduleId));
  if(difficult)freshExamples(difficult).slice(0,2).forEach(add);
  dueTasks().filter(q=>scope.has(q.moduleId)&&!q.manual).slice(0,2-items.length).forEach(add);
 }
 scheduledWords(test?4:3,test).forEach(add);
 if(family.length){
  const studied=family.filter(m=>moduleCount(m.id)>0);
  take(test&&studied.length?studied:family,test?2:1);
 }
 if(extra&&extra!==focus)take([extra],test?2:1);
 if(test&&core.length>1){
  for(const m of shuffled(core)){
   if(items.length>=12)break;
   take([m],1);
  }
 }
 take(core,(test?12:10)-items.length);
 return test?shuffled(items):items;
}
function weeklyStart(){
 const t=testing('weekly');
 if(!t.active)t.active=makeRun(schoolItems(true),'test','weekly');
 stopSpeech();resultTarget='weekly';activeModule=activeSection=null;tab='today';view='session';save();render();
}
function weekCard(){
 const t=testing('weekly'),last=t.history[0];
 const due=!last||now()-last.finishedAt>=7*86400000;
 const line=t.active?`Сохранено ответов — ${t.active.answers.length} из ${t.active.items.length}.`:last?`Последний результат — ${last.score} из ${last.total}. ${due?'Пора проверить себя снова.':'Следующая проверка с '+new Date(last.finishedAt+7*86400000).toLocaleDateString('ru-RU')+'.'}`:'12 заданий по школьным темам без подсказок. Можно пройти в конце недели.';
 return `<section class="week-card"><h3>Проверка недели</h3><p>${line}</p><div class="button-row"><button id="week-start" class="secondary">${t.active?'Продолжить проверку':due?'Проверить себя':'Пройти ещё раз'}</button>${last?'<button class="text-button" data-result="weekly">Посмотреть разбор</button>':''}</div></section>`;
}
function weeklyGroups(r){
 const groups=new Map();
 for(const [i,q] of r.items.entries()){
  const name=q.wordMode?wordModes[q.wordMode]:MODULES.get(q.moduleId).title;
  if(!groups.has(name))groups.set(name,{right:0,n:0});
  const g=groups.get(name);g.n++;if(r.answers[i].correct)g.right++;
 }
 return `<div class="skill-results">${[...groups].map(([name,g])=>`<div><span>${mixed(name)}</span><strong>${g.right} / ${g.n} · ${g.right===g.n?'Верно':'Повторить'}</strong></div>`).join('')}</div>`;
}
function schoolSettings(){
 const p=state.plan;
 const select=(key,label,list)=>`<label>${label}<select id="plan-${key}">${list.map(o=>`<option value="${esc(o.id)}" ${p[key]===o.id?'selected':''}>${esc(o.title)}</option>`).join('')}</select></label>`;
 const last=state.tests.weekly?.history[0];
 return `<section class="school-settings"><h3>Сейчас в школе</h3><p>Настройки действуют со следующего занятия. Начатые задания сохраняются.</p><div class="school-form">
 ${select('topic','Словарь',TOPICS)}
 ${select('main','Основная тема',[...planOptions(),{id:'auto',title:'По порядку курса'}])}
 ${select('extra','Дополнительно',[{id:'none',title:'Без дополнительной темы'},...CURRICULUM.modules.filter(m=>!m.practiceOnly)])}
 ${select('level','Уровень to be',[{id:'basic',title:'Утверждения и описание'},{id:'questions',title:'До вопросов и ответов'},{id:'all',title:'Все 10 уроков'}])}
 </div><button class="primary" type="button" id="save-plan">Сохранить темы</button><span id="plan-saved" role="status"></span></section>
 <h3>Проверка недели</h3>${last?weeklyGroups(last)+`<button class="parent-result" data-parent-result="weekly">Разбор и история · ${last.score} из ${last.total}</button>`:'<p>Здесь появятся результаты после первой проверки.</p>'}`;
}
function bindPlan(){
 const main=$('plan-main');
 main.onchange=()=>{$('plan-level').disabled=main.value!=='to-be';};main.onchange();
 $('save-plan').onclick=()=>{
  state.plan=readPlan(Object.fromEntries(Object.keys(defaultPlan).map(k=>[k,$('plan-'+k).value])));
  save();$('plan-saved').textContent=storageAvailable?' Темы сохранены':' Только до закрытия страницы';
  if(tab==='today'&&view==='home')render();
 };
}
