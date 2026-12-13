let conversation=null, voiceClip='', recording=null, microphoneRequest=0;
function endMic(){
 const rec=recording;
 recording=null;
 if(!rec)return;
 clearTimeout(rec.timer);
 if(rec.device.state==='recording')rec.device.stop();
 rec.stream.getTracks().forEach(t=>t.stop());
}
function leaveLine(){
 microphoneRequest++;
 endMic();
 const player=$('my-voice');
 if(player){player.pause();player.removeAttribute('src');}
 if(voiceClip)URL.revokeObjectURL(voiceClip);
 voiceClip='';
}
async function recordLine(){
 if(recording){endMic();return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  $('mic-status').textContent='Здесь запись недоступна. Открой сайт в Chrome или просто ответь вслух.';return;
 }
 stopSpeech();leaveLine();
 const ref=$('record-line'),ticket=microphoneRequest;
 ref.disabled=true;$('playback').hidden=true;
 $('mic-status').textContent='Ждём разрешения на микрофон…';
 let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(ticket!==microphoneRequest||document.hidden||$('settings-dialog').open){
   stream.getTracks().forEach(t=>t.stop());ref.disabled=false;
   if(ticket===microphoneRequest)$('mic-status').textContent='Запись не начата.';
   return;
  }
  const device=new MediaRecorder(stream),chunks=[];
  device.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  device.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());
   if(ticket!==microphoneRequest)return;
   if(recording?.device===device){clearTimeout(recording.timer);recording=null;}
   ref.textContent='Записать ещё раз';ref.classList.remove('recording');
   $('mic-status').textContent=chunks.length?'Послушай себя и сравни с примером.':'Звук не записался. Попробуй ещё раз.';
   if(!chunks.length)return;
   voiceClip=URL.createObjectURL(new Blob(chunks,{type:device.mimeType||chunks[0].type}));
   $('my-voice').src=voiceClip;$('playback').hidden=false;
  };
  device.onerror=()=>{if(ticket===microphoneRequest)endMic();};
  device.start();recording={device,stream,timer:setTimeout(endMic,20000)};
  ref.disabled=false;ref.textContent='Остановить запись';ref.classList.add('recording');
  $('mic-status').textContent='Идёт запись. Она остановится через 20 секунд.';
 }catch(e){
  stream?.getTracks().forEach(t=>t.stop());
  if(ticket!==microphoneRequest)return;
  ref.disabled=false;$('mic-status').textContent='Нет доступа к микрофону. Можно ответить вслух и послушать пример без записи.';
 }
}
function renderSpeak(){
 const list=PLAY_DATA.speak,log=state.journey.dialogues;
 $('side-panel').innerHTML=`<div class="side-card blue-card"><h3>Говори о себе</h3><p>Послушай вопрос, ответь своими словами и сравни с примером. Можно придумать имя и свою историю.</p></div><div class="side-card"><h3>Микрофон по желанию</h3><p>Запись никуда не отправляется. Она удалится при смене задания. Произношение проверяйте вместе.</p></div>`;
 if(!conversation){
  $('activity').innerHTML=heading('Говорим','Выбери беседу с капибарой.')+`<div class="module-grid">${list.map((d,i)=>`<button class="module-card" data-talk="${i}"><strong class="module-title">${esc(d.title)}</strong><span lang="en">${esc(d.lines[0][0])}</span><small>${log[i]===d.lines.length?'✓ Пройдено · повторить':log[i]?'Продолжить · '+log[i]+' / '+d.lines.length:'Начать · '+d.lines.length+' реплик'}</small></button>`).join('')}</div>`;
  document.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.talk;
   conversation={i,n:(log[i]||0)%list[i].lines.length};render();speak(list[i].lines[conversation.n][0]);
  });
  return;
 }
 const {i,n}=conversation,d=list[i],[question,ru,reply,translation]=d.lines[n];
 $('activity').innerHTML=`<div class="session-top"><button class="text-button" id="talk-back">Все беседы</button><h1 class="session-title" id="activity-title">${esc(d.title)}</h1><span class="task-counter">${n+1} / ${d.lines.length}</span></div>
 <div class="talk-question"><img src="assets/capybara.svg" alt=""><div><h2 lang="en">${esc(question)}</h2><div class="button-row"><button class="secondary" id="talk-question">${icon('volume-2')}Ещё раз</button><button class="text-button" id="talk-slow">${icon('volume-2')}Медленнее</button></div><details><summary>Перевод</summary><p>${esc(ru)}</p></details></div></div>
 <div class="talk-response"><h2>Твоя очередь</h2><p id="mic-status" aria-live="polite">Ответь вслух. Можно записать до 20 секунд и послушать себя.</p>
 <button class="secondary" id="record-line">🎙 Записать ответ</button>
 <div id="playback" hidden><audio id="my-voice" controls></audio><button class="text-button" id="delete-line">Удалить запись</button></div></div>
 <div class="talk-sample"><button class="secondary" id="talk-model">${icon('volume-2')}Послушать пример</button><div id="talk-example" hidden><h2 lang="en">${esc(reply)}</h2><p>${esc(translation)}</p></div></div>
 <div class="activity-footer"><span>Я ответила вслух</span><button class="primary" id="talk-next">${n+1===d.lines.length?'Завершить':'Дальше'} ${icon('arrow-right')}</button></div>`;
 const say=(text,slow=false)=>{endMic();$('my-voice').pause();speak(text,slow);};
 $('talk-question').onclick=()=>say(question);$('talk-slow').onclick=()=>say(question,true);
 $('talk-model').onclick=()=>{$('talk-example').hidden=false;say(reply);};
 $('my-voice').onplay=stopSpeech;
 $('record-line').onclick=recordLine;
 $('delete-line').onclick=()=>{leaveLine();$('playback').hidden=true;$('mic-status').textContent='Запись удалена.';};
 $('talk-back').onclick=()=>navigate('speak');
 $('talk-next').onclick=()=>{
  leaveLine();stopSpeech();log[i]=Math.max(n+1,log[i]||0);logActivity('talk');
  if(n+1===d.lines.length){earn('talk',3);navigate('speak');return;}
  conversation.n++;render();speak(d.lines[n+1][0]);
 };
}
