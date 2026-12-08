'use strict';
(function(){
 const route='horimiya-jxj';
 const episodes=[
 ['Una pequeña casualidad','A tiny happenstance','Dibujen su primera impresión del otro.','Draw your first impression of each other.','Compartan tres facetas que pocas personas conocen.','Share three sides of yourselves that few people know.','Carta de primeras impresiones','First impressions letter'],
 ['Nuestras diferentes facetas','Our different sides','Adivinen un hábito del otro.','Guess a habit of each other.','Creen fichas de personaje con virtudes y peculiaridades.','Create character cards with strengths and quirks.','Fichas JxJ','JxJ character cards'],
 ['Sentirnos aceptados','Feeling accepted','Digan tres cualidades que admiran.','Name three qualities you admire.','Compartan, si quieren, algo que les ayuda a sentirse aceptados.','If you like, share something that helps you feel accepted.','Carta de aceptación','Acceptance letter'],
 ['Cuidarnos mutuamente','Taking care of each other','¿Qué ayuda cuando tienen un mal día?','What helps on a bad day?','Diseñen cinco cupones de cariño, compañía o llamadas.','Design five coupons for affection, company or calls.','Cupones de cariño','Care coupons'],
 ['Las palabras que guardamos','Words we keep inside','Completen una frase bonita por separado.','Complete a sweet sentence separately.','Graben un mensaje que quieran compartir.','Record a message you would like to share.','Cápsula de voz','Voice capsule'],
 ['Nuestra vida cotidiana','Our everyday life','Elijan un atuendo para el otro.','Choose an outfit for each other.','Preparen una botana o bebida juntos, incluso en llamada.','Make a snack or drink together, even on a call.','Foto de la cita','Date photo'],
 ['A pesar de la distancia','Despite the distance','Imaginen adónde se teletransportarían juntos.','Imagine where you would teleport together.','Escriban una carta para cuando se extrañen.','Write an open-when-you-miss-me letter.','Carta a distancia','Long-distance letter'],
 ['Nuestros lados ocultos','Our hidden sides','Compartan una confesión graciosa.','Share a funny confession.','Jueguen verdad o reto; pueden saltar cualquier pregunta.','Play truth or dare; skip any question.','Recuerdo divertido','Funny memory'],
 ['Crecer juntos','Growing together','Compartan un pequeño logro reciente.','Share a recent small achievement.','Enséñense cinco frases en español e inglés.','Teach each other five phrases in Spanish and English.','Diccionario JxJ','JxJ dictionary'],
 ['Hasta que la nieve se derrita','Until the snow melts','Elijan colores para representar sus emociones.','Choose colors that represent your feelings.','Dibujen dos mitades de una imagen y únanlas.','Draw two halves of one picture and join them.','Ilustración compartida','Shared illustration'],
 ['Entendernos mejor','Understanding each other','Imiten una frase típica del otro con cariño.','Kindly imitate a signature phrase of each other.','Hagan un quiz divertido sin castigos.','Play a fun quiz without penalties.','Certificado JxJ','JxJ certificate'],
 ['Nuestro futuro','Our future','Elijan lugares que les gustaría visitar.','Choose places you would like to visit.','Creen un tablero de sueños sin compromisos obligatorios.','Create a dream board without required commitments.','Cápsula del tiempo','Time capsule'],
 ['Nuestra propia historia','Our own story','Recuerden su escena favorita.','Recall your favorite scene.','Recreen su primera cita con fotos, dibujos o conversación.','Recreate your first date with photos, drawings or conversation.','Álbum de 13 citas','13-date album']
 ];
 if(!menus.some(m=>m[0]===route))menus.push([route,'♡','Horimiya: Our Story']);
 const allowedBefore=sectionAllowed;
 sectionAllowed=function(page){return page===route?!!(!state.demo&&state.profile?.id&&['jesus','julisa'].includes(state.profile.handle)):allowedBefore(page);};
 const prev=contentPage;
 contentPage=async function(kind,version){
  if(kind!==route)return prev(kind,version);
  if(!sectionAllowed(route))return;
  const id=state.profile.id, root=document.getElementById('main'), key='jj-horimiya-v1:'+id;
  let saved={},selected=0, storageOk=true;
  try{const parsed=JSON.parse(localStorage.getItem(key)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))saved=parsed;}catch{storageOk=false;}
  const done=i=>Array.isArray(saved[i])&&[0,1,2].every(j=>(saved[i][j]===true || (j>0 && saved[i][j]==='skip')));
  selected=episodes.findIndex((_,i)=>!done(i));if(selected<0)selected=12;
  if(Number.isInteger(saved.lastDate) && episodes[saved.lastDate])selected=saved.lastDate;
  function persist(){
   try{localStorage.setItem(key,JSON.stringify(saved));storageOk=true;}catch{storageOk=false;}
  }
  const t=(es,en)=>say(es,en);
  const alive=()=>state.version===version&&state.profile?.id===id&&state.page===route&&sectionAllowed(route);
  root.innerHTML='<style>#jj-horimiya{--h-accent:#e6ad9e;--h-bg:#2d2233;color:#fff1e9;max-width:960px;margin:auto}#jj-horimiya *{box-sizing:border-box}#jj-horimiya .h-hero{display:flex;align-items:center;gap:12px;padding:20px;border-radius:22px;background:radial-gradient(ellipse at 85% 20%,#90565f,transparent 70%),#35283e;border:1px solid #8a6170}#jj-horimiya .h-art{width:clamp(90px,28vw,210px);height:auto;flex:none}#jj-horimiya h1{font-size:clamp(1.5rem,5vw,2.5rem);margin:.35em 0;color:inherit}#jj-horimiya .h-tag{color:#f0bbad;font-size:.75rem;letter-spacing:.14em}#jj-horimiya p{line-height:1.5;margin:.5em 0}#jj-horimiya .h-progress{margin:16px 0}#jj-horimiya progress{width:100%;accent-color:#e6ad9e;height:12px}#jj-horimiya .h-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px}#jj-horimiya .h-grid button{min-height:64px;text-align:left;padding:12px;border:1px solid #775365;background:#2c2238;border-radius:12px;color:inherit;font:inherit;cursor:pointer}#jj-horimiya .h-grid button[aria-pressed=true]{background:#5c3b50;border-color:#f2bba8}#jj-horimiya .h-panel{padding:18px;margin:16px 0;border:1px solid #775365;background:#2d2233;border-radius:16px}#jj-horimiya .h-task{display:grid;grid-template-columns:24px 1fr;gap:12px;align-items:start;margin:12px 0;padding:12px;background:#ffffff09;border-radius:10px}#jj-horimiya input{width:20px;height:20px;accent-color:#e6ad9e}#jj-horimiya .h-muted{color:#e0c3cb;font-size:.88rem}#jj-horimiya a{color:#f9c4a8;text-decoration:underline}#jj-horimiya button:focus-visible,#jj-horimiya a:focus-visible,#jj-horimiya input:focus-visible{outline:2px solid #ffe0a9;outline-offset:3px}@media(max-width:450px){#jj-horimiya .h-hero{padding:12px}#jj-horimiya .h-grid{grid-template-columns:1fr 1fr}}</style><section id="jj-horimiya"><header class="h-hero"><div><span class="h-tag">JxJ · '+t('CUADERNO DE CITAS','DATE JOURNAL')+'</span><h1>Horimiya: Our Story</h1><p>'+t('13 capítulos, 13 citas, 13 recuerdos.','13 episodes, 13 dates, 13 memories.')+'</p><p class="h-muted">'+t('Un episodio el día que ambos quieran. Reserven 40–60 minutos, o elijan una sola actividad para una cita de 25–35 minutos.','One episode whenever you both feel like it. Set aside 40–60 minutes, or pick one activity for a shorter 25–35 minute date.')+'</p></div><img class="h-cover" src="assets/horimiya/cafe.webp" alt="'+t('Yisus y Julie en el café al atardecer','Yisus and Julie at the sunset café')+'"></header><div class="h-progress"><p id="h-progress-text"></p><progress max="13" value="0" aria-label="'+t('Progreso de citas','Date progress')+'"></progress><p class="h-muted" id="h-save-status" role="status"></p></div><div class="h-grid"></div><article class="h-panel"></article><p class="h-muted">'+t('Vean el episodio en su plataforma oficial. Si usan audios distintos, sincronicen con una cuenta regresiva.','Watch on your official streaming platform. If you use different audio tracks, sync with a countdown.')+' <a href="https://www.crunchyroll.com/es/series/G9VHN9P43/horimiya" target="_blank" rel="noopener noreferrer">Crunchyroll ↗</a></p></section>';
  const area=root.querySelector('#jj-horimiya');
  const status=area.querySelector('#h-save-status');
  function selectDate(i){
   if(!alive())return;
   saved.lastDate=selected=i;persist();render();
   const title=area.querySelector('article.h-panel h2');title.tabIndex=-1;title.focus();
  }
  function render(){
   if(!alive())return;
   const n=episodes.filter((_,i)=>done(i)).length;
   area.querySelector('progress').value=n;
   area.querySelector('#h-progress-text').textContent=n+' / 13 '+t('citas completadas','dates completed');
   status.textContent=storageOk?t('Progreso local de este perfil en este dispositivo; aún no se sincroniza.','Local progress for this profile on this device; not synced yet.'):t('No se pudo guardar en este dispositivo.','Could not save on this device.');
   const grid=area.querySelector('.h-grid');grid.replaceChildren();
   episodes.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(done(i)?'✓ ':'')+String(i+1).padStart(2,'0')+' · '+t(e[0],e[1]);b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{selectDate(i);};grid.append(b);});
   const e=episodes[selected],panel=area.querySelector('article.h-panel');const journal=panel.dataset.hEpisode===String(selected)?panel.querySelector('fieldset'):null;panel.dataset.hEpisode=selected;panel.replaceChildren();
   const h=document.createElement('h2');h.textContent=t('Cita ','Date ')+(selected+1)+' · '+t(e[0],e[1]);panel.append(h);
   const portrait=document.createElement('img');portrait.className='h-scene';portrait.loading='lazy';
   portrait.src='assets/horimiya/'+(selected===1?'anime':('scene-'+[0,4,0,1,2,1,2,5,4,3,5,3,5][selected]))+'.webp';
   portrait.alt=t('Retrato de Yisus y Julie','Portrait of Yisus and Julie');panel.append(portrait);
   const steps=[[t('Ver el capítulo','Watch the episode'),t('23 minutos aprox. Pausen cuando los dos estén listos.','Around 23 minutes. Pause when you are both ready.')],[t('Intermedio','Intermission'),t(e[2],e[3])],[t('Actividad final','Final activity'),t(e[4],e[5])]];
   steps.forEach(([label,desc],j)=>{const l=document.createElement('label');l.className='h-task';const input=document.createElement('input');input.type='checkbox';input.checked=saved[selected]?.[j]===true;const text=document.createElement('span'),strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=label;p.textContent=desc;text.append(strong,p);l.append(input,text);panel.append(l);input.onchange=()=>{if(!alive())return;const values=Array.isArray(saved[selected])?saved[selected].slice(0,3):[false,false,false];values[j]=input.checked;saved[selected]=values;persist();render();panel.querySelectorAll('.h-task input')[j].focus({preventScroll:true});};
    if(j>0){
     const skip=document.createElement('button');skip.type='button';skip.dataset.skip=j;
     const skipped=saved[selected]?.[j]==='skip';
     skip.textContent=skipped?t('Omitida · reactivar','Skipped · restore'):t('Omitir esta actividad','Skip this activity');
     skip.onclick=()=>{if(!alive())return;const values=Array.isArray(saved[selected])?saved[selected].slice():[];values[j]=skipped?false:'skip';saved[selected]=values;persist();render();panel.querySelector('[data-skip="'+j+'"]').focus({preventScroll:true});};panel.append(skip);
    }
   });
   if(journal)panel.append(journal);else window.HorimiyaJournal({panel,index:selected,t,alive,profile:id,episode:e});
   const milestones=[[1,'Primer encuentro','First encounter'],[3,'Confidentes','Confidants'],[5,'Voces de casa','Voices of home'],[7,'Sin distancias','Across the miles'],[10,'Dos colores','Two colors'],[12,'Soñadores','Dreamers'],[13,'Nuestra historia','Our story']];
   const unlocked=milestones.filter(([count])=>n>=count);
   if(unlocked.length){
    const badge=document.createElement('p');badge.className='h-muted';badge.textContent=t('Sellos del cuaderno · ','Journal stamps · ')+unlocked.map(([,es,en])=>t(es,en)).join(' · ');panel.append(badge);
   }
   if(n===13){
    const comic=document.createElement('details'),summary=document.createElement('summary');summary.textContent=t('Crear mi minicómic con mis recuerdos guardados','Create my mini-comic with my saved memories');comic.append(summary);panel.append(comic);
    comic.ontoggle=()=>{if(!comic.open||!alive()||comic.children.length>1)return;
     for(const [i,art,es,en] of [[0,'chibi','Así empezó','How it began'],[6,'scene-2','Aun en la distancia','Even across the miles'],[12,'scene-5','Nuestra próxima cita','Our next date']]){
      let line='';try{line=JSON.parse(localStorage.getItem('jj-horimiya-journal:'+id+':'+i)||'{}').parallel||'';}catch{}
      const frame=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');
      img.className='h-portrait';img.src='assets/horimiya/'+art+'.webp';img.alt=t(es,en);caption.textContent=line||t(es,en);frame.append(img,caption);comic.append(frame);
     }
    };
   }
   const next=episodes.findIndex((_,offset)=>!done((selected+offset+1)%episodes.length));
   if(next>=0){const target=(selected+next+1)%episodes.length;if(target!==selected){const button=document.createElement('button');button.textContent=t('Continuar con la cita ','Continue to date ')+(target+1);button.onclick=()=>selectDate(target);panel.append(button);}}
   const m=document.createElement('p');m.className='h-muted';m.textContent=t('Recuerdo sugerido: ','Suggested keepsake: ')+t(e[6],e[7])+'. '+t('Las actividades son opcionales; guarden sus recuerdos donde prefieran.','Activities are optional; save your memories wherever you prefer.');panel.append(m);
  }
  render();
  window.HorimiyaRoom({area,t,alive,id,selected:()=>selected,selectDate});
 };
})();
