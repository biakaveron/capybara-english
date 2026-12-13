// Словарные задания используют тот же журнал ответов и повторений, что и уроки.
const wordModes={listen:'Найди картинку',read:'Вспомни перевод',letters:'Собери слово',write:'Диктант',pen:'Напиши стилусом'};
const wordKey=(mode,en)=>'vocab:'+mode+':'+en;
function registerWords(){
 Object.assign(TOPIC_ICONS,{emotions:'😊',appearance:'🪞',greetings:'👋','question-words':'❓'});
 const near=['mother mum','father dad','grandmother grandma','grandfather grandpa','hello hi','goodbye bye','well fine','bag backpack','sleepy tired','beautiful pretty handsome','scared nervous worried','kind friendly','what which'];
 for(const topic of TOPICS){
  const words=VOCAB.filter(w=>w.topic===topic.id);
  const mid='words-'+topic.id;
  const m={id:mid,title:topic.title,wordTopic:topic.id,practiceOnly:true,tasks:[],examples:[],rules:['Послушай слово или прочитай задание. В диктанте можно прослушать запись медленнее. Слова из нескольких частей пиши с пробелами.']};
  MODULES.set(mid,m);
  for(const w of words){
   const pool=shuffled(words.filter(v=>v!==w&&v.ru!==w.ru&&!near.some(group=>[v.en,w.en].every(en=>group.split(' ').includes(en)))));
   const picks=[w];
   for(const v of pool)if(picks.length<3&&!picks.some(x=>x.emoji===v.emoji||x.ru===v.ru))picks.push(v);
   for(const v of pool)if(picks.length<3&&!picks.includes(v)&&!picks.some(x=>x.ru===v.ru))picks.push(v);
   const answer=Array.from(w.en);
   for(const mode of Object.keys(wordModes)){
    const q={id:wordKey(mode,w.en),moduleId:mid,word:w.en,wordMode:mode,stimulus:'',explanation:`${w.en} — ${w.ru}. ${w.example}`};
    if(mode==='listen')Object.assign(q,{kind:'choice',prompt:'Послушай и выбери подходящую картинку.',audioOnly:true,speech:w.en,choices:picks.map(v=>({scene:{word:v.en}})),correct:0});
    if(mode==='read')Object.assign(q,{kind:'choice',prompt:'Выбери перевод.',stimulus:w.en,choices:picks.map(v=>({text:v.ru,en:v.en,lang:'ru'})),correct:0});
    if(mode==='letters')Object.assign(q,{kind:'build',prompt:'Собери по буквам.'+(w.en.includes(' ')?' Пробел обозначен знаком ␣.':''),ru:w.ru,answer,tokens:answer,complete:w.en});
    if(mode==='write')Object.assign(q,{kind:'input',prompt:'Послушай и напиши по-английски.',speech:w.en,audioOnly:true,acceptedText:[w.en]});
    if(mode==='pen')Object.assign(q,{kind:'handwriting',prompt:'Послушай и напиши от руки.',speech:w.en,audioOnly:true,manual:true,expectedText:w.en});
    TASKS.set(q.id,q);m.tasks.push(q);
   }
  }
 }
}
function wordTask(w,mode,reverse=false){
 const q=TASKS.get(wordKey(mode,w.en));
 if(mode!=='read'||!reverse)return q;
 return {...q,reverse:true,stimulus:w.ru,choices:q.choices.map(c=>({text:c.en,lang:'en'}))};
}
function wordPriority(w,mode){
 const r=state.review[wordKey(mode,w.en)];
 if(!r)return 1;
 return r.due<=now()?0:2+r.streak;
}
function startWordMode(mode){
 const owner='words-'+wordTopic;
 const saved=state.practice;
 if(saved?.owner===owner&&saved.items[0].wordMode===mode){resumePractice();return;}
 const list=shuffled(VOCAB.filter(w=>w.topic===wordTopic)).sort((a,b)=>wordPriority(a,mode)-wordPriority(b,mode));
 const items=list.slice(0,8).map((w,i)=>wordTask(w,mode,i%2===1));
 if(!replacePractice(makeRun(items,'module',owner)))return;
 view='session';resultTarget=null;render();
}
function wordTools(topic,words,w){
 const data=mode=>words.filter(v=>state.review[wordKey(mode,v.en)]?.streak>0).length;
 const active=state.practice?.owner==='words-'+topic.id?state.practice.items[0].wordMode:null;
 const modes=Object.entries(wordModes).map(([id,name])=>`<button class="word-tool" data-drill="${id}"><strong>${name}</strong><small>${active===id?'Продолжить':data(id)+' / '+words.length+(id==='pen'?' вместе':' самостоятельно')}</small></button>`).join('');
 const detail=w?`<p class="word-skills">${Object.entries(wordModes).map(([id,name])=>{
   const r=state.review[wordKey(id,w.en)];
   return `<span>${name} ${!r?'·':r.streak?'✓':'↻'}</span>`;
 }).join('')}</p>`:'';
 return `<div class="drill-grid">${modes}</div>${topic.id==='family'?'<button class="text-button" data-section="family-tree">🌳 Открыть семейное дерево Лили</button>':''}<h2 class="subheading">Карточки</h2>${detail}`;
}
function openWords(topic){
 stopSpeech();wordTopic=topic;activeWord=null;navigate('dictionary');
}
function wordChoice(q,c){
 if(q.wordMode!=='listen')return '';
 return `<span class="picture-caption">${esc(WORDS.get(c.scene.word).ru)}</span>`;
}
function letterText(q,token){return q.wordMode==='letters'&&token===' '?'␣':token;}
