'use strict';
(function layout(){
'use strict';
const L=(a,b)=>bi(a,b),groups=[
 ['solo','▶','Jugar solo','Play solo','Minijuegos, récords y entrenamiento.','Minigames, records and practice.'],
 ['duo','♡','Jugar juntos','Play together','Cooperación, duelos y juegos con sala.','Co-op, duels and room games.'],
 ['progress','♛','Mi progreso','My progress','Temporada, rangos, desafíos y misiones.','Season, ranks, challenges and missions.'],
 ['rewards','✦','Recompensas','Rewards','Coronas, vestuario, celebraciones y palacio.','Crowns, outfits, celebrations and palace.']
];
const selectors={duo:'.jai-panel,.jd-panel,.jk-panel,.je-panel,.jck-panel',progress:'.ca-zone,.cs-season,.crpg-panel,.jch,.rm-panel,.cm-panel,.yc-panel:not(.yc-inline)',rewards:'.cv-panel,.rw-panel,.rc-panel,.jp-panel'};
const style=document.createElement('style');style.id='jj-arena-layout-css';style.textContent=`
.jal-panel{border:1px solid #82759c;background:#23243b;color:#f9f3ff;padding:14px;border-radius:16px;margin:12px 0}.jal-panel h2{font-size:1.3rem;color:#ffe1aa;margin:0 0 5px}.jal-panel p{font-size:.83rem;color:#ded7ed;margin:5px 0 10px;line-height:1.45}.jal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.jal-grid button{display:flex;align-items:flex-start;text-align:left;gap:9px;border:1px solid #817397;background:#302c47;color:#fff;border-radius:11px;padding:11px;min-height:88px;font:inherit;cursor:pointer}.jal-grid button[aria-pressed=true]{background:#514333;border-color:#f5d59d;box-shadow:inset 0 0 0 1px #f5d59d}.jal-grid b{font-size:1.3rem;color:#ffdda1}.jal-grid strong{display:block;font-size:.95rem;color:#fff3d7;line-height:1.25}.jal-grid small{display:block;font-size:.76rem;color:#e2dcef;line-height:1.3;margin-top:4px}.jal-grid button:focus-visible,.jal-panel button:focus-visible{outline:2px solid #fff;outline-offset:2px}.jal-current{font-size:.75rem;color:#f4d393;font-weight:700;margin:10px 0 0}.jal-guide{border:1px solid #817397;background:#26273e;border-radius:11px;padding:10px;margin:10px 0;color:#eee3fa;font-size:.8rem;line-height:1.5}.jal-guide summary{cursor:pointer;color:#ffe1aa;font-weight:700}.jal-guide p{margin:6px 0}.jal-other{min-height:44px;padding:8px 14px;margin:8px 0;border-radius:9px;background:#39314c;border:1px solid #8e7ba5;color:#fff;font:inherit;cursor:pointer}
#main[data-jal="solo"]>[data-jal-group]:not([data-jal-group="solo"]),#main[data-jal="duo"]>[data-jal-group]:not([data-jal-group="duo"]),#main[data-jal="progress"]>[data-jal-group]:not([data-jal-group="progress"]),#main[data-jal="rewards"]>[data-jal-group]:not([data-jal-group="rewards"]){display:none!important}
#main[data-jal]>.ca-zone{margin-top:8px}.jal-panel [hidden]{display:none!important}
@media(max-width:640px){#main[data-jal]>.ca-hero{padding:14px;gap:8px;margin-bottom:10px}#main[data-jal]>.ca-hero h1{font-size:1.7rem}#main[data-jal]>.ca-hero .ca-stage{display:grid;max-width:none;gap:8px}#main[data-jal]>.ca-hero .ca-stage canvas{width:110px;height:125px;object-fit:contain;margin:auto}#main[data-jal]>.ca-hero .ca-stage:before{display:none}#main[data-jal]>.ca-hero .ca-stage .ca-player{padding:5px;background:#11152caa;border-radius:8px}#main[data-jal]>.ca-hero .ca-score{margin-top:9px}#main[data-jal]>.ca-hero .ca-score>div{padding:6px}#main[data-jal]>.ca-hero .ca-score strong{font-size:1.08rem}.jal-grid button{min-height:84px;padding:8px;gap:6px}}
`;document.head.append(style);
let current=null;
function reveal(target){if(!target||!current||!current.root.isConnected||state.page!==current.page||state.version!==current.version)return;let child=target;while(child&&child.parentElement!==current.root)child=child.parentElement;if(child?.dataset.jalGroup)current.select(child.dataset.jalGroup);
 if(current.page==='vs'&&child?.matches('.jd-panel,.jk-panel,.je-panel,.jck-panel')){
  current.root.querySelectorAll('.vs-game-open').forEach(el=>{if(el!==child){el.classList.remove('vs-game-open');el.querySelector('details')?.removeAttribute('open');}});
  child.classList.add('vs-game-open');
 }}
function mount(){
 const root=document.getElementById('main'),page=state.page;if(!root||!state.profile||!['games','vs'].includes(page)||root.querySelector('.jal-panel'))return;
 if(page==='games'&&!root.querySelector('.ca-hero'))return;
 if(page==='vs'&&!root.querySelector('.universe-grid'))return;
 const version=state.version,owner=state.profile.id;
 const nav=document.createElement('section');nav.className='jal-panel';nav.id='jj-arena-guide';nav.setAttribute('translate','no');
 const actual=page==='games'?groups:groups.filter(x=>x[0]==='duo'||x[0]==='solo');
 const hasDuo=sectionAllowed('vs');const available=actual.filter(g=>g[0]!=='duo'||hasDuo);
 const initial=page==='vs'?'duo':'solo';
 const classify=el=>{if(el.matches('.ca-hero,.page-heading,.jal-panel,.jal-guide'))return null;for(const [k,s] of Object.entries(selectors))if(el.matches(s))return k;return page==='vs'?'duo':'solo';};
 for(const el of [...root.children]){const k=classify(el);if(k)el.dataset.jalGroup=k;}
 nav.innerHTML=`<h2>${L('¿Qué hacemos hoy?','What shall we do today?')}</h2><p>${L('Elige una actividad. Solo verás los apartados que necesitas.','Choose an activity. See only the sections you need.')}</p><div class="jal-grid">${available.map(([k,icon,es,en,desc,de])=>`<button type="button" data-jal-select="${k}" aria-pressed="false"><b aria-hidden="true">${icon}</b><span><strong>${L(es,en)}</strong><small>${L(desc,de)}</small></span></button>`).join('')}</div><p class="jal-current" data-jal-current role="status"></p><details class="jal-guide"><summary>${L('¿Cómo funciona Crown Arena?','How does Crown Arena work?')}</summary><p>${L('Juega partidas oficiales para conseguir primeros lugares. Cada 14 días, quien tenga más primeros lugares recibe una corona; un empate permite una corona para cada uno.','Play official rounds to earn first places. Every 14 days, the player with the most first places receives a crown; a tie awards one to each.')}</p><p>${L('Entrenamiento y las cuatro aventuras nuevas son independientes de la clasificación. Consulta las recompensas para ver qué desbloquean tus coronas.','Practice and the four new adventures are independent of rankings. Check Rewards to see what your crowns unlock.')}</p></details>`;
 const anchor=root.querySelector('.ca-hero')||root.querySelector('.page-heading');if(anchor)anchor.after(nav);else root.prepend(nav);
 const valid=()=>root.isConnected&&state.version===version&&state.profile?.id===owner&&state.page===page;
 function select(k){
 if(!valid()||!available.some(g=>g[0]===k))return;
 if(page==='vs'&&k==='solo'){navigate('games');return;}
 if(page==='games'&&k==='duo'){navigate('vs');return;}
 if(root.dataset.jal!==k){for(const el of root.querySelectorAll(':scope > [data-jal-group]'))if(el.dataset.jalGroup!==k&&el.matches(selectors.duo))el.querySelector('details')?.removeAttribute('open');root.dataset.jal=k;}
 nav.querySelectorAll('[data-jal-select]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jalSelect===k)));
 const g=groups.find(x=>x[0]===k);nav.querySelector('[data-jal-current]').innerHTML=L('Viendo: ','Viewing: ')+L(g[2],g[3]);
 }
 current={root,page,version,select};nav.querySelectorAll('[data-jal-select]').forEach(b=>b.onclick=()=>select(b.dataset.jalSelect));
 // Preserve routes and shortcuts that programmatically open the official game filter.
 const click=e=>{if(e.target.closest('[data-ca-filter],[data-ca-zone="arcade"]'))select('solo');};root.addEventListener('click',click,true);
 if(page==='vs'){
  root.classList.add('royal-vs');
  const heading=root.querySelector('.page-heading h1');
  if(heading)heading.innerHTML=L('Jugar juntos','Play together');
  const catalog=root.querySelector('.universe-grid');
  const newer=root.querySelector('.jai-panel');
  const groups=[
   [['Cooperación','Co-op'],['jj-dungeon','jj-cooking','secretpuzzle','piano','truth']],
   [['Duelos y carreras','Duels and races'],['jj-kart','jj-elemental','bombitas','golf','pool','wands','tictactoe']],
   [['Juegos de cartas','Card games'],['cards','playingcards']]
  ];
  for(const [label,ids] of groups){
   const buttons=ids.map(id=>catalog.querySelector('[data-universe-route="'+id+'"]')||newer?.querySelector('[data-jai-game="'+id+'"]')).filter(Boolean);
   if(!buttons.length)continue;
   const title=document.createElement('h2');title.innerHTML=L(...label);catalog.append(title);
   for(const button of buttons){button.classList.add('royal-game');catalog.append(button);}
  }
  catalog.addEventListener('click',event=>{
   const game=event.target.closest('[data-jai-game]');if(game)reveal(root.querySelector('#'+game.dataset.jaiGame));
  },true);
  if(newer&&!newer.querySelector('[data-jai-game]'))newer.remove();
  nav.after(catalog);
  const server=root.querySelector('#universe-minecraft');if(server)root.append(server);
  JJ.cleanups.push(()=>root.classList.remove('royal-vs'));
 }
 select(initial);JJ.cleanups.push(()=>{root.removeEventListener('click',click,true);delete root.dataset.jal;if(current?.root===root)current=null;});
}
window.JJArenaLayout={reveal};
const prev=navigate;let seq=0;navigate=async function(page){const n=++seq;await prev(page);if(n===seq)try{mount();}catch(e){console.warn('Arena layout',e);}};
})();
