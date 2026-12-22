'use strict';
(()=>{
const classic=truthPage;
const entry=VsItems.find(x=>x[0]==='truth');
if(entry)entry.splice(1,3,'♡','Entre tú y yo · Verdad o reto','Just us · Truth or dare');
truthPage=async function(v){
 const root=$('#main'),L=bi;
 let room=null,stop=false,busy=false,polling=false,seq=0,prev='',timer;
 root.innerHTML=`<style>
 #evening{box-sizing:border-box;margin:10px auto 40px;width:min(100%,510px);text-align:center;border-radius:28px;padding:clamp(12px,4vw,26px);background:radial-gradient(ellipse at top,#74334d,transparent 57%),#19182e;color:#fff0dc;border:1px solid #b98974;box-shadow:0 16px 42px #0b071a35}
 #evening *{box-sizing:border-box}
 #evening h2{color:inherit;font:italic 700 clamp(28px,6vw,39px) Georgia;margin:5px 0}
 #evening small{color:#ffd09d;font:bold 12px system-ui;letter-spacing:2px;text-transform:uppercase}
 #evening p,#evening label{font:15px/1.45 system-ui;color:#f8e6e1;margin:10px auto}
 #evening .duet{display:flex;align-items:center;justify-content:center;gap:8px;color:#ffc698}
 #evening canvas{height:112px;width:94px;max-width:36%;filter:drop-shadow(0 4px 5px #120b22)}
 #evening canvas.on{filter:drop-shadow(0 0 10px #ffbf72)}
 #evening button,#evening input{border:1px solid #af8094;background:#34263e;color:#fff7ed;border-radius:14px;font:600 15px system-ui;min-height:46px;padding:10px;cursor:pointer;min-width:0}
 #evening button{width:100%;margin:4px 0}
 #evening button.main{background:linear-gradient(110deg,#ffce99,#ff9f9d);color:#36162b}
 #evening button.link{background:none;border:0;color:#ffdab7}
 #evening button:disabled{opacity:.6}
 #evening label{display:flex;align-items:center;gap:10px;text-align:left;padding:9px;background:#ffffff0b;border-radius:14px}
 #evening input[type=checkbox]{width:22px;min-width:22px;min-height:22px;accent-color:#af375e}
 #evening form{display:flex;gap:8px;align-items:center}
 #evening form input{width:55%;text-transform:uppercase;text-align:center;letter-spacing:2px}
 #evening form button{width:45%}
 #evening article{background:linear-gradient(135deg,#fff6e6,#ffe1d4);color:#4a2035;border:4px double #c28468;border-radius:20px;padding:20px 13px;margin:12px 0;font:600 clamp(21px,5vw,26px)/1.27 Georgia;overflow-wrap:anywhere}
 #evening article small{display:block;color:#93405c;margin-bottom:12px}
 #evening progress{width:100%;accent-color:#ffb289;height:7px}
 #evening [role=alert]{color:#ffd5aa;font:15px system-ui}
 </style><section id="evening"><small>✦ J × J · ${L('Cita para dos','Date night')} ✦</small>
 <h2>${L('Entre tú y yo','Just us')}</h2><div class="duet"><canvas width="188" height="224" aria-label="Yisus"></canvas>♡<canvas width="188" height="224" aria-label="Julie"></canvas></div>
 <div id="evBody" aria-live="polite"></div><div role="alert" id="evMsg"></div></section>`;
 const box=$('#evBody'),msg=$('#evMsg'),art=root.querySelectorAll('#evening canvas');
 ['jesus','julisa'].forEach((h,i)=>window.JJCharacterScenes?.canvas(art[i],h,'academy'));
 const btn=(a,x,y,k='')=>`<button type="button" data-ev="${a}" class="${k}">${L(x,y)}</button>`;
 function render(){
 const r=room,joined=r?.code,mine=joined&&r.host===(r.pos%2===0),me=state.profile.handle==='julisa'?1:0;
 art.forEach((el,i)=>el.classList.toggle('on',!!r?.ready&&r.pos<10&&i===(mine?me:1-me)));
 const leave=btn('leave','Cerrar sala para ambos','Close room for both','link');
 if(!joined){
 box.innerHTML=`<p>${L('10 preguntas por turnos. Respondan en voz alta. Pueden pasar sin explicar y sin castigos.','10 questions. Take turns answering out loud. Skip freely, no explanations or penalties.')}</p>
 <label><input type="checkbox" id="evFlirt">${L('Quiero las últimas 5 coquetas si ambos aceptamos.','Make the last 5 flirty if we both agree.')}</label>
 ${r?.waiting?'<p>'+L('Hay una sala abierta. Pide el código a tu pareja.','A room is open. Ask your partner for the code.')+'</p>':btn('create','Crear sala','Create room','main')}
 <form><input aria-label="${say('Código','Code')}" autocomplete="off" placeholder="${say('Código','Code')}" maxlength="6" required pattern="[a-fA-F0-9]{6}"><button>${L('Unirme','Join')}</button></form>
 ${btn('classic','Jugar Verdad o reto clásico →','Play classic Truth or dare →','link')}`;
 box.querySelector('form').onsubmit=e=>{e.preventDefault();act('join',e.target.elements[0].value.toUpperCase())};
 }else if(!r.ready){
 box.innerHTML=`<p>${L('Comparte este código con tu pareja','Share this code with your partner')}</p><article style="letter-spacing:5px">${esc(r.code)}</article>
 ${btn('copy','Copiar código','Copy code','main')}<p>${L('Esperando… En el otro teléfono, abre este juego, escribe el código y toca Unirme.','Waiting… On the other phone, open this game, enter the code and tap Join.')}</p>${leave}`;
 }else if(r.pos>=10){
 box.innerHTML=`<article>${L('¡Cita completada!','Date complete!')}<br>${10-r.passed} / 10 ${L('respondidas','answered')}</article><p>${L('¿Cuál respuesta te hizo sonreír más?','Which answer made you smile the most?')}</p>${btn('leave','Volver al inicio del juego','Back to the lobby','main')}`;
 }else{
 const name=me?'Yisus':'Julie';
 box.innerHTML=`<small>${r.pos+1} / 10 · ${mine?L('Te toca','Your turn'):L('Responde ','Answering · ')+name}</small>
 <progress max="10" value="${r.pos+1}"></progress>
 <article><small>${r.card.hot?L('♡ Con sonrojo','♡ Make me blush'):L('✧ En confianza','✧ Just between us')}</small>${L(esc(r.card.es),esc(r.card.en))}</article>
 ${mine?btn('done','Ya respondí · Siguiente →','I answered · Next →','main'):'<p>'+L('Escucha a tu pareja. Avanzará al responder.','Listen to your partner. They’ll advance after answering.')+'</p>'}
 ${btn('skip','Pasar pregunta','Skip question')}${leave}`;
 }
 }
 function cleanup(){stop=true;clearInterval(timer)}
 JJ.cleanups.push(cleanup);
 box.onclick=async e=>{
 const a=e.target.closest('[data-ev]')?.dataset.ev;if(!a||busy)return;
 if(a==='classic'){cleanup();return classic(v)}
 if(a==='copy'){try{await navigator.clipboard.writeText(room.code);msg.textContent=say('Copiado','Copied')}catch{msg.textContent=room.code}return}
 if(a==='leave'&&room.pos<10&&!confirm(say('¿Cerrar la sala para los dos?','Close the room for both?')))return;
 act(a)
 };
 async function act(a,c){
 const ping=a==='ping';
 if(stop||busy||ping&&polling||v!==state.version)return;
 if(ping)polling=true;else busy=true;
 const id=++seq;
 try{
 const result=await rpc('jxj_evening_play',{a,c:c||room?.code||'',n:room?.pos||0,f:!!$('#evFlirt')?.checked});
 if(stop||id!==seq||v!==state.version)return;
 const key=JSON.stringify(result);
 if(prev!==key){const keep=!room?.code&&!result?.code,choice=$('#evFlirt')?.checked,code=box.querySelector('form input')?.value;room=result;prev=key;render();if(keep){$('#evFlirt').checked=!!choice;box.querySelector('form input').value=code||''}}
 if(!ping||msg.dataset.retry)msg.textContent='';
 delete msg.dataset.retry;
 if(a==='join'&&!result)msg.textContent=say('La sala ya cerró.','Room closed.');
 }catch(err){
 if(stop||id!==seq)return;
 if(err.message==='code')msg.textContent=say('Revisa el código de seis caracteres.','Check the six-character code.');
 else{msg.dataset.retry='1';msg.textContent=say('No se pudo sincronizar. Reintentando…','Could not sync. Retrying…');prev=''}
 }finally{if(ping)polling=false;else busy=false}
 }
 render();if(state.demo){msg.textContent=say('Inicia sesión para jugar en pareja.','Sign in to play together.');box.querySelectorAll('button').forEach(b=>b.disabled=true);return}
 timer=setInterval(()=>{if(!document.hidden){if(room?.code)act('ping');else if(msg.dataset.retry||room?.waiting)act('resume')}},2400);
 await act('resume');
};
})();