'use strict';
(() => {
const base='assets/december-3-2026/';
const words=(es,en)=>say(es,en);
const names=[['Bienvenida','Welcome'],['Cómic','Comic'],['Tejer recuerdos','Weave memories'],['El abrazo','The hug'],['Recompensas','Rewards'],['Dedicatoria','Dedication']];
const descriptions=[['Una canción y un momento para nosotros.','A song and a moment just for us.'],['Una historia de invierno en 15 páginas.','A winter story in 15 pages.'],['Seis hilos, seis desafíos, un solo corazón.','Six threads, six challenges, one heart.'],['Un abrazo que supera la distancia.','A hug across the distance.'],['Recuerdos exclusivos de este día.','Exclusive keepsakes from this day.'],['Unas palabras que quiero guardar contigo.','A few words to keep with you.']];
const marks=['✦','▤','♡','❄','♔','✉'];
function node(tag,cls,txt){const el=document.createElement(tag);el.className=cls;if(txt!=null)el.textContent=txt;return el;}
function picture(file,cls){const img=node('img',cls);img.src=base+file;img.alt='';img.decoding='async';return img;}
function ribbon(h){if(h)h.classList.add('d3-ribbon');}
function ornament(parent){const el=node('div','d3-flourish','✦ ── ♡ ── ✦');el.setAttribute('aria-hidden','true');parent.append(el);}
function path(){const list=node('ol','d3-journey');names.forEach((name,i)=>{const item=node('li','d3-journey-item');const thumb=node('div','d3-journey-thumb');if(i<3)thumb.append(picture(['banner.webp','cover-'+words('es','en')+'.webp','puzzle.webp'][i],'d3-journey-img'));else thumb.append(node('span','d3-journey-mark',marks[i]));thumb.append(node('span','d3-number',String(i+1)));const copy=node('div','d3-journey-copy');copy.append(node('strong','',words(...name)),node('small','',words(...descriptions[i])));item.append(thumb,copy,node('span','d3-journey-lock',i?'◇':'✦'));list.append(item);});return list;}
function steps(root,stage){const el=root.querySelector('.d3-steps');if(!el)return;el.setAttribute('aria-label',words('Etapas del evento','Event stages'));[...el.children].forEach((child,i)=>{const wrap=node('div','d3-step-item');child.before(wrap);wrap.append(child,node('small','',words(...names[i])));if(i===stage){wrap.classList.add('current');wrap.setAttribute('aria-current','step');}});}
function home(root){if(!root)return;root.classList.add('d3-home-art');ribbon(root.querySelector('h2'));const p=root.querySelector('p');if(p)p.classList.add('d3-subtitle');root.querySelector('button')?.classList.add('d3-primary');}
function admin(root){if(!root)return;const hero=node('div','d3-admin-hero');hero.append(picture('banner.webp','d3-admin-photo'));const copy=node('div','d3-admin-copy');const kicker=root.querySelector('.d3-kicker'),title=root.querySelector('h2');copy.append(kicker,title);ribbon(title);hero.append(copy);root.prepend(hero);root.querySelector('#d3adminstatus')?.classList.add('d3-state');root.querySelector('#d3-preview')?.classList.add('d3-primary');}
function knit(svg,k){if(!svg)return;const ns='http://www.w3.org/2000/svg';const layer=svg.querySelector('g[clip-path]');if(!layer)return;function add(tag,attrs){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([a,b])=>e.setAttribute(a,b));layer.append(e);}
for(const y of [65,108,151])for(const x of [35,75,115,150,185,225,265]){
if(y<175-k*27)continue;add('path',{d:'M'+(x-7)+' '+y+'h14 M'+x+' '+(y-7)+'v14 M'+(x-5)+' '+(y-5)+'l10 10 M'+(x+5)+' '+(y-5)+'l-10 10',stroke:'#fff1d8','stroke-width':'1.6',opacity:'.8','stroke-linecap':'round'});}
for(let y=20;y<178;y+=4)add('path',{d:'M0 '+y+'H300',stroke:'#1d1320','stroke-width':'.6',opacity:'.22'});
}
function decorate(section,stage,thread,isPreview){
section.className='d3-stage d3-stage-'+stage;
const h=section.querySelector('h2');ribbon(h);
const next=section.querySelector('#d3next,#d3restart');if(next)next.classList.add('d3-primary');
if(stage===0){const snow=section.querySelector('.d3-snow');snow?.classList.add('d3-poster');const p=h?.nextElementSibling;p?.classList.add('d3-subtitle');const music=section.querySelector('a');music?.classList.add('d3-music');const journey=path();next?.before(journey);}
if(stage===1){const img=section.querySelector('img');const title=section.querySelector('h2');const copy=node('div','d3-book-copy');const panel=node('div','d3-book-panel');const meta=node('div','d3-book-meta');meta.append(node('span','','▤ '+words('15 páginas','15 pages')),node('span','','ES / EN'));copy.append(title,meta,node('p','',words('Una historia de pequeños momentos, risas y el calor de estar juntos.','A story of little moments, laughter and the warmth of being together.')));const link=section.querySelector('a');link?.classList.add('d3-primary','d3-linkbutton');if(link)copy.append(link);if(next)copy.append(next);panel.append(img,copy);section.replaceChildren(panel);}
if(stage===2){const hero=section.querySelector('.d3-gamehero');if(hero){const photo=picture('puzzle.webp','d3-game-photo');hero.prepend(photo);const bar=hero.querySelector('.d3-threadbar');if(bar)[...bar.children].forEach((span,i)=>{span.setAttribute('aria-label',words('Hilo ','Thread ')+(i+1));span.dataset.thread=String(i+1);});const challenge=section.querySelector('.d3-challenge');challenge?.querySelector('h3')?.classList.add('d3-ribbon');if(challenge){const note=node('div','d3-guide');note.append(picture('skin.gif','d3-guide-art'),node('p','',thread===5?words('¿Mi último juego era demasiado fácil? Fufufu~','Was my last game too easy? Fufufu~'):words('Un hilo a la vez. Cada desafío guarda un recuerdo.','One thread at a time. Every challenge holds a memory.')));challenge.append(note);}}knit(section.querySelector('.d3-sweater'),thread);}
if(stage===3){const img=section.querySelector('img');if(img){const frame=node('figure','d3-film');img.before(frame);frame.append(img,node('figcaption','',words('Un momento para recordar · JxJ','A moment to remember · JxJ')));}}
if(stage===4){section.querySelectorAll('.d3-rewards>div').forEach((card,i)=>{card.prepend(node('span','d3-reward-tag',i?'EXE':'WINTER SET'));});const medal=[...section.querySelectorAll('p')].find(p=>p.textContent.includes('Nemesis'));medal?.classList.add('d3-medal');}
if(stage===5){const p=h?.nextElementSibling;const signature=[...section.querySelectorAll('p')].at(-1);if(h&&p&&signature){const letter=node('article','d3-letter');h.before(letter);h.classList.remove('d3-ribbon');letter.append(h,p,signature,node('span','d3-seal','JxJ'));}}
ornament(section);
}
window.JJDecemberArt={decorate,steps,home,admin};
})();
