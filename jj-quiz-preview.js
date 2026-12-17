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
   const center=async(op,p={})=>{
     const {data,error}=await db.rpc('jxj_pair_center',{op,p});
     if(error||!valid())throw error||Error();return data;
   };
   function task(button,fn){
     button.onclick=async()=>{
       if(button.disabled)return;
       button.disabled=true;
       try{await fn()}catch(e){if(valid())alert(e.message==='Changed'||e.message==='Draft changed'?t('La edición cambió. Vuelve a abrirla o guarda una copia.','This edition changed. Reopen it or save a copy.'):t('No se confirmó el cambio. Revisa tu conexión y vuelve a intentar.','Change unconfirmed. Check your connection and retry.'))}
       finally{button.disabled=false}
     };
   }
   function card(){
     const box=el('article');box.className='pair-sheet';return box;
   }
   async function library(){
     const sets=await center('list');
     frame(library,t('Nuestros quizzes','Our quizzes'));pair(2);
     btn(t('+ Crear set','+ Create set'),()=>compose());
     el('p',t('El autor ve cada respuesta confirmada en vivo.','The author can follow each confirmed answer live.'));
     for(const r of sets){
       const box=card();
       el('small',new Date(r.created).toLocaleDateString(lang)+' · '+r.done+' / '+r.total,box);
       el('h3',r.title,box);el('p',names[r.author]+' → '+names[r.recipient],box);
       const progress=el('progress',null,box);progress.max=r.total;progress.value=r.done;
       if(r.recipient===state.profile.handle)btn(r.done===r.total?t('Resultado','Result'):r.done?t('Continuar','Resume'):t('Jugar','Play'),()=>run(()=>answer(r.id)),box);
       if(r.author===state.profile.handle){
         btn(r.done===r.total?t('Ver respuestas','View answers'):t('Ver en vivo','Watch live'),()=>run(()=>watch(r.id)),box);
         btn(r.done?t('Crear otra edición','Make new edition'):t('Editar','Edit'),()=>run(async()=>compose(await center('watch',{id:r.id}))),box);
       }
     }
     const box=card();el('h3',t('Los secretos de nosotros','The secrets of us'),box);
     el('p','Jesús → Julissa · 50',box);
     btn(t('Abrir original','Open original'),()=>run(home),box);
     if(menu.host)btn(t('Ver respuestas en vivo','Watch answers live'),()=>run(()=>watch(null)),box);
   }
   function compose(r={}){
     const fresh=()=>({prompt:{es:'',en:''},options:['A','B','C','D'].map(id=>({id,es:'',en:''})),correct_option_id:'A'});
     const qs=r.questions||[fresh()];let i=0,title=r.title||'',recipient=r.recipient||(menu.host?'julisa':'jesus');
     const edit=r.id&&!r.answers.length;
     function draw(){
       frame(draw,t('Taller de preguntas','Question studio'));
       const box=card(),q=qs[i];
       function field(label,value,change,parent=box){
         const l=el('label',label,parent),f=el('input',null,l);f.value=value;f.oninput=()=>change(f.value);return f;
       }
       field(t('Nombre del set','Set name'),title,v=>title=v).maxLength=80;
       function pick(label,opts,value,change,parent=box){
         const s=el('select',null,el('label',label,parent));
         for(const [id,name] of opts)el('option',name,s).value=id;
         s.value=value;s.onchange=()=>change(s.value);
       }
       pick(t('Para','For'),Object.entries(names),recipient,v=>recipient=v);
       pick(t('Pregunta','Question'),qs.map((x,j)=>[j,(j+1)+' · '+(x.prompt[lang]||'…').slice(0,42)]),i,v=>{i=+v;draw()});
       const other=lang==='es'?'en':'es';
       for(const l of [lang,other]){
         const area=l===lang?box:el('details',null,box);
         if(area!==box)el('summary',t('English · opcional','Español · optional'),area);
         field(l==='es'?'Pregunta':'Question',q.prompt[l],v=>q.prompt[l]=v,area);
         q.options.forEach((o,j)=>field('ABCD'[j],o[l],v=>o[l]=v,area));
       }
       pick(t('Correcta','Correct answer'),q.options.map((o,j)=>[o.id,'ABCD'[j]]),q.correct_option_id,v=>q.correct_option_id=v);
       btn(t('+ Pregunta','+ Question'),()=>{i=qs.push(fresh())-1;draw()},box).disabled=qs.length>=100;
       if(qs.length>1)btn(t('Quitar pregunta','Remove question'),()=>{qs.splice(i,1);i=Math.min(i,qs.length-1);draw()},box);
       const save=btn(edit?t('Guardar cambios','Save changes'):t('Publicar set','Publish set'),null);
       task(save,async()=>{
         if(!title.trim())return alert(t('Ponle un nombre al set.','Name your set.'));
         const questions=structuredClone(qs);
         for(const [j,x] of questions.entries()){
           for(const f of [x.prompt,...x.options])for(const l of ['es','en'])f[l]=String(f[l]||'').trim()||String(f[l==='es'?'en':'es']||'').trim();
           if(!x.prompt.es||['es','en'].some(l=>new Set(x.options.map(o=>o[l].toLowerCase()).filter(Boolean)).size!==4)){
             i=j;draw();return alert(t('Completa la pregunta y cuatro opciones distintas.','Enter a question and four distinct choices.'));
           }
         }
         await center('publish',{title,recipient,questions,...(edit?{id:r.id,rev:r.rev}:{})});
         await library();
       });
       if(edit)btn(t('Guardar como copia','Save a copy'),()=>compose({title,recipient,questions:qs}));
     }draw();
   }
   function results(r,box){
     box.replaceChildren();
     const correct=r.answers.filter((id,i)=>r.questions[i].correct_option_id===id).length;
     el('h3',r.answers.length+' / '+r.questions.length+' · '+correct+t(' aciertos',' correct'),box);
     r.answers.map((id,i)=>[id,i]).reverse().forEach(([id,i])=>{
       const q=r.questions[i],value=k=>q.options.find(o=>o.id===k)?.[lang]||'—';
       el('strong',(i+1)+'. '+q.prompt[lang],box);
       el('p',(q.correct_option_id===id?'✓ ':'✗ ')+value(id)+(q.correct_option_id===id?'':' · ✓ '+value(q.correct_option_id)),box);
     });
   }
   async function watch(id){
     const reload=()=>watch(id);frame(reload,t('Respuestas en vivo','Live answers'));
     btn(t('Mis sets','My sets'),()=>run(library));
     const note=el('p'),box=card();let last=-1;
     async function poll(){
       if(!valid()||!box.isConnected)return;
       try{
         const r=await center(id?'watch':'original',{id});
         if(!box.isConnected)return;
         const done=r.answers.length===r.questions.length;
         note.textContent=(r.title||'JxJ Quiz')+' · '+(done?t('Terminado','Finished'):t('En vivo · cada 3 s','Live · every 3s'));
         if(last!==r.answers.length){results(r,box);last=r.answers.length}
         if(done)return;
       }catch{note.textContent=t('Reconectando…','Reconnecting…')}
       setTimeout(poll,3000);
     }await poll();
   }
   async function answer(id,r){
     r=r||await center('play',{id});
     frame(()=>answer(id),r.title);
     btn(t('Mis sets','My sets'),()=>run(library));
     if(r.answers)return results(r,card());
     el('small',(r.position+1)+' / '+r.total+' · '+names[r.author]+t(' ve tus respuestas en vivo',' can watch your answers live'));
     pair(r.position%5);
     const box=card();el('h3',r.prompt[lang],box);let choice;
     const buttons=r.options.map((o,j)=>btn('ABCD'[j]+' · '+o[lang],()=>{
       choice=o.id;buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));ok.disabled=false;
     },box));
     const ok=btn(t('Confirmar respuesta','Confirm answer'),null);ok.disabled=true;
     task(ok,async()=>{const next=await center('answer',{id,position:r.position,rev:r.rev,choice});if(ok.isConnected)await answer(id,next)});
   }
   async function home() {
     menu=await execute('menu');art=await artwork();if(!valid())return;
     frame(home,t('Los secretos de nosotros','The secrets of us'));pair(0);
     const recent=await center('list').catch(()=>null);
     if(!valid()||activeScreen!==home)return;
     if(recent?.length){
       const r=recent[0],box=card();
       el('small',t('Último set','Latest set')+' · '+r.done+' / '+r.total,box);
       el('h3',r.title,box);
       el('p',names[r.author]+' → '+names[r.recipient],box);
       if(r.recipient===state.profile.handle)btn(r.done===r.total?t('Resultado','Result'):t('Responder','Answer'),()=>run(()=>answer(r.id)),box);
       if(r.author===state.profile.handle)btn(t('Seguir respuestas','Follow answers'),()=>run(()=>watch(r.id)),box);
     }
     el('p',t('Cincuenta preguntas. Siete recuerdos. Una historia que aún se escribe.','Fifty questions. Seven memories. One story still being written.'));
     btn(t('Mis sets · Crear y ver en vivo','My sets · Create and watch live'),()=>run(library));
     if(!menu.host)el('small',t('Jesús puede seguir tus respuestas confirmadas en vivo.','Jesús can follow your confirmed answers live.'));
     if(menu.host)el('small',t('Tu prueba privada · Sin premios','Your private preview · No rewards'));
     btn(menu.position===50?t('Ver resultado','View result'):menu.position?t('Continuar','Continue'):t('Empezar','Start'),()=>run(async()=>{mode='main';selected=null;removed=[];view=await execute('open');play();}));
     btn(t('Mis recuerdos','My memories'),()=>run(memories));
     btn(t('Otros modos','Other modes'),()=>run(modes));
     if(menu.host)btn(t('Studio · Editar las 50 preguntas','Studio · Edit the 50 questions'),()=>run(studio));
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
       const select=el('select');questions.forEach((_,i)=>{const o=el('option',(i+1)+' · '+questions[i].prompt[lang].slice(0,44),select);o.value=i;});select.value=index;select.onchange=()=>{index=Number(select.value);editor();};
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
       const note=el('p',t('Publicar crea un set nuevo para Julie. El original conserva su avance y premios.','Publishing creates a new set for Julie. The original keeps progress and rewards.'));
       const save=btn(t('Guardar borrador','Save draft'),null),publish=btn(t('Guardar y publicar edición','Save and publish edition'),null);
       async function persist(send){
         const bad=questions.findIndex(x=>['es','en'].some(l=>!x.prompt[l].trim()||new Set(x.options.map(o=>o[l].trim().toLowerCase()).filter(Boolean)).size!==4));
         if(bad>=0){index=bad;editor();return alert(t('Revisa las dos traducciones y las cuatro opciones distintas.','Check both translations and four distinct options.'))}
         const title=send?prompt(t('Nombre de la edición para Julie','Edition name for Julie'),'JxJ · '+(draft.revision+1)):null;
         if(send&&!title?.trim())return;
         root.inert=true;
         try{
           const d=await execute('save',draft.revision,JSON.stringify(questions));
           draft.revision=d.revision;
           note.textContent=t('Borrador guardado','Draft saved')+' · '+d.revision;
           if(send&&valid()){
             await center('publish',{title:title.trim().slice(0,80),recipient:'julisa',questions:d.questions});
             await library();
           }
         }finally{root.inert=false}
       }
       task(save,()=>persist(false));task(publish,()=>persist(true));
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
