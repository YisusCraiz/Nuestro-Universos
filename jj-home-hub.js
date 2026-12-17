'use strict';
(function homeHub(){
'use strict';
const L=(a,b)=>bi(a,b);
const choices=[['solo','▶','Jugar solo','Play solo','Mejora tus marcas en los juegos oficiales.','Improve your records in official games.','train'],['duo','♡','Jugar juntos','Play together','Una aventura, duelo o partida con tu pareja.','An adventure, duel or room game with your partner.','racer'],['progress','♛','Mi progreso','My progress','Consulta tus primeros lugares y misiones.','See your first places and missions.','academy'],['rewards','✦','Recompensas','Rewards','Descubre qué desbloquean tus coronas.','Discover what your crowns unlock.','academy']];
const featured=[['jj-dungeon','Mazmorra JxJ','JxJ Dungeon','Derroten al jefe juntos','Defeat the boss together','knight','mage'],['jj-kart','JxJ Kart','JxJ Kart','Tres circuitos, una revancha','Three tracks, one rematch','racer','racer'],['jj-elemental','Batalla elemental','Elemental battle','Elige tu elemento y desafía','Choose your element and duel','fire','water'],['jj-cooking','Cocina de dos','Cooking for two','Preparen tres pedidos','Prepare three orders','chef','chef']];
const style=document.createElement('style');style.id='jj-home-hub-css';style.textContent=`
#main.jhu-home{--jhu-bg:#23233b;--jhu-card:#302d46;--jhu-line:#9680a5;--jhu-gold:#f4d49b;--jhu-text:#f8edf8;--jhu-muted:#ded4e8}
.jhu-hub,.jhu-fold,#main.jhu-home #crown-hall{border:1px solid var(--jhu-line);border-radius:18px;background:linear-gradient(145deg,#372b47,var(--jhu-bg) 70%);color:var(--jhu-text);margin:14px 0;padding:clamp(12px,2.5vw,22px);box-shadow:0 7px 20px #100b1e35;min-width:0}
#main.jhu-home #crown-hall{overflow:hidden}#main.jhu-home #crown-hall.hf-legacy>.crown-people{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 10px}#main.jhu-home #crown-hall.hf-legacy .crown-people>div{border:1px solid var(--jhu-line);border-radius:12px;background:var(--jhu-card);padding:8px;min-width:0}#main.jhu-home #crown-hall.hf-legacy .crown-ending figcaption::before{content:none}#main.jhu-home>:is(.game-panel,.love-note,.quick-card){border-radius:18px;border-color:var(--jhu-line);background:linear-gradient(145deg,#372b47,#23233b);color:var(--jhu-text)}#main.jhu-home #crown-hall .crown-ending img{object-fit:contain;max-width:100%;height:auto}
.jhu-kicker{font-size:.72rem;letter-spacing:.11em;color:var(--jhu-gold)}.jhu-hub h2,.jhu-hub h3,.jhu-fold>summary{color:var(--jhu-gold);margin:6px 0}.jhu-hub h2{font-size:1.45rem}.jhu-hub h3{font-size:1.05rem}.jhu-hub p,.jhu-fold>p{font-size:.83rem;line-height:1.45;color:var(--jhu-muted);margin:5px 0 10px}
.jhu-grid,.jhu-featured{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.jhu-grid button,.jhu-featured button{display:flex;align-items:center;gap:7px;background:var(--jhu-card);border:1px solid var(--jhu-line);border-radius:12px;padding:8px;text-align:left;color:var(--jhu-text);font:inherit;min-width:0;cursor:pointer;min-height:74px}.jhu-grid button canvas{width:86px;height:98px;flex:none;object-fit:contain;filter:drop-shadow(0 3px 6px #09061555)}.jhu-grid button strong,.jhu-featured strong{display:block;font-size:.86rem;line-height:1.25;color:#fff2dc}.jhu-grid button small,.jhu-featured small{display:block;color:var(--jhu-muted);font-size:.73rem;line-height:1.35;margin-top:3px}.jhu-grid button:focus-visible,.jhu-featured button:focus-visible,.jhu-fold>summary:focus-visible{outline:2px solid white;outline-offset:2px}.jhu-grid button:disabled,.jhu-featured button:disabled{opacity:.6}.jhu-featured button[data-jhu-game='jj-dungeon'] canvas{background:radial-gradient(ellipse at bottom,#5c687c55,transparent 75%),linear-gradient(145deg,#333447,#222035)}.jhu-featured button[data-jhu-game='jj-kart'] canvas{background:repeating-linear-gradient(135deg,#252b40 0 22px,#30364c 22px 24px)}.jhu-featured button[data-jhu-game='jj-elemental'] canvas{background:radial-gradient(ellipse at 25% 50%,#914e4655,transparent 60%),radial-gradient(ellipse at 75% 50%,#4265a066,transparent 65%),#24243b}.jhu-featured button[data-jhu-game='jj-cooking'] canvas{background:radial-gradient(ellipse at bottom,#af7b545e,transparent 75%),linear-gradient(145deg,#4a343f,#2d253c)}.jhu-featured button{flex-direction:column;align-items:stretch;gap:3px}.jhu-featured canvas{width:100%;height:116px;object-fit:contain;border-radius:8px;background:radial-gradient(ellipse,#b29ac53a,transparent 70%),#211f34}.jhu-fold>summary{cursor:pointer;font-size:1.02rem;font-weight:700;padding:6px 0;line-height:1.4}.jhu-fold>summary small{display:block;font-weight:400;font-size:.76rem;color:var(--jhu-muted);padding:2px 0 0 18px}.jhu-fold .hf-panel,.jhu-fold .jce-panel,.jhu-fold .ha-panel,.jhu-fold .economy-board,.jhu-fold .competition-board{box-shadow:none;border-color:#736782;background:#28253e;margin:8px 0;padding:12px;border-radius:12px}.jhu-fold :is(h2,h3){color:var(--jhu-gold)}.jhu-fold :is(.hf-person,.hf-dynamic,.jce-card,.ha-season,.economy-ranking,.profile-pair article){background:#312d46;border-color:#82738e}.jhu-fold :is(.hf-button,.jce-btn,.ha-btn,.hsc-button){border-radius:9px}.jhu-fold .hf-note,.jhu-fold .jce-note,.jhu-fold .ha-note{color:var(--jhu-muted)}#main.jhu-home>.quick-grid .quick-card{border-radius:16px;border-color:var(--jhu-line);background:linear-gradient(145deg,#372b47,#23233b);color:var(--jhu-text)}#main.jhu-home>.quick-grid .quick-card p{color:var(--jhu-muted)}#main.jhu-home>.quick-grid .quick-card h3{color:var(--jhu-gold)}
@media(max-width:420px){.jhu-grid button{align-items:flex-start;flex-direction:column;gap:3px;min-height:110px}.jhu-grid button canvas{height:90px;width:100%;align-self:center}.jhu-featured canvas{height:110px}}
`;document.head.append(style);
function mount(){
 const main=document.getElementById('main'),hall=main?.querySelector('#crown-hall');if(!main||!hall||!state.profile||main.querySelector('.jhu-hub'))return;
 const owner=state.profile.id,v=state.version,handle=state.profile.handle,valid=()=>state.profile?.id===owner&&state.version===v&&state.page==='home'&&main.isConnected;
 const canSolo=sectionAllowed('games'),canDuo=sectionAllowed('vs'),hub=document.createElement('section');hub.id='jj-home-games';hub.className='jhu-hub';hub.setAttribute('translate','no');main.classList.add('jhu-home');
 const options=choices.filter(c=>c[0]==='duo'?canDuo:canSolo);
 hub.innerHTML=`<div class="jhu-kicker">J × J · ${L('Nuestro reino','Our kingdom')}</div><h2>${L('¿Qué jugamos hoy?','What shall we play today?')}</h2><p>${L('Elige una actividad. Los primeros lugares de los juegos oficiales cuentan para la corona; las aventuras nuevas son para divertirse juntos.','Choose an activity. First places in official games count toward the crown; new adventures are for having fun together.')}</p><div class="jhu-grid">${options.map(([k,icon,es,en,d,de,skin])=>`<button type="button" data-jhu-view="${k}"><canvas width="180" height="170" data-jhu-person="${skin}" data-jhu-kind="${k}" aria-hidden="true"></canvas><span><strong>${icon} ${L(es,en)}</strong><small>${L(d,de)}</small></span></button>`).join('')}</div>${canDuo?`<h3>${L('Aventuras destacadas','Featured adventures')}</h3><div class="jhu-featured">${featured.map(([id,es,en,d,de,s1,s2])=>`<button type="button" data-jhu-game="${id}"><canvas width="300" height="180" data-jhu-art="${s1}:${s2}" aria-hidden="true"></canvas><span><strong>${L(es,en)}</strong><small>${L(d,de)}</small></span></button>`).join('')}</div><p>${L('Estas cuatro aventuras no otorgan coronas ni cobran monedas.','These four adventures do not award crowns or charge coins.')}</p>`:''}`;
 if(options.length){hall.after(hub);}
 // Keep the live crown illustration as its original direct child. Only secondary modules are grouped.
 const folds=[];
 function fold(id,title,description,nodes,open=false){
  nodes=nodes.filter(Boolean);if(!nodes.length)return null;const d=document.createElement('details');d.id=id;d.className='jhu-fold';d.open=open;d.innerHTML=`<summary>${L(...title)}<small>${L(...description)}</small></summary>`;const anchor=folds.at(-1)|| (hub.isConnected?hub:hall);anchor.after(d);for(const n of nodes)d.append(n);folds.push(d);return d;
 }
 const ceremony=main.querySelector('#jj-crown-ceremony');
 const cer=fold('jhu-ceremony',['Ceremonia y recuerdo','Ceremony & keepsake'],['Revive la última coronación y guarda su tarjeta.','Replay the latest coronation and save its card.'],[ceremony],ceremony?.dataset.unseen==='true');
 fold('jhu-progress',['Coronas y clasificación','Crowns & standings'],['Marcadores oficiales, tiempo restante y monedas.','Official standings, time remaining and coins.'],[main.querySelector('#jj-hall-of-fame'),main.querySelector('#competition-slot')]);
 fold('jhu-history',['Historial de nuestro reino','Our kingdom history'],['Temporadas anteriores y tarjetas conmemorativas.','Past seasons and commemorative cards.'],[main.querySelector('#jj-crown-archive')]);
 const seen=e=>{if(valid()&&cer&&ceremony?.dataset.unseen==='true'&&!e.detail?.seen&&!cer.dataset.autoOpened){cer.dataset.autoOpened='true';cer.open=true;}};if(cer?.open)cer.dataset.autoOpened='true';window.addEventListener('jj-ceremony-confirmed',seen);
 if(hub.isConnected){
 for(const c of hub.querySelectorAll('[data-jhu-person]')){if(c.dataset.jhuKind==='duo'){const ctx=c.getContext('2d');if(ctx){window.JJCharacterScenes?.draw(ctx,47,122,132,'jesus','racer');window.JJCharacterScenes?.draw(ctx,133,122,132,'julisa','racer');}}else window.JJCharacterScenes?.canvas(c,handle,c.dataset.jhuPerson,c.dataset.jhuPerson==='academy'?'victory':'idle');}
 for(const c of hub.querySelectorAll('[data-jhu-art]')){const ctx=c.getContext('2d'),[a,b]=c.dataset.jhuArt.split(':');if(ctx){window.JJCharacterScenes?.draw(ctx,80,129,145,'jesus',a);window.JJCharacterScenes?.draw(ctx,220,129,145,'julisa',b);}}
 let busy=false;
 async function go(route,view,id){
  if(!valid()||busy)return;
  if(!sectionAllowed(route)){
   toast(say('Este apartado está oculto para tu perfil.','This section is hidden for your profile.'));
   return;
  }
  busy=true;
  try{
   await navigate(route);
   if(state.profile?.id!==owner||state.page!==route)return;
   const root=document.getElementById('main');
   const tab=root?.querySelector('[data-jal-select="'+view+'"]');
   if(!tab)throw Error('Missing activity view');
   tab.click();
   if(id){
    const target=root.querySelector('#'+id);
    if(!target)throw Error('Missing game panel');
    window.JJArenaLayout?.reveal(target);
    const details=target.querySelector('details');
    if(details)details.open=true;
    target.scrollIntoView({block:'start',behavior:'auto'});
    details?.querySelector('summary')?.focus({preventScroll:true});
   }
  }catch(e){
   if(state.profile?.id===owner){
    console.warn('Home game shortcut',e);
    toast(say('No se pudo abrir la actividad. Vuelve a Inicio para reintentar.','Could not open the activity. Return to Home to try again.'));
   }
  }finally{busy=false;}
 }
 if(canDuo&&canSolo&&!state.demo){
  const button=document.createElement('button');
  button.type='button';
  button.className='btn';
  button.hidden=true;
  hub.querySelector('.jhu-grid').before(button);
  const tables={'jj-dungeon':'jj_dungeon_runs','jj-kart':'jj_kart_races','jj-cooking':'jj_cooking_sessions'};
  let fetching=false,joining=false;
  async function currentRoom(id){
   if(id==='jj-elemental'){
    const rows=await rpc('jj_elemental_list');
    return rows.find(r=>r.status==='active'||r.status==='lobby');
   }
   const {data,error}=await db.from(tables[id]).select('*').in('status',['active','lobby']).order('created_at',{ascending:false}).limit(1);
   if(error)throw error;
   return data?.[0];
  }
  async function refresh(){
   if(fetching||joining||!valid()||document.hidden)return;
   fetching=true;
   try{
    const results=await Promise.allSettled(featured.map(async ([id,es,en])=>({id,name:say(es,en),room:await currentRoom(id)})));
    if(!valid()||joining)return;
    const rooms=results.filter(x=>x.status==='fulfilled'&&x.value.room).map(x=>x.value);
    const ready='ready_'+handle;
    const priority=r=>r.status==='active'?0:r[ready]?2:1;
    rooms.sort((a,b)=>priority(a.room)-priority(b.room)||String(b.room.created_at||'').localeCompare(String(a.room.created_at||'')));
    const choice=rooms.find(x=>!window.jxjHiddenGame?.(x.id));
    button.dataset.pairRoom=choice?.id||'';
    button.hidden=!choice;
    if(!choice)return;
    const {room,id,name}=choice;
    const invite=room.status==='lobby'&&!room[ready];
    const chooseElement=invite&&id==='jj-elemental';
    const action=chooseElement?say('Aceptar y elegir elemento','Accept and choose element'):invite?say('Aceptar invitación','Accept invitation'):say('Continuar partida','Continue game');
    button.textContent=action+' · '+name+(id==='jj-dungeon'&&room.status==='active'?' · '+say('Sala','Room')+' '+room.room+'/3':'');
    button.onclick=async()=>{
     if(window.jxjHiddenGame?.(id)||joining||!valid()||!sectionAllowed('vs')||!sectionAllowed('games'))return;
     joining=true;button.disabled=true;
     try{
      if(invite&&!chooseElement){
       const args={p_action:'ready',p_id:room.id};
       if(id==='jj-kart')args.p_step=room['step_'+handle];
       else args.p_revision=room.revision;
       if(id==='jj-cooking')args.p_choice=null;
       await rpc(id.replace('-','_')+'_action',args);
      }
      if(valid())await go('vs','duo',id);
     }catch{
      if(valid())toast(say('La sala pudo cambiar. Revisa su estado y vuelve a intentar.','The room may have changed. Check its status and try again.'));
     }finally{joining=false;button.disabled=false;if(valid())void refresh();}
    };
   }finally{fetching=false;}
  }
  void refresh();
  const interval=setInterval(refresh,20000);
  document.addEventListener('visibilitychange',refresh);
  JJ.cleanups.push(()=>{clearInterval(interval);document.removeEventListener('visibilitychange',refresh);});
 }
 hub.querySelectorAll('[data-jhu-view]').forEach(b=>b.onclick=()=>go(b.dataset.jhuView==='duo'?'vs':'games',b.dataset.jhuView));
 hub.querySelectorAll('[data-jhu-game]').forEach(b=>b.onclick=()=>go('vs','duo',b.dataset.jhuGame));
 }
 JJ.cleanups.push(()=>{window.removeEventListener('jj-ceremony-confirmed',seen);main.classList.remove('jhu-home');});
}
const prev=navigate;let seq=0;navigate=async function(page){const n=++seq;await prev(page);if(n===seq&&state.page==='home')try{mount();}catch(e){console.warn('Home hub',e);}};
})();
