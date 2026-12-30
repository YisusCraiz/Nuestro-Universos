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
 view.src='jardin/index.html?v=7&lang='+(english()?'en':'es')
 view.style.cssText='display:block;width:100%;height:82dvh;border:0;border-radius:20px'
 const box=document.getElementById('main'),owner=state.profile.id
 const extra=document.createElement('iframe')
 extra.style.cssText=view.style.cssText
 extra.style.display='none'
 extra.title=english()?'I coded our memories':'Programé mis recuerdos contigo'
 const valid=()=>extra.isConnected&&state.profile?.id===owner&&sectionAllowed(id)
 const read=async key=>{
   if(!valid()||!['fall','rose','smile','ink','eyes','kiss','close','homekiss','hug'].includes(key))throw Error('Unavailable')
   const result=await db.from('jxj_pixel_sources').select('payload').eq('scene',key).single()
   if(!valid()||result.error||!result.data?.payload)throw Error('Unavailable')
   return result.data.payload
 }
 let mount
 const attach=()=>{
   if(!valid()||!mount)return
   const list=view.contentDocument.querySelector('main section')
   if(!list||list.querySelector('.memory'))return
   mount(list,view.contentDocument.documentElement.lang==='en',()=>{
     view.style.display='none';extra.style.display='block'
   })
 }
 view.onload=()=>{
   view.contentWindow.addEventListener('garden-ready',attach)
   attach()
 }
 extra.onload=()=>{
   if(!valid()||!extra.contentWindow.connectGallery)return
   mount=extra.contentWindow.connectGallery(read,()=>{
     extra.style.display='none';view.style.display='block'
   })
   attach()
 }
 extra.src='jardin/pixels/index.html?v=10&lang='+(english()?'en':'es')
 box.replaceChildren(view,extra)
 }
})()