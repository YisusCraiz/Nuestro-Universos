'use strict';
(() => {
  const PAGE='christmas_jxj_2026';
  const handles=['jesus','julisa'];
  const durations=[45,55,65];
  const labels={jesus:'Jesús',julisa:'Julie'};
  const sprites={jesus:'assets/christmas/sprite-1-0.webp',julisa:'assets/christmas/sprite-0-1.webp'};
  const chapters=[
    ['El desastre de Sani','Sani’s Christmas disaster','La llamada de emergencia','The emergency call'],
    ['La fábrica de regalos','The gift workshop','Competencia · 3 rondas','Competitive · 3 rounds'],
    ['La tormenta de nieve','The snowstorm','Carrera · 3 rondas','Race · 3 rounds'],
    ['El bosque congelado','The frozen forest','Acertijos cooperativos','Cooperative puzzles'],
    ['Los recuerdos perdidos','The lost memories','Recuerdos de dos','Shared memories'],
    ['La última estrella','The last star','Decorar juntos','Decorate together'],
    ['Nuestra Navidad','Our Christmas','Final de la aventura','Adventure finale']
  ];
  const dialog=[
    {who:'Sani',es:'¡Emergencia navideña! La gran estrella se rompió en cinco fragmentos. Sin su luz, los regalos y los recuerdos se están congelando.',en:'Christmas emergency! The great star has shattered into five pieces. Without its light, gifts and memories are freezing.'},
    {who:'Tobey',es:'Yo solo apreté un botón. Bueno… quizá tres. El primer fragmento cayó en la fábrica de regalos.',en:'I only pressed one button. Well… maybe three. The first piece landed inside the gift workshop.'},
    {who:'Yuki',es:'Fufufu~. La fábrica necesita a sus mejores artesanos. Jesús y Julie: tres rondas, los mismos pedidos. Compitan para devolverle la luz; sin importar quién gane, la estrella será de los dos.',en:'Fufufu~. The workshop needs its finest makers. Jesús and Julie: three rounds, identical orders. Compete to restore its light; whoever wins, the star belongs to you both.'}
  ];
  const choices=[
    [['Osito','Teddy bear','🧸'],['Tren','Train','🚂'],['Estrella','Star','⭐'],['Robot','Robot','🤖']],
    [['Rojo','Red','●','#b64a52'],['Azul','Blue','●','#3c76bb'],['Verde','Green','●','#3f9472'],['Dorado','Gold','●','#dbab4f']],
    [['Lazo','Bow','🎀'],['Cascabel','Bell','🔔'],['Copo','Snowflake','❄'],['Luna','Moon','☾']]
  ];
  const steps=[['Fabricar','Make'],['Envolver','Wrap'],['Decorar','Decorate']];
  const L=(es,en)=>bi(es,en);
  const isOwner=()=>state.profile?.handle==='jesus'&&!state.demo;
  const couple=()=>!state.demo&&handles.includes(state.profile?.handle);
  const isVisible=()=>JJSections.user===state.profile?.id&&JJSections.values?.[PAGE]===true;
  const button=(act,es,en,extra='')=>'<button type="button" class="xc-btn" data-xc="'+act+'" '+extra+'>'+L(es,en)+'</button>';
  const image=(h)=>'<img class="xc-avatar" src="'+sprites[h]+'" alt="'+labels[h]+'">';
  const missing=()=>({score:0,order:0,step:0,streak:0});
  const player=(d,r,h)=>d?.players?.[r+':'+h]||missing();
  const correct=(r,n,s)=>(n*[3,5,7][s]+r*11+s*2+Math.floor(n/3)%4)%(r===1?3:4);
  const summary=(d,h)=>[1,2,3].reduce((sum,r)=>sum+player(d,r,h).score,0);
  const winner=(d)=>summary(d,'jesus')===summary(d,'julisa')?null:summary(d,'jesus')>summary(d,'julisa')?'jesus':'julisa';
  const readyLabel=(d,h)=>d.ready?.includes(h)?L('Listo','Ready'):L('Esperando','Waiting');
  const nowData=(d,offset=0)=>{
    const t=Date.now()+offset, start=Date.parse(d.start_at||0),end=Date.parse(d.end_at||0);
    return {phase:d.round===0?'lobby':t<start?'countdown':t<end?'playing':d.round===3?'finished':'between',
      seconds:Math.max(0,Math.ceil(((t<start?start:end)-t)/1000))};
  };
  const previousAllowed=sectionAllowed;
  sectionAllowed=function(page){return page===PAGE?couple()&&(isOwner()||isVisible()):previousAllowed(page);};
  menus.push([PAGE,'✦','Navidad JxJ / JxJ Christmas']);
  const prevShell=shell;
  shell=function(){prevShell();const b=document.querySelector('[data-nav="'+PAGE+'"]');if(b){b.hidden=!sectionAllowed(PAGE);b.innerHTML='<span class="icon">✦</span>'+L('Navidad JxJ','JxJ Christmas');}};
  const oldHome=home;
  home=function(){
    oldHome();
    if(couple()&&isVisible()){
      const root=document.querySelector('#main');
      if(root&&!root.querySelector('#xc-home')){
        const wrap=document.createElement('section');wrap.id='xc-home';wrap.className='xc-home';
        wrap.innerHTML='<div><h2>'+L('Salvando la Navidad','Saving Christmas')+'</h2><p>'+L('Cinco estrellas. Una aventura de dos.','Five stars. One adventure for two.')+'</p></div>'+button('open','Entrar','Enter');
        wrap.querySelector('button').onclick=()=>navigate(PAGE);
        (root.querySelector('.welcome')||root.firstElementChild)?.after(wrap);
      }
    }
  };
  const oldVisibility=paintSectionVisibility;
  paintSectionVisibility=function(){oldVisibility();const card=document.getElementById('xc-home');if(card)card.hidden=!isVisible();};
  async function request(action='read', args={}){
    const sent=Date.now();
    const data=await rpc('jj_christmas_campaign',{p_action:action,p_round:args.round??null,p_choice:args.choice??null,p_order:args.order??null,p_step:args.step??null});
    return {data,offset:Number(data.server_time||Date.now())-(sent+Date.now())/2};
  }
  const oldNavigate=navigate;
  let navigation=0;
  navigate=async function(page){
    const ticket=++navigation;
    if(page!==PAGE)return oldNavigate(page);
    if(!couple())return oldNavigate('home');
    const uid=state.profile.id;
    try{await loadSections();}catch{if(ticket===navigation&&state.profile?.id===uid&&!isOwner())return oldNavigate('home');}
    if(ticket!==navigation||state.profile?.id!==uid)return;
    if(!sectionAllowed(PAGE))return oldNavigate('home');
    jjCleanup();clearTimers();state.page=PAGE;
    const v=++state.version;
    if(typeof rememberRoute==='function')rememberRoute(historyRoute(PAGE));
    shell();window.scrollTo(0,0);const root=document.querySelector('#main');
    const current=()=>state.version===v&&state.profile?.id===uid&&state.page===PAGE&&root.isConnected;
    root.innerHTML='<div class="xc-wrap"><p role="status">'+L('Abriendo la cabaña…','Opening the cabin…')+'</p></div>';
    await mount(root,current);
  };

  async function mount(root,current){
    const me=state.profile.handle;
    let data=null,offset=0,practice=null,screen='intro',scene=0,busy=false,loading=false,stopped=false,notice='',signature='';
    const D=()=>practice||data;
    const toLocal=()=>({visible:true,round:0,ready:[],players:{},revision:0,start_at:null,end_at:null});
    function stop(){stopped=true;clearInterval(poll);clearInterval(tick);}
    function active(){return !stopped&&current();}
    function setNotice(es,en){notice=L(es,en);}
    function card(title,description,content){return '<section class="xc-panel"><div class="xc-title"><h2>'+title+'</h2><p>'+description+'</p></div>'+content+'</section>';}
    function route(){
      const d=D();const finished=d&&nowData(d,practice?0:offset).phase==='finished';
      return '<ol class="xc-route">'+chapters.map((p,i)=>{
        const status=i===0?screen==='intro'?'active':'done':i===1?finished?'done':screen==='factory'?'active':'open':'locked';
        return '<li class="'+status+'"><span class="xc-dot">'+(status==='done'?'✓':i>1?'·':i+1)+'</span><div><strong>'+L(p[0],p[1])+'</strong><small>'+L(p[2],p[3])+'</small></div></li>';
      }).join('')+'</ol>';
    }
    function head(){
      return '<header class="xc-hero"><div class="xc-hero-copy"><p class="xc-caption">JxJ · '+L('Navidad 2026','Christmas 2026')+'</p><h1>'+L('Salvando la Navidad','Saving Christmas')+'</h1><p>'+L('Cinco estrellas. Una aventura de dos.','Five stars. One adventure for two.')+'</p><div class="xc-stars" aria-label="'+say('Fragmentos de estrella','Star pieces')+'">'+(D()&&nowData(D(),practice?0:offset).phase==='finished'?'★':'☆')+' ☆ ☆ ☆ ☆</div></div><div class="xc-duo">'+image('jesus')+image('julisa')+'</div></header>';
    }
    function intro(){
      const s=dialog[scene];
      return card(L('El desastre de Sani','Sani’s Christmas disaster'),L('Capítulo 1 · El comienzo de la aventura','Chapter 1 · The adventure begins'),
      '<div class="xc-story-art"><div class="xc-floating-star">✦</div><div class="xc-duo">'+image('jesus')+image('julisa')+'</div></div><div class="xc-dialog"><strong>'+s.who+'</strong><p>'+L(s.es,s.en)+'</p><div class="xc-actions">'+(scene?button('prev','Anterior','Previous'):'')+button(scene===dialog.length-1?'factory':'next',scene===dialog.length-1?'Entrar a la fábrica':'Continuar',scene===dialog.length-1?'Enter workshop':'Continue')+'</div><small>'+(scene+1)+' / '+dialog.length+'</small></div>');
    }
    function scores(d){
      return '<div class="xc-score">'+handles.map(h=>{
        const p=player(d,d.round,h);return '<div class="xc-player '+(h===me?'mine':'')+'">'+image(h)+'<div><strong>'+(practice&&h!==me?L('Sin rival','No opponent'):labels[h])+'</strong><small>'+L('Ronda','Round')+' '+d.round+' · '+p.order+' '+L('regalos','gifts')+'</small></div><div class="xc-points"><strong>'+p.score+'</strong><small>'+L('Puntos','Points')+'</small></div></div>';
      }).join('')+'</div>';
    }
    function table(d){
      return '<div class="xc-table"><table><thead><tr><th>'+L('Ronda','Round')+'</th><th>Jesús</th><th>Julie</th></tr></thead><tbody>'+[1,2,3].map(r=>'<tr><td>'+r+'</td><td>'+ (r<=d.round?player(d,r,'jesus').score:'—')+'</td><td>'+(r<=d.round?player(d,r,'julisa').score:'—')+'</td></tr>').join('')+'<tr class="xc-total"><th>'+L('Total','Total')+'</th><td>'+summary(d,'jesus')+'</td><td>'+summary(d,'julisa')+'</td></tr></tbody></table></div>';
    }
    function token(c){return '<span class="xc-token" '+(c[3]?'style="--token:'+c[3]+'"':'')+'>'+c[2]+'</span><span>'+L(c[0],c[1])+'</span>';}
    function factory(){
      const d=D();
      if(!d)return '<p role="status">'+L('Cargando taller…','Loading workshop…')+'</p>';
      const status=nowData(d,practice?0:offset);let body='';
      const heading=L('La fábrica de regalos','The gift workshop');
      if(status.phase==='lobby'){
        body='<p>'+L('Cada ronda recibe la misma secuencia de pedidos. Fabrica el juguete, envuélvelo con el color indicado y añade el adorno. Un regalo terminado vale 100 puntos; las rachas suman hasta 100 extra. Los errores restan 10.','Both players receive the same order sequence. Make the toy, wrap it in the requested color and add the decoration. A finished gift earns 100 points; streaks add up to 100 extra. Errors cost 10.')+'</p><div class="xc-round-cards">'+durations.map((s,i)=>'<div><strong>'+L('Ronda','Round')+' '+(i+1)+'</strong><span>'+s+' s</span><small>'+L(i===0?'Aprendiz':i===1?'Experto':'Maestro',i===0?'Apprentice':i===1?'Expert':'Master')+'</small></div>').join('')+'</div>';
      }
      if(status.phase==='lobby'||status.phase==='between'){
        if(status.phase==='between')body+='<h3>'+L('Resultados de la ronda','Round results')+' '+d.round+'</h3>'+scores(d)+table(d);
        body+='<div class="xc-ready">'+handles.map(h=>'<div>'+image(h)+'<strong>'+labels[h]+'</strong><small>'+readyLabel(d,h)+'</small></div>').join('')+'</div>'+
          ((!practice&&!data.visible)?'<p class="xc-notice">'+L('El evento sigue oculto. Usa la práctica privada para ensayar sin guardar puntos reales.','The event is hidden. Use private practice to rehearse without recording real points.')+'</p>':
          button('ready',practice?'Iniciar ronda de práctica':'Estoy listo',practice?'Start practice round':'I’m ready',d.ready?.includes(me)?'disabled':''));
        if(isOwner()&&!practice)body+=button('practice','Práctica privada (sin guardar)','Private practice (not saved)');
      }else if(status.phase==='countdown'){
        body='<div class="xc-countdown"><strong data-xc-time>'+status.seconds+'</strong><p>'+L('¡Preparen sus estaciones!','Get your stations ready!')+'</p></div>'+scores(d);
      }else if(status.phase==='playing'){
        const p=player(d,d.round,me),max=d.round===1?3:4;
        const request=choices.map((group,i)=>group[correct(d.round,p.order,i)]);
        body='<div class="xc-timer"><strong>'+L('Ronda','Round')+' '+d.round+' / 3</strong><span data-xc-time>'+status.seconds+' s</span></div>'+scores(d)+
          '<div class="xc-station"><div class="xc-order"><span class="xc-caption">'+L('Pedido','Order')+' '+(p.order+1)+'</span><div class="xc-order-list">'+request.map((c,i)=>'<div class="'+(i<p.step?'done':i===p.step?'active':'')+'">'+token(c)+'</div>').join('')+'</div></div><h3>'+L(...steps[p.step])+'</h3><div class="xc-choices">'+choices[p.step].slice(0,max).map((c,i)=>'<button type="button" class="xc-choice" data-xc="choice" data-choice="'+i+'" '+(busy?'disabled':'')+'>'+token(c)+'</button>').join('')+'</div><div class="xc-bench"><div class="xc-parcel" style="--paper:'+(p.step===2?request[1][3]:'#9a6b44')+'">'+(p.step===0?'＋':p.step===1?request[0][2]:'🎁')+'</div><p>'+L('Racha','Streak')+' <strong>'+p.streak+'</strong></p></div></div>';
      }else{
        const win=winner(d);
        body='<div class="xc-result"><div class="xc-award">✦</div><h3>'+ (practice?L('Práctica completada','Practice complete'):win?labels[win]+' '+L('gana la fábrica','wins the workshop'):L('¡Empate!','A tie!'))+'</h3><p>'+(practice?L('Tu puntuación de ensayo no se guarda.','Your practice score is not saved.'):L('Los puntos de las tres rondas deciden al ganador. La primera estrella es de los dos.','The combined score of all three rounds decides the winner. The first star belongs to you both.'))+'</p></div>'+table(d)+'<p class="xc-notice">'+L('La fábrica ha devuelto la primera estrella. El siguiente camino conduce a la tormenta de nieve. Este capítulo está en preparación.','The workshop restored the first star. The next path leads into the snowstorm. That chapter is in development.')+'</p>';
      }
      return card(heading,L('Capítulo 2 · Duelo de artesanos','Chapter 2 · Artisan duel'),body);
    }
    function paint(){
      if(!active())return;
      const focused=document.activeElement?.dataset?.xc,focusChoice=document.activeElement?.dataset?.choice;
      root.innerHTML='<div class="xc-wrap">'+head()+'<div class="xc-layout"><aside class="xc-side"><h2>'+L('Camino de las estrellas','Path of the stars')+'</h2>'+route()+'</aside><div class="xc-content">'+
        (isOwner()&&!data?.visible?'<p class="xc-private">'+L('Vista privada · Oculto para Julie','Private preview · Hidden from Julie')+'</p>':'')+
        (practice?'<div class="xc-practice"><strong>'+L('Práctica local · No modifica la partida real','Local practice · No changes to the real match')+'</strong>'+button('exitpractice','Salir de práctica','Leave practice')+'</div>':'')+
        (screen==='intro'?intro():factory())+'<p class="xc-status" role="status">'+notice+'</p><div class="xc-footer">'+button('home','Volver a Inicio','Back to Home')+(screen==='factory'&&!practice?button('intro','Volver a la historia','Back to story'):'')+'</div></div></div></div>';
      if(focused){const b=[...root.querySelectorAll('[data-xc]')].find(el=>el.dataset.xc===focused&&el.dataset.choice===focusChoice);b?.focus({preventScroll:true});}
      signature=stateSignature();
    }
    function stateSignature(){const d=D();return JSON.stringify([screen,scene,practice!==null,d?.revision,d&&nowData(d,practice?0:offset).phase,notice,busy]);}
    function updateClock(){
      if(!active()||!D())return;
      if(signature!==stateSignature())paint();
      const timer=root.querySelector('[data-xc-time]');
      if(timer){const s=nowData(D(),practice?0:offset);timer.textContent=s.seconds+(s.phase==='playing'?' s':'');}
    }
    async function refresh(){
      if(!active()||loading||busy||practice||document.hidden)return;
      loading=true;
      try{const r=await request();if(!active()||busy||practice)return;if(!r.data.visible&&!isOwner())return navigate('home');
        if(!data||r.data.revision>=data.revision){data=r.data;offset=r.offset;}if(signature!==stateSignature())paint();
      }catch{if(!data&&active()){root.innerHTML='<section class="xc-panel"><p>'+L('No se pudo conectar. Reintenta; no se ha modificado tu partida.','Unable to connect. Try again; your match has not changed.')+'</p>'+button('retry','Reintentar','Retry')+'</section>';}}
      finally{loading=false;}
    }
    async function send(action,args){
      if(busy||!active())return;
      busy=true;notice='';paint();
      try{const r=await request(action,args);if(!active())return;if(!r.data.visible&&!isOwner())return navigate('home');
        data=r.data;offset=r.offset;
      }catch(e){const msg=String(e?.message||e);if(!msg.includes('WAIT'))setNotice('No se pudo confirmar la acción. Sincronizando…','Action not confirmed. Synchronizing…');}
      finally{busy=false;if(active()){paint();void refresh();}}
    }
    function practiceChoice(choice){
      const d=practice,p={...player(d,d.round,me)};
      if(nowData(d).phase!=='playing')return;
      if(choice===correct(d.round,p.order,p.step)){
        if(p.step===2){p.streak++;p.score+=100+Math.min(p.streak-1,5)*20;p.order++;p.step=0;setNotice('¡Regalo terminado!','Gift complete!');}
        else{p.step++;notice='';}
      }else{p.score=Math.max(0,p.score-10);p.streak=0;setNotice('Ese no era el material del pedido.','That was not the requested material.');}
      d.players[d.round+':'+me]=p;d.revision++;paint();
    }
    function practiceReady(){
      const d=practice;if(!d||d.round>=3||!['lobby','between'].includes(nowData(d).phase))return;
      d.round++;const t=Date.now()+3000;d.start_at=new Date(t).toISOString();d.end_at=new Date(t+durations[d.round-1]*1000).toISOString();d.revision++;notice='';paint();
    }
    root.onclick=(event)=>{
      const b=event.target.closest('[data-xc]');if(!b||b.disabled||!active())return;
      const act=b.dataset.xc;
      if(act==='home')return navigate('home');
      if(act==='retry')return navigate(PAGE);
      if(act==='next'){scene=Math.min(dialog.length-1,scene+1);paint();return;}
      if(act==='prev'){scene=Math.max(0,scene-1);paint();return;}
      if(act==='intro'){screen='intro';paint();return;}
      if(act==='factory'){screen='factory';paint();return;}
      if(act==='practice'&&isOwner()){practice=toLocal();notice='';paint();return;}
      if(act==='exitpractice'){practice=null;notice='';paint();void refresh();return;}
      const d=D();if(!d||busy)return;
      if(act==='ready'){if(practice)return practiceReady();return send('ready',{round:d.round});}
      if(act==='choice'){
        if(practice)return practiceChoice(Number(b.dataset.choice));
        const p=player(d,d.round,me);
        if(nowData(d,offset).phase==='playing')return send('choice',{round:d.round,choice:Number(b.dataset.choice),order:p.order,step:p.step});
      }
    };
    const poll=setInterval(()=>void refresh(),1500),tick=setInterval(updateClock,200);
    JJ.cleanups.push(()=>{stop();root.onclick=null;});
    await refresh();
    if(!active()||!data)return;
    if(data.round>0){screen='factory';paint();}
  }
  // Expose pure rules only for the local regression harness, not any personal data.
  window.JJChristmasCampaignRules=Object.freeze({correct,summary,winner,nowData});
})();
