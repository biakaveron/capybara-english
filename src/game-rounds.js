const closeMeanings=[
 ['mother','mum'],['father','dad'],['grandmother','grandma'],['grandfather','grandpa'],['child','baby'],
 ['hello','hi'],['bye','goodbye','see you'],['bag','backpack'],['well','fine'],['happy','excited'],
 ['scared','nervous','worried','excited'],['beautiful','handsome','pretty'],['tired','sleepy'],
 ['hand','arm'],['foot','leg'],['kind','friendly'],['how much','how many'],['what','which'],['artist','painter']
];
function memoryPairs(topic){
 const mix=topic==='mix',recent=state.journey.recentCards[topic]||[];
 const order=w=>recent.indexOf(w.en);
 const pool=shuffled(VOCAB.filter(w=>mix||w.topic===topic)).sort((a,b)=>order(a)-order(b));
 const picks=[];
 for(const distinctPictures of [true,false]){
  for(const w of pool){
   if(picks.length===5)break;
   if(picks.some(v=>v.ru===w.ru||(mix&&v.topic===w.topic)||(distinctPictures&&v.emoji===w.emoji)
     ||closeMeanings.some(group=>group.includes(w.en)&&group.includes(v.en))))continue;
   picks.push(w);
  }
 }
 const names=picks.map(w=>w.en);
 state.journey.recentCards[topic]=[...recent.filter(n=>!names.includes(n)),...names].slice(-30);
 return shuffled(picks.flatMap(w=>[{w,en:true},{w,en:false}]));
}
const changes={
 am:['is','are'],is:['are','am'],are:['is','am'],have:['has','having'],has:['have','having']
};
function fixPhrase(chain){
 const tokens=chain[chain.length-1].split(' ');
 const pos=tokens.findIndex(w=>changes[w]||/^(like|likes|see|play|read|swim|look|say|says|feels)$/.test(w));
 const right=tokens[pos],base=right.endsWith('s')?right.slice(0,-1):right;
 const other=changes[right]||[right===base?base+'s':base,(base==='swim'?'swimm':base==='like'?'lik':base)+'ing'];
 const be=['am','is','are'].includes(right),have=['has','have'].includes(right);
 const why=be?'С I говорим am, с he, she, it — is, с you, we, they — are.':have?
  'У одного героя — has, с I, you, we, they — have.':
  'В настоящем времени к глаголу с he, she, it добавляем s. С I, you, we, they окончание не нужно.';
 tokens[pos]=other[0];
 return [tokens.join(' ')+(tokens.at(-1).endsWith('?')?'':'.'),right,pos,other,why,be?'be':have?'have':'present-simple'];
}
function themedRows(id,topic){
 const bank=gameTopics[topic];
 if(id==='snow')return bank.snow;
 if(id==='fix')return bank.snow.map(fixPhrase);
 if(id==='detective')return bank.riddles.map(([answer,...clues])=>{
  const others=shuffled(bank.riddles.map(r=>r[0]).filter(w=>w!==answer)).slice(0,2);
  return [answer,...others,...clues,answer+' — '+WORDS.get(answer).ru+'.'];
 });
 const outside=shuffled(gameTopics[bank.other].group);
 const words=shuffled(bank.group);
 return outside.slice(0,5).map((out,i)=>{
  const group=[0,1,2].map(n=>words[(i*3+n)%words.length]);
  return [...group,out,group.join(', ')+' — '+bank.rule.toLowerCase()];
 });
}
function gameRows(id,topic){
 if(id==='memory')return [];
 if(id==='family')return familyRiddles;
 if(topic!=='mix')return themedRows(id,topic);
 const topics=shuffled(TOPICS).slice(0,5);
 const rows=topics.map(t=>shuffled(themedRows(id,t.id))[0]);
 if(PLAY_DATA[id]?.length)rows[0]=shuffled(PLAY_DATA[id])[0];
 return rows;
}
function gameThemeButton(){
 const theme=TOPICS.find(t=>t.id===state.journey.gameTopic);
 const label=theme?TOPIC_ICONS[theme.id]+' '+theme.title:'🎲 Вперемешку';
 return `<button class="game-theme" id="game-theme"><span><small>Тема игры</small><strong>${esc(label)}</strong></span><b>Сменить тему</b></button>`;
}
