'use strict';
(function keepsakes(){
'use strict';
const H=['jesus','julisa'],L=(a,b)=>bi(a,b),names={jesus:'Jesús',julisa:'Julie'};
const themes={
 jesus:{color:'#f5cf87',dark:'#403044',skin:'royal-dawn',title:['El caballero del alba','Knight of dawn'],quote:['Una corona más, una historia que seguimos escribiendo juntos.','One more crown, one story we keep writing together.']},
 julisa:{color:'#b3d7ff',dark:'#263957',skin:'royal-eclipse',title:['La reina de medianoche','Midnight queen'],quote:['Hoy brilla tu corona; mañana nos espera otra aventura.','Today your crown shines; tomorrow another adventure awaits.']},
 tie:{color:'#edc5fa',dark:'#49355b',skin:'royal-twins',title:['Dos coronas, un universo','Two crowns, one universe'],quote:['Dos victorias, una sola historia.','Two victories, one story.']},
 none:{color:'#c9c3dd',dark:'#30354e',skin:'royal-dawn',title:['Un nuevo comienzo','A new beginning'],quote:['No necesitamos una corona para seguir siendo un equipo.','We do not need a crown to remain a team.']}
};
const style=document.createElement('style');style.id='jj-crown-keepsake-css';style.textContent=`
.jks-panel{--gem:#f5cf87;margin:10px 0;border:1px solid #867396;border-radius:12px;background:#24233b;color:#f6efff;padding:9px}.jks-panel summary{color:var(--gem)!important;font-weight:700;cursor:pointer;padding:8px 2px}.jks-panel canvas{width:100%;max-width:360px;height:auto;display:block;margin:8px auto;border-radius:12px;border:1px solid var(--gem)}.jks-panel .jks-controls{display:flex;gap:7px;justify-content:center;align-items:center;flex-wrap:wrap;margin:9px 0}.jks-btn,.jks-panel select{font:inherit;min-height:44px;font-size:.8rem;padding:7px 10px;border-radius:9px;border:1px solid #ac95bd;background:#3a3452;color:#fff}.jks-btn{cursor:pointer}.jks-btn.primary{background:var(--gem);color:#252033;font-weight:700}.jks-btn:disabled{opacity:.6;cursor:default}.jks-btn:focus-visible,.jks-panel select:focus-visible{outline:2px solid white;outline-offset:2px}.jks-panel p{font-size:.75rem!important;color:#ddd4e8;line-height:1.45;margin:7px 0}.jks-panel .jks-id{font-variant-numeric:tabular-nums;color:var(--gem);text-align:center;font-size:.7rem}.jks-panel label{display:flex;align-items:center;gap:5px;font-size:.78rem}.jks-panel [hidden]{display:none!important}
`;document.head.append(style);
function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return NaN;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:NaN;}
function normalize(start,end,outcome,awards){
 const a=date(start),b=date(end);if(!Number.isFinite(a)||b-a!==14*86400000||!Object.hasOwn(themes,outcome)||!Array.isArray(awards))return null;
 const required=outcome==='tie'?H:outcome==='none'?[]:[outcome];
 if(awards.length!==required.length||!required.every(h=>awards.some(w=>w.handle===h&&Number.isSafeInteger(w.firsts)&&w.firsts>0)))return null;
 if(outcome==='tie'&&awards[0].firsts!==awards[1].firsts)return null;
 return {id:'JXJ-CROWN-'+start.replace(/-/g,''),start,end,outcome,awards:required.map(h=>({handle:h,firsts:awards.find(w=>w.handle===h).firsts}))};
}
function fromArchive(s){if(!s||!['awarded','empty','closed_unawarded'].includes(s.status)||!Array.isArray(s.winners))return null;const o=s.status==='awarded'?(s.winners.length===2?'tie':s.winners[0]?.handle):'none';return normalize(s.start,s.finish,o,s.winners);}
function fromCeremony(d){if(!d||!Object.hasOwn(themes,d.outcome)||d.outcome!=='none'&&d.settled!==true||!Array.isArray(d.awards))return null;return normalize(d.period_start,d.period_end,d.outcome,d.awards.map(w=>({handle:w.handle,firsts:w.first_places})));}
function dateLabel(s,lang){return new Intl.DateTimeFormat(lang==='en'?'en-US':'es-MX',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(new Date(date(s)));}
function line(ctx,s,y,px,color='#f8edf9',font='sans-serif',weight='400',max=600){ctx.textAlign='center';ctx.fillStyle=color;ctx.font=weight+' '+px+'px '+font;while(px>16&&ctx.measureText(s).width>max){px--;ctx.font=weight+' '+px+'px '+font;}ctx.fillText(s,360,y);}
function wrap(ctx,s,y,px,color,max=580){ctx.font='italic '+px+'px Georgia';const words=s.split(' ');let row='',rows=[];for(const word of words){if(row&&ctx.measureText(row+' '+word).width>max){rows.push(row);row=word;}else row+=(row?' ':'')+word;}if(row)rows.push(row);ctx.fillStyle=color;ctx.textAlign='center';rows.slice(0,3).forEach((r,i)=>ctx.fillText(r,360,y+i*(px+9)));}
function crown(ctx,x,y,color){ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.strokeStyle='#fff1d0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-26,13);ctx.lineTo(-33,-16);ctx.lineTo(-12,-6);ctx.lineTo(0,-29);ctx.lineTo(12,-6);ctx.lineTo(33,-16);ctx.lineTo(26,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-26,20);ctx.lineTo(26,20);ctx.stroke();ctx.restore();}
function paint(canvas,d,lang){
 const ctx=canvas.getContext('2d');if(!ctx)return false;const t=themes[d.outcome],i=lang==='en'?1:0,tr=(a,b)=>i?b:a;
 canvas.width=720;canvas.height=960;const bg=ctx.createLinearGradient(0,0,720,960);bg.addColorStop(0,'#17192d');bg.addColorStop(.48,t.dark);bg.addColorStop(1,'#1e1c31');ctx.fillStyle=bg;ctx.fillRect(0,0,720,960);
 const glow=ctx.createRadialGradient(360,400,12,360,400,350);glow.addColorStop(0,t.color+'44');glow.addColorStop(1,t.color+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,720,960);
 ctx.strokeStyle=t.color;ctx.lineWidth=3;ctx.strokeRect(18,18,684,924);ctx.globalAlpha=.45;ctx.lineWidth=1;ctx.strokeRect(30,30,660,900);ctx.globalAlpha=1;
 for(const [x,y,sx,sy] of [[42,42,1,1],[678,42,-1,1],[42,918,1,-1],[678,918,-1,-1]]){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);ctx.strokeStyle=t.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,95);ctx.lineTo(0,0);ctx.lineTo(95,0);ctx.moveTo(9,60);ctx.lineTo(9,9);ctx.lineTo(60,9);ctx.stroke();ctx.fillStyle=t.color;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(16,8);ctx.lineTo(8,16);ctx.lineTo(0,8);ctx.closePath();ctx.fill();ctx.restore();}
 for(let k=0;k<56;k++){const x=45+(k*103+21)%630,y=150+(k*71)%430;ctx.fillStyle=t.color;ctx.globalAlpha=.2+(k%4)*.12;ctx.beginPath();ctx.arc(x,y,k%7===0?2.4:1.1,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 line(ctx,'J × J · NUESTRO UNIVERSO',78,21,t.color,'sans-serif','600');
 line(ctx,tr('RECUERDO DE TEMPORADA','SEASON KEEPSAKE'),113,18,'#e6d9f0','sans-serif','500');
 line(ctx,t.title[i],170,39,t.color,'Georgia','700');
 line(ctx,dateLabel(d.start,lang)+' — '+dateLabel(d.end,lang),209,23);
 ctx.strokeStyle=t.color+'66';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(360,544,257,36,0,0,Math.PI*2);ctx.stroke();
 for(const [k,h] of H.entries()){const x=k?499:221,won=d.awards.some(w=>w.handle===h);ctx.save();if(typeof window.JJRoyalWardrobe?.draw==='function'){window.JJRoyalWardrobe.draw(ctx,x,476,232,h,t.skin,0,won?'victory':'idle',{crown:false});}else if(typeof bbCharacter==='function'){bbCharacter(ctx,x,476,232,h,'arcade-neon',0);}else{ctx.restore();return false;}ctx.restore();if(won)crown(ctx,x,338,t.color);ctx.textAlign='center';ctx.font='600 22px sans-serif';ctx.fillStyle='#f8edf9';ctx.fillText(names[h],x,584);}
 const headline=d.outcome==='tie'?tr('Coronación compartida','Shared coronation'):d.outcome==='none'?tr('Temporada sin corona','Period without a crown'):tr('Corona de ','Crown for ')+names[d.outcome];line(ctx,headline,642,31,t.color,'Georgia','700');
 const stats=d.awards.length?d.awards.map(w=>names[w.handle]+': '+w.firsts).join('   ·   '):tr('Ninguna corona concedida','No crown awarded');line(ctx,stats,691,26);
 if(d.awards.length)line(ctx,tr('Primeros lugares al cierre','First places at settlement'),725,19,'#d9cce5');
 wrap(ctx,t.quote[i],784,25,t.color);
 line(ctx,d.id,885,18,'#dfd0eb','monospace');
 line(ctx,tr('Recuerdo digital · sin valor de canje','Digital keepsake · no redemption value'),911,15,'#c6b8d4');
 return true;
}
function attach(slot,d){
 if(!slot||!d||!H.includes(state.profile?.handle)||state.demo||slot.querySelector('.jks-panel'))return;
 const owner=state.profile.id,t=themes[d.outcome],details=document.createElement('details');details.className='jks-panel';details.style.setProperty('--gem',t.color);
 details.innerHTML=`<summary>${L('Tarjeta conmemorativa','Commemorative card')}</summary><div data-jks-body></div>`;slot.append(details);
 let drawn=false,lang=UniverseI18n.language==='en'?'en':'es',busy=false;
 function mount(){if(!details.open||drawn||state.profile?.id!==owner)return;const body=details.querySelector('[data-jks-body]');body.innerHTML=`<div class="jks-id">${d.id}</div><canvas width="720" height="960" role="img" aria-label="${esc(say('Tarjeta oficial conmemorativa de la temporada','Official commemorative season card'))}"></canvas><p>${L('Recuerdo del resultado oficial. Disponible para ambos perfiles; no es una carta de gacha ni se puede vender o intercambiar.','A keepsake of the official result. Available to both profiles; not a gacha card and cannot be sold or traded.')}</p><div class="jks-controls"><label>${L('Idioma','Language')} <select data-jks-lang><option value="es" ${lang==='es'?'selected':''}>ES</option><option value="en" ${lang==='en'?'selected':''}>EN</option></select></label><button class="jks-btn primary" type="button" data-jks-download>${L('Guardar PNG','Save PNG')}</button></div><p role="status" data-jks-status></p>`;
 const canvas=body.querySelector('canvas'),btn=body.querySelector('[data-jks-download]'),status=body.querySelector('[data-jks-status]');let ready=false;
 function redraw(){try{ready=paint(canvas,d,lang);}catch(e){ready=false;console.warn('Crown keepsake',e);}btn.disabled=!ready||busy;status.textContent=ready?'':say('No se pudo dibujar la tarjeta.','Could not draw the card.');}
 body.querySelector('[data-jks-lang]').onchange=e=>{lang=e.target.value;redraw();};btn.onclick=()=>{if(!ready||busy||!details.isConnected||state.profile?.id!==owner)return;busy=true;btn.disabled=true;const filename=d.id+'-'+lang+'.png';try{canvas.toBlob(blob=>{busy=false;if(!details.isConnected||state.profile?.id!==owner)return;btn.disabled=!ready;if(!blob){status.textContent=say('No se pudo generar la imagen.','Could not generate image.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);status.textContent=say('Imagen preparada para guardar.','Image prepared for saving.');},'image/png');}catch(e){busy=false;btn.disabled=!ready;status.textContent=say('No se pudo exportar.','Could not export.');}};redraw();drawn=true;
 }
 details.ontoggle=()=>{if(details.open)mount();};
}
window.JJCrownKeepsakes={fromArchive,fromCeremony,attach};
})();
