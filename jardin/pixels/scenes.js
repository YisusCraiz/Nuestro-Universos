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
let silver='#c6ddfa'
c.lineWidth=2;c.strokeStyle=silver;c.beginPath();c.arc(240,243,164,-1.57,-1.57+TAU*ease(t/4));c.stroke()
for(let i=0;i<32;i++){
let a=TAU*i/32+Math.PI/2,f=ease((t-i*.38)/1.7),x=240+164*C(a),y=243+164*S(a)
group(x+(1-f)*210*C(a),y+(1-f)*210*S(a),f,()=>{
let g=c.createRadialGradient(-7,-9,1,0,0,17);g.addColorStop(0,'#fff');g.addColorStop(.28,i%5?'#4258aa':silver);g.addColorStop(.7,i%5?'#0b1b63':'#66758e');g.addColorStop(1,'#040926');circle(0,0,16,g)
c.rotate(t*.5+i);for(let k=0;k<8;k++){c.rotate(TAU/8);shape('M0 -15L11 -10L3 -6Z','#d3f4ff44')}
if(C(t*2-i)>.85)star(6,6,9)})}
group(238,411,ease((t-12)/3),()=>{c.rotate(.12*S(1.7*t));stroke(-25,-4,-25,26,silver,3);shape('M-6 22A39 39 0 1 0 -5 91A36 36 0 0 1 -6 22',silver,'#fff',2);stroke(24,-4,24,30,silver,3);star(24,47,24);star(-16,74,11)})
if(touch.time>=0){let i=Math.round((Math.atan2(touch.y-243,touch.x-240)/TAU+.75)*32)%32
label(L(reasons[i][0],reasons[i][1]),240,244,17)}
}
const reasons='Tus ojos/Your eyes|Tu risa/Your laugh|Tu paciencia/Your patience|Tu voz/Your voice|Tus abrazos/Your hugs|Tu ternura/Your tenderness|Tu sentido del humor/Your humor|Tus ocurrencias/Your little surprises|Tu honestidad/Your honesty|Tus mensajes/Your texts|Tus besos/Your kisses|Tu curiosidad/Your curiosity|Tu mirada/Your gaze|Tu confianza/Your trust|Tu forma de bailar/The way you dance|Tu compañía/Your company|Tus bromas/Your jokes|Cómo me escuchas/How you listen|Tu valentía/Your courage|Tus buenos días/Your good mornings|Cómo me cuidas/How you care for me|Tus detalles/Your thoughtfulness|Tu pelo/Your hair|Tu sonrisa/Your smile|Nuestras llamadas/Our calls|Tus sueños/Your dreams|Tu «no, no, no»/Your “no, no, no”|Cómo tomas mi mano/How you hold my hand|Tus historias/Your stories|Tu dulzura/Your sweetness|Tu manera de querer/How you love|Ser tú/Being you'.split('|').map(v=>v.split('/'))
const rects={kiss:[0,0,1229,1536],close:[67,30,1100,1375],homekiss:[183,199,900,1125],hug:[227,253,870,1088],fall:[0,307,691,921],rose:[0,307,691,920],smile:[0,423,691,690],ink:[0,0,1536,1152],eyes:[14,387,653,234]}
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
for(let p of sample('rose',110,146)){
if(p.y>104||p.x>83)continue
let f=ease((t-4*p.v)/5);c.globalAlpha=.65*f;c.fillStyle=p.color;c.fillRect(20+p.x*4,9+p.y*4,4,4)}
c.globalAlpha=1
for(let i=0;i<13;i++){
let x=240+174*C(i*2.4)*Math.sqrt(i/13),y=332+109*S(i*2.4)*Math.sqrt(i/13)
let a=ease((t-i*.5)/4)
shape('M240 571Q'+x+' 459 '+(240+(x-240)*a)+' '+(571+(y-571)*a),null,'#417851',3)}
for(let i=12;i>=0;i--)group(240+174*C(i*2.4)*Math.sqrt(i/13),332+109*S(i*2.4)*Math.sqrt(i/13),ease((t-5-i*.65)/4),()=>{
for(let j=20;j>0;j--){c.rotate(2.4);group(0,0,.08+j*.047,()=>shape('M0 7C-69 -52 -35 -19 -16 -45Q40 -63 0 7','hsl(347 78% '+(20+j*1.5)+'%)','#ff8193',1.3))}})
for(let j=0;j<11;j++)group((j*71+t*13)%470,580-(j*56+t*22)%560,.6,()=>heart('#ff9fa6'))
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
function portrait(mode){
if(mode===7)return binary()
let particles=mode===10,zoom=touch.held?1.48:1
let w=particles?101:mode===6?68:180,h=particles?110:mode===6?w:225
let data=sample(refs[mode],w,h),step=440/w
group(240,295,zoom,()=>{
if(mode===11){c.fillStyle='#fae5cc';c.fillRect(0,-275,220,550)}
for(let i=0;i<data.length+(particles?1:0);i++){
let p=data[i%data.length],x=(p.x+.5)*step-220,y=(p.y+.5)*(mode===6?440:550)/h-(mode===6?220:275)
if(i===data.length)x=y=0
let f=1-ease((t-9*p.v)/9),angle=p.u*TAU+t*.65
if(mode===6){
group(x+f*350*C(angle),y+f*350*S(angle),.43*(1-.7*f),()=>{c.rotate(f*angle);heart(p.color)})
}else if(mode===11){
let ink=clamp((.81-p.light)*2.25)
if(x<0){c.fillStyle='hsl(212 55% '+(13+ink*77)+'%)';c.fillRect(x-1.25,y-f*590,step+.2,step+.2)}
else if(ink>.05)stroke(x+500*f,y,x+500*f+3,y-3,'#513328',2.35*ink)
}else{
let ink=clamp((.82-p.light)*2.4)
circle(x+f*420*C(angle),y+f*420*S(angle),.62+2.31*ink+.15*S(t+p.u*9),ink>.55?'#fff3d2':ink>.23?'#eca581':'#734d61')
}
}})
if(particles)label('11,111  ·  J × J',240,586,15)
}
function binary(){
c.font='14px monospace';c.fillStyle='#6df4b4';c.fillText('> love.exe --for Julie'.slice(0,Math.floor(t*9)),22,43)
c.textAlign='center';c.font='bold 11px monospace'
for(let j=0;j<42;j++)for(let i=0;i<46;i++){
let x=(i-22.5)/16,y=(21-j)/15,v=(x*x+y*y-1)**3-x*x*y**3
let a=ease((t-2-8*R(i*100+j))/6)
if(v>0&&a===1)continue
c.fillStyle=v<0&&a>.7?(v>-.09?'#ffcada':'#ff537e'):'rgba(107,245,194,'+(1-a)+')'
c.fillText((i+j+Math.floor(4*t))%2?'1':'0',15+i*10,92+j*11-(1-a)*510)}
label('J × J'.slice(0,Math.floor(ease((t-15)/4)*5)),240,548,27)
}
function kiss(){
c.fillStyle='#f5e8d8';c.fillRect(0,0,W,H)
let age=t-touch.time
for(let p of sample('kiss',256,320)){
let x=10+p.x*1.8,y=12+p.y*1.8
let d=Math.hypot(x-251,y-155)
let f=ease((t-d/34-3*p.u)/3),ink=clamp((.86-p.light)*1.85)
if(f*ink<.04)continue
c.fillStyle='rgba(62,33,39,'+f*ink+')';c.fillRect(x,y,1.95,1.95)}
for(let j=0;j<16;j++){
let u=age<3?age/3:(t/5+j*.37)%1
if(t<4&&age>3)continue
group(250+u*(R(j)-.5)*386,154-u*(88+R(j+1)*149),Math.sin(Math.PI*u)*(.4+R(j)),()=>heart('#be4566'))}
label('J × J',240,574,17,'#774639')
}
function sky(){
let data=sample('close',190,238),prev
for(let i=0;i<data.length;i++){
let p=data[i],ink=clamp((.80-p.light)*2.3)
if(ink<.14||t<15*p.v)continue
let x=21+p.x*2.3,y=27+p.y*2.3
if(prev&&x-prev.x<9&&x>prev.x)stroke(prev.x,prev.y,x,y,'#749ff57a',.65)
circle(x,y,.35+1.1*ink,i%4?'#a8caff':'#fff2cd')
if(i%191===0)star(x,y,3+3*S(t+i))
prev={x,y}}
}
const scenes=[swan,bracelet,fall,roses,eyes,sketch,()=>portrait(6),()=>portrait(7),kiss,sky,()=>portrait(10),()=>portrait(11)]
const refs=[null,null,'fall','rose','eyes','ink','smile',null,'kiss','close','homekiss','hug']
function draw(canvas,id,time){
c=canvas.getContext('2d');t=time;c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.save()
c.fillStyle='#070e20';c.fillRect(0,0,W,H)
shine(240,298,310,'#173061')
for(let i=0;i<130;i++)circle(R(i)*480,R(i+333)*600,.4+R(i*3),'#fff4d288')
scenes[id]()
let a=clamp(1-(t-touch.time)/1.3)
if(a)for(let i=0;i<24;i++)star(touch.x+110*(1-a)*C(i*2.4),touch.y+110*(1-a)*S(i*2.4),a*6)
c.restore()}
