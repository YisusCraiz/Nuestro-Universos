'use strict';
(function crownRPG(){
 'use strict';
 const WEIGHTS=Object.freeze({games:10,improvements:20,records:30,missions:25});
 const MISSIONS=['game1','games3','variety','leader','improve','puzzle','games10','variety5'];
 const RANKS=[
  [1,'Aprendiz','Apprentice','✦','#b5a491','Primer paso','First step'],
  [10,'Aventurero','Adventurer','✧','#8ad0b2','Explorador astral','Astral explorer'],
  [20,'Caballero','Knight','♜','#91c1ff','Guardián del universo','Universe guardian'],
  [35,'Élite','Elite','✶','#c5a4ff','Estrella de élite','Elite star'],
  [50,'Legendario','Legendary','★','#f5c66d','Leyenda JxJ','JxJ legend'],
  [75,'Monarca','Monarch','♛','#f0a5ce','Monarca astral','Astral monarch'],
  [100,'Soberano JxJ','JxJ Sovereign','♚','#ffe5a4','Soberano del universo','Universe sovereign']
 ];
 const HANDLES=['jesus','julisa'];
 const fmt=n=>Number(n).toLocaleString(UniverseI18n.locale());
 function threshold(level){const n=Math.max(0,level-1);return 100*n+15*n*(n-1)/2;}
 function progression(counts){const xp=Object.keys(WEIGHTS).reduce((sum,k)=>sum+Math.max(0,Number(counts[k])||0)*WEIGHTS[k],0);let lo=1,hi=2;while(threshold(hi)<=xp)hi*=2;while(hi-lo>1){const m=Math.floor((lo+hi)/2);if(threshold(m)<=xp)lo=m;else hi=m;}const level=lo,rank=RANKS.filter(r=>r[0]<=level).at(-1),nextRank=RANKS.find(r=>r[0]>level)||null,base=threshold(level),next=threshold(level+1);return {xp,level,rank,nextRank,base,next,within:xp-base,needed:next-base,percent:100*(xp-base)/(next-base),counts};}
 const style=document.createElement('style');style.id='jj-crown-rpg-style';style.textContent=`
 .crpg-panel{--gold:#f2ce88;--muted:#c8cee5;color:#f6f3ff;background:radial-gradient(ellipse at 90% 0%,#453465,transparent 65%),#171b30;border:1px solid #70658d;border-radius:21px;margin:16px 0;padding:clamp(13px,2.5vw,23px);box-sizing:border-box}.crpg-panel h2,.crpg-panel h3{color:#ffe5af;margin:.4em 0}.crpg-panel p{margin:7px 0;color:var(--muted);line-height:1.5}.crpg-kicker{color:var(--gold);letter-spacing:.12em;font-size:.72rem;text-transform:uppercase}.crpg-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}.crpg-btn{font:inherit;font-size:.8rem;color:#f5f0ff;background:#353052;border:1px solid #8476ab;border-radius:9px;padding:9px 12px;min-height:38px;cursor:pointer}.crpg-btn:disabled{opacity:.55;cursor:default}.crpg-btn:focus-visible{outline:2px solid var(--gold);outline-offset:2px}.crpg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:11px;margin:12px 0}.crpg-player{--rank:#b5a491;min-width:0;border:1px solid var(--rank);border-radius:15px;padding:12px;background:linear-gradient(145deg,#2e304b,#1f223a);box-shadow:inset 0 0 20px #ffffff09}.crpg-player-top{display:flex;align-items:center;gap:12px}.crpg-emblem{width:65px;height:65px;flex:none;display:grid;place-items:center;border-radius:50%;border:3px double var(--rank);background:radial-gradient(circle,#504669,#25283f);color:var(--rank);font-size:1.6rem;box-shadow:0 0 14px #0005}.crpg-emblem canvas{width:57px;height:57px;grid-area:1/1}.crpg-emblem span{grid-area:1/1;align-self:end;justify-self:end;font-size:1rem;line-height:1;border-radius:50%;background:#20243a;padding:3px;border:1px solid var(--rank)}.crpg-player strong{color:#fff}.crpg-player .crpg-rank{color:var(--rank);font-weight:700;font-size:.86rem}.crpg-level{font-size:1.6rem;color:var(--rank);font-weight:800;font-variant-numeric:tabular-nums}.crpg-bar{height:8px;background:#42445f;border-radius:999px;overflow:hidden;margin:9px 0 5px}.crpg-bar>span{display:block;height:100%;background:var(--rank);border-radius:999px;transition:width .3s}.crpg-small{font-size:.77rem;color:var(--muted)}.crpg-title{color:var(--rank)!important;font-size:.85rem}.crpg-ledger{display:grid;gap:4px;margin:8px 0}.crpg-ledger>div{display:flex;justify-content:space-between;gap:6px;font-size:.79rem;color:#e6e8fa;padding:6px;background:#23263e;border-radius:7px}.crpg-ledger b{white-space:nowrap;color:#ffe2a4}.crpg-ranks{display:grid;gap:6px;margin:8px 0}.crpg-rank-item{display:grid;grid-template-columns:33px minmax(0,1fr) auto;align-items:center;gap:8px;background:#262940;border:1px solid #4b4e6b;border-radius:9px;padding:8px;font-size:.8rem}.crpg-rank-item>span:first-child{font-size:1.2rem;color:var(--rank);text-align:center}.crpg-rank-item.open{border-color:var(--rank)}.crpg-rank-item.current{box-shadow:inset 3px 0 var(--rank)}.crpg-rank-item small{color:var(--muted)}.crpg-rank-item b{color:var(--rank)}.crpg-panel details summary{cursor:pointer;color:var(--gold);padding:8px 0;font-weight:700}.crpg-status{font-size:.76rem!important;color:var(--muted)!important}.crpg-level-toast{font-weight:700;color:#ffe2a4}.crpg-panel .crpg-player[hidden]{display:none!important}
 @media(max-width:470px){.crpg-emblem{width:52px;height:52px}.crpg-emblem canvas{width:45px;height:45px}.crpg-grid{grid-template-columns:1fr}.crpg-panel{padding:12px}.crpg-level{font-size:1.4rem}}
 @media(prefers-reduced-motion:reduce){.crpg-bar>span{transition:none}}
 `;document.head.append(style);
 const label=(es,en)=>bi(es,en);
 const display=h=>h==='jesus'?'Jesús':'Julie';
 function demoCounts(h){const records=Object.entries(typeof demoScores==='undefined'?{}:demoScores).filter(([,rows])=>Array.isArray(rows)&&rows.some(r=>r.handle===h)).length;return {games:records,improvements:0,records,missions:0};}
 async function exact(query){const r=await query;if(r.error)throw r.error;if(!Number.isSafeInteger(r.count)||r.count<0)throw Error('Invalid count');return r.count;}
 async function fetchCounts(){
  if(state.demo)return HANDLES.map(h=>({handle:h,...progression(demoCounts(h))}));
  // Existing member-only SELECT policies; never write XP or expose a new endpoint.
  const {data:profiles,error}=await db.from('profiles').select('id,handle').in('handle',HANDLES);
  if(error)throw error;if(!Array.isArray(profiles)||!HANDLES.every(h=>profiles.some(p=>p.handle===h)))throw Error('Profiles unavailable');
  return Promise.all(HANDLES.map(async handle=>{
   const id=profiles.find(p=>p.handle===handle).id;
   const count=(table,col,filter)=>exact(filter(db.from(table).select(col,{count:'exact',head:true}).eq('user_id',id)));
   const [games,improvements,records,missions]=await Promise.all([
    count('activity_events','id',q=>q.eq('event','game')),
    count('activity_events','id',q=>q.eq('event','improve')),
    count('game_records','game',q=>q),
    count('mission_awards','mission',q=>q.in('mission',MISSIONS))
   ]);
   return {handle,...progression({games,improvements,records,missions})};
  }));
 }
 function draw(root){if(typeof bbCharacter!=='function')return;for(const c of root.querySelectorAll('canvas[data-crpg-player]')){const ctx=c.getContext('2d');if(!ctx)continue;ctx.clearRect(0,0,c.width,c.height);bbCharacter(ctx,c.width/2,c.height*.72,c.height*.72,c.dataset.crpgPlayer,'arcade-neon');}}
 function playerHTML(p){const rank=p.rank;return `<article class="crpg-player" style="--rank:${rank[4]}"><div class="crpg-player-top"><div class="crpg-emblem" aria-hidden="true"><canvas width="110" height="110" data-crpg-player="${p.handle}"></canvas><span>${rank[3]}</span></div><div><strong>${display(p.handle)}</strong><div class="crpg-rank">${label(rank[1],rank[2])}</div><div class="crpg-level">${label('Nivel','Level')} ${p.level}</div></div></div><p class="crpg-title">${label(rank[5],rank[6])}</p><div class="crpg-bar" role="progressbar" aria-label="${say('Progreso al siguiente nivel','Progress to next level')}" aria-valuemin="0" aria-valuemax="${p.needed}" aria-valuenow="${p.within}"><span style="width:${p.percent.toFixed(2)}%"></span></div><div class="crpg-small">${fmt(p.within)} / ${fmt(p.needed)} XP · ${fmt(p.xp)} XP ${label('totales','total')}</div><p class="crpg-small">${p.nextRank?label('Próximo rango:','Next rank:')+' '+label(p.nextRank[1],p.nextRank[2])+' · '+label('nivel','level')+' '+p.nextRank[0]:label('Rango máximo alcanzado','Highest rank reached')}</p></article>`;}
 function detailHTML(p){return `<div class="crpg-ledger">${[['games','Partidas oficiales registradas','Recorded official games'],['improvements','Récords mejorados','Improved records'],['records','Juegos registrados por período','Games recorded per season'],['missions','Misiones de juegos completadas','Completed game missions']].map(([k,es,en])=>`<div><span>${label(es,en)} · ${fmt(p.counts[k])} × ${WEIGHTS[k]}</span><b>+${fmt(p.counts[k]*WEIGHTS[k])} XP</b></div>`).join('')}</div>`;}
 function rankHTML(p){return `<div class="crpg-ranks">${RANKS.map(r=>`<div class="crpg-rank-item ${p.level>=r[0]?'open':''} ${p.rank[0]===r[0]?'current':''}" style="--rank:${r[4]}"><span aria-hidden="true">${r[3]}</span><span><b>${label(r[1],r[2])}</b><br><small>${label('Nivel','Level')} ${r[0]} · ${label(r[5],r[6])}</small></span><small>${p.level>=r[0]?label('✓ Disponible','✓ Available'):label('Bloqueado','Locked')}</small></div>`).join('')}</div>`;}
 let cached=null,lastRead=0,inflight=null,cacheOwner=null;
 async function read(owner,force=false){if(cacheOwner!==owner){cached=null;lastRead=0;inflight=null;cacheOwner=owner;}
  if(inflight)return inflight;if(!force&&cached&&Date.now()-lastRead<45000)return cached;
  const request=fetchCounts().then(data=>{if(cacheOwner===owner&&state.profile?.id===owner){cached=data;lastRead=Date.now();}return data;});inflight=request;try{return await request;}finally{if(inflight===request)inflight=null;}
 }
 function mount(page){
  const main=document.getElementById('main');if(!main||!state.profile||main.querySelector('.crpg-panel'))return;
  const owner=state.profile.id,handle=state.profile.handle,v=state.version;if(!HANDLES.includes(handle))return;
  if(page==='games'&&!main.querySelector('.ca-hero'))return;
  const slots=page==='profile'?[['mine',main.querySelector('#profile-panel-mine')],['partner',main.querySelector('#profile-panel-partner')]].filter(x=>x[1]):[['both',main]];
  if(!slots.length)return;
  const panels=slots.map(([kind,container])=>{const panel=document.createElement('section');panel.className='crpg-panel';panel.dataset.crpgKind=kind;panel.innerHTML=`<div class="crpg-head"><div><div class="crpg-kicker">✦ JxJ · RPG</div><h2>${label('Experiencia y rangos','Experience & ranks')}</h2></div><button class="crpg-btn" data-crpg-refresh>${label('Actualizar','Refresh')}</button></div><p data-crpg-status class="crpg-status" role="status">${label('Consultando historial…','Loading history…')}</p><div data-crpg-body></div>`;if(page==='games'){const anchor=main.querySelector('.cs-season')||main.querySelector('.ca-hero');anchor.after(panel);}else{const card=container.querySelector('[data-title-owner]')||container.querySelector('.game-panel');if(card)card.after(panel);else container.prepend(panel);}return panel;});
  let active=true,busy=false,priorLevel=null,first=true;
  const valid=()=>active&&state.version===v&&state.profile?.id===owner&&state.page===page&&panels.every(p=>p.isConnected);
  function render(data){const mine=data.find(p=>p.handle===handle);if(!mine)return;
   for(const panel of panels){const kind=panel.dataset.crpgKind,rows=kind==='both'?data:kind==='mine'?[mine]:data.filter(p=>p.handle!==handle);const subject=rows.length===1?rows[0]:mine;const body=panel.querySelector('[data-crpg-body]');const open=[...body.querySelectorAll('details')].map(d=>d.open);body.innerHTML=`<p>${label('Tu progreso histórico no se reinicia al cerrar una temporada.','Your lifetime progress does not reset when a season ends.')}</p><div class="crpg-grid">${rows.map(playerHTML).join('')}</div><details ${open[0]?'open':''}><summary>${label('Cómo se obtiene la experiencia','How experience is earned')}</summary>${detailHTML(subject)}<p class="crpg-small">${label('Cada juego registrado por temporada cuenta una vez en esa categoría. No hay XP de entrenamiento local, compras ni apuestas.','Each game recorded per season counts once in that category. Local training, purchases and wagers do not grant XP.')}</p></details><details ${open[1]?'open':''}><summary>${label('Camino de rangos y títulos','Rank & title path')}</summary>${rankHTML(subject)}<p class="crpg-small">${label('Los marcos y títulos RPG se muestran automáticamente aquí. No reemplazan los títulos ni marcos de perfil que ya tienes.','RPG frames and titles appear here automatically. They do not replace your existing profile titles or frames.')}</p></details><p class="crpg-small">${label('La experiencia no modifica las coronas, monedas ni récords.','Experience does not change crowns, coins or records.')}</p>`;
   }
   if(!first&&priorLevel!==null&&mine.level>priorLevel)toast(say('¡Subiste al nivel '+mine.level+'!','You reached level '+mine.level+'!'));
   priorLevel=mine.level;first=false;panels.forEach(draw);
  }
  async function refresh(force=false){if(!valid()||busy||document.hidden)return;busy=true;panels.forEach(p=>p.querySelector('[data-crpg-refresh]').disabled=true);try{const data=await read(owner,force);if(!valid())return;render(data);panels.forEach(p=>p.querySelector('[data-crpg-status]').textContent=state.demo?say('Modo de prueba · no persistente','Demo mode · not persistent'):say('Historial sincronizado: ','History synced: ')+new Date(lastRead||Date.now()).toLocaleTimeString(UniverseI18n.locale(),{hour:'2-digit',minute:'2-digit'}));}catch(e){if(valid())panels.forEach(p=>p.querySelector('[data-crpg-status]').textContent=say('No pudimos consultar el historial. Pulsa Actualizar.','Could not load history. Press Refresh.'));console.warn('Crown RPG',e);}finally{busy=false;if(valid())panels.forEach(p=>p.querySelector('[data-crpg-refresh]').disabled=false);}}
  panels.forEach(p=>p.querySelector('[data-crpg-refresh]').onclick=()=>refresh(true));const timer=setInterval(()=>refresh(true),90000);const onVisible=()=>{if(!document.hidden)refresh(true);};const onScore=()=>{if(valid())refresh(true);};const onArt=()=>{if(valid())panels.forEach(draw);};
  document.addEventListener('visibilitychange',onVisible);window.addEventListener('jj-crown-score-saved',onScore);window.addEventListener('bb-art-ready',onArt);
  JJ.cleanups.push(()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',onVisible);window.removeEventListener('jj-crown-score-saved',onScore);window.removeEventListener('bb-art-ready',onArt);});
  refresh();
 }
 const prior=navigate;let request=0;navigate=async function(page){const n=++request;await prior(page);if(n!==request||!state.profile||!['games','profile'].includes(state.page)||!['games','puzzles','profile'].includes(page))return;try{mount(state.page);}catch(e){console.warn('Crown RPG panel',e);}};
 const previousSave=saveScore;saveScore=async function(...args){const owner=state.profile?.id;const result=await previousSave(...args);if(owner&&state.profile?.id===owner){cached=null;lastRead=0;window.dispatchEvent(new Event('jj-crown-score-saved'));}return result;};
 const previousLogout=logout;logout=async function(...args){cached=null;lastRead=0;cacheOwner=null;inflight=null;return previousLogout(...args);};
})();
