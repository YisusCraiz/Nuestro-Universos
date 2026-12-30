(()=>{
 const id='jardin-jxj', english=()=>window.UniverseI18n?.language==='en'
 if(menus.some(m=>m[0]===id))return
 menus.push([id,'✿',english()?'Little gifts':'Pequeños regalos'])
 const allowed=sectionAllowed,previous=contentPage
 sectionAllowed=function(page){return page===id?!!(!state.demo&&state.profile?.id&&['jesus','julisa'].includes(state.profile.handle)):allowed(page)}
 contentPage=async function(kind,version){
 if(kind!==id)return previous(kind,version)
 if(!sectionAllowed(id))return
 const view=document.createElement('iframe')
 view.title=english()?'Little gifts':'Pequeños regalos'
 view.src='jardin/index.html?v=5&lang='+(english()?'en':'es')
 view.style.cssText='display:block;width:100%;height:82dvh;border:0;border-radius:20px'
 const box=document.getElementById('main'),owner=state.profile.id
 const toggle=document.createElement('button')
 toggle.type='button'
 toggle.style.cssText='display:block;width:100%;margin:0 0 10px;padding:13px;border:1px solid #a6c9ffaa;border-radius:16px;color:#ffe4bf;background:linear-gradient(110deg,#19233f,#32213b);font:600 15px system-ui;cursor:pointer'
 const extra=document.createElement('iframe')
 extra.style.cssText=view.style.cssText
 extra.style.display='none'
 extra.title=english()?'I coded our memories':'Programé mis recuerdos contigo'
 const valid=()=>extra.isConnected&&state.profile?.id===owner&&sectionAllowed(id)
 extra.onload=()=>{
   if(!valid()||!extra.contentWindow.startPixels)return
   extra.contentWindow.startPixels(async key=>{
     if(!valid()||!['fall','rose','smile','ink','eyes'].includes(key))throw Error('Unavailable')
     const result=await db.from('jxj_pixel_sources').select('payload').eq('scene',key).single()
     if(!valid()||result.error||!result.data?.payload)throw Error('Unavailable')
     return result.data.payload
   })
 }
 const open=()=>{toggle.textContent='✦  '+extra.title+'  ·  12  ›'}
 open()
 toggle.onclick=()=>{
   if(extra.isConnected){
     extra.remove();view.style.display='block';open()
   }else{
     view.style.display='none'
     toggle.textContent=english()?'‹ Back to Little gifts':'‹ Volver a Pequeños regalos'
     extra.src='jardin/pixels/index.html?lang='+(english()?'en':'es')
     extra.style.display='block';box.append(extra)
   }
 }
 box.replaceChildren(toggle,view)
 }
})()
