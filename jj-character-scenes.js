'use strict';
(function characterScenes(){
'use strict';
const palettes={
 academy:['#302c42','#182e4c','#e6bb77','#f4eee3'],
 knight:['#47546a','#425e85','#d2dcea','#e6be79'],
 mage:['#4c365e','#384777','#d2b4ff','#f0d0a4'],
 racer:['#9c3642','#2b5d87','#fff0d8','#e8b46c'],
 chef:['#f3e9db','#f7eee2','#a96b42','#334b65'],
 fire:['#713345','#a44236','#ffb96e','#f7e0bb'],
 water:['#24536d','#335e91','#a5e8ff','#e8f4ff'],
 nature:['#285a47','#43714f','#b9df9a','#ede4ad'],
 earth:['#66503c','#805d43','#e2b67c','#f1d6b4'],
 train:['#34314d','#414c74','#b6a6e6','#efdcac']
};
function drawFallback(ctx,x,y,size,handle,theme='academy',pose='idle'){
 if(!ctx||!Number.isFinite(size)||size<=0)return;
 const girl=handle==='julisa',p=palettes[theme]||palettes.academy,cloth=p[girl?1:0],accent=p[2],trim=p[3],ink='#302630',hair=girl?'#754a39':'#38272a',skin='#f3c5a8';
 ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.lineJoin='round';ctx.lineCap='round';
 const path=(d,f,s=ink,w=1.15)=>{const a=new Path2D(d);if(f){ctx.fillStyle=f;ctx.fill(a);}if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke(a);}};
 const oval=(a,b,rx,ry,f,s=null,w=1)=>{ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fillStyle=f;ctx.fill();if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke();}};
 const line=(d,s=ink,w=1)=>path(d,null,s,w);
 const gem=(a,b,r)=>path(`M${a} ${b-r} ${a+r*.65} ${b} ${a} ${b+r} ${a-r*.65} ${b}Z`,accent,trim,.7);
 oval(0,27,29,4,'#0004');
 if(['knight','mage','fire','water','nature','earth'].includes(theme)){path('M-16-9Q-31-7-33 24Q0 34 33 24L20-9Z',cloth,ink);line('M-28 0-30 23Q0 31 30 23L28 0',accent,1.5);}
 if(girl){path('M-18-48Q-35-36-30-4Q-32 12-23 22Q-8 16 0 8Q14 20 26 22Q35 3 29-22Q31-43 18-49Z',hair,ink,1.5);line('M-24-35Q-27-9-24 15M23-35Q28-8 25 14','#b17c56',1.5);}
 // Cargo trousers, boots, or academy skirt; the silhouette changes with the activity.
 path('M-14 9H-2V24H-14Z M2 9H14V24H2Z',theme==='chef'?'#41404b':'#303342');
 path('M-15 23H-2L0 29H-18Z M2 23H15L18 29H1Z',theme==='racer'?'#f4ece2':theme==='knight'?'#adb6c6':'#463944',ink);
 path('M-18-9Q0-15 18-9L17 13Q0 18-17 13Z',cloth,ink);
 const arm=pose==='victory'?-8:0;
 path(`M-17-8Q-24-9-27-1L-23 ${10+arm} -16 ${11+arm} -13-1Z M17-8Q24-9 27-1L23 10 16 11 13-1Z`,cloth,ink);
 oval(-22,11+arm,4,4,skin,ink,.7);oval(22,11,4,4,skin,ink,.7);
 if(theme==='chef'){
  path('M-13-9L-8 0H8L13-9 15 18Q0 22-15 18Z',girl?'#7893b5':'#82574d',ink);
  line('M-8 0-10-9M8 0 10-9M-12 13H12',trim,1.3);
  path('M-5 6H5V13H-5Z','#d1bcae',ink,.6);
  path('M-13-8 0-3 13-8 7 0 0-2-7 0Z',accent,ink,.8);
 }else if(theme==='knight'){
  path('M-22-7Q-17-14-10-8L-12-3H-24Z M22-7Q17-14 10-8L12-3H24Z',accent,ink);
  path('M-13-6 0-9 13-6 11 8 0 13-11 8Z','#a5b4ca',ink);
  line('M0-7V10M-9-2H9',trim,1.4);gem(0,0,4);
  path('M28-2 31-5 34-2 31 19 28 23 25 19Z','#dce5ed',ink,.8);line('M23 14H35',trim,2);
 }else if(['mage','fire','water','nature','earth'].includes(theme)){
  path('M-13-9 0 1 13-9 10 7 21 24Q0 31-21 24L-10 7Z',cloth,accent);
  line('M0 2V26M-16 22Q0 28 16 22',trim,1.3);gem(0,4,4);
  line('M29-2 29 25',trim,3);oval(29,-5,6,6,accent,trim,1.3);gem(29,-5,3);
 }else if(theme==='racer'){
  line('M0-9V15M-19-4-16 6M19-4 16 6',accent,2.2);path('M-17 0H17V4H-17Z',accent,null);
  path('M-9 6H9V13H-9Z',trim,ink,.8);for(let i=0;i<4;i++)for(let j=0;j<2;j++)if((i+j)%2===0)path(`M${-8+i*4} ${7+j*2.5}h4v2.5h-4Z`,ink,null);
 }else{
  path('M-13-9-4 1 0 8 4 1 13-9 5-10 0-6-5-10Z',trim,ink,.7);
  path('M0-6 3-2 0 4-3-2Z','#9b4854',ink,.6);
  line('M0 7V14M-12 3-10 13M12 3 10 13',accent,1.2);gem(girl?9:-9,-1,3);
  if(girl&&theme==='academy'){path('M-15 11H15L19 22H-19Z',cloth,accent);line('M-8 12-10 21M0 12V22M8 12 10 21',trim,.8);}
 }
 oval(-22,-27,4.5,6,skin,ink);oval(22,-27,4.5,6,skin,ink);oval(0,-27,22,22,skin,ink,1.4);
 oval(-15,-19,4,2,'#e8a09c');oval(15,-19,4,2,'#e8a09c');
 if(girl){path('M-22-27Q-28-45-13-51Q2-59 19-45Q28-35 21-24L17-34Q10-36 3-45Q-6-36-19-30L-20-15Q-26-18-22-27Z',hair,ink);path('M18-43Q26-33 22-14L18-9 18-30Z',hair,ink);line('M-18-44Q-7-52 0-48M5-49Q16-45 19-36','#b27b58',1.4);}
 else{for(let i=0;i<9;i++){oval(-20+i*5,-44-4*Math.sin(i*1.5),7,7,hair,ink,.9);}path('M-23-34Q-26-48-11-50Q0-56 14-47Q26-44 23-31L17-36 12-33 7-39 2-35-5-40-11-36-17-38-21-30Z',hair,ink);for(let i=0;i<5;i++)line(`M${-18+i*8} -45q5-5 8 0`,'#78544b',1.3);}
 const glasses=girl?'#f0e6e4':'#24232b';for(const a of [-19,3]){ctx.beginPath();ctx.roundRect(a,-31,16,12,4);ctx.strokeStyle=glasses;ctx.lineWidth=2.1;ctx.stroke();}
 line('M-3-26Q0-28 3-26M-19-27-23-29M19-27 23-29',glasses,1.6);
 if(pose==='victory'){line('M-15-25q5-5 10 0M5-25q5-5 10 0','#51392e',1.5);}else{oval(-10,-25,2.6,3.6,'#654236');oval(10,-25,2.6,3.6,'#654236');oval(-9,-26.5,1,1,'#fff');oval(11,-26.5,1,1,'#fff');}
 line('M-4-15q4 5 8 0','#ad625d',1.4);
 if(theme==='chef'){path('M-18-48Q-26-58-15-62Q-10-70 0-64Q11-71 17-61Q27-59 19-48Z','#faf4e9',ink,1);path('M-17-51H17V-45H-17Z','#eadccf',ink,.8);line('M-10-59-7-52M7-59 8-52','#c4b4ad');}
 if(theme==='racer'){path('M-24-38Q-27-57 0-61Q26-58 24-38L20-43Q0-48-20-43Z',cloth,accent,1.5);line('M-5-60V-47M4-60V-47',accent,2);}
 if(theme==='mage'){gem(0,-51,4);}
 ctx.restore();
}
// Use the original illustrated JxJ sprite sheets, based on the reference art.
// The vector character is only a fallback; never modify the purchased wardrobe.
const sources={
 couture:{path:'assets/jxj-couture/atlas.webp',cols:4,rows:3},
 original:{path:'assets/bombitas/characters-v2.png',cols:4,rows:4},
 shared:{path:'assets/bombitas/shared-outfits-v1.webp',cols:4,rows:2},
 galaJesus:{path:'assets/piano-band/jesus.webp',cols:1,rows:1,single:true},
 galaJulie:{path:'assets/piano-band/julisa.webp',cols:1,rows:1,single:true}
};
// Each number identifies a pair of matching illustrated outfits.
const looks={
 academy:['couture',0,'♛','#e4c68c'],
 train:['couture',1,'✦','#bca4ef'],
 knight:['couture',1,'⚔','#e1c58a'],
 mage:['couture',1,'✧','#cfb4f0'],
 racer:['couture',2,'⚑','#9ecce8'],
 chef:['couture',4,'♡','#e4b995'],
 fire:['couture',3,'✹','#f1a17c'],
 water:['couture',3,'≈','#9edaf0'],
 nature:['couture',3,'✿','#b6d9a4'],
 earth:['couture',3,'◆','#d0b58c']
};
const pending=new Map();
let repaintQueued=false;
function loaded(src){return !!src?.img?.complete&&src.img.naturalWidth>0;}
function paintArt(ctx,x,y,size,handle,theme,pose){
 const girl=handle==='julisa',look=(theme==='knight'&&girl)?['original',6,'⚔','#e1c58a']:(theme==='mage'&&!girl)?['original',7,'✧','#cfb4f0']:looks[theme]||looks.academy,src=sources[look[0]==='gala'?(girl?'galaJulie':'galaJesus'):look[0]],accent=look[3];
 if(!loaded(src)){drawFallback(ctx,x,y,size,handle,theme,pose);return false;}
 const cw=src.img.naturalWidth/src.cols,ch=src.img.naturalHeight/src.rows,cell=src.single?0:look[1]*2+(girl?1:0);
 // The art fills the original sprite cell. Keep its proportions, and leave room for shoes and hair.
 const height=size*1.15,width=height*cw/ch,top=y-size*.88;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const g=ctx.createRadialGradient(x,y+size*.17,size*.03,x,y+size*.17,size*.39);
 g.addColorStop(0,accent+'44');g.addColorStop(1,accent+'00');ctx.fillStyle=g;
 ctx.beginPath();ctx.ellipse(x,y+size*.21,size*.36,size*.10,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(src.img,cell%src.cols*cw,Math.floor(cell/src.cols)*ch,cw,ch,x-width/2,top,width,height);
 // A separate emblem identifies the role/element without altering the original character's face or outfit.
 if(['knight','mage','fire','water','nature','earth','racer','academy'].includes(theme)){
  const bx=x+size*.34,by=y+size*.16,br=size*.085;
  ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle='#292237';ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=Math.max(1,size*.012);ctx.stroke();
  ctx.fillStyle=accent;ctx.font='700 '+Math.max(10,size*.13)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(look[2],bx,by);
 }
 ctx.restore();return true;
}
function scheduleRepaint(){
 if(repaintQueued)return;repaintQueued=true;
 requestAnimationFrame(()=>{repaintQueued=false;
  for(const [c,commands] of pending){
   if(!c.isConnected){pending.delete(c);continue;}
   const ctx=c.getContext('2d');if(!ctx){pending.delete(c);continue;}
   ctx.clearRect(0,0,c.width,c.height);let ready=true;
   for(const a of commands.values())ready=paintArt(ctx,...a)&&ready;
   if(ready){c.dataset.jxjArt='illustrated';pending.delete(c);}
   else if(Object.values(sources).every(src=>src.failed||loaded(src))){pending.delete(c);}
  }
 });
}
for(const src of Object.values(sources)){src.img=new Image();src.img.onload=scheduleRepaint;src.img.onerror=()=>{src.failed=true;scheduleRepaint();};src.img.src=src.path;}
function draw(ctx,x,y,size,handle,theme='academy',pose='idle'){
 if(!ctx||!Number.isFinite(size)||size<=0)return;
 const args=[x,y,size,handle,theme,pose],c=ctx.canvas;
 const success=paintArt(ctx,...args);
 if(c&&c.dataset){
  if(!success||pending.has(c)||Object.values(sources).some(src=>!src.failed&&!loaded(src))){
   if(!pending.has(c)){if(pending.size>=160)pending.delete(pending.keys().next().value);pending.set(c,new Map());}
   pending.get(c).set(handle+':'+x+':'+y,args);
   c.dataset.jxjArt=success?'illustrated':'fallback';
   if(Object.values(sources).every(src=>src.failed||loaded(src)))scheduleRepaint();
  }else c.dataset.jxjArt=success?'illustrated':'fallback';
 }
}

function canvas(c,handle,theme,pose='idle'){const ctx=c?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,c.width,c.height);draw(ctx,c.width/2,c.height*.73,c.height*.82,handle,theme,pose);}
window.JJCharacterScenes={draw,canvas,ready:()=>Object.values(sources).every(loaded),outfit:(theme,handle)=>{const look=looks[theme]||looks.academy;return sources[look[0]==='gala'?(handle==='julisa'?'galaJulie':'galaJesus'):look[0]].path;}};
})();
