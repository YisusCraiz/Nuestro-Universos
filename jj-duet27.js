(()=>{
'use strict';
const root=document.documentElement,sim=root.classList.contains('ensayo27'),L=(a,b)=>root.lang.startsWith('en')?b:a;
const make=(tag,cls='',value='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=value;return node};
const button=(text,fn)=>{const b=make('button','duetAction',text);b.type='button';b.onclick=fn;return b};
const asset=name=>sim?pics[name]:'assets/j27/'+name;
const covers={night:['Jardín de Julie','Julie’s garden'],wine:['Vino de otoño','Autumn wine'],cafe:['Café al atardecer','Sunset café'],duo:['Dos estrellas','Twin stars']};
const badges={sky:['Viajero estelar','Star traveler'],letter:['Tinta de luna','Moon ink'],memory:['Guardián de recuerdos','Memory keeper'],dream:['Tejedor de sueños','Dream weaver'],none:['Sin título','No title']};
const award={sky:['✧','Estrenar juntos','Start the year together'],letter:['✉','Escribir una carta','Write a letter','letters'],memory:['▧','Publicar un recuerdo','Share a memory','memories'],dream:['♔','Cumplir una meta juntos','Reach a shared goal','goals']};
const earned=(p,id)=>!award[id]?.[3]||p[award[id][3]]>0;
let samplePair,cache,loading,session,lastMain,revision=0,syncTime=0;
function readDemo(args){
 if(!samplePair)samplePair=['jesus','julisa'].map((handle,i)=>({handle,mine:!i,cover:i?'night':'wine',badge:'sky',motto:i?'Five more minutes ♡':'Un capítulo más contigo',days:82,letters:4+i,memories:3+i,goals:1,skin:i?'royal-eclipse':'december3-warmth',pet:i?'cat':'sharkcat'}));
 if(args)Object.assign(samplePair[0],{cover:args.p_cover,motto:args.p_motto,badge:args.p_badge});
 return samplePair
}
async function pair(args){
 if(sim)return readDemo(args);
 const id=state.profile?.id;
 const result=await rpc('jxj_profiles27',args||{});
 if(id!==state.profile?.id||!Array.isArray(result)||result.length!==2)throw Error('profile');
 return result
}
function character(p){
 const group=make('div','duetFigure');
 group.dataset.handle=p.handle;group.dataset.outfit=p.skin;group.dataset.companion=p.pet||'';
 const title=sim?(p.skin==='royal-eclipse'?'Princesa lunar':'Calidez de invierno'):BBSkins.find(x=>x[0]===p.skin);
 const outfit=sim?title:title?L(title[1],title[2]):p.skin;
 group.title=outfit;
 const actor=make('canvas');actor.width=224;actor.height=244;
 actor.setAttribute('aria-label',p.handle==='jesus'?'Jesús':'Julie');group.append(actor);
 actor.dataset.skin=p.skin;
 actor.setAttribute('aria-label',actor.getAttribute('aria-label')+' · '+outfit);
 if(sim){
 const art=new Image(),ctx=actor.getContext('2d');
 art.onload=()=>{if(p.skin==='royal-eclipse')ctx.drawImage(art,768,0,256,320,25,9,174,217);
 else ctx.drawImage(art,65,10,194,490,69,10,86,216)};
 art.src=p.skin==='royal-eclipse'?pics.royals:pics.warmth
 }else{try{JJWardrobe.draw(actor,p.handle,p.skin)}catch{actor.replaceWith(make('span','',outfit))}}
 if(p.pet){
 const pet=UniversePets.find(v=>v.id===p.pet);
 if(pet){const img=make('img');img.src=pet.art||'assets/pets/'+pet.id+'-v1.png';img.alt=L(pet.es,pet.en);img.title=img.alt;group.append(img)}
 }
 return group
}
function portrait(p){
 const scene=make('section','duetCover');scene.dataset.cover=p.cover;
 if(p.cover==='cafe')scene.style.backgroundImage='linear-gradient(90deg,#071020ed,#06102766),url("'+asset('cafe.webp')+'")';
 if(p.cover==='night'){const flower=document.createElementNS('http://www.w3.org/2000/svg','svg');flower.setAttribute('viewBox','0 0 360 400');flower.setAttribute('aria-hidden','true');flower.innerHTML='<use href="#sprig27"/>';scene.append(flower)}
 const label=make('div','duetInfo');
 label.append(make('small','',p.mine?L('MI CONSTELACIÓN','MY CONSTELLATION'):L('MI PERSONA FAVORITA','MY FAVORITE PERSON')),make('h2','',p.handle==='jesus'?'Jesús':'Julie'));
 if(p.badge!=='none'&&earned(p,p.badge))label.append(make('b','',award[p.badge][0]+' '+L(...badges[p.badge])));
 if(p.motto){const motto=make('p','',p.motto);motto.translate=false;label.append(motto)}
 const figure=character(p);scene.append(label,figure);
 const equipment=make('small','duetGear',[figure.title,figure.querySelector('img')?.alt].filter(Boolean).join(' · '));
 label.append(equipment);return scene
}
function renderProfile(host,p){
 const wrap=make('section','duetProfile'),scene=portrait(p);wrap.append(scene);
 const stats=make('div','duetStats');
 for(const [num,es,en] of [[p.days,'Días desde el 11 de octubre','Days since October 11'],[p.letters,'Cartas','Letters'],[p.memories,'Recuerdos','Memories'],[p.goals,'Metas juntos','Shared goals']]){
 const block=make('div');block.append(make('strong','',String(num)),make('small','',L(es,en)));stats.append(block)}
 wrap.append(stats);
 const medals=make('details','duetMedals');medals.append(make('summary','',L('Medallas del capítulo','Chapter medals')+' · '+Object.keys(award).filter(k=>earned(p,k)).length+'/4'));
 for(const [k,[icon,es,en]] of Object.entries(award))medals.append(make('p','',(earned(p,k)?icon:'○')+' '+L(...badges[k])+' · '+L(es,en)));
 const badgeArt=make('div','art11 portrait11'+p.handle);badgeArt.setAttribute('aria-hidden','true');medals.querySelector('summary').after(badgeArt);
 for(const line of medals.querySelectorAll('p'))line.classList.toggle('lock11',line.textContent.startsWith('○'));
 wrap.append(medals);
 if(p.mine){
 const edit=make('details','duetEdit');edit.append(make('summary','',L('Editar portada, título y estado','Edit cover, title and status')));
 const draft={...p},form=make('form'),status=make('p');status.setAttribute('role','status');
 function paint(){wrap.querySelector('.duetCover').replaceWith(portrait(draft));status.textContent=''}
 function select(key,caption,options){
 const label=make('label','',caption),input=make('select');input.name=key;
 for(const [id,names] of Object.entries(options)){const opt=new Option(L(...names),id);opt.disabled=key==='badge'&&!earned(p,id);input.add(opt)}
 input.value=p[key];input.onchange=()=>{draft[key]=input.value;paint()};label.append(input);form.append(label)
 }
 select('cover',L('Portada','Cover'),covers);select('badge',L('Título de este capítulo','Chapter title'),badges);
 const line=make('label','',L('Estado visible para tu pareja','Status your partner can see')),input=make('input');input.name='motto';input.maxLength=90;input.value=p.motto;
 input.oninput=()=>{draft.motto=input.value;const info=wrap.querySelector('.duetInfo');let note=info.querySelector('p');if(!note){note=make('p');note.translate=false;info.append(note)}note.textContent=input.value;status.textContent=''};
 line.append(input);form.append(line);
 const save=make('button','duetAction',L('Guardar cambios','Save changes'));save.type='submit';
 form.append(save,button(L('Cancelar','Cancel'),()=>renderProfile(host,p)),status);
 form.onsubmit=async e=>{e.preventDefault();for(const x of form.elements)x.disabled=true;
 try{const result=await pair({p_cover:draft.cover,p_badge:draft.badge,p_motto:draft.motto.trim()});if(!host.isConnected)return;
 revision++;cache=result;renderProfile(host,result.find(x=>x.mine));const msg=make('p','duetSaved',sim?L('Guardado en el ensayo','Saved in preview'):L('Perfil guardado','Profile saved'));msg.setAttribute('role','status');host.prepend(msg)
 }catch{status.textContent=L('No se guardó. Vuelve a intentarlo.','Could not save. Try again.');for(const x of form.elements)x.disabled=false}};
 edit.append(form);wrap.append(edit)
 }
 host.replaceChildren(wrap)
}
function warehouse(panel){
 if(!panel||panel.querySelector('.duetVault'))return;
 const bar=make('div','duetVault'),tickets=panel.querySelector(':scope > .game-panel'),coupons=panel.querySelector('.profile-coupons')?.closest('section');
 if(!coupons||!tickets||coupons===tickets)return;
 const controls=[];
 for(const [id,es,en,target] of [['all','Todo','All'],['pass','Boletos','Tickets',tickets],['coupon','Cupones','Coupons',coupons]]){
 const b=button(L(es,en),()=>{for(const item of controls)item.setAttribute('aria-pressed',String(item===b));for(const node of [tickets,coupons])node.classList.toggle('duetFiltered',!!target&&target!==node)});
 b.setAttribute('aria-pressed',String(id==='all'));controls.push(b);bar.append(b)}
 panel.prepend(bar)
}
function home(main,rows){
 if(!rows||main.querySelector('.duetHome'))return;
 const box=make('section','duetHome'),words=make('div');
 words.append(make('small','','JULIE  ×  JESÚS'),make('h2','',L('Un cielo para dos','A sky for two')),make('p','',rows[0].days+L(' días desde el 11 de octubre',' days since October 11')));
 if(sim||(sectionAllowed('profile')&&document.querySelector('[data-nav="profile"]:not([hidden]):not(:disabled)')))words.append(button(L('Ver perfiles','View profiles'),()=>navigate('profile')));
 const figures=make('div','duetPair');
 for(const h of ['jesus','julisa'])figures.append(character(rows.find(p=>p.handle===h)));
 box.append(words,figures);if(!sim)box.append(make("div","toast11"));const spot=main.querySelector('#gardenChoice27')||main.querySelector('#bell27');if(spot)spot.after(box)
}
const symbols={home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',collection:'M8 4H21V21H8Z M4 17L2 5L5 4 M12 9H17 M12 13H17',candy:'M6 12A6 6 0 1 0 18 12A6 6 0 1 0 6 12 M6 12L2 8V16Z M18 12L22 8V16Z M10 7L14 17',casino:'M4 4H20V20H4Z M8 8h.1M12 12h.1M16 16h.1',messages:'M2 5H22V19H2Z M2 5L12 13L22 5',calendar:'M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20 M10 14H14V17H10Z',shop:'M4 8H20L21 21H3Z M8 10V6A4 4 0 0 1 16 6V10',memories:'M3 4H21V20H3Z M3 17L9 11L14 16L17 13L21 17 M15 8H16',goals:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',more:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z'};
Object.assign(symbols,{
 profile:'M12 13a5 5 0 1 0 0-10a5 5 0 1 0 0 10M3 21Q4 15 12 15Q20 15 21 21',
 games:'M7 6H17Q21 6 22 18Q21 22 16 16H8Q3 22 2 18Q3 6 7 6M5 11H11M8 8V14M15 11H16M18 9H19',
 vs:'M4 3L20 19M20 3L4 19M2 15L8 21M16 21L22 15',
 music:'M8 17V6L20 3V15M8 17A3 3 0 1 0 2 17A3 3 0 1 0 8 17M20 15A3 3 0 1 0 14 15A3 3 0 1 0 20 15',
 flowers:'M12 12C2 10 6 1 12 6C19 0 23 11 12 12C22 21 8 23 12 12C3 22-2 10 12 12ZM12 12V22',
 gifts:'M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8C-3 6 8 -3 12 8C16 -3 27 6 12 8',
 comics:'M12 6Q5 2 2 4V19Q5 17 12 21Q19 17 22 19V4Q19 2 12 6V21',
 missions:'M3 6L6 9L11 3M14 6H21M3 16L6 19L11 13M14 16H21',
 playlists:'M3 5H19M3 10H11M3 15H8M18 9V18A3 3 0 1 1 15 15H18L21 14',
 kingdom:'M3 21V6H7V10H10V3H14V10H17V6H21V21ZM10 21V16H14V21',
 live:'M4 5H20V18H4ZM9 21H15M10 9L15 12L10 15Z',
 news:'M4 3H20V21H4ZM7 7H16M7 12H16M7 17H13',
 cards:'M7 4H20V20H7ZM4 6V17M11 12L14 8L17 12L14 16Z',
 pets:'M6 18Q12 5 18 18Q18 22 12 20Q6 22 6 18ZM4 10h1M8 6h1M15 6h1M19 10h1',
 affection:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
 puzzles:'M3 4H10Q12 10 14 4H21V11Q15 12 21 15V21H3Z',
 yuki:'M2 12L12 2L22 12L12 22ZM7 12H17M12 7V17',
 'jxj-quiz':'M8 8C8 1 19 2 17 9Q17 11 12 13V15M12 19V20'
});
const aliases={musicas:'music',musicalbums:'music','jardin-jxj':'flowers','regalos-jxj':'gifts','cartas-3d-jj':'cards',playingcards:'cards',approvals:'missions','horimiya-jxj':'comics',season:'calendar',novios:'affection',secret_adventures:'gifts',truth:'jxj-quiz',videos:'live'};
function icons(){
 for(const node of document.querySelectorAll('[data-nav]:not([data-icon27]),[data-arcade-route]:not([data-icon27])')){
 const id=node.dataset.nav||node.dataset.arcadeRoute;
 const key=Object.hasOwn(symbols,id)?id:aliases[id];
 node.dataset.icon27='1';
 if(!key)continue;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
 node.style.setProperty('--glyph27','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
 }
}

function redraw(){
 if(sim||!root.classList.contains('j27'))return;
 for(const el of document.querySelectorAll('.duetFigure canvas')){
 const figure=el.parentElement;
 JJWardrobe.draw(el,figure.dataset.handle,figure.dataset.outfit)
 }
}
function refresh(rows){
 for(const row of rows){
  const host=document.querySelector(row.mine?'#profile-panel-mine .duetMount':'#profile-panel-partner .duetMount');
  const old=cache?.find(v=>v.handle===row.handle);
  if(host&&JSON.stringify(old)!==JSON.stringify(row)){
   if(row.mine&&host.querySelector('.duetEdit[open]')){
    const figure=host.querySelector('.duetFigure'),next=character(row);
    figure?.replaceWith(next);
    const gear=host.querySelector('.duetGear');
    if(gear)gear.textContent=[next.title,next.querySelector('img')?.alt].filter(Boolean).join(' · ');
   }else renderProfile(host,row)
  }
  const item=document.querySelector('.duetHome .duetFigure[data-handle="'+row.handle+'"]');
  if(item&&(item.dataset.outfit!==row.skin||item.dataset.companion!==(row.pet||'')))item.replaceWith(character(row))
 }
 cache=rows
}
async function syncPair(){
 if(sim||!root.classList.contains('j27')||document.hidden||!['home','profile'].includes(state.page)||!state.profile)return;
 const seq=++revision;
 syncTime=Date.now();
 try{const rows=await pair();if(seq===revision&&root.classList.contains('j27'))refresh(rows)}catch{syncTime=Date.now()-20000}
}
function mount(){
 if(document.hidden)return;
 const active=sim||root.classList.contains('j27'),id=state.profile?.id;
 if(!active||!id){if(session)revision++;cache=null;session=null;return}
 if(!sim)icons();
 if(session!==id){revision++;session=id;cache=null;loading=false;syncTime=Date.now()}
 const m=document.querySelector('#main');if(!m)return;
 if(['home','profile'].includes(state.page)){
 if(!sim&&Date.now()-syncTime>30000)syncPair();
 const mine=m.querySelector('#profile-panel-mine'),other=m.querySelector('#profile-panel-partner');
 if(mine&&other&&!mine.querySelector('.duetMount')){
 const a=make('div','duetMount'),b=make('div','duetMount');mine.prepend(a);other.prepend(b);
 warehouse(m.querySelector('#profile-panel-warehouse'));
 syncTime=Date.now();pair().then(rows=>{if(!a.isConnected||session!==id)return;cache=rows;renderProfile(a,rows.find(p=>p.mine));renderProfile(b,rows.find(p=>!p.mine))}).catch(()=>{a.append(button(L('Reintentar perfil','Retry profile'),()=>{a.remove();b.remove();mount()}))})
 }
 if(state.page==='home'){
 if(lastMain!==m){lastMain=m;cache=null;loading=false}
 if(cache)home(m,cache);
 else if(!loading){loading=true;syncTime=Date.now();const seq=++revision;pair().then(rows=>{if(session===id&&seq===revision)cache=rows}).catch(()=>{}).finally(()=>{if(session===id)setTimeout(()=>{if(session===id)loading=false},5000)})}
 }
 }
}
for(const evt of ['jj-wardrobe-changed','jj-pet-changed'])window.addEventListener(evt,()=>{if(['home','profile'].includes(state.page))syncPair();else{cache=null;revision++}});
for(const evt of ['bb-art-ready','jj-couture-ready'])window.addEventListener(evt,redraw);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPair()});
window.addEventListener('focus',()=>{if(Date.now()-syncTime>2500)syncPair()});
if(sim)window.mountDuet=mount;
 setInterval(mount,650);mount()
})();
