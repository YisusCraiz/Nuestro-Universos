'use strict';
(function royalCelebrations(){
'use strict';
const handles=['jesus','julisa'],L=(a,b)=>bi(a,b),name=h=>h==='julisa'?'Julie':'Jesús';
const lines={
 victory:{jesus:['¡Esta ronda es mía, mi reina!','This round is mine, my queen!'],julisa:['¿Querías la corona, mi caballero? ¡Ven por ella!','Wanted the crown, my knight? Come and get it!']},
 defeat:{jesus:['Me has derrotado… pero todavía me queda la revancha.','You defeated me… but I still have a rematch.'],julisa:['Disfruta tu victoria, caballero. No durará para siempre.','Enjoy your victory, knight. It will not last forever.']},
 tie:{jesus:['Dos rivales, un mismo reino.','Two rivals, one kingdom.'],julisa:['Supongo que tendremos que desempatar con otra partida.','I suppose we will need another round to settle this.']},
 lead:{jesus:['¡Primer lugar provisional! Intenta alcanzarme, Julie.','Provisional first place! Try to catch me, Julie.'],julisa:['¡Al frente por ahora! ¿Me alcanzas, Yisus?','Ahead for now! Can you catch me, Yisus?']},
 record:{jesus:['Otra marca en nuestra historia.','Another mark in our story.'],julisa:['Una pequeña conquista más.','One more little conquest.']},
 training:{jesus:['¡Entrenamiento terminado! La revancha nos espera.','Training complete! The rematch awaits.'],julisa:['¡Entrenamiento terminado! Una estrella más.','Training complete! One more star.']},
 together:{jesus:['Nuestra mejor aventura es la que hacemos juntos.','Our best adventure is the one we share.'],julisa:['Dos estrellas brillan mejor juntas.','Two stars shine brighter together.']}
};
const titles={victory:['¡Victoria en el duelo!','Duel victory!'],defeat:['La revancha te espera','The rematch awaits'],tie:['¡Empate!','A tie!'],lead:['Liderazgo provisional','Provisional lead'],record:['Resultado guardado','Result saved'],training:['Entrenamiento finalizado','Training complete'],together:['Celebración de pareja','Couple celebration']};
const style=document.createElement('style');style.id='jj-royal-celebrations-css';style.textContent=`
.rc-panel{--rc-gold:#f5d18c;position:relative;isolation:isolate;overflow:hidden;color:#f7f1ff;background:radial-gradient(ellipse at 50% 0%,#514171,transparent 70%),#1b2036;border:1px solid #8b77ad;border-radius:17px;padding:12px;margin:12px 0;box-sizing:border-box;text-align:center}.rc-panel h3{margin:6px 0;color:var(--rc-gold);font-size:1.13rem}.rc-kicker{font-size:.7rem;letter-spacing:.13em;color:#c8b8e7}.rc-panel p{color:#d2d8ef;margin:5px 0;line-height:1.45;font-size:.83rem}.rc-stage{position:relative;max-width:360px;margin:auto;display:flex;align-items:end;justify-content:center;min-height:125px;gap:7px;background:radial-gradient(ellipse at 50% 95%,#7d6f9f55,transparent 70%);border-radius:12px}.rc-player{width:46%;max-width:155px;display:grid;justify-items:center;gap:2px;z-index:1}.rc-player canvas{width:100%;height:auto;display:block}.rc-player strong{font-size:.77rem;color:#efe7ff}.rc-badge{color:var(--rc-gold);font-size:.73rem;min-height:1em}.rc-particle{position:absolute;pointer-events:none;color:var(--rc-gold);left:var(--x);top:var(--y);font-size:var(--s);opacity:.55;z-index:0}.rc-panel.playing .rc-particle{animation:rc-spark 1.5s var(--d) ease-out both}.rc-panel.playing .rc-player[data-pose="victory"]{animation:rc-bounce .8s ease-in-out 2}.rc-panel.playing .rc-player[data-pose="defeat"]{animation:rc-bow 1.2s ease-in-out both}.rc-panel.playing .rc-player[data-pose="tease"]{animation:rc-sway 1.2s ease-in-out both}.rc-panel.playing h3{animation:rc-reveal .5s ease-out}.rc-actions{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:10px}.rc-btn{font:inherit;font-size:.76rem;color:#fff;background:#3b3457;border:1px solid #9587b3;border-radius:9px;min-height:38px;padding:7px 10px;cursor:pointer}.rc-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}.rc-btn[aria-pressed=true]{background:#f1ce8d;color:#211b30}.rc-panel[hidden]{display:none!important}.rc-panel.rc-compact .rc-stage{max-width:260px}.rc-panel.rc-compact .rc-player{max-width:108px}.rc-quote{font-style:italic;color:#f8dce9!important}.rc-panel .rc-note{font-size:.72rem}.rc-gallery{margin:12px 0}.rc-gallery summary{cursor:pointer;color:var(--rc-gold);font-weight:700}.rc-gallery .rc-actions{margin-bottom:8px}.rc-fit{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;color:#e7dff5;font-size:.82rem}.rc-fit select{font:inherit;color:#fff;background:#302b48;border:1px solid #9387ad;border-radius:8px;padding:8px;min-height:40px}@keyframes rc-spark{0%{opacity:0;transform:translateY(18px) scale(.3)}45%{opacity:1;transform:translateY(-10px) scale(1.3)}100%{opacity:.55;transform:translateY(-25px) scale(.8)}}@keyframes rc-bounce{50%{transform:translateY(-10px)}}@keyframes rc-bow{40%,65%{transform:translateY(6px) rotate(-8deg)}}@keyframes rc-sway{35%{transform:rotate(-6deg)}70%{transform:rotate(6deg)}}@keyframes rc-reveal{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.rc-panel *{animation:none!important}}
`;document.head.append(style);
const compare=(a,b,lower)=>a===b?0:lower?a<b?1:-1:a>b?1:-1;
function soloOutcome(game,score,rows,handle,demo=false){
 if(demo)return 'training';
 const lower=!!JJ.games[game]?.lower;
 const own=rows?.find(r=>r.game===game&&r.profiles?.handle===handle)?.best,other=rows?.find(r=>r.game===game&&r.profiles?.handle===handles.find(h=>h!==handle))?.best;
 if(own==null||!Number.isFinite(Number(own))||Number(own)!==Number(score))return 'record';
 if(other==null||!Number.isFinite(Number(other)))return 'record';
 const c=compare(Number(own),Number(other),lower);return c===1?'lead':c===0?'tie':'record';
}
const running=new WeakMap();
function remove(anchor){const p=anchor?.nextElementSibling;if(p?.classList.contains('rc-result')){running.get(p)?.();p.remove();}}
function poses(kind,h){
 const other=handles.find(x=>x!==h);
 return kind==='victory'||kind==='lead'?{[h]:'victory',[other]:'defeat'}:kind==='defeat'?{[h]:'defeat',[other]:'victory'}:kind==='tie'||kind==='together'?{jesus:'victory',julisa:'victory'}:{[h]:'tease',[other]:'idle'};
}
function create(kind,h,{compact=false,preview=false,skin='arcade-neon',peerSkin='arcade-neon'}={}){
 if(!titles[kind]||!handles.includes(h))return null;
 const panel=document.createElement('section');panel.className='rc-panel'+(compact?' rc-compact':'');
 const p=poses(kind,h),quote=lines[kind][h],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 panel.innerHTML=`<div class="rc-kicker">J × J · ${L(preview?'Galería de celebraciones':'Celebración de partida',preview?'Celebration gallery':'Round celebration')}</div><h3>${L(...titles[kind])}</h3><div class="rc-stage">${Array.from({length:11},(_,i)=>`<span class="rc-particle" aria-hidden="true" style="--x:${4+(i*19)%92}%;--y:${8+(i*13)%76}%;--s:${10+i%4*4}px;--d:${i*.07}s">${kind==='together'||kind==='tie'?'♡':'✦'}</span>`).join('')}${handles.map(a=>`<div class="rc-player" data-pose="${p[a]}"><canvas width="180" height="170" data-rc-h="${a}" aria-hidden="true"></canvas><strong>${name(a)}</strong><span class="rc-badge">${p[a]==='victory'&&['victory','defeat','lead'].includes(kind)?'♛':kind==='tie'||kind==='together'?'♡':''}</span></div>`).join('')}</div><p class="rc-quote">“${L(...quote)}”</p><p class="rc-note">${L(preview?'Demostración · sin premios.':kind==='training'?'Sin récords ni premios oficiales.':'Efecto cosmético · no cambia coronas ni premios.',preview?'Preview · no rewards.':kind==='training'?'No official records or rewards.':'Cosmetic effect · no change to crowns or rewards.')}</p><div class="rc-actions"><button type="button" class="rc-btn" data-rc-replay>${L('Repetir animación','Replay animation')}</button><button type="button" class="rc-btn" data-rc-hide>${L('Ocultar','Hide')}</button></div>`;
 let raf=0,ended=false,currentSkin=skin;
 const draw=t=>{if(ended)return;for(const c of panel.querySelectorAll('canvas[data-rc-h]')){const ctx=c.getContext('2d');if(!ctx)continue;const a=c.dataset.rcH,pose=p[a];ctx.clearRect(0,0,c.width,c.height);const outfit=a===h?currentSkin:peerSkin;if(window.JJRoyalWardrobe?.draw)window.JJRoyalWardrobe.draw(ctx,90,125,125,a,outfit,t,pose);else bbCharacter(ctx,90,125,125,a,outfit,t);}};
 function stop(){cancelAnimationFrame(raf);raf=0;panel.classList.remove('playing');}
 function dispose(){ended=true;stop();window.removeEventListener('bb-art-ready',art);}
 function play(){if(ended)return;stop();draw(0);if(reduced||document.hidden)return;void panel.offsetWidth;panel.classList.add('playing');const start=performance.now();const tick=now=>{if(ended||!panel.isConnected||panel.hidden||document.hidden){stop();return;}const t=now-start;draw(t);if(t<2600)raf=requestAnimationFrame(tick);else{stop();draw(0);}};raf=requestAnimationFrame(tick);}
 const art=()=>{if(panel.isConnected&&!panel.hidden)draw(0);};window.addEventListener('bb-art-ready',art);
 panel.querySelector('[data-rc-replay]').onclick=play;panel.querySelector('[data-rc-hide]').onclick=()=>{panel.hidden=true;stop();};
 running.set(panel,dispose);
 panel.rcPlay=play;panel.rcSkin=id=>{if(typeof id==='string'&&BBSkins.some(s=>s[0]===id)){currentSkin=id;draw(0);}};
 return panel;
}
function show(anchor,key,kind,{preview=false,compact=true}={}){
 if(!anchor?.isConnected||!state.profile||!handles.includes(state.profile.handle)||!key)return;
 const old=anchor.nextElementSibling;if(old?.classList.contains('rc-result')&&old.dataset.rcKey===String(key))return;
 remove(anchor);const owner=state.profile.id,version=state.version,h=state.profile.handle;
 const p=create(kind,h,{compact,preview});if(!p)return;p.classList.add('rc-result');p.dataset.rcKey=String(key);anchor.after(p);p.rcPlay();
 try{window.JJYukiCommentary?.event(kind,'round:'+key,p);}catch(e){console.warn('Yuki result comment',e);}
 const dispose=running.get(p);JJ.cleanups.push(()=>{dispose?.();p.remove();});
 // Use equipped skin if the existing wardrobe call succeeds; never equip or claim anything.
 if(!preview&&!state.demo&&typeof JJWardrobe!=='undefined')JJWardrobe.read().then(d=>{if(p.isConnected&&state.profile?.id===owner&&state.version===version&&d?.owned?.includes(d.equipped))p.rcSkin(d.equipped);}).catch(()=>{});
}
function solo(anchor,game,score,rows,attempt){try{show(anchor,'solo:'+attempt,soloOutcome(game,score,rows,state.profile?.handle,state.demo));}catch(e){console.warn('Royal solo celebration',e);}}
function duel(anchor,game,round,winner,draw){try{if(!round||!state.profile||state.demo)return;const outcome=draw?'tie':winner===state.profile.id?'victory':winner?'defeat':null;if(outcome)show(anchor,game+':'+round,outcome);}catch(e){console.warn('Royal duel celebration',e);}}
function training(anchor,id,token){try{show(anchor,'training:'+id+':'+token,'training');}catch(e){console.warn('Royal practice celebration',e);}}
function gallery(){const main=document.getElementById('main'),slot=main?.querySelector('.rw-panel');if(!slot||main.querySelector('.rc-gallery')||!state.profile)return;
 const d=document.createElement('details');d.className='rc-gallery rc-panel';d.innerHTML=`<summary>${L('Galería de celebraciones reales','Royal celebration gallery')}</summary><p>${L('Prueba las escenas sin jugar ni reclamar premios. Los diálogos cambian según tu personaje.','Preview scenes without playing or claiming rewards. Lines change with your character.')}</p><div class="rc-actions">${['victory','defeat','tie','lead','together'].map(k=>`<button class="rc-btn" data-rc-kind="${k}" aria-pressed="false">${L(...titles[k])}</button>`).join('')}</div><div data-rc-gallery-body></div>`;slot.after(d);
 let current=null,selectedKind='victory';const body=d.querySelector('[data-rc-gallery-body]');const h=state.profile.handle;const fits=[['royal-dawn','Alba','Dawn'],['royal-eclipse','Eclipse','Eclipse'],['royal-rose','Rosas','Roses'],['royal-sovereign','Soberanos','Sovereigns'],['royal-twins','Estrellas gemelas','Twin stars'],['royal-dynasty','Dinastía infinita','Infinite dynasty']];const picker=document.createElement('label');picker.className='rc-fit';picker.innerHTML=L('Atuendo de demostración','Preview outfit')+' <select data-rc-fit>'+fits.map(([id,es,en])=>'<option value="'+id+'">'+say(es,en)+'</option>').join('')+'</select>';body.before(picker);
 function choose(k){if(!d.isConnected)return;selectedKind=k;if(current)running.get(current)?.();body.replaceChildren();const fit=picker.querySelector('select').value;const p=create(k,h,{preview:true,skin:fit,peerSkin:fit});if(!p)return;body.append(p);current=p;d.querySelectorAll('[data-rc-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rcKind===k)));p.rcPlay();}
 picker.querySelector('select').onchange=()=>choose(selectedKind);d.querySelectorAll('[data-rc-kind]').forEach(b=>b.onclick=()=>choose(b.dataset.rcKind));d.ontoggle=()=>{if(d.open&&!current)choose('victory');if(!d.open&&current){running.get(current)?.();current=null;body.replaceChildren();}};JJ.cleanups.push(()=>{if(current)running.get(current)?.();});
}
window.JJRoyalCelebrations={solo,duel,training,remove,soloOutcome};
const prev=navigate;let req=0;navigate=async function(page){const n=++req;await prev(page);if(n===req&&state.profile&&['games','profile','shop'].includes(state.page)&&['games','puzzles','profile','shop'].includes(page))try{gallery();}catch(e){console.warn('Royal celebration gallery',e);}};
})();
