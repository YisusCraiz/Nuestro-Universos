(()=>{
'use strict';
const L=(a,b)=>document.documentElement.lang.startsWith('en')?b:a, $=s=>document.querySelector(s);
if(window.jxjClock27Loaded)return;
window.jxjClock27Loaded=true;
const preview=()=>Date.parse('2027-01-01T00:00:00-06:00')-Date.now();
let generation=0,queued=null;
let user,data,stamp,last=0,busy=false,failed=false,view='',home,box,lang;
const remaining=()=>data?data.target-data.time-(performance.now()-stamp):Infinity;
function clock(){
 const seconds=Math.max(0,Math.ceil((data?remaining():preview())/1000));
 return seconds?Math.floor(seconds/86400)+'d '+[seconds/3600%24,seconds/60%60,seconds%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':'):!data?L('Sincronizando…','Syncing…'):L('¡Feliz 2027!','Happy 2027!');
}
async function sync(action='read',entries=[]){
 if(!user||!db)return;
 if(busy){if(action==='leave'||action==='join')queued=action;return}
 const ticket=++generation;
 const owner=user,stage=data?.step??-1;
 busy=true;
 try{
 const call=db.rpc('jxj_clock27',{action,stage,entries});
 const r=action==='read'&&call.abortSignal&&window.AbortSignal?.timeout?await call.abortSignal(AbortSignal.timeout(10000)):await call;
 if(ticket!==generation||owner!==user||state.profile?.id!==owner)return;
 if(r.error||!r.data)throw Error();
 data=r.data;stamp=performance.now();failed=false;
  }catch{if(ticket===generation)failed=true}
 finally{if(ticket===generation){busy=false;last=Date.now();paint();const next=queued;queued=null;if(next&&!data?.done)sync(next)}}
}
function open(){
 box=document.createElement('dialog');box.id='tower27';
 document.body.append(box);box.showModal();view='';
 box.onclose=()=>{box?.remove();box=null;view='';if(!data?.done)sync('leave')};
 paint();sync(data.done?'read':'join');
}
function chapters(){return [
 L('Nuestro 2026','Our 2026'),L('Doce deseos','Twelve wishes'),L('Cápsula del tiempo','Time capsule'),L('Nuestro futuro','Our future'),L('Las doce campanadas','Midnight bells'),L('El año en que te encontré','The year I found you')]}
function story(){
 const titles=[
 ['Fila para dos','Seats for two'],['El primer beso','Our first kiss'],['La llave de Navidad','The Christmas key'],['Doce luces','Twelve lights'],['Un deseo más','One more wish'],['Cinco minutos más','Five more minutes']];
 const lines=[
 ['Sani','Jesús, ella es Julie. Julie… ¿por qué se quedaron tan callados?','Jesús, this is Julie. Julie… why did you both go so quiet?'],
 ['Julie','Oye, la película está allá delante.','Hey, the movie’s up there.'],
 ['Jesús','Esta vez sí te estoy mirando a propósito.','This time I’m looking at you on purpose.'],
 ['Julie','¡No, no, no! La harina iba en la pizza, Jesús.','No, no, no! The flour was for the pizza, Jesús.'],
 ['Jesús','¿Te acuerdas de la llave que guardamos en Navidad?','Remember that key we kept at Christmas?'],
 ['Julie','¿Todo este tiempo abría un reloj? A ver… juntos, a la de tres.','It opened a clock this whole time? Okay… together, on three.'],
 ['Julie','¡Mira! Tus seis deseos y los míos. ¿Cuál se cumple primero?','Look! Your six wishes and mine. Which comes true first?'],
 ['Jesús','El tuyo. Me pediste una cumbia… y esta vez sí practiqué.','Yours. You asked me for a cumbia… and this time I practiced.'],
 ['Jesús','Julie… me sobró una estrella.','Julie… I have one star left.'],
 ['Julie','A mí también. ¿Y si pedimos el mismo deseo?','Me too. What if we make the same wish?'],
 ['Jesús','Que cada vez que se haga tarde y digamos «ya nos vamos»…','That every time it gets late and we say “we should go”…'],
 ['Julie','…nos quedemos cinco minutos más. Feliz 2027, mi amor.','…we stay five more minutes. Happy 2027, my love.']];
 const scenes=[['Sani nos presenta en el centro comercial','Sani introduces us at the mall'],['Una mirada en el cine','A glance at the movies'],['Un beso en Halloween','A Halloween kiss'],['Pizza casera en diciembre','Homemade pizza in December'],['Llegamos a la torre de gala','Arriving at the tower in formalwear'],['Giramos la llave','Turning the key together'],['Se encienden doce deseos','Twelve wishes light up'],['Bailamos a medianoche','Dancing at midnight'],['Jesús y su estrella roja','Jesús and his red star'],['Julie y su estrella azul','Julie and her blue star'],['Unimos las estrellas','Bringing the stars together'],['Abrazados frente a la Tierra','Watching Earth together']];
 const sources=['assets/j27/panel0.webp','assets/j27/panel1.webp','assets/j27/panel2.webp'];
 function panel(n){
 const [name,es,en]=lines[n];
 return '<div class="inkFrame"><div class="inkArt"><img class="j27story" src="'+sources[Math.floor(n/4)]+'" style="left:'+(n%2?-100:0)+'%;top:'+(n%4>=2?-100:0)+'%" alt="'+L(...scenes[n])+'"></div><div class="inkVoice"><b>'+name+'</b>'+L(es,en)+'</div></div>'
 }
 return '<div class="j27comic inkBook"><nav><button type="button" aria-label="'+L('Anterior','Previous')+'" disabled>←</button><small aria-live="polite">1 / 6</small><button type="button" aria-label="'+L('Siguiente','Next')+'">→</button></nav>'+titles.map((t,i)=>'<figure '+(i?'hidden ':'')+'><figcaption>'+L(...t)+'</figcaption><div class="inkSpread">'+panel(i*2)+panel(i*2+1)+'</div></figure>').join('')+'</div>'
}
let draft=[];
function finale(comic){
 if(document.documentElement.dataset.garden27==='0'||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const sky=document.createElement('div');sky.className='celebrate27';sky.setAttribute('aria-hidden','true');comic.append(sky);
 const bursts=[2,2,4,7][Number(document.documentElement.dataset.garden27)]||4;
 for(let j=0;j<bursts;j++){
  const x=18+(j*47)%65,y=18+(j*13)%33;
  for(let i=0;i<22;i++){
   const star=document.createElement('i'),a=i*2*Math.PI/22+j,r=(i%2?60:95);
   star.style.cssText='left:'+x+'%;top:'+y+'%;color:'+['#ffe2a3','#9bcaff','#ffffee'][j%3];sky.append(star);
   const at=(t)=>'translate('+Math.cos(a)*r*t+'px,'+(Math.sin(a)*r*t+28*t*t)+'px) scale('+(1.3-t)+')';
   star.animate([{opacity:1,transform:at(0)},{opacity:.94,transform:at(.67),offset:.4},{opacity:0,transform:at(1)}],{delay:200+j*425,duration:1350,easing:'ease-out'})
  }
 }
 setTimeout(()=>sky.remove(),5000)
}

function paint(){
 if(!user||state.profile?.id!==user)return;
 document.documentElement.classList.toggle('j27',!!data?.done);
 const done=data?.done,ready=remaining()<=0;
 if(home?.isConnected){
 const homeClock=done?L('Recuerdos de 2027','2027 keepsakes'):clock();
 if(home.querySelector('time').textContent!==homeClock)home.querySelector('time').textContent=homeClock;
 const b=home.querySelector('button');b.disabled=!data||!ready||failed;
 const label=failed||!db?L('Reconectando…','Reconnecting…'):done?L('Ver nuestra historia','Our story'):ready?L('Abrir la torre','Open the tower'):L('1 ene · 12:00 a. m. Reynosa','Jan 1 · 12:00 AM Reynosa');if(b.textContent!==label)b.textContent=label;
 }
 if(!box||!data)return;
 const {step:s,sent,pair,book}=data,key=[s,sent,done,lang,!!book.jesus[2]].join('/');
 if(view!==key){
 view=key;
 const titles=chapters(),prompt=[
 L('Del primer cine juntos a la pizza de diciembre, ¿qué instante repetirías?','From our first movie date to December pizza, which moment would you relive?'),
 L('Seis deseos para nosotros, uno por casilla.','Six wishes for us, one per box.'),
 L('Escribe una carta. Se abrirá el 31 de diciembre de 2027.','Write a letter. It opens December 31, 2027.'),
 L('¿Qué cita quieres hacer realidad este año?','Which date should we make happen this year?'),
 L('Cuando den las doce, los dos podrán estrenar Nuestro Universo.','At midnight you can both unveil Our Universe.')];
 box.innerHTML='<button class="exit" aria-label="'+L('Cerrar','Close')+'">×</button><small>J × J · '+(done?'2027':(s+1)+' / 5')+'</small><strong>'+titles[s]+'</strong><time></time>'+
 (done?story():'<p>'+prompt[s]+'</p>')+'<section></section><p role="status"></p>'+
 (!done&&!sent?'<form>'+Array.from({length:s===1?6:s===4?0:1},(_,i)=>'<textarea required maxlength="600" rows="'+(s===1?1:4)+'" aria-label="'+titles[s]+' '+(i+1)+'" placeholder="'+(i+1)+' · …"></textarea>').join('')+'<button>'+ (s===4?L('Estrenar juntos','Unveil together'):L('Guardar mi parte','Save my part'))+'</button></form>':'');
 box.querySelector('.exit').onclick=()=>box.close();
 for(let i=0;i<Math.min(s,4);i++){
 if(!done&&i!==s-1)continue;
 const a=document.createElement('article');
 a.textContent=titles[i]+'\n'+(book.jesus[i]?['jesus','julisa'].map(h=>(h==='jesus'?'Jesús':'Julie')+' · '+book[h][i].join(' · ')).join('\n'):L('Sellada hasta el 31/12/2027','Sealed until Dec 31, 2027'));
 box.querySelector('section').append(a);
 }
 if(!done){
 const lights=document.createElement('div');lights.className='lights11';lights.setAttribute('aria-hidden','true');const sparks=document.createElement('span');lights.append(sparks);
 for(let i=0;i<5;i++){const dot=document.createElement('i');dot.textContent='✦';if(i<=s)dot.className='lit11';sparks.append(dot)}
 box.querySelector('time').after(lights)
 }
 const comic=box.querySelector('.j27comic');
 if(comic){requestAnimationFrame(()=>finale(comic));let i=0;const pages=comic.querySelectorAll('figure'),buttons=comic.querySelectorAll('button');
 function heading(){const t=document.createElement('em');t.textContent=pages[i].querySelector('figcaption').textContent;comic.querySelector('small').prepend(t)}heading();
 function turn(n){if(i+n<0||i+n>=pages.length)return;pages[i].hidden=true;i+=n;pages[i].hidden=false;buttons[0].disabled=i===0;buttons[1].disabled=i===pages.length-1;comic.querySelector('small').textContent=(i+1)+' / '+pages.length;heading();comic.scrollIntoView({block:'start'});if(i===pages.length-1)finale(comic)}
 buttons[0].onclick=()=>turn(-1);buttons[1].onclick=()=>turn(1);
 box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
 let origin;comic.ontouchstart=e=>{origin=e.touches.length===1?e.touches[0]:null};
 comic.ontouchend=e=>{if(!origin)return;const pt=e.changedTouches[0],dx=pt.clientX-origin.clientX,dy=pt.clientY-origin.clientY;origin=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)turn(dx<0?1:-1)}
 }
 const form=box.querySelector('form');
 if(sent||done)draft=[];
 if(form)form.querySelectorAll('textarea').forEach((field,i)=>{field.value=draft[s]?.[i]||'';field.oninput=()=>{draft[s]??=[];draft[s][i]=field.value}});
 if(form&&s===1){
 const fields=[...form.querySelectorAll('textarea')],counter=document.createElement('small');counter.className='count27';counter.setAttribute('aria-live','polite');
 form.prepend(counter);
 function countWishes(){const seen=new Set();
 for(const field of fields){const value=field.value.trim().toLowerCase().replace(/\s+/g,' ');field.setCustomValidity(value&&seen.has(value)?L('Este deseo ya está escrito.','You already wrote this wish.'):'');if(value)seen.add(value)}
 counter.textContent=L('Tus deseos','Your wishes')+' · '+seen.size+' / 6'}
 form.addEventListener('input',countWishes);form.addEventListener('focusin',countWishes);countWishes()
 }
 if(form)form.onsubmit=e=>{
 e.preventDefault();const fields=[...form.querySelectorAll('textarea')],values=fields.map(f=>f.value.trim());
 if(values.some(v=>!v)){fields[values.indexOf('')].focus();return}
 if(!busy){form.querySelector('button').disabled=true;sync('send',values)}
 };
 box.scrollTop=0;
 }
 const time=box.querySelector('time'),value=clock();if(time.textContent!==value)time.textContent=value;
 const status=box.querySelector('[role=status]'),message=failed?L('Reconectando… revisa tu envío.','Reconnecting… check your submission.'):done?'':!pair?L('Esperando a que ambos abran la torre…','Waiting for both to open the tower…'):sent?L('Guardado. Falta tu pareja.','Saved. Waiting for your partner.'):L('Los dos están aquí','You’re both here');
 if(status.textContent!==message)status.textContent=message;
 const b=box.querySelector('form button');if(b)b.disabled=busy||failed||!pair||(s===4&&remaining()>0);
}
function tick(){
 const id=!state.demo&&['jesus','julisa'].includes(state.profile?.handle)?state.profile.id:null;
 if(user!==id||lang!==L('es','en')){
 home?.remove();home=null;box?.remove();box=null;view='';lang=L('es','en');
 if(user!==id){generation++;busy=false;queued=null;draft=[];user=id;data=null;last=0;failed=false;document.documentElement.classList.remove('j27')}
 }
 if(!user||document.hidden)return;
 const main=$('#main');
 if(state.page==='home'&&main&&(!home?.isConnected||home.parentElement!==main||!home.querySelector('time')||!home.querySelector('button'))){
 home?.remove();
 home=document.createElement('section');home.id='bell27';
 home.innerHTML='<div><small>J × J　✦　2027</small><strong>'+L('Nuestro próximo capítulo','Our next chapter')+'</strong><time></time></div><button disabled></button>';
 home.querySelector('button').onclick=open;main.prepend(home);
 }
 paint();
 if(Date.now()-last>(failed?3500:box&&!data?.done?3000:data?.done?300000:remaining()<905000?12000:60000))sync(box&&!data?.done?'join':'read');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&box&&!data?.done)sync('leave');else{last=0;tick()}});
setInterval(tick,500);
window.addEventListener('pageshow',()=>{last=0;tick()});
tick();
})();
