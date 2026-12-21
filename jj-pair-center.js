'use strict';
(()=>{
 const games={memory:['Memorama','Memory'],reaction:['Reacción','Reaction'],wordsearch:['Sopa de letras','Word search'],maze:['Laberinto','Maze']};
 for(const [id,g] of Object.entries(JJ.games))games[id]=[g.es,g.en];
 const duo=Object.fromEntries(VsItems.map(([id,,es,en])=>[id,[es,en]]));
 Object.assign(duo,{'jj-kart':['Kart JxJ','JxJ Kart'],'jj-dungeon':['Mazmorra','Dungeon'],'jj-cooking':['Cocina de dos','Cooking for two'],'jj-elemental':['Duelo elemental','Elemental battle'],minecraft:['Minecraft','Minecraft']});
 for(const key of Object.keys(duo))delete games[key];
 const events={ann:['Nuestro aniversario','Our anniversary'],dec:['3 de diciembre','December 3']};
 const style=document.createElement('style');document.head.append(style);
 let cfg=null,user,pending=Promise.resolve();
 const hidden=id=>state.profile?.handle==='julisa'&&user===state.profile.id&&!!cfg?.hidden.includes(id);
 window.jxjHiddenGame=hidden;
 // Serialize reads and writes so a background refresh cannot discard a confirmed save.
 const sync=(op='prefs',p={})=>{
   const id=state.profile?.id;
   const run=async()=>{
   if(!id||state.profile?.id!==id||state.demo)return;
   const {data,error}=await db.rpc('jxj_pair_center',{op,p});
   if(error||!data||!Array.isArray(data.hidden)||!data.memories)throw error||Error('Invalid preferences');
   if(id!==state.profile?.id)return;
   user=id;cfg=data;
   const rules=[];
   for(const k of Object.keys({...games,...duo}))if(hidden(k)){
     const ids=k==='minecraft'?['#universe-minecraft']:['#'+k];
     rules.push(...ids,...['ca-game','jai-game','jhu-game','universe-route','play-game','arcade','pair-room'].map(attr=>'[data-'+attr+'="'+k+'"]'),
       '.game-panel:has(#start-'+k+')','article:has(> [data-play-game="'+k+'"])','article:has(> [data-arcade="'+k+'"])');
   }
   if(cfg.memories.ann)rules.push('#anniversary-event-card');
   style.textContent=rules.length?rules.map(s=>'body #main '+s).join(',')+'{display:none!important}':'';
   return cfg;
   };
   const task=pending.then(run,run);
   pending=task.catch(()=>{});
   return task;
 };
 const oldLoad=loadSections;
 loadSections=async function(...args){
   if(user!==state.profile?.id){style.textContent='';cfg=null}
   const sections=oldLoad(...args);
   const [,result]=await Promise.all([!state.demo&&state.profile?sync().catch(()=>{}):null,sections]);
   return result;
 };
 const oldNavigate=navigate;
 navigate=async function(page,...args){
   if(hidden(page))return toast(say('Juego oculto','Game hidden'));
   return oldNavigate(page,...args);
 };
 const oldLaunch=launchGame;
 launchGame=function(id,...args){if(!hidden(id))return oldLaunch(id,...args)};
 const add=(parent,tag,label,cls='')=>{
   const node=document.createElement(tag);node.className=cls;node.textContent=label;parent.append(node);return node;
 };
 const oldProfile=profilePage;
 profilePage=async function(v){
   await oldProfile(v);
   if(v!==state.version||state.demo||state.profile?.handle!=='jesus')return;
   const panel=document.querySelector('#profile-panel-menus')||document.querySelector('#main');
   const account=state.profile.id;
   const current=()=>v===state.version&&state.profile?.id===account&&panel.isConnected;
   // Event controls load independently from the game switches, and never depend on
   // a native confirm dialog (which browsers can suppress).
   const archive=add(panel,'section','','pair-sheet');panel.prepend(archive);
   archive.id='pair-event-controls';
   add(archive,'h2',say('Finalizar eventos','Finish events'));
   add(archive,'p',say('Quita un evento de Inicio para ambos y consérvalo en Eventos. No cambia el progreso ni entrega premios.','Remove an event from Home for both and keep it in Events. This does not change progress or grant rewards.'));
   const eventStatus=add(archive,'p',say('Comprobando eventos…','Checking events…'));eventStatus.setAttribute('role','status');
   const eventList=add(archive,'div','');
   const retry=add(archive,'button',say('Reintentar conexión','Retry connection'),'btn secondary');retry.type='button';retry.hidden=true;
   let archiving=false;
   function showEvents(data,message=''){
     if(!current())return;
     retry.hidden=true;eventList.replaceChildren();
     eventStatus.textContent=message||say('Selecciona el evento que quieras guardar.','Choose the event you want to save.');
     for(const [key,labels] of Object.entries(events)){
       const row=add(eventList,'article','','pair-memory');
       add(row,'h3',say(...labels));
       const saved=data.memories[key];
       if(saved)add(row,'small',say('Guardado en Eventos · ','Saved to Events · ')+new Date(saved).toLocaleDateString(UniverseI18n.language));
       const action=add(row,'button',saved?say('Ver en Eventos','View in Events'):say('Finalizar y guardar en Eventos','Finish and save to Events'),'btn');
       action.type='button';
       action.onclick=()=>{
         if(archiving||!current())return;
         if(saved){navigate('flowers').catch(()=>toast(say('No se pudo abrir Eventos.','Could not open Events.')));return;}
         if(row.querySelector('.pair-confirm'))return;
         action.hidden=true;
         const confirmation=add(row,'div','','pair-confirm');
         add(confirmation,'p',say('¿Confirmas quitar este evento de Inicio y guardarlo para los dos?','Remove this event from Home and save it for both of you?'));
         const yes=add(confirmation,'button',say('Sí, finalizar evento','Yes, finish event'),'btn');
         const no=add(confirmation,'button',say('Cancelar','Cancel'),'btn secondary');
         yes.type=no.type='button';
         no.onclick=()=>{confirmation.remove();action.hidden=false;action.focus();};
         yes.onclick=async()=>{
           if(archiving||!current())return;
           archiving=true;
           eventList.querySelectorAll('button').forEach(n=>n.disabled=true);
           eventStatus.textContent=say('Guardando evento…','Saving event…');
           try{
             const result=await sync('finish',{key});
             if(!current())return;
             if(!result?.memories[key])throw Error('Unconfirmed archive');
             showEvents(result,say('Evento guardado para ambos. Puedes verlo en Eventos.','Event saved for both. You can view it in Events.'));
           }catch(e){
             console.warn('Pair event archive',e);
             if(current()){
               eventStatus.textContent=say('No se confirmó el guardado. Reintenta; no se duplicarán los recuerdos.','Save not confirmed. Retry; memories will not be duplicated.');
               eventList.querySelectorAll('button').forEach(n=>n.disabled=false);
             }
           }finally{archiving=false;}
         };
         yes.focus();
       };
     }
   }
   async function refreshEvents(){
     if(!current()||archiving)return;
     retry.hidden=true;eventStatus.textContent=say('Comprobando eventos…','Checking events…');
     try{const result=await sync();if(!result)throw Error('No preferences');showEvents(result);}
     catch(e){console.warn('Pair event settings',e);if(current()){eventStatus.textContent=say('No se pudieron cargar los eventos. Reintenta sin salir del perfil.','Could not load events. Retry without leaving your profile.');retry.hidden=false;}}
   }
   retry.onclick=refreshEvents;
   const box=add(panel,'details','','pair-sheet');
   add(box,'summary',say('Juegos visibles para Julissa','Games visible to Julissa'));
   const status=add(box,'p',say('Cargando…','Loading…'));status.setAttribute('role','status');
   // Each section has its own retry and can be used if the other fails.
   refreshEvents();
   const gameRetry=add(box,'button',say('Reintentar conexión','Retry connection'),'btn secondary');gameRetry.type='button';gameRetry.hidden=true;
   const switches=add(box,'div','');
   async function refreshGames(){
     gameRetry.hidden=true;
     try{if(!await sync()||!current())return}
     catch(e){if(current()){status.textContent=say('No se pudieron cargar los juegos.','Could not load games.');gameRetry.hidden=false;}return}
     switches.replaceChildren();
     status.textContent=say('Activa los juegos listos. También debe estar visible su sección.','Enable ready games. Their section must also be visible.');
     for(const [title,items] of [[say('Minijuegos','Mini games'),games],['VS',duo]]){
       add(switches,'h3',title);
       for(const [key,labels] of Object.entries(items)){
         const line=add(switches,'label',say(...labels),'pair-toggle'),input=add(line,'input','');
         input.type='checkbox';input.checked=!cfg.hidden.includes(key);
         input.onchange=async()=>{
           const hide=!input.checked;
           box.querySelectorAll('input').forEach(n=>n.disabled=true);
           try{
             const res=await sync('game',{key,hide});
             if(!res||res.hidden.includes(key)!==hide)throw Error();
             status.textContent=say(...labels)+(hide?say(' · Oculto',' · Hidden'):say(' · Visible',' · Visible'));
           }catch{input.checked=hide;status.textContent=say('No se confirmó. Recarga el perfil.','Not confirmed. Reload your profile.')}
           finally{box.querySelectorAll('input').forEach(n=>n.disabled=false)}
         };
       }
     }
   }
   gameRetry.onclick=refreshGames;
   await refreshGames();
 };
 const oldFlowers=flowers;
 flowers=async function(v){
   await oldFlowers(v);
   if(state.demo||v!==state.version)return;
   const data=await sync().catch(()=>null);
   if(!data||v!==state.version||!Object.keys(data.memories).length)return;
   const main=document.querySelector('#main'),box=add(main,'section','','pair-sheet');main.prepend(box);
   const observer=new MutationObserver(()=>{if(v===state.version&&!box.isConnected&&main.isConnected)main.prepend(box)});
   observer.observe(main,{childList:true});
   JJ.cleanups.push(()=>observer.disconnect());
   add(box,'h2',say('Nuestros eventos · Recuerdos','Our events · Memories'));
   for(const [key,date] of Object.entries(data.memories).sort((a,b)=>b[1].localeCompare(a[1]))){
     const card=add(box,'article','','pair-memory');
     add(card,'h3',say(...events[key]));
     add(card,'small',say('Finalizado · ','Finished · ')+new Date(date).toLocaleDateString(UniverseI18n.language));
     if(key==='ann')add(card,'button',say('Abrir aniversario','Open anniversary'),'btn').onclick=()=>navigate('anniversary-jxj');
     else{
       const img=add(card,'img','');img.src='assets/december-3-2026/banner.webp';img.alt='December 3';
       const link=add(card,'button',say('Leer cómic','Read comic'),'btn');link.type='button';
       link.onclick=()=>{
         const lang=UniverseI18n.language==='en'?'en':'es',title=say('La calidez que quería darte','The Warmth I Wanted to Give You');
         if(typeof universeReadComic==='function')return universeReadComic({id:'december3-2026-'+lang,title,title_en:lang==='en'?title:'',page_text:{__comic_language:{code:lang}},december3Pdf:true});
         window.open('assets/december-3-2026/comic-'+lang+'.pdf','_blank','noopener');
       };
     }
   }
 };
 setInterval(()=>{if(!document.hidden&&!state.demo&&state.profile?.handle==='julisa'&&['home','vs','games'].includes(state.page))sync().catch(()=>{})},12000);
})();
