'use strict';
(() => {
 const skinId='december3-warmth',url='assets/december-3-2026/skin.gif';
 if(!BBSkins.some(s=>s[0]===skinId))BBSkins.push([skinId,'Calidez de invierno','Winter Warmth Set',0,'#792e42']);
 const source=new Image();source.onload=()=>window.dispatchEvent(new Event('bb-art-ready'));source.src=url;
 const frames=[];let total=0;
 async function decode(){
  if(typeof ImageDecoder==='undefined')return;
  try{
   const response=await fetch(url);if(!response.ok)return;
   const decoder=new ImageDecoder({data:await response.arrayBuffer(),type:'image/gif'});
   try{
    await decoder.tracks.ready;const n=Math.min(12,decoder.tracks.selectedTrack.frameCount);
    for(let i=0;i<n;i++){const {image}=await decoder.decode({frameIndex:i});const delay=Math.max(80,(image.duration||180000)/1000);const bitmap=await createImageBitmap(image);image.close();total+=delay;frames.push({bitmap,end:total});}
   }finally{decoder.close();}
  }catch(e){console.info('Winter Warmth: static sprite fallback',e);}
 }
 decode();
 const prev=bbCharacter;
 bbCharacter=function(ctx,x,y,size,handle,skin='casual',time=0){
  if(skin!==skinId)return prev(ctx,x,y,size,handle,skin,time);
  const frame=frames.length?frames.find(f=>f.end>((time||0)%total))?.bitmap:source;
  if(!frame||(!frames.length&&(!source.complete||!source.naturalWidth)))return prev(ctx,x,y,size,handle,'casual',time);
  const girl=handle==='julisa',sx=girl?259:65,sw=girl?237:194,sy=10,sh=490;
  const h=size*1.15,w=h*sw/sh,bob=time?Math.sin(time/160)*size*.012:0;
  ctx.save();ctx.drawImage(frame,sx,sy,sw,sh,x-w/2,y-h*.78+bob,w,h);ctx.restore();
 };
 // The wardrobe uses the actual animated GIF, cropped independently for each character.
 const draw=JJWardrobe.draw;
 JJWardrobe.draw=function(canvas,handle,skin){
  draw.call(this,canvas,handle,skin);
  if(!canvas.isConnected||!canvas.matches('[data-wardrobe-preview],[data-wardrobe-fit]'))return;
  const existing=canvas.nextElementSibling?.classList.contains('d3-wardrobe-animated')?canvas.nextElementSibling:null;
  if(skin!==skinId){if(existing){existing.remove();canvas.hidden=false;canvas.style.removeProperty('display');}return;}
  if(existing){existing.dataset.handle=handle;return;}
  const wrapper=document.createElement('div');wrapper.className='d3-wardrobe-animated';wrapper.dataset.handle=handle;
  wrapper.setAttribute('role','img');wrapper.setAttribute('aria-label',say('Calidez de invierno','Winter Warmth Set'));
  const img=document.createElement('img');img.src=url;img.alt='';img.draggable=false;wrapper.append(img);
  canvas.after(wrapper);canvas.hidden=true;canvas.style.display='none';
 };
 const style=document.createElement('style');style.textContent='.d3-wardrobe-animated{position:relative;width:min(100%,99px);aspect-ratio:194/490;overflow:hidden;margin:6px auto}.d3-wardrobe-animated img{position:absolute;max-width:none!important;height:100%!important;width:auto!important;left:50%;top:0;transform:translateX(-31.64%);pointer-events:none}.d3-wardrobe-animated[data-handle="julisa"]{width:min(100%,121px);aspect-ratio:237/490}.d3-wardrobe-animated[data-handle="julisa"] img{transform:translateX(-73.73%)}';document.head.append(style);
})();
