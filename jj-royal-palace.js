'use strict';
(function royalPalace(){
'use strict';
menus.push(['kingdom','♛','Nuestro reino']);
const rooms=[
 {id:null,kind:'hall',name:['Vestíbulo JxJ','JxJ entrance hall'],desc:['El punto de partida de su reino: dos sillones y un cielo compartido.','The beginning of your kingdom: two seats and a shared sky.'],colors:['#17233c','#415078','#e5c88c'],skin:'arcade-neon'},
 {id:'first-monarch',kind:'dawn',n:1,name:['Salón del primer alba','Hall of the first dawn'],desc:['Dos tronos, columnas doradas y el amanecer de su primera conquista.','Twin thrones, golden pillars and the dawn of your first conquest.'],colors:['#302538','#8c5b58','#f5ce87'],skin:'royal-dawn',decor:['Estandarte del alba','Dawn banner']},
 {id:'royal-throne',kind:'moon',n:3,name:['Observatorio de la luna azul','Blue moon observatory'],desc:['Telescopio, mapas astrales y una luna creciente sobre el horizonte.','A telescope, star maps and a crescent moon above the horizon.'],colors:['#171f42','#45558f','#bfceff'],skin:'royal-eclipse',decor:['Astrolabio lunar','Lunar astrolabe']},
 {id:'nobility',kind:'rose',n:5,name:['Jardín de medianoche','Midnight garden'],desc:['Rosales, una fuente de cristal y un arco para sus promesas.','Rose bushes, a crystal fountain and an arch for your promises.'],colors:['#241b35','#743b65','#f5a8c9'],skin:'royal-rose',decor:['Ramo de cristal eterno','Eternal crystal bouquet']},
 {id:'sovereign',kind:'imperial',n:10,name:['Palacio del firmamento','Firmament palace'],desc:['Tronos imperiales, vitrales y diez estrellas sobre su reino.','Imperial thrones, stained glass and ten stars above your kingdom.'],colors:['#161b36','#55528a','#fbe0a0'],skin:'royal-sovereign',decor:['Corona imperial en vitrina','Imperial crown display']},
 {id:'twin-stars',kind:'twins',n:2,shared:true,name:['Terraza de las estrellas gemelas','Twin-star terrace'],desc:['Dos sillones bajo constelaciones enlazadas y un pequeño rincón para el café.','Two seats beneath linked constellations and a little coffee corner.'],colors:['#132b40','#346b8e','#bcecff'],skin:'royal-twins',decor:['Constelación de dos estrellas','Twin-star constellation']},
 {id:'eternal-dynasty',kind:'infinity',n:5,shared:true,name:['Santuario de la dinastía infinita','Infinite dynasty sanctuary'],desc:['Puentes de luz, un lazo infinito y dos tronos ante el universo.','Bridges of light, an infinite bond and twin thrones facing the universe.'],colors:['#271a41','#6c5199','#e8c0ff'],skin:'royal-dynasty',decor:['Lazo infinito luminoso','Luminous infinite bond']}
];
const byId=new Map(rooms.map(r=>[r.id,r])),L=(a,b)=>bi(a,b),defaults=()=>({room_reward:null,decor_reward:null,lighting:'night',particles:true,show_crowns:true});
const style=document.createElement('style');style.id='jj-palace-css';style.textContent=`
.jp-panel{--gold:#f5d18c;background:radial-gradient(ellipse at 85% 0%,#4c3564,transparent 65%),#161a30;color:#f5f2ff;border:1px solid #76688e;border-radius:21px;margin:14px 0;padding:clamp(12px,3vw,24px)}.jp-panel h2,.jp-panel h3{color:#ffe6ad;margin:.45em 0}.jp-panel p{color:#cbd2ea;line-height:1.45;margin:7px 0}.jp-kicker{font-size:.73rem;letter-spacing:.12em;color:var(--gold)}.jp-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}.jp-stage{position:relative;overflow:hidden;border:1px solid #8b7baa;border-radius:15px;background:#20233b;margin:12px 0}.jp-stage canvas{width:100%;height:auto;display:block}.jp-stage.jp-motion:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 25% 20%,#fff7d62d,transparent 12%),radial-gradient(circle at 75% 30%,#d5c9ff24,transparent 13%);pointer-events:none;animation:jp-glow 5s ease-in-out infinite}.jp-caption{padding:9px 12px;background:#272a43;color:#e6dbfa;font-size:.83rem}.jp-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px;margin:12px 0}.jp-controls label{display:grid;gap:5px;font-size:.82rem;color:#f1eaff}.jp-controls select{min-height:44px;width:100%;background:#302c49;color:#fff;border:1px solid #9785b4;border-radius:9px;padding:8px;font:inherit}.jp-check{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.jp-check label{display:flex;align-items:center;gap:6px;border:1px solid #6d6689;border-radius:9px;background:#272b44;padding:9px;font-size:.82rem;color:#eeeaff}.jp-check input{accent-color:#d9b879}.jp-btn{font:inherit;min-height:42px;border:1px solid #9684b0;background:#393252;color:#fff;padding:9px 12px;border-radius:10px;cursor:pointer}.jp-btn.primary,.jp-btn[aria-pressed=true]{background:#f0cb86;color:#241c30;font-weight:700}.jp-btn:disabled{opacity:.55;cursor:default}.jp-btn:focus-visible,.jp-controls select:focus-visible{outline:2px solid #fff;outline-offset:2px}.jp-row{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin:8px 0}.jp-rooms{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:8px;margin:10px 0}.jp-room{background:#282b45;border:1px solid #615b80;border-radius:12px;padding:9px;min-width:0}.jp-room.owned{border-color:var(--room)}.jp-room canvas{width:100%;height:auto;display:block;border-radius:7px}.jp-room h3{font-size:.88rem;color:var(--room)}.jp-room p{font-size:.75rem}.jp-room button{width:100%;font-size:.77rem}.jp-note{font-size:.77rem!important}.jp-panel details summary{cursor:pointer;color:var(--gold);padding:9px 0;font-weight:700}.jp-vitrine{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.jp-vitrine span{border:1px solid #7c7098;background:#292943;border-radius:9px;padding:5px 8px;font-size:.75rem;color:#f2d28c}@keyframes jp-glow{50%{opacity:.2}}@media(prefers-reduced-motion:reduce){.jp-stage:after{animation:none!important}}@media(max-width:460px){.jp-panel{padding:11px}.jp-rooms{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.append(style);
const backgrounds=new Map();
function background(room){
 if(!backgrounds.has(room.kind)){
  const image=new Image();
  image.onload=()=>window.dispatchEvent(new Event('jj-palace-art'));
  image.src='assets/royal-kingdom/room-'+room.kind+'.webp';
  backgrounds.set(room.kind,image);
 }
 return backgrounds.get(room.kind);
}
function scene(ctx,room,options={},crowns={},decor=null,characters=true,positions=null){
 const W=720,H=410,[dark,mid,gold]=room.colors,kind=room.kind;
 ctx.save();ctx.clearRect(0,0,W,H);
 const path=(d,fill,stroke=null,lw=1)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(p);}};
 const rect=(x,y,w,h,fill,stroke=null,lw=1)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.strokeRect(x,y,w,h);}};
 const oval=(x,y,rx,ry,fill,stroke=null,lw=1)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
 const star=(x,y,r,c=gold)=>path(`M${x} ${y-r} l${r*.24} ${r*.76} ${r*.76} ${r*.24} -${r*.76} ${r*.24} -${r*.24} ${r*.76} -${r*.24} -${r*.76} -${r*.76} -${r*.24} ${r*.76} -${r*.24}Z`,c);
 const crown=(x,y,s=1,c=gold)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);path('M-19 10-23-10-8-3 0-17 8-3 23-10 19 10Z M-19 14H19V18H-19Z',c,'#fff1cc',.8);oval(0,2,3,4,mid);ctx.restore();};
 const rose=(x,y,r)=>{for(let j=0;j<5;j++){const a=j*Math.PI*2/5;oval(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.55,r*.55,'#d482a8',gold,.65);}oval(x,y,r*.3,r*.3,'#ffe6c4');};
 const backdrop=background(room);
 if(backdrop.naturalWidth){
  const zoom=Math.max(W/backdrop.naturalWidth,H/backdrop.naturalHeight);
  const w=backdrop.naturalWidth*zoom,h=backdrop.naturalHeight*zoom;
  ctx.drawImage(backdrop,(W-w)/2,(H-h)/2,w,h);
 }else rect(0,0,W,H,mid);
 if(characters){
  for(let i=0;i<11;i++)star(405+i*11,70-Math.sin(i*.62)*14-i%3*5,i===5?4:2.4,'#ffe5ad');
  oval(336,302,35,9,'#482d32',gold,1.4);rect(333,308,6,20,'#835d44');
  for(const x of [321,344]){oval(x+6,294,4,4,null,gold,2);rect(x-5,289,10,10,'#fff0d3');oval(x,289,5,2,'#593729',gold,1);}
 }
 if(options.lighting==='dawn')rect(0,0,W,H,'#ffa76a32');
 if(options.lighting==='twilight')rect(0,0,W,H,'#814a9738');
 if(options.particles){for(let i=0;i<12;i++)star(34+(i*137)%665,26+(i*37)%145,1.4,gold);}
 // Independently chosen decorative object.
 if(decor){const x=360,y=213,c=decor.colors[2];if(decor.kind==='dawn'){path(`M${x-22} ${y-35}H${x+22}V${y+22}L${x} ${y+35} ${x-22} ${y+22}Z`,decor.colors[1],c,2);crown(x,y-5,.66,c);}else if(decor.kind==='moon'){oval(x,y,26,26,null,c,3);oval(x,y,26,9,null,c,1.5);path(`M${x} ${y-26}V${y+32}`,null,c,2);star(x,y,10,c);}else if(decor.kind==='rose'){for(let i=0;i<5;i++){path(`M${x} ${y+27} ${x+(i-2)*9} ${y-12+(i%2)*8}`,null,'#98ba98',2);rose(x+(i-2)*9,y-12+(i%2)*8,7);}path(`M${x-12} ${y+12}H${x+12}L${x+7} ${y+32}H${x-7}Z`,mid,c);}else if(decor.kind==='imperial'){rect(x-30,y-33,60,64,dark+'b0',c,2);crown(x,y-3,1,c);}else if(decor.kind==='twins'){star(x-20,y,14,c);star(x+20,y,14,c);path(`M${x-20} ${y}Q${x} ${y-30} ${x+20} ${y}`,null,c,1.5);}else{path(`M${x} ${y}C${x-37} ${y-45} ${x-52} ${y+26} ${x-18} ${y+23}S${x+19} ${y-36} ${x+42} ${y-15} ${x+32} ${y+40} ${x} ${y}Z`,null,c,4);}}
 if(options.show_crowns!==false){for(const [i,h] of ['jesus','julisa'].entries()){const x=i?645:75;rect(x-38,303,76,63,dark+'e8',gold,1.3);crown(x,320,.66);ctx.fillStyle=gold;ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(String(crowns[h]??'—'),x,350);}}
 if(characters&&positions){
  for(const h of ['jesus','julisa'].sort((a,b)=>positions[a].y-positions[b].y)){
   const {x,y}=positions[h],size=84+(y-235)*.46;
   oval(x,y,size*.26,size*.065,'#1510236b');
   bbCharacter(ctx,x,y-size*.3,size,h,room.id?room.skin:'royal-dawn');
  }
 }
 ctx.restore();
}
function mount(page){
 const main=document.getElementById('main');if(!main||main.querySelector('.jp-panel')||!state.profile||!['jesus','julisa'].includes(state.profile.handle))return;
 const owner=state.profile.id,handle=state.profile.handle,v=state.version,panel=document.createElement('section');panel.className='jp-panel';panel.innerHTML=`<div class="jp-head"><div><div class="jp-kicker">♛ J × J · ${L('Palacio privado','Private palace')}</div><h2>${L('Nuestro reino','Our kingdom')}</h2></div><button class="jp-btn" data-jp-refresh>${L('Actualizar','Refresh')}</button></div><p>${L('Decoren sus propios palacios y visiten el de su pareja. Cada medallón desbloquea una sala y un objeto decorativo permanente.','Decorate your own palaces and visit your partner’s. Each medallion unlocks a permanent room and decorative object.')}</p><p class="jp-note" data-jp-status role="status">${L('Consultando el reino…','Loading the kingdom…')}</p><div data-jp-body></div>`;main.replaceChildren(panel);
 const q=s=>panel.querySelector(s),valid=()=>panel.isConnected&&state.profile?.id===owner&&state.version===v&&state.page===page;let data=null,settings=defaults(),saved=defaults(),mode='mine',busy=false,preview=null,expanded=false,dirty=false;
 const positions={jesus:{x:270,y:322},julisa:{x:449,y:340}};
 let walk=0;
 function move(x,y){
  cancelAnimationFrame(walk);
  const point=positions[handle],from={...point};
  x=Math.max(62,Math.min(658,x));y=Math.max(244,Math.min(375,y));
  const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?0:Math.min(1100,Math.hypot(x-point.x,y-point.y)*4);
  const start=performance.now();
  function step(time){
   if(!valid())return;
   const t=duration?Math.min(1,(time-start)/duration):1;
   point.x=from.x+(x-from.x)*t;point.y=from.y+(y-from.y)*t;
   draw(false);if(t<1)walk=requestAnimationFrame(step);
  }
  step(start);
 }
 function draw(thumbnails=true){if(!valid()||!data)return;const c=q('[data-jp-main]');if(!c)return;const other=data.styles.find(r=>r.user_id!==owner),cfg=mode==='peer'?{...defaults(),...other}:settings;const room=byId.get(mode==='mine'&&preview!==null?preview:cfg.room_reward)||rooms[0],decor=byId.get(cfg.decor_reward);const ctx=c.getContext('2d');if(ctx)scene(ctx,room,cfg,data.crowns,decor?.id?decor:null,true,positions);q('.jp-stage').classList.toggle('jp-motion',cfg.particles===true);q('[data-jp-caption]').innerHTML=L(...room.name)+' · '+L(...room.desc)+(mode==='mine'&&preview!==null?' · '+L('Vista previa','Preview'):'');
 if(!thumbnails)return;
 for(const a of panel.querySelectorAll('canvas[data-jp-room]')){const r=byId.get(a.dataset.jpRoom||null),c2=a.getContext('2d');if(r&&c2){c2.save();c2.scale(a.width/720,a.height/410);scene(c2,r,{lighting:'night',particles:true,show_crowns:false},{},null,false);c2.restore();}}
 }
 function render(){if(!valid()||!data)return;const owned=rooms.filter(r=>!r.id||data.owned.includes(r.id)),opts=(field)=>owned.filter(r=>field==='room_reward'||r.id).map(r=>`<option value="${r.id||''}" ${settings[field]===r.id?'selected':''}>${say(...(field==='room_reward'?r.name:r.decor))}</option>`).join('');
 q('[data-jp-body]').innerHTML=`<div class="jp-row">${[['mine','Mi palacio','My palace'],['peer','Palacio de '+(handle==='jesus'?'Julie':'Jesús'),(handle==='jesus'?'Julie':'Jesús')+'’s palace']].map(([id,es,en])=>`<button class="jp-btn" data-jp-mode="${id}" aria-pressed="${mode===id}">${L(es,en)}</button>`).join('')}</div><div class="jp-stage"><canvas width="720" height="410" data-jp-main tabindex="0" aria-describedby="jp-walk-hint" role="img" aria-label="${say('Vista ilustrada del palacio','Illustrated palace view')}"></canvas><div class="jp-caption" data-jp-caption></div></div><p class="jp-note" id="jp-walk-hint">${L('Toca el suelo para caminar o usa las flechas del teclado.','Tap the floor to walk, or use the arrow keys.')}</p>${mode==='mine'?`<div class="jp-controls"><label>${L('Sala','Room')}<select data-jp-field="room_reward">${opts('room_reward')}</select></label><label>${L('Decoración','Decoration')}<select data-jp-field="decor_reward"><option value="">${say('Ninguna','None')}</option>${opts('decor_reward')}</select></label><label>${L('Iluminación','Lighting')}<select data-jp-field="lighting">${[['night','Noche','Night'],['dawn','Amanecer','Dawn'],['twilight','Crepúsculo','Twilight']].map(([id,es,en])=>`<option value="${id}" ${settings.lighting===id?'selected':''}>${say(es,en)}</option>`).join('')}</select></label></div><div class="jp-check"><label><input type="checkbox" data-jp-check="particles" ${settings.particles?'checked':''}>${L('Destellos ambientales','Ambient sparkles')}</label><label><input type="checkbox" data-jp-check="show_crowns" ${settings.show_crowns?'checked':''}>${L('Vitrinas de coronas','Crown displays')}</label></div><div class="jp-row"><button class="jp-btn primary" data-jp-save ${state.demo?'disabled':''}>${L('Guardar palacio','Save palace')}</button><button class="jp-btn" data-jp-reset>${L('Restaurar vestíbulo','Restore entrance')}</button>${preview!==null?`<button class="jp-btn" data-jp-cancel>${L('Salir de vista previa','Exit preview')}</button>`:''}</div><details data-jp-rooms ${expanded?'open':''}><summary>${L('Salas y decoraciones','Rooms and decorations')} · ${owned.length-1}/6</summary><div class="jp-rooms">${rooms.slice(1).map(r=>`<article class="jp-room ${data.owned.includes(r.id)?'owned':''}" style="--room:${r.colors[2]}"><canvas width="216" height="123" data-jp-room="${r.id}" aria-hidden="true"></canvas><h3>${L(...r.name)}</h3><p>${L(...r.decor)} · ♛ ${r.n} ${r.shared?L('cada uno','each'):''}</p><p>${data.owned.includes(r.id)?L('Adquirida','Owned'):L('Reclama el medallón','Claim the medallion')}</p><button class="jp-btn" data-jp-preview="${r.id}">${L('Previsualizar','Preview')}</button></article>`).join('')}</div></details>`:`<p class="jp-note">${L('Visita de solo lectura. Tu pareja decide cómo decorar su reino.','Read-only visit. Your partner decides how to decorate their kingdom.')}</p>`}<div class="jp-vitrine"><span>♛ Jesús · ${data.crowns.jesus??'—'}</span><span>♛ Julie · ${data.crowns.julisa??'—'}</span></div><p class="jp-note">${L('Los escenarios son cosméticos; no cambian los juegos ni sus premios. Las vistas previas bloqueadas no pueden guardarse.','Scenes are cosmetic; they do not change games or rewards. Locked previews cannot be saved.')}</p>`;
 const floor=q('[data-jp-main]');
 const corners=document.createElement('div');corners.className='jp-row';
 const memory=document.createElement('p');memory.className='jp-note';memory.setAttribute('role','status');
 const host=(mode==='mine')===(handle==='jesus')?'Jesús':'Julie';
 for(const [es,en,x,y,line,english] of [
  ['Café para dos','Coffee for two',340,346,'Dos tazas esperan junto a la ventana de '+host+'.','Two cups await by the window in '+host+'’s palace.'],
  ['Balcón del día 11','The eleventh-night balcony',507,250,'Desde aquí, Jesús y Julie miran las mismas once estrellas.','From here, Jesús and Julie can see the same eleven stars.']
 ]){
  const b=document.createElement('button');b.className='jp-btn';b.type='button';b.innerHTML=L(es,en);
  b.onclick=()=>{move(x,y);memory.innerHTML=L(line,english);};corners.append(b);
 }
 q('#jp-walk-hint').after(corners,memory);
 floor.onclick=e=>{const box=floor.getBoundingClientRect();const y=(e.clientY-box.top)*410/box.height;if(y>=238)move((e.clientX-box.left)*720/box.width,y);};
 floor.onkeydown=e=>{const delta={ArrowLeft:[-32,0],ArrowRight:[32,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(delta){e.preventDefault();move(positions[handle].x+delta[0],positions[handle].y+delta[1]);}};
 panel.querySelectorAll('[data-jp-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.jpMode;preview=null;render();});panel.querySelectorAll('[data-jp-field]').forEach(b=>b.onchange=()=>{settings[b.dataset.jpField]=b.value||null;preview=null;dirty=true;render();});panel.querySelectorAll('[data-jp-check]').forEach(b=>b.onchange=()=>{settings[b.dataset.jpCheck]=b.checked;dirty=true;draw();});panel.querySelectorAll('[data-jp-preview]').forEach(b=>b.onclick=()=>{preview=b.dataset.jpPreview;render();q('.jp-stage')?.scrollIntoView({block:'nearest'});});q('[data-jp-cancel]')?.addEventListener('click',()=>{preview=null;render();});q('[data-jp-reset]')?.addEventListener('click',()=>{settings=defaults();dirty=true;preview=null;render();});q('[data-jp-save]')?.addEventListener('click',save);const d=q('[data-jp-rooms]');if(d)d.ontoggle=()=>{expanded=d.open;if(expanded)draw();};draw();
 }
 async function refresh(){if(!valid()||busy)return;busy=true;q('[data-jp-refresh]').disabled=true;try{let styles=[],owned=[],crowns={};if(!state.demo){const [a,b,c]=await Promise.all([db.from('jj_royal_palace_style').select('user_id,room_reward,decor_reward,lighting,particles,show_crowns'),db.from('jj_crown_vault_claims').select('reward_id').eq('user_id',owner),db.from('profiles').select('id,handle').in('handle',['jesus','julisa'])]);if(a.error||b.error||c.error)throw a.error||b.error||c.error;styles=a.data||[];owned=(b.data||[]).map(r=>r.reward_id);const pair=c.data||[];if(!['jesus','julisa'].every(h=>pair.some(p=>p.handle===h)))throw Error('Missing profiles');const counts=await Promise.all(pair.map(async p=>{const r=await db.from('crown_results').select('user_id',{head:true,count:'exact'}).eq('user_id',p.id);if(r.error||!Number.isSafeInteger(r.count))throw r.error||Error('Invalid crown count');return [p.handle,r.count];}));crowns=Object.fromEntries(counts);}if(!valid())return;data={styles,owned,crowns};const own=styles.find(r=>r.user_id===owner);saved={...defaults(),...own};delete saved.user_id;if(!dirty)settings={...saved};q('[data-jp-status]').textContent=state.demo?say('Modo prueba · sin guardado','Demo · saving disabled'):say('Palacio sincronizado.','Palace synced.');render();}catch(e){if(valid())q('[data-jp-status]').textContent=say('No se pudo consultar el reino. Pulsa Actualizar.','Could not load the kingdom. Press Refresh.');console.warn('Royal palace',e);}finally{busy=false;if(valid())q('[data-jp-refresh]').disabled=false;}}
 async function save(){if(!valid()||busy||state.demo||mode!=='mine'||!data)return;if(preview!==null){if(!data.owned.includes(preview)){q('[data-jp-status]').textContent=say('Esta sala aún está bloqueada.','This room is still locked.');return;}settings.room_reward=preview;preview=null;}if([settings.room_reward,settings.decor_reward].some(x=>x&&!data.owned.includes(x)))return;const payload={...settings};busy=true;const button=q('[data-jp-save]');button.disabled=true;panel.querySelectorAll('select,input,[data-jp-mode],[data-jp-preview],[data-jp-reset],[data-jp-cancel]').forEach(x=>x.disabled=true);try{let r;if(data.styles.some(x=>x.user_id===owner))r=await db.from('jj_royal_palace_style').update(payload).eq('user_id',owner).select('user_id,room_reward,decor_reward,lighting,particles,show_crowns');else{r=await db.from('jj_royal_palace_style').insert(payload).select('user_id,room_reward,decor_reward,lighting,particles,show_crowns');if(r.error?.code==='23505')r=await db.from('jj_royal_palace_style').update(payload).eq('user_id',owner).select('user_id,room_reward,decor_reward,lighting,particles,show_crowns');}if(r.error||!r.data?.length)throw r.error||Error('No confirmation');if(!valid())return;data.styles=data.styles.filter(x=>x.user_id!==owner).concat(r.data);saved={...payload};settings={...payload};dirty=false;toast(say('¡Palacio guardado!','Palace saved!'));q('[data-jp-status]').textContent=say('Apariencia guardada.','Appearance saved.');}catch(e){if(valid())q('[data-jp-status]').textContent=say('No se pudo guardar. Revisa tus premios.','Could not save. Check your rewards.');console.warn('Royal palace save',e);}finally{busy=false;if(valid())render();}}
 q('[data-jp-refresh]').onclick=refresh;const claim=()=>{if(valid())refresh();},art=()=>draw();window.addEventListener('jj-royal-claimed',claim);window.addEventListener('jj-palace-art',art);window.addEventListener('jj-couture-ready',art);window.addEventListener('bb-art-ready',art);JJ.cleanups.push(()=>{window.removeEventListener('jj-royal-claimed',claim);cancelAnimationFrame(walk);window.removeEventListener('jj-palace-art',art);window.removeEventListener('jj-couture-ready',art);window.removeEventListener('bb-art-ready',art);});refresh();
}
const previousContent=contentPage;
contentPage=async function(kind,version){
 if(kind!=='kingdom')return previousContent(kind,version);
 if(version===state.version&&sectionAllowed('kingdom'))mount(kind);
};
})();
