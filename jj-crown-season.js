'use strict';
(function crownSeason(){
 'use strict';
 const DAY=86400000,ZONE='America/Matamoros',anchor=Date.UTC(2026,8,28),handles=['jesus','julisa'];
 const stages=[
  {from:1,to:3,es:'El despertar',en:'The awakening',desc:['Registra tus primeros tres juegos oficiales.','Record your first three official games.'],goal:3},
  {from:4,to:7,es:'La rivalidad',en:'The rivalry',desc:['Explora cinco juegos y busca tus primeros lugares.','Explore five games and aim for first places.'],goal:5},
  {from:8,to:10,es:'La conquista',en:'The conquest',desc:['Amplía tu dominio a siete juegos diferentes.','Expand your mastery to seven different games.'],goal:7},
  {from:11,to:13,es:'La remontada',en:'The comeback',desc:['Pon a prueba nueve juegos y recupera tus récords.','Try nine games and reclaim your records.'],goal:9},
  {from:14,to:14,es:'La batalla final',en:'The final battle',desc:['Última oportunidad para conquistar primeros lugares.','Last chance to claim first places.'],goal:10}
 ];
 const THEMES=[['Reino de cristal','Crystal kingdom'],['Constelación de corazones','Constellation of hearts'],['Bosque encantado','Enchanted forest'],['Palacio de estrellas','Palace of stars'],['Aurora del universo','Aurora of the universe'],['Reino de luz','Kingdom of light'],['Archipiélago lunar','Lunar archipelago'],['Trono del sol','Throne of the sun'],['Jardín de recuerdos','Garden of memories'],['Castillo encantado','Enchanted castle'],['Reino de los recuerdos','Kingdom of memories'],['Reino de invierno','Winter kingdom']];
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 function parts(ms){return Object.fromEntries(formatter.formatToParts(new Date(ms)).map(p=>[p.type,p.value]));}
 function dayNumber(ms){const p=parts(ms);return Date.UTC(+p.year,+p.month-1,+p.day);}
 function parseDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const d=Date.parse(s+'T00:00:00Z');return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===s?d:NaN;}
 function midnight(s){const target=parseDate(s);if(!Number.isFinite(target))return NaN;let guess=target;for(let i=0;i<4;i++){const p=parts(guess),wall=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);const delta=target-wall;guess+=delta;if(!delta)break;}return guess;}
 function calendar(end,now=Date.now()){const endDay=parseDate(end),start=endDay-14*DAY,day=1+Math.floor((dayNumber(now)-start)/DAY),left=Math.max(0,midnight(end)-now);if(!Number.isFinite(endDay))return null;return {end,start,day,remaining:left,expired:day>14||left===0,early:day<1,number:1+Math.floor((start-anchor)/(14*DAY)),theme:THEMES[new Date(start+7*DAY).getUTCMonth()],stage:stages.findIndex(x=>day>=x.from&&day<=x.to)};}
 function analyze(data,catalog){
  const byId=new Map(),counts={jesus:0,julisa:0},played={jesus:0,julisa:0};
  for(const c of catalog||[]){if(!c?.game||byId.has(c.game))continue;const rows={};for(const h of handles){const row=(data?.scores||[]).find(r=>r.game===c.game&&r.profiles?.handle===h&&r.best!=null&&Number.isFinite(Number(r.best)));rows[h]=row?Number(row.best):null;if(rows[h]!==null)played[h]++;}
   const a=rows.jesus,b=rows.julisa;let leader='none';if(a!==null&&b!==null)leader=a===b?'tie':(c.lower_wins?a<b:a>b)?'jesus':'julisa';else if(a!==null)leader='jesus';else if(b!==null)leader='julisa';for(const h of handles)if(leader===h||leader==='tie')counts[h]++;
   byId.set(c.game,{id:c.game,lower:!!c.lower_wins,rows,leader,both:a!==null&&b!==null});
  }
  const items=[...byId.values()],contested=items.filter(g=>g.both).length,ties=items.filter(g=>g.leader==='tie').length,unplayed=items.filter(g=>g.leader==='none').length;
  return {items,counts,played,contested,ties,unplayed,winner:counts.jesus===counts.julisa?(counts.jesus?'tie':'none'):counts.jesus>counts.julisa?'jesus':'julisa'};
 }
 const style=document.createElement('style');style.id='crown-season-style';style.textContent=`
 .cs-season{--gold:#f1cb83;--blue:#a5c5ff;--muted:#c4cce5;background:radial-gradient(ellipse at 80% 0%,#3d325f,transparent 55%),#161a30;border:1px solid #70638e;color:#f5f3ff;border-radius:22px;padding:clamp(13px,2.5vw,25px);margin:14px 0;box-sizing:border-box}.cs-season h2,.cs-season h3{color:#ffedc7;margin:.45em 0}.cs-season p{color:var(--muted);line-height:1.45;margin:7px 0}.cs-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}.cs-kicker{color:var(--gold);font-size:.73rem;letter-spacing:.1em;text-transform:uppercase}.cs-clock{font-size:clamp(1.05rem,3vw,1.75rem);font-weight:800;font-variant-numeric:tabular-nums;color:var(--gold);white-space:nowrap}.cs-steps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:16px 0}.cs-step{background:#252945;border:1px solid #555676;border-radius:11px;padding:8px;text-align:center;min-width:0}.cs-step small{display:block;color:var(--muted);font-size:.68rem}.cs-step strong{display:block;font-size:.79rem;overflow-wrap:anywhere;color:#ecedff}.cs-step.current{border-color:var(--gold);background:#443857}.cs-step.current strong{color:#ffe3aa}.cs-step.past{border-color:#7b9e95}.cs-progress{height:7px;background:#383a54;border-radius:999px;overflow:hidden;margin:10px 0}.cs-progress>span{height:100%;display:block;background:linear-gradient(90deg,#a58dd6,#f1cb83);border-radius:999px}.cs-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0}.cs-stat{border:1px solid #ffffff29;border-radius:13px;background:#252942;padding:11px}.cs-stat b{color:var(--gold);font-size:1.6rem;font-variant-numeric:tabular-nums}.cs-stat:nth-child(2) b{color:var(--blue)}.cs-stat small{display:block;color:var(--muted)}.cs-spot{border:1px solid #766991;border-radius:13px;background:#302a47;padding:12px;margin:12px 0}.cs-spot strong{color:#ffe3aa}.cs-btn{font:inherit;font-size:.83rem;border:1px solid #9386ba;border-radius:9px;background:#343052;color:#fff;padding:8px 12px;min-height:38px;cursor:pointer}.cs-btn:hover,.cs-btn:focus-visible{border-color:var(--gold);outline-color:var(--gold)}.cs-btn:disabled{opacity:.6;cursor:default}.cs-status{font-size:.76rem;color:var(--muted)!important}.cs-filter{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.cs-filter button[aria-pressed=true]{background:var(--gold);color:#201b30;border-color:var(--gold);font-weight:700}.cs-table-wrap{overflow-x:auto}.cs-table{width:100%;border-collapse:collapse;font-size:.8rem;line-height:1.4;color:#f4efff}.cs-table th,.cs-table td{padding:8px 5px;border-bottom:1px solid #ffffff19;text-align:left}.cs-table th{color:var(--muted);font-weight:600}.cs-table td:nth-child(2),.cs-table td:nth-child(3){white-space:nowrap;font-variant-numeric:tabular-nums}.cs-state{display:inline-block;border:1px solid #80769a;border-radius:8px;padding:3px 5px;font-size:.72rem;color:#e4ddf9}.cs-state.jesus{color:var(--gold);border-color:#c49a66}.cs-state.julisa{color:var(--blue);border-color:#7d9bcf}.cs-state.tie{color:#aee0c8;border-color:#86b9a1}.cs-card-marker{display:block;color:#f4d39a!important;font-size:.76rem;margin:6px 0;line-height:1.35}.cs-missions{display:grid;gap:6px;margin:10px 0}.cs-mission{display:flex;justify-content:space-between;gap:8px;background:#242842;border-radius:9px;padding:8px;color:#e5eaff;font-size:.8rem}.cs-season details summary{cursor:pointer;color:var(--gold);font-weight:700;padding:10px 0}
 @media(max-width:560px){.cs-steps{grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}.cs-step{padding:6px 2px}.cs-step strong{font-size:.63rem}.cs-step small{font-size:.62rem}.cs-table{font-size:.72rem}.cs-table th,.cs-table td{padding:6px 3px}.cs-state{font-size:.65rem}}
 `;document.head.append(style);
 const label=(id)=>bi(JJ.games[id]?.es||esc(id),JJ.games[id]?.en||esc(id));
 const player=h=>h==='jesus'?'Jesús':'Julie';
 const fmt=(n,lower)=>n===null?'—':lower?(n/1000).toFixed(2)+' s':n+' pts';
 const status=(item)=>item.leader==='none'?bi('Por jugar','Unplayed'):item.leader==='tie'?bi('Empate','Tie'):item.both?player(item.leader):player(item.leader)+' · '+bi('Sin rival','Unopposed');
 const vsIds=['tictactoe','wands','secretpuzzle'];
 function eligible(id,main){if(vsIds.includes(id))return sectionAllowed('vs')&&sectionAllowed(id==='secretpuzzle'?'secretpuzzle':'puzzles');return !!main.querySelector('[data-ca-game="'+id+'"]')&&(id==='maze'||id==='wordsearch'?sectionAllowed('puzzles'):universeAllowed('games'));}
 function safePlay(id,main){
  if(!eligible(id,main))return;
  if(main.querySelector('button:disabled[id^="start-"]'))return toast(say('Termina primero tu partida actual.','Finish your current round first.'));
  if(vsIds.includes(id))return navigate('vs');
  const card=main.querySelector('[data-ca-game="'+id+'"]');if(!card)return;
  // Reveal the official card using the existing filter; never launch a hidden game.
  main.querySelector('[data-ca-filter="all"]')?.click();card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
  const button=card.tagName==='BUTTON'?card:card.querySelector('#start-'+id+', [data-play-game], [data-arcade]');button?.focus({preventScroll:true});
 }
 function mount(main){
  if(!main?.querySelector('.ca-hero')||main.querySelector('.cs-season')||!state.profile)return;
  const owner=state.profile.id,handle=state.profile.handle,v=state.version,panel=document.createElement('section');panel.className='cs-season';panel.innerHTML=`<div class="cs-top"><div><div class="cs-kicker">♛ JxJ · ${bi('Temporada de coronas','Crown season')}</div><h2>${bi('La conquista','The conquest')}</h2></div><button class="cs-btn" data-cs-refresh>${bi('Actualizar','Refresh')}</button></div><p class="cs-status" data-cs-status role="status">${bi('Consultando la temporada oficial…','Loading the official season…')}</p><div data-cs-content></div>`;main.querySelector('.ca-hero').after(panel);
  const q=s=>panel.querySelector(s),valid=()=>panel.isConnected&&state.version===v&&state.profile?.id===owner&&state.page==='games';let data=null,catalog=null,stats=null,filter='all',busy=false,lastSync=0,lastRenderDay=null,active=true,expanded=false,missionsExpanded=false;
  function repaintTable(){
   if(!stats||!q('[data-cs-table]'))return;
   const table=q('[data-cs-table]');const items=stats.items.filter(g=>filter==='all'||filter==='mine'&&(g.leader===handle||g.leader==='tie')||filter==='rival'&&g.leader!==handle&&g.leader!=='tie'&&g.leader!=='none'||filter==='new'&&g.rows[handle]===null||filter==='ties'&&g.leader==='tie');
   table.innerHTML=items.length?items.map(g=>`<tr><td>${label(g.id)}</td><td>${fmt(g.rows.jesus,g.lower)}</td><td>${fmt(g.rows.julisa,g.lower)}</td><td><span class="cs-state ${g.leader}">${status(g)}</span></td></tr>`).join(''):`<tr><td colspan="4">${bi('Sin juegos en esta categoría.','No games in this category.')}</td></tr>`;
   panel.querySelectorAll('[data-cs-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.csFilter===filter)));
  }
  function updateCards(){
   if(!stats)return;
   for(const card of main.querySelectorAll('[data-ca-game]')){const g=stats.items.find(x=>x.id===card.dataset.caGame);if(!g)continue;let marker=card.querySelector('.cs-card-marker');if(!marker){marker=document.createElement('span');marker.className='cs-card-marker';(card.querySelector('.ca-meta')||card.firstElementChild)?.after(marker);}
    marker.innerHTML=bi('Temporada:','Season:')+' '+status(g);
   }
   for(const h of handles){const total=main.querySelector('[data-ca-total="'+h+'"]'),first=main.querySelector('[data-ca-first="'+h+'"]');if(total)total.textContent=data.crowns?.find(x=>x.handle===h)?.total??'—';if(first)first.textContent=stats.counts[h]+'/'+stats.items.length;}
   const end=main.querySelector('[data-ca-end]');if(end)end.textContent=jjDate(data.period_end);
  }
  function render(){
   if(!valid()||!data||!stats)return;
   const c=calendar(data.period_end);if(!c)return;
   lastRenderDay=c.day;
   const step=stages[Math.max(0,Math.min(4,c.stage<0?c.expired?4:0:c.stage))],mine=stats.played[handle]||0,other=handle==='jesus'?'julisa':'jesus',goal=Math.min(step.goal,stats.items.length),gap=stats.counts[other]-stats.counts[handle];
   const choices=stats.items.filter(g=>eligible(g.id,main));const pool=choices.slice().sort((a,b)=>a.id.localeCompare(b.id));
   const featured=pool.length?pool[((Math.max(0,c.number)*17+Math.max(1,c.day)-1)%pool.length+pool.length)%pool.length]:null;
   const lead=stats.winner==='none'?bi('Sin récords todavía','No records yet'):stats.winner==='tie'?bi('Empate provisional','Provisional tie'):player(stats.winner)+' · '+bi('Liderazgo provisional','Provisional lead');
   const missionIds=['game1','games3','variety','leader','improve','puzzle','games10','variety5'];
   const missionRows=(data.missions||[]).filter(m=>missionIds.includes(m.id)).map(m=>{const def=missionDefinitions.find(d=>d[0]===m.id);return def?`<div class="cs-mission"><span>${bi(def[1],def[2])}</span><strong>${Math.min(Number(m.progress)||0,Number(m.target)||0)}/${Number(m.target)||0}${m.claimed?' ✓':''}</strong></div>`:'';}).join('');
   q('[data-cs-content]').innerHTML=`<div class="cs-top"><div><span class="cs-kicker">${bi('Temporada','Season')} ${c.number} · ${bi(...c.theme)}</span><h3>${bi(step.es,step.en)}</h3><p>${bi('Día','Day')} ${Math.min(14,Math.max(1,c.day))}/14 · ${jjDate(new Date(c.start).toISOString().slice(0,10))} – ${jjDate(c.end)}</p></div><div><small>${bi('Tiempo restante','Time remaining')}</small><div class="cs-clock" data-cs-clock>—</div></div></div><div class="cs-progress" role="progressbar" aria-label="${say('Progreso de temporada','Season progress')}" aria-valuemin="0" aria-valuemax="14" aria-valuenow="${Math.max(0,Math.min(14,c.day))}"><span style="width:${Math.max(0,Math.min(100,c.day/14*100))}%"></span></div><div class="cs-steps">${stages.map((s,i)=>`<div class="cs-step ${i===c.stage?'current':i<c.stage?'past':''}"><small>${s.from===s.to?s.from:s.from+'–'+s.to}</small><strong>${bi(s.es,s.en)}</strong></div>`).join('')}</div><div class="cs-stat-grid">${handles.map(h=>`<div class="cs-stat"><strong>${player(h)}</strong><br><b>${stats.counts[h]}/${stats.items.length}</b><small>${bi('Primeros lugares','First places')} · ${stats.played[h]} ${bi('juegos registrados','games recorded')}</small></div>`).join('')}</div><p><strong>${lead}</strong> · ${stats.contested} ${bi('duelos por récord','contested games')} · ${stats.ties} ${bi('empates','ties')} · ${stats.unplayed} ${bi('sin jugar','unplayed')}</p><div class="cs-spot"><strong>${bi('Objetivo de etapa','Stage objective')}</strong><p>${bi(...step.desc)}</p><div class="cs-progress" role="progressbar" aria-label="${say('Juegos registrados','Games recorded')}" aria-valuemax="${goal}" aria-valuemin="0" aria-valuenow="${Math.min(mine,goal)}"><span style="width:${goal?Math.min(100,mine/goal*100):0}%"></span></div><p>${Math.min(mine,goal)}/${goal} ${bi('juegos distintos en esta temporada','different games this season')} ${mine>=goal?'✓':''}</p><small>${gap>0?bi('Para empatar el marcador necesitas '+gap+' primeros lugares netos.','To tie the standings you need '+gap+' net first places.'):gap===0?bi('¡La carrera sigue abierta!','The race is still open!'):bi('Vas delante por '+(-gap)+' primeros lugares.','You lead by '+(-gap)+' first places.')}</small></div>${featured?`<div class="cs-spot"><strong>✦ ${bi('Reto destacado del día','Featured challenge of the day')}</strong><h3>${label(featured.id)}</h3><p>${featured.rows[handle]===null?bi('Registra tu primera marca oficial.','Set your first official record.'):featured.leader===other?bi('Intenta igualar o superar el récord rival.','Try to match or beat your rival’s record.'):bi('Entrena y mejora tu propia marca.','Practice and improve your own record.')}</p><button class="cs-btn" data-cs-play="${esc(featured.id)}">${bi(vsIds.includes(featured.id)?'Abrir Vs':'Ver juego oficial',vsIds.includes(featured.id)?'Open Vs':'View official game')}</button></div>`:''}<details data-cs-details ${expanded?'open':''}><summary>${bi('Mapa de conquistas · '+stats.items.length+' juegos','Conquest map · '+stats.items.length+' games')}</summary><div class="cs-filter">${[['all','Todos','All'],['mine','Mis primeros','My firsts'],['rival','Del rival','Rival’s'],['new','Por jugar','Not played'],['ties','Empates','Ties']].map(([id,es,en])=>`<button class="cs-btn" data-cs-filter="${id}" aria-pressed="${filter===id}">${bi(es,en)}</button>`).join('')}</div><div class="cs-table-wrap"><table class="cs-table"><thead><tr><th>${bi('Juego','Game')}</th><th>Jesús</th><th>Julie</th><th>${bi('Lidera','Leader')}</th></tr></thead><tbody data-cs-table></tbody></table></div></details>${missionRows?`<details data-cs-mission-details ${missionsExpanded?'open':''}><summary>${bi('Misiones JJ vinculadas','Related JJ missions')}</summary><p>${bi('Misiones semanales existentes. Sus premios siguen las reglas actuales; el reto destacado y las etapas no otorgan monedas adicionales.','Existing weekly missions. Their rewards follow current rules; featured challenges and stages grant no extra coins.')}</p><div class="cs-missions">${missionRows}</div>${sectionAllowed('missions')?`<button class="cs-btn" data-cs-missions>${bi('Abrir misiones','Open missions')}</button>`:''}</details>`:''}<p class="cs-status">${bi('Las etapas son objetivos orientativos, no requisitos para ganar. Solo los récords oficiales deciden la corona. En empate ambos ganan; sin récords no se otorga corona.','Stages are suggested goals, not requirements to win. Only official records decide the crown. Both win on a tie; no records means no crown.')}</p>`;
   q('[data-cs-details]').ontoggle=e=>expanded=e.currentTarget.open;const md=q('[data-cs-mission-details]');if(md)md.ontoggle=e=>missionsExpanded=e.currentTarget.open;
   panel.querySelectorAll('[data-cs-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.csFilter;repaintTable();});q('[data-cs-play]')?.addEventListener('click',e=>{if(!calendar(data.period_end)?.expired)safePlay(e.currentTarget.dataset.csPlay,main);});q('[data-cs-missions]')?.addEventListener('click',()=>{if(sectionAllowed('missions'))navigate('missions');});
   repaintTable();updateCards();clock();
  }
  function clock(){
   if(!active||!valid()||!data)return;const c=calendar(data.period_end);if(!c)return;
   const el=q('[data-cs-clock]');if(!el)return;
   if(c.expired||c.early){el.textContent=say('Actualizando…','Updating…');q('[data-cs-play]')?.setAttribute('disabled','');if(!busy&&Date.now()-lastSync>5000)refresh();return;}
   const sec=Math.ceil(c.remaining/1000),days=Math.floor(sec/86400),hh=Math.floor(sec%86400/3600),mm=Math.floor(sec%3600/60),ss=sec%60;el.textContent=`${days}d ${[hh,mm,ss].map(n=>String(n).padStart(2,'0')).join(':')}`;
   if(c.day!==lastRenderDay)render();
  }
  async function refresh(){
   if(!active||!valid()||busy||document.hidden)return;busy=true;lastSync=Date.now();q('[data-cs-refresh]').disabled=true;
   try{
    const d=state.demo?{...demoDashboard(),period_end:new Date(anchor+(Math.floor((dayNumber(Date.now())-anchor)/(14*DAY))+1)*14*DAY).toISOString().slice(0,10)}:await rpc('jj_dashboard');
    if(!valid())return;
    const comp=state.demo?{catalog:Object.entries(JJ.games).map(([game,g])=>({game,lower_wins:g.lower}))}:await rpc('jj_competition');
    if(!valid())return;
    if(!Array.isArray(d?.scores)||!Array.isArray(comp?.catalog)||!comp.catalog.length||!calendar(d.period_end))throw Error('Invalid season data');
    const c=calendar(d.period_end);if(c.expired||c.early)throw Error('Season rollover pending');
    data=d;catalog=comp.catalog;stats=analyze(d,catalog);JJ.dashboard=d;
    render();q('[data-cs-status]').textContent=say('Datos oficiales actualizados: ','Official data updated: ')+new Date().toLocaleTimeString(UniverseI18n.locale(),{hour:'2-digit',minute:'2-digit',timeZone:ZONE})+(state.demo?say(' · Simulación',' · Demo'):'');
   }catch(e){if(valid())q('[data-cs-status]').textContent=data?say('No se pudo actualizar; se muestran los últimos datos confirmados.','Refresh failed; showing last confirmed data.'):say('No se pudo cargar la temporada. Pulsa Actualizar.','Could not load the season. Press Refresh.');}
   finally{busy=false;if(valid())q('[data-cs-refresh]').disabled=false;}
  }
  q('[data-cs-refresh]').onclick=refresh;const t=setInterval(clock,1000),poll=setInterval(refresh,60000);
  const visible=()=>{if(!document.hidden)refresh();};document.addEventListener('visibilitychange',visible);
  const changed=()=>{if(valid())refresh();};window.addEventListener('jj-crown-score-saved',changed);
  JJ.cleanups.push(()=>{active=false;clearInterval(t);clearInterval(poll);document.removeEventListener('visibilitychange',visible);window.removeEventListener('jj-crown-score-saved',changed);});
  refresh();
 }
 const prior=navigate;let req=0;navigate=async function(page){const n=++req;await prior(page);if(n===req&&state.page==='games'&&['games','puzzles'].includes(page)){try{mount(document.getElementById('main'));}catch(e){console.warn('Crown season panel',e);}}};
 const oldFinish=finishGame;finishGame=async function(...args){await oldFinish(...args);window.dispatchEvent(new Event('jj-crown-score-saved'));};
})();
