'use strict';

(() => {
 const mobile=matchMedia('(max-width:760px)');
 const isChristmas=()=>document.documentElement.dataset.season==='christmas';
 const games=[
  ['vs','⚔','Jugar en pareja','Play together'],
  ['games','♧','Minijuegos','Mini games']
 ];
 const quick=[
  ['jxj-quiz','✦','JxJ Quiz','JxJ Quiz','33.333%','0%','33.333%'],
  ['home','⌂','Inicio','Home','0%','0%','33.333%'],
  ['memories','▧','Recuerdos','Memories','100%','66.667%','100%'],
  ['musicas','♫','Música','Music','66.667%','66.667%','100%']
 ];
 const groups=[
  ['⚔','Juegos y competencia','Games & competition',['vs','cards','casino','playingcards','season','missions'],'Duelos, salas, coronas y misiones.','Duels, rooms, crowns and missions.'],
  ['♡','Recuerdos y regalos','Memories & gifts',['messages','flowers','affection','candy','gifts','regalos-jxj','cartas-3d-jj','secret_adventures','comics','horimiya-jxj'],'Cartas, sorpresas, cómics y detalles.','Letters, surprises, comics and little gifts.'],
  ['▷','Entretenimiento','Entertainment',['musicalbums','live','pets','collection','shop'],'Música, directos, mascotas y colecciones.','Music, streams, pets and collections.'],
  ['✦','Perfil y organización','Profile & planning',['news','profile','kingdom','calendar','goals','approvals'],'Configuración, calendario y novedades.','Settings, calendar and news.'],
  ['☾','Otros apartados','Other sections',[],'Todo lo demás disponible en tu perfil.','Everything else available to your profile.']
 ];
 let arcade=null;

 function openArcade(){
  const appRoot=document.getElementById('app');
  if(!appRoot?.querySelector('#primary-nav'))return false;
  if(arcade?.isConnected)return true;
  const profileId=state.profile?.id;
  const dialog=document.createElement('section');
  dialog.setAttribute('role','dialog');dialog.setAttribute('translate','no');
  const christmas=isChristmas();
  const closeButtonLabel=say('Cerrar menú','Close menu');
  dialog.id='jj-arcade-menu';
  dialog.setAttribute('aria-labelledby','jj-arcade-title');
  dialog.setAttribute('aria-modal','true');
  dialog.innerHTML=`
   <header class="arcade-hero">
    <div>${christmas?'<span class="arcade-eyebrow">✦ JULISSA &amp; JESÚS</span>':''}
    <h2 id="jj-arcade-title">${christmas?bi('Juntos en otra aventura','Together on another adventure'):bi('Nuestro universo','Our universe')}</h2>
    <p>${bi('¿Qué te gustaría hacer hoy?','What would you like to do today?')}</p></div>
    <button type="button" class="arcade-close" autofocus aria-label="${closeButtonLabel}">×</button>
   </header>
   <div class="arcade-body">
    <div class="arcade-play"></div>
    <div class="arcade-quick"></div>
    <div class="arcade-links arcade-highlight"></div>
    ${christmas?`<h3>${bi('Explora el universo','Explore the universe')}</h3>`:''}
    <label class="arcade-search">${bi('Buscar un apartado','Find a section')}<input type="search" id="jj-menu-search" placeholder="${say('Ej. cómic, regalo, perfil…','E.g. comic, gift, profile…')}" autocomplete="off"></label><p class="arcade-search-empty" hidden>${bi('No se encontraron apartados.','No matching sections.')}</p><nav class="arcade-groups" aria-labelledby="jj-arcade-title"></nav>
   </div>`;

  const shortcuts=new Map();
  function addShortcut(container,[route,icon,es,en,row,left,right]){
   const button=document.createElement('button');
   button.type='button';
   button.dataset.arcadeRoute=route;
   const art=row
    ? `<span class="arcade-sprites" aria-hidden="true"><span style="background-position:${left} ${row}"></span><span style="background-position:${right} ${row}"></span></span>`
    : '';
   button.innerHTML=christmas&&route==='games'
    ? art+`<span class="arcade-card-text"><small>${bi('EMPIEZA AQUÍ','START HERE')}</small><strong>${bi('Jugar','Play')}</strong><span>${bi('Solo, en pareja y coronas','Solo, together & crowns')}</span></span>`
    : art+`<span class="arcade-card-text"><span aria-hidden="true">${icon}</span> ${bi(es,en)}</span>`;
   container.append(button);
   shortcuts.set(route,button);
  }
  const play=dialog.querySelector('.arcade-play');
  const favorites=dialog.querySelector('.arcade-quick');
  if(christmas)addShortcut(favorites,['games','♧','Minijuegos','Mini games','100%','0%','33.333%']);
  else games.forEach(item=>addShortcut(play,item));
  quick.forEach(item=>addShortcut(favorites,item));
  const highlight=dialog.querySelector('.arcade-highlight');

  const list=dialog.querySelector('.arcade-groups');
  const destinations=new Map([['yuki',highlight]]);
  const panels=groups.map(([icon,es,en,routes,desc,de])=>{
   const panel=document.createElement('details');
   panel.innerHTML=`<summary><span aria-hidden="true">${icon}</span><span>${bi(es,en)}<small class="arcade-description">${bi(desc,de)}</small></span><span class="arcade-chevron" aria-hidden="true">⌄</span></summary><div class="arcade-links"></div>`;
   const links=panel.querySelector('.arcade-links');
   routes.forEach(route=>destinations.set(route,links));
   list.append(panel);
   return panel;
  });
  const other=panels[panels.length-1].querySelector('.arcade-links');
  const linksByRoute=new Map();
  let nav;
  let backdrop;
  let finished=false;

  function available(source){
   return source&&!source.hidden&&!source.disabled&&sectionAllowed(source.dataset.nav);
  }
  function updateButton(button,source){
   const hidden=!available(source);
   if(button.hidden!==hidden)button.hidden=hidden;
   if(source?.getAttribute('aria-current')==='page')button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
  function update(){
   const currentNav=appRoot.querySelector('#primary-nav');
   if(!currentNav||state.profile?.id!==profileId){closeMenu();return;}
   if(nav!==currentNav){
    nav=currentNav;
    observer.disconnect();
    observer.observe(appRoot,{childList:true});
    observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
    // Keep a snapshot while open; verify live permissions immediately before navigation.
    const currentTrigger=appRoot.querySelector('#mobile-menu');
    currentTrigger?.setAttribute('aria-expanded','true');
   }
   const sources=new Map([...nav.querySelectorAll('button[data-nav]')].map(button=>[button.dataset.nav,button]));
   for(const [route,button] of shortcuts)updateButton(button,sources.get(route));
   for(const [route,link] of linksByRoute){
    if(!sources.has(route)){link.button.remove();linksByRoute.delete(route);}
   }
   // Use the live navigation as the source of routes, permissions and labels.
   // Modules only need to register a primary-nav entry for it to appear here.
   for(const [route,source] of sources){
    if(shortcuts.has(route))continue;
    let link=linksByRoute.get(route);
    if(!link){
     const button=document.createElement('button');
     button.type='button';
     button.dataset.arcadeRoute=route;
     (destinations.get(route)||other).append(button);
     link={button,label:null};
     linksByRoute.set(route,link);
    }
    if(link.label!==source.innerHTML){
     link.label=source.innerHTML;
     link.button.innerHTML=link.label;
    }
    updateButton(link.button,source);
   }
   for(const panel of [play,favorites,highlight,...panels]){
    panel.hidden=!panel.querySelector('button:not([hidden])');
   }
  }

  const search=dialog.querySelector('#jj-menu-search');
  const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  search.oninput=()=>{const term=normalize(search.value.trim());let count=0;for(const [route,entry] of [...shortcuts].map(([id,button])=>[id,{button}]).concat([...linksByRoute])){const button=entry.button,source=nav?.querySelector('button[data-nav="'+route+'"]'),match=available(source)&&(!term||normalize(button.textContent+' '+route).includes(term));button.hidden=!match;if(match)count++;}for(const panel of [play,favorites,highlight,...panels]){panel.hidden=!panel.querySelector('button:not([hidden])');if(panel.tagName==='DETAILS'&&term&&!panel.hidden)panel.open=true;}dialog.querySelector('.arcade-search-empty').hidden=count>0;};
  const observer=new MutationObserver(records=>{
   if(appRoot.querySelector('#primary-nav')!==nav||state.profile?.id!==profileId){
    closeMenu();
    return;
   }
   if(records.some(record=>record.target.matches('button[data-nav]'))){
    update();
    if(search.value.trim())search.oninput();
   }
  });
  const closeButton=dialog.querySelector('.arcade-close');
  closeButton.onclick=closeMenu;
  dialog.addEventListener('click',event=>{
   if(event.target===dialog&&event.clientY<dialog.getBoundingClientRect().top){closeMenu();return;}
   const target=event.target.closest('button[data-arcade-route]');
   if(!target)return;
   const liveNav=appRoot.querySelector('#primary-nav');
   const source=[...(liveNav?.querySelectorAll('button[data-nav]')||[])].find(button=>button.dataset.nav===target.dataset.arcadeRoute);
   if(state.profile?.id!==profileId||!available(source)){update();return;}
   closeMenu();
   source.click();
  });
  function closeMenu(){
   finish();
  }
  function dismissFallback(event){
   if(event.key==='Escape'){event.preventDefault();closeMenu();return;}
   if(event.key==='Tab'){const nodes=[...dialog.querySelectorAll('button:not([hidden]):not(:disabled),summary,input:not(:disabled)')].filter(el=>el.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(!first)return;if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus();}}
  }
  function closeOnDesktop(){
   if(!mobile.matches)closeMenu();
  }
  function finish(){
   if(finished)return;finished=true;
   observer.disconnect();
   window.removeEventListener('resize',closeOnDesktop);
   window.removeEventListener('universe-language',closeMenu);
   document.removeEventListener('keydown',dismissFallback);
   if(backdrop){
    backdrop.remove();
    document.documentElement.removeAttribute('data-jj-menu-open');
   }
   dialog.remove();
   if(arcade!==dialog)return;
   arcade=null;
   const currentTrigger=appRoot.querySelector('#mobile-menu');
   currentTrigger?.setAttribute('aria-expanded','false');
   if(currentTrigger?.isConnected)currentTrigger.focus({preventScroll:true});
  }

  arcade=dialog;
  window.addEventListener('resize',closeOnDesktop);
  window.addEventListener('universe-language',closeMenu);
  try{
   if(typeof toggleInbox==='function')toggleInbox(false);
   backdrop=document.createElement('div');backdrop.className='arcade-backdrop';backdrop.onclick=closeMenu;
   dialog.classList.add('arcade-fallback');dialog.setAttribute('open','');
   document.documentElement.setAttribute('data-jj-menu-open','true');
   document.body.append(backdrop,dialog);update();
   if(finished)return false;
   document.addEventListener('keydown',dismissFallback);
   closeButton.focus({preventScroll:true});
   return true;
  }catch(e){finish();console.warn('Mobile menu',e);return false;}
 }
 window.JJMobileMenu={open:openArcade};

 document.addEventListener('DOMContentLoaded',()=>{
  const tabs=document.createElement('div');
  tabs.className='christmas-notice-tabs';
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Actividad / Activity');
  tabs.innerHTML=`<button type="button" aria-controls="jj-inbox" aria-pressed="true">◷ ${bi('Actividad','Activity')}</button>
  <button type="button" aria-controls="jj-push-settings" aria-pressed="false">▯ ${bi('En este teléfono','On this device')}</button>`;
  noticePanel.querySelector('header').after(tabs);
  const [activity,device]=tabs.querySelectorAll('button');
  const previousShowSettings=showNoticeSettings;
  showNoticeSettings=function(show){
   previousShowSettings(show);
   activity.setAttribute('aria-pressed',String(!show));
   device.setAttribute('aria-pressed',String(show));
  };
  activity.onclick=()=>{if(!pushSettings.hidden)pushToggle.click();};
  device.onclick=()=>{if(pushSettings.hidden)pushToggle.click();};
  let season=isChristmas();
  new MutationObserver(()=>{
   if(season===isChristmas())return;
   season=isChristmas();
   if(!noticePanel.hidden)toggleInbox(false);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-season']});
 },{once:true});
})();
