(()=>{
'use strict';
const L=(a,b)=>document.documentElement.lang.startsWith('en')?b:a,sim=document.documentElement.classList.contains('ensayo27');
const el=(t,c='',v='')=>{const a=document.createElement(t);a.className=c;a.textContent=v;return a};
const btn=(t,fn)=>{const b=el('button','novaButton',t);b.type='button';b.onclick=fn;return b};
const getNames=()=>({blackjack27:'Blackjack',highlow27:L('Mayor o menor','High or low'),slots:L('Tragamonedas','Slots'),horse:L('Caballos','Horses'),roulette:L('Ruleta','Roulette'),poker_draw:L('Póker','Poker')});
const who=k=>k==='jesus'?'Jesús':'Julie';
function gala(host){
 const names=getNames();
 const handle=state.profile.handle,owner=state.profile.id;
 const live=()=>host.isConnected&&state.profile?.id===owner;
 const intro=el('div','galaScene'),copy=el('div','copy11'),art=el('div','art11 n0');
 copy.append(el('small','','♠   J × J   /   2027   ♦'),el('h2','',L('Salón de medianoche','Midnight lounge')),el('p','',L('Mesa privada · Monedas virtuales','Private table · Virtual coins')));
 intro.append(art,copy);
 const board=el('div','galaBoard'),felt=el('section'),error=el('p'),balance=el('strong'),details=el('details'),summary=el('summary'),log=el('div','galaLog'),rules=el('details');
 error.setAttribute('role','status');details.append(summary,log);
 rules.append(el('summary','',L('Reglas y pagos','Rules & payouts')),el('p','',L('Blackjack simplificado · As vale 1 u 11. La banca pide hasta 17. Gana quien supere a la banca sin pasar de 21. Victoria ×2, empate devuelve la apuesta. En pareja cada uno paga al aceptar la invitación y juega contra la misma banca. La invitación vence en 2 minutos. A los 3 minutos la mesa planta las manos pendientes en la siguiente consulta.','Simple blackjack · Aces count as 1 or 11. Dealer draws to 17. Beat the dealer without going over 21. Win returns ×2, ties refund. Both pay when the invitation is accepted and play against the same dealer. Invites expire after 2 minutes. After 3 minutes the next check stands any unfinished hands.')),el('p','',L('Mayor o menor · Predice si la carta supera el 7 o queda por debajo. As bajo. El 7 devuelve la apuesta. Acierto ×2. Sin bonos adicionales en estos dos juegos.','High or low · Predict above or below 7. Ace low. A 7 refunds your stake. Correct ×2. These two games have no extra bonuses.')));
 board.append(balance,felt,error,rules,details);host.append(intro,board);
 let state27=null,busy=false,stake=0,stamp=0,seq=0;
 function hand(name,cards,extra){
 const row=el('div','galaHand');row.append(el('b','',name));
 for(const n of cards){const suit=Math.floor(n/13);row.append(el('span',suit===1||suit===2?'red':'',('A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')[n%13])+'♣♦♥♠'[suit]))}
 for(const card of row.querySelectorAll('span')){card.dataset.suit=card.textContent.slice(-1);card.style.setProperty('--delay',(Array.from(row.children).indexOf(card)*70)+'ms')}
 row.append(el('small','',extra));felt.append(row)
 }
 function render(){
 const {room:r,history,jxj}=state27;
 balance.textContent=(sim?L('Saldo de ensayo','Demo balance'):L('Disponible','Available'))+' · '+jxj+' JXJ';
 felt.replaceChildren();
 const action=(label,id)=>btn(label,()=>move(id));
 felt.dataset.phase=r.phase;
 if(!r.dealer&&r.phase!=='wait'){
 const crest=el('div','crest11');crest.setAttribute('aria-hidden','true');crest.append(el('i','','A♠'),el('i','','A♥'),el('i','','J×J'));felt.append(crest)
 }
 if(r.phase==='wait')felt.append(el('div','join11','J  · · ·  ♡  · · ·  J'));
 if(r.dealer)hand(L('Banca','Dealer'),r.dealer,r.points==null?'':String(r.points));
 for(const [k,v] of Object.entries(r.hands||{}))hand(who(k),v.cards,v.points+' · '+(v.net!=null?(v.net>0?'+':'')+v.net+' JXJ':v.stop?L('Listo','Ready'):L('Jugando','Playing')));
 if(r.net!=null)felt.append(el('p','',who(r.host)+' · '+(r.mode==='high'?L('Mayor','High'):L('Menor','Low'))+' · '+(r.net>0?'+':'')+r.net+' JXJ'));
 if(r.phase==='wait'){
 felt.append(el('p','',who(r.host)+L(' invita a jugar · ',' invites you · ')+r.stake+L(' JXJ por persona',' JXJ per player')));
 if(r.host===handle)felt.append(action(L('Cancelar invitación','Cancel invitation'),'cancel'));else felt.append(action(L('Aceptar y jugar','Accept and play'),'join'));
 if(sim)felt.append(action(L('Simular que Julie acepta','Simulate Julie accepting'),'join'))
 }else if(r.phase==='play'){
 const seat=r.hands[handle];felt.append(el('p','',r.stake+' JXJ · '+(seat&&!seat.stop?L('Tu mano','Your hand'):L('Esperando a tu pareja','Waiting for your partner'))));
 if(seat&&!seat.stop)felt.append(action(L('Pedir','Hit'),'hit'),action(L('Plantarse','Stand'),'stand'))
 }else{
 const label=el('label','',L('Apuesta por turno','Stake per turn')),select=el('select');
 for(const n of [0,1,5,10,25,50,100])select.add(new Option(n?n+' JXJ':L('Práctica · 0 JXJ','Practice · 0 JXJ'),n));
 select.value=stake;select.onchange=()=>stake=Number(select.value);label.append(select);
 const chips=el('div','chips11');
 function choose(n){stake=n;select.value=n;for(const token of chips.children)token.setAttribute('aria-pressed',String(+token.dataset.stake===stake))}
 for(const option of select.options){const n=+option.value,chip=btn(n||'♧',()=>choose(n));chip.dataset.stake=n;chip.setAttribute('aria-label',option.text);chips.append(chip)}
 select.onchange=()=>choose(+select.value);choose(stake);
 const mode=el('div','mode11'),bj=el('div','mode11'),first=el('h3','','♠  Blackjack'),second=el('h3','','♦  '+names.highlow27);
 first.append(el('small','',L('Acércate a 21 sin pasarte.','Get as close to 21 as you can.')));
 second.append(el('small','',L('Predice la carta. El 7 devuelve la apuesta.','Predict the draw. A 7 returns the stake.')));
 bj.append(first,action(L('Jugar solo','Play solo'),'solo'),action(L('Invitar a ','Invite ')+who(handle==='jesus'?'julisa':'jesus'),'invite'));
 mode.append(second,action(L('Mayor que 7','Above 7'),'high'),action(L('Menor que 7','Below 7'),'low'));
 felt.append(label,chips,bj,mode);
 }
 if(['wait','play'].includes(r.phase))felt.append(el('small','galaClock'));
 if(r.phase==='done'){
 const result=r.hands?.[handle]?.net??(r.host===handle?r.net:null);
 if(result!=null)felt.prepend(el('div','receipt11',r.stake===0?L('Práctica · Sin cargo','Practice · No charge'):(result>0?L('Ganaste +','You won +'):result<0?L('Perdiste ','You lost '):L('Empate · ','Tie · '))+result+' JXJ'))
 }
 const net=history.reduce((s,x)=>s+Number(x.net),0);
 summary.textContent=L('Historial · ','History · ')+history.length+L(' rondas · neto ',' rounds · net ')+net+' JXJ';
 log.replaceChildren();
 for(const x of history){const item=el('div');item.append(el('b','',names[x.kind]||x.kind),el('small','',new Date(x.created_at).toLocaleString(document.documentElement.lang)),el('span','',L('Apuesta ','Stake ')+(x.stake??(x.payout-x.net))+' · '+L('Retorno ','Return ')+x.payout+' · '+L('Neto ','Net ')+x.net));log.append(item)}
 if(!history.length)log.textContent=L('Aquí aparecerán tus últimas 30 rondas.','Your last 30 rounds will appear here.')
 }
 async function move(act='read'){
 if(!live())return;if(busy){if(act!=='read')error.textContent=L('Espera a que se actualice la mesa.','Wait for the table to refresh.');return;}
 const cost=act==='join'?state27.room.stake:stake;
 if(cost>0&&['solo','invite','high','low','join'].includes(act)&&!confirm(L('¿Confirmas ','Confirm ')+cost+L(' JXJ de tu saldo virtual?',' JXJ from your virtual balance?')))return;
 busy=true;const rev=state27?.rev??-1;
 if(act!=='read')felt.inert=true;
 try{
 const next=sim?demoDeal(act,stake):await rpc('jxj_table27',{act,expected:rev,bet:stake});
 if(!live())return;
 const changed=rev!==next.rev||state27?.jxj!==next.jxj||state27?.history[0]?.created_at!==next.history[0]?.created_at;
 if(!sim&&(!state27||next.jxj!==state27.jxj))window.dispatchEvent(new CustomEvent('jj-gala-balance',{detail:{owner,jxj:next.jxj}}));
 state27=next;stamp=Date.now();error.replaceChildren();if(changed)render();if(act!=='read'&&board.getBoundingClientRect().top<0)board.scrollIntoView({block:'start'})
 }catch(e){
 if(live()){error.replaceChildren(el('span','',String(e.message).includes('INSUFFICIENT')?L('Saldo insuficiente.','Insufficient balance.'):L('Actualiza la mesa antes de intentar de nuevo.','Refresh the table before retrying.')),btn(L('Actualizar','Refresh'),()=>{state27=null;move()}));felt.inert=true}
 }finally{busy=false;if(!error.childElementCount)felt.inert=false}
 }
 const tick=()=>{if(!live()){clearInterval(timer);return}
 if(document.hidden||busy||!state27)return;
 const clock=felt.querySelector('.galaClock');if(clock)clock.textContent=' ◷ '+Math.max(0,state27.room.until-state27.now-Math.floor((Date.now()-stamp)/1000))+' s';
 if((!sim||clock)&&Date.now()-stamp>(clock?3000:12000))move()
 };
 const timer=setInterval(tick,1000),reload=()=>{if(!document.hidden)move()};
 document.addEventListener('visibilitychange',reload);
 window.addEventListener('jxj27ledger',reload);JJ.cleanups.push(()=>{clearInterval(timer);document.removeEventListener("visibilitychange",reload);window.removeEventListener('jxj27ledger',reload)});move()
}
function mount(){
 if(document.hidden||!document.documentElement.classList.contains('j27'))return;
 const anchor=document.querySelector('#casino-game'),p=document.querySelector('#chapter27');if(!state.profile||!anchor||!p||document.querySelector('#salon27'))return;
 const host=el('section');host.id='salon27';p.before(host);gala(host)
}
setInterval(mount,550)
})();
