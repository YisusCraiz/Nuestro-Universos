'use strict';
(function soundtrack(){
'use strict';
const L=(a,b)=>bi(a,b),H=['jesus','julisa'],validOutcome=o=>['jesus','julisa','tie','none'].includes(o);
const melodies={
 jesus:[60,64,67,72,69,67,64,65,69,72,76,74,72,67,64,60],
 julisa:[62,65,69,74,72,69,65,67,70,74,77,76,74,69,65,62],
 tie:[60,67,64,72,69,72,76,74,65,72,69,77,76,72,67,72],
 none:[57,60,64,67,65,64,60,62,65,69,67,65,64,62,60,57]
};
const chords={jesus:[[48,55,64],[53,60,69],[55,62,71],[48,55,64]],julisa:[[50,57,65],[46,53,62],[48,55,64],[50,57,65]],tie:[[48,55,64],[53,60,69],[57,64,72],[48,55,64]],none:[[45,52,60],[53,60,69],[50,57,65],[45,52,60]]};
const dialogue={
 jesus:[
 ['¡Atención, reino JxJ! Empieza la ceremonia.','Attention, JxJ kingdom! The ceremony begins.','curious'],
 ['¡Sugoi! Jesús conquistó esta quincena.','Amazing! Jesús won this fortnight.','surprised'],
 ['Caballero, tu corona está confirmada. ¡Julie, toca preparar la revancha!','Knight, your crown is confirmed. Julie, time to prepare a rematch!','happy'],
 ['Fufufu~. Que la próxima aventura los encuentre juntos.','Fufufu~. May your next adventure find you together.','happy']],
 julisa:[
 ['Que se abran las puertas del reino. ¡Empieza la ceremonia!','Open the gates of the kingdom. The ceremony begins!','curious'],
 ['¡Yatta! Julie conquistó la quincena.','Yatta! Julie won the fortnight.','surprised'],
 ['¡Larga vida a la reina! Jesús, parece que toca entrenar.','Long live the queen! Jesús, looks like it is time to train.','happy'],
 ['Una corona más para su historia. ¡Hasta la próxima aventura!','One more crown for your story. Until the next adventure!','happy']],
 tie:[
 ['Hoy las estrellas tienen algo que contarnos.','Today the stars have something to tell us.','curious'],
 ['¡Dos ganadores! Esto sí es un final de anime.','Two winners! Now that is an anime ending.','surprised'],
 ['Cada uno recibe su corona. ¡Una coronación doble!','Each of you receives a crown. A double coronation!','happy'],
 ['Dos coronas, un universo. Fufufu~.','Two crowns, one universe. Fufufu~.','shy']],
 none:[
 ['Otra quincena llega a su fin.','Another fortnight comes to an end.','curious'],
 ['Esta vez no se concedió una corona.','No crown was awarded this time.','curious'],
 ['El próximo capítulo todavía está por escribir.','The next chapter is still unwritten.','happy'],
 ['Descansen y disfruten su tiempo juntos. ¡Nos vemos en la próxima!','Rest and enjoy your time together. See you next time!','happy']]
};
function score(outcome){
 if(!validOutcome(outcome))return [];
 const events=[];const add=(at,midi,duration,volume,type='sine')=>events.push({at,midi,duration,volume,type});
 const notes=melodies[outcome];
 for(let i=0;i<40;i++){const at=i*.5,n=notes[i%notes.length];add(at,n,.37,.075,'triangle');if(i%4===0)add(at,n-12,1.1,.045);}
 for(let i=0;i<5;i++)for(const n of chords[outcome][i%4])add(i*4,n,3.7,.023);
 // Four scene markers; the third is gentle for an unawarded season, never a fanfare.
 for(const [at,ns] of [[0,[72,76]],[4,[79,84]],[9,outcome==='none'?[62,69]:outcome==='tie'?[72,76,79,84]:[67,72,76,79]],[15,[76,79,84]]]){
 ns.forEach((n,i)=>add(at+i*.15,n,.42,outcome==='none'?.035:.07,'sine'));
 }
 return events.sort((a,b)=>a.at-b.at);
}
const css=document.createElement('style');css.id='jj-ceremony-audio-css';css.textContent=`
.jca-audio{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0}.jca-audio label{display:flex;align-items:center;gap:6px;font-size:.74rem;color:#d9d2e8}.jca-audio input{width:90px;accent-color:#d9b981}.jca-audio [aria-pressed=true]{border-color:#f4d393;color:#ffe2ae}.jca-status{font-size:.72rem!important;min-height:0!important}.jca-yuki{display:flex;align-items:center;text-align:left;gap:10px;background:#302b46;border:1px solid #9f86aa;border-radius:11px;padding:8px 10px;margin:10px 0}.jca-yuki[hidden]{display:none!important}.jca-avatar{flex:none;width:54px;height:72px;background:url("assets/yuki-room/yuki-expressions.webp") 0 0/400% 200% no-repeat}.jca-avatar[data-mood=curious]{background-position:33.33% 0}.jca-avatar[data-mood=surprised]{background-position:66.66% 0}.jca-avatar[data-mood=shy]{background-position:100% 0}.jca-yuki strong{color:#f6d7b1;font-size:.8rem}.jca-yuki p{margin:4px 0!important;min-height:0!important;font-size:.8rem!important}
`;document.head.append(css);
function commentaryAllowed(){
 if(!H.includes(state.profile?.handle)||state.demo||window.YukiHub?.canComment?.()!==true)return false;
 try{return localStorage.getItem('jj-yuki-commentary:'+state.profile.id)!=='false';}catch{return true;}
}
function create(root,outcome){
 if(!validOutcome(outcome))return null;
 const owner=state.profile?.id,events=score(outcome),AC=window.AudioContext||window.webkitAudioContext;
 let ctx=null,master=null,nodes=new Set(),enabled=false,playing=false,volume=.35,elapsed=0,index=0,phase=0,disposed=false,generation=0,err=false;
 const controls=document.createElement('div');controls.innerHTML=`<div class="jca-audio"><button type="button" class="jce-btn" data-jca-sound aria-pressed="false"></button><label><span>${L('Volumen','Volume')}</span><input data-jca-volume type="range" min="0" max="100" value="35" aria-label="${esc(say('Volumen ceremonial','Ceremony volume'))}"></label></div><p class="jca-status" data-jca-status role="status"></p><div class="jca-yuki" data-jca-yuki hidden><span class="jca-avatar" aria-hidden="true"></span><div><strong>Yuki · ${L('Maestra de ceremonias','Master of ceremonies')}</strong><p data-jca-dialogue></p></div></div>`;
 const copy=root.querySelector('.jci-copy');copy.append(controls);const q=s=>controls.querySelector(s);
 function current(){return !disposed&&root.isConnected&&state.profile?.id===owner&&!state.demo&&state.page==='home'&&!document.hidden&&root.closest('details')?.open!==false;}
 let languageKey='';
 function language(){
  const allowed=commentaryAllowed(),key=JSON.stringify([enabled,err,phase,allowed,UniverseI18n.language]);if(key===languageKey)return;languageKey=key;
  const b=q('[data-jca-sound]');b.disabled=!AC;b.innerHTML=L(enabled?'Silenciar sonido':'Activar sonido',enabled?'Mute sound':'Enable sound');b.setAttribute('aria-pressed',String(enabled));
  q('[data-jca-status]').innerHTML=!AC?L('Audio no compatible; la cinemática sigue disponible.','Audio unsupported; the cinematic is still available.'):err?L('No se pudo iniciar el sonido. Pulsa Activar sonido.','Sound could not start. Press Enable sound.'):L('Melodía original y efectos opcionales. No cambia tu reproductor de música.','Original music and optional effects. Your music player is unchanged.');
  const box=q('[data-jca-yuki]'),line=dialogue[outcome][phase];box.hidden=!allowed;if(!box.hidden){box.querySelector('.jca-avatar').dataset.mood=line[2];q('[data-jca-dialogue]').innerHTML=L(line[0],line[1]);}
 }
 function silence(){generation++;for(const n of nodes){try{n.osc.stop();}catch{}try{n.osc.disconnect();n.g.disconnect();}catch{}}nodes.clear();}
 function resetIndex(t){index=events.findIndex(e=>e.at>=t-.05);if(index<0)index=events.length;}
 function note(e,delay=0){
 if(!ctx||ctx.state!=='running'||!master||!enabled||!playing||!current())return;
 const at=ctx.currentTime+Math.max(.01,delay),osc=ctx.createOscillator(),g=ctx.createGain();osc.type=e.type;osc.frequency.value=440*Math.pow(2,(e.midi-69)/12);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(e.volume,at+.035);g.gain.exponentialRampToValueAtTime(.0001,at+e.duration);
 osc.connect(g);g.connect(master);const n={osc,g};nodes.add(n);osc.onended=()=>{nodes.delete(n);try{osc.disconnect();g.disconnect();}catch{}};osc.start(at);osc.stop(at+e.duration+.02);
 }
 function tick(t){
 elapsed=t;if(!enabled||!playing||!current()||ctx?.state!=='running')return;
 while(index<events.length&&events[index].at<=t+.045){const e=events[index++];if(e.at>=t-.16)note(e,e.at-t);}
 }
 async function unlock(){
 if(!AC||disposed)return false;const token=++generation;
 try{if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);}await ctx.resume();if(disposed||token!==generation||!enabled||!current())return false;if(ctx.state!=='running')throw Error('Audio context suspended');err=false;resetIndex(elapsed);tick(elapsed);language();return true;}catch(e){if(!disposed&&token===generation){enabled=false;err=true;silence();language();}return false;}
 }
 function play(t){elapsed=t;playing=true;silence();resetIndex(t);if(enabled)unlock();}
 function pause(){playing=false;silence();}
 function seek(t){elapsed=t;silence();resetIndex(t);}
 function scene(i){phase=Math.max(0,Math.min(3,i));language();}
 q('[data-jca-sound]').onclick=()=>{if(disposed||!current()||!AC)return;enabled=!enabled;err=false;if(enabled)unlock();else silence();language();};
 q('[data-jca-volume]').oninput=e=>{volume=Math.max(0,Math.min(1,Number(e.target.value)/100));if(master&&ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.03);};
 const perm=()=>language();window.addEventListener('jj-yuki-comment-permission',perm);
 function dispose(){disposed=true;pause();window.removeEventListener('jj-yuki-comment-permission',perm);if(ctx)try{ctx.close()?.catch(()=>{});}catch{}controls.remove();}
 language();return {play,pause,seek,tick,scene,language,dispose};
}
window.JJCeremonyAudio={create};
})();
