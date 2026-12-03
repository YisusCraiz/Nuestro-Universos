'use strict';
(() => {
const base='assets/december-3-2026/';
const words=(es,en)=>window.UniverseI18n?.language==='en'?en:es;
// Store both translations on the actual node. Never replace a game board on language change.
function text(el,es,en){if(!el)return el;el.setAttribute('translate','no');el.dataset.d3Es=es;el.dataset.d3En=en;el.textContent=words(es,en);return el;}
function local(tag,cls,es,en){return text(node(tag,cls),es,en);}
function attr(el,name,es,en){if(!el)return;el.dataset[name==='title'?'d3TitleEs':'d3AriaEs']=es;el.dataset[name==='title'?'d3TitleEn':'d3AriaEn']=en;el.setAttribute(name,words(es,en));}
function cover(img){if(!img)return;img.dataset.d3ComicCover='1';img.src=base+'cover-'+words('es','en')+'.webp';}
function syncLanguage(){
 const lang=words('es','en');
 document.querySelectorAll('.d3 [data-d3-es][data-d3-en]').forEach(el=>{const value=lang==='en'?el.dataset.d3En:el.dataset.d3Es;if(el.textContent!==value)el.textContent=value;});
 document.querySelectorAll('.d3 [data-d3-title-es]').forEach(el=>el.title=lang==='en'?el.dataset.d3TitleEn:el.dataset.d3TitleEs);
 document.querySelectorAll('.d3 [data-d3-aria-es]').forEach(el=>el.setAttribute('aria-label',lang==='en'?el.dataset.d3AriaEn:el.dataset.d3AriaEs));
 document.querySelectorAll('.d3 [data-d3-comic-cover]').forEach(el=>{const src=base+'cover-'+lang+'.webp';if(el.getAttribute('src')!==src)el.src=src;});
 document.querySelectorAll('.d3 [data-d3-comic-link]').forEach(el=>el.href=base+'comic-'+lang+'.pdf');
}
window.addEventListener('universe-language',syncLanguage);
const names=[['Bienvenida','Welcome'],['Cómic','Comic'],['Tejer recuerdos','Weave memories'],['El abrazo','The hug'],['Recompensas','Rewards'],['Dedicatoria','Dedication']];
const descriptions=[['Una canción y un momento para nosotros.','A song and a moment just for us.'],['Una historia de invierno en 15 páginas.','A winter story in 15 pages.'],['Seis hilos, seis desafíos, un solo corazón.','Six threads, six challenges, one heart.'],['Un abrazo que supera la distancia.','A hug across the distance.'],['Recuerdos exclusivos de este día.','Exclusive keepsakes from this day.'],['Unas palabras que quiero guardar contigo.','A few words to keep with you.']];
const marks=['✦','▤','♡','❄','♔','✉'];
const threads=[
 ['✦','Las coincidencias','Coincidences','Empareja nueve constelaciones.','Match nine constellations.','18 → 9'],
 ['▧','Nuestros recuerdos','Our memories','Reconstruye la imagen y sus giros.','Rebuild the picture and its rotations.','36'],
 ['♥','Razones de amor','Reasons I love you','Descubre doce mensajes escondidos.','Discover twelve hidden messages.','12'],
 ['❄','Las promesas','Promises','Recuerda cinco secuencias crecientes.','Remember five growing sequences.','5'],
 ['◇','Nuestro futuro','Our future','Encuentra las doce parejas.','Find all twelve pairs.','24 → 12'],
 ['♡','El hilo secreto','The secret thread','Sigue los veinticuatro puntos luminosos.','Follow the twenty-four glowing checkpoints.','24']
];
function chapter(parent,n,es,en){const bar=node('div','d3-chapter-label');bar.append(node('span','d3-chapter-index',String(n).padStart(2,'0')),local('span','d3-chapter-name',es,en));parent.prepend(bar);}
function detail(parent,es,en){parent.append(local('p','d3-detail-copy',es,en));}
function wrap(el,cls){if(!el)return null;const outer=node('div',cls);el.before(outer);outer.append(el);return outer;}

function node(tag,cls,txt){const el=document.createElement(tag);el.className=cls;if(txt!=null)el.textContent=txt;return el;}
function picture(file,cls){const img=node('img',cls);img.src=base+file;img.alt='';img.decoding='async';return img;}
function ribbon(h){if(h)h.classList.add('d3-ribbon');}
// Phase 3: bounded decorative motion, no timers or gameplay interference.
function particles(parent,kind,count=12){
 if(!parent||parent.querySelector(':scope > .d3-particles'))return;
 const layer=node('div','d3-particles d3-particles-'+kind);layer.setAttribute('aria-hidden','true');layer.setAttribute('inert','');
 const symbols=kind==='snow'?['❄','·','✧']:kind==='win'?['✦','♡','✧']:['✧','·','✦'];
 for(let i=0;i<count;i++){
  const p=node('span','d3-particle',symbols[i%symbols.length]);
  p.style.setProperty('--px',((i*37+11)%91+4)+'%');
  p.style.setProperty('--py',((i*23+7)%84+8)+'%');
  p.style.setProperty('--delay',((i%5)*.11)+'s');
  p.style.setProperty('--duration',(kind==='snow'?3.1+(i%4)*.3:1.8+(i%4)*.28)+'s');
  p.style.setProperty('--psize',(kind==='snow'?9+(i%4)*3:9+(i%3)*4)+'px');
  p.style.setProperty('--drift',((i%2?1:-1)*(10+i%5*6))+'px');
  layer.append(p);
 }
 parent.append(layer);
}
function celebrate(root,completed){
 const win=root.querySelector('.d3-unlock');if(!win)return;
 win.classList.add('d3-victory');particles(win,'win',18);
 const badge=local('div','d3-win-count','Hilo tejido · '+completed+'/6','Thread woven · '+completed+'/6');
 win.prepend(badge);
 win.querySelector('button')?.classList.add('d3-primary');
 const hero=root.querySelector('.d3-gamehero');if(!hero)return;
 const previous=hero.querySelector('.d3-threadbar > span:nth-child('+completed+')');
 if(previous){previous.classList.remove('current');previous.classList.add('done');previous.textContent='✓';}
 const legend=hero.querySelector('.d3-thread-legend > span:nth-child('+completed+')');
 if(legend){legend.classList.remove('current');legend.classList.add('woven');}
 const meter=hero.querySelector('.d3-progress i');if(meter)meter.style.width=completed/6*100+'%';
 const caption=hero.querySelector(':scope > p');if(caption)text(caption,completed+'/6 · hilos tejidos',completed+'/6 · threads woven');
 const svg=hero.querySelector('.d3-sweater');const stripes=svg?.querySelectorAll('g[clip-path] > rect');
 if(stripes?.[completed-1])stripes[completed-1].setAttribute('fill',(completed-1)%2?'#792e42':'#d9ae87');
 attr(svg,'aria-label','Suéter tejido '+completed+'/6','Knitted sweater '+completed+'/6');
 hero.classList.add('d3-knit-victory');
}
function feedback(root,es,en=es){
 const challenge=root.querySelector('.d3-challenge');if(!challenge)return;
 let hint=challenge.querySelector('.d3-feedback');
 if(!hint){hint=node('div','d3-feedback');hint.setAttribute('aria-hidden','true');challenge.querySelector('#d3game')?.after(hint);}
 text(hint,es,en);hint.classList.remove('d3-feedback-in');void hint.offsetWidth;hint.classList.add('d3-feedback-in');
}
function ornament(parent){const el=node('div','d3-flourish','✦ ── ♡ ── ✦');el.setAttribute('aria-hidden','true');parent.append(el);}
function path(){const list=node('ol','d3-journey');names.forEach((name,i)=>{const item=node('li','d3-journey-item');const thumb=node('div','d3-journey-thumb');if(i<3){const img=picture(['banner.webp','cover-'+words('es','en')+'.webp','puzzle.webp'][i],'d3-journey-img');if(i===1)cover(img);thumb.append(img);}else thumb.append(node('span','d3-journey-mark',marks[i]));item.dataset.chapter=String(i);thumb.append(node('span','d3-number',String(i+1)));const copy=node('div','d3-journey-copy');copy.append(local('strong','',...name),local('small','',...descriptions[i]));item.append(thumb,copy,node('span','d3-journey-lock',i?'◇':'✦'));list.append(item);});return list;}
function steps(root,stage){const el=root.querySelector('.d3-steps');if(!el)return;attr(el,'aria-label','Etapas del evento','Event stages');[...el.children].forEach((child,i)=>{const wrap=node('div','d3-step-item');child.before(wrap);wrap.append(child,local('small','',...names[i]));attr(child,'title',...names[i]);if(i===stage){wrap.classList.add('current');wrap.setAttribute('aria-current','step');}});}
function home(root){if(!root)return;root.classList.add('d3-home-art');ribbon(root.querySelector('h2'));const p=root.querySelector('p');if(p)p.classList.add('d3-subtitle');root.querySelector('button')?.classList.add('d3-primary');const poster=root.querySelector('.d3-snow');if(poster){const seal=node('div','d3-date-seal');seal.append(node('strong','','03'),local('small','','DIC','DEC'));poster.append(seal);}const cap=local('span','d3-home-eyebrow','EDICIÓN ESPECIAL · 3 DE DICIEMBRE','SPECIAL EDITION · DECEMBER 3');root.prepend(cap);particles(poster,'snow',14);}
function admin(root){if(!root)return;const hero=node('div','d3-admin-hero');hero.append(picture('banner.webp','d3-admin-photo'));const copy=node('div','d3-admin-copy');const kicker=root.querySelector('.d3-kicker'),title=root.querySelector('h2');copy.append(kicker,title);ribbon(title);hero.append(copy);root.prepend(hero);root.querySelector('#d3adminstatus')?.classList.add('d3-state');root.querySelector('#d3-preview')?.classList.add('d3-primary');const controls=root.querySelector('.d3-controls');if(controls){controls.classList.add('d3-admin-actions');for(const [id,mark,es,en] of [['d3-preview','▧','Vista privada','Private preview'],['d3-early','✦','Apertura del evento','Event opening'],['d3-check','↻','Recursos multimedia','Media resources']]){const button=controls.querySelector('#'+id);if(!button)continue;const card=node('div','d3-admin-option');card.append(node('span','d3-option-mark',mark),local('strong','',es,en));button.before(card);card.append(button);}}hero.classList.add('d3-admin-reveal');}
function knit(svg,k){if(!svg)return;const ns='http://www.w3.org/2000/svg';const layer=svg.querySelector('g[clip-path]');if(!layer)return;function add(tag,attrs){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([a,b])=>e.setAttribute(a,b));layer.append(e);}
for(const y of [65,108,151])for(const x of [35,75,115,150,185,225,265]){
if(y<175-k*27)continue;add('path',{d:'M'+(x-7)+' '+y+'h14 M'+x+' '+(y-7)+'v14 M'+(x-5)+' '+(y-5)+'l10 10 M'+(x+5)+' '+(y-5)+'l-10 10',stroke:'#fff1d8','stroke-width':'1.6',opacity:'.8','stroke-linecap':'round'});}
for(let y=20;y<178;y+=4)add('path',{d:'M0 '+y+'H300',stroke:'#1d1320','stroke-width':'.6',opacity:'.22'});
}
function decorate(section,stage,thread,isPreview){
section.className='d3-stage d3-stage-'+stage;
const h=section.querySelector('h2');ribbon(h);
const next=section.querySelector('#d3next,#d3restart');if(next)next.classList.add('d3-primary');
if(stage===0){
 const snow=section.querySelector('.d3-snow');snow?.classList.add('d3-poster');
 if(snow){const seal=node('div','d3-date-seal');seal.append(node('strong','','03'),local('small','','DIC','DEC'));snow.append(seal);}
 chapter(section,1,'Una noche de invierno','A winter evening');
 const p=h?.nextElementSibling;p?.classList.add('d3-subtitle');const music=section.querySelector('a');music?.classList.add('d3-music');
 const intro=node('div','d3-welcome-intro');detail(intro,'Seis pequeños momentos. Un regalo que no necesita ser de lana.','Six little moments. A gift that does not have to be made of wool.');
 const journey=path();const heading=local('h3','d3-section-heading','Nuestra aventura','Our adventure');next?.before(intro,heading,journey);
}
if(stage===1){const img=section.querySelector('img');const title=section.querySelector('h2');const copy=node('div','d3-book-copy');const panel=node('div','d3-book-panel');const meta=node('div','d3-book-meta');meta.append(local('span','','▤ 15 páginas','▤ 15 pages'),node('span','','ES / EN'));copy.append(title,meta,local('p','','Una historia de pequeños momentos, risas y el calor de estar juntos.','A story of little moments, laughter and the warmth of being together.'));const link=section.querySelector('a');link?.classList.add('d3-primary','d3-linkbutton');if(link)copy.append(link);if(next)copy.append(next);const jacket=node('div','d3-book-jacket');cover(img);if(link)link.dataset.d3ComicLink='1';jacket.append(img,local('span','d3-book-edition','EDICIÓN JxJ · INVIERNO 2026','JxJ EDITION · WINTER 2026'));panel.append(jacket,copy);section.replaceChildren(panel);chapter(section,2,'Una historia para ti','A story for you');}
if(stage===2){const hero=section.querySelector('.d3-gamehero');if(hero){const photo=picture('puzzle.webp','d3-game-photo');hero.prepend(photo);const bar=hero.querySelector('.d3-threadbar');if(bar)[...bar.children].forEach((span,i)=>{attr(span,'aria-label','Hilo '+(i+1),'Thread '+(i+1));attr(span,'title',threads[i][1],threads[i][2]);span.dataset.thread=String(i+1);});const challenge=section.querySelector('.d3-challenge');challenge?.querySelector('h3')?.classList.add('d3-ribbon');if(challenge){const note=node('div','d3-guide');note.append(picture('skin.gif','d3-guide-art'),local('p','',...(thread===5?['¿Mi último juego era demasiado fácil? Fufufu~','Was my last game too easy? Fufufu~']:['Un hilo a la vez. Cada desafío guarda un recuerdo.','One thread at a time. Every challenge holds a memory.'])));challenge.append(note);}}knit(section.querySelector('.d3-sweater'),thread);attr(section.querySelector('.d3-sweater'),'aria-label','Suéter tejido '+thread+'/6','Knitted sweater '+thread+'/6');chapter(section,3,'El taller de recuerdos','The memory workshop');
 const challenge=section.querySelector('.d3-challenge');
 if(hero){const sweater=hero.querySelector('.d3-sweater');const frame=wrap(sweater,'d3-knit-frame');if(frame)frame.append(local('span','d3-knit-caption','Cada hilo guarda algo nuestro.','Every thread holds a piece of us.'));const track=node('div','d3-thread-legend');threads.forEach((item,i)=>{const part=node('span',i<thread?'woven':i===thread?'current':'locked',item[0]);attr(part,'title',item[1],item[2]);track.append(part);});hero.append(track);}
 if(challenge&&threads[thread]){const item=threads[thread];challenge.dataset.thread=String(thread);const card=node('div','d3-challenge-brief');card.append(node('span','d3-brief-mark',item[0]),node('div','d3-brief-copy'));card.lastChild.append(local('strong','',item[1],item[2]),local('small','',item[3],item[4]));card.append(node('span','d3-brief-total',item[5]));challenge.querySelector('#d3game')?.before(card);const controls=challenge.querySelector('.d3-controls');controls?.classList.add('d3-game-controls');}
}
if(stage===3){const img=section.querySelector('img');if(img){const frame=node('figure','d3-film');img.before(frame);frame.append(img,local('figcaption','','Un momento para recordar · JxJ','A moment to remember · JxJ'));const label=local('div','d3-film-label','ESCENA FINAL · JxJ','FINAL SCENE · JxJ');frame.prepend(label);const quote=frame.nextElementSibling;quote?.classList.add('d3-film-quote');}chapter(section,4,'Más allá de la distancia','Beyond the distance');}
if(stage===4){section.querySelectorAll('.d3-rewards>div').forEach((card,i)=>{card.classList.add(i?'d3-reward-exe':'d3-reward-skin');card.prepend(local('span','d3-reward-tag',i?'EXE · ETERNA':'CONJUNTO INVERNAL',i?'EXE · ETERNAL':'WINTER SET'));const pic=card.querySelector('img');const podium=wrap(pic,'d3-reward-podium');if(podium)podium.append(node('span','d3-podium-base',''));detail(card,i?'Un recuerdo de edición especial.':'Una ilustración animada de invierno.',i?'A special edition keepsake.':'An animated winter illustration.');});const medal=[...section.querySelectorAll('p')].find(p=>p.textContent.includes('Nemesis'));medal?.classList.add('d3-medal');if(medal){const mark=node('span','d3-medal-crest','♔');medal.prepend(mark);}chapter(section,5,'El cofre de invierno','The winter treasure chest');}
if(stage===5){const p=h?.nextElementSibling;const signature=[...section.querySelectorAll('p')].at(-1);if(h&&p&&signature){const letter=node('article','d3-letter');h.before(letter);h.classList.remove('d3-ribbon');letter.append(local('span','d3-letter-date','3 de diciembre · 2026','December 3 · 2026'),h,p,signature,node('span','d3-seal','JxJ'));const photo=section.querySelector('img');if(photo){const frame=wrap(photo,'d3-letter-photo');frame?.append(local('span','d3-photo-caption','Siempre, JxJ','Always, JxJ'));}}chapter(section,6,'Una carta para guardar','A letter to keep');}
// Decoration runs only on the mounted chapter, never on its interactive game board.
 if(stage===0)particles(section.querySelector('.d3-poster'),'snow',18);
 if(stage===1)section.querySelector('.d3-book-jacket')?.classList.add('d3-book-reveal');
 if(stage===2){const hero=section.querySelector('.d3-gamehero');if(hero){particles(hero.querySelector('.d3-knit-frame'),'glow',8);}else{section.classList.add('d3-completed-knit');particles(section,'win',12);}}
 if(stage===3)particles(section.querySelector('.d3-film'),'glow',12);
 if(stage===4){section.querySelectorAll('.d3-reward-podium').forEach(podium=>particles(podium,'glow',10));section.querySelector('.d3-medal')?.classList.add('d3-medal-reveal');}
 if(stage===5)section.querySelector('.d3-letter')?.classList.add('d3-letter-reveal');
 ornament(section);
}
window.JJDecemberArt={decorate,steps,home,admin,celebrate,feedback,text,attr,syncLanguage};
})();
