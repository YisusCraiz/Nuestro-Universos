(()=>{
'use strict';
function drawPortrait(canvas,i,game){
 const g=canvas.getContext('2d');if(!g)return;
 const navy='#283a59',wine='#753445',cream='#f2dfbd',gold='#e9b86e',hair=i?'#694238':'#362823',base=i?navy:wine;
 function shape(path,color,line='#362932'){const p=new Path2D(path);g.fillStyle=color;g.fill(p);if(line){g.strokeStyle=line;g.lineWidth=1.5;g.stroke(p);}}
 function oval(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();}
 oval(65,116,48,5,'#221e2d88');
 if(i)shape('M39 57 Q27 19 60 15 Q91 7 94 49 L104 102 Q83 116 65 97 Q48 111 30 101 Z',hair);
 shape('M52 73 Q35 75 29 101 L39 106 L45 95 L42 117 L89 117 L85 94 L93 106 L103 99 Q95 76 76 73 Z',game==='cooking'?cream:base);
 if(game==='cooking'){shape('M52 76 L56 84 L73 84 L78 76 L83 115 L48 115 Z',base);shape('M58 99 L74 99 L72 106 L59 106 Z',i?cream:gold);}
 if(game==='kart'){shape('M43 84 L49 79 L81 104 L78 112 Z',cream);shape('M72 82 L80 82 L79 90 L73 91 Z',gold);}
 if(game==='dungeon'){shape(i?'M47 74 Q65 88 80 73 L99 112 L78 105 L65 86 L44 102 Z':'M42 81 L48 76 L85 106 L82 112 Z',i?'#bac5df':'#af885d');oval(i?65:86,i?85:103,5,6,gold);}
 if(game==='elemental'){shape('M43 79 L52 73 L63 86 L77 73 L86 80 L65 95 Z',i?'#b8d6eb':gold);shape('M56 112 L66 96 L74 112 Z',i?'#b9e3ff':'#ffae6b');}
 oval(65,48,25,29,'#f5c9ab');shape('M40 46 Q35 17 59 15 Q93 8 91 47 Q82 40 78 26 Q71 39 47 38 L42 54 Z',hair);
 if(!i){for(let j=0;j<13;j++){const a=Math.PI+j*Math.PI/12;oval(65+24*Math.cos(a),34+17*Math.sin(a),7,7,hair);}}
 for(const x of [54,76]){oval(x,49,3,4,'#392d2c');g.beginPath();g.roundRect(x-9,41,18,14,i?6:3);g.lineWidth=2.6;g.strokeStyle=i?'#f1e6da':'#242329';g.stroke();}
 g.beginPath();g.moveTo(63,46);g.lineTo(67,46);g.stroke();g.beginPath();g.moveTo(59,62);g.quadraticCurveTo(65,68,72,61);g.strokeStyle='#985753';g.lineWidth=1.5;g.stroke();
 if(game==='cooking'){shape('M42 23 Q38 18 43 13 Q49 7 55 11 Q61 1 68 9 Q80 3 83 14 Q92 17 84 23 L83 28 L44 28 Z',i?'#ece0c6':'#fff2d9');}
 if(game==='kart')shape('M41 27 Q50 11 68 14 Q81 14 87 26 L95 30 L64 28 L43 32 Z',base);
}
function mount(panel,game){
 const t=(es,en)=>say(es,en);
 const host=document.createElement('details');
 host.className='jx-local';
 const title={cooking:t('Café al atardecer','Sunset café'),kart:t('Gran Premio del Atardecer','Sunset Grand Prix'),dungeon:t('La cámara de las dos coronas','Chamber of the two crowns'),elemental:t('Eclipse de dos','Eclipse duel')}[game];
 host.innerHTML='<summary>'+title+' · '+t('En este dispositivo','On this device')+'</summary><div class="jx-stage"><div class="jx-cast"></div><h3></h3><p aria-live="polite"></p><div class="jx-actions"></div></div>';
 panel.append(host);
 const cast=host.querySelector('.jx-cast'),heading=host.querySelector('h3'),message=host.querySelector('p'),actions=host.querySelector('.jx-actions');
 const names=['Yisus','Julie'];
 let dispose=()=>{};host.addEventListener('toggle',()=>{if(!host.open)dispose();});
 for(const [i,id] of ['jesus','julisa'].entries()){
  const c=document.createElement('canvas');c.width=130;c.height=124;c.setAttribute('aria-label',names[i]);cast.append(c);
  
  drawPortrait(c,i,game);
 }
 function screen(label,detail,choices){heading.textContent=label;message.textContent=detail;actions.replaceChildren();for(const [name,fn] of choices){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;actions.append(b);}}
 const again=()=>[t('Revancha','Rematch'),start];
 function start(){modes[game]();}
function cooking(){
 const dishes=[[t('Pizza personalizada','Custom pizza'),'🍅','🧀','🔥'],[t('Helado de vainilla','Vanilla sundae'),'🍦','🍒','🍨'],[t('Chocoflan','Chocolate flan'),'🍫','🥚','🔥'],[t('Café con leche','Milk coffee'),'☕','🥛','♨']];
 let order=0,step=0,player=0,errors=0,duo=false,score=[],note='';
 function play(){const dish=dishes[order],chef=duo?(step+order)%2:player;
 const options=[...new Set([dish[step+1],dishes[(order+1)%4][step+1],dishes[(order+2)%4][step+1]])].sort();
 screen(names[chef]+' · '+dish[0],note+' '+t('Pedido','Order')+' '+(order+1)+'/4 · '+dish.slice(1).map((item,i)=>i<step?'✓':item).join(' → '),options.map(item=>[item,()=>{if(item!==dish[step+1]){errors++;note=t('Revisa el siguiente símbolo.','Check the next symbol.');return play();}note='';if(++step===3){step=0;order++;}if(order<4)return play();score.push(Math.max(0,120-errors*5));if(!duo&&!player){player=1;step=order=errors=0;return screen(names[1],t('Tu turno con los mismos pedidos.','Your turn with the same orders.'),[[t('Abrir cocina','Open kitchen'),play]]);}screen(duo?t('Servicio terminado','Service complete'):score[0]===score[1]?t('Empate','Tie'):names[Number(score[1]>score[0])]+ ' 🏆',duo?score[0]+'/120':names.map((n,i)=>n+' '+score[i]).join(' · '),[again()]);} ]));}
 screen(title,t('Sigue los ingredientes de izquierda a derecha. Cada error cuesta cinco puntos.','Follow ingredients from left to right. Each mistake costs five points.'),[['VS',play],[t('Dúo','Duo'),()=>{duo=true;play();}],[t('Turno con dos pedidos','Two-ticket shift'),shift]]);
}
function shift(){
 const names=[t('Chocoflan','Chocolate flan'),t('Pizza personalizada','Custom pizza'),t('Helado de vainilla','Vanilla sundae'),t('Café con leche','Milk coffee')],icons=['🍫','🍅','🍦','☕'],stations=[t('Horno','Oven'),t('Mesa de pizza','Pizza counter'),t('Congelador','Freezer'),t('Cafetera','Coffee bar')];
 let tick=0,served=0,ingredient=-1,next=2,score=0,best=null,last=null;const tickets=[{id:0,end:null},{id:2,end:null}],queue=[1,3];
 function show(note=''){if(served===4)return screen(t('Servicio completo','Shift complete'),score+'/100 · '+t('Plato estrella','Star dish')+' '+names[best.id]+' · '+t('Último pedido','Last ticket')+' '+names[last.id],[again()]);
 const visible=tickets.filter(Boolean);const menu=visible.map(a=>[icons[a.id]+' '+names[a.id],()=>{ingredient=a.id;show();}]);
 if(ingredient>=0)stations.forEach((n,i)=>menu.push([n,()=>{if(i!==ingredient)return show(t('Busca la estación del ingrediente.','Find the station for this ingredient.'));const a=visible.find(a=>a.id===i);if(a.end==null){a.end=tick+[3,2,1,1][i];tick++;ingredient=-1;return show();}if(tick<a.end)return show(t('Todavía se está preparando.','Still preparing.'));const pts=Math.max(5,25-5*(tick-a.end));score+=pts;last={id:i,pts};if(!best||pts>best.pts)best=last;tickets[tickets.indexOf(a)]=queue.length?{id:queue.shift(),end:null}:null;served++;tick++;ingredient=-1;show();}]));
 menu.push([t('Avanzar un turno','Wait one turn'),()=>{tick++;show();}]);
 const status=visible.map(a=>icons[a.id]+' '+(a.end==null?t('por preparar','to prepare'):a.end>tick?'⏳ '+(a.end-tick):'✓')).join(' · ');
 screen(title+' · '+served+'/4',note+' '+t('Toca ingrediente y estación para preparar o servir. Cada turno de retraso cuesta 5 puntos.','Tap ingredient and station to prepare or serve. Each turn late costs 5 points.')+' '+status+(ingredient>=0?' → '+stations[ingredient]+' '+icons[ingredient]:''),menu);}
 show();}
function kart(){
 const tracks=[t('Paseo del Café','Café promenade'),t('Azoteas del Reino','Kingdom rooftops')];
 function race(track){let p=0,lap=0,angle=0,target=0,points=[[],[]],last='';
 const bends=track?[2,-2,1,-2]:[1,-1,2,-1];
 function drive(){target=bends[lap];screen(names[p]+' · '+tracks[track]+' · '+(lap+1)+'/4',last+' '+t('Curva','Bend')+' '+(target<0?'←':'→').repeat(Math.abs(target))+' · '+t('Dirección','Steering')+' '+angle,[['←',()=>{angle=Math.max(-2,angle-1);drive();}],['→',()=>{angle=Math.min(2,angle+1);drive();}],[t('Tomar curva','Take corner'),()=>finish(false)],[t('Derrapar','Drift'),()=>finish(true)]]);}
 function finish(drift){let cost=3+Math.abs(target-angle)*0.6+(drift?(Math.abs(target)===2&&angle===target?-.7:.5):0);points[p].push(cost);last=cost.toFixed(1)+' s ·';if(p){const elapsed=points[1].reduce((a,b)=>a+b,0)-points[0].slice(0,lap+1).reduce((a,b)=>a+b,0);last+=' Julie '+(elapsed>0?'+':'')+elapsed.toFixed(1)+' s vs Yisus ·';}angle=0;if(++lap<4)return drive();if(!p){p=1;lap=0;last='';return screen(names[p],tracks[track],[[t('Salir','Race'),drive]]);}const totals=points.map(arr=>arr.reduce((a,b)=>a+b,0)),delta=Math.abs(totals[1]-totals[0]);screen(delta<.01?t('Foto final · empate','Photo finish · tie'):names[Number(totals[1]<totals[0])]+' 🏁',names.map((n,i)=>n+' '+totals[i].toFixed(1)+' s').join(' · ')+' | Δ '+delta.toFixed(1)+' s',[again()]);}
 drive();}
 screen(title,t('Alinea el volante con las flechas. Derrapar ahorra tiempo en las curvas dobles.','Match the steering to the arrows. Drifting saves time on double bends.'),[...tracks.map((n,i)=>[n,()=>race(i)]),[t('Pilotar · práctica con fantasma','Drive · ghost practice'),()=>practice(0)]]);
}
function practice(track){
 const bends=track?[1.5,-1.8,1.5]:[1,-.8,1],key='jx-kart-ghost-'+track;let record=null;
 try{record=JSON.parse(localStorage.getItem(key));}catch{}
 screen(t('Vuelta de práctica','Practice lap'),t('Mantén las flechas para girar. Derrapa en las curvas.','Hold arrows to steer. Drift through bends.'),[]);
 const canvas=document.createElement('canvas');canvas.width=400;canvas.height=230;canvas.style.cssText='width:min(100%,440px);display:block;margin:auto;border-radius:12px';actions.before(canvas);const ctx=canvas.getContext('2d');
 let left=false,right=false,drift=false,x=0,dist=0,time=0,prev=0,id=0,trace=[];
 function control(label,set){const b=document.createElement('button');b.textContent=label;b.style.touchAction='none';const release=()=>set(false);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true);};b.onpointerup=b.onlostpointercapture=b.onpointercancel=release;b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();set(true);}};b.onkeyup=b.onblur=release;actions.append(b);}
 control('←',v=>left=v);control(t('Derrape','Drift'),v=>drift=v);control('→',v=>right=v);
 const releaseControls=()=>{left=right=drift=false;prev=0;};window.addEventListener('blur',releaseControls);document.addEventListener('visibilitychange',releaseControls);
 dispose=()=>{window.removeEventListener('blur',releaseControls);document.removeEventListener('visibilitychange',releaseControls);cancelAnimationFrame(id);canvas.remove();actions.replaceChildren();dispose=()=>{};};
 function center(d){return Math.sin(d/33)*bends[Math.floor(Math.max(0,d)/120)%3]*.48;}
 function frame(now){if(!canvas.isConnected||!host.open){dispose();return;}const dt=prev?Math.min(.06,(now-prev)/1000):0;prev=now;time+=dt;
 x=Math.max(-1.15,Math.min(1.15,x+dt*(Number(right)-Number(left))*(drift?1.8:1.15)));const offset=Math.abs(x-center(dist));dist+=dt*(offset>.48?11:drift&&Math.abs(center(dist))>.28?30:25);
 ctx.fillStyle='#d49e83';ctx.fillRect(0,0,400,230);ctx.fillStyle='#76566d';ctx.fillRect(0,50,400,180);
 for(let y=50;y<231;y+=3){const depth=(y-50)/180,road=200+center(dist+(1-depth)*110)*145,w=18+depth*98;ctx.fillStyle='#eed5aa';ctx.fillRect(road-w-3,y,w*2+6,3);ctx.fillStyle='#464151';ctx.fillRect(road-w,y,w*2,3);if(Math.floor((dist+(1-depth)*110)/8)%2===0){ctx.fillStyle='#d5bbaa';ctx.fillRect(road-1,y,2,3);}}
 const index=Math.floor(dist/2);while(trace.length<=index)trace.push(x);if(record?.trace?.[index]!=null){ctx.fillStyle='#afddff99';ctx.fillRect(200+record.trace[index]*145-10,190,20,20);}
 ctx.fillStyle='#782f49';ctx.fillRect(200+x*145-11,194,22,22);ctx.fillStyle='#ffe4ac';ctx.fillRect(200+x*145-7,192,14,6);ctx.fillStyle='#27263b';ctx.font='bold 14px sans-serif';ctx.fillText(time.toFixed(1)+' s   '+Math.min(100,Math.floor(dist/3.6))+'%',10,25);
 if(dist<360){id=requestAnimationFrame(frame);return;}dispose();if(!record||time<record.time){try{localStorage.setItem(key,JSON.stringify({time,trace}));}catch{}}screen(t('Vuelta completa','Lap complete'),time.toFixed(2)+' s · '+t('Récord','Best')+' '+Math.min(time,record?.time||time).toFixed(2)+' s',[[t('Repetir','Retry'),()=>practice(track)],[t('Cambiar pista','Switch track'),()=>practice(1-track)],again()]);}
 id=requestAnimationFrame(frame);}
function dungeon(){let p=0,room=0,points=0,hits=0,bossStep=0,route=[],logs=[],pattern=Array.from({length:3},()=>Math.floor(Math.random()*3));const tiles=['◆','●','▲'];
 function explore(){screen(names[p]+' · '+t('Sala','Room')+' '+(room+1),t('El farol revela una baldosa agrietada','The lantern reveals a cracked tile')+' '+tiles[pattern[room]],[[t('Pasillo corto (+1)','Short passage (+1)'),()=>advance(1,'→')],[t('Abrir la cámara del tesoro','Open the treasure chamber'),()=>choose(false)]]);}
 function choose(boss){const danger=pattern[boss?(bossStep?0:2):room];screen(boss?t('El guardián levanta el brazo','The guardian raises its arm'):t('Cruza hacia el cofre','Cross to the chest'),t('Se agrieta','Cracking')+' '+tiles[danger],tiles.map((tile,i)=>[tile,()=>{if(i===danger)hits++;if(boss){if(!bossStep++){if(i!==danger)points++;return choose(true);}return end(i!==danger);}advance(i===danger?0:3,tile);} ]));if(boss){const tile=actions.children[danger];tile.classList.add('jx-cracked');tile.setAttribute('aria-label',tiles[danger]+' · '+t('Baldosa agrietada','Cracked tile'));}}
 function advance(value,tile){points+=value;route.push(tile);if(++room<3)explore();else choose(true);}
 function end(dodge){logs.push({score:Math.max(0,points+(dodge?3:0)-hits),route:route.join(' '),hits});if(!p){p=1;room=hits=points=bossStep=0;route=[];return screen(names[p],t('El mismo mapa te espera.','The same map awaits.'),[[t('Entrar','Enter'),explore]]);}screen(logs[0].score===logs[1].score?t('Empate','Tie'):names[Number(logs[1].score>logs[0].score)]+' ♛',logs.map((a,i)=>names[i]+' '+a.route+' · '+a.score+' pts · '+t('golpes','hits')+' '+a.hits).join(' | '),[again()]);}
 explore();}

function elemental(){let wins=[0,0],hp=[3,3],energy=[0,0],pending=[0,0],moves=[],report='',round=1;
 const labels=[t('Ataque','Strike'),t('Escudo de agua','Water shield'),t('Cargar','Charge'),t('Marca de fuego','Fire mark'),t('Ráfaga de viento','Wind gust')];
 function turn(){let i=moves.length;screen(names[i]+' · '+t('Ronda','Round')+' '+round,report+' '+names.map((n,j)=>n+' ♥'+hp[j]+' ⚡'+energy[j]+(pending[j]?' 🔥':'')).join(' | '),labels.flatMap((name,k)=>k>2&&!energy[i]?[]:[[name,()=>{moves.push(k);if(!i)return screen(names[1],t('Pásale el dispositivo para elegir en secreto.','Pass the device to choose in secret.'),[[t('Elegir','Choose'),turn]]);resolve();}]]));}
 function resolve(){let damage=[0,0],next=[0,0];for(let i=0;i<2;i++){let j=1-i,k=moves[i];if(k===2)energy[i]=Math.min(3,energy[i]+1);if(k>2)energy[i]--;if(k===3)next[j]=2;if(k===0||k===4)damage[j]+=k===4?2:1;}for(let i=0;i<2;i++)hp[i]=Math.max(0,hp[i]-(moves[i]===1?0:damage[i]+pending[i]));report=names.map((n,i)=>{const absorbed=moves[i]===1?damage[i]+pending[i]:0;return n+' · '+labels[moves[i]]+(absorbed?' · '+t('escudo absorbió ','shield absorbed ')+absorbed:'')+(pending[i]?' · '+t('marca detonada','mark detonated'):'')+(next[i]?' · '+t('fuego en el próximo turno','fire hits next turn'):'');}).join(' / ');pending=next;moves=[];if(hp.every(Boolean))return turn();if(hp[0]!==hp[1])wins[Number(hp[1]>hp[0])]++;if(wins.includes(2))return screen(names[wins.indexOf(2)]+' 🏆',report+' · '+wins.join(' – '),[again()]);round++;hp=[3,3];energy=[0,0];pending=[0,0];screen(t('Fin de ronda','Round over'),report+' · '+wins.join(' – '),[[t('Siguiente ronda','Next round'),turn]]);}
 screen(title,t('Gana dos rondas. El escudo bloquea el daño de ese turno. Carga para lanzar viento inmediato o fuego que explota al turno siguiente.','Win two rounds. Shield blocks damage this turn. Charge for instant wind or fire that bursts next turn.'),[[t('Comenzar','Start'),turn]]);}
const modes={cooking,kart,dungeon,elemental};host.addEventListener('toggle',()=>{if(host.open&&!actions.childElementCount)start();});}
function roomControls({details,game,owner,read,refresh,create}){
 const prefix={cooking:'CF',kart:'KT',dungeon:'MZ',elemental:'EL'}[game];
 const bar=document.createElement('div');bar.className='jx-room';details.before(bar);
 bar.innerHTML='<button type="button" data-create></button><button type="button" data-join></button><form hidden><input maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false"><button type="submit"></button></form><p role="status"></p><output></output>';
 const el=s=>bar.querySelector(s),make=el('[data-create]'),join=el('[data-join]'),form=el('form'),input=el('input'),submit=el('[type=submit]'),note=el('p'),out=el('output');
 const key='jx-room/'+owner+'/'+game;let saved='',pending=false;
 try{saved=localStorage.getItem(key)||'';}catch{}
 const live=r=>r&&['active','lobby'].includes(r.status);
 const code=r=>prefix+'-'+r.id.replace(/-/g,'').slice(0,10).toUpperCase();
 function remember(r){saved=r.id;try{localStorage.setItem(key,saved);}catch{}}
 function update(){make.textContent=say('Crear partida','Create game');join.textContent=say('Unirse por código','Join by code');submit.textContent=say('Entrar','Join');input.setAttribute('aria-label',say('Código de partida','Game code'));input.placeholder=prefix+'-XXXXXXXXXX';const r=read();out.textContent=live(r)&&saved===r.id?say('Código','Code')+' · '+code(r):'';}
 async function run(fn){if(pending)return;if(state.demo){note.textContent=say('Inicia sesión para jugar en línea.','Sign in to play online.');return;}pending=true;make.disabled=submit.disabled=true;try{if(!await refresh(true)){note.textContent=say('Sin conexión. Intenta de nuevo.','Could not sync. Try again.');return;}await fn(read());}finally{pending=false;make.disabled=submit.disabled=false;update();}}
 make.onclick=()=>run(async r=>{details.open=true;if(live(r)){remember(r);note.textContent=say('Ya tienen una sala abierta. Continúen abajo.','You already have an open room. Continue below.');return;}await create();if(live(read())){remember(read());note.textContent=say('Comparte el código con tu pareja.','Share the code with your partner.');}else note.textContent=say('No se confirmó la creación. Intenta de nuevo.','Creation was not confirmed. Try again.');});
 join.onclick=()=>{form.hidden=false;input.focus();};
 form.onsubmit=e=>{e.preventDefault();const entered=input.value.toUpperCase().replace(/[\s-]/g,'');if(!new RegExp('^'+prefix+'[0-9A-F]{10}$').test(entered)){note.textContent=say('Revisa el código y el juego.','Check the code and game.');return;}
 run(r=>{if(!live(r)||code(r).replace('-','')!==entered){note.textContent=say('Código incorrecto o sala cerrada.','Wrong code or room closed.');return;}remember(r);form.hidden=true;details.open=true;note.textContent=say('Sala encontrada. Confirma cuando estés listo.','Room found. Confirm when ready.');});};
 update();return {update,remember};
}
window.JXLocalAdventures={mount,roomControls};
const style=document.createElement('style');style.textContent=`
.jx-room{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.jx-room button,.jx-room input{font:inherit;min-height:46px;border-radius:10px;padding:8px 12px;border:1px solid #baa4b7}.jx-room button{color:#fff1db;background:#49384e}.jx-room form:not([hidden]){display:flex;flex-wrap:wrap;gap:6px;width:100%}.jx-room input{width:min(16em,100%);color:#302439;background:white}.jx-room p,.jx-room output{width:100%;margin:0}.jx-room output{font-weight:bold;letter-spacing:.06em}.jx-room p:empty,.jx-room output:empty{display:none}
.jx-actions .jx-cracked{border:2px dashed #ffd8a6;background:linear-gradient(118deg,#593648 47%,#ffd8a6 48% 50%,#593648 51%);text-shadow:0 1px 3px #111}@media(prefers-reduced-motion:no-preference){.jx-cracked{animation:jx-crack .45s ease-out 2}@keyframes jx-crack{50%{transform:translateY(-3px) rotate(3deg)}}}
.jx-local{margin:14px 0;border:1px solid #d2ae78;border-radius:16px;overflow:hidden;color:#fff2dd;background:#262239}
.jx-local summary{cursor:pointer;padding:14px 18px;font-weight:750}
.jx-stage{padding:16px;text-align:center;background:radial-gradient(ellipse at top,#715574,transparent 70%)}
#jj-cooking .jx-stage{background:linear-gradient(145deg,#9a6041,#412d38 70%)}
#jj-kart .jx-stage{background:linear-gradient(155deg,#754253,#263854 65%)}
#jj-dungeon .jx-stage{background:radial-gradient(ellipse at top,#685341,#252539 70%)}
.jx-cast{display:flex;justify-content:center;gap:12px}.jx-cast canvas{width:min(29vw,115px);height:auto}
.jx-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}.jx-actions button{min-height:46px;padding:8px 15px;background:#44364c;color:#fff4de;border:1px solid #cfaa81;border-radius:10px}.jx-actions button:focus-visible{outline:3px solid white}
`;document.head.append(style);
})();