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
 document.getElementById('main').replaceChildren(view)
 }
})()
