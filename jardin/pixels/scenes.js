'use strict'
const TAU=Math.PI*2,{sin:S,cos:C,pow,abs:sqrtAbs}=Math
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),R=n=>{let x=S(n*127.1+3)*43758.54;return x-Math.floor(x)}
const imgs={},maps=new Map(),W=480,H=600
let c,t,touch={x:240,y:290,time:-20,held:false},en=false
const L=(a,b)=>en?b:a
function group(x,y,r,fn){c.save();c.translate(x,y);c.scale(r,r);fn();c.restore()}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function stroke(x,y,u,v,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shape(d,col,line,w=1){let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}}
function shine(x,y,r,col='#ffcb75'){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'ab');g.addColorStop(1,col+'00');circle(x,y,r,g)}
function star(x,y,r){group(x,y,r,()=>{shape('M0 -1L.14 -.13L1 0L.14 .13L0 1L-.14 .13L-1 0L-.14 -.13Z','#fff5cd')})}
function label(str,x,y,size,col='#ffe7bf'){c.fillStyle=col;c.font='italic '+size+'px Georgia';c.textAlign='center';c.fillText(str,x,y,452)}
function petal(n,r,color){
for(let i=0;i<n;i++){c.rotate(TAU/n);group(0,0,r,()=>{shape('M0 0Q-46 -47 0 -93Q45 -53 0 0',color,'#fff6dc',1.5);for(let h=-2;h<=2;h++)shape('M0 0Q'+h*15+' -50 0 -90',null,'#fff9d477')})}}
function swan(){
let power=clamp(1-(t-touch.time)/4)
for(let j=0;j<11;j++)group(240,491,1,()=>{c.scale(1,.23);c.strokeStyle='#a8e4ff66';c.beginPath();c.arc(0,0,(j*21+12*t)%225,0,TAU);c.stroke()})
group(240,452+4*S(t),ease((t-1)/5),()=>{
shape('M-117 4Q-44 42 25 -4C76 -44 16 -110 86 -106Q122 -102 107 -77Q72 -97 83 -31C108 59 -87 69 -117 4','#f8efe0','#badcff',3)
circle(98,-94,3,'#171624');shape('M106 -90L137 -75L108 -77','#ffb055')
for(let i=0;i<8;i++)group(-18,23-i*4,1-i*.062,()=>shape('M44 -4Q-38 25 -102 -50Q-22 -29 44 -4','#dae6f4','#fff',2))})
let a=ease((t-4)/7)
stroke(217,430,222,430-256*a,'#528465',6)
for(let i=0;i<5;i++)group(222+12*S(i*3.7),380-i*42,ease((t-6-i)/2),()=>{petal(5,.17,'#fff5ca');shine(0,0,23)})
group(222,170,ease((t-10)/6),()=>{c.rotate(.035*S(t));petal(6,1.36,'#e2e4efb0');petal(6,.94,'#fffdf88a');shine(0,0,87+power*110+8*S(3*t));star(0,0,28)})
for(let i=0;i<46;i++){let x=R(i)*460+12*S(i+t),y=(R(i+42)*600-t*9+60000)%600;shine(x,y,3+7*power)}
}
function bracelet(){
 const age=t-touch.time,hand=touch.time>=0
 const cx=240,cy=233+4*S(.86*t),tilt=.895+.069*S(.68*t),turn=.053*S(.84*t)
 const at=a=>[cx+183*C(a+turn),cy+183*tilt*S(a+turn)]
 const seen=touch.beads||(touch.beads=new Set())
 const selected=hand?(touch.bead??-1):-1
 const intensity=hand?Math.exp(-age*1.2):0
 function metal(y,h){
  let g=c.createLinearGradient(0,y,0,h)
  ;['#8494ba','#ffffff','#b2d4f4','#415579','#182541','#9daecf','#fffce9','#56688f'].forEach((col,i)=>g.addColorStop(i/7,col))
  return g
 }
 function gemStar(x,y,r,angle){
  group(x,y,r,()=>{
   c.rotate(angle)
   for(let n=0;n<10;n++){
    let a=n*TAU/10,b=a+TAU/10,u=n%2?.45:1,v=n%2?1:.45
    shape('M0 0L'+u*S(a)+' '+(-u*C(a))+'L'+v*S(b)+' '+(-v*C(b))+'Z',['#fff9e5','#789bc4','#f7faff','#435985','#bad8ea'][n%5],'#eff9ff',.014)
   }
  })
 }
 function bead(i,x,y,size){
  const silver=[2,8,14,18,24,30].includes(i),black=i===0
  const hot=i===selected,glint=Math.max(0,C(t*1.8-i*TAU/32))**50
  group(x,y,size*(hot?1.14:1),()=>{
   circle(1,4,18,'#020515aa')
   if(hot){shine(0,0,43,'#ffb457');circle(0,0,19,'#ffe1a2')}
   let a=.72*S(t+i)+.5*i
   let g=c.createRadialGradient(-5+3*S(t+i),-8,0,0,0,18)
   ;(black?['#dcedff','#525470','#121123','#03030c','#414064']:['#c4ecff','#5788e2','#233c9f','#081458','#090739']).forEach((v,j)=>g.addColorStop([0,.14,.46,.86,1][j],v))
   circle(0,0,17,silver?metal(-17,17):g)
   if(!silver&&!black){
    c.save();c.rotate(a)
    for(let h=0;h<9;h++){
     c.rotate(TAU/9)
     let l=.08+.34*clamp(C(a+(h+1)*TAU/9-t*.54))**5
     shape('M0 -17L10.92 -13.02L3 -8Z','rgba(156,212,255,'+l+')')
     shape('M0 -17L3 -8L-3 -8Z','#06093662')
     shape('M-3 -8L3 -8L0 0Z',h%2?'#c5deff1b':'#0c135e29')
    }
    c.restore()
   }
   if(silver)shape('M-15 -3Q-2 -12 15 -4Q6 -8 -15 2Z','#fffaffce')
   circle(-6,-10,2.1,'#f4fbff')
   if(glint>.01)star(-6,-10,glint*14)
   if(seen.has(i))star(0,0,hot?8:4.4)
  })
 }
 box(0,0,480,600,'#070c1e')
 shine(238,211,328,'#243b75')
 for(let n=0;n<112;n++){
  let x=480*R(n),y=600*R(n+112)
  if(Math.hypot(x-cx,y-cy)>136)circle(x,y,.8+.52*S(n+t),'#afcfffa1')
 }
 for(let n=0;n<2;n++)group(cx,cy,1,()=>{
  c.scale(1,tilt);c.beginPath();c.arc(0,0,212+n*6,0,TAU);c.strokeStyle='#adbdec25';c.lineWidth=.8;c.stroke()
 })
 // Draw the thread clockwise, then slide the beads into place from its free end.
 let start=TAU*.25,end=start+TAU*ease(t/4)
 group(cx,cy,1,()=>{
  c.scale(1,tilt);c.beginPath();c.arc(0,0,183,start+turn,end+turn)
  c.strokeStyle=metal(-182,182);c.lineWidth=3;c.stroke()
 })
 if(t<4)star(...at(end),11)
 for(let i=0;i<32;i++){
  let f=ease((t-1.4-i*.35)/1.65)
  if(!f)continue
  let u=start+TAU*i/32+.66*(1-f),[x,y]=at(u)
  bead(i,x+(1-f)*54*C(u),y+(1-f)*54*S(u),f*(1+.055*S(u)))
 }
 // Independent pendulums attached to the central black stone.
 for(let side of [-1,1]){
  let [x,y]=at(start-side*.19),f=ease((t-(side<0?12.8:14))/2)
  if(!f)continue
  group(x,y+12,f,()=>{
   c.rotate(side*.06+.11*S(t*(side<0?2.5:3.15)+side)+.33*intensity*S(age*6))
   for(let j=0;j<3;j++){circle(0,j*10,6.8,metal(j*10-7,j*10+7));circle(0,j*10,3,'#09142d')}
   if(side<0){
    shape('M8 23A47 47 0 1 0 17 110A44 44 0 0 1 8 23Z',metal(19,115),'#f4fcff',1.5)
    gemStar(2,86,12,.35*S(t));star(-36,40,7+4*C(t*2))
   }else{
    gemStar(0,50,31,.15*S(t*3));star(0,20,5+5*S(t*2))
   }
  })
 }
 if(hand&&touch.bead===-2){
  for(let i=0;i<11;i++){
   let u=i*TAU/11+t*.25
   star(cx+103*C(u),cy+89*S(u),4+3*S(i+t*3))
  }
 }
 let message=selected>=0?L(...reasons[selected]):selected===-2?L('Tú, mi estrella','You, my star'):'J × J'
 if(touch.finished&&age>3&&age<9)message=L('Mi universo eres tú','You are my universe')
 print(hand?String(seen.size).padStart(2,'0')+'  /  32':L('PARA JULIE','FOR JULIE'),cx,cy-40,12,'#f5d59b')
 c.font='italic 22px Georgia';c.textAlign='center';c.fillStyle='#fef3de';c.fillText(message,cx,cy+6,256)
 for(let i=0;i<32;i++)circle(cx-93+i*6,cy+39,seen.has(i)?2.1:1.25,seen.has(i)?'#ffd996':'#627eaa')
 star(cx,cy-70,8+2*S(t*2))
 label(L('Una luna, una estrella y tú.','One moon, one star, and you.'),240,564,18)
}
function pickBead(x,y,time){
 const a=Math.atan2((y-233-4*S(.86*time))/(.895+.069*S(.68*time)),x-240)-.053*S(.84*time)
 const dy=(y-233-4*S(.86*time))/(.895+.069*S(.68*time))
 if(dy>204&&Math.abs(x-240)<117&&time>=14)return -2
 if(Math.abs(Math.hypot(x-240,dy)-183)>40)return -1
 const id=(Math.round((a/TAU-.25)*32)+32)%32
 return time>=2.4+id*.35?id:-1
}
const reasons='Tus ojos/Your eyes|Tu risa/Your laugh|Tu paciencia/Your patience|Tu voz/Your voice|Tus abrazos/Your hugs|Tu ternura/Your tenderness|Tu sentido del humor/Your humor|Tus ocurrencias/Your little surprises|Tu honestidad/Your honesty|Tus mensajes/Your texts|Tus besos/Your kisses|Tu curiosidad/Your curiosity|Tu mirada/Your gaze|Tu confianza/Your trust|Tu forma de bailar/The way you dance|Tu compañía/Your company|Tus bromas/Your jokes|Cómo me escuchas/How you listen|Tu valentía/Your courage|Tus buenos días/Your good mornings|Cómo me cuidas/How you care for me|Tus detalles/Your thoughtfulness|Tu pelo/Your hair|Tu sonrisa/Your smile|Nuestras llamadas/Our calls|Tus sueños/Your dreams|Tu «no, no, no»/Your “no, no, no”|Cómo tomas mi mano/How you hold my hand|Tus historias/Your stories|Tu dulzura/Your sweetness|Tu manera de querer/How you love|Ser tú/Being you'.split('|').map(v=>v.split('/'))
const rects={kiss:[0,0,1229,1536],close:[67,30,1100,1375],homekiss:[183,199,900,1125],hug:[242,258,848,1060],fall:[0,307,691,921],rose:[0,307,691,920],smile:[0,423,691,690],ink:[0,0,1536,1152],eyes:[14,387,653,234]}
function sample(key,w,h,band=0){
let id=[key,w,h,band].join()
if(!maps.has(id)){
let el=document.createElement('canvas');el.width=w;el.height=h
let q=el.getContext('2d'),[x,y,u,v]=rects[key]
q.drawImage(imgs[key],x,y+band*236,u,band===4?188:v,0,0,w,h)
let data=q.getImageData(0,0,w,h).data,rows=[]
for(let i=0;i<w*h;i++){
let j=4*i,r=data[j],g=data[j+1],b=data[j+2]
rows.push({x:i%w,y:Math.floor(i/w),light:(r+2*g+b)/1020,color:'rgb('+r+','+g+','+b+')',u:R(i),v:R(i+578)})}
maps.set(id,rows)}
return maps.get(id)}
function fall(){
let w=t<5?32:t<10?64:t<15?128:220,h=Math.round(w*4/3),s=420/w
let scatter=Math.max(0,1-(t-touch.time)/3)
for(let p of sample('fall',w,h)){
let f=1-ease((t-p.u*3-(1-p.y/h)*3)/4)+scatter
c.fillStyle=p.color;c.fillRect(30+p.x*s+(p.u-.5)*850*f,20+p.y*s+(p.v-.5)*780*f,s+.15,s+.15)}
for(let i=0;i<22;i++)group(10+R(i)*460+22*S(t+i),(i*89+t*26)%620,.55+R(i),()=>{c.rotate(i+t);shape('M-8 0L-10 -7L-3 -5L0 -12L4 -4L10 -6L8 2L0 6Z',i%2?'#e08b29':'#b94f29')})
}
function roses(){
 const buds=[[231,102,49],[144,135,48],[322,133,50],[80,211,44],[398,209,43],[177,222,59],[303,213,56],[132,301,47],[350,295,49],[238,329,48],[236,262,61]]
 const age=t-touch.time
 const silk=(y,Y,...colors)=>{
  const g=c.createLinearGradient(0,y,0,Y)
  colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g
 }
 box(0,0,480,600,'#100e1d')
 shine(240,207,310,'#862344')
 for(let i=0;i<85;i++){
  let x=R(i+99)*480,y=600-((R(i+33)*600+t*(3+R(i)*9))%600)
  circle(x,y,.6+R(i)*1.1,'#ffdaa790')
  if(i%9===0)star(x,y,2.7+2.1*S(i+t))
 }
 const foil='#efc480',midnight=silk(90,510,'#405582','#192951','#08132f','#2c4475')
 c.save();c.globalAlpha=ease(t/2)
 shape('M240 489L22 214L109 101L224 56L381 108L462 206Z',midnight,foil,1.5)
 shape('M240 458L52 156L239 87L430 158Z','#172f32',foil,2)
 c.restore()
 buds.forEach(([x,y],j)=>{
 let f=ease((t-j*.17)/3)
 stroke(240,455,240+(x-240)*f,455+(y-455)*f,'#37594a',5)
 })
 for(let j=0;j<31;j++){
  let u=j*2.4,r=.87+.19*S(j*7)
  group(240+154*r*C(u),216+119*r*S(u),ease((t-1-R(j)*3)/2),()=>{
   c.rotate(u+1.56+.52*S(j*13));c.scale(.82,.62+.4*R(j+3))
   shape('M0 27Q-37 -9 0 -76Q33 -33 0 27',silk(-75,20,'#86a777','#265949','#102731'),'#95b68d',.8)
   stroke(0,24,0,-72,'#c2c990',.8)
   for(let h=0;h<5;h++)for(let d of [-1,1])stroke(0,12-h*13,d*(10+4*S(h)), -6-h*13,'#a2c89b80',.7)
  })
 }
 for(let j=0;j<26;j++){
  let u=j*2.4
  group(240+(124+43*S(j))*C(u),219+(105+31*C(j))*S(u),ease((t-2-j*.13)/2),()=>{
   c.rotate(u+1.6)
   for(let h=0;h<7;h++){
    let x=21*S(h*2.4),y=-12-32*R(j*7+h)
    stroke(0,25,x,y,'#b3b794',.8)
    for(let k=0;k<4;k++)circle(x+2*C(k*1.57),y+2*S(k*1.57),2,'#fff2df')
    circle(x,y,1.4,foil)
   }
  })
 }
 buds.forEach(([x,y,size],j)=>{
 let f=ease((t-3-j*1.04)/4.5)
 if(!f)return
 group(x,y,size/60*f,()=>{
 c.rotate(j*2.4+.023*S(t+j));c.scale(1,.90+.06*S(j))
 circle(0,3,38,'#4c0c22')
 const red=j%3===1?'#ec5265':j%3===2?'#bc0d34':'#a20e2b'
 for(let n=0;n<24;n++){
  let layer=n/24,open=ease((t-3-j*1.04-(1-layer)*2.6)/3.6)
  let radius=(1-.87*layer)*(.63+.48*open)
  c.save();c.rotate(n*2.398+j*.5+layer*.4+open*.26)
  c.scale(radius*(.91+.15*R(j*24+n)),radius)
  let d='M-49 -11C-52 -43 -30 -63 -10 -58C11 -55 35 -72 51 -19C28 -4 12 12 -9 9Q-36 5 -49 -11'
  shape(d,silk(-62,6,'#ff9a9a',red,'#850324','#39071c'),'#720d2a',1)
  shape('M-47 -26C-35 -69 -19 -52 3 -58Q28 -66 44 -36Q23 -56 7 -49C-16 -41 -26 -62 -47 -26','#ff889a63')
  shape('M-42 -38Q-26 -63 -10 -56',null,'#ffd3c0',.85)
  c.restore()
 }
 shape('M-8 -1C-4 -12 13 -6 6 3Q1 8 -3 1Q3 -4 4 1',null,'#ff9b95',2)
 if(j%2===0){circle(21,26,3.2,'#55091e');circle(20,25,2.7,'#ffa1ac');circle(19,24,1.4,'white')}
 })
 })
 c.save();c.globalAlpha=ease((t-4)/3)
 shape('M23 217Q106 345 291 390L203 542L292 532L257 456Q124 399 23 217',midnight,foil,2)
 shape('M460 217Q355 345 181 388L285 546L313 521L257 449Q381 357 460 217',midnight,foil,2)
 shape('M47 254Q125 362 259 399M439 251Q339 366 204 399',null,'#ffdda5',1.4)
 c.restore()
 group(240,443,ease((t-14)/3),()=>{
  c.rotate(-.1)
  const satin=silk(-41,63,'#fff6cf','#c1884b','#ffe4a8','#9a6537','#ffdb95')
  for(let d of [-1,1]){
   c.save();c.scale(d,1)
   shape('M0 0C62 32 23 89 91 108L64 111L67 134C5 86 50 39 0 0',satin,foil)
   shape('M0 0C81 -82 102 -24 94 7Q90 40 0 0',satin,foil)
   shape('M8 0Q91 -21 91 8Q72 31 8 0','#845235',foil)
   c.restore()
  }
  circle(0,0,20,foil);circle(0,0,17,'#801c35');label('J×J',0,4,13)
 })
 for(let j=0;j<11;j++){
  let a=age<3?age/3:(j*.27+t*.061)%1
  if(t<8&&age>3)continue
  let x=age<3?touch.x+182*a*C(j*2.4):R(70+j)*480+26*S(j+t)
  let y=age<3?touch.y-316*a+220*a*a+84*a*S(j*2.4):a*645
  group(x,y,Math.sin(a*Math.PI)*(.45+R(j)*.4),()=>{
   c.rotate(j+t*1.5);c.scale(.32+.68*Math.abs(C(j+t)),1)
   shape('M0 10Q-22 -11 -5 -13Q9 -18 12 -6Q8 6 0 10',silk(-13,10,'#ff99a4','#d33355','#6b0b25'))
  })
 }
}
function eyes(){
let b=Math.floor(t/4.5)%5
for(let p of sample('eyes',69,14,b)){
c.font='bold 11px monospace';c.fillStyle=p.color
c.fillText('JULIE♡1101'[Math.floor(p.light*9)],12+p.x*6.6,235+p.y*10)}
let a=S(Math.PI*(t%4.5)/4.5)**4
for(let j=0;j<650;j++){let r=R(j)*178*a,u=t+j*2.4+r*.04
circle((j%2?368:118)+r*C(u),289+r*S(u)*.78,.3+1.2*a,j%3?'#96ccff':'#fff0cb')}
label('J × J',240,448,20+10*a)
}
function sketch(){
c.fillStyle='#f9edda';c.fillRect(0,0,W,H)
for(let p of sample('ink',240,180)){
let f=ease((t-14*(p.x/240*.45+p.y/180*.55)-p.u*3)/2)
if(!f||p.light>.86)continue
let x=p.x*2+(p.y>84?2*S(t+p.y*.05)*(p.y-84)/96:0),y=105+p.y*2
stroke(x,y,x+f*3,y-f*(1+3*p.v),'rgba(48,29,28,'+(1-p.light)*f+')',.7+1.3*(1-p.light))}
star(248,270,4+4*S(t));label('Yisus × Julie'.slice(0,Math.floor(13*ease((t-17)/3))),330,511,21,'#583329')
}
function heart(col){shape('M0 8C-20 -5 -4 -12 0 -5C5 -12 19 -5 0 8',col)}
function portrait(){
let zoom=touch.held?1.68:1
group(240,295,zoom,()=>{
for(let p of sample('smile',68,68)){
let x=(p.x-33.5)*440/68,y=(p.y-33.5)*440/68,f=1-ease((t-9*p.v)/9),angle=p.u*TAU+t*.65
group(x+f*350*C(angle),y+f*350*S(angle),.43*(1-.7*f),()=>{c.rotate(f*angle);heart(p.color)})
}})
}
function print(text,x,y,size,color,align='center'){
 c.font='bold '+size+'px monospace';c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y,450)
}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function binary(){
 box(0,0,W,H,'#101127')
 const bonus=t-touch.time<4
 for(let j=0;j<41;j++){
  let y=(j*41+t*(15+R(j)*52))%580
  for(let n=0;n<6;n++)print((j+n)%2,10+j*12,y-12*n,10,'#62efce28')
 }
 box(22,43,436,510,'#494775');box(17,37,436,510,'#a1a1d9');box(23,43,424,498,'#1a193c')
 box(34,56,400,38,'#494775');print('J×J  /  LOVE.EXE',48,81,17,'#fff2cb','left')
 for(let j=0;j<3;j++)box(375+j*19,68,11,11,['#72efcc','#ffda93','#ff829c'][j])
 const script=['> connect("Yisus", "Julie")','> distance = 0','> '+L('¿Cinco minutos más?','Five more minutes?')]
 script.forEach((line,i)=>print(line.slice(0,Math.floor(32*ease((t-i*4)/3))),52,130+i*29,17,i===2?'#ffb0cb':'#7ceccc','left'))
 for(let i=0;i<22;i++){
 let x=40+i*18
 if(t>i*.32){box(x,394,17,10,'#78efd0');box(x,405,17,8,'#39578e');print(i%2,x+8,430,11,'#6da2ce')}
 }
 const boy=['   hh hh   ',' hhhhhhhhh ','hhhhhhhhhhh','hhhhhhhhhhh',' hfffffffh ',' ggggfgggg ',' gfegfgefg ',' ffffffff  ','  fffmfff  ','   wwwww   ','  wwwwwww  ','  fwwwwwf  ','  fbbbbbf  ','   bb bb   ','   bb bb   ','  www www  ']
 const girl=['   hhhhh   ','  hhhhhhh  ',' hhhhhhhhh ',' hhffhhfhh ',' hhfffffhh ','hggggfggggh','hgfegfgefgh','hfffffffffh','hhfffmfffhh','hhhdddddhhh','hhdddddddhh','hhfdddddfhh','hhfdddddfhh','hhdddddddhh','   ff ff   ','  www www  ']
 let f=ease((t-4)/9)
 for(let side of [-1,1]){
 let x=240+side*(133-f*88),y=264-(bonus?22*Math.abs(S(5*t)):f<1?4*Math.abs(S(7*t)):1.8*S(3*t))
 let colors={h:side<0?'#654038':'#a86044',g:side<0?'#0a0c17':'#ded3fa',f:'#ffcc9f',e:'#251721',w:'#fff8eb',m:'#c15661',d:'#3c60bb',b:'#4e496f'}
 ;(side<0?boy:girl).forEach((row,j)=>[...row].forEach((v,i)=>{if(colors[v])box(x+(i-5.5)*8,y+j*8,8,8,colors[v])}))
 print(side<0?'YISUS':'JULIE',x,y-13,13,'#fff0cf')
 }
 if(f===1)group(240,222,1.3+.13*S(5*t),()=>heart('#ff6d89'))
 if(bonus)for(let j=0;j<11;j++)group(65+R(j)*350,360-((t-touch.time)*95+j*13)%265,.65,()=>heart('#ff93b6'))
 print(bonus?' + 05:00  ♡':t<13?'[ '+Math.floor(100*f)+'% ]':'PLAYER 1  +  PLAYER 2',235,489,18,'#ffce88')
}
function kiss(){
 box(0,0,W,H,'#5e2636')
 box(15,14,450,573,'#fff0d7')
 for(let j=0;j<44;j++)for(let x of [16,464])circle(x,19+j*13,3,'#5e2636')
 let age=t-touch.time
 for(let p of sample('kiss',256,320)){
 let x=39+p.x*1.56,y=37+p.y*1.56,d=Math.hypot(x-249,y-161)
 let f=ease((t-d/31-3*p.u)/3),ink=clamp((.86-p.light)*2.1)
 if(f*ink<.035)continue
 c.globalAlpha=f*ink;box(x,y,1.69,1.69,'#442332')
 }
 c.globalAlpha=1
 for(let j=0;j<13;j++){
 let u=age<3?age/3:(t/6+j*.37)%1
 if(t<4&&age>3)continue
 group(249+u*(R(j)-.5)*340,161-u*(73+R(j+1)*113),Math.sin(Math.PI*u)*(.5+R(j)),()=>heart('#be4566'))}
 label(L('Para mi Julie','For my Julie'),158,554,24,'#803445')
 group(397,519,ease((t-15)/3),()=>{
 for(let j=0;j<18;j++)circle(29*C(j*.349),29*S(j*.349),10,'#972d42')
 circle(0,0,33,'#fa8b74');circle(0,0,31,'#8a1b3a');label('J×J',0,6,20,'#ffcd92')})
 if(age<3){c.globalAlpha=1-ease((age-2)/1);box(61,399,358,64,'#772238');label(L('Un beso más, ¿sí?','One more kiss?'),240,440,24);c.globalAlpha=1}
}
function sky(){
 const spin=t*.022+(touch.held?(touch.x-240)*.009:0)
 shine(240,284,230,'#144a7e')
 for(let r of [204,212,225]){c.strokeStyle='#96cfec80';c.lineWidth=1;c.beginPath();c.arc(240,284,r,0,TAU);c.stroke()}
 for(let j=0;j<120;j++){
 let a=TAU*j/120+spin,l=j%10?218:211
 stroke(240+l*C(a),284+l*S(a),240+225*C(a),284+225*S(a),j%10?'#76aedc':'#ffeab0')}
 let prev
 for(let p of sample('close',190,238)){
 let ink=clamp((.79-p.light)*2.3)
 if(ink<.14||t<15*p.v)continue
 let x=42+p.x*2.06,y=90+p.y*2.06
 if((x-240)**2+(y-284)**2>201**2)continue
 if(prev&&x-prev.x<7&&x>prev.x)stroke(prev.x,prev.y,x,y,'#749ff573',.7)
 circle(x,y,.28+1.03*ink,p.u>.75?'#9ed6fc':'#fff6e0')
 prev={x,y}}
 for(let i=0;i<11;i++){
 let u=TAU*i/11+spin,x=240+211*C(u),y=284+211*S(u)
 star(x,y,6+3*S(t*2+i));if(i===0){shine(x,y,23);star(x,y,14)}}
 print('J × J    ·    11',240,39,16,'#e6c28c')
 label(L('Nuestra órbita','Our orbit'),240,558,23)
}
function gold(){
 let pts=sample('homekiss',101,110),age=t-touch.time
 box(0,0,W,H,'#230f24')
 for(let n=0;n<7;n++){let y=40+n*84;stroke(0,y,480,y+40,'#77314b33')}
 for(let i=0;i<11111;i++){
 let p=pts[i%pts.length],x=23+p.x*4.34,y=22+p.y*4.85
 if(i===11110){x=240;y=285}
 let f=ease((t-p.v*12)/6),u=TAU*p.u+1.7*t,dist=Math.hypot(x-touch.x,y-touch.y)
 let wave=age<3?Math.exp(-(((dist-age*179)/32)**2))*29:0
 let ink=clamp((.81-p.light)*1.85)
 circle(x*f+(240+205*C(u))*(1-f)+wave*C(u),y*f+(285+230*S(u*2))*(1-f)+wave*S(u),.55+2.16*ink+.12*S(t*2+i),ink>.76?'#fff8dc':ink>.52?'#ffd492':ink>.31?'#f9a465':ink>.15?'#bd6667':'#784064')
 }
 print(String(Math.floor(11111*ease(t/18))).padStart(5,'0')+'  /  11,111',240,580,16,'#ffdc94')
}
function worlds(){
 let split=touch.time>=0?Math.max(16,Math.min(464,touch.x)):240+163*S(t*.37)*Math.max(0,1-t/20)
 box(0,0,split,H,'#0b2750');box(split,0,W-split,H,'#f5e0c4')
 for(let p of sample('hug',192,240)){
 let x=p.x*2.5,y=p.y*2.5,ink=clamp((.81-p.light)*2.3),f=ease((t-10*p.v)/7)
 if(ink<.04)continue;ink*=ease((Math.hypot(x*.85,y)-205)/50)
 if(x<split){c.globalAlpha=ink;box(x,y-(1-f)*610,2.4,2.4,'#dbffff')}
 else{c.globalAlpha=ink*f;stroke(x,y,x+2,y-2,'#53302a',2.65)}
 }
 c.globalAlpha=1
 stroke(split,0,split,H,'#eba746',2)
 circle(split,473,17,'#8b472e');print('‹ ›',split,478,14,'#ffebcd')
}
const scenes=[swan,bracelet,fall,roses,eyes,sketch,portrait,binary,kiss,sky,gold,worlds]
const refs=[null,null,'fall',null,'eyes','ink','smile',null,'kiss','close','homekiss','hug']
function draw(canvas,id,time){
c=canvas.getContext('2d');t=time;c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.save()
c.fillStyle='#070e20';c.fillRect(0,0,W,H)
shine(240,298,310,'#173061')
for(let i=0;i<130;i++)circle(R(i)*480,R(i+333)*600,.4+R(i*3),'#fff4d288')
scenes[id]()
let a=id>=7||id===3?0:clamp(1-(t-touch.time)/1.3)
if(a)for(let i=0;i<24;i++)star(touch.x+110*(1-a)*C(i*2.4),touch.y+110*(1-a)*S(i*2.4),a*6)
c.restore()}

