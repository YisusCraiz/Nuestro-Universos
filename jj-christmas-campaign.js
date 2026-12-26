'use strict';
(() => {
  const PAGE='christmas_jxj_2026';
  const handles=['jesus','julisa'];
  const durations=[45,55,65];
  const labels={jesus:'Jesús',julisa:'Julie'};
  const sprites={jesus:'assets/christmas/sprite-1-0.webp',julisa:'assets/christmas/sprite-0-1.webp'};
  const chapters=[
    ['La canción de las cinco luces','The song of five lights','La llamada de emergencia','The emergency call'],
    ['La fábrica de regalos','The gift workshop','Competencia · 3 rondas','Competitive · 3 rounds'],
    ['La tormenta de nieve','The snowstorm','Carrera · 3 rondas','Race · 3 rounds'],
    ['El bosque congelado','The frozen forest','Acertijos cooperativos','Cooperative puzzles'],
    ['Los recuerdos perdidos','The lost memories','Recuerdos de dos','Shared memories'],
    ['La última estrella','The last star','Decorar juntos','Decorate together'],
    ['Nuestra Navidad','Our Christmas','Final de la aventura','Adventure finale']
  ];
  const dialog=[
    {who:'Sani',es:'Tobey y yo nos quedamos en la torre. Si oyen mi campanita, es que vamos por buen camino.',en:'Tobey and I will stay in the tower. When you hear my bell, we’re on the right track.'},
    {who:'Tobey',es:'¡Ya oigo la primera nota! Viene de la fábrica. Jesús, Julie, ¿nos ayudan con los pedidos?',en:'I hear the first note! It’s coming from the workshop. Jesús, Julie, can you help with the orders?'},
    {who:'Julie',es:'Tres rondas, los mismos pedidos. Si te gano, Jesús, te toca cantarme el coro otra vez.',en:'Three rounds, same orders. If I win, Jesús, you owe me another chorus.'}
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
  const clockSum=(d,h)=>[1,2,3].reduce((s,r)=>s+(player(d,r,h).ms||0),0);
  const winner=(d)=>summary(d,'jesus')===summary(d,'julisa')?(!summary(d,'jesus')||clockSum(d,'jesus')===clockSum(d,'julisa')?null:clockSum(d,'jesus')<clockSum(d,'julisa')?'jesus':'julisa'):summary(d,'jesus')>summary(d,'julisa')?'jesus':'julisa';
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
  const flag=k=>JJSections.user===state.profile?.id&&JJSections.values?.[k]===true;
  const archived=()=>flag('xc_archive');
  const pinned=()=>flag('xc_pin')&&!archived();
  const allowed=()=>couple()&&(isOwner()||isVisible());
  function placeCard(){
    const root=document.querySelector('#main');
    if(!root)return;
    const eligible=allowed()&&(state.page==='home'?pinned():archived()&&(state.page==='flowers'||state.page==='profile'&&!isOwner()&&!sectionAllowed('flowers')));
    const old=root.querySelector('#xc-home');
    if(!eligible){old?.remove();return}
    if(old)return;
    const el=document.createElement('section');el.id='xc-home';el.className='xc-home';
    el.innerHTML='<div><h2>'+L('Salvando la Navidad','Saving Christmas')+'</h2><p>'+(archived()?L('Finalizado · Recuerdos','Finished · Memories'):L('Cinco estrellas. Una aventura de dos.','Five stars. One adventure for two.'))+'</p></div>'+button('open','Abrir Navidad','Open Christmas');
    el.querySelector('button').onclick=async e=>{
      e.stopPropagation();const b=e.currentTarget;b.disabled=true;
      try{await navigate(PAGE)}finally{b.disabled=false}
    };
    if(archived()&&el.append){
      const links=document.createElement('div');links.className='xc-actions';
      const info=document.createElement('strong');links.append(info);
      for(const [page,es,en] of [['collection','Canjear boletos','Redeem tickets'],['shop','Tienda','Shop']]){
        if(!sectionAllowed(page))continue;
        const btn=document.createElement('button');btn.className='xc-btn';btn.type='button';btn.innerHTML=L(es,en);
        btn.onclick=e=>{e.stopPropagation();if(page==='collection')return window.jjOpenTickets();navigate(page)};links.append(btn)
      }
      el.style.flexWrap='wrap';el.append(links);
      const owner=state.profile.id;
      rpc('jj_ticket_offer26',{p_buy:null,p_quote:null}).then(d=>{
        if(el.isConnected&&state.profile?.id===owner)info.innerHTML=L('Boletos disponibles','Available tickets')+' · '+d.tickets.filter(t=>!t.used).length
      }).catch(()=>{info.innerHTML=L('Consulta tus boletos en Perfil','Check tickets in Profile')});
    }
    const anchor=root.querySelector('.welcome');
    if(anchor)anchor.after(el);else root.prepend(el);
  }
  const oldHome=home;
  home=function(...a){const result=oldHome(...a);placeCard();return result};
  const oldVisibility=paintSectionVisibility;
  paintSectionVisibility=function(){oldVisibility();placeCard()};
  const baseFlowers=flowers;
  flowers=async function(v){await baseFlowers(v);if(v===state.version)placeCard()};
  const baseProfile=profilePage;
  profilePage=async function(v){
    await baseProfile(v);
    if(v!==state.version||!couple())return;
    if(!isOwner()){placeCard();return}
    const uid=state.profile.id;
    const box=document.createElement('section');box.className='pair-sheet';box.id='xc-admin';
    (document.querySelector('#profile-panel-menus')||document.querySelector('#main')).prepend(box);
    const valid=()=>isOwner()&&state.profile.id===uid&&v===state.version&&box.isConnected;
    let busy=false,confirming=false;
    function render(message=''){
      if(!valid())return;
      box.innerHTML='<h2>'+L('Navidad JxJ','JxJ Christmas')+'</h2><p role="status">'+(isVisible()?L('Julie tiene acceso','Julie has access'):L('Oculto para Julie','Hidden from Julie'))+' · '+(archived()?L('En Eventos','In Events'):pinned()?L('En Inicio','On Home'):L('Fuera de Inicio','Off Home'))+'</p><div class="xc-actions">'+
        button('test','Probar capítulos','Test chapters')+button('access',isVisible()?'Ocultar a Julie':'Dar acceso a Julie',isVisible()?'Hide from Julie':'Give Julie access')+
        (archived()?button('events','Ver en Eventos','View in Events')+button('restore','Reabrir sin fijar','Reopen off Home'):
        button('pin',pinned()?'Quitar de Inicio':'Mostrar en Inicio',pinned()?'Remove from Home':'Show on Home')+button('finish','Terminar evento','Finish event'))+'</div>'+
        (confirming?'<p>'+L('Se quitará de Inicio y quedará en Eventos. Se conservan los permisos y el progreso. No se entregan premios.','Remove from Home and keep in Events. Access and progress are preserved. No rewards are granted.')+'</p>'+button('yes','Sí, terminar','Yes, finish')+button('no','Cancelar','Cancel'):'')+'<p role="status">'+message+'</p>';
    }
    box.onclick=async e=>{
      const a=e.target.closest('[data-xc]')?.dataset.xc;if(!a||busy||!valid())return;
      if(a==='test')return navigate(PAGE,'lab');
      if(a==='events')return navigate('flowers');
      if(a==='finish'||a==='no'){confirming=a==='finish';render();return}
      if(a==='yes'&&!confirming)return;
      busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);
      const save=async(k,on)=>{
        const values=await rpc('jj_sections',{p_section:k,p_visible:on});
        if(!valid()||values?.[k]!==on)throw Error('unconfirmed');
        JJSections.user=uid;JJSections.values=values;
        const input=document.querySelector('[data-section-toggle="'+PAGE+'"]');
        if(input)input.checked=isVisible();
      };
      try{
        if(a==='access')await save(PAGE,!isVisible());
        if(a==='pin')await save('xc_pin',!pinned());
        if(a==='yes'){await save('xc_archive',true);await save('xc_pin',false)}
        if(a==='restore'){await save('xc_pin',false);await save('xc_archive',false)}
        confirming=false;paintSectionVisibility();render(L('Guardado','Saved'));
      }catch{if(valid()){await loadSections().catch(()=>{});render(L('Revisa el estado y reintenta.','Check the status and retry.'))}}
      finally{busy=false}
    };
    document.querySelector('[data-section-toggle="'+PAGE+'"]')?.addEventListener('change',async e=>{
      const input=e.currentTarget;while(valid()&&input.disabled)await new Promise(resolve=>setTimeout(resolve,100));render()
    });
    render()
  };
  async function request(action='read', args={}){
    const sent=Date.now();
    const data=await rpc('jj_christmas_campaign',{p_action:action,p_round:args.round??null,p_choice:args.choice??null,p_order:args.order??null,p_step:args.step??null});
    return {data,offset:Number(data.server_time||Date.now())-(sent+Date.now())/2};
  }
  const oldNavigate=navigate;
  let navigation=0;
  navigate=async function(page,mode,...rest){
    const ticket=++navigation;
    if(page!==PAGE)return oldNavigate(page,mode,...rest);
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
    await mount(root,current,mode==='lab'&&isOwner());
  };

  async function mount(root,current,lab){
    const me=state.profile.handle;
    let data=null,offset=0,practice=null,screen='intro',scene=0,busy=false,loading=false,stopped=false,notice='',signature='';
    const D=()=>practice||data;
    const toLocal=()=>({visible:true,round:0,ready:[],players:{},revision:0,start_at:null,end_at:null});
    let trail=null,delta=0,reading=false,acting=false,preview=false,role=me,stamp='',hit=false,attempt=-1;
    const puzzles=[
      [['La luna va justo antes del sol. La estrella va después del sol.','Moon immediately precedes sun. Star follows sun.'],['El copo cierra la fila. El sol no va junto al copo.','Snow ends the line. Sun is not beside snow.']],
      [['La estrella está dos lugares antes de la luna. El sol no va primero.','Star is two places before moon. Sun is not first.'],['El copo está antes de la estrella. El sol va justo después de la estrella.','Snow precedes star. Sun immediately follows star.']],
      [['Lee de derecha a izquierda. En esa lectura, el sol va dos lugares antes del copo.','Read right to left. In that reading, sun is two places before snow.'],['La luna va justo a la izquierda del sol. La estrella está a la izquierda del copo.','Moon immediately precedes sun from the left. Star is left of snow.']]
    ];
    const speed=()=>2100-300*trail.r;
    const elapsed=()=>Date.now()+delta-trail.start;
    const score=(r,h)=>trail.scores[r+':'+h]?.score||0;
    const total=h=>[1,2,3].reduce((a,r)=>a+score(r,h),0);
    const hazard=n=>n===0?0:(n*7+Math.floor(n/3)+trail.r*3)%5;
    let lane=1,move=0,until=0,index=0,points=0,flash=0,runId='',touch=null;
    // Local movement and the network scoreboard are separate. Never discard a dodge
    // just because another request is waiting for its response.
    const pendingDodges=new Map();
    const pendingForRun=()=>[...pendingDodges.values()].some(p=>p.run===runId);
    function mergeTrail(d){
      if(!trail)return d;
      if(d.r<trail.r)return trail;
      const scores={...trail.scores};
      for(const [key,value] of Object.entries(d.scores||{})){
        const previous=scores[key];
        if(!previous||value.score>previous.score||value.score===previous.score&&value.last>=previous.last)scores[key]=value;
      }
      // A delayed read or dodge can arrive after a newer snapshot. Only merge
      // its monotonically increasing score; never restore an older round or gate.
      if(d.r===trail.r&&Number(d.time||0)<Number(trail.time||0))return {...trail,scores};
      return {...d,scores};
    }
    function scoreNotice(){
      if(preview||!trail||!trail.r||pendingForRun())return;
      if(points>score(trail.r,me)){
        setNotice('Hay puntos sin confirmar por la conexión. El resultado usa el marcador del servidor.','Some points were not confirmed due to the connection. Results use the server score.');
      }else if(notice===unconfirmedNotice){notice='';unconfirmedNotice='';}
      if(points>score(trail.r,me))unconfirmedNotice=notice;
      const x=root.querySelector('.xc-status');if(x)x.innerHTML=notice;
    }
    let unconfirmedNotice='';
    async function sendDodge(n,v){
      if(preview){trail.scores[trail.r+':'+me]={score:points,last:n};return;}
      const round=trail.r,run=runId,token=run+':'+n;
      if(pendingDodges.has(token))return;
      pendingDodges.set(token,{run});
      let timeout;
      try{
        const d=await Promise.race([
          rpc('jj_snow',{a:'dodge',r:round,n,v}),
          new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('TIMEOUT')),8000)})
        ]);
        if(!active()||preview||holiday||!trail||run!==runId)return;
        trail=mergeTrail(d);
      }catch{
        // Polling still reconciles a write if the response was lost.
      }finally{
        clearTimeout(timeout);pendingDodges.delete(token);
        if(active()&&!holiday&&trail&&run===runId){scoreNotice();if(!racing()&&screen==='snow'&&root.querySelector('canvas.jx-run'))paint();}
      }
    }
    const lives=()=>Math.max(0,3-index+points/100);
    function resetRun(){
      runId=trail.r+'-'+trail.start;lane=1;move=until=flash=0;
      points=score(trail.r,me);unconfirmedNotice='';
      index=Math.max(trail.scores[trail.r+':'+me]?.last+1||0,Math.floor(Math.max(0,elapsed())/speed()));
    }
    function racing(){
      if(!trail.r)return false;
      if(runId!==trail.r+'-'+trail.start)resetRun();
      const best=Math.max(points,score(trail.r,'jesus'),score(trail.r,'julisa'));
      return pendingForRun()||elapsed()<(best/100+3)*speed()+(preview?0:1500);
    }
    function steer(a){
      if(!active()||!trail||holiday||screen!=='snow'||!racing()||!lives())return;
      if(a==='left'||a==='right')lane=Math.min(2,Math.max(0,lane+(a==='left'?-1:1)));
      else {move=a==='jump'?1:2;until=elapsed()+Math.min(950,speed()*.72)}
    }
    const keyMove=e=>{
      const a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'duck'}[e.key];
      if(a&&active()&&trail&&!holiday&&screen==='snow'&&racing()){e.preventDefault();if(!e.repeat)steer(a)}
    };
    window.addEventListener?.('keydown',keyMove);
    root.onpointerdown=e=>{if(e.target.closest('.jx-run'))touch=[e.clientX,e.clientY]};
    root.onpointerup=e=>{
      if(!touch)return;
      const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null;
      if(Math.max(Math.abs(x),Math.abs(y))>16)steer(Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'duck':'jump')
    };
    root.onpointercancel=()=>touch=null;
    JJ.cleanups.push(()=>{window.removeEventListener?.('keydown',keyMove);root.onpointerup=root.onpointerdown=root.onpointercancel=null});
    function sprint(c,t,pose){
      const girl=me==='julisa',hair=girl?'#673529':'#311e24',coat=girl?'#203f72':'#a22340';
      const stride=[0,.7,1,.6,0,-.7,-1,-.6][Math.floor(t/70)%8]||0;
      const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()};
      const line=(x,y,u,v,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
      c.save();c.translate(180,0);
      oval(0,334,26,6,'#29466755');
      c.translate(0,330-(pose===1?56*Math.sin(Math.PI*(.12+.76*(until-t)/Math.min(950,speed()*.72))):Math.abs(stride)*4));
      if(pose===2)c.scale(1.15,.54);
      for(const s of [-1,1]){
        let k=pose===1?s*.6:stride*s;
        line(8*s,-27,12*s,-9-8*k,12,'#192238');oval(13*s,-6-8*k,8,6,'#fff5df');
        line(13*s,-48,(pose===1?32:22)*s,-32+13*k,11,coat);oval((pose===1?32:22)*s,-32+13*k,6,7,'#ffcf77')
      }
      line(0,-45,0,-26,33,coat);line(-14,-17,14,-17,6,'#fff8e8');
      line(10,-52,31,-48+5*stride,8,'#ffae42');line(-14,-52,14,-52,8,'#ffd576');
      oval(0,-73,26,24,hair);
      if(girl){for(let s of [-1,1])line(15*s,-69,16*s+stride*6,-33,15,hair)}
      else for(let i=-2;i<=2;i++)oval(i*10,-64+3*Math.cos(i),7,8,hair);
      oval(0,-86,26,20,coat);line(-25,-80,25,-80,9,'#fff8e6');oval(6+stride*4,-106,8,8,'white');
      c.restore()
    }
    function drawTrail(){
      if(!active()||!trail||holiday||screen!=='snow')return;
      const canvas=root.querySelector('canvas.jx-run');
      if(!canvas)return;
      if(!racing()){paint();return}
      const t=elapsed(),s=speed(),c=canvas.getContext('2d');
      if(t>=(index+1)*s&&lives()){
        const h=hazard(index),a=until>=(index+1)*s?move:0;
        if(t-(index+1)*s<650&&(h<3?lane===h:a===h-2)){
          points+=100;
          void sendDodge(index,lane+3*a)
        }else flash=t+380;
        index++
      }
      const sky=c.createLinearGradient(0,0,0,390);sky.addColorStop(0,'#111933');sky.addColorStop(.35,'#598aa5');sky.addColorStop(1,'#d5efff');
      c.fillStyle=sky;c.fillRect(0,0,360,390);
      const poly=(color,...p)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
      c.fillStyle='#fff5ca';c.beginPath();c.arc(265,78,23,0,7);c.fill();
      for(let i=0;i<9;i++)poly('#46607d',i*54-90,152,i*54,70+i%3*18,i*54+60,152);
      poly('#deefff',166,120,194,120,380,390,-20,390);
      for(let k of [-1,1]){
        poly('#98b8d7',180+4*k,120,180+6*k,120,180+70*k,390,180+64*k,390);
        for(let i=0;i<9;i++){
          const z=((i+Math.max(t,0)/s*2)%9/9)**2,x=180+k*(24+220*z),y=126+270*z,w=7+50*z;
          poly('#154052',x-w,y,x,y-2.8*w,x+w,y);poly('#f7fcff',x-w*.6,y-w,x,y-2.8*w,x+w*.6,y-w)
        }
      }
      c.fillStyle='white';for(let i=0;i<60;i++)c.fillRect(i*97%360,(i*77+Math.max(t,0)*.09)%390,2,2);
      const h=hazard(index),z=Math.min(1,Math.max(0,1-((index+1)*s-t)/s)),y=122+205*z*z,w=12+89*z*z;
      if(lives())for(let k=0;k<3;k++){
        let x=180+(k-1)*w;
        c.fillStyle=k===h?'#24b99a55':'#e15b7538';c.fillRect(x-w*.44,y-5,w*.88,10);
        c.font='bold '+(w*.6)+'px system-ui';c.textAlign='center';c.fillStyle='#087064';
        c.fillText(h===k?'✓':h===3?'🪵':h===4?'🌿':'🧊',x,y-(h===4?w*.58:0))
      }
      c.save();c.translate((lane-1)*100,0);sprint(c,Math.max(t,0),t<until?move:0);c.restore();
      if(t<flash){c.fillStyle='#ff365533';c.fillRect(0,0,360,390)}
      c.textAlign='center';c.fillStyle='#081b36ee';c.fillRect(0,0,360,42);c.fillRect(0,350,360,40);
      c.font='bold 18px system-ui';c.fillStyle='#ffb5b6';c.fillText('♥'.repeat(lives())+'♡'.repeat(3-lives()),52,27);
      c.fillStyle='white';c.fillText(points+' pts',181,27);c.fillText(trail.r+' / 3',310,27);
      if(!preview){c.font='bold 14px system-ui';c.fillStyle='#132846';c.fillRect(0,42,145,24);c.fillStyle='#fff';const rival=handles.find(h=>h!==me);c.fillText(labels[rival]+' · '+score(trail.r,rival)+' pts',72,59);c.font='bold 18px system-ui'}
      c.fillText(!lives()?pendingForRun()?say('Confirmando puntos…','Confirming points…'):say('Fin · Esperando resultados','Out · Waiting for results'):t<0?Math.ceil(-t/1000):h===3?say('↑ Salta','↑ Jump'):h===4?say('↓ Desliza','↓ Slide'):['←','•','→'][Math.sign(h-lane)+1]+' '+[say('Izquierda','Left'),say('Centro','Middle'),say('Derecha','Right')][h],180,377);
    }

    let runes='',seal=-1;
    function keypad(g){
      if(g!==seal){seal=g;runes='';hint=false}
      return '<div class="svKeys"><output style="display:flex;gap:6px;margin:14px 0" aria-live="polite">'+[0,1,2,3].map(i=>'<span style="flex:1;border:1px solid '+(i===runes.length?'#ffcf7d':'#578398')+';border-radius:12px;background:#0e2539;padding:5px"><small style="display:block;font-size:12px">'+(i+1)+'</small>'+('·☀❄☾★'[Number(runes[i]||0)])+'</span>').join('')+'</output><div>'+[1,2,3,4].map(k=>'<button type="button" data-xc="rune" data-symbol="'+k+'" '+(runes.includes(String(k))?'disabled':'')+'>'+'·☀❄☾★'[k]+'</button>').join('')+'</div>'+button('undo','Deshacer','Undo',runes?'':'disabled')+button('key','Abrir sello','Unlock seal',runes.length===4?'':'disabled')+'</div>'
    }
    function trailView(){
      const d=trail,g=d.gate;
      if(!racing()&&d.r===3&&screen==='forest'){
        if(g===3)return card(L('Tres sellos abiertos','Three seals unlocked'),'★ ★ ★ ☆ ☆',L('El hielo se derrite. Dentro de la tercera estrella hay una foto borrosa. ¿La reconocen?','The ice melts. A faded photo lies inside the third star. Recognize it?')+button('hxenter','Revelar la foto','Develop photo'));
        return card(L('El bosque congelado','The frozen forest'),L('Sello','Seal')+' '+(g+1)+' / 3 · '+labels[role],
          '<p>'+L('Cada uno tiene media pista. Léanlas en voz alta, acuerden el orden y coloquen ambos los cuatro símbolos de izquierda a derecha.','Each of you holds half a clue. Read aloud, agree on the order and both enter the four symbols from left to right.')+'</p><div style="background:#102b45;color:#effaff;padding:16px;border:1px solid #7ecde0;border-radius:16px"><strong>❄ '+labels[role]+'</strong><p>'+L(...puzzles[g][role==='jesus'?0:1])+'</p><small>'+L('☀ Sol · ❄ Copo · ☾ Luna · ★ Estrella','☀ Sun · ❄ Snow · ☾ Moon · ★ Star')+'</small></div>'+
          button('hint',hint?'Ocultar ayuda':'Pedir pista',hint?'Hide hint':'Get a hint')+(hint?'<p>'+L(...[['Reserva el último espacio para el copo. Busca la pareja que no se puede separar.','Keep the last slot for snow. Find the inseparable pair.'],['Dos lugares antes significa que hay un símbolo entre ellos.','Two places before means one symbol sits between them.'],['Al invertir la lectura, el copo queda dos puestos a la izquierda del sol.','Reverse the reading. Snow is two places left of sun.']][g])+'</p>':'')+
          (preview?button('role','Cambiar pista','Switch clue'):'')+
          (d.keys.includes(role)?L('Listo. Esperando la otra llave…','Ready. Waiting for the other key…'):keypad(g)));
      }
      const board=racing()?'':table({round:d.r,players:d.scores});
      let body='<p>'+L('Tres vidas por ronda. Desliza o usa las flechas. Busca el carril con ✓, salta los troncos y pasa por debajo de las ramas. Cada acierto suma 100. Gana el total de tres rondas.','Three lives per round. Swipe or use arrows. Follow the ✓ lane, jump logs and slide under branches. Each dodge scores 100. Highest three-round total wins.')+'</p>';
      if(racing())body='<canvas class="jx-run" width="360" height="390" style="display:block;width:100%;max-width: min(440px,56vh);margin:auto;border-radius:16px;touch-action:none"></canvas><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">'+['left','jump','duck','right'].map((a,k)=>button(a,['←','↑','↓','→'][k],['←','↑','↓','→'][k],'style="min-width:0;font-size:24px;padding:10px"')).join('')+'</div>';

      else if(d.r===3)body='<strong>'+ (total('jesus')===total('julisa')?L('Empate','Tie'):L('Gana ','Winner ')+(total('jesus')>total('julisa')?'Jesús':'Julie'))+'</strong>'+button('forest','Seguir la estrella al bosque','Follow the star into the forest');
      else body+=d.ready.includes(me)?L('Esperando a tu pareja…','Waiting for your partner…'):button('snowready','Listo · Ronda '+(d.r+1),'Ready · Round '+(d.r+1));
      return card(L('La tormenta de nieve','The snowstorm'),'★ '+(d.r===3&&!racing()?'★':'☆')+' ☆ ☆ ☆',body+board+(preview?button('skip','Ensayar bosque','Practice forest'):''));
    }

    async function syncTrail(a='read',n=0,v=0){
      if(!active()||acting||(a==='read'&&reading)||(a==='ready'&&pendingForRun()))return;
      const read=a==='read',seq=read?stamp:stamp=String(Date.now());
      if(read)reading=true;else acting=true;
      try{
        let d=trail;
        if(preview){
          if(a==='ready'){d.r++;d.start=Date.now()+3000}
          if(a==='key'){if(v!==[3142,2413,4231][n])throw Error('MISS');d.gate++}
        }else{
          const start=Date.now();
          d=await rpc('jj_snow',{a,r:trail?.r||0,n,v});
          if(!active()||seq!==stamp||preview||holiday)return;
          if(d.r!==trail.r||!trail.r)delta=d.time-(start+Date.now())/2;
        }
        if(!preview)d=mergeTrail(d);
        const changed=!trail||trail.r!==d.r||trail.gate!==d.gate||JSON.stringify([trail.keys,trail.ready])!==JSON.stringify([d.keys,d.ready]);
        trail=d;
        if(!read)notice='';
        if(!preview&&runId===d.r+'-'+d.start)scoreNotice();
        if(changed||(!read&&a!=='dodge')||(!racing()&&screen==='snow'&&root.querySelector('canvas.jx-run'))){attempt=-1;paint()}
      }catch(e){if(active()){setNotice(String(e.message).includes('MISS')?'Revisen el orden.':'Sin confirmar. Reintenta. ',String(e.message).includes('MISS')?'Check the order.':'Not confirmed. Retry.');const x=root.querySelector('.xc-status');if(x)x.innerHTML=notice}}
      finally{if(read)reading=false;else acting=false}
    }
    function trailClick(act){
      if(act==='trail'||act==='testtrail'){
        preview=act==='testtrail' || !!practice;
        if(preview&&!isOwner())return;
        practice=null;screen='snow';notice='';delta=0;attempt=-1;
        trail={r:0,start:0,ready:[],scores:{},gate:0,keys:[]};paint();if(!preview)void syncTrail();return
      }
      if(act==='snowready')return syncTrail('ready');
      if(act==='skip'&&preview){trail.r=3;trail.start=0;screen='forest';paint()}
      if(act==='forest'){screen='forest';paint()}
      if(act==='role'&&preview){role=role==='jesus'?'julisa':'jesus';paint()}
      if(act==='hint'){hint=!hint;paint();return}if(act==='key')return syncTrail('key',trail.gate,Number(runes));
      if(['left','right','jump','duck'].includes(act))steer(act);

    }
    const animation=setInterval(drawTrail,33);
    JJ.cleanups.push(()=>clearInterval(animation));

    let holiday=null,pick=0,saving=false,checking=false;
    const prompts=[
      ['En nuestra primera cita a solas en el cine, ¿en qué momento te distraje de la película?','On our first movie date alone, when did I distract you from the movie?'],
      ['Justo antes de nuestro primer beso en Halloween, ¿qué querías decirme y te guardaste?','Right before our first kiss on Halloween, what did you want to tell me but kept to yourself?'],
      ['De esos cuatro días, ¿qué ratito cotidiano quisieras que se volviera nuestra rutina? ¿Qué estaba haciendo yo?','Of those four days, which ordinary moment would you turn into our daily routine? What was I doing?'],
      ['¿Qué gesto mío cuando estábamos a solas te hizo sentir en confianza para acercarte más?','When we were alone, what did I do that made you feel safe getting closer?'],
      ['¿Hubo un beso que quisiste repetir y te dio pena pedírmelo? ¿Cómo me lo pedirías hoy?','Was there a kiss you wanted again but felt shy asking for? How would you ask me today?'],
      ['Si pudieras volver al último abrazo antes de despedirnos, ¿qué me susurrarías al oído?','If you could go back to our last hug before saying goodbye, what would you whisper in my ear?']
    ];

    const pieces=['🔴','🔵','🟡','🧸','🍬','🍭','✨','⭐','🌙',image('jesus'),image('julisa'),'💗'];
    const names56=[['Vino','Wine'],['Azul','Blue'],['Oro','Gold'],['Oso','Bear'],['Dulce','Candy'],['Paleta','Pop'],['Luces','Lights'],['Estrella','Star'],['Luna','Moon'],['Jesús','Jesús'],['Julie','Julie'],['Amor','Love']];
    const extras='🐧 Penguin Pingüino|🐻 Bear Osito|🦊 Fox Zorro|🐰 Bunny Conejo|🐶 Puppy Perrito|🐱 Kitty Gatito|🦌 Deer Reno|⛄ Snowman Muñeco|🎅 Santa Santa|🪽 Wing Ala|🍪 Cookie Galleta|🍫 Chocolate Chocolate|🧁 Cupcake Pastelito|🍦 Vanilla Vainilla|☕ Cocoa Cacao|🍓 Berry Fresa|🍩 Donut Dona|🥨 Pretzel Pretzel|🎀 Bow Moño|🔔 Bell Campana|🎁 Gift Regalo|🧦 Stocking Calcetín|❄️ Snow Copo|💎 Jewel Joya|🕯️ Candle Vela|💌 Letter Carta|🌹 Rose Rosa|🪐 Planet Planeta|💙 Blue Azul|🎵 Music Música'.split('|');
    extras.forEach(item=>{const [icon,en,es]=item.split(' ');pieces.push(icon);names56.push([es,en])});
    let replay=false,ending='',caught=0,group=0,hint=false;
    const shelf=()=>'<div class="xc-actions">'+[['Clásicos','Classic'],['Amigos','Friends'],['Dulces','Treats'],['Detalles','Charms']].map(([es,en],k)=>button('hxgroup',es,en,'aria-pressed="'+(k===group)+'" data-slot="'+k+'" style="'+(k===group?'border:2px solid gold':'')+'"')).join('')+'</div>';
    
    const scenes=[
      ['Sani','¡Las cinco notas! Tobey, suelta la cinta despacito… ¿Escuchan eso?','All five notes! Tobey, let go of the ribbon slowly… Can you hear it?'],
      ['Tobey','¡Funciona! Aunque creo que la campanita se sabe el coro mejor que yo.','It works! I think the bell knows the chorus better than I do.'],
      ['Jesús','Julie, ¿te acuerdas de cuando fuimos por lo que faltaba para la casa? Por un ratito, empujando ese carrito contigo, pude imaginar cómo sería hacer el mandado juntos cada semana.','Julie, remember when we went to get the last few things for the house? Pushing that cart with you, I could picture us grocery shopping together every week.'],
      ['Julie','Jesús, mira el árbol. Hay una foto entre las ramas. ¿La vemos juntos antes de colgar?','Jesús, look at the tree. There’s a photo in the branches. Can we look at it together before we hang up?']
    ];
    const town=()=>button('hxvillage','Volver a la plaza','Back to the square');
    function endingView(){
      const duo='<div class="xc-duo pose p'+({'0':0,'1':1,'2':2,'3':3,card:3,village:0}[ending]??0)+'">'+image('jesus')+image('julisa')+'</div>';
      if(ending==='village')return card(L('Villa de las cinco estrellas','Five Star Village'),L('Su árbol y su historia quedan aquí para cuando quieran volver.','Your tree and story are here whenever you return.'),
      '<div class="jxSquare">'+duo+'</div><div class="jxPlaces">'+button('hxpine','Pino · Decorar','Pine · Decorate')+button('hxmovie','Cine · Ver el final','Cinema · Replay')+button('hxcard','Correo · Postal','Post · Keepsake')+button('hxplay','Pista · Atrapa estrellas','Rink · Catch stars')+'</div>');
      if(ending==='play')return card(L('Atrapa cinco estrellas','Catch five stars'),caught+' / 5',
      '<div style="font-size:26px;color:#ffd678;letter-spacing:6px">'+ '★'.repeat(caught)+'☆'.repeat(5-caught)+'</div>'+
      (caught===5?'<h3>'+L('¡La constelación está completa!','The constellation is complete!')+'</h3>'+button('hxmovie','Ver el final','Watch ending')+button('hxplay','Repetir','Replay'):
      '<p>'+L('Toca la estrella dorada que flota sobre la nieve. Cada luz recuerda una etapa del viaje.','Tap the gold star floating over the snow. Each light recalls one part of the journey.')+'</p><div class="jxSquare rink" style="position:relative;overflow:hidden;min-height:230px"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><polyline points="'+['15,58','34,22','52,63','78,24','82,74'].slice(0,caught+1).join(' ')+'" fill="none" stroke="#ffe1a4" stroke-width=".8" stroke-dasharray="2 1"/></svg>'+Array.from({length:caught},(_,j)=>'<span style="position:absolute;color:gold;left:'+ [15,34,52,78,82][j]+'%;top:'+ [58,22,63,24,74][j]+'%;translate:-50% -50%">✦</span>').join('')+'<button type="button" data-xc="hxcatch" aria-label="'+say('Estrella','Star')+'" style="box-shadow:0 0 24px gold;translate:-50% -50%;left:'+ [15,34,52,78,82][caught]+'%;top:'+ [58,22,63,24,74][caught]+'%">★</button></div><strong>'+L(...chapters[caught].slice(0,2))+'</strong>'));
      if(ending==='book')return bookView();
      if(ending==='card')return card(L('Nuestra primera Navidad','Our first Christmas'),'JxJ · 2026',
      '<div class="jxSquare keepsake">'+duo+'<strong>★ JxJ Christmas 2026</strong></div><p>'+L('Para nuestra próxima Navidad pido una tarde cualquiera, una lista de compras y tu mano en la mía.','For our next Christmas, I wish for an ordinary afternoon, a shopping list and your hand in mine.')+'</p><p>'+
      (preview?L('Ensayo sin premios reales.','Practice only. No real rewards.'):L('Medalla para ambos · Reno para Jesús y Santa para Julie.','A medal for both · Reindeer for Jesús and Santa for Julie.'))+'</p>'+town());
      const [who,es,en]=scenes[Number(ending)];
      return card(L(...chapters[0].slice(0,2)),'★ ★ ★ ★ ★',
      (Number(ending)<2?sceneArt([7,6][Number(ending)]):'<div class="jxSquare film f'+ending+'">'+duo+'</div>')+'<div class="xc-dialog"><strong>'+who+'</strong><p>'+L(es,en)+'</p><div class="xc-actions">'+(ending!=='0'?button('hxprev','Atrás','Back'):'')+(ending==='3'?button('bookFinal','Leer el epílogo','Read the epilogue'):button('hxmore','Continuar','Continue'))+'</div></div>');
    }
    function holidayView(){
      if(holiday.lit&&ending)return endingView();
      const {i,tree,lit,votes}=holiday,waiting=votes.includes(me);
      if(i<6)return card(L('Los recuerdos perdidos','Lost memories'),L('Foto ','Photo ')+(i+1)+' / 6',
        '<div class="hx-photo"><div class="xc-duo pose p'+[1,0,0,2,3,3][i]+'">'+image('jesus')+image('julisa')+'</div><h3>'+L(...prompts[i])+'</h3></div><p>'+L('La foto recupera el color con sus voces. Platiquen en llamada. Solo guardamos el avance. Cualquiera puede pasar sin perder estrellas.','Your voices bring back the colors. Talk on the call. Only progress is saved. Either can pass without losing stars.')+'</p><div class="xc-actions">'+
        (waiting?L('Esperando a tu pareja…','Waiting for your partner…'):button('hxnext','Ya lo contamos','We shared it'))+button('hxskip','Pasar','Pass')+'</div>'+(preview?button('hxtree','Ensayar el árbol','Practice tree'):''));
      let slots='',n=0;
      [2,4,6,8,10].forEach((count,row)=>{
        for(let x=0;x<count;x++,n++)slots+='<button type="button" data-xc="hxplace" data-slot="'+n+'" aria-label="'+say('Rama ','Branch ')+(n+1)+'" style="left:'+(50+(x-(count-1)/2)*9.65)+'%;top:'+(22+row*15)+'%">'+(pieces[tree[n]]||'＋')+'</button>';
      });
      const size=Object.keys(tree).length;
      return card(L('La última estrella','The last star'),L('Un árbol para los dos. Elijan un adorno y toquen una rama.','One tree for both of you. Choose an ornament and tap a branch.'),
      '<div class="hx-tree '+(lit?'lit':'')+'"><b>'+(lit?'★':'☆')+'</b>'+slots+'</div>'+shelf()+'<div class="hx-palette">'+pieces.map((p,k)=>[0,12,22,30][group]<=k&&k<[12,22,30,42][group]?'<button type="button" data-xc="hxpick" data-slot="'+k+'" aria-pressed="'+(pick===k)+'">'+p+'<small>'+L(...names56[k])+'</small></button>':'').join('')+'</div>'+
      button('hxerase',pick===-1?'Borrador activo · toca una rama':'Quitar adorno',pick===-1?'Eraser on · tap a branch':'Remove ornament')+
      (lit?'<h3>'+L('¡Cinco estrellas! La plaza vuelve a brillar.','Five stars! The square shines again.')+'</h3>'+button('hxplay','Atrapar cinco estrellas','Catch five stars'):size<5?L('Coloquen al menos cinco adornos.','Place at least five ornaments.')+' '+size+'/5':waiting?L('Falta la otra mano para encenderlo…','One more hand to light it up…'):button('hxlight','Encender juntos','Light it together')));
    }
    async function holidayAction(a='read',n=holiday?.i,v=pick){
      if(saving||!active()||(a==='read'&&(checking||preview)))return;
      if(a==='read')checking=true;else saving=true;
      try{
        if(preview){
          if(a==='place'){if(v<0)delete holiday.tree[n];else holiday.tree[n]=v}
          else if(a==='light'){holiday.lit=true;ending='play'}
          else if(a==='tree')holiday.i=6;
          else holiday.i++;
        }else{
          const d=await rpc('jj_decorate',{a,n:n??0,v,rev:holiday?.rev??0});
          if(!active()||preview||d.rev<(holiday?.rev??0)||a==='read'&&d.rev===holiday?.rev)return;
          if(!holiday&&archived()&&d.lit&&d.caught===5)ending='village';else if(d.lit&&(!holiday?.lit&&d.caught!==5))ending='play';
          if(!replay)caught=d.caught||0;
          holiday=d;
        }
        notice='';paint()
      }catch(e){
        if(!active())return;
        if(String(e.message).includes('HIDDEN'))return navigate('home');
        setNotice('No se guardó. Revisa el cambio y reintenta.','Not saved. Check the change and retry.');paint()
      }finally{if(a==='read')checking=false;else saving=false}
    }
    function hxClick(act,b){
      if(act==='hxfinal'&&isOwner()){preview=true;holiday={lit:true,i:6,tree:{2:9,5:10,9:3,14:6,19:8},votes:[]};ending='0';paint();return}
      if(holiday?.lit){
        const view={hxvillage:'village',hxpine:'',hxmovie:'0',hxcard:'card',hxplay:'play',hxcatch:'play',hxprev:String(Number(ending)-1),hxmore:String(Number(ending)+1)};
        if(Object.hasOwn(view,act)){if(act==='hxplay'){replay=preview||holiday.caught===5;caught=replay?0:holiday.caught||0}
          if(act==='hxcatch'){if(!preview&&!replay)return holidayAction('catch',caught,0);caught++}ending=view[act];paint();return}
      }
      if(act==='hxtest'||act==='hxenter'){
        if(act==='hxtest'){if(!isOwner())return;preview=true}
        if(preview){holiday={i:0,tree:{},lit:false,votes:[],rev:0};paint();return}
        return holidayAction()
      }
      if(act==='hxgroup'){group=Number(b.dataset.slot);paint();return}if(act==='hxpick'||act==='hxerase'){pick=act==='hxerase'?-1:Number(b.dataset.slot);paint();return}
      return holidayAction(act.slice(2),act==='hxplace'?Number(b.dataset.slot):holiday.i)
    }

    function stop(){stopped=true;clearInterval(poll);clearInterval(tick);}
    function active(){return !stopped&&current();}
    function setNotice(es,en){notice=L(es,en);}
    function card(title,description,content){return '<section class="xc-panel"><div class="xc-title"><h2>'+title+'</h2><p>'+description+'</p></div>'+content+'</section>';}
    function route(){
      const d=D();const finished=d&&nowData(d,practice?0:offset).phase==='finished';
      return '<ol class="xc-route">'+chapters.map((p,i)=>{
        const status=holiday?(i<(holiday.lit?7:holiday.i===6?5:4)?'done':i===(holiday.i===6?5:4)?'active':'locked'):trail&&i<4?(i<2||i===2&&screen==='forest'||i===3&&trail.gate===3?'done':i===2||screen==='forest'?'active':'locked'):i===0?screen==='intro'?'active':'done':i===1?finished?'done':screen==='factory'?'active':'open':'locked';
        return '<li class="'+status+'"><span class="xc-dot">'+(status==='done'?'✓':i>1?'·':i+1)+'</span><div><strong>'+L(p[0],p[1])+'</strong><small>'+L(p[2],p[3])+'</small></div></li>';
      }).join('')+'</ol>';
    }
    function head(){
      return '<header class="xc-hero"><div class="xc-hero-copy"><p class="xc-caption">JxJ · '+L('Navidad 2026','Christmas 2026')+'</p><h1>'+L('Salvando la Navidad','Saving Christmas')+'</h1><p>'+L('Cinco estrellas. Una aventura de dos.','Five stars. One adventure for two.')+'</p><div class="xc-stars" aria-label="'+say('Fragmentos de estrella','Star pieces')+'">'+(holiday?(holiday.lit?'★ ★ ★ ★ ★':holiday.i===6?'★ ★ ★ ★ ☆':'★ ★ ★ ☆ ☆'):trail?(trail.gate===3?'★ ★ ★ ☆ ☆':trail.r===3&&!racing()?'★ ★ ☆ ☆ ☆':'★ ☆ ☆ ☆ ☆'):D()&&nowData(D(),practice?0:offset).phase==='finished'?'★ ☆ ☆ ☆ ☆':'☆ ☆ ☆ ☆ ☆')+'</div></div><div class="xc-duo">'+image('jesus')+image('julisa')+'</div></header>';
    }
    const books=[
`Prólogo · La cinta rota|Prologue · The broken ribbon
Dos casas. Dos cenas de Navidad. Y una llamada que ninguno quería perderse.|Two homes. Two Christmas dinners. And one call neither wanted to miss.
Jesús · ¿Tienes cinco minutos? Encontré algo raro en Nuestro Universo.|Jesús · Got five minutes? I found something strange in Our Universe.
Julie · Si es otro juego en el que dices que me vas a ganar…|Julie · If this is another game you think you can beat me at…
¡Tin! Una misma estrella parpadeó en las dos pantallas.|Ding! The same star blinked on both screens.
Al otro lado de la llamada había un pueblo donde nunca terminaba diciembre.|On the other end of the call was a town where December never ended.
Cada Nochebuena la estrella del reloj encendía un recuerdo en cada casa.|Every Christmas Eve the clock tower star lit a memory in every home.
Tobey · Sani, ya afiné el reloj. Cuando lleguen Jesús y Julie, les tocamos su canción.|Tobey · Sani, the clock is in tune. When Jesús and Julie get here, we’ll play their song.
Sani bajó la palanca de la música. Justo entonces, una ráfaga sacudió la torre.|Sani pulled the music lever. Just then a gust rocked the tower.
Sani · ¡Se rompió la cinta de las campanas! Tobey, sujeta el engranaje.|Sani · The bell ribbon snapped! Tobey, hold the gear steady.
El reloj dio cinco campanadas. Con cada una cayó un pedazo de cielo.|The clock chimed five times. With every chime a piece of sky fell.
El hielo alcanzó primero los regalos. Hasta los moños crujían.|The frost reached the gifts first. Even the ribbons cracked.
Luego borró las caras de las fotos. Julie reconoció una mano sobre la suya.|Then it erased the faces in the photos. Julie recognized a hand over hers.
Julie · Esa foto es nuestra. Jesús, ven conmigo.|Julie · That picture is ours. Jesús, come with me.
Sani · Ustedes sigan las luces. Tobey y yo repararemos el reloj. Cada fragmento que encuentren nos devolverá una nota.|Sani · Follow the lights. Tobey and I will fix the clock. Each piece you find will bring back a note.
En la chimenea algo dorado tintineó al ritmo de una canción.|Something golden chimed to the beat of a song inside the chimney.
Jesús · ¿Una competencia? Julie · Ve calentando, renito. Los moños son lo mío.|Jesús · A contest? Julie · Warm up, little reindeer. Ribbons are my specialty.`,
`Epílogo · El último compás|Epilogue · The last bar
Las cinco luces habían vuelto. Aun así, el reloj seguía quieto.|All five lights were back. Still, the clock stood silent.
Julie · Mira los bordes. Tu mitad encaja aquí, junto a la mía.|Julie · Look at the edges. Your half fits here, next to mine.
Esta vez la estrella eligió su árbol en lugar de la torre.|This time the star chose their tree instead of the tower.
De ventana en ventana, el pueblo volvió a recordar.|Window by window, the town began to remember.
En la torre, Sani hizo un lazo con la cinta roja mientras Tobey giraba la rueda, diente por diente.|In the tower, Sani tied the red ribbon into a bow as Tobey turned the wheel one tooth at a time.
Tobey · Me sobró una pieza. ¿Es grave que sea la que hace «tin»?|Tobey · I’ve got one piece left. Is it bad that it’s the one that goes “ding”?
Sani · Esa es para mí, despistado. Me prometiste el último compás.|Sani · That one’s mine, silly. You promised me the last bar.
Sani dio el último toque. Tobey marcó el ritmo y Jesús y Julie cantaron el coro a todo pulmón.|Sani rang the last note. Tobey kept time while Jesús and Julie belted out the chorus.
Entre los copos apareció la foto que Julie había reconocido.|The photo Julie had recognized drifted out of the snow.
Jesús · Pensé que sería la de un beso. ¿Te acuerdas de esa compra?|Jesús · I thought it would be a kiss. Remember that shopping trip?
Julie · Claro. Podías soltar el carrito. Jesús · El carrito sí. Tu mano no.|Julie · Of course. You could’ve let go of the cart. Jesús · The cart, yes. Your hand, no.
Esa noche la pizza salió de dos cocineros, una cocina y demasiadas opiniones.|That night’s pizza took two cooks, one kitchen and too many opinions.
Jesús · Eso quiero repetir. Hasta discutir dónde va el último pepperoni.|Jesús · That’s what I want again. Even arguing over the last pepperoni.
Julie · Entonces lee esto cuando termine la llamada.|Julie · Then read this when the call ends.
El reloj volvió a caminar. Julie · ¿Y si le pedimos cinco minutos más?|The clock started ticking again. Julie · What if we ask for five more minutes?
Y por primera vez, en dos casas distintas, se encendió el mismo árbol.|And for the first time, the very same tree lit up in two different homes.`].map(x=>x.split('\n').map(y=>y.split('|')));
    let volume=0,page=0,readingBook=true;
    const waitingRoom=()=>!lab&&!preview&&!practice&&data?.visible&&!data.begun&&!data.round;
    let joined=false,playerNode=null;
    function lobbyView(){
      const here=data.lobby||[],ready=joined&&here.includes(me);
      return card(L('Una Navidad para dos','Christmas for two'),L('Al confirmar los dos, se abrirá el cómic. Mantengan esta pantalla abierta.','When you both confirm, the comic will open. Keep this screen open.'),
        '<div class="xc-score">'+handles.map(h=>'<div class="xc-player">'+image(h)+'<div><strong>'+labels[h]+'</strong><p>'+ (here.includes(h)?L('Listo','Ready'):L('Esperando','Waiting'))+'</p></div></div>').join('')+'</div>'+
        button(ready?'leave':'join',ready?'Cancelar espera':'Estoy listo',ready?'Cancel ready':'I’m ready',busy?'disabled':''));
    }
    function songView(){
      return card('Santa, devuélveme a mi novia','JxJ · '+L('Pulsen reproducir al contar tres.','Press play on the count of three.'),
        '<img id="xc-cover" alt="" hidden style="max-width:230px;width:75%;margin:10px auto;border-radius:16px"><audio id="xc-song" controls preload="metadata" style="width:100%"></audio><p id="xc-song-info" role="status"></p>'+button('reloadSong','Recargar canción','Reload song')+button('bookEnd','Continuar','Continue'));
    }
    async function connectSong(){
      const audio=root.querySelector('#xc-song');
      if(!audio?.pause)return;
      if(playerNode&&playerNode!==audio)playerNode.pause();
      playerNode=audio;
      const cover=root.querySelector('#xc-cover'),status=root.querySelector('#xc-song-info');
      const failed=()=>{status.textContent=say('No se pudo cargar. Pulsa Recargar canción.','Could not load. Select Reload song.')};
      try{
        const {data:post,error}=await db.from('posts').select('audio_path,image_path').eq('id','46a00455-82ac-4c0e-8d10-f1d86d98961f').single();
        if(error||!post?.audio_path)throw Error();
        const url=await mediaUrl(post.audio_path,true);
        if(!active()||!audio.isConnected)return;
        audio.onerror=failed;audio.src=url;
        if(post.image_path)mediaUrl(post.image_path,true).then(src=>{cover.src=src;cover.hidden=false;cover.style.display='block'}).catch(()=>{});
      }catch{failed()}
    }
    JJ.cleanups.push(()=>{playerNode?.pause();if(joined&&!data?.begun)void request('leave').catch(()=>{})});
    function sceneArt(k){
      return '<div class="xc-story-art" role="img" aria-label="'+say('Escena de Navidad','Christmas scene')+'" style="min-height:0;width:100%;max-width:420px;height:auto;aspect-ratio:1;margin:auto;background:url(assets/christmas/four26.webp) '+(k%3*50)+'% '+(Math.floor(k/3)*50)+'% / 302% 302% no-repeat;border-radius:16px"></div>'
    }
    function bookView(){
      const cover=page===0;
      // Explicit reading order. Negative cells belong to the four-character sheet.
      const cell=volume?[null,0,1,2,3,-5,-6,-7,-8,8,9,10,11,12,13,14,15][page]
                       :[null,0,1,2,3,4,5,-1,-2,-3,9,10,11,12,-4,14,15][page];
      const i=cell;
      if(page===17)return songView();
      return card(L(...chapters[0].slice(0,2)),L(...books[volume][0])+' · '+(cover?L('Portada','Cover'):page+' / 16'),
      (cover||cell>=0?'<div class="xc-story-art" role="img" aria-label="'+say('Viñeta','Panel')+'" style="min-height:0;height:auto;max-width:420px;margin:auto;aspect-ratio:'+(cover?'3/4':'1')+';background:url(assets/christmas/book'+(cover?2:volume)+'.webp) '+(cover?volume*100+'% center / 200% 100%':(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'% / 400% 400%')+' no-repeat;border-radius:16px"></div>':sceneArt(-cell))+
      (cover?'':'<div class="xc-dialog"><p>'+L(...books[volume][page])+'</p></div>')+'<div class="xc-actions">'+(page?button('bookBack','Atrás','Back'):'')+button('bookNext',cover?'Leer':page<16?'Siguiente':volume?'Abrir postal':'Continuar',cover?'Read':page<16?'Next':volume?'Open postcard':'Continue')+button('bookEnd','Saltar lectura','Skip comic')+'</div>');
    }
    function intro(){if(readingBook)return bookView();
      const s=dialog[scene];
      return card(L('La canción de las cinco luces','The song of five lights'),L('Capítulo 1 · El comienzo de la aventura','Chapter 1 · The adventure begins'),
      sceneArt([3,1,0][scene])+'<div class="xc-dialog"><strong>'+s.who+'</strong><p>'+L(s.es,s.en)+'</p><div class="xc-actions">'+(scene?button('prev','Anterior','Previous'):'')+button(scene===dialog.length-1?'factory':'next',scene===dialog.length-1?'Entrar a la fábrica':'Continuar',scene===dialog.length-1?'Enter workshop':'Continue')+'</div><small>'+(scene+1)+' / '+dialog.length+'</small></div>');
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
        body='<div class="svWorkshop"><div class="xc-duo pose p1">'+image('jesus')+image('julisa')+'</div></div>'+'<p>'+L('Cada ronda recibe la misma secuencia de pedidos. Fabrica el juguete, envuélvelo con el color indicado y añade el adorno. Un regalo terminado vale 100 puntos; las rachas suman hasta 100 extra. Los errores restan 10.','Both players receive the same order sequence. Make the toy, wrap it in the requested color and add the decoration. A finished gift earns 100 points; streaks add up to 100 extra. Errors cost 10.')+'</p><div class="xc-round-cards">'+durations.map((s,i)=>'<div><strong>'+L('Ronda','Round')+' '+(i+1)+'</strong><span>'+s+' s</span><small>'+L(i===0?'Aprendiz':i===1?'Experto':'Maestro',i===0?'Apprentice':i===1?'Expert':'Master')+'</small></div>').join('')+'</div>';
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
        body='<div class="xc-result"><div class="xc-award">✦</div><h3>'+ (practice?L('Práctica completada','Practice complete'):win?labels[win]+' '+L('gana la fábrica','wins the workshop'):L('¡Empate!','A tie!'))+'</h3><p>'+(practice?L('Tu puntuación de ensayo no se guarda.','Your practice score is not saved.'):L('Gana el mayor total. Desempata el menor tiempo acumulado hasta la última entrega de cada ronda.','Highest total wins. Ties use the shortest combined time to each round’s last delivery. The first star belongs to you both.'))+'</p></div>'+table(d)+''+button('trail','Cruzar la tormenta','Cross the storm');
      }
      return card(heading,L('Capítulo 2 · Duelo de artesanos','Chapter 2 · Artisan duel'),body);
    }
    function chapter(){
      if(holiday)return ending?'final':holiday.i===6?'pine':'photo';
      return trail?screen:screen==='factory'?'workshop':'intro'
    }
    const options=[['Prólogo','Prologue'],['Fábrica','Workshop'],['Tormenta','Storm'],['Bosque','Forest'],['Recuerdos','Memories'],['Árbol','Tree'],['Atrapa estrellas','Catch stars'],['Final','Ending'],['Villa','Village'],['Postal','Postcard']];
    function labMenu(){
      root.innerHTML='<section class="xc-wrap"><div class="xc-panel"><h2>'+L('Ensayo privado','Private practice')+'</h2><p>'+L('Elige un capítulo. No se guarda progreso ni se entregan premios.','Pick a chapter. No saved progress or rewards.')+'</p><div class="jxPlaces">'+options.map(([es,en],i)=>button('demo'+i,es,en)).join('')+'</div>'+button('home','Volver a Inicio','Back to Home')+'</div></section>';
    }
    function startDemo(i){
      if(!lab||!isOwner())return;
      preview=true;practice=null;trail=null;holiday=null;ending='';scene=0;screen='intro';notice='';role=me;runes='';seal=-1;delta=0;attempt=-1;caught=0;pick=0;group=0;hint=false;
      volume=page=0;readingBook=i===0;if(i===1){screen='factory';practice=toLocal()}
      if(i===2||i===3){trailClick('testtrail');if(i===3)trailClick('skip');return}
      if(i>=4){holiday={i:i===4?0:6,tree:i>=6?{2:9,5:10,9:3,14:6,19:8}:{},lit:i>=6,votes:[],rev:0};ending=['play','0','village','card'][i-6]||''}
      paint()
    }
    let milestone='',passCount=null;
    function paint(){
      if(!active())return;
      if(!practice&&!preview&&!lab&&data?.visible){
        const stage=holiday?.caught===5?'stars':holiday?.lit?'tree':holiday?.i===6?'memory':trail?.gate===3?'forest':trail?.r===3&&!racing()?'snow':data.round===3&&nowData(data,offset).phase==='finished'?'factory':'';
        if(stage&&stage!==milestone){
          milestone=stage;
          rpc('jj_xmas_pass').then(p=>{if(active()&&stage===milestone){passCount=p.length;const node=root.querySelector('.jj-pass-num');if(node)node.textContent=' · '+passCount}}).catch(()=>{milestone=''})
        }
      }
      const focused=document.activeElement?.dataset?.xc,focusChoice=document.activeElement?.dataset?.choice;
      root.innerHTML='<div class="xc-wrap sv '+chapter()+'">'+head()+'<div class="xc-layout"><aside class="xc-side"><h2>'+L('Camino de las estrellas','Path of the stars')+'</h2>'+route()+'</aside><div class="xc-content">'+
        (isOwner()&&!data?.visible?'<p class="xc-private">'+L('Vista privada · Oculto para Julie','Private preview · Hidden from Julie')+'</p>':'')+
        (practice?'<div class="xc-practice"><strong>'+L('Práctica local · No modifica la partida real','Local practice · No changes to the real match')+'</strong>'+button('exitpractice','Salir de práctica','Leave practice')+'</div>':'')+
        (waitingRoom()?lobbyView():holiday?holidayView():trail?trailView():screen==='intro'?intro():factory())+(!preview&&!practice&&(!trail||holiday||!racing())?'<p style="font-size:.9rem">'+L('Álbum JJ · Un cupón por victoria. En cooperativo, uno para cada quien. Canjea por cualquier carta.','JJ Album · One voucher per win. In co-op, one each. Redeem for any card.')+'<strong class="jj-pass-num">'+(passCount==null?'':' · '+passCount)+'</strong></p>':'')+'<p class="xc-status" role="status">'+notice+'</p><div class="xc-footer">'+button('home','Volver a Inicio','Back to Home')+(screen==='factory'&&!practice?button('intro','Volver a la historia','Back to story'):'')+'</div></div></div></div>';
      if(trail&&!holiday&&screen==='snow'&&racing()&&index===0)root.querySelector('canvas.jx-run')?.scrollIntoView?.({block:'center'});
      if(focused&&!['hxplace','hxpick','rune','choice'].includes(focused)){const b=[...root.querySelectorAll('[data-xc]')].find(el=>el.dataset.xc===focused&&el.dataset.choice===focusChoice);b?.focus({preventScroll:true});}
      if(preview&&!practice)root.querySelector('.xc-footer').insertAdjacentHTML('afterbegin',button('restartPreview','Salir del ensayo','Exit practice'));
      if(preview)root.querySelector('.xc-content').insertAdjacentHTML('afterbegin','<small>'+L('Ensayo local · Sin guardar','Local practice · Not saved')+'</small>');
      if(isOwner())root.querySelector('.xc-content').insertAdjacentHTML('afterbegin','<div class="xc-actions">'+button('lab',lab?'Elegir otro capítulo':'Probar todos los capítulos',lab?'Choose another chapter':'Test all chapters')+'</div>');
      if(root.querySelector('#xc-song')?.pause)void connectSong();
      else {playerNode?.pause();playerNode=null}
      signature=stateSignature();
    }
    function stateSignature(){
      const d=D();
      // A partner's ready vote must not replace a playing audio element.
      if(screen==='intro'&&readingBook&&page===17&&!volume&&!waitingRoom()&&!holiday&&!trail)
        return JSON.stringify(['song',d?.visible,d?.begun,d?.round]);
      return JSON.stringify([screen,scene,practice!==null,d?.visible,d?.revision,d?.lobby,d?.begun,d&&nowData(d,practice?0:offset).phase,notice,busy]);}
    function updateClock(){
      if(!active()||!D()||trail||holiday||lab&&!practice)return;
      if(signature!==stateSignature())paint();
      const timer=root.querySelector('[data-xc-time]');
      if(timer){const s=nowData(D(),practice?0:offset);timer.textContent=s.seconds+(s.phase==='playing'?' s':'');}
    }
    async function refresh(){
      if(holiday)return holidayAction();if(trail)return preview?undefined:syncTrail();
      if(lab||!active()||loading||busy||practice||document.hidden)return;
      loading=true;
      try{const r=await request(waitingRoom()&&joined?'pulse':'read');if(!active()||busy||practice)return;if(!r.data.visible&&!isOwner())return navigate('home');
        if(!data||r.data.revision>=data.revision){data=r.data;offset=r.offset;}if(signature!==stateSignature())paint();
      }catch{if(!data&&active()){root.innerHTML='<section class="xc-panel"><p>'+L('No se pudo conectar. Reintenta; no se ha modificado tu partida.','Unable to connect. Try again; your match has not changed.')+'</p>'+button('retry','Reintentar','Retry')+'</section>';}}
      finally{loading=false;}
    }
    async function send(action,args){if(lab)return;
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
      if(act==='join'||act==='leave'){if(busy||!waitingRoom())return;joined=act==='join';return send(act,{})}
      if(act==='reloadSong'){paint();return}
      if(act.startsWith('book')){
        if(act==='bookFinal'){ending='book';volume=1;page=0}
        else if(act==='bookBack')page=Math.max(0,page-1);
        else if((act==='bookNext'&&page<16)||(!volume&&page<17))page=act==='bookEnd'?17:page+1;
        else if(volume)ending='card';else readingBook=false;
        paint();return
      }
      if(act==='lab'&&isOwner())return navigate(PAGE,'lab');if(act.startsWith('demo')&&lab)return startDemo(Number(act.slice(4)));
      if(act==='rune'||act==='undo'){runes=act==='undo'?runes.slice(0,-1):runes+b.dataset.symbol;notice='';paint();return}
      if(act==='restartPreview')return navigate(PAGE,lab?'lab':undefined);
      if(act.startsWith('hx'))return hxClick(act,b);
      if(act==='testtrail'||act==='trail'||(trail&&act!=='home'))return trailClick(act);
      if(act==='home'){
        if(waitingRoom()&&joined&&!busy){joined=false;return send('leave',{}).finally(()=>{if(active())navigate('home')})}
        return navigate('home')
      }
      if(act==='retry')return navigate(PAGE);
      if(act==='next'){scene=Math.min(dialog.length-1,scene+1);paint();return;}
      if(act==='prev'){scene=Math.max(0,scene-1);paint();return;}
      if(act==='intro'){volume=page=0;readingBook=true;screen='intro';paint();return;}
      if(act==='factory'){if(lab)practice=toLocal();screen='factory';paint();return;}
      if(act==='practice'&&isOwner()){practice=toLocal();notice='';paint();return;}
      if(lab&&['exitpractice','restartPreview'].includes(act))return navigate(PAGE,'lab');if(act==='exitpractice'){practice=null;notice='';paint();void refresh();return;}
      const d=D();if(!d||busy)return;
      if(act==='ready'){if(practice)return practiceReady();return send('ready',{round:d.round});}
      if(act==='choice'){
        if(practice)return practiceChoice(Number(b.dataset.choice));
        const p=player(d,d.round,me);
        if(nowData(d,offset).phase==='playing')return send('choice',{round:d.round,choice:Number(b.dataset.choice),order:p.order,step:p.step});
      }
    };
    const poll=lab?0:setInterval(()=>void refresh(),1500),tick=setInterval(updateClock,200);
    JJ.cleanups.push(()=>{stop();root.onclick=null;});
    if(lab){data=toLocal();data.visible=isVisible();signature=stateSignature();labMenu();return}
    await refresh();
    if(!active()||!data)return;
    if(data.round>0){screen='factory';paint();}
    if(data.visible&&nowData(data,offset).phase==='finished'&&active()&&!preview){
      try{const d=await rpc('jj_snow',{a:'read',r:0,n:0,v:0});
      if(!active()||preview||trail||holiday)return;
      trail=d;delta=d.time-Date.now();screen=d.r===3&&!racing()?'forest':'snow';
      if(d.gate===3)await holidayAction();else paint()
      }catch{if(active())paint()}
    }
  }
  // Expose pure rules only for the local regression harness, not any personal data.
  window.JJChristmasCampaignRules=Object.freeze({correct,summary,winner,nowData});
})();


