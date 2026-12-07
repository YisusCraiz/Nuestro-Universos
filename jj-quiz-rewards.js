'use strict';
(() => {
  const id='jxj-two-hearts', original=bbCharacter;
  let loadedFor, sheet, pending;
  async function load(){
    const user=state.profile?.id;
    if(!user || state.demo || loadedFor===user || pending===user)return;
    pending=user;
    try{
      const {data,error}=await db.rpc('jxj_quiz_preview',{action:'reward_art'});
      if(error || !data?.poses || state.profile?.id!==user)return;
      const img=new Image();img.src=data.poses;await img.decode();
      if(state.profile?.id!==user)return;
      sheet=img;loadedFor=user;
      if(!BBSkins.some(s=>s[0]===id))BBSkins.push([id,'Dos corazones, una historia','Two Hearts, One Story',999999,'#743948']);
      document.documentElement.style.setProperty('--jxj-keeper-art','url('+data.letter+')');
      document.querySelectorAll('canvas[data-skin="jxj-two-hearts"]').forEach(c=>{if(c.dataset.handle)JJWardrobe.draw(c,c.dataset.handle,id);});
    }finally{pending=null;}
  }
  bbCharacter=function(ctx,x,y,size,handle,skin='casual',time=0){
    if(skin!==id)return original(ctx,x,y,size,handle,skin,time);
    if(loadedFor!==state.profile?.id||!sheet){load().catch(()=>{});return original(ctx,x,y,size,handle,'casual',time);}
    const w=sheet.width/5,h=sheet.height/2,scale=size*1.2/h;
    ctx.drawImage(sheet,0,handle==='julisa'?h:0,w,h,x-w*scale/2,y-size*.9,w*scale,h*scale);
  };
  const read=JJWardrobe.read;
  JJWardrobe.read=async function(){const data=await read.call(this);if(data.owned?.includes(id))await load();return data;};
  window.JxJQuizRewardArt=load;
})();
