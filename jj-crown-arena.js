'use strict';
(function installCrownArena(){
 'use strict';
 const CAT={giftcraft:['skill','60 s','★★☆','🎁'],snowdash:['skill','3 ♥','★★★','❄'],
  memory:['mind','2–4 min','★☆☆','♡'],reaction:['skill','5–10 s','★☆☆','⚡'],pumpkins:['skill','20 s','★★☆','🎃'],sequence:['mind','1–5 min','★★☆','🔮'],arithmetic:['mind','60 s','★★☆','🧪'],typing:['mind','1 min','★★☆','📜'],pairs:['mind','1–3 min','★☆☆','🧩'],lights:['mind','1–4 min','★★★','✦'],colorfocus:['skill','45 s','★★☆','◉'],numbertrail:['skill','1–2 min','★★☆','🔢'],higherlower:['luck','1–2 min','★☆☆','♦'],starmap:['mind','1–5 min','★★★','✧'],balance:['skill','1–2 min','★★☆','◎'],wordsearch:['puzzle','2–10 min','★★☆','🔎'],maze:['puzzle','2–10 min','★★☆','🌀']
 };
 const FILTERS=[['all','Todos','All'],['skill','Reflejos','Reflexes'],['mind','Memoria y lógica','Memory & logic'],['puzzle','Puzles','Puzzles'],['luck','Azar','Chance']];
 const css=document.createElement('style');
 css.id='crown-arena-style';
 css.textContent=`
 .ca-hero,.ca-zone,.ca-grid,.ca-controls{--ca-gold:#f3ca82;--ca-blue:#a7c7ff;--ca-muted:#c6cce6;color:#f6f3ff;box-sizing:border-box}
 .ca-hero{position:relative;isolation:isolate;overflow:hidden;border:1px solid #6d6397;border-radius:26px;background:radial-gradient(ellipse at 80% 20%,#40326f 0,transparent 52%),radial-gradient(ellipse at 10% 100%,#24396b 0,transparent 60%),#11152b;padding:clamp(17px,3vw,36px);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:18px;align-items:center;margin:0 0 20px;box-shadow:0 14px 32px #070a1d55}
 .ca-hero:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.65;background-image:radial-gradient(circle,#ffe4a1 1px,transparent 1.8px),radial-gradient(circle,#bfcfff 1px,transparent 1.7px);background-size:67px 73px,109px 91px;background-position:12px 8px,38px 35px;pointer-events:none}
 .ca-kicker{font-size:.73rem;letter-spacing:.17em;text-transform:uppercase;color:var(--ca-gold);font-weight:800}
 .ca-hero h1{font-size:clamp(1.9rem,4vw,3.65rem);line-height:1.04;margin:10px 0;color:#fff4d8;letter-spacing:-.035em;text-shadow:0 2px 20px #e9c58240}
 .ca-hero p{color:var(--ca-muted);margin:8px 0;line-height:1.5}
 .ca-stage{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:5px;align-items:end;min-width:0;isolation:isolate}
 .ca-stage:before{content:"";position:absolute;z-index:-1;inset:8% 0 18%;border-radius:50%;background:radial-gradient(ellipse,#9775df65,transparent 70%);border-bottom:1px solid #f5d19666}
 .ca-player{text-align:center;min-width:0}.ca-player canvas{width:100%;max-width:210px;height:auto;display:block;margin:0 auto;filter:drop-shadow(0 8px 10px #0008)}
 .ca-player strong{display:block;font-size:.85rem;color:#fff}.ca-player small{display:block;color:var(--ca-gold);font-size:.75rem;margin-top:4px}
 .ca-score{display:flex;gap:10px;flex-wrap:wrap;margin-top:15px}.ca-score>div{flex:1;min-width:90px;padding:10px;border:1px solid #ffffff27;border-radius:13px;background:#11152caa}.ca-score strong{display:block;font-size:1.5rem;color:#f8d78e;font-variant-numeric:tabular-nums}.ca-score small{color:#c7d3ef;font-size:.74rem}
 .ca-zone{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:10px;margin:16px 0 22px}.ca-zone button{display:flex;align-items:flex-start;flex-direction:column;text-align:left;gap:5px;border:1px solid #57577b;border-radius:16px;background:linear-gradient(145deg,#262a47,#151a30);color:#fff;padding:15px;cursor:pointer;font:inherit;min-height:96px}.ca-zone button:hover,.ca-zone button:focus-visible{border-color:#f3ca82}.ca-zone b{color:#f8dd9f;font-size:1.35rem}.ca-zone small{color:#c0c8e3;line-height:1.35}
 .ca-controls{padding:16px;background:#171b30;border:1px solid #494c6d;border-radius:18px;margin:16px 0 12px}.ca-controls h2{color:#fff;margin:0 0 9px;font-size:1.15rem}.ca-filters{display:flex;gap:8px;flex-wrap:wrap}.ca-filter{font:inherit;font-size:.82rem;border:1px solid #666b8a;background:#252b47;color:#e2e7ff;border-radius:999px;padding:9px 12px;cursor:pointer}.ca-filter[aria-pressed="true"]{background:#f3ca82;color:#211b2b;border-color:#f3ca82;font-weight:800}.ca-filter:focus-visible,.ca-zone button:focus-visible{outline:2px solid #fff;outline-offset:3px}.ca-count{color:#c6cce6;font-size:.8rem;margin:10px 0 0}
 .ca-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:13px;margin:0 0 18px;align-items:start}
 .ca-grid>.ca-card{position:relative;min-width:0;box-sizing:border-box;background:linear-gradient(150deg,#272b49,#171b30 72%);border:1px solid #585a7b;border-radius:18px;padding:15px;color:#f3f4ff;overflow:hidden;box-shadow:0 8px 20px #10102035;align-self:stretch}
 .ca-grid>.ca-card[hidden]{display:none!important}.ca-grid .ca-card h3,.ca-grid .ca-card>strong{color:#fff4d8;font-size:1.08rem;line-height:1.35;margin:4px 0 8px}.ca-grid .ca-card .hint,.ca-grid .ca-card .game-status{color:#c6cce6}.ca-grid .ca-card .leaderboard{color:#e4e7ff;font-size:.83rem}.ca-grid .ca-card .leaderboard th{color:#a9badb}.ca-grid .ca-card .game-symbol{display:none}.ca-cover{display:flex;align-items:center;justify-content:space-between;min-height:70px;border-radius:12px;padding:12px;margin-bottom:10px;background:radial-gradient(circle at 22% 35%,#9279d55e,transparent 70%),linear-gradient(120deg,#28375b,#343052);border:1px solid #ffffff19}.ca-cover canvas{width:92px;height:102px;object-fit:contain;flex:none}.ca-cover b{font-size:2.25rem;line-height:1;color:#ffe2a1;text-shadow:0 2px 9px #0005}.ca-cover span{color:#f3ca82;font-size:.77rem;letter-spacing:.06em}.ca-card[data-ca-category="skill"] .ca-cover{background:linear-gradient(135deg,#243d68,#173849)}.ca-card[data-ca-category="puzzle"] .ca-cover{background:linear-gradient(135deg,#3e355b,#5d3347)}.ca-card[data-ca-category="luck"] .ca-cover{background:linear-gradient(135deg,#56432c,#392d50)}.ca-meta{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 11px}.ca-meta span{font-size:.72rem;border:1px solid #ffffff24;border-radius:999px;padding:4px 7px;color:#e2e7ff}.ca-meta .ca-crown{color:#ffdc98;border-color:#e6be7460}.ca-grid .ca-card>.btn{margin-top:8px;min-height:40px}.ca-grid button.ca-card{text-align:left;display:flex;flex-direction:column;align-items:stretch;font:inherit;cursor:pointer}.ca-grid button.ca-card:focus-visible{outline:2px solid #f3ca82;outline-offset:3px}.ca-puzzle-record{display:block;font-size:.8rem;color:#c7cde4;margin:5px 0}
 .ca-note{color:#c9cfe9;background:#171b30;border:1px solid #494c6d;border-radius:12px;padding:12px 15px;line-height:1.5;margin:10px 0 20px;font-size:.83rem}
 @media(max-width:640px){.ca-hero{grid-template-columns:1fr;padding:16px;gap:8px}.ca-stage{max-width:330px;margin:auto;width:100%}.ca-player canvas{max-width:145px}.ca-zone{grid-template-columns:repeat(2,minmax(0,1fr))}.ca-grid{grid-template-columns:1fr}.ca-score>div{min-width:70px}}
 @media(prefers-reduced-motion:no-preference){.ca-zone button,.ca-filter{transition:border-color .18s,background .18s}.ca-player canvas{animation:ca-float 4s ease-in-out infinite}.ca-player:nth-child(2) canvas{animation-delay:.6s}@keyframes ca-float{50%{transform:translateY(-4px)}}}
 `;
 document.head.append(css);
 const format=(id,n)=>n==null?'—':JJ.games[id]?.lower?(Number(n)/1000).toFixed(2)+' s':String(n)+' pts';
 const records=(data,id)=> (data?.scores||[]).filter(r=>r.game===id);
 function leaders(data){
  const result={jesus:0,julisa:0};
  if(!data)return result;
  for(const id of Object.keys(JJ.games)){
   const rows=records(data,id).filter(r=>r.best!=null&&Number.isFinite(Number(r.best)));
   if(!rows.length)continue;
   const best=(JJ.games[id].lower?Math.min:Math.max)(...rows.map(r=>Number(r.best)));
   for(const h of Object.keys(result))if(rows.some(r=>r.profiles?.handle===h&&Number(r.best)===best))result[h]++;
  }
  return result;
 }
 function paintScore(root,data){
  const l=leaders(data);
  for(const h of ['jesus','julisa']){
   const p=data?.crowns?.find(x=>x.handle===h);
   const total=root.querySelector('[data-ca-total="'+h+'"]');
   const first=root.querySelector('[data-ca-first="'+h+'"]');
   if(total)total.textContent=p?.total??'—';
   if(first)first.textContent=data?l[h]+'/'+Object.keys(JJ.games).length:'—';
  }
  const end=root.querySelector('[data-ca-end]');
  if(end)end.textContent=data?.period_end?jjDate(data.period_end):'—';
  root.querySelectorAll('[data-ca-puzzle-record]').forEach(el=>{
   const id=el.dataset.caPuzzleRecord;
   const mine=records(data,id).find(r=>r.profiles?.handle===state.profile?.handle);
   const other=records(data,id).find(r=>r.profiles?.handle!==state.profile?.handle);
   el.innerHTML=bi('Tu récord','Your best')+': '+esc(format(id,mine?.best))+' · '+bi('Rival','Rival')+': '+esc(format(id,other?.best));
  });
 }
 function available(id){return menus.some(m=>m[0]===id)&&sectionAllowed(id);}
 function enhance(main){
  if(!main||main.querySelector('.ca-hero')||main.querySelector('#play-surface'))return;
  const found=new Map();
  for(const id of ['memory','reaction']){
   const card=main.querySelector('#start-'+id)?.closest('.game-panel');if(card)found.set(id,card);
  }
  for(const b of main.querySelectorAll('[data-play-game],[data-arcade],[data-universe-route]')){
   const id=b.dataset.playGame||b.dataset.arcade||b.dataset.universeRoute;
   if(CAT[id]&&!found.has(id)){const card=b.closest('.game-panel');if(card)found.set(id,card);}
  }
  if(!found.size)return;
  const v=state.version,owner=state.profile.id;
  const hero=document.createElement('section');hero.className='ca-hero';
  hero.innerHTML=`<div><div class="ca-kicker">J × J · ${bi('Temporada competitiva','Competitive season')}</div><h1>Crown Arena</h1><p>${bi('Dos jugadores. Un universo. Infinitas revanchas.','Two players. One universe. Endless rematches.')}</p><div class="ca-score"><div><small>${bi('Liderazgo de Jesús','Jesús leads')}</small><strong data-ca-first="jesus">—</strong></div><div><small>${bi('Liderazgo de Julie','Julie leads')}</small><strong data-ca-first="julisa">—</strong></div><div><small>${bi('Cierre de temporada','Season ends')}</small><strong style="font-size:1rem" data-ca-end>—</strong></div></div></div><div class="ca-stage">${['jesus','julisa'].map(h=>`<div class="ca-player"><canvas width="250" height="250" data-ca-sprite="${h}" aria-hidden="true"></canvas><strong>${h==='jesus'?'Jesús':'Julie'}</strong><small>♛ <span data-ca-total="${h}">—</span> ${bi('coronas históricas','lifetime crowns')}</small></div>`).join('')}</div>`;
  const zones=document.createElement('nav');zones.className='ca-zone';zones.setAttribute('aria-label',say('Zonas de juego','Game zones'));
  const zoneItems=[['arcade','⚡','Arcade','Arcade','Récords y coronas','Records & crowns'],['vs','⚔','Vs · Para dos','Vs · For two','Duelos y salas','Duels & rooms'],['missions','✦','Misiones JJ','JJ missions','Premios existentes','Existing rewards'],['home','♛','Salón de coronas','Crown hall','Historial en inicio','History on home']];
  zones.innerHTML=zoneItems.filter(([id])=>id==='arcade'||available(id)).map(([id,icon,es,en,desc,de])=>`<button type="button" data-ca-zone="${id}"><b aria-hidden="true">${icon}</b><strong>${bi(es,en)}</strong><small>${bi(desc,de)}</small></button>`).join('');
  const controls=document.createElement('section');controls.className='ca-controls';
  controls.innerHTML=`<h2>${bi('Elige tu desafío','Choose your challenge')}</h2><div class="ca-filters">${FILTERS.filter(([id])=>id==='all'||[...found.keys()].some(g=>CAT[g][0]===id)).map(([id,es,en])=>`<button class="ca-filter" type="button" data-ca-filter="${id}" aria-pressed="${id==='all'}">${bi(es,en)}</button>`).join('')}</div><p class="ca-count" aria-live="polite"></p>`;
  const grid=document.createElement('div');grid.className='ca-grid game-grid';
  const groups=new Set();
  for(const [id,card] of found){
   const [cat,time,diff,icon]=CAT[id];groups.add(card.parentElement);
   card.classList.add('ca-card');card.dataset.caCategory=cat;card.dataset.caGame=id;
   const cover=document.createElement('div');cover.className='ca-cover';cover.setAttribute('aria-hidden','true');cover.innerHTML=`<b>${icon}</b><span>${diff}</span>`;
   if(window.JJCharacterScenes){const c=document.createElement('canvas');c.width=150;c.height=170;const theme=cat==='skill'?'train':cat==='puzzle'?'mage':cat==='luck'?'racer':'academy';cover.append(c);window.JJCharacterScenes.canvas(c,state.profile.handle,theme);}
   card.prepend(cover);
   const meta=document.createElement('div');meta.className='ca-meta';meta.innerHTML=`<span>◷ ~ ${time}</span><span>${bi('Dificultad','Difficulty')} ${diff}</span><span class="ca-crown">♛ ${bi('Cuenta para corona','Counts for crown')}</span>`;
   const heading=card.querySelector('h3, :scope > strong');
   if(heading){if(id==='memory'||id==='reaction')heading.innerHTML=bi(JJ.games[id].es,JJ.games[id].en);heading.after(meta);}else card.append(meta);
   if(cat==='puzzle'){const r=document.createElement('span');r.className='ca-puzzle-record';r.dataset.caPuzzleRecord=id;meta.after(r);}
   grid.append(card);
  }
  for(const group of groups){if(group!==main&&!group.children.length){const previous=group.previousElementSibling;if(previous?.classList.contains('section-heading'))previous.remove();group.remove();}}
  const intro=main.querySelector('.page-heading');if(intro)intro.hidden=true;
  main.prepend(hero,zones,controls,grid);
  const note=document.createElement('p');note.className='ca-note';note.innerHTML=bi('Las coronas se deciden por los primeros lugares al cierre de cada período de 14 días. Las partidas y monedas siguen las reglas actuales; las dificultades y duraciones de las tarjetas son orientativas.','Crowns are decided by first places at the end of each 14-day period. Games and coins follow their existing rules; card difficulties and durations are estimates.');
  grid.after(note);
  function filter(cat){
   let count=0;for(const card of found.values()){card.hidden=cat!=='all'&&card.dataset.caCategory!==cat;if(!card.hidden)count++;}
   controls.querySelectorAll('[data-ca-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.caFilter===cat)));
   controls.querySelector('.ca-count').innerHTML=`${count} / ${found.size} ${bi('juegos disponibles aquí','games available here')}`;
  }
  controls.querySelectorAll('[data-ca-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.caFilter));filter('all');
  zones.querySelectorAll('[data-ca-zone]').forEach(b=>b.onclick=()=>{const id=b.dataset.caZone;if(id==='arcade'){filter('all');controls.scrollIntoView({behavior:'smooth',block:'start'});}else if(available(id))navigate(id);});
  function draw(){
   if(!hero.isConnected)return;
   for(const c of hero.querySelectorAll('canvas[data-ca-sprite]')){
    const ctx=c.getContext('2d');if(!ctx)continue;ctx.clearRect(0,0,c.width,c.height);
    if(window.JJCharacterScenes)window.JJCharacterScenes.canvas(c,c.dataset.caSprite,'academy');else if(typeof bbCharacter==='function')bbCharacter(ctx,125,181,181,c.dataset.caSprite,'arcade-neon');
   }
  }
  draw();window.addEventListener('bb-art-ready',draw);JJ.cleanups.push(()=>window.removeEventListener('bb-art-ready',draw));
  paintScore(main,JJ.dashboard);
  if(!JJ.dashboard)getDashboard().then(d=>{if(hero.isConnected&&state.version===v&&state.profile?.id===owner)paintScore(main,d);}).catch(()=>{});
 }
 const prior=navigate;
 let request=0;
 navigate=async function(page){
  const n=++request;
  await prior(page);
  if(n!==request||!state.profile||state.page!=='games'||!['games','puzzles'].includes(page))return;
  try{enhance(document.getElementById('main'));}catch(e){console.warn('Crown Arena visual enhancement',e);}
 };
 const priorFinish=finishGame;
 finishGame=async function(...args){
  await priorFinish(...args);
  const root=document.getElementById('main');
  if(state.page==='games'&&root?.querySelector('.ca-hero'))paintScore(root,JJ.dashboard);
 };
})();
