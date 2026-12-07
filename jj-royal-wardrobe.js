'use strict';
(function royalWardrobe(){
'use strict';
const sets=[
 ['royal-dawn','Caballero y dama del alba','Dawn knight and lady',1,'#e9bd71','#242638','#162c4c','#c8a056','first-monarch'],
 ['royal-eclipse','Príncipe del eclipse y princesa lunar','Eclipse prince and moon princess',3,'#aab9ff','#24243c','#142a50','#b2c1de','royal-throne'],
 ['royal-rose','Rey de las rosas y reina de medianoche','Rose king and midnight queen',5,'#e3a4bd','#40212e','#192a49','#e7b5c7','nobility'],
 ['royal-sovereign','Emperador y emperatriz astrales','Astral emperor and empress',10,'#f6d78d','#15182b','#182b60','#f9e2a7','sovereign'],
 ['royal-twins','Estrellas gemelas','Twin stars',2,'#a9d9f0','#233c55','#24466b','#d6efff','twin-stars'],
 ['royal-dynasty','Dinastía infinita','Infinite dynasty',5,'#d4a9f8','#34234c','#2e285d','#ead2ff','eternal-dynasty']
];
// Paired couture: six separate silhouettes and contrasting palettes, without changing reward IDs.
const couture=[
 {male:'#752f43',female:'#20365d',mc:'#421d32',fc:'#111e39',ms:'#ffebc9',fs:'#d4e6f5',emblem:'sun'},
 {male:'#282044',female:'#d7e7f5',mc:'#171329',fc:'#536eb3',ms:'#c1b1ef',fs:'#789ad1',emblem:'moon'},
 {male:'#682b43',female:'#b9d9dc',mc:'#35192d',fc:'#244e68',ms:'#efb1ba',fs:'#c1a46e',emblem:'rose'},
 {male:'#151e3e',female:'#f5d9a3',mc:'#080f27',fc:'#953d54',ms:'#f4cd7c',fs:'#b66a65',emblem:'star'},
 {male:'#204d73',female:'#f6d4e5',mc:'#15364f',fc:'#865a9e',ms:'#b7e8ed',fs:'#b985bc',emblem:'twins'},
 {male:'#422653',female:'#d8e9dc',mc:'#25152e',fc:'#427768',ms:'#e5b9f6',fs:'#8abd9f',emblem:'infinity'}
];
const map=new Map(sets.map(s=>[s[0],s]));
for(const s of sets)if(!BBSkins.some(x=>x[0]===s[0]))BBSkins.push([s[0],s[1],s[2],0,s[4]]);
const illustrated=new Image();
illustrated.onload=()=>window.dispatchEvent(new Event('jj-couture-ready'));
illustrated.src='assets/jxj-couture/royals.webp';
const prior=bbCharacter;
function render(ctx,x,y,size,handle,skin,time=0,pose='idle',options={}){
 const s=map.get(skin);if(!s)return prior(ctx,x,y,size,handle,skin,time);
 const girl=handle==='julisa',tier=sets.indexOf(s),design=couture[tier],metal=girl?design.fs:design.ms,cloth=girl?design.female:design.male,trim=girl?design.fc:design.ms,hair=girl?'#754834':'#342422',ink='#252035',skinTone='#f4c6a7';
 if(illustrated.naturalWidth && (options.crown!==false || skin==='royal-twins')){
  const col=(tier*2+Number(girl))%4,row=Math.floor(tier/2);
  const h=size*1.17,w=h*.8;
  ctx.save();
  ctx.translate(x,y+size*.30+Math.sin(time/300)*size*.012);
  ctx.rotate(pose==='tease'?.045:pose==='defeat'?-.055:0);
  ctx.drawImage(illustrated,col*256,row*320,256,320,-w/2,-h-(pose==='victory'?size*.035:0),w,h);
  ctx.restore();return;
 }
 ctx.save();ctx.translate(x,y+Math.sin(time/190)*size*.017);ctx.scale(size/100,size/100);ctx.lineCap='round';ctx.lineJoin='round';
 const path=(d,fill,stroke=ink,w=1.3)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p);}};
 const oval=(a,b,rx,ry,color,stroke=null,w=1)=>{ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}};
 const line=(d,color,w=1.3)=>path(d,null,color,w);
 const gradient=(a,b,c,d)=>{const g=ctx.createLinearGradient(a,b,c,d);g.addColorStop(0,cloth);g.addColorStop(.6,cloth);g.addColorStop(1,girl?design.fc:design.mc);return g;};
 const gold=(a,b,c,d)=>{const g=ctx.createLinearGradient(a,b,c,d);g.addColorStop(0,'#fff2d4');g.addColorStop(.48,metal);g.addColorStop(1,trim);return g;};
 const gem=(a,b,r,color=metal)=>path(`M${a} ${b-r} ${a+r*.65} ${b} ${a} ${b+r} ${a-r*.65} ${b}Z`,color,'#fff2dc',.6);
 const star=(a,b,r,color=trim)=>path(`M${a} ${b-r} ${a+r*.23} ${b-r*.23} ${a+r} ${b} ${a+r*.23} ${b+r*.23} ${a} ${b+r} ${a-r*.23} ${b+r*.23} ${a-r} ${b} ${a-r*.23} ${b-r*.23}Z`,color,null);
 const rose=(a,b,r)=>{for(let i=0;i<5;i++){const ang=i*Math.PI*2/5;oval(a+Math.cos(ang)*r*.48,b+Math.sin(ang)*r*.48,r*.58,r*.58,'#d38ba9',metal,.45);}oval(a,b,r*.34,r*.34,'#ffe7cb');};
 oval(0,28,27,5,'#0004');
 if(tier===3||tier===5){ctx.save();ctx.globalAlpha=.55;const g=ctx.createRadialGradient(0,-30,3,0,-30,48);g.addColorStop(0,metal+'44');g.addColorStop(1,metal+'00');oval(0,-30,48,55,g);for(let i=0;i<7;i++){const a=i*2*Math.PI/7+time/1800;star(Math.cos(a)*43,Math.sin(a)*38-26,2.6);}ctx.restore();}
 // Layered cape with independently animated hem.
 const sway=Math.sin(time/230)*3;
 path(`M-17 -9 Q-31 -7 -33 11 L${-36+sway} 26 Q-10 32 0 22 Q17 31 ${36+sway} 26 L33 11 Q31 -7 17 -9Z`,girl?design.fc:design.mc,ink,1.5);
 line(`M-29 0 L${-32+sway} 24 Q-18 29 -8 23 M29 0 L${32+sway} 24 Q18 29 8 23`,metal,1.4);
 if(girl){path('M-17 -44 Q-31 -38 -30 -12 Q-35 8 -29 24 Q-15 29 0 8 Q15 28 29 24 Q36 9 30-16 Q30-40 17-45Z',hair,ink,1.3);line('M-24-31Q-23-9-27 18 M23-31Q24-7 27 18','#aa7754',1.2);}
 // Feet and garment silhouette; same proportions for every cosmetic.
 if(!girl){path('M-15 8H-2V26H-15Z M2 8H15V26H2Z','#202335',ink);path('M-17 24H-2L-1 29H-19Z M2 24H17L19 29H1Z','#171823',metal,.85);
 path('M-19-8 Q-11-13 0-12 Q11-13 19-8 L17 13 7 20 0 13 -7 20 -17 13Z',gradient(-20,-12,20,18),metal,1.25);
 path('M-15-7 -4 2 0 10 5 2 15-7 7-10 0-5 -7-10Z','#f3e3d1',ink,.75);path('M0-5 3-1 0 3 -3-1Z',metal,null);line('M0 3V13M-11 3-8 14M11 3 8 14',trim,.8);
 for(let i=0;i<3;i++)oval(3,3+i*4,.9,.9,metal);
 }else{
 path('M-12 21H-2V28H-15Z M2 21H12L15 28H2Z','#1d2137',metal,.8);
 path('M-12-9 Q0-13 12-9 L10 2 Q19 8 26 25 Q0 33-26 25 Q-19 8-10 2Z',gradient(-24,-10,24,27),metal,1.3);
 path('M-11-8 Q0 0 11-8 L8 1 Q0 5-8 1Z',design.fc,metal,.8);line('M-10 3 Q-15 13-19 25 M10 3Q15 13 19 25 M0 5V27',trim,.85);line('M-23 23Q0 31 23 23',metal,1.4);
 }
 // Sleeves, gloves and epaulettes.
 const wave=pose==='victory'? -8:pose==='tease'?-3:0;
 path(`M-18-8 Q-25-8-26-2L-23 ${10+wave} -17 ${12+wave} -14 0Z`,cloth,metal,1);path(`M18-8Q25-8 26-2L23 ${10+(pose==='victory'?-9:0)} 17 ${12+(pose==='victory'?-9:0)} 14 0Z`,cloth,metal,1);
 oval(-22,11+wave,3.7,4,skinTone,ink,.7);oval(22,11+(pose==='victory'?-9:0),3.7,4,skinTone,ink,.7);
 path('M-25-7Q-19-13-13-8L-15-4H-24Z M25-7Q19-13 13-8L15-4H24Z',gold(-25,-10,25,-3),ink,.7);
 path('M-16 1H16L14 5H-14Z',metal,ink,.6);gem(0,3,3,'#91a8df');
 if(tier===2){rose(girl?10:-10,-4,4);rose(-15,19,3);rose(15,19,3);}
 if(tier===1||tier===3||tier===4||tier===5){for(const a of [-13,13])star(a,15,3);if(girl){star(0,19,4);star(-8,23,2);star(8,23,2);}else{star(9,-1,3);}}
 if(tier===3||tier===5){for(let i=0;i<5;i++)gem(-16+i*8,23+(i===2?2:0),1.7);}
 // Hand-tailored ornaments and distinct silhouettes for each role.
 const crescent=(a,b,r)=>path(`M${a+r*.7} ${b-r} A${r} ${r} 0 1 0 ${a+r*.7} ${b+r} Q${a-r*.8} ${b} ${a+r*.7} ${b-r}Z`,metal,null);
 const sun=(a,b,r)=>{oval(a,b,r*.5,r*.5,metal);for(let k=0;k<8;k++){const t=k*Math.PI/4;line(`M${a+Math.cos(t)*r*.7} ${b+Math.sin(t)*r*.7}L${a+Math.cos(t)*r} ${b+Math.sin(t)*r}`,metal,.8);}};
 if(girl){
   // Contrasting layered overskirt with a ribbon at the waist.
   path('M-9 4Q-17 12-23 24Q-12 27-5 24L0 8 5 24Q12 27 23 24Q17 12 9 4Z',design.fc,metal,.65);
   path('M-2 4Q-12-3-13 4Q-13 11-2 6L-5 15 0 11 5 15 2 6Q13 11 13 4Q12-3 2 4Z',design.fc,metal,.65);
   gem(0,4,2.2,metal);
   for(const a of [-17,17]){star(a,23,2.1);if(tier===2)rose(a,20,2.8);}
   if(tier===0||tier===3)sun(0,19,5);else if(tier===1)crescent(0,19,5);else if(tier===4){star(-5,19,3);star(5,19,3);}else if(tier===5)line('M-7 19c-4-7-10 5-2 5s12-10 16-5-5 8-9 0',metal,1.2);
 }else{
   // Tailored long coat and asymmetrical military sash.
   path('M-15 8L-20 24-8 21 0 11 8 21 20 24 15 8Z',design.mc,metal,.85);
   path('M-16-7L-12-9 14 10 10 13Z',design.ms,ink,.65);
   line('M-17 15L-17 21M17 15L17 21',metal,.9);
   if(tier===0||tier===1||tier===3)crescent(10,-3,4);else if(tier===2)rose(10,-3,3.7);else if(tier===4){star(9,-4,3);star(13,0,2);}else line('M6-2c-3-5-7 3-2 3s8-6 11-3-3 5-6 0',metal,1);
 }
 // Head and characteristic hairstyles.
 oval(-22,-24,4.1,6,skinTone,ink);oval(22,-24,4.1,6,skinTone,ink);oval(0,-25,22,22,skinTone,ink,1.35);
 const blush=pose==='tease'||pose==='victory'?'#e49c95':'#ebafa2';oval(-15,-17,4,1.9,blush);oval(15,-17,4,1.9,blush);
 if(girl){
 path('M-22-28Q-26-47-12-51Q5-57 19-44Q27-35 21-24L17-33Q10-34 3-43Q-4-36-19-31L-20-17Q-25-17-25-25Z',hair,ink,1.1);
 path('M17-40Q24-30 21-13L17-8Q16-20 16-30Z',hair,ink,.8);line('M-17-43Q-8-50 1-47M4-48Q16-44 19-35','#ae7c59',1.3);
 }else{
 for(let i=0;i<10;i++){const a=-21+i*4.7,b=-42-5*Math.sin(i*1.5);oval(a,b,7.5,7.3,hair,ink,.9);line(`M${a-3} ${b-1}q5-6 8-1q1 4-3 4`,'#6f4939',.8);}
 path('M-23-33Q-24-48-11-48Q0-55 14-46Q24-43 23-31L17-36 12-33 7-38 2-34-5-39-11-35-17-37-21-29Z',hair,ink,1);
 for(let i=0;i<5;i++)line(`M${-17+i*8} -44q5-5 8 0`,'#674846',1);
 }
 if(girl){path('M17-39Q26-47 27-39Q29-32 19-36L25-28 19-30 17-36Z',design.fc,metal,.65);star(19,-38,3.4,metal);}
 const glasses=girl?'#e9e7ef':'#242631';ctx.lineWidth=2;ctx.strokeStyle=glasses;for(const a of [-19,3]){ctx.beginPath();ctx.roundRect(a,-29,16,11,4);ctx.stroke();}line('M-3-25Q0-27 3-25M-19-26-23-28M19-26 23-28',glasses,1.8);
 if(pose==='victory'){line('M-15-23q5-5 10 0M5-23q5-5 10 0','#583932',1.4);}else if(pose==='defeat'){line('M-15-22q5 3 10 0M5-22q5 3 10 0','#583932',1.4);}else{oval(-10,-23,2.5,3.5,'#53372f');oval(10,-23,2.5,3.5,'#53372f');oval(-9,-24.5,.8,.9,'#fff');oval(11,-24.5,.8,.9,'#fff');}
 line(pose==='defeat'?'M-3-12q3-4 6 0':'M-3-14q3 4 6 0','#a65b59',1.15);
 // Six unique crowns: tiara, crescent, roses, imperial rays, twin stars and infinity.
 if(options.crown!==false){
 const cy=tier===3?-59:-53;
 if(tier===1){path(`M-14 ${cy+9}Q-18 ${cy-3}-9 ${cy-9}Q-15 ${cy+3} 1 ${cy+3}Q10 ${cy+2} 14 ${cy-7}L16 ${cy+9}Z`,gold(-15,cy,15,cy+9),ink,.8);gem(0,cy+2,3,'#7f9df2');}
 else if(tier===2){path(`M-15 ${cy+8}L-18 ${cy-4} -7 ${cy+1} 0 ${cy-9} 7 ${cy+1} 18 ${cy-4} 15 ${cy+8}Z`,metal,ink,.8);for(const a of [-10,0,10])rose(a,cy+3,3);}
 else if(tier===3){path(`M-19 ${cy+7} -23 ${cy-5} -11 ${cy-1} -7 ${cy-13} 0 ${cy-5} 7 ${cy-13} 11 ${cy-1} 23 ${cy-5} 19 ${cy+7}Z`,gold(-20,cy,20,cy+7),ink,.9);for(const a of [-12,0,12])gem(a,cy+2,3,girl?'#8ab9ef':'#ba8bf3');}
 else if(tier===4){path(`M-15 ${cy+8}L-18 ${cy-2} -7 ${cy+2} 0 ${cy-7} 7 ${cy+2} 18 ${cy-2} 15 ${cy+8}Z`,metal,ink,.8);star(-7,cy,4);star(7,cy,4);}
 else if(tier===5){path(`M-18 ${cy+8}L-20 ${cy-3} -10 ${cy+2} 0 ${cy-10} 10 ${cy+2} 20 ${cy-3} 18 ${cy+8}Z`,metal,ink,.8);line(`M0 ${cy+3}c-12-12-15 10-5 5c8-4 11-12 16-5c4 8-8 10-11 0`,'#fff1fc',1.5);}
 else{path(`M-14 ${cy+8}L-17 ${cy-4} -6 ${cy+1} 0 ${cy-8} 6 ${cy+1} 17 ${cy-4} 14 ${cy+8}Z`,gold(-14,cy,14,cy+8),ink,.85);gem(0,cy+2,3.5,girl?'#a2c1ff':'#eab879');}
 }
 if(girl&&options.crown!==false){for(const a of [-10,10])gem(a,-47,1.4,design.fs);}
 ctx.restore();
}
bbCharacter=function(ctx,x,y,size,handle,skin='casual',time=0){return render(ctx,x,y,size,handle,skin,time,'idle');};
window.JJRoyalWardrobe={draw:render,requirement(id){const s=map.get(id);return s?say(s[3]+' coronas'+(sets.indexOf(s)>=4?' cada uno':''),s[3]+' crowns'+(sets.indexOf(s)>=4?' each':'')):'';}};
const style=document.createElement('style');style.textContent=`
.rw-panel{background:radial-gradient(ellipse at 80% 0%,#403157,transparent 60%),#161a30;color:#f7f2ff;border:1px solid #76658e;border-radius:20px;margin:14px 0;padding:clamp(12px,3vw,22px)}.rw-panel h2,.rw-panel h3{color:#ffe3a5;margin:.4em 0}.rw-panel p{color:#cbd3eb;line-height:1.4;font-size:.85rem}.rw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px}.rw-card{border:1px solid var(--rw);background:#24263e;border-radius:14px;padding:10px;min-width:0}.rw-stage{display:flex;background:radial-gradient(ellipse at bottom,#57517666,transparent 75%),#191b31;border-radius:10px;justify-content:center;align-items:flex-end}.rw-stage figure{margin:0;width:48%;min-width:0;text-align:center}.rw-stage figcaption{color:#f4ebdd;font-weight:600;padding-bottom:6px}.rw-stage canvas{width:100%;max-width:155px;height:auto;display:block}.rw-card.locked .rw-stage{opacity:1}.rw-card h3{font-size:1rem}.rw-btn{font:inherit;border:1px solid #8d80a8;border-radius:10px;color:#f8f4ff;background:#37304e;padding:9px 12px;min-height:42px;cursor:pointer}.rw-btn:disabled{opacity:.6;cursor:default}.rw-btn.primary{color:#201b30;background:#f1cd85;font-weight:700}.rw-row{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}.rw-row button[aria-pressed=true]{background:#f1cd85;color:#211a2c}.rw-kicker{font-size:.73rem;color:#f4d18d;letter-spacing:.1em}.rw-caption{color:#f4d18d!important}.rw-status{font-size:.77rem!important}
`;
document.head.append(style);
function mount(page){
 if(page==='shop')return;
 const main=document.getElementById('main');if(!main||main.querySelector('.rw-panel')||!state.profile)return;
 const h=state.profile.handle,owner=state.profile.id,v=state.version;if(!['jesus','julisa'].includes(h))return;
 const slot=page==='shop'?main.querySelector('#wardrobe-grid'):page==='games'?main.querySelector('.cv-panel'):main.querySelector('#profile-panel-warehouse .cv-panel');if(!slot)return;
 const panel=document.createElement('section');panel.className='rw-panel';panel.innerHTML=`<div class="rw-kicker">♛ J × J · ${bi('Alta costura real','Royal couture')}</div><h2>${bi('Vestuario de la realeza','Royal wardrobe')}</h2><p>${bi('Seis colecciones, dos personajes por colección. Reclama el medallón correspondiente para recibir el atuendo sin gastar monedas.','Six collections, two characters in each. Claim the corresponding medallion to receive the outfit without spending coins.')}</p><div class="rw-row">${[['idle','Reposo','Idle'],['victory','Victoria','Victory'],['defeat','Derrota','Defeat'],['tease','Coqueteo','Tease']].map(([id,es,en])=>`<button class="rw-btn" data-rw-pose="${id}" aria-pressed="${id==='idle'}">${bi(es,en)}</button>`).join('')}</div><p class="rw-status" data-rw-status role="status">${bi('Cargando armario…','Loading wardrobe…')}</p><div class="rw-grid" data-rw-grid></div><div class="rw-row"><button class="rw-btn" data-rw-refresh>${bi('Actualizar armario','Refresh wardrobe')}</button>${page==='shop'&&sectionAllowed('games')?`<button class="rw-btn" data-rw-vault>${bi('Ir a la cámara real','Go to reward vault')}</button>`:''}</div>`;
 if(page==='shop')slot.before(panel);else slot.after(panel);
 let data=null,pose='idle',active=true,busy=false,raf=0;
 const valid=()=>active&&panel.isConnected&&state.profile?.id===owner&&state.version===v&&state.page===page,q=s=>panel.querySelector(s);
 const descriptors=[['Jesús lleva vino y marfil. Julie, azul marino y plata.','Jesús wears burgundy and ivory. Julie wears navy and silver.'],['Violeta oscuro y plata celeste: eclipse y luna.','Dark violet and sky silver: eclipse and moon.'],['Vino y turquesa: rosas y bordados de medianoche.','Burgundy and teal: roses and midnight embroidery.'],['Azul imperial y champán: filigrana y estrellas doradas.','Imperial blue and champagne: filigree and golden stars.'],['Azul océano y rosa aurora: dos estrellas distintas.','Ocean blue and aurora pink: two distinct stars.'],['Ciruela y jade: dos mitades del infinito.','Plum and jade: two halves of infinity.']];
 function paint(){if(!valid()||!data)return;q('[data-rw-grid]').innerHTML=sets.map((s,i)=>{const owned=data.owned.includes(s[0]),equipped=data.equipped===s[0];return `<article class="rw-card ${owned?'':'locked'}" style="--rw:${s[4]}"><div class="rw-stage">${['jesus','julisa'].map(a=>`<figure><canvas width="180" height="200" data-rw-skin="${s[0]}" data-rw-handle="${a}" aria-hidden="true"></canvas><figcaption>${a==='jesus'?'Jesús':'Julie'}</figcaption></figure>`).join('')}</div><h3>${bi(s[1],s[2])}</h3><p>${bi(...descriptors[i])}</p><p class="rw-caption">♛ ${s[3]} ${i>=4?bi('coronas cada uno','crowns each'):bi('coronas','crowns')}</p><button class="rw-btn ${owned&&!equipped?'primary':''}" data-rw-equip="${s[0]}" ${!owned||equipped||state.demo||busy?'disabled':''}>${equipped?bi('Equipada','Equipped'):owned?bi('Equipar','Equip'):bi('Reclama el medallón','Claim the medallion')}</button></article>`;}).join('');panel.querySelectorAll('[data-rw-equip]').forEach(b=>b.onclick=()=>equip(b.dataset.rwEquip));draw(0);}
 function draw(t){for(const c of panel.querySelectorAll('canvas[data-rw-skin]')){const ctx=c.getContext('2d');if(!ctx)continue;ctx.clearRect(0,0,c.width,c.height);render(ctx,90,145,145,c.dataset.rwHandle,c.dataset.rwSkin,t,pose);}}
 function frame(t){if(!valid())return;if(!document.hidden&&panel.getBoundingClientRect().bottom>0&&panel.getBoundingClientRect().top<window.innerHeight)draw(t);raf=requestAnimationFrame(frame);}
 async function refresh(){if(!valid()||busy)return;busy=true;q('[data-rw-refresh]').disabled=true;try{const d=await JJWardrobe.read();if(!valid())return;if(!Array.isArray(d?.owned))throw Error('Invalid wardrobe');data=d;q('[data-rw-status]').textContent=say('Armario sincronizado.','Wardrobe synced.');}catch(e){if(valid())q('[data-rw-status]').textContent=say('No se pudo sincronizar.','Could not sync.');}finally{busy=false;if(valid()){q('[data-rw-refresh]').disabled=false;paint();}}}
 async function equip(id){if(!valid()||busy||state.demo||!data?.owned.includes(id)||!map.has(id))return;busy=true;paint();try{const d=await JJWardrobe.equip(id);if(valid()&&d?.equipped===id){data=d;toast(say('¡Atuendo real equipado!','Royal outfit equipped!'));}}catch(e){if(valid())toast(say('No se pudo equipar.','Could not equip.'));}finally{busy=false;if(valid())paint();}}
 panel.querySelectorAll('[data-rw-pose]').forEach(b=>b.onclick=()=>{pose=b.dataset.rwPose;panel.querySelectorAll('[data-rw-pose]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw(0);});q('[data-rw-refresh]').onclick=refresh;q('[data-rw-vault]')?.addEventListener('click',()=>navigate('games'));
 const redraw=()=>{if(valid())draw(0);};window.addEventListener('jj-couture-ready',redraw);const updated=()=>{if(valid()&&!busy)refresh();};window.addEventListener('jj-royal-claimed',updated);window.addEventListener('jj-wardrobe-changed',updated);JJ.cleanups.push(()=>{active=false;window.removeEventListener('jj-couture-ready',redraw);cancelAnimationFrame(raf);window.removeEventListener('jj-royal-claimed',updated);window.removeEventListener('jj-wardrobe-changed',updated);});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(frame);refresh();
}
const prev=navigate;let request=0;navigate=async function(page){const n=++request;await prev(page);if(n===request&&state.profile&&['games','puzzles','profile','shop'].includes(page)&&['games','profile','shop'].includes(state.page))try{mount(state.page);}catch(e){console.warn('Royal wardrobe',e);}};
})();
