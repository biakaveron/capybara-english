const games={
 family:['🌳','Угадай родственника','Найди героя на дереве Лили.'],
 fix:['✏️','Исправь капибару','Найди ошибку и замени одно слово.'],
 snow:['☃️','Снежный ком','Запомни фразу и сделай её длиннее.'],
 memory:['🃏','Мемори','Открой пары слов и картинок.'],
 detective:['🔎','Детектив','Отгадай слово по трём подсказкам.'],
 odd:['🧩','Лишнее слово','Какое слово не подходит к остальным?']
};
const familyRiddles=[
 ['Max',"I am Lily's brother. I am six."],['Ben',"I am Kate's son. Lily is my cousin."],
 ['Sarah',"Max is my son. Lily is my daughter."],['David',"I am Lily's dad. Kate is my sister."],
 ['Kate',"I am Ben's mum. David is my brother."],['Tom',"I am Ben's father. Max is my nephew."],
 ['Mary',"I am a grandmother. Lily is my granddaughter."],['George',"I am a grandfather. David is my son."],
 ['Lily',"Ben is my cousin. I am Max's sister."],['Max',"Sarah is my mum. I am Lily's little brother."],
 ['Kate',"I am Lily's aunt. Ben is my son."],['Ben',"Tom is my dad. Max is my cousin."]
];
let game=null;
function beginGame(id){
 const rows=gameRows(id,state.journey.gameTopic);
 game={id,n:0,correct:0,rows,steps:id==='memory'?[0]:shuffled(rows.map((_,i)=>i)).slice(0,id==='snow'?3:5)};
 if(id==='memory'){
  game.cards=memoryPairs(state.journey.gameTopic);
  game.shown=[];game.found=new Set();game.turns=0;
 }
 render();
}
function renderGames(){
 const g=game;
 $('side-panel').innerHTML=`<div class="side-card blue-card"><h3>Играем вместе</h3><p>За каждую законченную игру ты получишь 3 монетки. Ошибаться можно!</p></div><div class="side-card"><h3>Выбирай сама</h3><p>В играх можно выбрать любую тему. Темы занятия на сегодня останутся прежними.</p></div>`;
 if(!g){
  const card=id=>{
   const [emoji,title,line]=games[id];
   return `<button class="play-card" data-play="${id}"><span>${emoji}</span><strong>${title}</strong><p>${line}</p>${state.journey.wins[id]?`<small>✓ Сыграно · ${state.journey.wins[id]}</small>`:''}</button>`;
  };
  $('activity').innerHTML=heading('Играем')+gameThemeButton()+`<div class="play-grid">${['memory','detective','odd','snow','fix'].map(card).join('')}</div><h2 class="subheading">Семья Лили</h2><div class="play-grid">${card('family')}</div>`;
  $('game-theme').onclick=()=>pickWords(true);
  document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>beginGame(b.dataset.play));return;
 }
 const [symbol,title,tip]=games[g.id];
 $('activity').innerHTML=`<div class="session-top"><button class="text-button" data-home="games">Все игры</button><h1 class="session-title" id="activity-title">${title}</h1><span class="task-counter">${g.id==='memory'?g.found.size+' / 5':(g.n+1)+' / '+g.steps.length}</span></div>${g.id==='family'?'':gameThemeButton()}<p class="session-prompt">${tip}</p><div id="game-stage"></div><p aria-live="polite" id="game-note" class="feedback"></p><div class="button-row"><button class="primary" id="game-next" hidden>${g.n+1===g.steps.length?'Завершить':'Дальше'}</button></div>`;
 if($('game-theme'))$('game-theme').onclick=()=>pickWords(true);
 const stage=$('game-stage'),note=$('game-note'),next=$('game-next');
 function miss(text){
  g.missed=true;note.className='feedback try';note.textContent=text;
 }
 function win(text,sound){
  if(g.won)return;
  g.won=true;if(!g.missed)g.correct++;
  logActivity('game');save();
  note.className='feedback good';note.innerHTML=mixed(text);next.hidden=false;
  stage.querySelectorAll('button:not([data-speech])').forEach(b=>b.disabled=true);
  if(sound)speak(sound);
 }
 next.onclick=()=>{
  stopSpeech();
  if(g.n+1<g.steps.length){g.n++;g.missed=g.won=false;render();return;}
  const j=state.journey;j.wins[g.id]=(j.wins[g.id]||0)+1;
  earn('game',3);game=null;
  $('activity').innerHTML=heading('Игра пройдена!',(g.id==='memory'?'Найдено пять пар. Ходов — '+g.turns:'С первой попытки — '+g.correct+' из '+g.steps.length)+'. Ты получила 3 монетки!')+`${g.id==='family'?'':gameThemeButton()}<div class="finish-illustration"><img src="assets/capybara.svg" alt=""></div><div class="button-row"><button class="primary" id="again">Сыграть ещё</button><button class="secondary" data-home="games">Все игры</button><button class="secondary" data-home="pet">К капибаре</button></div>`;
  if($('game-theme'))$('game-theme').onclick=()=>pickWords(true,g.id);
  $('again').onclick=()=>beginGame(g.id);bindNavigation();save();
 };
 const row=g.rows[g.steps[g.n]];
 const read=text=>`<button class="text-button clue" data-speech="${esc(text)}">${icon('volume-2')}<span lang="en">${esc(text)}</span></button>`;
 function choose(options,answer,onCorrect){
  const grid=document.createElement('div');grid.className='game-options';stage.append(grid);
  for(const word of shuffled(options)){
   const b=document.createElement('button');b.className='choice';b.lang='en';b.textContent=word;grid.append(b);
   b.onclick=()=>{if(word===answer){b.classList.add('correct');onCorrect();}else{b.classList.add('incorrect');b.disabled=true;miss('Попробуй ещё раз.');}};
  }
 }
 if(g.id==='memory'){
  stage.className='memory-grid';
  const draw=()=>{
   stage.innerHTML=g.cards.map(({w,en},i)=>{
    const done=g.found.has(w.en),open=done||g.shown.includes(i);
    return `<button class="memory-card ${done?'matched':open?'flipped':''}" data-card="${i}" ${open?'disabled':''}>${open?en?esc(w.en):`<span>${esc(w.emoji||'')}</span>${esc(w.ru)}`:`<span aria-label="Карточка ${i+1}">?</span>`}</button>`;
   }).join('');
   stage.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{
    if(g.shown.length>=2)return;
    const i=+b.dataset.card,w=g.cards[i].w;g.shown.push(i);if(g.cards[i].en)speak(w.en);
    if(g.shown.length===2){
     g.turns++;
     if(g.cards[g.shown[0]].w===w){
      g.found.add(w.en);g.shown=[];speak(w.en);logActivity('game');
      document.querySelector('.task-counter').textContent=g.found.size+' / 5';
      note.textContent=w.en+' — '+w.ru;
     }else setTimeout(()=>{if(game===g&&stage.isConnected){g.shown=[];draw();}},1150);
    }
    draw();if(g.found.size===5)win('Все пары найдены!');
   });
  };draw();return;
 }
 if(g.id==='family'){
  stage.innerHTML=read(row[1])+lilyTree('',null,true);
  stage.querySelectorAll('[data-relative]').forEach(b=>b.onclick=()=>{
   if(b.dataset.relative===row[0]){b.classList.add('speaker');win('Верно! Это '+row[0]+'.',row[0]);}
   else miss('Посмотри, кто с кем связан на дереве.');
  });return;
 }
 if(g.id==='fix'){
  const [sentence,answer,pos,wrong,why,mid]=row,tokens=sentence.split(' ');
  stage.innerHTML=`<div class="fix-words">${tokens.map((w,i)=>`<button data-fix="${i}">${esc(w)}</button>`).join('')}</div>`;
  stage.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>{
   if(+b.dataset.fix!==pos){miss('Это слово на месте. Найди другое.');return;}
   b.textContent='___';stage.querySelectorAll('[data-fix]').forEach(btn=>btn.disabled=true);
   note.textContent='Чем заменить пропуск?';
   choose([...wrong,answer],answer,()=>{
    b.textContent=tokens[pos]=answer+tokens[pos].replace(/[a-z']/ig,'');
    const line=tokens.join(' ');
    rememberSkill({moduleId:mid,stimulus:line},!g.missed);
    win(line+' '+why,line);
   });
  });return;
 }
 if(g.id==='snow'){
  let level=0;
  function snow(){
   const line=row[level];stage.innerHTML=`<div class="snow-line" lang="en">${esc(line)}</div><button class="secondary" id="snow-ready">Запомнила</button>`;
   $('snow-ready').onclick=()=>{
    const tokens=line.split(' '),chosen=[];
    stage.innerHTML='<div class="snow-line" lang="en">…</div><div class="game-options"></div>';
    for(const word of shuffled(tokens)){
     const b=document.createElement('button');b.textContent=word;b.className='choice';stage.lastElementChild.append(b);
     b.onclick=()=>{
      if(tokens[chosen.length]!==word){miss('Вспомни порядок слов.');speak(line,true);return;}
      chosen.push(word);b.disabled=true;stage.firstElementChild.textContent=chosen.join(' ');
      if(chosen.length===tokens.length){
       if(++level===row.length)win('Фраза собрана!',line);
       else{note.textContent='А теперь добавим ещё слова.';snow();}
      }
     };
    }
   };speak(line);
  }snow();return;
 }
 if(g.id==='detective'){
  stage.innerHTML=`<div class="clue-list">${row.slice(3,6).map(read).join('')}</div>`;
  choose(row.slice(0,3),row[0],()=>win(row[6],row[0]));return;
 }
 choose(row.slice(0,4),row[3],()=>win(row[3]+' — '+WORDS.get(row[3]).ru+'. '+row[4],row[3]));
}
