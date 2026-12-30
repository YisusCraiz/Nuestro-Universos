'use strict'
const titles=[
['La luz de mi universo','The light of my universe'],['Pulsera de estrellas','Bracelet of stars'],['Nuestro otoño','Our autumn'],['Rosas para siempre','Forever roses'],['El universo en tus ojos','A universe in your eyes'],['Dibujándote','Drawing you'],['Mi obra de arte','My work of art'],['Love.exe','Love.exe'],['Un beso en papel','A kiss on paper'],['Nuestra constelación','Our constellation'],['11,111 partículas','11,111 particles'],['Entre dos mundos','Between two worlds']]
const lines=[
['Toca el lirio para encenderlo.','Tap the lily to light it up.','Julie, hasta en mis noches más oscuras eres mi luz.','Julie, even on my darkest nights, you’re my light.'],
['Toca cada cuenta. Escondí 32 razones.','Tap each bead. I hid 32 reasons.','Elegí cada cuenta pensando en ti. Toca una.','I picked each bead thinking of you. Tap one.'],
['Toca para dispersar los píxeles.','Tap to scatter the pixels.','Me gusta cómo me miras. Más me gusta que alguien lo haya capturado.','I love the way you look at me. I love that someone caught it on camera.'],
['Una rosa a la vez…','One rose at a time…','Julie, a ver cómo me dices ahora que se marchitaron.','Julie, let’s see you tell me these have wilted.'],
['Cinco miradas, un universo.','Five glances, one universe.','Busqué el universo entero y lo encontré en tus ojos.','I searched the universe and found it in your eyes.'],
['Trazo a trazo…','Stroke by stroke…','Si me dejas, te dibujo en todos mis cuadernos.','I’d draw you in every notebook I own.'],
['Mantén pulsado para ver cada corazón.','Press and hold to see each heart.','¿Ves esos corazones? Todos son tuyos.','See those hearts? Every one is yours.'],
['Ejecutando love.exe…','Running love.exe…','Resultado para siempre. Te amo, Julie.','Result saved forever. I love you, Julie.'],
['Toca para soltar corazones.','Tap to scatter hearts.','Si pudiera, me quedaría cinco minutos más en ese beso.','I’d stay in that kiss for five more minutes.'],
['Uniendo estrellas…','Connecting stars…','Si me pierdo, ya sé qué constelación buscar.','If I get lost, I know which constellation to look for.'],
['11,111 puntos de luz.','11,111 points of light.','Desde aquel 11, mi número favorito tiene tu sonrisa.','Ever since that 11th, my favorite number has your smile.'],
['Mitad píxeles, mitad lápiz.','Half pixels, half pencil.','En cualquier versión de mi mundo te elegiría a ti.','In every version of my world, I’d choose you.']]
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
$('footer').append(pause,make('button',L('Repetir','Replay'),()=>{at=0;paused=false;touch.time=-20;run()}),make('button','</>',()=>{pre.hidden=!pre.hidden}),make('button',L('Siguiente ›','Next ›'),()=>play((i+1)%12)))
pre.textContent=(i===7?binary:i===6||i>=10?portrait:scenes[i]).toString()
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
touch={x:(e.clientX-b.left-b.width/2)/scale+240,y:(e.clientY-b.top-b.height/2)/scale+300,time:at,held:true}
canvas.setPointerCapture(e.pointerId);if(paused)run()}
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
