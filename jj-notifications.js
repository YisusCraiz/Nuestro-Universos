'use strict';
const JJActivity={error:false,user:null,session:null,data:null,busy:false,seen:new Set(),initial:true,generation:0,pendingRead:null,lastPing:0};
const noticeDock=document.createElement('aside');
noticeDock.id='jj-notifications';
noticeDock.hidden=true;
noticeDock.innerHTML=`<button type="button" id="jj-notification-button" class="edge-tab" aria-controls="jj-notice-panel" aria-expanded="false"></button>
<section id="jj-notice-panel" class="edge-panel" aria-labelledby="jj-notice-title" hidden>
 <header><strong id="jj-notice-title"></strong><div class="notice-header-actions">
  <button type="button" class="edge-close" id="jj-push-toggle" aria-controls="jj-push-settings" aria-expanded="false">⚙</button>
  <button type="button" class="edge-close" id="jj-notice-close">✕</button>
 </div></header>
 <div id="jj-inbox" tabindex="0" translate="no"></div>
 <section id="jj-push-settings" tabindex="0" hidden></section>
</section>`;
document.body.append(noticeDock);
const rivalryNoticeStyle=document.createElement('style');rivalryNoticeStyle.textContent='.rivalry-notice-marks{display:grid;gap:3px;margin:7px 0;padding:8px;border-left:2px solid #cda960;border-radius:5px;background:#7c689518}.rivalry-notice-marks small{display:block;line-height:1.4}';document.head.append(rivalryNoticeStyle);
const noticeButton=noticeDock.querySelector('#jj-notification-button');
const noticePanel=noticeDock.querySelector('#jj-notice-panel');
const noticeClose=noticeDock.querySelector('#jj-notice-close');
const fitInbox=fitEdgePanel(noticePanel);
const pushToggle=noticeDock.querySelector('#jj-push-toggle');
const pushSettings=noticeDock.querySelector('#jj-push-settings');
function showNoticeSettings(show){
 const inbox=noticeDock.querySelector('#jj-inbox');if(inbox.hidden!==show)inbox.hidden=show;
 if(pushSettings.hidden!==!show)pushSettings.hidden=!show;
 pushToggle.setAttribute('aria-expanded',String(show));
 const label=show?say('Volver al historial','Back to notification history'):say('Avisos en este teléfono','Notifications on this device');
 const icon=show?'←':'⚙';if(pushToggle.textContent!==icon)pushToggle.textContent=icon;
 pushToggle.title=label;
 pushToggle.setAttribute('aria-label',label);
}
let inboxLimit=12;
function toggleInbox(open){
 if(noticePanel.hidden===!open)return;
 if(!open)showNoticeSettings(false);
 noticePanel.hidden=!open;
 if(open)document.documentElement.setAttribute('data-jj-notices-open','true');else document.documentElement.removeAttribute('data-jj-notices-open');
 if(!open)inboxLimit=12;
 fitInbox();
 noticeButton.setAttribute('aria-expanded',String(open));
 if(open){renderInbox();requestAnimationFrame(()=>{if(!noticePanel.hidden&&(!JJActivity.data||Date.now()-JJActivity.lastPing>5000))activityTick();});}
}
function rivalryDetails(n){
 const m=String(n.reference||'').match(/^([a-z]+):(\d{4}-\d{2}-\d{2}):(\d+):(\d+)$/);
 if(!m||!JJ.games?.[m[1]])return null;
 return {game:m[1],period:m[2],old:Number(m[3]),best:Number(m[4]),meta:JJ.games[m[1]]};
}
function rivalryMark(value,meta,lang){return meta.lower?(value/1000).toLocaleString(lang==='en'?'en-US':'es-MX',{minimumFractionDigits:2,maximumFractionDigits:3})+' s':value.toLocaleString(lang==='en'?'en-US':'es-MX')+' pts';}
function noticeRoute(n){
 if(n.kind==='challenge')return typeof sectionAllowed==='function'&&sectionAllowed('games')?'games':null;
 if(n.kind==='rivalry'){
  const d=rivalryDetails(n);if(!d||typeof sectionAllowed!=='function')return null;
  const page=d.game==='secretpuzzle'?'vs':'games',part=d.game==='secretpuzzle'?'secretpuzzle':['maze','wordsearch'].includes(d.game)?'puzzles':'games';
  return sectionAllowed(page)&&sectionAllowed(part)?page:null;
 }
 return ['music','memories','messages'].includes(n.kind)&&typeof sectionAllowed==='function'&&sectionAllowed(n.kind)?n.kind:null;
}
function noticeText(n){if(n.kind==='challenge'||n.kind==='rivalry'||n.kind==='heist'||['music','memories','messages'].includes(n.kind))return bi(esc(noticePlain(n,'es')),esc(noticePlain(n,'en')));return n.kind==='crown'?bi(`${esc(n.name)} ganó una corona 👑`,`${esc(n.name)} won a crown 👑`):n.kind==='online'?bi(`${esc(n.name)} se conectó`,`${esc(n.name)} came online`):bi(`${esc(n.name)} se desconectó`,`${esc(n.name)} went offline`);}
function noticePlain(n,lang=UniverseI18n.language){if(n.kind==='challenge'){const event=String(n.reference||'').split(':').at(-1);const labels={invite:['te envió un desafío JxJ','sent you a JxJ challenge'],accepted:['aceptó tu desafío','accepted your challenge'],declined:['rechazó tu desafío','declined your challenge'],cancelled:['canceló un desafío','cancelled a challenge'],completed:['completó tu desafío','completed your challenge']};return n.name+' '+(labels[event]||['actualizó un desafío','updated a challenge'])[lang==='en'?1:0];}if(n.kind==='rivalry'){const d=rivalryDetails(n),game=d?(lang==='en'?d.meta.en:d.meta.es):lang==='en'?'a minigame':'un minijuego';return lang==='en'?n.name+' took the lead in '+game+'. Time for a rematch!':n.name+' tomó el liderazgo en '+game+'. ¡Hora de la revancha!';}if(n.kind==='heist'){const amount=String(n.reference??'').match(/:(\d+)$/)?.[1]??'300';return lang==='en'?`Julie opened your vault · −${amount} JJ`:`Julie abrió tu bóveda · −${amount} JJ`;}const page=['music','memories','messages'].includes(n.kind)?n.kind:null;if(page){const labels={music:['subió una canción','uploaded a song'],memories:['guardó un recuerdo','saved a memory'],messages:['escribió una cartita','wrote a letter']};return n.name+' '+labels[page][lang==='en'?1:0];}return n.kind==='crown'?say(`${n.name} ganó una corona 👑`,`${n.name} won a crown 👑`):n.kind==='online'?say(`${n.name} se conectó`,`${n.name} came online`):say(`${n.name} se desconectó`,`${n.name} went offline`);}
function paintBell(){
 const hidden=!state.profile;if(noticeDock.hidden!==hidden)noticeDock.hidden=hidden;
 if(hidden)toggleInbox(false);
 const title=say('Notificaciones','Notifications');
 const unread=JJActivity.data?.unread||0;
 const bellKey=String(JJActivity.error?'!':unread);if(noticeButton.dataset.bellKey!==bellKey){noticeButton.dataset.bellKey=bellKey;noticeButton.innerHTML=`<span aria-hidden="true">🔔</span>${JJActivity.error||unread?`<b aria-hidden="true">${JJActivity.error?'!':unread}</b>`:''}`;}
 noticeButton.setAttribute('aria-label',unread?`${title} (${unread})`:title);
 noticeButton.title=title;
 const heading=$('#jj-notice-title');if(heading.textContent!==title)heading.textContent=title;
 showNoticeSettings(!pushSettings.hidden);
 noticeClose.setAttribute('aria-label',say('Cerrar notificaciones','Close notifications'));
}
async function activityTick(readThrough=null){
 if(!state.profile||state.demo||!db||document.hidden)return;
 const user=state.profile.id;
 if(JJActivity.user!==user){JJActivity.user=user;try{const key='jj-presence-'+user;JJActivity.session=sessionStorage.getItem(key)||crypto.randomUUID();sessionStorage.setItem(key,JJActivity.session);}catch{JJActivity.session=crypto.randomUUID();}JJActivity.data=null;JJActivity.error=false;JJActivity.seen=new Set();JJActivity.initial=true;JJActivity.generation++;JJActivity.busy=false;JJActivity.pendingRead=null;JJActivity.lastPing=0;inboxMarkup='';}
 if(readThrough!==null&&readThrough!==undefined){const id=Number(readThrough);if(Number.isSafeInteger(id)&&id>0)JJActivity.pendingRead=Math.max(JJActivity.pendingRead||0,id);}
 if(JJActivity.busy)return;readThrough=JJActivity.pendingRead;JJActivity.pendingRead=null;const generation=JJActivity.generation;JJActivity.busy=true;
 try{const data=await rpc('jj_activity',{p_session:JJActivity.session,p_action:'ping',p_read_through:readThrough});if(generation!==JJActivity.generation||state.profile?.id!==user)return;
  if(!data||!Array.isArray(data.notices)||!Array.isArray(data.people))throw Error('Invalid notification data');
  JJActivity.lastPing=Date.now();
  const fresh=data.notices.filter(n=>!JJActivity.seen.has(n.id)&&!n.read_at);data.notices.forEach(n=>JJActivity.seen.add(n.id));
  const announce=JJActivity.initial?fresh.filter(n=>n.kind==='crown'||n.kind==='heist'||n.kind==='rivalry'||n.kind==='challenge'):fresh;
  if(announce.length)toast(announce.length===1?noticePlain(announce[0]):say(`Tienes ${announce.length} avisos nuevos. Abre la campana.`,`You have ${announce.length} new notices. Open the bell.`));
  try{window.JJYukiCommentary?.notices(announce.filter(n=>n.kind!=='rivalry'||noticeRoute(n)));}catch(e){console.warn('Yuki notice',e);}
  JJActivity.initial=false;JJActivity.error=false;JJActivity.data=data;paintBell();if(!noticePanel.hidden)renderInbox();
 }catch(error){if(generation===JJActivity.generation){JJActivity.error=true;paintBell();if(!noticePanel.hidden)renderInbox();}}
 finally{if(generation===JJActivity.generation){JJActivity.busy=false;if(JJActivity.pendingRead!==null)queueMicrotask(()=>activityTick());}}
}
function leaveActivity(){const session=JJActivity.session;JJActivity.generation++;JJActivity.user=null;JJActivity.session=null;JJActivity.data=null;JJActivity.busy=false;JJActivity.pendingRead=null;JJActivity.lastPing=0;inboxMarkup='';if(session&&db&&!state.demo)rpc('jj_activity',{p_session:session,p_action:'leave'}).catch(()=>{});}
function noticeTime(value){
 const date=new Date(value);
 if(!value||!Number.isFinite(date.valueOf()))return '';
 const locale=UniverseI18n.locale();
 const hour=date.toLocaleTimeString(locale,{hour:'numeric',minute:'2-digit'});
 const day=date.toLocaleDateString(locale,{day:'numeric',month:'short'});
 return `<time datetime="${date.toISOString()}"><b>${esc(hour)}</b><span>${esc(day)}</span></time>`;
}

let inboxMarkup='';
function renderInbox(){
 const box=$('#jj-inbox'),d=JJActivity.data;
 if(box.hidden||noticePanel.hidden)return;
 const markup=state.demo
  ? `<p>${bi('Inicia sesión para ver tus notificaciones.','Sign in to view your notifications.')}</p>`
  : !d
   ? `<p>${JJActivity.error?bi('No se pudieron cargar los avisos.','Could not load notifications.'):bi('Cargando avisos…','Loading notifications…')}</p>${JJActivity.error?jjButton('retry-notices','Reintentar','Retry'):''}`
   : `<div class="presence-list">${d.people.map(p=>`<span><i class="presence-dot ${p.online?'online':''}" aria-hidden="true"></i>${esc(p.name)} · ${p.online?bi('En línea','Online'):bi('Sin conexión','Offline')}</span>`).join('')}</div>
    <div class="notice-list">${d.notices.length?d.notices.slice(0,inboxLimit).map(n=>{
     const route=noticeRoute(n),rival=n.kind==='rivalry'?rivalryDetails(n):null;
     return `<article class="notice ${n.read_at?'':'unread'}">
      <strong><span class="christmas-notice-icon" aria-hidden="true">${n.kind==='online'?'↪':n.kind==='offline'?'↩':n.kind==='crown'?'♛':n.kind==='rivalry'?'⚔':'♡'}</span>${noticeText(n)}</strong>
      ${noticeTime(n.created_at)}
      ${rival?`<div class="rivalry-notice-marks"><small>${bi('Tu marca anterior','Your previous best')} · ${bi(rivalryMark(rival.old,rival.meta,'es'),rivalryMark(rival.old,rival.meta,'en'))}</small><small>${bi('Nueva marca rival','New rival best')} · ${bi(rivalryMark(rival.best,rival.meta,'es'),rivalryMark(rival.best,rival.meta,'en'))}</small><small>${bi('Liderazgo provisional','Provisional lead')} · ${jjDate(rival.period)}</small></div>`:''}
      ${route?`<button class="btn secondary" data-notice-route="${route}" ${n.kind==='challenge'?'data-notice-challenge="yes"':''} ${rival?`data-notice-game="${esc(rival.game)}"`:''}>${n.kind==='challenge'?bi('Ver desafíos','View challenges'):rival?bi('Ir a la revancha','Go to rematch'):bi('Abrir','Open')}</button>`:''}
      ${n.kind==='crown'?`<small>${bi('Período iniciado el','Period starting')} ${jjDate(n.reference)}</small>`:''}
     </article>`;
    }).join(''):`<p>${bi('Todavía no hay notificaciones.','No notifications yet.')}</p>`}</div>
    ${d.notices.length>inboxLimit?jjButton('more-notices','Ver más avisos','Show more notices','btn secondary'):''}
    ${d.unread&&d.notices.length?jjButton('read-notices','Marcar como leídas','Mark as read','btn secondary'):''}`;
 if(markup===inboxMarkup)return;
 const scroll=box.scrollTop;
 inboxMarkup=markup;
 box.innerHTML=markup;
 box.scrollTop=scroll;
 box.querySelectorAll('[data-notice-route]').forEach(b=>b.onclick=async()=>{const route=b.dataset.noticeRoute,game=b.dataset.noticeGame,owner=state.profile?.id;if(b.disabled||!sectionAllowed(route))return;b.disabled=true;toggleInbox(false);try{if(b.dataset.noticeChallenge&&window.JJChallenges){await window.JJChallenges.focus();return;}await navigate(route);if(game&&state.profile?.id===owner&&state.page===route){const main=document.getElementById('main');main?.querySelector('[data-ca-filter="all"]')?.click();const card=main?.querySelector('[data-ca-game="'+game+'"], [data-universe-route="'+game+'"]');card?.scrollIntoView({block:'center'});}}catch(e){console.warn('Notification navigation',e);toast(say('No se pudo abrir el aviso. Inténtalo de nuevo.','Could not open the notice. Try again.'));}finally{b.disabled=false;}});
 if($('#more-notices'))$('#more-notices').onclick=()=>{inboxLimit+=12;renderInbox();};
 if($('#retry-notices'))$('#retry-notices').onclick=()=>activityTick();
 if($('#read-notices'))$('#read-notices').onclick=()=>activityTick(Math.max(...d.notices.map(n=>Number(n.id)).filter(Number.isSafeInteger)));
}
window.addEventListener('universe-language',()=>{paintBell();if(!noticePanel.hidden)renderInbox();});
noticeButton.onclick=()=>toggleInbox(noticePanel.hidden);
noticeClose.onclick=()=>{toggleInbox(false);noticeButton.focus();};
noticeDock.addEventListener('keydown',e=>{if(e.key==='Escape'&&!noticePanel.hidden){toggleInbox(false);noticeButton.focus();}});
document.addEventListener('click',e=>{if(!noticePanel.hidden&&!noticeDock.contains(e.target))toggleInbox(false);},true);
const noticeShell=shell;shell=function(){noticeShell();paintBell();activityTick();};
const noticeLogout=logout;logout=async()=>{toggleInbox(false);leaveActivity();await noticeLogout();paintBell();if(state.profile)activityTick();};
setInterval(()=>activityTick(),15000);
// Hidden/closed tabs expire by lease: avoids false disconnects on reload or tab switches.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)activityTick();});
window.addEventListener('online',()=>activityTick());
