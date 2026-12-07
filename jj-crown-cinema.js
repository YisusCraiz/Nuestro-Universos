'use strict';
(function cinema(){
'use strict';
const L=(a,b)=>bi(a,b),H=['jesus','julisa'];
const themes={
 jesus:{color:'#f4d38c',dark:'#413047',skin:'royal-dawn',title:['El caballero del alba','Knight of dawn'],last:['Una corona más, una historia que seguimos escribiendo juntos.','One more crown, one story we keep writing together.']},
 julisa:{color:'#a9d1ff',dark:'#263956',skin:'royal-eclipse',title:['La reina de medianoche','Midnight queen'],last:['Hoy brilla tu corona; mañana nos espera otra aventura.','Today your crown shines; tomorrow another adventure awaits.']},
 tie:{color:'#e7bdf5',dark:'#49335b',skin:'royal-twins',title:['Dos coronas, un universo','Two crowns, one universe'],last:['Dos victorias, una sola historia.','Two victories, one story.']},
 none:{color:'#c0b6d7',dark:'#30354e',skin:'arcade-neon',title:['Un nuevo comienzo','A new beginning'],last:['No necesitamos una corona para seguir siendo un equipo.','We do not need a crown to remain a team.']}
};
const durations=[4,5,6,5],total=durations.reduce((a,b)=>a+b,0);
const style=document.createElement('style');style.id='jj-crown-cinema-css';style.textContent=`
.jci-film{--gem:#f4d38c;border:1px solid var(--gem);background:#222039;border-radius:14px;overflow:hidden;margin:12px 0;text-align:center;color:#f7f0ff}.jci-film canvas{display:block;width:100%;height:auto;background:#191a2d}.jci-copy{padding:11px 12px}.jci-copy h3{color:var(--gem);margin:5px 0}.jci-copy p{font-size:.82rem;min-height:2.5em;margin:7px 0}.jci-kicker{font-size:.72rem;letter-spacing:.1em;color:var(--gem)}.jci-progress{height:6px;border-radius:8px;background:#4c465e;overflow:hidden;margin:8px 0}.jci-progress span{display:block;width:0;height:100%;background:var(--gem);border-radius:8px}.jci-stages{display:flex;justify-content:center;gap:6px;margin:8px 0}.jci-dot{height:8px;width:8px;border-radius:50%;background:#696079}.jci-dot.active{background:var(--gem);box-shadow:0 0 7px var(--gem)}.jci-controls{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:9px 0}.jci-controls button{min-height:44px}.jci-note{font-size:.73rem!important;min-height:0!important}.jci-film[data-playing=true] .jci-dot.active{animation:jci-pulse 1.2s ease-in-out infinite alternate}@keyframes jci-pulse{to{opacity:.5}}@media(prefers-reduced-motion:reduce){.jci-film *{animation:none!important}}
`;document.head.append(style);
const contexts=new WeakMap();
function valid(d){return d&&Object.hasOwn(themes,d.outcome)&&/^\d{4}-\d{2}-\d{2}$/.test(d.period_start)&&Array.isArray(d.awards)&&((d.outcome==='none'&&d.awards.length===0)||(d.settled===true&&d.awards.length===(d.outcome==='tie'?2:1)&&H.filter(h=>d.outcome==='tie'||d.outcome===h).every(h=>d.awards.some(a=>a.handle===h&&Number.isSafeInteger(a.first_places)&&a.first_places>0))));}
function phaseAt(t){let start=0;for(let i=0;i<durations.length;i++){if(t<start+durations[i]||i===durations.length-1)return {i,start,p:Math.max(0,Math.min(1,(t-start)/durations[i]))};start+=durations[i];}}
function scenes(d){const t=themes[d.outcome],n=d.outcome==='jesus'?'Jesús':d.outcome==='julisa'?'Julie':'Jesús & Julie';return [
 {title:['Las puertas del reino','The gates of the kingdom'],body:['Otra quincena termina en nuestro universo.','Another fortnight ends in our universe.']},
 {title:['El veredicto de las estrellas','The verdict of the stars'],body:d.outcome==='none'?['No se concedió ninguna corona.','No crown was awarded.']:d.outcome==='tie'?['Los dos comparten el primer lugar.','Both share first place.']:[n+' conquista la quincena.',n+' wins the fortnight.']},
 {title:d.outcome==='none'?['Un horizonte nuevo','A new horizon']:['La entrega real','The royal presentation'],body:d.outcome==='none'?['El trono espera la próxima aventura.','The throne awaits the next adventure.']:d.outcome==='tie'?['Una corona confirmada para cada uno.','One confirmed crown for each of you.']:[n+' recibe una corona confirmada.',n+' receives one confirmed crown.']},
 {title:t.title,body:t.last}
 ];}
function crown(ctx,x,y,s,color,alpha=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.strokeStyle='#fff0c8';ctx.lineWidth=1.8;ctx.shadowColor=color;ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(-25,12);ctx.lineTo(-31,-15);ctx.lineTo(-12,-4);ctx.lineTo(0,-25);ctx.lineTo(12,-4);ctx.lineTo(31,-15);ctx.lineTo(25,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-25,17);ctx.lineTo(25,17);ctx.stroke();ctx.fillStyle='#faf1db';ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(6,0);ctx.lineTo(0,9);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.restore();}
const scenery=new Map();
function picture(file){
 if(!scenery.has(file)){
  const img=new Image();scenery.set(file,img);
  img.onload=()=>window.dispatchEvent(new Event('jj-cinema-art'));
  img.src='assets/royal-kingdom/'+file+'.webp';
 }
 return scenery.get(file);
}
function paint(ctx,d,elapsed,reduced){
 const W=720,Ht=390,t=themes[d.outcome],ph=phaseAt(elapsed),i=ph.i,p=reduced?1:ph.p,win=h=>d.outcome==='tie'||d.outcome===h;
 ctx.clearRect(0,0,W,Ht);const bg=ctx.createLinearGradient(0,0,0,Ht);bg.addColorStop(0,'#18192e');bg.addColorStop(.7,t.dark);bg.addColorStop(1,'#201c34');ctx.fillStyle=bg;ctx.fillRect(0,0,W,Ht);
 const glow=ctx.createRadialGradient(360,140,8,360,155,265);glow.addColorStop(0,t.color+'45');glow.addColorStop(1,t.color+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,Ht);
 const room=i===0?'hall':({jesus:'dawn',julisa:'moon',tie:'twins',none:'hall'})[d.outcome];
 const art=picture('room-'+room);
 if(art.naturalWidth){
  const zoom=Math.max(W/art.width,Ht/art.height)*(1.02+(reduced?0:elapsed/total*.065));
  ctx.drawImage(art,(W-art.width*zoom)/2,(Ht-art.height*zoom)/2,art.width*zoom,art.height*zoom);
  const shade=ctx.createLinearGradient(0,140,0,Ht);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#100d20ce');ctx.fillStyle=shade;ctx.fillRect(0,0,W,Ht);
 }
 else {ctx.save();ctx.strokeStyle=t.color+'66';ctx.lineWidth=2;for(const x of [55,665]){ctx.beginPath();ctx.moveTo(x,330);ctx.lineTo(x,92);ctx.quadraticCurveTo(x,42,x===55?150:570,22);ctx.stroke();ctx.fillStyle=t.color+'22';ctx.fillRect(x-10,100,20,222);}ctx.strokeStyle=t.color+'44';ctx.beginPath();ctx.ellipse(360,323,250,34,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#211d33';ctx.fillRect(0,339,W,51);ctx.restore();}
 for(let k=0;k<48;k++){const x=(k*131+31)%W,y=(k*67+17)%330,alpha=.22+(reduced?.25:(1+Math.sin(elapsed*2+k))*.16);ctx.fillStyle=t.color;ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,k%7===0?2.1:1,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 if(i===0){const door=reduced?0:Math.max(0,1-p*1.45);ctx.fillStyle='#28213a';ctx.fillRect(0,0,350*door,Ht);ctx.fillRect(W-350*door,0,350*door,Ht);ctx.strokeStyle=t.color;ctx.strokeRect(8,8,Math.max(0,350*door-12),Ht-16);ctx.strokeRect(W-350*door+4,8,Math.max(0,350*door-12),Ht-16);}
 const reveal=i===0?Math.min(1,p*2):1;
 for(const [idx,h] of ['jesus','julisa'].entries()){
  const advance=i===0?0:i===1?p:1;
  const x=(idx===0?206:514)+(idx===0?1:-1)*(win(h)?60*advance:0),y=277,pose=i<2?'idle':win(h)?'victory':d.outcome==='none'?'idle':'tease';ctx.save();ctx.globalAlpha=reveal;
  ctx.fillStyle=t.color+'22';ctx.beginPath();ctx.ellipse(x,317,78,13,0,0,Math.PI*2);ctx.fill();
  if(typeof window.JJRoyalWardrobe?.draw==='function')window.JJRoyalWardrobe.draw(ctx,x,y,192,h,'royal-twins',reduced?0:elapsed*1000,pose,{crown:false});
  else if(typeof bbCharacter==='function')bbCharacter(ctx,x,y,170,h,'arcade-neon',reduced?0:elapsed*1000);
  else{ctx.fillStyle='#f0c5a9';ctx.beginPath();ctx.arc(x,y-78,40,0,Math.PI*2);ctx.fill();ctx.fillStyle=t.color;ctx.fillRect(x-38,y-37,76,75);}
  ctx.restore();
  ctx.fillStyle='#f5e9ff';ctx.textAlign='center';ctx.font='600 18px sans-serif';ctx.fillText(h==='jesus'?'Jesús':'Julie',x,351);
  if(i>=2&&win(h)){const f=i===2?Math.min(1,p*1.65):1;const cy=22+f*44;const jewel=picture('crown-'+({jesus:'first-monarch',julisa:'royal-throne',tie:'twin-stars'})[d.outcome]);if(jewel.naturalWidth){ctx.save();ctx.globalAlpha=f;ctx.drawImage(jewel,x-42,cy-30,84,66);ctx.restore();}else crown(ctx,x,cy,.8,t.color,f);}
 }
 if(i===1||i>=2&&d.outcome==='none'){ctx.save();ctx.strokeStyle=t.color;ctx.globalAlpha=.8;ctx.lineWidth=2;ctx.beginPath();ctx.arc(360,110,28,0,Math.PI*2);ctx.stroke();if(d.outcome==='none'){ctx.fillStyle=t.color;ctx.beginPath();ctx.arc(360,110,22,0,Math.PI*2);ctx.fill();ctx.fillStyle=t.dark;ctx.beginPath();ctx.arc(370,102,22,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle=t.color;ctx.beginPath();ctx.moveTo(360,85);ctx.lineTo(378,110);ctx.lineTo(360,135);ctx.lineTo(342,110);ctx.closePath();ctx.fill();}ctx.restore();}
 if(i>=2&&d.outcome!=='none'){for(let k=0;k<32;k++){const x=(k*89+25)%W,y=reduced?(k*43)%320:((k*43+elapsed*(30+k%4*9))%340);ctx.save();ctx.translate(x,y);ctx.rotate(k+elapsed*.6);ctx.globalAlpha=.65;ctx.fillStyle=k%3===0?'#fbf2d3':t.color;ctx.fillRect(-2,-5,4,10);ctx.restore();}}
 if(i===3){ctx.fillStyle=t.color;ctx.globalAlpha=.8;ctx.font='25px serif';ctx.textAlign='center';ctx.fillText('♡',360,255);ctx.globalAlpha=1;}
}
function dispose(panel){const c=contexts.get(panel);if(c){c.stop();c.root.remove();contexts.delete(panel);}}
function attach(panel,slot,d){
 if(!slot||!valid(d)){dispose(panel);return;}
 const key=d.period_start+':'+d.outcome;let c=contexts.get(panel);if(c&&c.key===key){slot.append(c.root);c.d=d;c.updateLanguage();return;}dispose(panel);
 const t=themes[d.outcome],root=document.createElement('section');root.className='jci-film';root.style.setProperty('--gem',t.color);root.innerHTML=`<canvas width="720" height="390" aria-hidden="true"></canvas><div class="jci-copy"><div class="jci-kicker" data-jci-kicker></div><h3 data-jci-title></h3><p data-jci-body></p><div class="jci-progress" aria-hidden="true"><span></span></div><div class="jci-stages" aria-hidden="true">${durations.map(()=>'<span class="jci-dot"></span>').join('')}</div><div class="jci-controls"><button type="button" class="jce-btn primary" data-jci-play></button><button type="button" class="jce-btn" data-jci-next></button><button type="button" class="jce-btn" data-jci-skip></button></div><p class="jci-note" data-jci-note></p></div>`;
 slot.append(root);const q=s=>root.querySelector(s),ctx=q('canvas').getContext('2d'),media=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,playing=false,raf=0,last=0,painted=0,phase=-1,stopped=false;
 const audio=window.JJCeremonyAudio?.create(root,d.outcome);
 c={key,root,d,stop,updateLanguage};contexts.set(panel,c);
 function updateLanguage(){const ph=phaseAt(elapsed),s=scenes(c.d)[ph.i],end=elapsed>=total;q('[data-jci-kicker]').innerHTML=L('Cinemática · escena','Cinematic · scene')+' '+(ph.i+1)+'/4';q('[data-jci-title]').innerHTML=L(...s.title);q('[data-jci-body]').innerHTML=L(...s.body);q('[data-jci-play]').innerHTML=media.matches?L(end?'Volver al inicio':'Desde el inicio',end?'Back to start':'From start'):playing?L('Pausar','Pause'):end?L('Repetir','Replay'):elapsed>0?L('Continuar','Resume'):L('Reproducir','Play');q('[data-jci-next]').innerHTML=L('Siguiente escena','Next scene');q('[data-jci-next]').disabled=ph.i===3;q('[data-jci-skip]').innerHTML=L('Ir al desenlace','Go to ending');q('[data-jci-skip]').disabled=end;q('[data-jci-note]').innerHTML=media.matches?L('Movimiento reducido: avanza manualmente por las escenas.','Reduced motion: advance scenes manually.'):L('20 segundos · vestuario ceremonial ilustrativo · sonido opcional.','20 seconds · illustrative ceremonial outfits · optional sound.');audio?.language();}
 function draw(){if(ctx)paint(ctx,c.d,elapsed,media.matches);const ph=phaseAt(elapsed);q('.jci-progress span').style.width=(elapsed/total*100).toFixed(1)+'%';root.querySelectorAll('.jci-dot').forEach((e,i)=>e.classList.toggle('active',i===ph.i));if(ph.i!==phase){phase=ph.i;audio?.scene(phase);updateLanguage();window.dispatchEvent(new CustomEvent('jj-ceremony-scene',{detail:{period_start:c.d.period_start,outcome:c.d.outcome,scene:phase,playing}}));}}
 function visible(){return root.isConnected&&!document.hidden&&!root.closest('details:not([open])')&&state.page==='home';}
 function pause(){playing=false;audio?.pause();cancelAnimationFrame(raf);raf=0;last=0;root.dataset.playing='false';updateLanguage();}
 function frame(now){if(stopped||!playing)return;if(!visible()||media.matches){pause();return;}if(last)elapsed=Math.min(total,elapsed+Math.min(.1,(now-last)/1000));last=now;audio?.tick(elapsed);if(now-painted>=33||elapsed>=total){painted=now;draw();}if(elapsed>=total){pause();return;}raf=requestAnimationFrame(frame);}
 function play(){if(stopped)return;if(media.matches){elapsed=0;audio?.seek(elapsed);phase=-1;draw();updateLanguage();return;}if(playing){pause();return;}if(elapsed>=total){elapsed=0;phase=-1;}playing=true;last=0;root.dataset.playing='true';audio?.play(elapsed);updateLanguage();raf=requestAnimationFrame(frame);}
 function seek(i){pause();elapsed=durations.slice(0,i).reduce((a,b)=>a+b,0);audio?.seek(elapsed);draw();updateLanguage();}
 for(const event of ['jj-cinema-art','jj-couture-ready'])window.addEventListener(event,draw);
 function stop(){for(const event of ['jj-cinema-art','jj-couture-ready'])window.removeEventListener(event,draw);stopped=true;pause();audio?.dispose();document.removeEventListener('visibilitychange',onVisibility);try{media.removeEventListener('change',onMedia);}catch{}}
 function onVisibility(){if(document.hidden)pause();}function onMedia(){if(media.matches)pause();draw();updateLanguage();}
 q('[data-jci-play]').onclick=play;q('[data-jci-next]').onclick=()=>seek(Math.min(3,phaseAt(elapsed).i+1));q('[data-jci-skip]').onclick=()=>{pause();elapsed=total;audio?.seek(elapsed);draw();updateLanguage();};document.addEventListener('visibilitychange',onVisibility);try{media.addEventListener('change',onMedia);}catch{}draw();updateLanguage();
}
window.JJCrownCinema={attach,dispose};
})();
