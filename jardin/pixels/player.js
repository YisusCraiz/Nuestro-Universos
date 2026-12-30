'use strict'
const titles=[
['La luz de mi universo','The light of my universe'],['Pulsera de estrellas','Bracelet of stars'],['Nuestro otoño','Our autumn'],['Rosas para siempre','Forever roses'],['El universo en tus ojos','A universe in your eyes'],['Dibujándote','Drawing you'],['Mi obra de arte','My work of art'],['Love.exe · Cinco minutos','Love.exe · Five minutes'],['Un beso en papel','A kiss on paper'],['Nuestra constelación','Our constellation'],['11,111 chispas de ámbar','11,111 amber sparks'],['Un abrazo, dos mundos','One hug, two worlds']]
const lines=[
['Toca el lirio para encenderlo.','Tap the lily to light it up.','Julie, hasta en mis noches más oscuras eres mi luz.','Julie, even on my darkest nights, you’re my light.'],
['Toca cada cuenta. Escondí 32 razones.','Tap each bead. I hid 32 reasons.','Toca la luna o la estrella. ¿Ya encontraste las 32 razones?','Tap the moon or star. Have you found all 32 reasons?'],
['Toca para dispersar los píxeles.','Tap to scatter the pixels.','Me gusta cómo me miras. Más me gusta que alguien lo haya capturado.','I love the way you look at me. I love that someone caught it on camera.'],
['Toca el ramo para soltar pétalos.','Tap the bouquet to scatter petals.','Julie, sé que guardas hasta las flores marchitas. Estas once se quedan como el primer día.','Julie, I know you keep even the wilted flowers. These eleven will stay just as they were on day one.'],
['Cinco miradas, un universo.','Five glances, one universe.','Busqué el universo entero y lo encontré en tus ojos.','I searched the universe and found it in your eyes.'],
['Trazo a trazo…','Stroke by stroke…','Si me dejas, te dibujo en todos mis cuadernos.','I’d draw you in every notebook I own.'],
['Mantén pulsado para ver cada corazón.','Press and hold to see each heart.','¿Ves esos corazones? Todos son tuyos.','See those hearts? Every one is yours.'],
["Toca para regalarnos cinco minutos más.","Tap for five more minutes together.","Julie, dije «cinco minutos» hace tres llamadas. ¿Me das otros cinco?","Julie, I said “five minutes” three calls ago. Can I have five more?"],
["Toca el sello para mandar un beso.","Tap the seal to send a kiss.","Desde aquel beso de Halloween, mi truco favorito es pedirte otro.","Since that Halloween kiss, my favorite trick is asking for another."],
["Arrastra el cielo y busca nuestras once estrellas.","Drag the sky and find our eleven stars.","Cada día 11 vuelvo a elegirte, Julie. Hasta en el cielo nos rozamos los lentes.","Every 11th, I choose you again, Julie. Even in the sky, our glasses touch."],
["Toca las chispas para lanzar una onda.","Tap the sparks to send out a ripple.","Once mil ciento once luces para recordar el 11 de noviembre, nuestro primer mes.","11,111 lights for November 11, our first month together."],
["Desliza la línea entre tu azul y mi cuaderno.","Slide the line between your blue and my sketchbook.","Julie, cuando me abrazas así, ya estoy en casa.","Julie, when you hold me like that, I’m already home."]]
const root=document.querySelector('main'),$=s=>root.querySelector(s),make=(tag,txt,fn)=>{let e=document.createElement(tag);e.textContent=txt;if(fn)e.onclick=fn;return e}
let turn=0,frame=0,active=-1,loader
en=new URLSearchParams(location.search).get('lang')==='en'
const pending={}
async function prepare(i){
let key=refs[i];if(!key||imgs[key])return
if(!loader)throw Error()
if(!pending[key])pending[key]=(async()=>{
let data=await loader(key),im=new Image();im.src='data:image/webp;base64,'+data
await im.decode();imgs[key]=im
})().finally(()=>delete pending[key])
return pending[key]}
function reset(i){
active=i;cancelAnimationFrame(frame);turn++;root.replaceChildren();root.id=i<0?'gallery':'stage';root.className='';root.style.cssText=i<0?'':'max-width:none'
document.documentElement.lang=en?'en':'es';touch={x:240,y:290,held:false,time:-20};window.scrollTo(0,0);return turn}
let returnMain
function gallery(){
if(returnMain){reset(-1);return returnMain()}
let token=reset(-1)
root.innerHTML='<nav><small>J × J  /  12</small></nav><h1>'+L('Programé mis <i>recuerdos contigo</i>','I coded <i>our memories</i>')+'</h1><p>'+L('Para Julie, de tu programador favorito.','For Julie, from your favorite programmer.')+'</p><section></section>'
$('nav').append(make('button',en?'ES':'EN',()=>{en=!en;gallery()}))
titles.forEach(async (pair,i)=>{
let btn=make('button','',()=>play(i)),el=make('canvas','');el.width=288;el.height=360
btn.append(el,make('small',String(i+1).padStart(2,'0')+'  /  12'),make('span',pair[+en]));$('section').append(btn)
try{await prepare(i);if(turn===token)draw(el,i,22)}catch{if(turn===token){btn.querySelector('small').textContent=L('Acceso de pareja','Couple access');el.remove()}}
})}
async function play(i){
let token=reset(i),row=lines[i],lang=+en,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,at=paused?24:0,last=0
root.innerHTML='<nav></nav><canvas width="768" height="960"></canvas><output></output><progress max="24"></progress><footer></footer><pre hidden></pre>'
let canvas=$('canvas'),out=$('output'),pre=$('pre'),full=()=>root.classList.toggle('full')
$('nav').append(make('button',L('‹ Volver','‹ Back'),gallery),make('em',titles[i][lang]),make('button','⛶',full))
out.textContent=L('Preparando…','Loading…')
try{await prepare(i)}catch{if(turn!==token)return;out.textContent=L('Abre este recuerdo desde tu perfil en Nuestro Universo.','Open this memory from your profile in Our Universe.');$('footer').append(make('button',L('Reintentar','Retry'),()=>play(i)));return}
if(turn!==token)return
let pause=make('button','',()=>{paused=!paused;run()})
$('footer').append(pause,make('button',L('Repetir','Replay'),()=>{at=0;paused=false;touch={x:240,y:290,time:-20,held:false};run()}),make('button','</>',()=>{pre.hidden=!pre.hidden}),make('button',L('Siguiente ›','Next ›'),()=>play((i+1)%12)))
pre.textContent=scenes[i].toString()
pre.style.tabSize=2
$('footer').children[2].setAttribute('aria-label',L('Ver cómo te programé','See how I coded you'))
function loop(now){
if(token!==turn)return
if(!paused)frame=requestAnimationFrame(loop)
if(!paused&&last&&now-last<33)return
if(!paused&&last)at+=(now-last)/1000
last=now;draw(canvas,i,at)
$('progress').value=Math.min(at,24);let msg=row[lang+(at>=21?2:0)]
if(out.textContent!==msg)out.textContent=msg}
function run(){cancelAnimationFrame(frame);last=0;pause.textContent=paused?L('Continuar','Resume'):L('Pausa','Pause');loop(performance.now())}
canvas.onpointerdown=e=>{
if(root.classList.contains('full')){full();return}
let b=canvas.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H)
let beads=touch.beads||new Set();touch={x:(e.clientX-b.left-b.width/2)/scale+240,y:(e.clientY-b.top-b.height/2)/scale+300,time:at,held:true}
if(i===1){
 touch.beads=beads;touch.bead=pickBead(touch.x,touch.y,at)
 if(touch.bead>=0){touch.finished=beads.size===31&&!beads.has(touch.bead);beads.add(touch.bead)}
}
canvas.setPointerCapture(e.pointerId);if(i===9||i===11)canvas.style.cursor="ew-resize";if(paused)run()}
canvas.onpointermove=e=>{if(!touch.held||![9,11].includes(i))return;let b=canvas.getBoundingClientRect();touch.x=(e.clientX-b.left-b.width/2)/Math.min(b.width/W,b.height/H)+240;if(paused)run()}
canvas.onpointerup=canvas.onpointercancel=()=>{touch.held=false;if(paused)run()}
document.onkeydown=e=>{if(e.key==='Escape')root.classList.remove('full')}
run()}
window.startPixels=read=>{loader=read;gallery()}
if(parent===window)gallery()

window.connectGallery=(read,back)=>{
loader=read;returnMain=back
return (list,english,open)=>{
en=english
titles.forEach((pair,i)=>{
let a=document.createElement('a'),el=document.createElement('canvas')
a.href='#memory-'+i;a.className='memory';el.width=384;el.height=480
let name=make('article',pair[+en]);name.append(make('b','↗'));a.append(el,name);list.append(a)
a.onclick=e=>{e.preventDefault();open();play(i)}
prepare(i).then(()=>{if(el.isConnected){let old=touch;touch={time:-20,held:false};try{draw(el,i,22)}finally{touch=old}}}).catch(()=>{el.remove();name.title=L('Toca para volver a cargar','Tap to reload')})
})
}
}
