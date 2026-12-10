'use strict';
(() => {
  const eventPage = 'anniversary-jxj';
  const shortsPage = 'shorts-jxj';
  const previewPage = 'anniversary-preview';
  const isOwner = () => state.profile?.handle === 'jesus';
  const isCouple = () => ['jesus', 'julisa'].includes(state.profile?.handle);
  const button = (action, es, en, value = '', disabled = false) =>
    `<button type="button" class="btn" data-anniversary-action="${action}" data-value="${value}" ${disabled ? 'disabled' : ''}>${bi(es,en)}</button>`;
  const branches = {
    horror: {
      label: ['Peli de terror', 'Horror movie'],
      ending: ['El guardián del sillón', 'Guardian of the couch'],
      story: ['Algo raspa del otro lado de la puerta. Jesús promete investigar desde una distancia prudente: debajo de la cobija. Julie abre la puerta y encuentra una bolsa de botanas que se cayó.',
        'Something scrapes at the door. Jesús promises to investigate from a safe distance: under the blanket. Julie opens the door and finds a bag of snacks that fell over.']
    },
    dance: {
      label: ['Bailar', 'Dance'],
      ending: ['La vuelta inventada', 'The freestyle spin'],
      story: ['Julie da una vuelta. Jesús da dos y termina mirando a la pared. «Era la coreografía», dice, y Julie vuelve a dar el paso para que puedan terminar juntos.',
        'Julie spins once. Jesús spins twice and ends up facing the wall. “That was choreography,” he says. Julie does the step again so they can finish together.']
    },
    both: {
      label: ['Las dos', 'Both'],
      ending: ['El susto con coreografía', 'The choreographed scare'],
      story: ['Ponen la película y practican un paso mientras carga. El primer susto cae justo en el giro. Los dos saltan a la vez y le ponen nombre al paso nuevo: el brinquito JxJ.',
        'They start the movie and practice a move while it loads. The first jump scare lands right on the spin. They both jump in sync and name their new move the JxJ Hop.']
    }
  };
  const comic = [
    ['La llamada','The call','Si pudiéramos salir ahorita, ¿adónde iríamos?','If we could go out right now, where would we go?'],
    ['Una pregunta más','One more question','¿Qué detalle de nuestra primera cita todavía recuerdas?','What little detail do you remember from our first date?'],
    ['Entre estrellas','Among the stars','¿Qué palabra me enseñarías en tu idioma esta noche?','What word would you teach me in your language tonight?'],
    ['Buenas noches','Good night','¿Qué te gusta escuchar antes de dormir?','What do you like to hear before falling asleep?'],
    ['La primera luz','First light','¿Qué prepararíamos para desayunar juntos?','What would we make for breakfast together?'],
    ['Aquí sigo','Still here','¿Qué te gustaría repetir en nuestro próximo aniversario?','What would you like to do again on our next anniversary?']
  ];
  const symbols = [
    ['☾', 'Luna', 'Moon'], ['✦', 'Estrella', 'Star'], ['♡', 'Corazón', 'Heart'], ['◇', 'Rombo', 'Diamond']
  ];
  const correctTiles = [7,1,10,4,2,9,5,12,11,6,8,3];
  const beats = 16, beatSpacing = 900, danceGoal = 12, danceLevels = 3;
  const beatWindow = wins => [350,300,250][Math.min(2,wins||0)];
  const beatPatterns = [
    Array.from({length:16},(_,i)=>i*900),
    [0,750,1650,2600,3500,4150,5100,6050,7000,7800,8750,9550,10500,11250,12400,13500],
    [0,650,1500,2550,3350,4000,5050,5700,6750,7550,8550,9250,10350,11100,12300,13500]
  ];
  const patternFor = wins => beatPatterns[Math.min(2,wins||0)];
  function closestBeat(elapsed,wins){
    return patternFor(wins).reduce((best,at,i,pattern)=>Math.abs(at-elapsed)<Math.abs(pattern[best]-elapsed)?i:best,0);
  }
  const shortTitle = ['La sorpresa menos secreta', 'The worst-kept surprise'];
  const sprites = (pajamas = false) => ['jesus', 'julisa'].map(handle => pajamas
    ? `<img alt="" class="ann-sprite ann-${handle}" src="assets/bombitas/matching-pajamas-v2-${handle}.webp">`
    : `<span class="ann-sprite ann-${handle} ann-atlas"></span>`).join('');
  const journey = [
    ['La aventura','The adventure','☾'],
    ['El ruido','The noise','✦'],
    ['Al mismo ritmo','In sync','♫'],
    ['Cinco minutos más','Five more minutes','♡'],
    ['El amanecer','The sunrise','◇'],
    ['Nuestra sorpresa','Our surprise','✧']
  ];
  function journeyBar(stage) {
    return `<ol class="ann-journey" aria-label="${say('Progreso del aniversario','Anniversary progress')}">${journey.map(([es,en,icon],i)=>`<li class="${i<stage?'done':i===stage?'current':''}" ${i===stage?'aria-current="step"':''}><span aria-hidden="true">${i<stage?'✓':icon}</span><small>${bi(es,en)}</small></li>`).join('')}</ol>`;
  }
  function chapterArt(stage, asTile = false) {
    if (stage===5) return '';
    const outfit = stage===1 || stage===3 ? 'sleep' : stage===2 ? 'dance' : stage===4 ? 'morning' : 'midnight';
    const motif = ['☾','✦','♫','♡','☀'][stage];
    const tag = asTile ? 'span' : 'div';
    return `<${tag} class="ann-chapter-art ann-art-${stage} ann-outfit-${outfit}${asTile?' ann-puzzle-art':''}" aria-hidden="true">
      <span class="ann-art-stars">✧　·　✦　·　✧</span><span class="ann-art-motif">${motif}</span>
      ${sprites(outfit==='sleep')}<span class="ann-art-glow"></span>
      <span class="ann-art-label">J <b>♡</b> J</span></${tag}>`;
  }
  let unlocked = null;
  let homeOverride = null, homeOverrideUser = null, homeRequest = 0;
  const manualHome = () => homeOverrideUser === state.profile?.id ? homeOverride : null;
  async function refreshAnniversaryHome() {
    if (!isCouple() || state.demo) return;
    const user = state.profile.id, request = ++homeRequest;
    try {
      const res = await db.from('jj_december3_settings').select('anniversary_home').eq('id',1).single();
      if (res.error) throw res.error;
      if (request !== homeRequest || user !== state.profile?.id) return;
      homeOverrideUser = user; homeOverride = res.data.anniversary_home;
      if (state.page === 'home') paintAnniversaryHome();
      paintSectionVisibility();
    } catch(e) { console.warn('Anniversary Home settings',e); }
  }

  menus.push([eventPage, '✦', 'Nuestro aniversario'], [shortsPage, '▸', 'Shorts JxJ'], [previewPage, '▧', 'Vista previa del aniversario']);
  const previousAllowed = sectionAllowed;
  sectionAllowed = function(page) {
    if (page === eventPage) return isCouple() && (manualHome() === true || previousAllowed('flowers'));
    if (page === previewPage) return isOwner();
    if (page === shortsPage) return isCouple() && (manualHome() === true || previousAllowed('flowers')) && unlocked === state.profile.id;
    return previousAllowed(page);
  };
  const previousVisibility = paintSectionVisibility;
  paintSectionVisibility = function() {
    previousVisibility();
    const card = $('#anniversary-home');
    if (card) card.hidden = manualHome() === false || !sectionAllowed(eventPage);
    for (const route of [eventPage,previewPage]) {
      const link = document.querySelector(`[data-nav="${route}"]`);
      if (link) link.hidden = true;
    }
  };

  const read = async (action = 'read', value = null, round = null) => {
    const sentAt = Date.now();
    const data = await rpc('jj_anniversary', {p_action:action, p_value:value, p_round:round});
    return {data, offset: (data.server_time ?? Date.now()) - (sentAt + Date.now()) / 2};
  };
  function refreshShorts(owner, data) {
    if (state.profile?.id !== owner) return;
    if (data.unlocked_at) unlocked = owner;
    paintSectionVisibility();
  }
  const previousShell = shell;
  shell = function() {
    previousShell();
    if (isCouple() && !state.demo && unlocked !== state.profile.id) {
      const owner = state.profile.id;
      read().then(({data}) => refreshShorts(owner, data)).catch(() => {});
    }
  };
  const previousFlowers = flowers;
  flowers = async function(version) {
    const pending = previousFlowers(version);
    if (isCouple()) {
      const main = $('#main');
      const append = () => {
        if (state.version !== version || !main.isConnected || $('#anniversary-event-card',main)) return;
        main.insertAdjacentHTML('beforeend', `<article class="ann-panel ann-event-card" id="anniversary-event-card">
          <h2>${bi('Nuestro aniversario','Our anniversary')}</h2>
          <p>${bi('Hasta que salga el sol','Until the sun comes up')}</p>
          ${button('open','Abrir aniversario','Open anniversary')}</article>`);
        $('#anniversary-event-card button', main).onclick = () => navigate(eventPage);
      };
      const observer = new MutationObserver(append);
      observer.observe(main,{childList:true});
      JJ.cleanups.push(() => observer.disconnect());
      append();
    }
    await pending;
  };

  function paintAnniversaryHome() {
    const override=manualHome();
    const visible=isCouple()&&!state.demo&&(override===true||(override===null&&(!isOwner()||localStorage.getItem('jj-show-anniversary-home')==='yes')));
    if(!visible){$('#anniversary-home')?.remove();return;}
    const existing=$('#anniversary-home');if(existing){existing.hidden=!sectionAllowed(eventPage);return;}
    const main=$('#main');
    if(!main || state.page!=='home')return;
    const welcome=main.querySelector('.welcome');
    (welcome||main).insertAdjacentHTML(welcome?'afterend':'afterbegin', `<section id="anniversary-home" ${sectionAllowed(eventPage) ? '' : 'hidden'} class="ann-panel ann-entry">
      <div><h2>${bi('Nuestro aniversario','Our anniversary')}</h2>
      <p>${bi('Una aventura para jugar juntos.','An adventure to play together.')}</p></div>
      ${button('enter','Abrir aniversario','Open anniversary')}</section>`);
  }
  // Handle the current button even if Home replaces the card after rendering.
  async function openFromHome(event) {
    const entry=event.target.closest?.('#anniversary-home [data-anniversary-action="enter"]');
    if(!entry || state.page!=='home' || !isCouple() || entry.disabled)return;
    event.preventDefault();
    event.stopPropagation();
    entry.disabled=true;
    entry.setAttribute('aria-busy','true');
    try { await navigate(eventPage); }
    finally {
      if(entry.isConnected){
        entry.disabled=false;
        entry.removeAttribute('aria-busy');
      }
    }

  }
  document.addEventListener('click',openFromHome,true);
  const previousHome = home;
  home = function() {
    previousHome();
    paintAnniversaryHome();
    refreshAnniversaryHome();
  };
  setInterval(()=>{if(state.page==='home'&&!document.hidden)refreshAnniversaryHome();},6000);

  const previousProfile = profilePage;
  profilePage = async function(version) {
    await previousProfile(version);
    if (version !== state.version || !isOwner()) return;
    if(!state.demo)await refreshAnniversaryHome();
    if(version!==state.version||!isOwner())return;
    const main = $('#main'), uid=state.profile.id;
    const heading = main.querySelector('.page-heading');
    (heading || main).insertAdjacentHTML(heading?'afterend':'afterbegin', `<section class="ann-panel" id="anniversary-profile">
      <h2>${bi('Nuestro aniversario','Our anniversary')}</h2>
      <div class="ann-actions">${button('preview','Ver vista previa','Open preview')} ${button('enter','Abrir aniversario','Open anniversary')}</div>
      <div class="ann-actions"><button class="btn secondary" type="button" id="ann-show-home">${bi('Mostrar en Inicio','Show on Home')}</button><button class="btn secondary" type="button" id="ann-auto-home">${bi('Visibilidad original','Original visibility')}</button></div>
      <p id="ann-home-status" role="status"></p>
      <p>${bi('Controla la tarjeta de Inicio de ambos perfiles sin reiniciar la aventura.','Control the Home card for both profiles without resetting the adventure.')}</p></section>`);
    const panel=$('#anniversary-profile'), toggle=$('#ann-show-home'), auto=$('#ann-auto-home'), status=$('#ann-home-status');
    const paint=()=>{if(!panel.isConnected)return;const value=manualHome();toggle.innerHTML=value===true?bi('Quitar del Inicio','Remove from Home'):bi('Mostrar en Inicio','Show on Home');status.innerHTML=value===true?bi('Mostrado para ambos','Shown for both'):value===false?bi('Oculto del Inicio','Hidden from Home'):bi('Visibilidad original','Original visibility');toggle.disabled=state.demo;auto.disabled=toggle.disabled||value===null;if(!state.demo && homeOverrideUser!==uid){toggle.innerHTML=bi('Reintentar conexión','Retry connection');status.innerHTML=bi('No pudimos leer el ajuste.','Could not read this setting.');}};
    const save=async value=>{if(state.demo||!isOwner()||state.profile.id!==uid)return;toggle.disabled=auto.disabled=true;++homeRequest;try{const res=await db.from('jj_december3_settings').update({anniversary_home:value}).eq('id',1).select('anniversary_home').single();if(res.error)throw res.error;if(state.profile?.id!==uid)return;homeOverrideUser=uid;homeOverride=res.data.anniversary_home;paint();}catch(e){paint();if(panel.isConnected)status.innerHTML=bi('No se pudo guardar.','Could not save.');}};
    paint();toggle.onclick=async()=>{if(homeOverrideUser===uid)return save(manualHome()!==true);toggle.disabled=true;await refreshAnniversaryHome();paint();};auto.onclick=()=>save(null);
    $('#anniversary-profile [data-anniversary-action="preview"]').onclick = () => navigate(previewPage);
    $('#anniversary-profile [data-anniversary-action="enter"]').onclick = () => navigate(eventPage);
  };

  const previousNavigate = navigate;
  navigate = async function(page) {
    if (![eventPage,shortsPage,previewPage].includes(page)) return previousNavigate(page);
    if (!isCouple() || (page === previewPage && !isOwner())) return previousNavigate('home');
    if (!isOwner() && manualHome()!==true) { const uid=state.profile.id, version=state.version; await refreshAnniversaryHome(); if(state.profile?.id!==uid||state.version!==version)return; if(manualHome()!==true&&!previousAllowed('flowers'))return previousNavigate('home'); }
    jjCleanup();
    clearTimers();
    state.page = page;
    const version = ++state.version, owner = state.profile.id;
    const current = () => state.version === version && state.profile?.id === owner;
    rememberRoute(historyRoute(page));
    shell();
    window.scrollTo(0,0);
    const root = $('#main');
    root.innerHTML = `<section class="ann-panel"><p role="status">${bi('Cargando…','Loading…')}</p></section>`;
    try {
      if (page !== shortsPage) await eventRoom(root,current,owner,page===previewPage);
      else {
        const {data} = await read();
        if (!current()) return;
        refreshShorts(owner,data);
        root.innerHTML = `<section class="ann-panel"><h1>Shorts JxJ</h1>${data.unlocked_at
          ? `<h2>${bi(...shortTitle)}</h2><div class="ann-scene ann-cover" aria-hidden="true">${sprites()}<span class="ann-bouquet">💐</span><span class="ann-gift">🎁</span></div>${button('play','Ver episodio','Play episode')}`
          : `<p>${bi('Resuelvan el rompecabezas del aniversario para abrir este apartado.','Solve the anniversary puzzle together to open this section.')}</p>`}
          ${button('back','Volver al aniversario','Back to the anniversary')}</section>`;
        root.querySelector('[data-anniversary-action="play"]')?.addEventListener('click', () => playShort(root,current));
        root.querySelector('[data-anniversary-action="back"]').onclick = () => navigate(eventPage);
      }
    } catch (error) {
      if (!current()) return;
      console.error(error);
      root.innerHTML = `<section class="ann-panel"><p>${bi('No pudimos cargar el aniversario.','Could not load the anniversary.')}</p>${button('retry','Reintentar','Try again')}</section>`;
      root.querySelector('button').onclick = () => navigate(page);
    }
  };

  const readout = (es,en) => `<p>${bi(es,en)}</p>`;
  const comicDialogues = [
    [['julisa','Una pregunta y nos dormimos, ¿sí?','One question and then we sleep, okay?'],['jesus','Sí. ¿Cuándo te vuelvo a ver?','Okay. When do I get to see you again?']],
    [['jesus','¿Y si la próxima vez te llevo flores de papel?','What if I bring you paper flowers next time?'],['julisa','No, no, no… ¿y quién dijo que tiré las otras?','No, no, no… who said I threw the others away?']],
    [['julisa','¿Sigues buscando cómo decirlo en inglés?','Still trying to figure out how to say it in English?'],['jesus','Sí… pero «te extraño» me sale más bonito en español.','Yeah… but “I miss you” sounds sweeter when I say it in Spanish.']],
    [['jesus','Buenas noches, Julie. Ahora sí voy a colgar.','Good night, Julie. I’m really hanging up this time.'],['julisa','Buenas noches, Silly. Tú primero.','Good night, Silly. You first.']],
    [['jesus','Julie… dejaste la llamada abierta. Ya salió el sol.','Julie… you left the call on. The sun’s up.'],['julisa','Tú también. Cinco minutos más…','So did you. Five more minutes…']],
    [['julisa','¿Sigues ahí?','Are you still there?'],['jesus','Aquí sigo. Y ya sé qué flores voy a hacerte.','I’m still here. And I know what flowers I’m making you.']]
  ];
  // Each letter directs one second. Frames 0–7 use poses, 8–15 use blink.
  const actions={
    l:[0,0,0,0,0,9,8,0], n:[0,0,9,10,10,9,0,0],
    t:[0,1,1,0,1,1,0,0], T:[1,2,2,2,2,2,1,0],
    w:[0,11,11,11,11,11,11,0], h:[0,3,3,3,3,3,3,0],
    b:[0,9,10,10,10,10,9,0], f:[0,4,4,4,4,4,4,4],
    F:[4,4,5,5,5,5,5,5], r:[5,5,5,4,4,4,4,0],
    y:[9,6,6,6,6,6,6,9], d:[9,8,8,7,7,7,12,12],
    s:[12,12,12,12,13,13,13,13], z:[13,13,13,13,12,12,12,12],
    a:[12,12,14,14,14,15,15,15], p:[15,15,14,14,14,15,15,15],
    u:[15,15,14,14,9,9,0,0], e:[15,14,14,12,12,12,12,12]
  };
  // Jesús, Julie. Groups of four seconds keep the two tracks aligned.
  const direction=[
    ['wlnl nlbn llnt tTtt Ttbh nlhb','wtTt tTlt Ttnl nllb hlnb hbln'],
    ['ntTt ttfF FFrr blnl hlnf FFrb','llnl nlhb lntt Tthf FFrh lnhb'],
    ['lnbl bnlb nllt tTtt lbtt Ttbn','ntTt tTlt Tthl nlbn lnhb blnh'],
    ['ytTt tltw nnly nbyd szsz szsz','lnyl nlnl tTtt twyn ydsz szsz'],
    ['szap uytt Ttlt Ttnl nlnh blnl','szsz szap pesz aput tyyd szsz'],
    ['lnbl lnnl nltt Tttf FFrb fFFr','szap uyTt tltn lblh nlhf FFrh']
  ].map(pair=>pair.map(track=>track.replaceAll(' ','')));
  function shotAt(page,actor,ms){
    const tick=Math.max(0,Math.min(191,Math.floor(ms/125)));
    const cue=direction[page][actor][Math.floor(tick/8)];
    const pose=actions[cue][tick%8];
    return {pose,cue,col:pose%4,row:actor+(pose%8>=4?2:0),sheet:pose>=8?'blink':'poses'};
  }
  function comicPage(page) {
    const [es,en,qEs,qEn]=comic[page];
    const times=['23:40','00:35','02:10','03:48','06:15','07:02'];
    const cast=['jesus','julisa'].map(who=>`<div class="ann-bedroom ann-room-${who}"><div class="ann-performer"><i class="ann-cel"></i></div></div>`).join('');
    return `<figure class="ann-comic ann-motion-comic ann-night" data-comic-page="${page}">
      <div class="ann-strip"><time>${times[page]}</time><strong>${bi(es,en)}</strong><span>${page+1} / ${comic.length}</span></div>
      <div class="ann-nightline" aria-hidden="true">${comic.map((_,i)=>`<i class="${i<=page?'lit':''}"></i>`).join('')}</div>
      <div class="ann-scene ann-frame-${page}" data-first-speaker="${comicDialogues[page][0][0]}" aria-hidden="true">
        <div class="ann-rooms">${cast}</div><span class="ann-comic-progress"></span>
      </div>
      <figcaption aria-live="polite">${comicDialogues[page].map(([who,a,b])=>`<p class="ann-line-${who}"><b>${who==='jesus'?'Jesús':'Julie'}</b>${bi(a,b)}</p>`).join('')}</figcaption>
      <details class="ann-talk"><summary>${bi('Una pregunta para los dos','A question for both of you')}</summary><p>${bi(qEs,qEn)}</p><small>${bi('Cuéntenselo en voz alta si quieren.','Share your answers out loud if you like.')}</small></details>
      <div class="ann-comic-tools">${button('comic-pause','Pausar','Pause')}<input type="range" min="0" max="24000" step="100" value="0" aria-label="${say('Tiempo de escena','Scene time')}"><output>0:00 / 0:24</output>${button('comic-replay','Repetir','Replay')}</div></figure>`;
  }
  function bindComic(figure) {
    if(!figure || figure.dataset.bound) return;
    figure.dataset.bound='yes';
    const page=Number(figure.dataset.comicPage);
    const input=figure.querySelector('input[type=range]');
    const progress=figure.querySelector('.ann-comic-progress');
    const pause=figure.querySelector('[data-anniversary-action="comic-pause"]');
    const output=figure.querySelector('output');
    const rooms=figure.querySelector('.ann-rooms');
    const actors=[...rooms.querySelectorAll('.ann-performer')].map(node=>({
      node,cel:node.firstElementChild,line:figure.querySelector(node.parentElement.classList.contains('ann-room-jesus')?'.ann-line-jesus':'.ann-line-julisa')
    }));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ms=0, paused=reduced, raf=0, last=0;
    function render(){
      const seconds=ms/1000;
      rooms.style.setProperty('--morning',page===4?Math.min(1,seconds/8):page===5?1:0);
      rooms.style.opacity=reduced?1:Math.min(1,.45+seconds*1.6);
      actors.forEach(({node,cel,line},i)=>{
        const {pose,cue,col,row,sheet}=shotAt(page,i,ms);
        const speaks='tT'.includes(cue);
        if(cel.dataset.pose!==String(pose)){
          cel.dataset.pose=pose;
          cel.style.backgroundImage='url("assets/anniversary-jxj/'+sheet+'.webp")';
          cel.style.backgroundPosition=(col*100/3)+'% '+(row*100/3)+'%';
        }
        line.classList.toggle('ann-speaking',speaks && !reduced);
        if(reduced)return;
        const breath=Math.sin(seconds*(i?3.4:3.1)+i);
        const beat=Math.sin(seconds*Math.PI*2);
        const tilt=(cue==='w'?4:cue==='h'?2:cue==='n'?2.5:.65)*beat;
        const lift=cue==='h'?Math.abs(beat)*3:speaks?Math.abs(beat)*1.25:0;
        node.style.transform=`translateY(${breath*.95-lift}%) rotate(${tilt}deg)`;
        node.parentElement.style.setProperty('--focus',1+.045*(1-Math.cos(Math.PI*seconds/12+(i===Number(comicDialogues[page][0][0]==='julisa')?Math.PI/2:-Math.PI/2))));
      });
      progress.style.transform='scaleX('+ms/24000+')';
      input.value=String(ms);
      const stamp='0:'+String(Math.floor(ms/1000)).padStart(2,'0')+' / 0:24';
      if(output.textContent!==stamp)output.textContent=stamp;
      pause.disabled=ms>=24000;
    }
    function tick(now){
      if(!figure.isConnected)return;
      if(last && !document.hidden)ms=Math.min(24000,ms+Math.min(now-last,125));
      last=now;render();
      if(!paused && ms<24000)raf=requestAnimationFrame(tick);
    }
    function restart(){
      cancelAnimationFrame(raf);last=0;render();
      if(!paused && ms<24000)raf=requestAnimationFrame(tick);
    }
    input.addEventListener('input',()=>{ms=Number(input.value);restart()});
    pause.addEventListener('click',()=>{
      paused=!paused;
      pause.innerHTML=paused?bi('Continuar','Resume'):bi('Pausar','Pause');
      restart();
    });
    if(reduced)ms=[4000,19500,12200,21000,15400,20500][page];
    restart();
  }
  function tile(piece) {
    return `<span class="ann-tile ann-tile-${correctTiles.indexOf(piece)}" aria-hidden="true"><span class="ann-dawn"></span></span>`;
  }

  function rehearsal() {
    const sequences = ['201302','3102031','01322031','320101203'];
    let data;
    function select(stage) {
      data = {available:true,stage,joined:['jesus','julisa'],route:'both',revision:0,sequence_round:0,
        clue:sequences[0],dance_ready:[],dance_round:0,dance_wins:0,dance_start:null,submitted:false,
        comic_read:[],tiles:Array(12).fill(0),puzzle_ready:[],unlocked_at:null};
    }
    select(0);
    async function request(action='read',value=null) {
      switch (action) {
        case 'route':
          data.route=value;
          data.stage=1;
          break;
        case 'sequence':
          if (value!==data.clue) throw Error('TRY_SEQUENCE');
          data.clue=sequences[++data.sequence_round];
          if (data.sequence_round===4) data.stage=2;
          break;
        case 'dance_ready':
          data.dance_round++;
          data.dance_start=Date.now()+3500;
          break;
        case 'dance_score':
          if ([...value].filter(c=>c==='1').length>=danceGoal && ++data.dance_wins>=danceLevels) data.stage=3;
          data.dance_start=null;
          break;
        case 'dance_retry':
          data.dance_start=null;
          break;
        case 'comic':
          data.stage=4;
          break;
        case 'place': {
          const [piece,slot]=value.split(':').map(Number);
          if (data.tiles[slot-1] && data.tiles[slot-1]!==piece) throw Error('OCCUPIED');
          data.tiles=data.tiles.map((id,i)=>i===slot-1?piece:id===piece?0:id);
          break;
        }
        case 'remove':
          data.tiles=data.tiles.map(id=>id===Number(value)?0:id);
          break;
        case 'confirm':
          if (data.tiles.some((id,i)=>id!==correctTiles[i])) throw Error('TRY_PUZZLE');
          data.stage=5;
          break;
      }
      if (action!=='read') data.revision++;
      return {data:{...data},offset:0};
    }
    return {select,request};
  }

  async function eventRoom(root,current,owner,preview=false) {
    const header = `<h1>${bi('Hasta que salga el sol','Until the sun comes up')}</h1>`;
    if (state.demo && !preview) {
      root.innerHTML = `<section class="ann-panel">${header}${readout('Entren con sus perfiles para jugar juntos.','Sign in with your profiles to play together.')}</section>`;
      return;
    }
    const me = state.profile.handle;
    const isJesus = me === 'jesus';
    const trial = preview ? rehearsal() : null;
    const request = trial?.request || read;
    let {data,offset} = await request();
    if (!current()) return;
    if (!preview) refreshShorts(owner,data);
    if (!data.available) {
      root.innerHTML = `<section class="ann-panel">${header}${readout('Disponible el 11 de diciembre.','Opens December 11.')}</section>`;
      return;
    }

    let busy = false, polling = false, notice = '', digits = '', piece = 0, page = 0;
    let offline = false, lastScoreAttempt = 0;
    let puzzleHint = null, puzzleHints = 0, puzzleFails = 0, sequenceFails = 0;
    let puzzleReference = false, combo = 0, bestCombo = 0, lastHit = -2;
    let storyStep = 0, snack = '', chosenRoute = '';
    let comicReview = false, endingReview = null, activeRound = 0, beatMask = Array(beats).fill(0), scoreSending = false, lastPulse;
    const context = value => JSON.stringify({...value,server_time:undefined});
    const status = (waitingEs,waitingEn) => readout(waitingEs,waitingEn);
    const symbol = digit => `<span aria-hidden="true">${symbols[digit][0]}</span> ${bi(...symbols[digit].slice(1))}`;

    function storyOptions(review = false) {
      return Object.entries(branches).map(([key,branch]) => button(review?'ending-preview':'route',...branch.label,key,busy)).join('');
    }
    const snacks = {
      popcorn:{icon:'🍿',label:['Palomitas','Popcorn'],reaction:['Julie: Perfecto, pero no te las acabes antes de que empiece la película.','Julie: Perfect, but don’t finish them before the movie starts.']},
      cookies:{icon:'🍪',label:['Galletas','Cookies'],reaction:['Jesús: Compartimos… aunque alguien se va a quedar con la última.','Jesús: We’ll share… though someone is getting the last one.']},
      cocoa:{icon:'☕',label:['Chocolate caliente','Hot cocoa'],reaction:['Julie: Con una cobija y chocolate, ya tenemos un buen plan.','Julie: With a blanket and cocoa, we already have a good plan.']}
    };
    function speech(who,es,en) {
      return `<div class="ann-story-speech ann-speaker-${who}"><span class="ann-story-face ann-face-${who}" aria-hidden="true"></span><div><strong>${who==='julisa'?'Julie':who==='jesus'?'Jesús':'Sani'}</strong><p>${bi(es,en)}</p></div></div>`;
    }
    function vignette(row,live=false) {
      return `<div class="ann-vignette ann-v${row}${live?' ann-live':''}" aria-hidden="true"><i></i></div>`;
    }
    function story() {
      const meter=`<div class="ann-story-meter"><span>${bi('Preparando la noche','Getting the night ready')}</span><strong>${storyStep+1}/3</strong></div><div class="ann-story-track"><i style="width:${(storyStep+1)*100/3}%"></i></div>`;
      if(storyStep===0) return meter+`<h2>${bi('El plan perfecto… según quién','The perfect plan… depending on who you ask')}</h2>
        ${speech('sani','¡Tres comidas! Ya no agreguen otras veinte ideas.','Three meals! Please don’t add another twenty ideas.')}
        ${speech('julisa','Bueno, ¿y qué vamos a comer mientras vemos la película?','Okay, what are we having during the movie?')}
        <p class="ann-story-question">${bi('Elige una botana para tu versión de la historia.','Pick a snack for your version of the story.')}</p>
        <div class="ann-snack-choices">${Object.entries(snacks).map(([key,item])=>button('story-snack',item.icon+' '+item.label[0],item.icon+' '+item.label[1],key)).join('')}</div>`;
      if(storyStep===1) return meter+`<h2>${bi('La noche apenas comienza','The night is just beginning')}</h2>
        <div class="ann-story-item">${snacks[snack].icon} ${bi(...snacks[snack].label)}</div>
        ${speech(snack==='cookies'?'jesus':'julisa',...snacks[snack].reaction.map(t=>t.replace(/^(Julie|Jesús): /,'')))}
        ${speech('jesus','¿Película de terror, baile o las dos cosas?','Horror movie, dancing, or both?')}
        <div class="ann-actions ann-story-choices">${Object.entries(branches).map(([key,item])=>button('story-choice',...item.label,key)).join('')}</div>
        ${button('story-back','Cambiar botana','Change snack')}`;
      const branch=branches[chosenRoute];
      return meter+`<h2>${bi(...branch.ending)}</h2><div class="ann-story-recap"><span>${snacks[snack].icon} ${bi(...snacks[snack].label)}</span><span>✦ ${bi(...branch.label)}</span></div>
        ${readout(...branch.story)}
        ${speech('julisa','Espera… ¿escuchaste eso?','Wait… did you hear that?')}
        ${speech('jesus','Vamos a descubrirlo juntos.','Let’s find out together.')}
        <div class="ann-actions">${button('story-back','Cambiar plan','Change plan')}${button('route','Comenzar aventura juntos','Start our adventure together',chosenRoute,busy)}</div>
        <small>${bi('La primera confirmación inicia el desafío para ambos.','The first confirmation starts the challenge for both.')}</small>`;
    }
    function ending(key) {
      const branch = branches[key];
      return `<h2>${bi(...branch.ending)}</h2>${readout(...branch.story)}`;
    }
    function sequence() {
      const clue = data.clue;
      const round = data.sequence_round + 1, count = 5+round;
      const reversed = round>=3 && (preview || !!clue);
      return `<h2>${bi('¿De dónde vino el ruido?','Where did that noise come from?')} · ${round}/4</h2>`
         + `<div class="ann-level-meter" aria-label="${say('Rondas','Rounds')}">${Array.from({length:4},(_,i)=>`<span class="${i<round-1?'done':i===round-1?'current':''}">${i+1}</span>`).join('')}</div>`
        + (sequenceFails>=2 ? readout('Yuki: Sin prisas, separen los símbolos en grupos de tres.','Yuki: Take your time; split the symbols into groups of three.') : '')
        + `<div class="ann-game-rule"><strong>${reversed?bi('Modo espejo','Mirror mode'):(!clue && !preview ? bi('Tu turno · Marca lo que escuches','Your turn · Enter what you hear') : bi('Modo directo','Direct mode'))}</strong><span>${reversed?bi('Empiecen por el 1 y sigan los números hasta el final.','Start at 1 and follow the numbers to the end.'):(!clue && !preview ? bi('Sigue el orden que te dicte tu pareja.','Follow the order your partner gives you.') : bi('Lean de izquierda a derecha.','Read from left to right.'))}</span></div>`
        + (clue ? readout(...(preview ? (reversed?['Marca los símbolos en orden numérico.','Enter the symbols in numbered order.']:['Marca los símbolos en este orden.','Enter the symbols in this order.'])
          : (reversed?['Díctale a tu pareja los símbolos en orden numérico.','Read the symbols to your partner in numbered order.']:['Lee estos símbolos en orden a tu pareja.','Read these symbols to your partner in order.'])))
          + `<ol class="ann-clue ${reversed?'ann-clue-mirror':''}">${(reversed?[...clue].reverse():[...clue]).map((d,i) => `<li><b class="ann-order">${reversed?count-i:i+1}</b>${symbol(d)}</li>`).join('')}</ol>` : '')
        + ((!clue || preview)
          ? 
          `<div class="ann-code-slots" aria-live="polite">${Array.from({length:count},(_,i)=>`<span class="${i===digits.length?'current':''} ${i<digits.length?'filled':''}">${i<digits.length?symbols[digits[i]][0]:'·'}</span>`).join('')}</div><p class="ann-selection">${digits.length}/${count}</p>
          <div class="ann-actions ann-symbol-actions">${symbols.map(([glyph,es,en],i) => button('symbol',glyph+' '+es,glyph+' '+en,i,busy || digits.length>=count)).join('')}
          ${button('erase','Borrar último','Undo last','',busy || !digits.length)}
          ${button('sequence','Comprobar','Check',digits,busy || digits.length!==count)}</div>` : '');
    }

    function rhythm() {
      const line = data.dance_start
        ? `<p id="ann-beat-label" role="status"></p><div class="ann-beats" aria-hidden="true">${'<i></i>'.repeat(beats)}</div>
          <div class="ann-rhythm-target" id="ann-rhythm-target" aria-hidden="true"><span>♫</span></div>${button('beat','Marcar pulso','Tap the beat','',data.submitted)}<p id="ann-hit-count" class="ann-dance-score" aria-live="off"></p><p id="ann-combo" class="ann-combo" aria-live="off"></p>
          <button type="button" class="btn secondary" data-anniversary-action="dance_retry" hidden>${bi('Repetir ronda','Retry round')}</button>`
        : button('dance_ready','Estoy listo','I’m ready','',busy || data.dance_ready.includes(me)) +
          (data.dance_ready.includes(me) ? status('Esperando a tu pareja.','Waiting for your partner.') : '');
      if(data.dance_start)return vignette(2,true)+line;
      return vignette(2)+`<h2>${bi('A la cuenta de tres','On the count of three')} · ${Math.min(danceLevels,(data.dance_wins||0)+1)}/${danceLevels}</h2>${readout('Superen tres coreografías de 16 pulsos. Acierten juntos al menos 12 de 16; cada ronda exige más precisión.','Clear three 16-beat routines. Match at least 12 of 16 beats together; each round demands more precision.')}<p class="ann-dance-score">${bi('Rondas superadas','Rounds cleared')}: ${data.dance_wins||0}/${danceLevels}</p><div class="ann-game-rule"><strong>${bi(...([['Paso básico','Basic step'],['Ritmo variable','Variable rhythm'],['Coreografía final','Final choreography']][Math.min(2,data.dance_wins||0)]))}</strong><span>${bi('Sigue la luz, no un ritmo fijo.','Follow the light, not a fixed rhythm.')}</span></div>${line}`;
    }

    function puzzle() {
      const deck = preview ? [8,2,11,4,1,10,6,9,3,12,5,7] : isJesus ? [4,1,6,2,5,3] : [11,8,12,7,10,9];
      const board = data.tiles.map((id,i) => `<button type="button" class="${puzzleHint?.slot===i+1?'ann-hint-slot':''} ${id&&puzzleHint?.piece===id?'ann-hint-piece':''}" data-anniversary-action="slot" data-value="${i+1}"
        aria-label="${say('Casilla','Slot')} ${i+1}${id ? ', '+say('ocupada','occupied') : ''}" ${busy?'disabled':''}>${id?tile(id):i+1}${id?`<span class="ann-piece-owner ${id<=6?'jesus':'julisa'}" aria-hidden="true">${id<=6?'J':'Ju'}</span>`:''}</button>`).join('');
      return `<h2>${bi('La foto del amanecer','The sunrise picture')}</h2>
        ${readout('Toca una de tus piezas y luego una casilla. Toca una pieza tuya del tablero para retirarla.','Tap one of your pieces, then a slot. Tap one of your pieces on the board to remove it.')}
        ${piece?`<p class="ann-piece-selected" role="status">${bi('Pieza seleccionada','Selected piece')}: ${piece} · ${bi('Elige una casilla','Choose a slot')}</p>`:''}
        <div class="ann-puzzle">${board}</div><div class="ann-owner-legend"><span>${bi('Jesús','Jesús')}: ${data.tiles.filter(id=>id>0&&id<=6).length}/6</span><span>Julie: ${data.tiles.filter(id=>id>6).length}/6</span></div><div class="ann-deck">${deck.map(id => `<button type="button" class="${puzzleHint?.piece===id?'ann-hint-piece':''}" data-anniversary-action="piece" data-value="${id}"
          aria-label="${say('Pieza','Piece')} ${id}" aria-pressed="${piece===id}" ${busy||data.tiles.includes(id)?'disabled':''}>${tile(id)}</button>`).join('')}</div>
        <p class="ann-puzzle-count" aria-live="polite">${bi('Piezas colocadas','Pieces placed')} · ${data.tiles.filter(Boolean).length}/12</p>
        <div class="ann-puzzle-tools">${button('puzzle-hint','Pista de Yuki','Yuki’s hint','',busy || puzzleHints>=3 || data.puzzle_ready.includes(me))}<small>${bi('Pistas disponibles','Hints left')}: ${3-puzzleHints}/3</small>${button('puzzle-reference',puzzleReference?'Ocultar referencia':'Ver referencia',puzzleReference?'Hide reference':'View reference','',busy)}</div>${puzzleReference?`<div class="ann-reference"><img class="ann-dawn-photo" src="assets/anniversary-jxj/dawn.webp" alt="Jesús &amp; Julie"><p>${bi('Referencia visual · sin números ni solución','Visual reference · no numbers or solution')}</p></div>`:''}

        ${puzzleHint?readout('Pieza dorada → casilla azul. Si está ocupada, retírenla primero.','Gold piece → blue slot. If occupied, remove that piece first.'):''}
        ${puzzleFails>=2?readout('Yuki: Revisen el cielo y los bordes de la imagen. ¡No se rindan!','Yuki: Check the sky and the edges of the picture. Don’t give up!'):''}
        ${button('confirm','Confirmar imagen','Confirm picture','',busy || data.tiles.some(id=>!id) || data.puzzle_ready.includes(me))}
        ${data.puzzle_ready.includes(me) ? status('Esperando la confirmación de tu pareja.','Waiting for your partner to confirm.') : ''}`;
    }

    function finale() {
      const date = data.unlocked_at ? new Intl.DateTimeFormat(say('es-MX','en-US'),{dateStyle:'long',timeZone:'America/Matamoros'}).format(new Date(data.unlocked_at)) : say('Vista previa','Preview');
      return `<div class="ann-finale">
        <div class="ann-celebration" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i%6)*.18}s;--r:${i*57}deg"> ${['✦','♡','✧'][i%3]}</i>`).join('')}</div>
        <div class="ann-postcard">
          <img src="assets/anniversary-jxj/dawn.webp" alt="${say('Jesús y Julie intercambian rosas de papel al amanecer','Jesús and Julie exchange paper roses at sunrise')}">
          <div class="ann-postmark">J ♡ J</div>
          <div class="ann-post-title"><small>${bi('✓ Aventura completada','✓ Adventure complete')}</small>
          <h2>${bi('Hasta que salga el sol','Until the sun comes up')}</h2></div>
        </div>
        <div class="ann-signature">Jesús &amp; Julie　·　${esc(date)}</div>
        <details class="ann-letter">
          <summary><span aria-hidden="true">✉</span> ${bi('Una carta para Julie','A letter for Julie')}</summary>
          <div>
            <img class="ann-letter-art" src="assets/anniversary-jxj/dawn.webp" alt="" width="1448" height="1086" decoding="async">
            <p>Julie,</p>
            <p>${bi('Dijimos «cinco minutos más» y se nos hizo de día. Todavía me da risa pensar que los dos estábamos esperando que el otro colgara.','We said “five more minutes” and the sun came up. I still laugh when I think about how we were both waiting for the other to hang up.')}</p>
            <p>${bi('Tú guardas las flores aunque se marchiten. Yo quiero guardar esa mañana. Por eso te hice estas rosas de papel y un amanecer al que podemos volver.','You keep the flowers even after they wilt. I want to keep that morning. So I made you these paper roses and a sunrise we can come back to.')}</p>
            <p>${bi('¿Me regalas otros cinco minutos?','Can I have five more minutes?')}</p>
            <em>${bi('Con amor, Jesús','Love, Jesús')}</em>
          </div>
        </details>
        <div class="ann-ticket"><small>SHORTS JxJ　·　0:38</small><strong>${bi(...shortTitle)}</strong>${button('short','▶ Ver el episodio','▶ Watch the episode')}</div>
        <div class="ann-finale-stats"><div><strong>4/4</strong><span>${bi('Códigos','Codes')}</span></div><div><strong>3/3</strong><span>${bi('Bailes','Dances')}</span></div><div><strong>12/12</strong><span>${bi('Piezas','Pieces')}</span></div></div>
        <details class="ann-talk"><summary>${bi('Guardar nuestros recuerdos','Save our memories')}</summary>
          <div class="ann-actions"><a class="btn ann-download" href="assets/anniversary-jxj/dawn.webp" download="JxJ-amanecer.webp">${bi('Guardar ilustración','Save artwork')}</a>
          ${button('keepsake','Guardar recuerdo','Save keepsake')}</div>
        </details>
        <div class="ann-actions">${button('review-comic','Releer Cinco minutos más','Reread Five More Minutes')}</div>
        <details ${endingReview?'open':''}><summary>${bi('Ver los otros finales','See the other endings')}</summary>
        <div class="ann-actions">${storyOptions(true)}</div>${endingReview?ending(endingReview):''}</details>
        </div>`;
    }
    function saveKeepsake() {
      if(!preview && !data.unlocked_at) return;
      const language=say('es','en'), date=data.unlocked_at?new Intl.DateTimeFormat(language==='es'?'es-MX':'en-US',{dateStyle:'long',timeZone:'America/Matamoros'}).format(new Date(data.unlocked_at)):say('VISTA PREVIA','PREVIEW');
      const xml=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#171a3d"/><stop offset=".55" stop-color="#704369"/><stop offset="1" stop-color="#e5ac86"/></linearGradient></defs><rect width="1080" height="1350" fill="url(#sky)"/><rect x="45" y="45" width="990" height="1260" rx="48" fill="none" stroke="#f5dbb7" stroke-width="3"/><g fill="#ffe4be">${Array.from({length:30},(_,i)=>`<circle cx="${80+(i*173)%920}" cy="${100+(i*89)%420}" r="${i%3+1}"/>`).join('')}</g><circle cx="540" cy="495" r="125" fill="#ffcf9b" opacity=".85"/><path d="M0 580 Q270 510 540 590 T1080 570 V770 H0Z" fill="#332a4a"/><path d="M0 650 Q300 560 550 680 T1080 660 V780 H0Z" fill="#211e38"/><g fill="#fff0da" text-anchor="middle" font-family="Georgia,serif"><text x="540" y="170" font-size="40" letter-spacing="8">J ♡ J</text><text x="540" y="835" font-size="54">${xml(say('Hasta que salga el sol','Until the sun comes up'))}</text><text x="540" y="910" font-size="38">Jesús &amp; Julie</text><text x="540" y="980" font-size="28">${xml(date)}</text><text x="540" y="1075" font-size="30">4/4 · 3/3 · 12/12</text><text x="540" y="1160" font-size="30">${xml(say('Mi coincidencia favorita','My favorite coincidence'))}</text></g></svg>`;
      const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}), url=URL.createObjectURL(blob), a=document.createElement('a');
      a.href=url;a.download='JxJ-amanecer-'+language+(preview?'-preview':'')+'.svg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }

    function paint() {
      if (!current()) return;
      let body;
      if (!data.joined.includes(me)) body = readout('Cada quien entra desde su perfil. La historia empieza cuando estén los dos.','Join from your own profile. The story starts when you’re both here.') + button('join','Entrar con mi perfil','Join with my profile','',busy);
      else if (data.joined.length < 2) body = status('Esperando a que tu pareja entre desde Eventos.','Waiting for your partner to join from Events.');
      else if (data.stage === 0) body = story();
      else if (data.stage === 1) body = vignette(1)+(data.sequence_round===0?`<details class="ann-talk"><summary>${bi('Recordar el plan','Review our plan')}</summary>${ending(data.route)}</details>`:'')+sequence();
      else if (data.stage === 2) body = rhythm();
      else if (data.stage === 3 || comicReview) {
        const finished=data.comic_read.includes(me);
        const other=isJesus?'Julie':'Jesús';
        const partnerDone=data.comic_read.includes(isJesus?'julisa':'jesus');
        body=comicPage(page)+`<div class="ann-actions ann-read-nav">
          ${button('prev','Anterior','Previous','',page===0)}
          ${page<comic.length-1?button('next','Siguiente','Next'):comicReview||finished?'':button('comic','Terminé de leer','I finished reading','',busy)}
          ${comicReview?button('close-comic','Volver al final','Back to finale'):''}</div>`;
        if(!comicReview && !preview)body+=finished?status(`Ya terminaste. Esperando a ${other}. Puedes releer mientras tanto.`,`You’re done. Waiting for ${other}. You can reread while you wait.`):
          partnerDone?status(`${other} terminó. Lee a tu ritmo.`,`${other} finished. Take your time.`):
          page===0?status('Avancen a su ritmo. El rompecabezas se abre cuando ambos terminen.','Read at your own pace. The puzzle opens when you both finish.'):'';
      }
      else if (data.stage === 4) body = puzzle();
      else body = finale();
      const focused = document.activeElement?.dataset.anniversaryAction;
      const currentValue = document.activeElement?.dataset.value;
      const previewControls = preview ? `<div class="ann-preview">
        ${readout('Vista previa · Tu avance aquí es de ensayo.','Preview · This is a practice run.')}
        <div class="ann-actions">${[
          ['Historia','Story'],['Símbolos','Symbols'],['Ritmo','Rhythm'],['Cómic','Comic'],['Rompecabezas','Puzzle'],['Corto','Short'],['Final','Finale']
        ].map(([es,en],stage)=>button('preview-stage',es,en,stage)).join('')}</div></div>` : '';
      const visualStage = comicReview ? 3 : Math.max(0,Math.min(5,data.stage));
      const joined = data.joined.includes(me) && data.joined.length>=2;
      const expanded = [...root.querySelectorAll('.ann-switch')].map(el=>el.open);
      const oldComic = root.querySelector('.ann-motion-comic');
      const oldPage = oldComic?.dataset.comicPage;
      root.innerHTML = `<section class="ann-panel ann-journey-panel ann-stage-${visualStage}">
        <header class="ann-cover ${joined?'compact':''}">
          <div><small>JESÚS　♡　JULIE</small>${joined?`<h1>${bi(...journey[visualStage].slice(0,2))}</h1><span>${bi('Capítulo','Chapter')} ${visualStage+1} / 6</span>`:header+readout('Aventura para dos · 8–12 min','Adventure for two · 8–12 min')}</div>
        </header>
        ${preview?`<details class="ann-switch"><summary>${bi('Ensayo privado · Cambiar capítulo','Private preview · Switch chapter')}</summary>${previewControls}</details>`:''}
        ${joined?journeyBar(visualStage):''}
        ${!preview?`<p class="ann-connection offline" role="status" ${offline?'':'hidden'}>${bi('Reconectando… Tu avance se conserva.','Reconnecting… Your progress is safe.')}</p>`:''}
        ${!joined?`<div class="ann-roll"><img src="assets/anniversary-jxj/duo.png" alt="">${['jesus','julisa'].map((id,i)=>`<span class="${data.joined.includes(id)?'ann-here':''}">${i?'Julie':'Jesús'}<small>${data.joined.includes(id)?bi('✓ Dentro','✓ Joined'):bi('Por entrar','Waiting')}</small></span>`).join('')}</div>`:''}
        ${joined && visualStage===0?vignette(storyStep===2 && chosenRoute==='dance'?2:storyStep===2?1:0):''}
        <div class="ann-game-body">${body}</div>
        <p class="ann-status" role="status" aria-live="polite">${esc(notice)}</p>
        ${preview ? button('profile','Volver a Perfiles','Back to Profiles') : button('events','Volver al Inicio','Back to Home')}</section>`;
      root.querySelectorAll('.ann-switch').forEach((el,i)=>el.open=!!expanded[i] && focused!=='preview-stage');
      const newComic = root.querySelector('.ann-motion-comic');
      if (oldComic && newComic && oldPage===newComic.dataset.comicPage) newComic.replaceWith(oldComic);
      bindComic(root.querySelector('.ann-motion-comic'));
      if (focused) [...root.querySelectorAll('button')].find(b => !b.disabled && b.dataset.anniversaryAction===focused && b.dataset.value===currentValue)?.focus({preventScroll:true});
      root.querySelectorAll('.ann-beats i').forEach((light,i)=>light.classList.toggle('hit',!!beatMask[i] && activeRound===data.dance_round));
      lastPulse = undefined;
    }

    function update(next) {
      if (next.data.revision < data.revision) return;
      if (next.data.sequence_round !== data.sequence_round) {digits = ''; sequenceFails = 0;}
      if (puzzleHint && next.data.tiles?.[puzzleHint.slot-1]===puzzleHint.piece) puzzleHint=null;
      if (next.data.stage !== data.stage) notice = '';
      else if(next.data.stage===2 && next.data.dance_wins>data.dance_wins) notice=say('¡Coreografía superada! Siguiente nivel.','Routine cleared! Next level.');
      const changed = context(next.data) !== context(data);
      ({data,offset} = next);
      if (!preview) refreshShorts(owner,data);
      if (changed) paint();
    }
    async function refresh() {
      if (!current() || document.hidden || busy || polling) return;
      polling = true;
      try {
        const next = await request();
        if (current() && !busy) {const recovered=offline;offline=false;update(next);if(recovered)paint();}
      } catch { if(current()&&!offline){offline=true;const label=root.querySelector('.ann-connection');if(label){label.hidden=false;label.classList.add('offline');label.innerHTML=bi('Reconectando… Tu avance se conserva.','Reconnecting… Your progress is safe.');}} }
      finally { polling = false; }
    }
    async function act(action,value = null,round = null) {
      if (busy || !current()) return;
      busy = true;
      notice = '';
      try {
        const next = await request(action,value,round);
        if (current()) {
          offline=false;
          if (action === 'place') piece = 0;
          if (action === 'dance_score' && next.data.stage === 2 && !next.data.dance_start) {
            notice = next.data.dance_wins > (data.dance_wins||0) ? say('¡Coreografía superada! Siguiente nivel.','Routine cleared! Next level.') : say('Casi. Vamos otra vez.','Close. Let’s go again.');
          }
          update(next);
        }
      } catch (error) {
        if (!current()) return;
        const messages = {
          TRY_SEQUENCE:['La secuencia no coincide. Prueben de nuevo.','The sequence doesn’t match. Try again.'],
          OCCUPIED:['Retiren primero la pieza de esa casilla.','Remove the piece in that slot first.'],
          TRY_PUZZLE:['Todavía hay piezas fuera de lugar.','Some pieces are still out of place.'],
          EVENT_CHANGED:['La ronda cambió. Actualizando…','The round changed. Refreshing…'],
          PARTNER_TURN:['Es el turno de tu pareja.','It’s your partner’s turn.'],
          WAIT_PARTNER:['Esperen a que ambos estén conectados.','Wait until both of you have joined.'],
          SECTION_HIDDEN:['El evento está oculto.','The event is hidden.']
        };
        const code=Object.keys(messages).find(key=>String(error.message).includes(key));
        notice = say(...(messages[code] || ['Comprueba la conexión y vuelve a intentar.','Check your connection and try again.']));
        if (code === 'TRY_SEQUENCE') {digits = ''; sequenceFails++;}
        if (code === 'TRY_PUZZLE') puzzleFails++;
      } finally {
        busy = false;
        if (current()) { paint(); void refresh(); }
      }
    }
    function rhythmClock() {
      if (!current() || data.stage !== 2 || !data.dance_start) return;
      if (activeRound !== data.dance_round) {
        activeRound = data.dance_round;
        beatMask = Array(beats).fill(0);combo=bestCombo=0;lastHit=-2;lastScoreAttempt=0;
      }
      const elapsed = Date.now() + offset - data.dance_start;
      const pattern=patternFor(data.dance_wins), nearest=closestBeat(elapsed,data.dance_wins);
      const pulse = elapsed>=0 && Math.abs(elapsed-pattern[nearest])<=beatWindow(data.dance_wins) ? nearest : -1;
      if (pulse!==lastPulse) {
        lastPulse = pulse;
        const dancers=root.querySelector('.ann-live i');
        if(dancers && pulse>=0 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          dancers.style.backgroundPositionX=[0,100/3,200/3,100,200/3,100/3][pulse%6]+'%';
        root.querySelectorAll('.ann-beats i').forEach((light,i) => light.classList.toggle('lit',pulse===i));
        root.querySelector('#ann-rhythm-target')?.classList.toggle('lit',pulse>=0);
      }
      const label = root.querySelector('#ann-beat-label');
      const text = elapsed < 0 ? String(Math.ceil(-elapsed/1000))
        : elapsed < 14000 ? (pulse<0?say('Espera…','Wait…'):beatMask[pulse]?say('¡Bien!','Nice!'):say('¡Ahora!','Now!'))
        : say('Comprobando la ronda…','Checking the round…');
      if (label && label.textContent !== text) label.textContent = text;
      if (elapsed > 14000 && !data.submitted && !scoreSending && !busy && !document.hidden && Date.now()-lastScoreAttempt>=1500) {
        scoreSending = true;lastScoreAttempt=Date.now();
        act('dance_score',beatMask.join(''),activeRound).finally(() => { scoreSending = false; });
      }
      const counter = root.querySelector('#ann-hit-count');
      const hits = beatMask.filter(Boolean).length;
      const countText = say('Tus aciertos: ','Your hits: ') + hits + '/' + beats;
      if (counter && counter.textContent!==countText) counter.textContent=countText;
      const streak=root.querySelector('#ann-combo');const streakText=say('Combo: ','Combo: ')+combo+' · '+say('Mejor: ','Best: ')+bestCombo;if(streak&&streak.textContent!==streakText)streak.textContent=streakText;
      const retry = root.querySelector('[data-anniversary-action="dance_retry"]');
      if (retry) retry.hidden = elapsed < 23300;
    }

    root.onclick = async event => {
      const target = event.target.closest('[data-anniversary-action]');
      if (!target || target.disabled || !current()) return;
      const {anniversaryAction:action,value} = target.dataset;
      if (action === 'events') return navigate('home');
      if (action === 'profile') return navigate('profile');
      if (action === 'short' || (action === 'preview-stage' && value === '5')) {
        if (!preview) {
          if(!data.unlocked_at)return;
          clearInterval(poll);clearInterval(clock);root.onclick=null;
          return playShort(root,current,eventPage);
        }
        clearInterval(clock);
        root.onclick = null;
        return playShort(root,current,previewPage);
      }
      if (busy) return;
      if (action === 'preview-stage') {
        trial.select(value==='6'?5:Number(value));
        const next = await request();
        data = next.data;
        offset = next.offset;
        notice = digits = '';
        piece = page = activeRound = 0;
        puzzleHint=null; puzzleHints=puzzleFails=sequenceFails=0;puzzleReference=false;combo=bestCombo=0;lastHit=-2;
        storyStep=0; snack=chosenRoute='';
        endingReview = null;
        comicReview = false;
        return paint();
      }
      if (action==='story-snack' && Object.hasOwn(snacks,value)) {snack=value;storyStep=1;return paint();}
      if (action==='story-choice' && Object.hasOwn(branches,value)) {chosenRoute=value;storyStep=2;return paint();}
      if (action==='story-back') {storyStep=Math.max(0,storyStep-1);return paint();}
      if (action === 'symbol') { if (digits.length<6+data.sequence_round) digits += value; return paint(); }
      if (action === 'erase') { digits = digits.slice(0,-1); return paint(); }
      if (action === 'comic-replay') {
        const figure = root.querySelector('.ann-motion-comic');
        if (figure) {
          const expanded=figure.querySelector('.ann-talk').open;
          const fresh = document.createElement('template');
          fresh.innerHTML = comicPage(page);
          fresh.content.querySelector('.ann-talk').open=expanded;
          figure.replaceWith(fresh.content.firstElementChild);
          bindComic(root.querySelector('.ann-motion-comic'));
          root.querySelector('[data-anniversary-action="comic-replay"]')?.focus({preventScroll:true});
        }
        return;
      }
      if (action === 'comic-pause') return;
      if (action === 'next' || action === 'prev') {
        page=Math.max(0,Math.min(comic.length-1,page+(action==='next'?1:-1)));
        paint();
        const reader=root.querySelector('.ann-night');
        if(reader && reader.getBoundingClientRect().top<0)reader.scrollIntoView({block:'start'});
        return;
      }
      if (action === 'review-comic' || action === 'close-comic') { comicReview = action==='review-comic'; page = 0; return paint(); }
      if (action === 'ending-preview') { endingReview = value; return paint(); }
      if (action==='puzzle-reference') {puzzleReference=!puzzleReference;return paint();}
      if (action==='keepsake') return saveKeepsake();
      if (action === 'puzzle-hint') {
        if (puzzleHints>=3) return;
        const own = id => preview || (id<=6)===isJesus;
        const index = correctTiles.findIndex((id,i)=>own(id) && data.tiles[i]!==id);
        if(index<0){notice=say('Tus piezas están bien. Ayuda a tu pareja.','Your pieces are correct. Help your partner.');return paint();}
        puzzleHint={piece:correctTiles[index],slot:index+1}; puzzleHints++; notice=''; return paint();
      }
      if (action === 'piece') {
        piece = piece===Number(value)?0:Number(value); notice=''; paint();
        const board=root.querySelector('.ann-puzzle');
        if(piece && board && board.getBoundingClientRect().top<0)board.scrollIntoView({block:'center'});
        return;
      }
      if (action === 'slot') {
        const occupant = data.tiles[Number(value)-1];
        if (piece && occupant) {notice=say('Esa casilla está ocupada. Deselecciona tu pieza para retirar una del tablero.','That slot is occupied. Deselect your piece to remove one from the board.');return paint();}
        if (piece) return act('place',`${piece}:${value}`);
        if (occupant && (preview || (occupant <= 6) === isJesus)) return act('remove',String(occupant));
        return;
      }
      if (action === 'beat') {
        const elapsed = Date.now()+offset-data.dance_start;
        const beat=closestBeat(elapsed,data.dance_wins),at=patternFor(data.dance_wins)[beat];
        if (elapsed>=0 && Math.abs(elapsed-at)<=beatWindow(data.dance_wins) && !beatMask[beat]) {
          beatMask[beat]=1;combo=lastHit===beat-1?combo+1:1;lastHit=beat;bestCombo=Math.max(combo,bestCombo);
          root.querySelectorAll('.ann-beats i')[beat]?.classList.add('hit');
          if(!matchMedia('(prefers-reduced-motion: reduce)').matches) root.querySelector('#ann-rhythm-target')?.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:180});
        }
        return;
      }
      const round = action==='sequence' ? data.sequence_round : action==='dance_retry' ? data.dance_round : null;
      return act(action,value || null,round);
    };
    const poll = preview ? null : setInterval(refresh,1200);
    const clock = setInterval(rhythmClock,50);
    JJ.cleanups.push(() => { clearInterval(poll); clearInterval(clock); root.onclick = null; });
    paint();
  }

  const captions = [
    [7200,'julisa','What are you hiding?','¿Qué estás escondiendo?'], [11000,'jesus','Nothing.','Nada.'],
    [15500,'julisa','Then why is “nothing” in your hair?','¿Entonces por qué tienes «nada» en el cabello?'], [20700,'jesus','And what’s that?','¿Y eso qué es?'],
    [25200,'julisa','Also nothing.','Tampoco es nada.'], [32400,'jesus','Happy anniversary, Julie.','Feliz aniversario, Julie.'],
    [35100,'julisa','Happy anniversary, Silly.','Feliz aniversario, Silly.']
  ];
  function playShort(root,current,returnPage=shortsPage) {
    root.innerHTML = `<section class="ann-panel ann-journey-panel ann-stage-5 ann-cinema">
      <header class="ann-journey-header"><span aria-hidden="true">✦　♡　✦</span><p>Shorts JxJ</p><h1>${bi(...shortTitle)}</h1></header><div class="ann-scene ann-short" aria-label="${say('Corto animado','Animated short')}">
        <div class="ann-film-frame" aria-hidden="true"></div><p class="ann-bubble" lang="en" translate="no" aria-live="polite" hidden></p></div>
      <p class="ann-short-subtitle" lang="es" hidden></p><p class="ann-short-clock" aria-live="off">0:00 / 0:38</p><div class="ann-actions">${button('pause','Pausar','Pause')} ${button('replay','Repetir','Replay')} ${returnPage===eventPage ? button('list','Volver al aniversario','Back to anniversary') : returnPage===previewPage ? button('list','Volver a la vista previa','Back to preview') : button('list','Volver a Shorts JxJ','Back to Shorts JxJ')}</div></section>`;
    const scene = root.querySelector('.ann-short'), bubble = scene.querySelector('.ann-bubble');
    const pause = root.querySelector('[data-anniversary-action="pause"]');
    const subtitle=root.querySelector('.ann-short-subtitle'), clockLabel=root.querySelector('.ann-short-clock');
    let elapsed = 0, previous = performance.now(), paused = false, frame, lastCaption;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick(now) {
      if (!current() || !scene.isConnected) return;
      if (!paused && !document.hidden) elapsed = Math.min(38000,elapsed+Math.min(now-previous,100));
      previous = now;
      const starts = [0,7200,11000,20700,25200,32400,38000];
      const shot = Math.min(5,starts.findLastIndex(start => elapsed >= start));
      const fraction = (elapsed-starts[shot])/(starts[shot+1]-starts[shot]);
      const artwork = scene.querySelector('.ann-film-frame');
      artwork.style.backgroundPosition = (shot%2)*100+'% '+Math.floor(shot/2)*50+'%';
      if (!reduceMotion) artwork.style.transform = 'scale('+(1.015+fraction*.055)+')';
      let caption = captions.findLast(line => line[0]<=elapsed && elapsed-line[0]<4400);
      if (elapsed>=38000) caption = captions.at(-1);
      if (caption!==lastCaption) {
        lastCaption=caption;
        bubble.hidden=!caption;subtitle.hidden=!caption||say('es','en')!=='es';subtitle.textContent=caption?caption[3]:'';
        if (caption) {
          bubble.dataset.speaker=caption[1];
          bubble.setAttribute('aria-label',`${caption[1]==='jesus'?'Jesús':'Julie'}: ${caption[2]}`);
          bubble.textContent=caption[2];
        }
      }
      const clockText='0:'+String(Math.floor(elapsed/1000)).padStart(2,'0')+' / 0:38';if(clockLabel.textContent!==clockText)clockLabel.textContent=clockText;
      if (elapsed<38000) frame=requestAnimationFrame(tick);
      else pause.disabled=true;
    }
    pause.onclick = () => {
      paused=!paused;
      pause.innerHTML = paused ? bi('Continuar','Resume') : bi('Pausar','Pause');
    };
    root.querySelector('[data-anniversary-action="replay"]').onclick = () => {
      cancelAnimationFrame(frame);
      playShort(root,current,returnPage);
    };
    root.querySelector('[data-anniversary-action="list"]').onclick = () => navigate(returnPage);
    frame=requestAnimationFrame(tick);
    JJ.cleanups.push(() => cancelAnimationFrame(frame));
  }
})();



