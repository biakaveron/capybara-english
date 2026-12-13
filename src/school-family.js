const lilyFamily=[
 ['George',66,'grandfather','👴🏻'],['Mary',63,'grandmother','👵🏼'],
 ['David',38,'father','👨🏽‍🦱'],['Sarah',36,'mother','👩🏻‍🦰'],['Kate',33,'aunt','👩🏽‍🦱'],['Tom',35,'uncle','👨🏼‍🦰'],
 ['Lily',8,'me','👧🏻'],['Max',6,'brother','👦🏽'],['Ben',7,'cousin','👦🏼']
];
function lilyTree(focus='',choices=null,explore=false){
 const connector=d=>`<svg class="branches" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
 function portrait([name,age,role,emoji]){
  const i=choices?.findIndex(c=>c.text===name);
  const tag=choices||explore?'button':'div';
  return `<${tag} class="relative ${focus===name?'speaker':''}" ${choices?'data-choice="'+i+'"':explore?'data-relative="'+name+'"':''}><span aria-hidden="true">${emoji}</span><b lang="en">${name}</b><small>${age} ${age===33||age===63?'года':'лет'}</small></${tag}>`;
 }
 return `<div class="tree">
 <div class="generation grandparents">${lilyFamily.slice(0,2).map(portrait).join('')}</div>
 ${connector('M200 0V13H50V28M200 13H250V28')}
 <div class="generation">${lilyFamily.slice(2,6).map(portrait).join('')}</div>
 ${connector('M100 0V13H50V28M100 13H150V28M300 0V28')}
 <div class="generation children">${lilyFamily.slice(6).map(portrait).join('')}</div></div>`;
}
function familyPanel(){
 return `<div class="family-panel"><div class="family-intro"><strong>👧🏻 Я Лили. Познакомимся?</strong><button class="secondary" id="own-family">Моя семья</button></div>
 ${lilyTree('Lily',null,true)}<div class="kin-speech" id="kin-speech" aria-live="polite">Нажми на портрет, и Лили расскажет, кто это.</div></div>`;
}
function bindFamily(){
 $('own-family').onclick=()=>{stopSpeech();view='own-family';render();};
 document.querySelectorAll('[data-relative]').forEach(b=>b.onclick=()=>{
  const [name,age,role]=lilyFamily.find(p=>p[0]===b.dataset.relative);
  const line=role==='me'?'I am Lily. I am eight.':`This is my ${role}, ${name}. ${name} is ${age}.`;
  const ru=role==='me'?'Я Лили. Мне восемь лет.':WORDS.get(role).ru;
  document.querySelectorAll('[data-relative]').forEach(el=>el.classList.toggle('speaker',el===b));
  $('kin-speech').innerHTML=`<b lang="en">${esc(line)}</b><p>${esc(ru)}</p>`;speak(line);
 });
}
const personalRoles=['me','mother','father','sister','brother','grandmother','grandfather','aunt','uncle','cousin','friend'];
function personalTree(){
 const members=state.relatives;
 const groups=[['grandfather','grandmother'],['mother','father','aunt','uncle'],['me','sister','brother','cousin','friend']];
 const title=role=>role==='me'?'Я':WORDS.get(role).ru.split(';')[0];
 const cards=groups.map(roles=>members.map(({name,role},i)=>roles.includes(role)?`<button class="relative" data-person="${i}"><span>${role==='me'?'🙂':WORDS.get(role).emoji}</span><b>${esc(name)}</b><small>${role==='me'?'me':role}</small></button>`:'').join('')).filter(Boolean);
 const lines=members.map(({name,role})=>role==='me'?`My name is ${name}.`:`This is my ${role}, ${name}.`);
 $('activity').innerHTML=`<button class="text-button" data-section="family-tree">К семье Лили</button>`+heading('Моя семья','Добавь себя и родных по поколениям. Можно придумать имена. Нажми на портрет и повтори фразу.')+
 `<form id="add-person" class="school-form"><label>Кто это?<select id="kin-role">${personalRoles.filter(role=>role!=='me'||!members.some(p=>p.role==='me')).map(role=>`<option value="${role}">${title(role)} · ${role}</option>`).join('')}</select></label><label>Имя по-английски<input id="kin-name" maxlength="24" required placeholder="Lily" autocomplete="off"></label><button class="primary" type="submit">Добавить</button></form>
 <div class="my-tree">${cards.map(row=>`<div>${row}</div>`).join('')}</div>
 ${lines.length?'<h2>Мой рассказ</h2>':''}
 ${lines.map((line,i)=>`<div class="family-line"><button class="text-button" data-speech="${esc(line)}">${icon('volume-2')}${esc(line)}</button><button class="secondary" data-remove-person="${i}" aria-label="Убрать ${esc(members[i].name)}">Убрать</button></div>`).join('')}`;
 $('add-person').onsubmit=e=>{
  e.preventDefault();const name=$('kin-name').value.trim(),role=$('kin-role').value;
  if(!/^[A-Za-z][A-Za-z '-]{0,23}$/.test(name)){toast('Напиши имя английскими буквами.');return;}
  if(members.length>=20){toast('На дереве уже 20 героев.');return;}
  members.push({name,role});render();
 };
 document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>speak(lines[b.dataset.person]));
 document.querySelectorAll('[data-remove-person]').forEach(b=>b.onclick=()=>{stopSpeech();members.splice(Number(b.dataset.removePerson),1);render();});
 $('side-panel').innerHTML='<div class="side-card blue-card"><h3>Попробуй сама</h3><p>Представь каждого героя. Затем закрой рассказ ладонью и повтори по памяти.</p></div>';
}
