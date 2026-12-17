'use strict';
(()=>{
 const games={memory:['Memorama','Memory'],reaction:['Reacción','Reaction'],wordsearch:['Sopa de letras','Word search'],maze:['Laberinto','Maze']};
 for(const [id,g] of Object.entries(JJ.games))games[id]=[g.es,g.en];
 const duo=Object.fromEntries(VsItems.map(([id,,es,en])=>[id,[es,en]]));
 Object.assign(duo,{'jj-kart':['Kart JxJ','JxJ Kart'],'jj-dungeon':['Mazmorra','Dungeon'],'jj-cooking':['Cocina de dos','Cooking for two'],'jj-elemental':['Duelo elemental','Elemental battle'],minecraft:['Minecraft','Minecraft']});
 for(const key of Object.keys(duo))delete games[key];
 const events={ann:['Nuestro aniversario','Our anniversary'],dec:['3 de diciembre','December 3']};
 const style=document.createElement('style');document.head.append(style);
 let cfg=null,user,serial=0;
 const hidden=id=>state.profile?.handle==='julisa'&&user===state.profile.id&&!!cfg?.hidden.includes(id);
 window.jxjHiddenGame=hidden;
 const sync=async(op='prefs',p={})=>{
   const id=state.profile?.id,req=++serial;
   const {data,error}=await db.rpc('jxj_pair_center',{op,p});
   if(error||!data)throw error||Error();
   if(id!==state.profile?.id||req!==serial)return;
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
 const oldLoad=loadSections;
 loadSections=async function(...args){
   if(user!==state.profile?.id){style.textContent='';cfg=null}
   const pending=oldLoad(...args);
   if(!state.demo&&state.profile)await sync().catch(()=>{});
   return pending;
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
   const box=add(panel,'details','','pair-sheet');panel.prepend(box);
   add(box,'summary',say('Juegos visibles para Julissa','Games visible to Julissa'));
   const status=add(box,'p',say('Cargando…','Loading…'));status.role='status';
   try{if(!await sync()||!box.isConnected)return}catch{status.textContent=say('Vuelve a abrir el perfil para reintentar.','Reopen your profile to retry.');return}
   status.textContent=say('Activa los juegos listos. También debe estar visible su sección.','Enable ready games. Their section must also be visible.');
   for(const [title,items] of [[say('Minijuegos','Mini games'),games],['VS',duo]]){
     add(box,'h3',title);
     for(const [key,labels] of Object.entries(items)){
       const line=add(box,'label',say(...labels),'pair-toggle'),input=add(line,'input','');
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
   for(const [key,selector] of [['ann','#anniversary-profile'],['dec','.d3-admin']]){
     const section=document.querySelector(selector)||panel;
     const b=add(section,'button',say('Finalizar y guardar en Eventos','Finish and save to Events')+' · '+say(...events[key]),'btn');
     b.type='button';
     b.onclick=async()=>{
       if(!confirm(say('¿Quitar de Inicio y conservar en Eventos para los dos?','Remove from Home and keep in Events for both of you?')))return;
       b.disabled=true;
       try{const result=await sync('finish',{key});if(!result?.memories[key])throw Error();if(b.isConnected)await navigate('flowers')}
       catch{b.disabled=false;toast(say('No se confirmó el cierre.','Closure not confirmed.'))}
     };
   }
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
       const link=add(card,'a',say('Leer cómic','Read comic'),'btn');link.href='assets/december-3-2026/comic-'+UniverseI18n.language+'.pdf';link.target='_blank';link.rel='noopener';
     }
   }
 };
 setInterval(()=>{if(!document.hidden&&!state.demo&&state.profile?.handle==='julisa'&&['home','vs','games'].includes(state.page))sync().catch(()=>{})},12000);
})();
