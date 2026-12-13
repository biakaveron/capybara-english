// Окно выбора используется и на главной, и в играх.
function pickTile(id,label,emoji,current,sub=''){
 return `<button type="button" class="pick-tile" data-pick="${esc(id)}" aria-pressed="${id===current}">${emoji?`<span aria-hidden="true">${emoji}</span>`:''}<b>${mixed(label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
}
function showPicker(title,body,choose,note=''){
 const dlg=$('topic-picker');
 dlg.innerHTML=`<div class="picker-head"><h2 id="pick-title">${mixed(title)}</h2><button class="icon-button" id="close-picker" aria-label="Закрыть">${icon('x')}</button></div>${note?`<p class="muted">${esc(note)}</p>`:''}<div class="picker-grid">${body}</div>`;
 $('close-picker').onclick=()=>dlg.close();
 dlg.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>choose(b.dataset.pick,dlg));
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
function pickWords(forGame,replay=''){
 const current=forGame?state.journey.gameTopic:state.plan.topic;
 const tiles=TOPICS.map(t=>pickTile(t.id,t.title,TOPIC_ICONS[t.id],current)).join('');
 showPicker(forGame?'Выбери тему игры':'Какие слова повторим?',
  (forGame?pickTile('mix','Вперемешку','🎲',current):'')+tiles,
  (id,dlg)=>{
   dlg.close();
   if(forGame){
    if(game&&id===current)return;
    state.journey.gameTopic=id;
    stopSpeech();
    if(game||replay){beginGame(replay||game.id);return;}
   }else state.plan.topic=id;
   render();
  },forGame?(game?'Если сменить тему, игра начнётся заново.':'Эта тема будет во всех пяти играх со словами.'):'Тема для короткого занятия и проверки недели. Начатые задания сохранятся.');
}
const levelNames={basic:'Первые 5 уроков',questions:'До вопросов и ответов',all:'Все 10 уроков'};
function pickLesson(key){
 const main=key==='main',current=state.plan[key];
 const first=main?pickTile('auto','Выбери за меня','✨',current):pickTile('none','Без второго урока','➖',current);
 const sections=CURRICULUM.sections.map(s=>{
  const lessons=CURRICULUM.modules.filter(m=>m.section===s.id&&!m.practiceOnly);
  if(!lessons.length)return '';
  return pickTile('section:'+s.id,s.title,s.icon,'',lessons.some(m=>m.id===current)||current===s.id?'Сейчас выбрано':'');
 }).join('');
 const title=main?'Выбери урок':'Что ещё повторим?';
 showPicker(title,first+sections,(id,dlg)=>{
  if(id.startsWith('section:')){
   const section=CURRICULUM.sections.find(s=>s.id===id.slice(8));
   const lessons=CURRICULUM.modules.filter(m=>m.section===section.id&&!m.practiceOnly);
   const levels=main&&section.id==='to-be'?Object.entries(levelNames).map(([v,label])=>pickTile('level:'+v,label,'📚',current==='to-be'?'level:'+state.plan.level:'')).join(''):'';
   const cards=lessons.map(m=>pickTile(m.id,m.title,'',current,moduleCount(m.id)+' / '+m.tasks.length)).join('');
   showPicker(section.title,pickTile('back','Все разделы','←','')+levels+cards,(choice,d)=>{
    if(choice==='back'){pickLesson(key);return;}
    if(choice.startsWith('level:')){state.plan.main='to-be';state.plan.level=choice.slice(6);}
    else state.plan[key]=choice;
    if(state.plan.extra===state.plan.main)state.plan.extra='none';
    d.close();render();
   },levels?'Выбери несколько уроков по порядку или один урок.':'');
   return;
  }
  state.plan[key]=id;dlg.close();render();
 });
}
function childPlan(){
 const p=state.plan,t=TOPICS.find(t=>t.id===p.topic);
 const lesson=p.main==='auto'?'Выбери за меня':p.main==='to-be'?'Глагол to be · '+levelNames[p.level]:MODULES.get(p.main).title;
 const choice=(key,label,value)=>`<button class="plan-choice" data-plan="${key}"><small>${label} <span aria-hidden="true">⌄</span></small><b>${mixed(value)}</b></button>`;
 return `<section class="child-plan"><h2>Мои темы</h2><div class="plan-row">${choice('topic','Слова',TOPIC_ICONS[p.topic]+' '+t.title)}${choice('main','Урок',lesson)}${choice('extra','Ещё один урок',MODULES.get(p.extra)?.title||'Добавить по желанию')}</div>
 <p class="muted">${state.practice?.mode==='daily'||state.tests.weekly?.active?'Начатые задания сохранятся. Выбранные темы попадут в следующее занятие и новую проверку.':'Выбери темы для короткого занятия и проверки недели.'}</p></section>`;
}
function bindChildPlan(){
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>b.dataset.plan==='topic'?pickWords(false):pickLesson(b.dataset.plan));
}
function overallProgress(){
 const all=CURRICULUM.modules;
 const finished=all.filter(m=>moduleCount(m.id)>=m.tasks.length).length;
 const practiced=all.reduce((total,m)=>total+moduleCount(m.id),0);
 const total=all.reduce((n,m)=>n+m.tasks.length,0);
 const wins=Object.values(state.journey.wins).reduce((a,b)=>a+b,0);
 const learned=learnedWords();
 const lines=TOPICS.map(t=>{
  const words=VOCAB.filter(w=>w.topic===t.id);
  const known=learned.filter(w=>w.topic===t.id).length;
  return `<div class="week-stat"><span>${esc(t.title)}</span><b>${known} / ${words.length}</b></div>`;
 }).join('');
 return `<section class="overall"><h3>Общий прогресс</h3><div class="overview-grid">
  <div>Завершено блоков<b>${finished} / ${all.length}</b></div><div>Заданий в блоках<b>${practiced} / ${total}</b></div>
  <div>Закреплено слов<b>${learned.length} / ${VOCAB.length}</b></div><div>Сыграно игр<b>${wins}</b></div></div>
  <details><summary>Слова по темам</summary>${lines}</details></section>`;
}
