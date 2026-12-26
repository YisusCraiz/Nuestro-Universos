'use strict';
(()=>{
const ids=['giftcraft','snowdash'];
const rules=[
 ['Tienes 60 s. Copia el pedido de izquierda a derecha: juguete, papel y adorno. Cada regalo suma 100 y tu racha añade hasta 100 más. Un error resta 10 y corta la racha.','60 seconds. Match toy, wrap and topper in order. Each gift earns 100 plus up to 100 for your streak. A mistake costs 10 and resets the streak.'],
 ['Tres vidas. Desliza o usa las flechas. Busca el carril con ✓, salta los troncos y deslízate bajo las ramas. Cada acierto suma 100. La pista acelera cada cinco obstáculos.','Three lives. Swipe or use arrows. Follow the ✓ lane, jump logs and slide under branches. Each dodge earns 100. Speed increases every five obstacles.']
];
Object.assign(JJ.games,{giftcraft:{es:'Fábrica de regalos',en:'Gift workshop',icon:'🎁',lower:false},snowdash:{es:'Tormenta de nieve',en:'Snowstorm',icon:'❄',lower:false}});
const avatar=(h,size)=>'<img alt="" style="height:'+size+'px;width:auto;object-fit:contain;filter:drop-shadow(0 5px 6px #10132c88)" src="assets/christmas/sprite-'+(h==='julisa'?'0-1':'1-0')+'.webp">';
const base=games,launch=launchGame;
games=async function(v){
 await base(v);if(v!==state.version)return;
 const main=$('#main');
 main.insertAdjacentHTML('beforeend','<div class="extra-games">'+ids.map((id,i)=>{
 const m=JJ.games[id];return '<article class="game-panel"><div style="text-align:center;border-radius:14px;background:linear-gradient(130deg,'+(i?'#213968,#196b79':'#69273b,#9a623e')+')">'+avatar('jesus',94)+avatar('julisa',94)+'</div><h3>'+bi(m.es,m.en)+'</h3>'+scoreTable(id,JJ.dashboard?.scores||[])+'<button class="btn" data-arcade="'+id+'">'+bi('Reglas y partida','Rules & play')+'</button></article>'
 }).join('')+'</div>');
 for(const id of ids)main.querySelector('[data-arcade="'+id+'"]').onclick=()=>launchGame(id)
};
launchGame=function(id){
 if(!ids.includes(id))return launch.apply(this,arguments);
 const me=state.profile.handle,i=ids.indexOf(id);
 const token=gameSurface(id,'Individual · Gana la corona con el mayor puntaje del período.','Solo · Highest score this season wins the crown point.',
 '<div style="text-align:center;background:linear-gradient(140deg,#16223e,#48304a);color:#fff4dd;border-radius:18px;padding:16px">'+avatar(me,125)+'<p>'+bi(...rules[i])+'</p>'+jjButton('winter-go','Comenzar','Start')+'</div>');
 const root=$('#play-surface');let done=false,frame,timer;
 const finish=points=>{if(done||token!==state.version)return;done=true;void customResult(id,points,token)};
 JJ.cleanups.push(()=>{done=true;cancelAnimationFrame(frame);clearInterval(timer)});
 $('#winter-go').onclick=()=>{if(done)return;i?race():workshop();root.scrollIntoView({block:'center'})};
 function workshop(){
  const sets=[['🧸','🚂','⚽','🐰'],['🟥','🟦','🟩','🟪'],['🎀','⭐','🔔','💙']];
  const labels=[['Juguete','Toy'],['Papel','Wrap'],['Adorno','Topper']];
  let step=0,points=0,streak=0,order=0,last=-Infinity,deck=[],target=[];
  const end=performance.now()+60000;
  root.innerHTML='<div style="background:linear-gradient(150deg,#582338,#202441);border:1px solid #f3bd86;border-radius:18px;padding:14px;text-align:center;color:white"><strong id="gift-hud"></strong><progress max="60" value="60" style="width:100%;accent-color:#ffcc79"></progress><div style="display:flex;align-items:center;justify-content:center">'+avatar(me,82)+'<div id="order"></div></div><p id="hint" aria-live="polite"></p><div id="choices" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"></div></div>';
  function tick(){const left=Math.max(0,(end-performance.now())/1000);if(!left)return finish(points);root.querySelector('progress').value=left;$('#gift-hud').textContent=Math.ceil(left)+' s · '+points+' pts · '+say('Racha ','Streak ')+streak}
  function paint(msg=''){
   if(!step&&!target.length)target=sets.map((s,j)=>s[(order*(j*2+1)+Math.floor(order/(j+2))+j)%4]);
   $('#order').innerHTML=target.map((x,k)=>'<span style="display:inline-block;padding:5px;font-size:26px;border-radius:8px;background:'+(k===step?'#f5c171':k<step?'#278068':'#15192f')+'">'+(k<step?'✓':x)+'</span>').join('');
   $('#hint').textContent=msg+' · '+(step+1)+'/3 '+say(...labels[step]);
   deck=sets[step].slice();for(let k=3;k>0;k--){const n=(order*13+step*7+k)% (k+1);[deck[n],deck[k]]=[deck[k],deck[n]]}
   $('#choices').innerHTML=deck.map((x,k)=>'<button class="btn secondary" style="font-size:32px;min-height:64px" data-pick="'+k+'">'+x+'</button>').join('');tick()
  }
  $('#choices').onclick=e=>{
   const b=e.target.closest('[data-pick]'),now=performance.now();if(!b||done||now-last<90)return;if(now>=end)return finish(points);last=now;
   if(deck[+b.dataset.pick]!==target[step]){points=Math.max(0,points-10);streak=0;return paint('−10')}
   if(++step<3)return paint('✓');
   const reward=100+20*Math.min(5,streak++);points+=reward;order++;step=0;target=[];paint('+'+reward)
  };paint(say('Pedido','Order'));timer=setInterval(tick,100)
 }
 function race(){
  root.innerHTML='<canvas width="360" height="390" style="display:block;width:100%;max-width:min(440px,58vh);margin:auto;border-radius:16px;touch-action:none"></canvas><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">'+['←','↑','↓','→'].map((x,k)=>'<button class="btn" style="font-size:23px;padding:9px;min-width:0" data-steer="'+k+'">'+x+'</button>').join('')+'</div>';
  const canvas=root.querySelector('canvas');let lane=1,life=3,start=performance.now()+2500,points=0,index=0,move=0,until=0,flash=0,touch;
  const hazard=n=>n?(n*7+Math.floor(n/3)+3)%5:0,speed=()=>Math.max(900,1850-100*Math.floor(index/5)),lives=()=>life;
  function steer(k){if(k===0||k===3)lane=Math.max(0,Math.min(2,lane+(k?1:-1)));else{move=k;until=performance.now()-start+Math.min(950,speed()*.72)}}
  const key=e=>{let k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);if(k>=0){e.preventDefault();if(!e.repeat)steer(k)}};
  window.addEventListener('keydown',key);JJ.cleanups.push(()=>window.removeEventListener('keydown',key));
  root.querySelectorAll('[data-steer]').forEach(b=>b.onclick=()=>steer(+b.dataset.steer));
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY]};
  canvas.onpointerup=e=>{if(!touch)return;const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null;if(Math.max(Math.abs(x),Math.abs(y))>15)steer(Math.abs(x)>Math.abs(y)?x>0?3:0:y>0?2:1)};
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
      const t=performance.now()-start,s=speed(),c=canvas.getContext('2d');
      if(t>=s){
        const h=hazard(index),a=until>=s?move:0;
        if(t-s<600&&(h<3?lane===h:a===h-2))points+=100;
        else {life--;flash=350}
        if(!life)return finish(points);
        index++;start+=s;until=move=0;return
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
      const h=hazard(index),z=Math.min(1,Math.max(0,1-(s-t)/s)),y=122+205*z*z,w=12+89*z*z;
      if(lives())for(let k=0;k<3;k++){
        let x=180+(k-1)*w;
        c.fillStyle=k===h?'#24b99a55':'#e15b7538';c.fillRect(x-w*.44,y-5,w*.88,10);
        c.font='bold '+(w*.6)+'px system-ui';c.textAlign='center';c.fillStyle='#087064';
        c.fillText(h===k?'✓':h===3?'🪵':h===4?'🌿':'🧊',x,y-(h===4?w*.58:0))
      }
      c.save();c.translate((lane-1)*100,0);sprint(c,Math.max(t,0),t<until?move:0);c.restore();
      if(t>=0&&t<flash){c.fillStyle='#ff365533';c.fillRect(0,0,360,390)}
      c.textAlign='center';c.fillStyle='#081b36ee';c.fillRect(0,0,360,42);c.fillRect(0,350,360,40);
      c.font='bold 18px system-ui';c.fillStyle='#ffb5b6';c.fillText('♥'.repeat(lives())+'♡'.repeat(3-lives()),52,27);
      c.fillStyle='white';c.fillText(points+' pts',181,27);c.fillText('× '+(index+1),310,27);
      c.fillText(t<0?Math.ceil(-t/1000):h===3?say('↑ Salta','↑ Jump'):h===4?say('↓ Desliza','↓ Slide'):['←','•','→'][Math.sign(h-lane)+1]+' '+[say('Izquierda','Left'),say('Centro','Middle'),say('Derecha','Right')][h],180,377);
    }


  function loop(){if(done||state.version!==token)return;drawTrail();if(!done)frame=requestAnimationFrame(loop)}loop()
 }
};
})();