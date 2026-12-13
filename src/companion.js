const shop=[
 ['hat','cap','Кепка',4],['hat','bow','Бант',5],['hat','scarf','Шарф',6],['hat','crown','Корона',10],
 ['toy','ball','Мяч',3],['toy','duck','Утёнок',4],['toy','bear','Мишка',6],['toy','kite','Воздушный змей',8],
 ['decor','flowers','Цветы',4],['decor','stars','Звёзды',6],['decor','lamp','Лампа',7],['decor','flags','Флажки',8]
];
const places=[['home','Дом',0],['lake','Озеро',1],['garden','Сад',3],['beach','Пляж',6]];
function milestones(){
 const j=state.journey;
 const blocks=CURRICULUM.modules.filter(m=>moduleCount(m.id)>=m.tasks.length||latest(m.id)?.score>=8).length;
 const learned=learnedWords();
 const count=blocks+TOPICS.filter(t=>learned.filter(w=>w.topic===t.id).length>=5).length;
 const checks=[
  ['🌱','Первый шаг',j.awards.lesson],['🔎','Знаток игр',Object.keys(j.wins).length>=6],
  ['🎤','Собеседница',j.awards.talk],['🏅','Знаток слов',learned.length>=10],
  ['🌟','Без ошибок',Object.values(state.tests).some(t=>t.history.some(h=>h.total===h.score))],
  ['🏡','Уютный дом',j.bought.length>=3],['📚','Знаток тем',count>=3],['🌴','Путешественница',count>=6]
 ];
 checks.forEach(([icon,name,ok])=>{if(ok&&!j.badges[name])j.badges[name]=now();});
 j.awards.level=Math.max(j.awards.level||0,count);
 return checks;
}
function earn(type,amount){
 const j=state.journey;j.coins+=amount;j.awards[type]=(j.awards[type]||0)+1;
 if(type==='game')logActivity('games');
 milestones();petButton();save();toast('🟡 +'+amount+' · Баланс — '+j.coins+'. Загляни к капибаре!');
}
function petButton(){
 const j=state.journey;
 $('pet-go').innerHTML=`<img src="assets/capybara.svg" alt=""><span>${j.coins} 🟡</span>`;
 $('pet-go').onclick=()=>navigate('pet');
}
function renderPet(){
 const j=state.journey,badges=milestones(),level=j.awards.level;
 const {hat,toy,decor}=j.worn;
 $('activity').innerHTML=heading('Моя капибара','Собирай монетки и украшай любимые места.',j.coins+' 🟡')+
 `<div class="pet-window">${petScene(j.place,hat,toy,decor)}</div>
 <div class="place-row">${places.map(([id,name,cost])=>`<button class="secondary" aria-pressed="${j.place===id}" data-place="${id}" ${level<cost?'disabled':''}>${name} ${level<cost?'🔒 '+level+'/'+cost:''}</button>`).join('')}</div>
 <p class="muted">Открывай места за изученные темы. Пройди все задания блока, набери 8 из 10 в его проверке или закрепи 5 слов одной темы.</p>
 <h2 class="subheading">Лавка капибары</h2>${Object.entries({hat:'Наряды',toy:'Игрушки',decor:'Украшения'}).map(([group,title])=>
 `<h3 class="pet-category">${title}</h3><div class="pet-shop">${shop.filter(s=>s[0]===group).map(([k,id,label,price])=>{
  const have=j.bought.includes(id),used=j.worn[k]===id;
  return `<button class="shop-item" data-shop="${id}" aria-pressed="${used}" ${!have&&j.coins<price?'disabled':''}><b>${label}</b><span>${used?'Убрать':have?'Выбрать':'Купить · '+price+' 🟡'}</span></button>`;
 }).join('')}</div>`).join('')}
 <h2 class="subheading">Мои достижения</h2><div class="badges">${badges.map(([icon,name])=>`<div class="${j.badges[name]?'won':''}"><span>${icon}</span>${name} ${j.badges[name]?'✓':'🔒'}</div>`).join('')}</div>`;
 $('side-panel').innerHTML=`<div class="side-card blue-card"><h3>Как собрать монетки?</h3><p>Заверши тренировку или проверку и получи 5 монет. За игру или беседу полагается 3 монеты. Монетки остаются у тебя, даже если ты пропустишь день.</p><button class="secondary" data-home="today">К занятиям</button></div><div class="side-card"><h3>Где побываем?</h3><p>После первой темы откроется озеро, после трёх — сад, после шести — пляж.</p></div>`;
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{j.place=b.dataset.place;render();});
 document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{
  const [k,id,name,price]=shop.find(s=>s[1]===b.dataset.shop);
  if(!j.bought.includes(id)){
   if(j.coins<price||!confirm('Купить «'+name+'» за '+price+' игровых монет?'))return;
   j.coins-=price;j.bought.push(id);
  }
  j.worn[k]=j.worn[k]===id?'':id;render();document.querySelector('.pet-window').scrollIntoView({block:'nearest'});
 });
}
