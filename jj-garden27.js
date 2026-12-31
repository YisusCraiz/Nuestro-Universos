(()=>{
'use strict';
const root=document.documentElement,preview=root.classList.contains('ensayo27');
const L=(es,en)=>root.lang.startsWith('en')?en:es;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let owner='',level=2,layer,menu,previous,locale;
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs,parent){
 const node=document.createElementNS(ns,tag);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
 parent.append(node);return node;
}
function flowers(){
 const art=document.createElementNS(ns,'svg');art.setAttribute('viewBox','0 0 360 400');art.setAttribute('aria-hidden','true');
 const defs=svg('defs',{},art);
 for(const [id,colors] of [['navyPetal',['#03143b','#092761','#123b77','#5682bc']],['navyLeaf',['#03132f','#0b2c53','#225d83']]]){
 const gradient=svg('linearGradient',{id,x1:'50%',y1:'100%',x2:'32%',y2:'0%'},defs);
 colors.forEach((color,i)=>svg('stop',{offset:i/(colors.length-1),'stop-color':color},gradient))
 }
 const petal=svg('g',{id:'petal27'},defs);
 svg('path',{d:'M0 2C-12-10-41-27-35-53Q-32-66-18-68Q-7-72 1-65Q12-79 29-65C50-46 25-17 0 2Z',fill:'url(#navyPetal)',stroke:'#6094cf','stroke-width':.95},petal);
 for(let i=-2;i<=2;i++)svg('path',{d:'M0 0 Q'+11*i+' -34 '+12*i+' -60',stroke:'#9bcef7','stroke-opacity':.23,fill:'none','stroke-width':.8},petal);
 const bloom=svg('g',{id:'bloom27'},defs);
 for(const [n,scale,angle] of [[8,1,0],[7,.71,22],[5,.45,5]])for(let i=0;i<n;i++)svg('use',{href:'#petal27',transform:'rotate('+(angle+360*i/n)+') scale('+scale+')'},bloom);
 svg('circle',{r:10,fill:'#081f47'},bloom);
 for(let i=0;i<18;i++){
 const angle=i*2.4,r=Math.sqrt(i+1)*3.7;
 svg('circle',{cx:Math.sin(angle)*r,cy:Math.cos(angle)*r,r:1.8,fill:i%3?'#ffe2ad':'#d9eeff'},bloom)
 }
 const branch=svg('g',{id:'sprig27'},defs);
 svg('path',{d:'M-8 398 Q36 148 243 91 M-8 403Q99 285 347 307 M1 355Q122 215 73 0',stroke:'#628db9','stroke-width':1.6,fill:'none'},branch);
 for(const [x,y,r,s] of [[36,307,32,1],[89,280,64,1],[134,214,41,1.3],[77,127,-26,1],[79,88,12,.84],[219,321,82,1.12],[173,310,30,.93],[125,378,65,1.1],[177,120,28,.7],[17,224,8,1],[247,304,53,.8],[94,174,15,.7]]){
 const g=svg('g',{transform:'translate('+x+' '+y+') rotate('+r+') scale('+s+')'},branch);
 svg('path',{d:'M0 0Q-47-39 1-89Q35-42 0 0',fill:'url(#navyLeaf)',stroke:'#3b6999'},g);
 svg('path',{d:'M0 0Q-5-40 1-89',stroke:'#729dcc',fill:'none'},g)
 }
 for(const [x,y,s,r] of [[173,134,.42,38],[30,138,.57,8],[230,302,.64,25],[44,239,1.07,-22],[135,315,.93,44],[27,381,1.22,5],[307,323,.34,0],[85,64,.31,14],[205,397,.52,22]])svg('use',{href:'#bloom27',transform:'translate('+x+' '+y+') rotate('+r+') scale('+s+')'},branch);
 for(const [x,y] of [[153,214],[25,70],[267,253],[282,336],[119,128],[330,281],[133,387],[216,68]])svg('path',{d:'M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11',transform:'translate('+x+' '+y+')',fill:'#e7f5ff'},branch);
 svg('use',{href:'#sprig27'},art);return art
}
function makeSky(){
 const div=document.createElement('div');div.id='constellation27';div.setAttribute('aria-hidden','true');
 div.append(flowers());
 const corner=document.createElementNS(ns,'svg');corner.setAttribute('viewBox','0 0 360 400');svg('use',{href:'#sprig27'},corner);div.append(corner);
 let seed=110127;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let k=0;k<3;k++){
 const group=document.createElement('div');group.className='spark27 s'+k;
 for(let i=0;i<42;i++){const star=document.createElement('i');star.style.cssText='left:'+rnd()*100+'%;top:'+rnd()*100+'%;width:'+(1+rnd()*2.1)+'px';if(i%9===0)star.textContent='✦';group.append(star)}
 div.append(group)
 }
 for(let i=0;i<8;i++){const trail=document.createElement('b');trail.style.cssText='top:'+(4+((i*23)%65))+'%;right:'+(2+(i*37)%52)+'%;width:'+(72+i%4*19)+'px';div.append(trail)}
 document.body.prepend(div);return div
}
function apply(){
 root.dataset.garden27=String(level);
 const count=[0,1,4,8][level],period=[0,25,18,12][level];
 layer?.querySelectorAll('b').forEach((b,i)=>{
  b.hidden=i>=count;
  b.style.animationDuration=period+'s';b.style.animationDelay=(.45+i*period/Math.max(count,1))+'s'
 });
 if(!menu)return;
 menu.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)));
 menu.querySelector('small').textContent=motion.matches?L('Movimiento reducido · cambia la cantidad de estrellas','Reduced motion · adjust the number of stars'):[L('Estrellas fijas','Still stars'),L('Una fugaz cada 25 s','One meteor every 25 s'),L('Una fugaz cada 4.5 s','One meteor every 4.5 s'),L('Una fugaz cada 1.5 s','One meteor every 1.5 s')][level]
}
function controls(){
 const c=document.createElement('section');c.id='gardenChoice27';
 c.innerHTML='<div><strong>'+L('El cielo de Julie','Julie’s sky')+'</strong><small></small></div>';
 const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-label',L('Efectos del cielo','Sky effects'));
 [L('Quieto','Still'),L('Suave','Soft'),L('Estelar','Starry'),L('Intenso','Vivid')].forEach((name,i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;
 b.onclick=()=>{level=i;apply();try{localStorage.setItem('jxj:sky27:'+owner,String(i))}catch{c.querySelector('small').textContent=L('Solo esta sesión','This session only')}};
 group.append(b)
 });
 const bouquet=document.createElementNS(ns,'svg');bouquet.setAttribute('viewBox','0 0 360 400');bouquet.setAttribute('aria-hidden','true');svg('use',{href:'#sprig27'},bouquet);c.append(group,bouquet);return c
}
function update(){
 if(document.hidden)return;
 const id=preview?'preview':root.classList.contains('j27')&&state.profile?.id;
 if(!id){
 if(owner){layer?.remove();menu?.remove();delete root.dataset.garden27;owner='';if(previous&&root.dataset.season==='classic')root.dataset.season=previous;previous=null}
 return
 }
 if(owner!==id){
 owner=id;level=2;
 try{const saved=localStorage.getItem('jxj:sky27:'+owner);if(saved!==null&&/^[0-3]$/.test(saved))level=Number(saved)}catch{}
 if(!layer?.isConnected)layer=makeSky();apply()
 }
 if(!preview&&root.dataset.season==='christmas'){previous='christmas';root.dataset.season='classic'}
 const main=document.querySelector('#main');
 if(!main)return;
 if(!preview&&state.page==='home'){
 const hero=main.querySelector('.hero-photo[src*="christmas/"]');
 if(hero){hero.src='assets/j27/cafe.webp';hero.alt='Julie & Jesús';const title=hero.closest('.hero')?.querySelector('h1');if(title)title.textContent=L('Otro año eligiéndote.','Another year of choosing you.')}
 }
 const anchor=state.page==='home'?main.querySelector('#bell27'):state.page==='profile'?main:null;
 if(!anchor){menu?.remove();return}
 if(!menu?.isConnected||locale!==root.lang){menu?.remove();locale=root.lang;menu=controls();if(anchor===main)main.prepend(menu);else anchor.after(menu);apply()}
}
motion.addEventListener?.('change',apply);
new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class','lang','data-season']});
setInterval(update,750);update()
})();
