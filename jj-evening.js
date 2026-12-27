'use strict';
(()=>{
const classic=truthPage;
const entry=VsItems.find(x=>x[0]==='truth');
if(entry)entry.splice(1,3,'♡','Entre tú y yo · Verdad o reto','Just us · Truth or dare');
truthPage=async function(v){
 const root=$('#main'),L=bi;
 let single=false,lastTap=0,duration='10',custom='20',duo=false,drink='off',room=null,stop=false,busy=false,polling=false,seq=0,prev='null',timer;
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
 #evening .evDeck{position:relative;isolation:isolate;margin:15px auto 19px;width:min(96%,327px)}
#evening .evDeck:before,#evening .evDeck:after{content:'';position:absolute;inset:3px;border:3px solid #ffe9d2;border-radius:22px;transform:rotate(-3deg);background:#244e67;z-index:-1}
#evening .evDeck:after{transform:rotate(3deg);background:#883051}
#evening .evFace{position:relative;display:grid;align-items:center;padding:44px 14px;min-height:285px;border:5px solid #fff5df;border-radius:22px;background:linear-gradient(145deg,#ffffff25,transparent 50%,#0002),var(--ink);box-shadow:0 6px 20px #120e2444;overflow:hidden;isolation:isolate;color:var(--ink);font:bold clamp(19px,5.6vw,24px)/1.21 Georgia;margin:0}
#evening .evFace:before{content:'';position:absolute;inset:11% -7%;background:#fff5df;transform:rotate(-13deg);border-radius:50%;z-index:-1}
#evening .evFace b{font:italic 900 21px Georgia;color:white;position:absolute;left:10px;top:6px}
#evening .evFace b:last-child{transform:rotate(180deg);left:auto;top:auto;bottom:6px;right:10px}
#evening .evFace section{background:#fff5df;border-radius:28px;padding:12px 5px}
#evening .evFace small{color:var(--ink);font-size:11px;letter-spacing:1px}
#evening #evDrink{font:14px system-ui;width:100%;background:#36233d;color:#fff3e6;padding:10px;border-radius:12px;border:1px solid #ae8296}
#evening .evDrinkBox{display:block;text-align:center;margin:6px auto}
#evening .evDrinkBox span{font-size:14px}
#evening .duet canvas{height:86px;width:72px}
@media(prefers-reduced-motion:no-preference){#evening .evDeck{animation:evDeal .32s ease-out}@keyframes evDeal{from{transform:translateY(-10px) rotate(-6deg) scale(.92);opacity:.4}}}
#evening .evOpts{padding:12px;background:#ffffff0c;border-radius:18px}
#evening .evModes{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
#evening .evN{grid-template-columns:repeat(4,1fr)}
#evening .evN button:nth-last-child(-n+2){grid-column:span 2}
#evening .evModes button{font-size:14px;padding:6px;margin:2px 0}
#evening button[aria-pressed=true]{background:#ffe0ae;color:#36162b;border-color:#fff1dd}
#evening #evNumber{width:100px;text-align:center}
#evening .evOpts p,#evening .evInfo{font-size:14px;line-height:1.35}
#evening .evOpts small{display:block;margin:8px 0}
#evening [hidden]{display:none!important}
#evening .evWaiting{color:#ffe1ad;padding:10px;background:#322941;border-radius:12px}
</style><section id="evening"><small>✦ J × J · ${L('Cita para dos','Date night')} ✦</small>
 <h2>${L('Entre tú y yo','Just us')}</h2><div class="duet"><canvas width="188" height="224" aria-label="Yisus"></canvas>♡<canvas width="188" height="224" aria-label="Julie"></canvas></div>
 <div id="evBody" aria-live="polite"></div><div role="alert" id="evMsg"></div></section>`;
 const box=$('#evBody'),msg=$('#evMsg'),art=root.querySelectorAll('#evening canvas');
 ['jesus','julisa'].forEach((h,i)=>window.JJCharacterScenes?.canvas(art[i],h,'academy'));
 const btn=(a,x,y,k='')=>`<button type="button" data-ev="${a}" class="${k}">${L(x,y)}</button>`;
 const modeText=d=>d?L('Ambos responden','Both answer'):L('Por turnos','Take turns');
 const info=r=>'<p class="evInfo">'+(r.goal||'∞')+' · '+modeText(r.duo)+'</p>';
 function options(){
 const pick=(key,val,label,selected)=>'<button type="button" data-'+key+'="'+val+'" aria-pressed="'+selected+'">'+label+'</button>';
 return `<div class="evOpts"><small>${L('Preguntas','Questions')}</small>
 <div class="evModes evN">${['10','30','50','100','custom','0'].map(v=>pick('length',v,v==='custom'?L('Elegir número','Custom'):v==='0'?L('∞ Sin límite','∞ Endless'):v,duration===v)).join('')}</div>
 <label id="evCustom" ${duration==='custom'?'':'hidden'}>${L('De 1 a 430','From 1 to 430')}<input type="number" min="1" max="430" step="1" inputmode="numeric" required id="evNumber" value="${esc(custom)}"></label>
 <small>${L('¿Quién responde?','Who answers?')}</small>
 <div class="evModes">${[false,true].map(v=>pick('mode',String(v),modeText(v),duo===v)).join('')}</div>
 <p id="evTip"></p></div>`;
 }
 function tip(){
 const p=$('#evTip');if(!p)return;
 if(single){p.innerHTML=duo?L('Respondan uno después del otro en este celular. La misma carta se queda hasta que ambos terminen.','Take turns on this phone. The card stays until both of you finish.'):L('Una respuesta por carta. Pásense el celular al cambiar de turno.','One answer per card. Pass the phone each turn.');return}
 p.innerHTML=duo?L('Una carta, dos respuestas. Cada quien confirma en su teléfono.','One card, two answers. Each of you confirms on your phone.'):L('Una persona por carta. Empieza quien crea la sala.','One person per card. The host goes first.');
 }
 function syncChoices(){
  const status=box.querySelector('#evStatus');
  if(!status)return;
  const yes=box.querySelector('#evFlirt').checked,ok=box.querySelector('#evAgree').checked;
  status.innerHTML=yes&&ok?L('2/2 · Suaves y coquetas','2/2 · Gentle and flirty'):yes||ok?L('1/2 · Por ahora solo suaves. Falta ','1/2 · Gentle only for now. Waiting for ')+(yes?'Julie':'Yisus'):L('0/2 · Solo suaves. Para incluir coquetas, marquen las dos casillas.','0/2 · Gentle only. Check both boxes to include flirty cards.');
  box.querySelector('[data-ev="shared"]').innerHTML=yes&&ok?L('Empezar sin código','Start without a code'):L('Empezar solo con suaves','Start with gentle cards only');
 }
 function render(){
 const drinkMenu='<label class="evDrinkBox">'+L('Brindis final · solo en tu pantalla','Closing toast · only on your screen')+'<select id="evDrink">'+['off','soft','wine'].map((value,i)=>'<option value="'+value+'" '+(drink===value?'selected':'')+'>'+say(['Sin brindis','Sin alcohol','Con alcohol · opcional'][i],['No toast','Alcohol-free','With alcohol · optional'][i])+'</option>').join('')+'</select></label>';
 const r=room,joined=r?.code,mine=joined&&r.host===(r.pos%2===0),me=state.profile.handle==='julisa'?1:0;
 const turn=(me+(r?.pos||0)+(r?.duo&&r?.mine?1:0))%2,player=turn?'Julie':'Yisus';
 art.forEach((el,i)=>el.classList.toggle('on',!!r?.ready&&!r.finished&&(r.shared?i===turn:r.duo?(i===me?!r.mine:!r.other):i===(mine?me:1-me))));
 const leave=btn('leave','Cerrar sala para ambos','Close room for both','link');
 if(!joined){
 if(r?.occupied){box.innerHTML='<p>'+L('Hay una partida en un solo celular. Continúen desde el perfil que la inició.','A shared-phone game is active. Continue from the profile that started it.')+'</p>';return}
 box.innerHTML=`${r?.waiting?info(r):'<div class="evModes">'+['Un solo celular','Dos celulares'].map((label,i)=>'<button type="button" data-device="'+i+'" aria-pressed="'+(single===(i===0))+'">'+L(label,i?'Two phones':'One phone')+'</button>').join('')+'</div>'+options()}
 ${single&&!r?.waiting?`<div class="evOpts"><small>${L('Preguntas coquetas','Flirty questions')}</small>
 <label for="evFlirt"><input type="checkbox" id="evFlirt">Yisus · ${L('Acepto','I agree')}</label>
 <label for="evAgree"><input type="checkbox" id="evAgree">Julie · ${L('Acepto','I agree')}</label>
 <p id="evStatus" role="status"></p></div>`:`<label><input type="checkbox" id="evFlirt">${L('Incluir preguntas coquetas si ambos aceptamos.','Include flirty questions if we both agree.')}</label>`}
 <p class="evInfo">${L('215 suaves · 430 con coquetas. Al agotar un grupo, se vuelve a barajar.','215 gentle · 430 with flirty cards. Each group reshuffles when used up.')}</p>

 ${drinkMenu}${single&&!r?.waiting?btn('shared','Empezar sin código','Start without a code','main'):r?.waiting?'<p>'+L('Hay una sala abierta. Pide el código a tu pareja.','A room is open. Ask your partner for the code.')+'</p>':btn('create','Crear sala','Create room','main')}
 <form ${single&&!r?.waiting?'hidden':''}><input aria-label="${say('Código','Code')}" autocomplete="off" placeholder="${say('Código','Code')}" maxlength="6" required pattern="[a-fA-F0-9]{6}"><button>${L('Unirme','Join')}</button></form>
 ${btn('classic','Jugar Verdad o reto clásico →','Play classic Truth or dare →','link')}`;
 tip();syncChoices();box.querySelector('form').onsubmit=e=>{e.preventDefault();act('join',e.target.elements[0].value.toUpperCase())};
 }else if(!r.ready){
 box.innerHTML=`${info(r)}<p>${L('Comparte este código con tu pareja','Share this code with your partner')}</p><article style="letter-spacing:5px">${esc(r.code)}</article>
 ${btn('copy','Copiar código','Copy code','main')}<p>${L('Esperando… En el otro teléfono, abre este juego, escribe el código y toca Unirme.','Waiting… On the other phone, open this game, enter the code and tap Join.')}</p>${leave}`;
 }else if(r.finished){
 box.innerHTML=`<article>${L('Resumen de la cita','Date recap')}<br>${r.pos-r.passed} ${L('respondidas','answered')} · ${r.passed} ${L('omitidas','skipped')}</article>${drinkMenu}${drink==='off'?'':'<p>'+L('Por las veces que cinco minutos más se volvieron toda la noche.','To all the times five more minutes turned into the whole night.')+'</p><small>'+ (drink==='wine'?L('Con alcohol · si te apetece','With alcohol · if you wish'):L('Sin alcohol','Alcohol-free'))+'</small>'}<p>${L('¿Cuál respuesta te hizo sonreír más?','Which answer made you smile the most?')}</p>${btn('leave','Volver al inicio del juego','Back to the lobby','main')}`;
 }else{
 const name=me?'Yisus':'Julie';
 box.innerHTML=`<small>${r.pos+1} / ${r.goal||'∞'} · ${r.shared?L('Responde ','Answering · ')+player+(r.duo?(r.mine?' · 2/2':' · 1/2'):''):r.duo?modeText(true):mine?L('Te toca','Your turn'):L('Responde ','Answering · ')+name}</small>
 ${r.goal?'<progress max="'+r.goal+'" value="'+(r.pos+1)+'"></progress>':''}
 <div class="evDeck"><article class="evFace" style="--ink:${(r.card.hot?['#a42646','#723578']:['#165585','#106458','#87410e'])[r.pos%(r.card.hot?2:3)]}">
 <b aria-hidden="true">${r.pos+1} ♡</b><section><small>${r.card.hot?L('♡ Con sonrojo','♡ Make me blush'):L('✧ En confianza','✧ Just between us')}</small>${r.shared?'<div lang="es">'+esc(r.card.es)+'</div><div lang="en" style="border-top:1px solid #a7797155;padding-top:8px;margin-top:8px;font-size:.86em">'+esc(r.card.en)+'</div>':L(esc(r.card.es),esc(r.card.en))}</section><b aria-hidden="true">${r.pos+1} ♡</b></article></div>
 ${r.shared?btn(r.duo&&r.mine?'second':'done',player+' ya respondió →',player+' answered →','main'):r.duo?(r.mine?'<p class="evWaiting">'+L('Listo. Falta ','Done. Waiting for ')+name+'…</p>':(r.other?'<p>'+name+L(' ya respondió. ¡Te toca!',' answered. Your turn!')+'</p>':'')+btn('done','Ya respondí','I answered','main')):mine?btn('done','Ya respondí · Siguiente →','I answered · Next →','main'):'<p>'+L('Escucha a tu pareja. Avanzará al responder.','Listen to your partner. They’ll advance after answering.')+'</p>'}
 ${btn('skip','Pasar para ambos','Skip for both')}${btn('finish','Terminar y ver resumen','Finish and see recap','link')}`;
 }
 }
 function cleanup(){stop=true;clearInterval(timer)}
 JJ.cleanups.push(cleanup);
 box.oninput=e=>{if(e.target.id==='evNumber')custom=e.target.value};
 box.onchange=e=>{if(['evFlirt','evAgree'].includes(e.target.id))syncChoices();if(e.target.id==='evDrink'){drink=e.target.value;if(room?.finished)render()}};
 box.onclick=async e=>{
 const dev=e.target.closest('[data-device]');
 if(dev&&!busy){single=dev.dataset.device==='0';render();msg.textContent='';return}
 const pick=e.target.closest('[data-length],[data-mode]');
 if(pick&&!busy){
  const k=pick.hasAttribute('data-length')?'length':'mode';
  for(const b of pick.parentElement.children)b.setAttribute('aria-pressed',String(b===pick));
  if(k==='length'){duration=pick.dataset.length;$('#evCustom').hidden=duration!=='custom';if(duration==='custom')$('#evNumber').focus()}
  else duo=pick.dataset.mode==='true';
  tip();return;
 }
 const a=e.target.closest('[data-ev]')?.dataset.ev;if(!a||busy)return;
 if(room?.shared&&['done','second','skip'].includes(a)){if(Date.now()-lastTap<450)return;lastTap=Date.now()}
 if((a==='shared'||a==='create')&&duration==='custom'&&!$('#evNumber').reportValidity())return;

 if(a==='finish'&&!confirm(say('¿Terminar para ambos? La carta actual no contará.','Finish for both? This card will not count.')))return;
 if(a==='classic'){cleanup();return classic(v)}
 if(a==='copy'){try{await navigator.clipboard.writeText(room.code);msg.textContent=say('Copiado','Copied')}catch{msg.textContent=room.code}return}
 if(a==='leave'&&!room.finished&&!confirm(say('¿Cerrar la sala para los dos?','Close the room for both?')))return;
 act(a)
 };
 async function act(a,c){
 const ping=a==='ping'||a==='resume';
 if(stop||busy||ping&&polling||v!==state.version)return;
 if(ping)polling=true;else busy=true;
 const id=++seq;
 try{
 const result=await rpc('jxj_evening_rounds',{a,amount:(a==='create'||a==='shared')?(duration==='custom'?Number(custom):Number(duration)):10,together:duo,c:c||room?.code||'',n:room?.pos||0,f:!!box.querySelector('#evFlirt')?.checked&&(a!=='shared'||!!box.querySelector('#evAgree')?.checked)});
 if(stop||id!==seq||v!==state.version)return;
 const key=JSON.stringify(result);
 if(prev!==key){const keep=!room?.code&&!result?.code,agree=box.querySelector('#evAgree')?.checked,choice=box.querySelector('#evFlirt')?.checked,code=box.querySelector('form input')?.value;room=result;prev=key;render();if(keep&&$('#evFlirt')){box.querySelector('#evFlirt').checked=!!choice;if(box.querySelector('#evAgree'))box.querySelector('#evAgree').checked=!!agree;syncChoices();box.querySelector('form input').value=code||''}}
 if(a!=='ping'||msg.dataset.retry)msg.textContent='';
 delete msg.dataset.retry;
 if(a==='join'&&!result)msg.textContent=say('La sala ya cerró.','Room closed.');
 }catch(err){
 if(stop||id!==seq)return;
 if(err.message==='amount')msg.textContent=say('Elige de 1 a 430.','Choose 1 to 430.');else if(err.message==='code')msg.textContent=say('Revisa el código de seis caracteres.','Check the six-character code.');
 else{msg.dataset.retry='1';msg.textContent=say('No se pudo sincronizar. Reintentando…','Could not sync. Retrying…');prev=''}
 }finally{if(ping)polling=false;else busy=false}
 }
 render();if(state.demo){msg.textContent=say('Inicia sesión para jugar en pareja.','Sign in to play together.');box.querySelectorAll('button').forEach(b=>b.disabled=true);return}
 timer=setInterval(()=>{if(!document.hidden){if(room?.code){if(!room.shared||msg.dataset.retry)act('ping')}else if(msg.dataset.retry||room?.waiting||!box.contains(document.activeElement))act('resume')}},2400);
 await act('resume');
};
})();