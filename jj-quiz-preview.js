'use strict';
(() => {
 const execute = async (action, pos = null, choice = null) => {
   const {data,error} = await db.rpc('jxj_quiz_preview',{action,p_position:pos,choice});
   if(error) throw error;
   return data;
 };
 const chapters = [['Descubre a Jesús','Discover Jesús'],['Nuestra historia','Our story'],['Dentro de mi mente','Inside my mind'],['El jefe final','The final boss']];
 const duoPrompts = [
   ['¿Quién pediría otra canción para bailar?','Who would ask for one more dance?'],
   ['¿Quién guardaría una flor seca?','Who would keep a dried flower?'],
   ['¿Quién convertiría un recuerdo en un juego?','Who would turn a memory into a game?'],
   ['¿Quién escogería una película de terror?','Who would pick a horror movie?'],
   ['¿Quién se quedaría hablando hasta el amanecer?','Who would stay up talking until sunrise?']
 ];
 let cachedArt, artOwner;
 async function artwork() {
   if(artOwner!==state.profile?.id){cachedArt=null;artOwner=state.profile?.id;}
   return cachedArt ||= await execute('art');
 }
 async function setVisibility(visible) {
   const owner = state.profile.id;
   const result = await execute(visible ? 'reveal' : 'hide');
   if (owner !== state.profile?.id || result?.revealed !== visible) throw Error('Visibility not confirmed');
   const input = document.querySelector('#quiz-visibility');
   if (input) input.checked = visible;
 }
 async function addVisibilityControl(owner) {
   const list = document.querySelector('#section-controls .section-switches');
   if (!list || list.querySelector('#quiz-visibility')) return;
   const label = document.createElement('label');
   label.className = 'row';
   label.innerHTML = '<input type="checkbox" id="quiz-visibility" disabled><span aria-hidden="true">✦</span><span>JxJ Quiz</span>';
   list.append(label);
   const input = label.querySelector('input');
   const status = document.querySelector('#section-save-status');
   const current = () => input.isConnected && state.profile?.id === owner;
   try {
     const menu = await execute('menu');
     if (!current() || !menu.host) return;
     input.checked = menu.revealed;
     input.disabled = false;
   } catch {
     if (current()) status.textContent = say('No se pudo consultar JxJ Quiz. Abre de nuevo tu perfil.', 'Could not load JxJ Quiz. Reopen your profile.');
     return;
   }
   input.onchange = async () => {
     const visible = input.checked;
     input.disabled = true;
     try {
       await setVisibility(visible);
       if (current()) status.textContent = visible
         ? say('JxJ Quiz visible para Julie.', 'JxJ Quiz is visible to Julie.')
         : say('JxJ Quiz oculto para Julie.', 'JxJ Quiz is hidden from Julie.');
     } catch {
       input.checked = !visible;
       if (current()) status.textContent = say('No se pudo confirmar el cambio de JxJ Quiz. Vuelve a abrir tu perfil.', 'Could not confirm the JxJ Quiz change. Reopen your profile.');
     } finally {
       input.disabled = false;
     }
   };
 }
 async function attach(panel) {
   const owner=state.profile?.id;
   if(!owner || state.demo) return;
   if (state.profile.handle === 'jesus') addVisibilityControl(owner);
   try {if(!await execute('available') || state.profile?.id!==owner || !panel.isConnected) return;} catch {return;}
   const button=document.createElement('button');
   button.className='btn'; button.textContent=state.profile.handle==='jesus'?say('Probar JxJ Quiz','Preview JxJ Quiz'):'JxJ Quiz';
   panel.append(button);button.onclick=open;
 }
 async function open() {
   modal('<section id="quiz-preview" aria-live="polite"></section>');
   return renderQuiz(document.querySelector('#quiz-preview'));
 }
 async function renderQuiz(root) {
   const owner=state.profile.id;
   let lang=UniverseI18n.language, menu, art, view, selected=null, removed=[], mode='main', busy=false, generation=0, activeScreen;
   const t=(es,en)=>lang==='en'?en:es;
   const el=(tag,value,parent=root)=>{const n=document.createElement(tag);if(value!=null)n.textContent=value;parent.append(n);return n;};
   const btn=(txt,fn,parent=root)=>{const n=el('button',txt,parent);n.type='button';n.className='btn';n.onclick=fn;return n;};
   const valid=()=>root.isConnected && state.profile?.id===owner;
   function frame(screen,title) {
     activeScreen=screen;root.replaceChildren();root.dataset.chapter='0';delete root.dataset.playing;
     const bar=el('div',null);bar.className='quiz-bar';
     if(screen!==home)btn(t('Menú','Menu'),()=>run(home),bar);
     el('small','J × J',bar);
     btn(lang==='es'?'English':'Español',()=>{lang=lang==='es'?'en':'es';run(screen);},bar);
     el('h2',title);
   }
   async function run(fn) {
     if(busy || !valid())return;
     busy=true; const id=++generation;root.setAttribute('aria-busy','true');
     try {await fn();} catch {if(valid()&&id===generation){root.replaceChildren();el('p',t('No se pudo completar. Tu avance confirmado está guardado.','Could not complete this action. Your confirmed progress is saved.'));btn(t('Volver al menú','Back to menu'),()=>run(home));}}
     finally{busy=false;root.removeAttribute('aria-busy');}
   }
   function pair(pose,parent=root) {
     if(!art?.poses)return;
     const row=el('div',null,parent);row.className='quiz-pair';row.setAttribute('aria-hidden','true');
     for(let i=0;i<2;i++){const s=el('span',null,row);s.style.backgroundImage='url('+art.poses+')';s.style.backgroundPosition=(pose*25)+'% '+(i*100)+'%';}
   }
   function letterArt(){const img=el('img');img.className='quiz-card-art';img.src=art.letter;img.alt=t('Julie y Jesús abrazados en la cafetería','Julie and Jesús hugging at the café');}
   async function home() {
     menu=await execute('menu');art=await artwork();if(!valid())return;
     frame(home,t('Los secretos de nosotros','The secrets of us'));pair(0);
     el('p',t('Cincuenta preguntas. Siete recuerdos. Una historia que aún se escribe.','Fifty questions. Seven memories. One story still being written.'));
     if(menu.host)el('small',t('Tu prueba privada · Sin premios','Your private preview · No rewards'));
     btn(menu.position===50?t('Ver resultado','View result'):menu.position?t('Continuar','Continue'):t('Empezar','Start'),()=>run(async()=>{mode='main';selected=null;removed=[];view=await execute('open');play();}));
     btn(t('Mis recuerdos','My memories'),()=>run(memories));
     btn(t('Otros modos','Other modes'),()=>run(modes));
     if(menu.host)btn('Studio',()=>run(studio));
     if(menu.host) {
       const admin=el('details');el('summary',t('Visibilidad para Julie','Visibility for Julie'),admin);
       el('p',menu.revealed?t('Disponible en su perfil.','Available in her profile.'):t('Solo tú puedes entrar.','Only you can enter.'),admin);
       btn(menu.revealed?t('Ocultar a Julie','Hide from Julie'):t('Revelar en su perfil','Reveal in her profile'),()=>run(async()=>{
         if(!confirm(menu.revealed?t('¿Ocultar el quiz a Julie?','Hide the quiz from Julie?'):t('¿Mostrar el quiz a Julie ahora?','Show Julie the quiz now?')))return;
         await setVisibility(!menu.revealed);await home();
       }),admin);
     }
   }
   async function memories(){const list=await execute('memories');if(!valid())return;frame(memories,t('Mis recuerdos','My memories'));pair(1);el('p',list.length+' / 7');for(const m of list){const d=el('details');d.className='quiz-postcard';d.dataset.memory=m.id;el('summary',m.title[lang],d);el('p',m.body[lang],d);}if(!list.length)el('p',t('La primera postal llega después de la pregunta 11.','Your first postcard arrives after question 11.'));}
   function play() {
     if(!valid())return;
     const blitz=mode==='blitz';
     if(view.letter || (blitz && 'score' in view)){
       frame(play,t('Resultado','Result'));el('h3',view.score+' / '+(blitz?10:50));
       if(view.letter){letterArt();el('h3',view.letter.title[lang]);el('p',view.letter.body[lang]);el('p',t('Premios de esta edición: corona, carta EXE y atuendo de pareja.','Edition rewards: crown, EXE card and matching outfit.'));
         if(!menu.host)btn(t('Recoger mis premios','Collect my rewards'),()=>run(async()=>{const r=await execute('claim');el('h3',t('♛ Corona de los siete recuerdos','♛ Crown of seven memories'));el('p','+'+r.credited+' JJ · '+t('Mejor premio','Best reward')+' '+r.best+' JJ');}));
         btn(t('Volver a jugar','Play again'),()=>run(async()=>{if(!confirm(t('¿Empezar un intento nuevo?','Start a new attempt?')))return;if(!menu.host)await execute('claim');await execute('restart');await home();}));
       }return;
     }
     const chapter=Math.max(0,[15,30,42,50].findIndex(end=>view.position<end));frame(play,blitz?'Blitz':t(...chapters[chapter]));root.dataset.chapter=String(chapter+1);
     root.dataset.playing='true';
     const count=blitz?10:50;
     const hero=el('header');hero.className='quiz-scene';
     const heading=root.querySelector('h2');
     const caption=el('div',null,hero);
     el('small',blitz?t('Ronda rápida','Quick round'):t('Capítulo ','Chapter ')+(chapter+1)+' / 4',caption);
     caption.append(heading);
     pair(view.prompt?(removed.length?2:0):(view.correct?1:3),hero);
     const counter=t('Pregunta ','Question ')+(view.position+1)+' / '+count;
     el('small',counter);
     const progress=el('progress');progress.max=count;progress.value=view.position+1;progress.setAttribute('aria-label',counter);
     if(view.prompt){
       const prompt=el('h3',view.prompt[lang]);prompt.id='quiz-question';
       const group=el('div');group.className='quiz-options';group.setAttribute('role','group');group.setAttribute('aria-labelledby',prompt.id);
       const buttons=[];
       for(const [i,o] of view.options.entries()){
         const b=btn('',()=>{selected=o.id;buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(view.options[j].id===selected)));confirmBtn.disabled=false;},group);
         buttons.push(b);
         b.disabled=removed.includes(o.id);b.setAttribute('aria-pressed',String(selected===o.id));
         const key=el('span',String.fromCharCode(65+i),b);key.className='quiz-key';
         el('span',o[lang],b);
       }
       const actions=el('div');actions.className='quiz-answer-actions';
       if(!blitz){
         const hint=btn(removed.length?t('Pista aplicada','Hint used'):t('Pista 50/50','50/50 hint'),()=>run(async()=>{removed=await execute('hint',view.position);if(removed.includes(selected))selected=null;play();}),actions);
         hint.disabled=removed.length>0;
       }
       const confirmBtn=btn(t('Confirmar respuesta','Confirm answer'),()=>run(async()=>{view=await execute(blitz?'blitz_answer':'answer',view.position,selected);selected=null;removed=[];play();}),actions);
       confirmBtn.classList.add('quiz-confirm');confirmBtn.disabled=!selected;
     }else{
       const note=el('section');note.className='quiz-feedback';
       el('h3',view.correct?t('¡Acertaste!','You got it!'):t('Un detalle nuevo por descubrir','A new detail to discover'),note);el('p',view.explanation[lang],note);
       if(view.memory){const card=el('article');card.className='quiz-postcard';card.dataset.memory=view.memory.id;el('small',t('Recuerdo desbloqueado','Memory unlocked'),card);el('h3',view.memory.title[lang],card);el('p',view.memory.body[lang],card);}
       btn(t('Continuar','Continue'),()=>run(async()=>{const old=view.position;view=await execute('next',old);if([14,29,41].includes(old)){const transition=()=>{frame(transition,t(...chapters[[14,29,41].indexOf(old)+1]));pair(4);btn(t('Entrar al capítulo','Enter chapter'),play);};transition();}else play();}));
     }
   }
   function modes(){
     frame(modes,t('Otros modos','Other modes'));
     el('p',t('Diez preguntas aleatorias para una partida rápida.','Ten random questions for a quick round.'));
     btn('Blitz',()=>run(async()=>{mode='blitz';selected=null;removed=[];view=await execute('blitz_start');play();}));
     btn(t('Desafío en pareja','Soulmate Challenge'),()=>run(duo));
     btn('Julie Strikes Back',()=>run(reverse));
   }
   async function duo(){
     const rows=await execute('duo');if(!valid())return;frame(duo,t('Desafío en pareja','Soulmate Challenge'));
     el('p',t('Responde desde tu perfil. Las dos elecciones aparecen cuando ambos confirman.','Answer from your profile. Both choices appear when you both confirm.'));
     const names={jesus:'Jesús',julisa:'Julie',both:t('Los dos','Both')};
     rows.forEach((r,i)=>{const box=el('article');el('h3',t(...duoPrompts[i]),box);
       if(r.mine)el('p',names[r.mine]+' · '+(names[r.other]||t('Esperando a tu pareja','Waiting for your partner')),box);
       else for(const [key,name] of Object.entries(names))btn(name,()=>run(async()=>{await execute('duo_answer',i,key);await duo();}),box);
     });btn(t('Actualizar','Refresh'),()=>run(duo));
   }
   async function reverse(){
     const r=await execute('reverse');if(!valid())return;frame(reverse,'Julie Strikes Back');
     if(!menu.host){el('p',t('Escribe una pregunta para Jesús en ambos idiomas.','Write a question for Jesús in both languages.'));
       const es=el('textarea'),en=el('textarea'),answer=el('input');es.placeholder='Español';en.placeholder='English';answer.placeholder=t('Respuesta','Answer');
       btn(t('Enviar pregunta','Send question'),()=>run(async()=>{await execute('reverse_add',null,JSON.stringify({es:es.value,en:en.value,answer:answer.value}));await reverse();}));
     }
     if(!r.length)el('p',t('Aquí aparecerán las preguntas de Julie.','Julie’s questions will appear here.'));
     r.forEach(q=>{el('h3',q.prompt[lang]);if(q.revealed)el('p',q.answer);else{const field=el('input');field.placeholder=t('Tu respuesta','Your answer');btn(t('Comparar','Compare'),()=>run(async()=>{await execute('reverse_guess',q.id,field.value);await reverse();}));}if(q.guess)el('p','Jesús · '+q.guess);});
   }
   async function studio(){
     const draft=await execute('studio');if(!valid())return;let index=0;
     function editor(){
       frame(editor,'Studio');const questions=draft.questions,q=questions[index];el('p',t('Edita el borrador. Guardarlo conserva la edición jugable.','Edit your draft. Saving keeps the playable edition intact.'));
       const select=el('select');questions.forEach((_,i)=>{const o=el('option',String(i+1),select);o.value=i;});select.value=index;select.onchange=()=>{index=Number(select.value);editor();};
       for(const l of ['es','en']){const lab=el('label',l==='es'?'Español':'English');const prompt=el('textarea',null,lab);prompt.value=q.prompt[l];prompt.oninput=()=>q.prompt[l]=prompt.value;
         q.options.forEach((o,i)=>{const name=el('label',String.fromCharCode(65+i),lab);const f=el('input',null,name);f.value=o[l];f.oninput=()=>o[l]=f.value;});}
       const lab=el('label',t('Respuesta correcta','Correct answer'));const key=el('select',null,lab);
       q.options.forEach((o,i)=>{const n=el('option',String.fromCharCode(65+i),key);n.value=o.id;});key.value=q.correct_option_id;key.onchange=()=>q.correct_option_id=key.value;
       for(const [step,es,en] of [[-1,'Mover antes','Move up'],[1,'Mover después','Move down']]){const j=index+step;btn(t(es,en),()=>{[questions[j],questions[index]]=[questions[index],questions[j]];index=j;editor();}).disabled=j<0||j>=questions.length;}
       const imports=el('details');el('summary',t('Importar Excel ES + EN','Import Excel ES + EN'),imports);
       const files=['es','en'].map(l=>{const label=el('label',l.toUpperCase(),imports);const f=el('input',null,label);f.type='file';f.accept='.xlsx';return f;});
       btn(t('Cargar las dos hojas','Load both sheets'),()=>run(async()=>{
         const [es,en]=await Promise.all(files.map(f=>readJxJWorkbook(f.files[0])));
         const updated=structuredClone(questions);
         for(let i=0;i<50;i++){
           const item=updated.find(x=>x.id==='q'+String(i+1).padStart(2,'0'));
           if(!item || Number(es[i].H)!==Number(en[i].H) || ![1,2,3,4].includes(Number(es[i].H)))throw Error('Answer mismatch');
           for(const [l,row] of [['es',es[i]],['en',en[i]]]){item.prompt[l]=row.A;item.explanation[l]=row.K||'';item.options.forEach((o,j)=>o[l]=row['CDEF'[j]]);}
           item.correct_option_id=item.options[Number(es[i].H)-1].id;
         }
         questions.splice(0,50,...updated);editor();
       }),imports);
       btn(t('Guardar borrador','Save draft'),()=>run(async()=>{const d=await execute('save',draft.revision,JSON.stringify(questions));draft.revision=d.revision;el('p',t('Borrador guardado.','Draft saved.'));}));
       btn(t('Aplicar borrador guardado','Apply saved draft'),()=>run(async()=>{if(confirm(t('¿Usar el borrador guardado y reiniciar tu prueba?','Use the saved draft and restart your preview?'))){await execute('apply',draft.revision);await home();}}));
     }editor();
   }
   await run(home);
 }
 const previousContent=contentPage;
 contentPage=async function(kind,version){
   if(kind!==quizMenuPage)return previousContent(kind,version);
   const user=state.profile?.id;
   if(!user || state.demo)return;
   const allowed=await execute('available');
   if(state.version!==version || state.profile?.id!==user)return;
   if(!allowed)return navigate('home');
   const root=document.createElement('section');
   root.id='quiz-preview';
   root.setAttribute('aria-label','JxJ Quiz');
   root.setAttribute('aria-live','polite');
   document.querySelector('#main').replaceChildren(root);
   return renderQuiz(root);
 };
 window.JxJQuizPreview={attach,artwork};
})();
