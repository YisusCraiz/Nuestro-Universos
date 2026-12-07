'use strict';
(function integration(){
'use strict';
const L=(a,b)=>bi(a,b);
const entries=[
 ['jj-dungeon','⚔','Mazmorra JxJ','JxJ Dungeon','Cooperativo · combate','Co-op · combat'],
 ['jj-kart','🏁','JxJ Kart','JxJ Kart','PvP · carrera estratégica','PvP · strategy race'],
 ['jj-elemental','✦','Batalla elemental','Elemental battle','PvP · duelo','PvP · duel'],
 ['jj-cooking','🍳','Cocina de dos','Cooking for two','Cooperativo · recetas','Co-op · recipes']
];
const css=document.createElement('style');css.id='jj-arena-integration-css';css.textContent=`
.jai-panel{border:1px solid #9381ad;border-radius:16px;background:#23253c;color:#f5efff;padding:13px;margin:12px 0}.jai-panel h2{color:#ffe2ab;font-size:1.15rem;margin:4px 0 10px}.jai-panel p{color:#d4cee7;font-size:.78rem;margin:8px 0}.jai-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.jai-grid button{display:flex;align-items:center;gap:8px;text-align:left;min-height:70px;background:#39324f;border:1px solid #82749c;border-radius:10px;color:#fff;padding:8px;cursor:pointer;font:inherit}.jai-grid button:focus-visible{outline:2px solid white;outline-offset:2px}.jai-grid b{font-size:1.35rem;color:#f4d393}.jai-grid strong{display:block;font-size:.85rem;color:#ffdfa5}.jai-grid small{display:block;font-size:.72rem;color:#dfd9ec}.jai-grid button:disabled{opacity:.5;cursor:default}@media(max-width:380px){.jai-grid{grid-template-columns:1fr}}
`;document.head.append(css);
function mount(){
 const main=document.getElementById('main');if(!main||!state.profile||!['games','vs'].includes(state.page)||!sectionAllowed('games')||!sectionAllowed('vs')||main.querySelector('.jai-panel'))return;
 const visible=entries.filter(e=>main.querySelector('#'+e[0]));if(!visible.length)return;const owner=state.profile.id,v=state.version,nav=document.createElement('section');nav.className='jai-panel';nav.id='jj-arena-new-games';nav.innerHTML=`<h2>${L('Aventuras para dos','Adventures for two')}</h2><div class="jai-grid">${visible.map(([id,icon,es,en,desc,de])=>`<button type="button" data-jai-game="${id}"><b aria-hidden="true">${icon}</b><span><strong>${L(es,en)}</strong><small>${L(desc,de)}</small></span></button>`).join('')}</div><p>${L('Partidas independientes de las 18 pruebas oficiales de corona. No cuestan monedas ni conceden coronas.','Independent from the 18 official crown challenges. No coin cost or crown awards.')}</p>`;
 const zone=main.querySelector('.ca-zone');if(zone)zone.after(nav);else main.prepend(nav);
 nav.querySelectorAll('[data-jai-game]').forEach(b=>b.onclick=()=>{if(state.profile?.id!==owner||state.version!==v||!sectionAllowed('games')||!sectionAllowed('vs'))return;const target=main.querySelector('#'+b.dataset.jaiGame),det=target?.querySelector('details');if(!det)return;det.open=true;target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});det.querySelector('summary')?.focus({preventScroll:true});});
}
const prev=navigate;let seq=0;navigate=async function(page){const n=++seq;await prev(page);if(n===seq)try{mount();}catch(e){console.warn('New game shortcuts',e);}};
})();
