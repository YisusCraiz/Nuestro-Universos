(()=>{
'use strict';
const L=(a,b)=>document.documentElement.lang.startsWith('en')?b:a;
const el=(tag,cls='',title='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=title;return x};
const btn=(t,fn)=>{const b=el('button','j27btn',t);b.type='button';b.onclick=fn;return b};
const key=k=>'jxj27:'+state.profile.id+':'+k;
function read(k,d=[]){try{return JSON.parse(localStorage.getItem(key(k)))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(key(k),JSON.stringify(v))}catch{toast(L('No se pudo guardar en este dispositivo','Could not save on this device'))}}
function diary(title,draw){
 const box=el('dialog','j27diary'),body=el('section');box.setAttribute('aria-label',title);
 box.append(btn('×',()=>box.close()),el('h2','',title),body);box.onclose=()=>box.remove();box.firstChild.setAttribute("aria-label",L("Cerrar","Close"));document.body.append(box);draw(body);box.showModal()
}
const plans=()=>[
 ['01',L('Vainilla','Vanilla'),L('Dos cucharadas de helado y una confesión dulce por turno.','Two scoops and one sweet confession each.')],
 ['02',L('Canela','Cinnamon'),L('Pon una cumbia. Julie dirige el primer minuto y Jesús el segundo.','Play a cumbia. Julie leads minute one and Jesús minute two.')],
 ['03',L('Caramelo','Caramel'),L('Como en el cine. Elijan un tráiler cada uno y voten por la película.','Like our movie date. Pick a trailer each and vote for a movie.')],
 ['04',L('Cereza','Cherry'),L('Dibujen su pizza ideal en 60 segundos. ¿Quién le puso más pepperoni?','Draw your perfect pizza in 60 seconds. Who added more pepperoni?')],
 ['05',L('Menta','Mint'),L('“No no no”. Imiten una frase del otro hasta que alguien se ría.','“No no no.” Imitate each other until one of you laughs.')],
 ['06',L('Chocolate','Chocolate'),L('Vuelvan a Halloween. ¿Qué pensó cada uno antes del beso?','Back to Halloween. What were you thinking before the kiss?')],
 ['07',L('Café','Coffee'),L('Dibujen una cita en Japón en una servilleta y enséñenla a la vez.','Sketch a date in Japan on a napkin and reveal together.')],
 ['08',L('Miel','Honey'),L('Cinco minutos más de llamada. Digan algo que les gustaría repetir el próximo día 11.','Five more minutes on the call. What would you repeat on the next 11th?')]];
function candy27(p){
 const list=plans(),wheel=el('div','j27wheel'),result=el('article'),tip=el('p'),saved=el('p');
 result.setAttribute('aria-live','polite');
 for(let i=0;i<8;i++){const n=el('b','',list[i][0]);n.style.transform='rotate('+i*45+'deg) translateY(-96px)';wheel.append(n)}
 let angle=0,current;
 function show(i){current=i;result.replaceChildren(el('h3','',list[i].slice(0,2).join(' · ')),el('p','',list[i][2]),...(canPlan()?[btn(L('Añadir al calendario','Add to calendar'),()=>plan(list[i][1],list[i][2]))]:[]))}
 const spin=btn(L('Girar','Spin'),()=>{
 let bag=read('bag');if(!bag.length)bag=list.map((_,i)=>i);
 let i=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
 if(i===current&&bag.length){bag.push(i);i=bag.shift()}
 save('bag',bag);save('sweetHistory',[i,...read('sweetHistory')].slice(0,8));save('last',i);spin.disabled=true;angle+=1440+((360-i*45-angle%360)%360);wheel.style.transform='rotate('+angle+'deg)';
 result.replaceChildren();setTimeout(()=>{spin.disabled=false;show(i);track();tip.textContent=L('Sin repetir · quedan ','No repeats · left ')+bag.length},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1650)
 });
 const tracker=el('div','flavors11');tracker.setAttribute('aria-label',L('Sabores restantes','Flavors left'));
 function track(){const bag=read('bag',list.map((_,i)=>i));tracker.replaceChildren(...list.map(([id,t],i)=>el('span',bag.includes(i)?'':'tasted11',id+' '+t)))}
 track();
 const last=read('last',null);if(last!==null){show(last);angle=360-last*45;wheel.style.transform='rotate('+angle+'deg)'}
 p.classList.add('j27sweet');p.append(el('div','',L('▼ Elige el destino','▼ Let fate decide')),wheel,spin,tip,result,tracker,btn(L('Últimos dulces','Recent sweets'),()=>diary(L('Últimos dulces','Recent sweets'),d=>{const past=read('sweetHistory');if(!past.length)d.textContent=L('Gira para empezar','Spin to begin');for(const i of past)d.append(el('h3','',list[i][1]),el('p','',list[i][2]))})))
}
function canPlan(){return document.documentElement.classList.contains('ensayo27')||typeof sectionAllowed==='function'&&sectionAllowed('calendar')}
function plan(title,body){
 if(!canPlan())return;
 sharedForm('date',null,dateKey(new Date()));
 const f=document.querySelector('#shared-form');f.elements.title.value=title.slice(0,120);f.elements.body.value=body.slice(0,3000)
}
function calendar(p){
 const month=el('input');month.type='month';month.value=dateKey(LIFE.month).slice(0,7);month.setAttribute('aria-label',L('Ir al mes','Go to month'));
 function go(d){LIFE.day=dateKey(d);LIFE.month=new Date(d.getFullYear(),d.getMonth(),1);navigate('calendar')}
 month.onchange=()=>{if(month.value)go(new Date(month.value+'-01T12:00'))};
 const now=new Date();now.setHours(0,0,0,0);const next=new Date(now.getFullYear(),now.getMonth()+(now.getDate()>11?1:0),11);
 const gap=Math.round((next-now)/86400000);
 p.append(el('p','',gap?L('Faltan '+gap+' días para el próximo 11.',gap+' days until the next 11th.'):L('Hoy es nuestro día 11.','Today is our 11th.')),btn(L('Cita sorpresa del 11','Surprise date on the 11th'),()=>{
 const item=plans()[next.getMonth()%8];sharedForm('date',null,dateKey(next));const f=document.querySelector('#shared-form');f.elements.title.value='J×J · '+item[1];f.elements.body.value=item[2]
 }),month,btn(L('Nuestro día 11','Our 11th')+' · '+dateKey(next),()=>go(next)),btn(L('Planear cita','Plan a date'),()=>sharedForm('date',null,dateKey(next))));
 const queue=[];
 for(let i=0;i<=366;i++){
  const d=new Date(now);d.setDate(d.getDate()+i);
  const key=dateKey(d);
  for(const r of LIFE.dates.filter(item=>dateMatches(item,key)))queue.push({d,key,title:r.title,visit:/^(✈|Visita|Visit )/i.test(r.title)});
 }
 const nextTrip=queue.find(x=>x.visit);
 const box=el('div','trip27'),watch=el('strong'),heart=el('small');
 box.append(el('small','',L('PRÓXIMA VISITA','NEXT VISIT')),el('h3','',nextTrip?.title||L('¿Cuándo nos vemos?','When will we meet?')),watch,heart);
 const update=()=>{
 const clock=new Date(),date=new Date(clock.getFullYear(),clock.getMonth()+(clock.getDate()>11?1:0),11);
 const left=d=>{const n=Math.ceil((d-clock)/1000);return n<=0?L('Hoy','Today'):Math.floor(n/86400)+'d '+[n/3600%24,n/60%60,n%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')};
 watch.textContent=nextTrip?left(nextTrip.d):'';heart.textContent=L('Nuestro próximo 11 · ','Our next 11th · ')+left(date)
 };
 update();const pulse=setInterval(()=>{if(!box.isConnected)clearInterval(pulse);else if(!document.hidden)update()},1000);
 box.append(btn(L('Planear visita','Plan visit'),()=>{sharedForm('date',null,LIFE.day||dateKey(now));const f=document.querySelector('#shared-form');f.elements.title.value=L('✈ Visita de Julie y Jesús','✈ Julie and Jesús meet');f.elements.body.value=L('Lugar · \nHora · \nNuestro plan · ','Place · \nTime · \nOur plan · ')}));
 if(nextTrip)box.append(btn(nextTrip.key,()=>go(nextTrip.d)));
 p.append(box);
 const strip=el('div','annivStrip');
 for(let i=0;i<4;i++){const d=new Date(next.getFullYear(),next.getMonth()+i,11),months=(d.getFullYear()-2026)*12+d.getMonth()-9;
 strip.append(btn('♡ '+d.toLocaleDateString(document.documentElement.lang,{day:'numeric',month:'short'})+' · '+months+L(' meses',' months'),()=>go(d)))}
 p.append(strip);
 for(const day of document.querySelectorAll('#main [data-day]')){
 const key=day.dataset.day;
 if(!key||key.length!==10)continue;
 const item=queue.find(x=>x.key===key);
 const symbol=key.endsWith('-11')?'♡':item?.visit?'✈':item?'✦':'';
 if(symbol){day.dataset.symbol=symbol;day.title=item?.title||L('Nuestro aniversario','Our anniversary')}
 }
 const dates=el('div','j27row');p.append(dates);
 for(let i=0;i<=366&&dates.children.length<5;i++){
 const d=new Date(now);d.setDate(d.getDate()+i);
 for(const r of LIFE.dates.filter(r=>dateMatches(r,dateKey(d))))dates.append(btn(dateKey(d)+' · '+r.title,()=>go(d)))
 }
 if(!dates.children.length)dates.textContent=L('Tu próxima cita empieza aquí.','Your next date starts here.');
}
const rehearsal=document.documentElement.classList.contains('ensayo27');
function studio(p,m){
 const items=rehearsal?[['casual','Clásico','Classic'],['gala','Gala','Gala']]:BBSkins;
 const box=el('section','studio27'),scene=el('div','room27'),panel=el('div','controls27'),note=el('p'),mood=el('strong'),pet=el('img');
 const prefs=read('room',{}),fields={};
 function pick(id,title,options){
 const label=el('label','',title),s=el('select');fields[id]=s;
 for(const [key,a,b] of options)s.add(new Option(L(a,b||a),key));
 if([...s.options].some(o=>o.value===prefs[id]))s.value=prefs[id];
 s.onchange=draw;label.append(s);panel.append(label);return s}
 const a=pick('a','Jesús',items),b=pick('b','Julie',items);
 const bg=pick('bg',L('Habitación','Room'),[['sky','Cielo de Julie','Julie’s sky'],['wine','Café de Jesús','Jesús’ café'],['rose','Atardecer','Sunset']]);
 const friend=pick('pet',L('Mascota','Pet'),UniversePets.map(v=>[v.id,v.es,v.en]));
 const pair=['jesus','julisa'].map(()=>{const c=el('canvas');c.width=220;c.height=260;scene.append(c);return c});
 scene.append(pet);let seq=0;
 function draw(){
 msg.textContent='';const t=++seq;scene.dataset.bg=bg.value;
 [a,b].forEach((s,i)=>{const c=pair[i];if(!rehearsal)JJWardrobe.draw(c,i?'julisa':'jesus',s.value);
 else{const img=new Image(),g=s.value==='gala';img.onload=()=>{if(seq!==t)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,220,260);ctx.drawImage(img,g?(2+i)*256:285*i,0,g?256:285,g?320:321,0,0,220,260)};img.src=g?pics.royals:pics['duo.png']}});
 const f=UniversePets.find(x=>x.id===friend.value);pet.src=f.art||'assets/pets/'+f.id+'-v1.png';pet.alt=L(f.es,f.en||f.es);
 const base=Math.max(1,Math.round((f.price??(f.id==='cat'?60:80))*100/30)/100);
 note.textContent=L('Estimación de nivel 1 · ','Level 1 estimate · ')+base+' JJ/h '+L('en línea · ','online · ')+(base/4).toFixed(2)+' JJ/h '+L('sin conexión','offline');
 mood.textContent=pet.alt+' · '+(f.family==='aquatic'||f.id.includes('shark')?L('Explorando','Exploring'):L('Con sueño','Sleepy'));pet.dataset.play='no'
 }
 const msg=el('small');
 box.append(el('h3','',L('Nuestro probador','Our fitting room')),el('small','',L('Vista previa sin compras ni cambios de equipo.','Preview only. No purchases or equipment changes.')),scene,panel,mood,note,
 btn(L('Combinar','Match'),()=>{b.value=a.value;draw()}),btn(L('Intercambiar','Swap'),()=>{const v=a.value;a.value=b.value;b.value=v;draw()}),
 btn(L('Jugar con la mascota','Play with pet'),()=>{pet.dataset.play=pet.dataset.play==='yes'?'no':'yes';mood.textContent=pet.alt+' · '+(pet.dataset.play==='yes'?L('¡A jugar!','Playtime!'):L('Descansando','Resting'))}),
 btn(L('Guardar habitación local','Save room locally'),()=>{save('room',Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])));msg.textContent=L('Guardado en este dispositivo','Saved on this device')}),msg);
 p.append(box);draw();
 async function equipped(){
 const version=seq;
 try{
 const rows=rehearsal?[{handle:'jesus',skin:'casual',mine:true,pet:'cat'},{handle:'julisa',skin:'gala'}]:await rpc('jxj_profiles27',{});
 if(!box.isConnected||version!==seq)return;
 for(const row of rows){
 if(items.some(y=>y[0]===row.skin))(row.handle==='jesus'?a:b).value=row.skin;
 if(row.mine&&UniversePets.some(x=>x.id===row.pet))friend.value=row.pet
 }
 draw()
 }catch{msg.textContent=L('No se pudieron leer los atuendos.','Could not load outfits.')}
 }
 box.append(btn(L('Ver lo que llevamos puesto','View equipped outfits'),equipped));
 if(!prefs.a&&!prefs.b)equipped();
}
const mockDreams=new Map();
function future(p,m){
 const rows=[...m.querySelectorAll('.goal')],me=state.profile.handle;
 const board=el('section','dreams27'),list=el('div','tiles27'),map=el('div','route27');
 board.append(el('h3','',L('Nuestro futuro','Our future')),el('small','',L('Al llegar los dos al 100 % ganan una medalla. El cierre de la meta es manual.','Reach 100% together to earn a medal. Mark the goal complete separately.')),map,list);p.append(board);
 const status11=el('div','status11');
 const update11=()=>{const n=rows.filter(r=>r.classList.contains('complete')).length;status11.textContent='✧  '+n+' / '+rows.length+'  '+L('metas cumplidas','goals completed');status11.style.setProperty('--complete',(100*n/(rows.length||1))+'%')};
 update11();board.insertBefore(status11,map);
 const places=new Map(),pending=new Map();
 const lazy=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){lazy.unobserve(entry.target);pending.get(entry.target)?.();pending.delete(entry.target)}
 },{rootMargin:'300px'}):null;
 JJ.cleanups.push(()=>{lazy?.disconnect();pending.clear()});
 function route(){map.replaceChildren();for(const [id,name] of places){if(!name)continue;
 const link=el('a','', '⌖ '+name+' ↗');link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name);link.target='_blank';link.rel='noopener noreferrer';map.append(link)}}
 for(const r of rows){
 const g=r.querySelector('[data-check-goal]')?.dataset.checkGoal;if(!g)continue;
 const tile=el('article'),title=r.querySelector('h3').textContent;list.append(tile);
 async function sync(op='read',v=0,changes={}){
 if(!rehearsal)return rpc('jxj_future27',{g,op,v,changes});
 const d=mockDreams.get(g)||{today:dateKey(new Date()),rev:0};
 if(op==='save'){Object.assign(d,changes,{[me]:changes.value,rev:v+1});d.medal=d.medal||d.jesus===100&&d.julisa===100;mockDreams.set(g,d)}
 return {...d,letter:d.opens<=d.today?d.letter:null}
 }
 async function loadTile(){
 tile.textContent=title+' …';
 try{paint(await sync())}catch{tile.replaceChildren(el('p','',title),btn(L('Reintentar','Retry'),loadTile))}
 }
 function paint(d){
 const a=d.jesus||0,b=d.julisa||0,avg=(a+b)/2;
 places.set(g,d.place);route();tile.replaceChildren(el('h4','',(d.medal?'★ ':'')+title));
 const photo=el('img');photo.alt=title;photo.hidden=!d.photo;if(d.photo)photo.src=d.photo;
 const bar=el('progress');bar.max=100;bar.value=avg;
 tile.append(photo,el('strong','',avg+'% · J×J'),bar,el('p','','Jesús '+a+'% · Julie '+b+'%'));
 const editor=el('details');editor.append(el('summary','',L('Editar sueño','Edit dream')));
 function field(label,type,val=''){const wrap=el('label','',label),input=el('input');input.type=type;input.value=val;wrap.append(input);editor.append(wrap);return input}
 const val=field(L('Mi avance','My progress'),'range',d[me]||0),amount=el('output','',val.value+'%');val.oninput=()=>amount.textContent=val.value+'%';editor.append(amount);
 const place=field(L('Destino · abrir en Maps','Destination · open in Maps'),'text',d.place||'');place.maxLength=90;
 const file=field(L('Foto compartida','Shared photo'),'file');file.accept='image/jpeg,image/png,image/webp';
 let image,reading=false;
 const status=el('p');status.role='status';
 file.onchange=async()=>{const f=file.files[0];if(!f)return;reading=true;status.textContent='…';
 try{if(f.size>12582912)throw Error();const im=await createImageBitmap(f),c=el('canvas'),scale=Math.min(1,560/Math.max(im.width,im.height));c.width=Math.max(1,im.width*scale);c.height=Math.max(1,im.height*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();const url=c.toDataURL('image/jpeg',.72);if(url.length>160000)throw Error();image=url;photo.src=url;photo.hidden=false;status.textContent=''}catch{status.textContent=L('Prueba otra foto más pequeña.','Try a smaller photo.')}finally{reading=false}};
 editor.append(btn(L('Quitar foto','Remove photo'),()=>{image=null;photo.hidden=true;file.value=''}));
 let date,letter;
 if(d.opens){tile.append(el('p','',L('Cápsula · ','Capsule · ')+d.opens));if(d.letter)tile.append(btn(L('Abrir cápsula','Open capsule'),()=>diary(title,x=>x.append(el('p','j27read',d.letter)))))}
 else{date=field(L('Abrir cápsula el día','Open capsule on'),'date');const next=new Date(d.today+'T12:00');next.setDate(next.getDate()+1);date.min=dateKey(next);
 letter=el('textarea');letter.maxLength=1200;letter.placeholder=L('Mensaje opcional · una cápsula por meta, sin edición al sellar','Optional message · one capsule per goal, sealed permanently');editor.append(letter)}
 const send=btn(L('Guardar avance','Save progress'),async()=>{
 if(reading||send.disabled)return;
 const changes={place:place.value.trim(),value:+val.value};if(image!==undefined)changes.photo=image;
 if(letter&&(letter.value.trim()||date.value)){if(!letter.value.trim()||!date.value||date.value<=d.today){status.textContent=L('Escribe el mensaje y elige una fecha futura.','Enter a message and a future date.');return}
 if(!confirm(L('¿Sellar la cápsula hasta ','Seal capsule until ')+date.value+'?'))return;Object.assign(changes,{letter:letter.value.trim(),opens:date.value})}
 send.disabled=true;try{paint(await sync('save',d.rev||0,changes))}catch{status.textContent=L('No se guardó. Revisa los cambios antes de recargar.','Save failed. Review edits before reloading.');send.disabled=false}
 });
 send.classList.add('primary27');editor.append(send,status);const refresh=btn(L('Actualizar','Refresh'),loadTile);editor.ontoggle=()=>refresh.hidden=editor.open;
 tile.append(editor,refresh);
 if(rehearsal)tile.append(btn('Simular avance de Julie',()=>{mockDreams.set(g,{...(mockDreams.get(g)||d),julisa:100,medal:a===100});loadTile()}))
 }
 if(lazy){tile.textContent=title;pending.set(tile,loadTile);lazy.observe(tile)}else loadTile()
 }
}

function goals(p,m){
 future(p,m);
 const rows=[...m.querySelectorAll('.goal')],progress=el('progress');progress.max=rows.length||1;progress.value=rows.filter(x=>x.classList.contains('complete')).length;
 p.append(progress);
 for(const [value,label] of [['all',L('Todas','All')],['open',L('En curso','In progress')],['done',L('Cumplidas','Done')]])p.append(btn(label,()=>rows.forEach(r=>r.hidden=value!=='all'&&r.classList.contains('complete')!==(value==='done'))));
 for(const title of [L('Japón para dos','Japan for two'),L('Una receta por mes','One recipe a month'),L('Nuestro próximo baile','Our next dance')])p.append(btn('+ '+title,()=>{
 sharedForm('goal');const f=document.querySelector('#shared-form');f.elements.title.value=title;f.elements.body.value=L('Primer paso → \nJesús → \nJulie → \nFecha ideal → ','First step → \nJesús → \nJulie → \nTarget date → ')
 }));
 for(const r of rows){const t=r.querySelector('h3').textContent;
 const k='steps:'+(r.querySelector('[data-check-goal]')?.dataset.checkGoal||t);
 const steps=el('details'),summary=el('summary'),items=el('div'),input=el('input');input.maxLength=120;input.placeholder=L('Siguiente paso','Next step');
 const tasks=read(k);
 function draw(){items.replaceChildren();summary.textContent=L('Mis pasos locales','My local steps')+' · '+tasks.filter(x=>x.done).length+'/'+tasks.length;
 tasks.forEach((x,i)=>{const line=el('div','j27row');line.append(btn((x.done?'✓ ':'○ ')+x.t,()=>{x.done=!x.done;save(k,tasks);draw()}),btn('×',()=>{tasks.splice(i,1);save(k,tasks);draw()}));items.append(line)})}
 steps.append(summary,items,input,btn('+',()=>{if(input.value.trim()){tasks.push({t:input.value.trim(),done:false});input.value='';save(k,tasks);draw()}}));draw();r.querySelector('div').append(steps);
 if(canPlan())r.querySelector('div').append(btn(L('Agendar un paso','Schedule a step'),()=>plan(t,r.querySelector('p').textContent)))}
}
function memories(p,m){
 const q=el('input'),month=el('input'),list=[...m.querySelectorAll('.media-card')],count=el('small');q.placeholder=L('Buscar en recuerdos','Search memories');month.type='month';month.setAttribute('aria-label',L('Mes','Month'));
 let only=false;
 const cards=list.map(c=>{const id=c.querySelector('[data-post-text],[data-open-post],[data-request-post]')?.dataset;const post=CONTENT.posts.get(id?.postText||id?.openPost||id?.requestPost);if(!post)return null;
 const fav=btn('',()=>{save('star'+post.id,!read('star'+post.id,false));filter()});
 c.append(fav);if(canPlan())c.append(btn(L('Repetir cita','Repeat date'),()=>plan(post.title,post.body||'')));return {c,post,fav}}).filter(Boolean);
 const timeline=el('details','scrap27'),contents=el('div');timeline.append(el('summary','',L('Línea del tiempo','Timeline')),contents);p.append(timeline);
 function buildTimeline(){
 contents.replaceChildren();let previous='';
 for(const {post,c} of cards.filter(v=>!v.c.hidden).sort((a,b)=>new Date(b.post.created_at)-new Date(a.post.created_at))){
 const d=new Date(post.created_at),month=d.toLocaleDateString(document.documentElement.lang,{month:'long',year:'numeric'});
 if(month!==previous){contents.append(el('h3','',month));previous=month}
 const entry=btn(d.getDate()+' · '+post.title+(post.memory_song_id||post.spotify_track?' ♫':''),()=>openPost(post));const pic=c.querySelector('img');if(pic){const snap=el('img','snap11');snap.src=pic.currentSrc||pic.src;snap.alt='';snap.loading='lazy';entry.prepend(snap)}contents.append(entry)
 }
 if(!previous)contents.append(el('p','',L('Sin recuerdos con estos filtros.','No memories match these filters.')))
 }
 for(const {post,c} of cards){
 c.querySelector('time.stamp27')?.remove();c.classList.add('polaroid27');const time=el('time','stamp27',new Date(post.created_at).toLocaleDateString(document.documentElement.lang,{dateStyle:'medium'}));c.prepend(time);
 if(post.memory_song_id||post.spotify_track)c.append(btn(L('♫ Abrir con música','♫ Open with music'),()=>openPost(post)))
 }
 function filter(){let n=0;for(const {c,post,fav} of cards){
 const star=read('star'+post.id,false);fav.textContent=star?'★':'☆';fav.setAttribute('aria-label',L('Favorito local','Local favorite'));fav.setAttribute('aria-pressed',star);
 c.hidden=only&&!star||!!month.value&&dateKey(new Date(post.created_at)).slice(0,7)!==month.value||![post.title,post.body].join(' ').toLowerCase().includes(q.value.toLowerCase());if(!c.hidden)n++}
 count.textContent=n+' / '+cards.length;buildTimeline()}
 q.oninput=month.oninput=filter;
 p.append(btn(L('Revivir momentos','Relive moments'),()=>{
 const visible=cards.filter(x=>!x.c.hidden).sort((a,b)=>new Date(a.post.created_at)-new Date(b.post.created_at));if(!visible.length)return;
 diary(L('Nuestro recorrido','Our timeline'),d=>{let i=0;const slide=()=>{const {c,post}=visible[i];d.replaceChildren(el('small','',(i+1)+' / '+visible.length+' · '+dateKey(new Date(post.created_at))),el('h3','',post.title));const image=c.querySelector('img');if(image)d.append(image.cloneNode());if(post.memory_song_id||post.spotify_track)d.append(btn(L('♫ Escuchar','♫ Listen'),()=>{d.closest('dialog').close();openPost(post)}));d.append(el('p','',post.body||''),btn('←',()=>{i=(i+visible.length-1)%visible.length;slide()}),btn('→',()=>{i=(i+1)%visible.length;slide()}))};slide()})
 }),q,month,btn(L('★ Favoritos locales','★ Local favorites'),e=>{only=!only;e.currentTarget.setAttribute('aria-pressed',only);filter()}),btn(L('Mostrar todo','Show all'),()=>{only=false;q.value=month.value='';p.querySelector('button').setAttribute('aria-pressed','false');filter()}),count);filter()
}
function shop(p,m){
 const query=el('input'),preview=el('div','j27fit'),counter=el('small');
 query.placeholder=L('Buscar atuendo o mascota','Search outfits or pets');
 let fav=false;
 function refresh(){
 let n=0;
 for(const card of m.querySelectorAll('#wardrobe-grid .bb-card,.pet-catalog article')){
 const id=card.querySelector('[data-wardrobe-item]')?.dataset.wardrobeItem,pet=card.querySelector('img'),k='closet:'+(id||pet?.getAttribute('src'));
 if(!card.querySelector('.j27btn')){
 card.append(btn('☆',()=>{save(k,!read(k,false));refresh()}));
 if(id)card.append(btn(L('Ver compañero','See companion'),()=>{
 const match=UniversePets.find(x=>x.skin===id);preview.replaceChildren();
 const canvas=card.querySelector('canvas');if(canvas){const c=el('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d').drawImage(canvas,0,0);preview.append(c)}
 if(match){const pic=el('img');pic.src=match.art||'assets/pets/'+match.id+'-v1.png';pic.alt=L(match.es,match.en);preview.append(pic,el('b','',pic.alt))}
 else preview.append(el('p','',L('Sin mascota vinculada','No matching pet')));
 preview.append(btn(L('Guardar combinación local','Save local look'),()=>{save('outfit',id);preview.append(el('small','',L('Guardado','Saved')))}));
 preview.scrollIntoView({block:'nearest'})
 }))
 }
 const b=card.querySelector('.j27btn'),star=read(k,false);b.textContent=star?'★':'☆';b.setAttribute('aria-label',L('Favorito local','Local favorite'));b.setAttribute('aria-pressed',star);
 card.hidden=fav&&!star||!card.textContent.toLowerCase().includes(query.value.toLowerCase());if(!card.hidden)n++
 }
 counter.textContent=L('Visibles · ','Visible · ')+n
 }
 query.oninput=refresh;
 studio(p,m);
 p.append(btn(L('Mi combinación','My look'),()=>{const id=read('outfit','');const b=[...m.querySelectorAll('[data-wardrobe-item]')].find(x=>x.dataset.wardrobeItem===id);if(b)b.closest('.bb-card').querySelectorAll('.j27btn')[1]?.click();else preview.textContent=L('Elige Ver compañero y guarda la combinación.','Select See companion and save your look.')}),query,btn(L('★ Mis favoritos locales','★ My local favorites'),e=>{fav=!fav;e.currentTarget.setAttribute('aria-pressed',fav);refresh()}),btn(L('Mascotas','Pets'),()=>{m.querySelector('#shop-pets-tab')?.click();m.querySelector('#pet-shop')?.scrollIntoView()}),counter,preview);
 refresh();let obs=new MutationObserver(()=>{if(!p.isConnected)return;refresh()});
 for(const node of m.querySelectorAll('#wardrobe-grid,.pet-catalog,#pet-shop'))obs.observe(node,{childList:true});
 JJ.cleanups.push(()=>obs.disconnect())
}
function casino(p,m){
 const report=el('p'),history=el('div','j27row'),games=['slots','roulette','poker','horse'],names=[L('Tragamonedas','Slots'),L('Ruleta','Roulette'),L('Póker','Poker'),L('Caballos','Horses')];
 let trials=0,hits=0;
 const meter=el('progress'),score=el('p');meter.max=5;meter.value=0;
 p.append(el('div','j27eyebrow',L('RETO DE PRÁCTICA · 5 TURNOS','PRACTICE · 5 TURNS')),meter,score);
 function render(){
 const rows=read('rounds'),modes=new Set(rows.map(r=>r.game));
 report.textContent=L('Pasaporte local · ','Local passport · ')+modes.size+'/4 · '+L('Últimas partidas','Recent games')+' · '+rows.reduce((a,r)=>a+r.net,0)+' JXJ';
 history.replaceChildren(...rows.slice(0,6).map(r=>el('small','',names[games.indexOf(r.game)]+' '+(r.net>0?'+':'')+r.net)));
 }
 p.append(report,history);
 games.forEach((g,i)=>p.append(btn(names[i],()=>{m.querySelector('[data-casino-mode="'+g+'"]')?.click();m.querySelector('#casino-game')?.scrollIntoView({block:'nearest'})})));
 const practice=el('details');practice.append(el('summary','',L('Ruleta de práctica · 5 turnos','Practice roulette · 5 turns')));practice.append(p.querySelector('.j27eyebrow'),meter,score);p.append(practice);const trial=el('p');practice.append(el('h3','',L('Ensayo · sin monedas','Practice · no coins')),trial);
 for(const choice of [0,1])practice.append(btn(choice?L('Negro','Black'):L('Rojo','Red'),()=>{
 if(trials===5){trials=0;hits=0}const n=Math.floor(Math.random()*37),red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);
 if(n&&choice===Number(!red))hits++;
 meter.value=trials+1;score.textContent=L('Aciertos ','Hits ')+hits+' / '+(trials+1)+(trials===4?L(' · Ronda completa',' · Round complete'):'');
 trial.textContent='#'+(++trials)+' · '+n+' · '+(n===0?L('Verde','Green'):red?L('Rojo','Red'):L('Negro','Black'))+' · '+(n&&choice===Number(!red)?L('Acertaste','Correct'):L('Fallaste','Miss'))
 }));
 render();const receive=e=>{const {game,net}=e.detail;if(!games.includes(game)||!Number.isFinite(net))return;save('rounds',[{game,net},...read('rounds')].slice(0,20));render()};
 window.addEventListener('jxj27round',receive);JJ.cleanups.push(()=>window.removeEventListener('jxj27round',receive))
}
function paintPaper(node,style){
 const [paper,ink,font]=/^[012]{3}$/.test(style)?style:'000';
 node.classList.add('script27');node.dataset.sheet=paper;node.dataset.ink=ink;node.dataset.pen=font
}
function letter(form){
 form.classList.add('j27paper');
 const body=form.elements.body,peer=state.profile.handle==='jesus'?'Julie':'Jesús',me=state.profile.handle==='jesus'?'Jesús':'Julie';
 const seal=el('div','j27seal','JxJ'),label=el('small','',new Date().toLocaleDateString(document.documentElement.lang,{dateStyle:'long'}));
 const choices=[
 [L('Papel','Paper'),[L('Pergamino','Parchment'),L('Azul cielo','Sky blue'),L('Pétalos','Petals')]],
 [L('Tinta','Ink'),[L('Sepia','Sepia'),L('Azul marino','Navy'),L('Vino','Wine')]],
 [L('Letra','Lettering'),[L('Clásica','Classic'),L('Manuscrita','Handwriting'),L('Máquina','Typewriter')]]];
 const settings=el('div','ink27');
 const code=/^[012]{3}$/.test(form.dataset.paper)?form.dataset.paper:'000';
 choices.forEach(([name,variants],i)=>{const field=el('label','',name),select=el('select');variants.forEach((v,j)=>select.add(new Option(v,j)));select.value=code[i];field.append(select);settings.append(field)});
 function apply(){const v=[...settings.querySelectorAll('select')].map(x=>x.value).join('');form.dataset.paper=v;paintPaper(form,v)}
 settings.onchange=apply;apply();body.parentElement.before(settings);
 const fold=el('div','envelope27');fold.setAttribute('aria-hidden','true');fold.innerHTML='<i></i><b>J×J</b>';form.prepend(fold);
 const tools=el('div','j27row');tools.append(btn(L('Saludo y firma','Greeting & signature'),()=>{
 const intro=L('Para ','Dear ')+peer+',\n\n';
 if(!body.value.startsWith(intro)&&body.value.length<4920)body.value=intro+body.value+L('\n\nCon cariño,\n','\n\nWith love,\n')+me;
 body.focus();body.setSelectionRange(intro.length,intro.length)
 }));
 tools.append(btn(L('Vista previa','Preview'),()=>diary(form.elements.title?.value||'J×J',d=>{paintPaper(d,form.dataset.paper);d.append(el('p','j27read',body.value),el('div','j27seal','JxJ'))})));
 body.parentElement.before(label,tools);body.parentElement.after(seal);
 const submit=form.onsubmit;const send=form.querySelector('button:not([type=button])');if(send)send.textContent=L('Sellar y guardar','Seal and save');form.onsubmit=e=>{
 e.preventDefault();if(form.dataset.sealed)return;
 form.dataset.sealed='yes';body.readOnly=true;form.inert=true;
 setTimeout(async()=>{try{if(form.isConnected&&form.closest('dialog')?.open&&state.page==='messages')await submit.call(form,{target:form,preventDefault(){}})}finally{delete form.dataset.sealed;body.readOnly=false;form.inert=false}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1450)
 }
}
const pages={
 candy:['Dulces para dos','Candy for two',candy27,'.wheel-layout'],
 goals:['Mapa de sueños','Dream map',goals,'.goals-list'],
 calendar:['Nuestra agenda','Our agenda',calendar,'[data-day]'],
 shop:['Probador JxJ','JxJ fitting room',shop,'#pet-shop .pet-catalog'],
 memories:['Álbum de momentos','Memory book',memories,'.media-card,.empty'],
 casino:['Noche de gala','Gala night',casino,'#casino-game']
};
function vignette(m){
 const page=state.page;
 const themes={
 calendar:[1,'Estación del once','Station Eleven','A un viaje de distancia','One journey away'],
 messages:[2,'Correo de medianoche','Midnight post','Cartas con sello J×J','Letters sealed J×J'],
 candy:[3,'Confitería para dos','Candy shop for two','Ocho sabores · ocho citas','Eight flavors · eight dates'],
 goals:[4,'Un viaje a Japón','A trip to Japan','Nuestros sueños compartidos','Our shared dreams'],
 memories:[5,'Otoño contigo','Autumn with you','El archivo de Julie y Jesús','Julie and Jesús’ archive'],
 shop:[6,'Palacio de los dos','Palace for two','Vestuario y compañeros','Outfits and companions'],
 collection:[7,'La biblioteca estelar','The stellar library','Álbum J×J','J×J album']};
 const info=themes[page];if(!info||m.querySelector('.scene11'))return;
 const anchor=m.querySelector('#chapter27')||m.querySelector('.j27panel,.media-card,.empty,.collect-art,.collect-page,.collection-shell,#posts')||m.firstElementChild;
 if(!anchor)return;
 const hero=el('section','scene11'),art=el('div','art11 n'+info[0]),text=el('div','copy11');
 art.setAttribute('aria-hidden','true');hero.dataset.area=page;
 text.append(el('small','','J × J   /   2027'),el('h2','',L(info[1],info[2])),el('p','',L(info[3],info[4])));
 hero.append(art,text);m.prepend(hero);
 if(page==='calendar'){
 const d=new Date(),to=new Date(d.getFullYear(),d.getMonth()+(d.getDate()>11?1:0),11);
 text.append(el('span','ticket11','JES   ✈   JUL    ·    '+to.toLocaleDateString(document.documentElement.lang,{month:'short',day:'numeric'})))
 }
 if(page==='messages'){
 const stats=el('small','mail11');text.append(stats);
 const count=()=>{const n=m.querySelectorAll('.j27note').length;stats.textContent=n+' '+L(n===1?'carta a la vista':'cartas a la vista',n===1?'letter in view':'letters in view')};
 count();const watch=new MutationObserver(records=>{if(records.some(r=>r.target!==stats))count()});watch.observe(m,{subtree:true,childList:true});JJ.cleanups.push(()=>watch.disconnect())
 }
}

function mount(){
 if(document.hidden||!document.documentElement.classList.contains('j27')||!state.profile||state.demo)return;
 const m=document.querySelector('#main');if(!m)return;
 const f=document.querySelector('#post-form:not(.j27paper)');
 if(state.page==='messages'){
 if(f)letter(f);
 for(const c of m.querySelectorAll('.media-card:not(.j27note)')){
 c.classList.add('j27note');c.dataset.caption=c.querySelector('h3')?.textContent||'JxJ';const seal=btn('JxJ',()=>{c.classList.toggle('unfold');seal.setAttribute('aria-expanded',c.classList.contains('unfold'))});seal.classList.add('j27seal');seal.setAttribute('aria-label',L('Abrir o cerrar carta','Open or close letter'));const id=c.querySelector('[data-post-text]')?.dataset.postText;const post=id&&CONTENT.posts.get(id);if(post){paintPaper(c,post.paper27);c.append(btn(L('Leer carta completa','Read full letter'),()=>{openPost(post);const modal=document.querySelector('#modal-body')||document.querySelector('#modal');if(modal){paintPaper(modal,post.paper27);modal.closest('dialog')?.addEventListener('close',()=>modal.classList.remove('script27'),{once:true})}}));c.dataset.caption+=' · '+new Date(post.created_at).toLocaleDateString(document.documentElement.lang)}c.prepend(seal)
 }
 }
 if(['messages','collection'].includes(state.page))vignette(m);
 const config=m.querySelector('#casino-game')?pages.casino:pages[state.page];if(!config)return;
 const [es,en,setup,selector]=config,anchor=m.querySelector(selector);
 if(!anchor)return;
 const old=m.querySelector('#chapter27');
 if(old){
 if(state.page!=='memories'||old.dataset.count==m.querySelectorAll('.media-card').length)return;
 old.remove();m.querySelectorAll('.media-card>.j27btn').forEach(x=>x.remove())
 }
 const p=el('section','j27panel');p.id='chapter27';p.dataset.count=m.querySelectorAll('.media-card').length;p.dataset.area=config===pages.casino?'casino':state.page;
 const heading=el('h2','',L(es,en));p.append(heading);
 const glyphs={shop:'M4 10 12 5 20 10 12 19Z M4 10H20 M9 10 12 5 15 10 12 19Z',goals:'M4 21V4 M5 5Q8 2 12 5T21 5V15Q17 18 12 15T5 15',memories:'M3 5H21V19H3Z M3 16 9 10 14 15 17 12 21 16 M15 8h1',calendar:'M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7 M9 14H15 M12 14V18',candy:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M7 12 2 8V16Z M17 12 22 8V16Z',casino:'M12 2 21 12 12 22 3 12Z M12 8 15 12 12 16 9 12Z'};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',glyphs[p.dataset.area]||glyphs.casino);svg.append(path);heading.prepend(svg);
 if(state.page==='candy')m.replaceChildren(p);else m.prepend(p);
 setup(p,m);vignette(m);
 const primary=p.querySelector('.j27sweet>button,.trip27>button,.studio27>button,.scrap27+button');primary?.classList.add('primary27');
 for(const field of p.querySelectorAll('input[placeholder]'))field.setAttribute('aria-label',field.placeholder);
}
setInterval(mount,450);
})();
