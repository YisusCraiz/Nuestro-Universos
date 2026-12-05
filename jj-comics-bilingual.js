'use strict';
// Reserved keys cannot collide with owner/path image keys. Legacy transcripts stay intact.
function comicLanguage(row){const code=row?.page_text?.__comic_language?.code;return ['es','en'].includes(code)?code:'unassigned';}
let comicLanguageFilter=null,comicFilterUser=null;
function comicTitle(row){return comicLanguage(row)==='en'?(row.title_en?.trim()||row.title):row.title;}
function comicCover(row){return row?.page_text?.__comic_cover?.path||row?.pages?.[0];}
async function comicImage(path,img,current,bucket='universe-comics'){
 if(/^assets\/winter-event\/(cover|page-[1-6])\.webp$/.test(path)||/^assets\/december-3-2026\/cover-(es|en)\.webp$/.test(path)){if(current())img.src=path;return;}
 const {data,error}=await db.storage.from(bucket).createSignedUrl(path,3600);
 if(!current())return;if(error)throw error;img.src=data.signedUrl;
}
universeReadComic=async function(row){
 if(row.december3Pdf){
  const lang=comicLanguage(row)==='en'?'en':'es',base='assets/december-3-2026/',file=base+'comic-'+lang+'.pdf',readerUrl=base+'read-'+lang+'.html';
  modal('<div class="comic-reader-heading"><h2 translate="no">'+esc(comicTitle(row))+'</h2><p>'+bi('Desliza para leer las páginas.','Scroll to read the pages.')+'</p></div><div class="row"><a class="btn" href="'+readerUrl+'" target="_blank" rel="noopener">'+bi('Leer en página independiente','Read on a separate page')+'</a><a class="btn secondary" href="'+file+'" download>'+bi('Descargar PDF','Download PDF')+'</a></div><p id="d3-library-status" role="status"></p><div class="comic-reader comic-reader-continuous" id="universe-reader" translate="no"></div>');
  const reader=$('#universe-reader'),generation=modalVersion,owner=state.profile?.id;
  const current=()=>reader.isConnected&&modalVersion===generation&&state.profile?.id===owner;
  const status=message=>{if(current())$('#d3-library-status').textContent=message;};
  try{
   status(say('Cargando páginas…','Loading pages…'));
   const response=await fetch(base+'pages-'+lang+'.json',{cache:'no-cache'});if(!response.ok)throw Error('PAGES_UNAVAILABLE');
   const pages=await response.json();if(!Array.isArray(pages)||!pages.length||!pages.every(p=>typeof p==='string'&&p.startsWith('pages-'+lang+'/')&&/^page-[0-9]+\.jpg$/.test(p.split('/')[1])&&p.split('/').length===2))throw Error('INVALID_PAGES');
   if(!current())return;
   status(pages.length+' '+say('páginas','pages'));
   for(const [i,path] of pages.entries()){
    const article=document.createElement('article'),img=document.createElement('img');
    img.alt=say('Página ','Page ')+(i+1);img.loading=i<2?'eager':'lazy';img.decoding='async';img.style.width='100%';img.style.height='auto';
    const load=()=>{img.src=base+path;};img.onerror=()=>{if(!current()||article.querySelector('button'))return;const retry=document.createElement('button');retry.className='comic-page-retry';retry.textContent=say('Reintentar página ','Retry page ')+(i+1);retry.onclick=()=>{retry.remove();load();};article.append(retry);};article.append(img);reader.append(article);load();
   }
  }catch(e){if(current()){status(say('No se pudieron cargar las imágenes. Usa el PDF o reintenta.','Images could not load. Use the PDF or retry.'));const retry=document.createElement('button');retry.className='btn secondary';retry.textContent=say('Reintentar','Retry');retry.onclick=()=>universeReadComic(row);reader.append(retry);}}
  return;
 }
 if(row.giftPdf){
  const staticPdf=row.december3Pdf?'assets/december-3-2026/comic-'+(comicLanguage(row)==='en'?'en':'es')+'.pdf':null;
  modal(`<div class="comic-reader-heading"><h2 translate="no">${esc(comicTitle(row))}</h2><p>${bi('Desliza para leer el cómic completo.','Scroll to read the complete comic.')}</p></div><div class="row" id="received-pdf"></div><p id="received-pdf-status" role="status"></p><div class="comic-reader comic-reader-continuous" id="universe-reader" translate="no"></div>`);
  const root=$('#received-pdf'),reader=$('#universe-reader'),generation=modalVersion,owner=state.profile?.id;
  const file=row.giftPdf,storage=staticPdf?null:db.storage.from(row.giftBucket||'jj-secret-gifts');
  const current=()=>reader.isConnected&&modalVersion===generation&&state.profile?.id===owner;
  const status=message=>{if(current())$('#received-pdf-status').textContent=message;};
  for(const [es,en,download] of [['Abrir PDF','Open PDF',false],['Descargar PDF','Download PDF',true]]){
   if(staticPdf){const link=document.createElement('a');link.className='btn secondary';link.textContent=say(es,en);link.href=staticPdf;if(download)link.download='December-3rd-'+comicLanguage(row)+'.pdf';root.append(link);continue;}
   const button=document.createElement('button');
   button.className='btn secondary';button.textContent=say(es,en);
   button.onclick=async()=>{
    button.disabled=true;
    try{
     const url=await storage.createSignedUrl(file.path,300,download?{download:file.name||comicTitle(row)+'.pdf'}:undefined);
     if(url.error)throw url.error;
     if(current())window.location.assign(url.data.signedUrl);
    }catch{status(say('No se pudo abrir el PDF. Reintenta.','Could not open the PDF. Try again.'));}
    finally{button.disabled=false;}
   };
   root.append(button);
  }
  let task,observer,watch,closed=false,queue=Promise.resolve();
  const cleanup=()=>{
   if(closed)return;closed=true;observer?.disconnect();watch?.disconnect();
   $('#modal')?.removeEventListener('close',cleanup);
   if(task)Promise.resolve(task.destroy()).catch(()=>{});
  };
  $('#modal').addEventListener('close',cleanup,{once:true});
  watch=new MutationObserver(()=>{if(!current())cleanup();});
  watch.observe($('#modal'),{childList:true,subtree:true});
  const enqueue=fn=>{queue=queue.then(fn).catch(()=>{});};
  try{
   status(say('Cargando cómic…','Loading comic…'));
   let source=staticPdf;
   if(!source){const {data,error}=await storage.createSignedUrl(file.path,3600);if(error)throw error;source=data.signedUrl;}
   if(!current()){cleanup();return;}
   task=await GiftPdfCover.openDocument(source);
   if(closed||!current()){await task.destroy();cleanup();return;}
   const pdf=await task.promise;
   if(!current()){cleanup();return;}
   status(pdf.numPages+' '+say('páginas','pages'));
   const renderPage=async(article,i)=>{
    if(closed||!current())return;
    article.textContent=say('Cargando página ','Loading page ')+i;
    try{
     const page=await pdf.getPage(i);
     if(!current()||closed)return;
     const original=page.getViewport({scale:1});
     const viewport=page.getViewport({scale:Math.min(3,1500/Math.max(original.width,original.height))});
     const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));
     await page.render({canvas,viewport}).promise;
     if(!current()||closed)return;
     const img=document.createElement('img');img.alt=say('Página ','Page ')+i;img.decoding='async';
     img.src=canvas.toDataURL('image/webp',0.92);canvas.width=canvas.height=0;page.cleanup();
     article.replaceChildren(img);article.style.minHeight='';article.style.aspectRatio='';
    }catch{
     if(!current()||closed)return;
     const retry=document.createElement('button');retry.className='comic-page-retry';retry.textContent=say('Reintentar página ','Retry page ')+i;
     retry.onclick=()=>{retry.disabled=true;enqueue(()=>renderPage(article,i));};
     article.replaceChildren(retry);
    }
   };
   if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);enqueue(()=>renderPage(entry.target,+entry.target.dataset.pdfPage));}
    },{rootMargin:'500px 0px'});
   }
   for(let i=1;i<=pdf.numPages;i++){
    const article=document.createElement('article');article.dataset.pdfPage=String(i);
    article.style.minHeight='240px';article.style.aspectRatio='3 / 4';
    article.textContent=say('Página ','Page ')+i;reader.append(article);
    if(observer)observer.observe(article);else enqueue(()=>renderPage(article,i));
   }
  }catch{
   if(current()&&!closed){
    status(say('No se pudo cargar el lector. Puedes reintentar o abrir el PDF.','Could not load the reader. Retry or open the PDF.'));
    const retry=document.createElement('button');retry.className='btn secondary';retry.textContent=say('Reintentar lector','Retry reader');
    retry.onclick=()=>{cleanup();universeReadComic(row);};root.append(retry);
   }
  }
  return;
 }
 if(row.winterEvent){const data=await WinterEvent.read();if(data.completed_at)openWinterComic(data,false,comicLanguage(row));return;}
 modal(`<div class="comic-reader-heading"><h2 translate="no">${esc(comicTitle(row))}</h2><p>${bi('Desliza para leer el cómic completo.','Scroll to read the complete comic.')}</p></div><div class="comic-reader comic-reader-continuous" id="universe-reader" translate="no"></div>`);
 const root=$('#universe-reader'),generation=modalVersion,current=()=>root.isConnected&&modalVersion===generation;
 await Promise.all(row.pages.map(async(path,i)=>{
  const article=document.createElement('article'),img=document.createElement('img');img.alt=say('Página ','Page ')+(i+1);img.loading=i?'lazy':'eager';img.decoding='async';article.append(img);root.append(article);
  const failed=()=>{if(!current()||article.querySelector('button'))return;const retry=document.createElement('button');retry.className='comic-page-retry';retry.textContent=say('Reintentar página ','Retry page ')+(i+1);retry.onclick=async()=>{retry.disabled=true;try{await comicImage(path,img,current,row.giftBucket);if(current())retry.remove();}catch{retry.disabled=false;}};article.append(retry);};
  img.onerror=failed;try{await comicImage(path,img,current,row.giftBucket);}catch{failed();}
 }));
};
universeComicForm=function(row){
 const owner=state.profile.id,handle=state.profile.handle;let pages=[...(row?.pages||[])],cover=row?.page_text?.__comic_cover?.path||'',coverFile=null;
 const files=new Map();
 modal(`<h2>${bi('Preparar cómic','Prepare comic')}</h2><form id="universe-comic-form" class="stack">
 <label>${bi('Título del cómic','Comic title')}<input name="title" required maxlength="120" value="${esc(row?comicTitle(row):'')}"></label>
 <label>${bi('Idioma de las imágenes','Image language')}<select name="comic_language" required><option value="">${bi('Elige un idioma','Choose a language')}</option><option value="es" ${comicLanguage(row)==='es'||!row&&comicLanguageFilter==='es'?'selected':''}>Español</option><option value="en" ${comicLanguage(row)==='en'||!row&&comicLanguageFilter==='en'?'selected':''}>English</option></select></label>
 <label>${bi('Portada · JPG, PNG o WebP · hasta 50 MB','Cover · JPG, PNG or WebP · up to 50 MB')}<input name="cover" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <img id="comic-cover-preview" class="comic-cover-preview" alt="${say('Vista previa de portada','Cover preview')}" hidden><p class="hint">${bi('La portada se muestra en la colección. Si no añades una, se usará la primera página.','The cover appears in the collection. Without a separate cover, the first page is used.')}</p>
 <button type="button" id="comic-cover-reset" class="text-button">${bi('Usar primera página como portada','Use first page as cover')}</button>
 <label>${bi('Orden del cómic','Comic order')}<input name="position" type="number" min="1" max="9999" required value="${row?.position||1}"></label>
 <div id="comic-page-order"></div><label>${bi('Añadir páginas · JPG, PNG, WebP · 50 MB por imagen','Add pages · JPG, PNG, WebP · 50 MB per image')}<input name="pages" type="file" multiple accept="image/jpeg,image/png,image/webp"></label>
 <p id="comic-form-status" role="status"></p><button type="submit" class="btn">${bi('Guardar cómic','Save comic')}</button></form>`);
 const form=$('#universe-comic-form'),generation=modalVersion,current=()=>form.isConnected&&generation===modalVersion&&state.profile?.id===owner;
 let objectUrl='',previewVersion=0;
 const preview=async()=>{const version=++previewVersion,img=$('#comic-cover-preview');if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}img.hidden=true;img.removeAttribute('src');const path=cover||pages[0],file=coverFile||files.get(path);if(file){objectUrl=URL.createObjectURL(file);img.src=objectUrl;img.hidden=false;}else if(path){try{await comicImage(path,img,()=>current()&&version===previewVersion);if(current()&&version===previewVersion)img.hidden=false;}catch{}}};
 $('#modal').addEventListener('close',()=>{if(objectUrl)URL.revokeObjectURL(objectUrl);},{once:true});
 const valid=file=>['image/jpeg','image/png','image/webp'].includes(file.type)&&file.size>0&&file.size<=50*1024*1024;
 const status=message=>{if(current())$('#comic-form-status').textContent=message;};
 const paint=()=>{
  $('#comic-page-order').innerHTML=pages.map((path,i)=>`<fieldset class="comic-edit-page"><legend>${bi('Página','Page')} ${i+1}</legend><p translate="no">${esc(files.get(path)?.name||path.split('/').pop())}</p><div class="row"><button type="button" data-move-page="${i}" data-delta="-1" ${i===0?'disabled':''}>↑</button><button type="button" data-move-page="${i}" data-delta="1" ${i===pages.length-1?'disabled':''}>↓</button><button type="button" data-remove-page="${i}">${bi('Quitar','Remove')}</button></div></fieldset>`).join('');
  form.querySelectorAll('[data-move-page]').forEach(b=>b.onclick=()=>{const i=+b.dataset.movePage,j=i+(+b.dataset.delta);[pages[i],pages[j]]=[pages[j],pages[i]];paint();});
  form.querySelectorAll('[data-remove-page]').forEach(b=>b.onclick=()=>{pages.splice(+b.dataset.removePage,1);paint();});preview();
 };
 form.elements.cover.onchange=()=>{const file=form.elements.cover.files[0];if(!file)return;if(!valid(file)){status(say('Usa JPG, PNG o WebP de hasta 50 MB.','Use JPG, PNG or WebP up to 50 MB.'));form.elements.cover.value='';return;}coverFile=file;cover=owner+'/'+crypto.randomUUID();preview();};
 $('#comic-cover-reset').onclick=()=>{cover='';coverFile=null;form.elements.cover.value='';preview();};
 form.elements.pages.onchange=()=>{const selected=[...form.elements.pages.files];if(selected.some(f=>!valid(f))||pages.length+selected.length>100){status(say('Máximo 100 páginas, JPG/PNG/WebP de hasta 50 MB.','Up to 100 JPG/PNG/WebP pages, up to 50 MB each.'));form.elements.pages.value='';return;}for(const file of selected){const path=owner+'/'+crypto.randomUUID();pages.push(path);files.set(path,file);}form.elements.pages.value='';paint();};paint();
 form.onsubmit=async e=>{
  e.preventDefault();if(!ensureLive()||!form.reportValidity())return;if(!pages.length){status(say('Añade al menos una página.','Add at least one page.'));return;}
  busyModal(true);form.querySelectorAll('button,input,select').forEach(b=>b.disabled=true);
  try{
   const upload=async(path,file)=>{const {error}=await db.storage.from('universe-comics').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;};
   for(const path of pages){if(files.has(path)){await upload(path,files.get(path));files.delete(path);}}
   if(coverFile){await upload(cover,coverFile);coverFile=null;}if(!current())throw Error('SESSION_CHANGED');
   const title=form.elements.title.value.trim(),language=form.elements.comic_language.value;
   const page_text={...row?.page_text,__comic_language:{code:language},__comic_cover:{path:cover}};
   const payload={title,title_en:language==='en'?title:'',position:+form.elements.position.value,pages,page_text};
   const query=row?db.from('universe_comics').update({...payload,revision:row.revision+1}).eq('id',row.id).eq('revision',row.revision):db.from('universe_comics').insert({...payload,owner_id:owner,owner_handle:handle});
   const {data,error}=await query.select('id');if(error)throw error;if(!data.length)throw Error(say('El cómic cambió. Cierra y vuelve a abrir.','Comic changed. Close and reopen.'));if(!current())return;comicLanguageFilter=language;$('#modal').close();await navigate('comics');
  }catch(error){status(error.message||say('No se guardó. Reintenta.','Not saved. Retry.'));}finally{busyModal(false);form.querySelectorAll('button,input,select').forEach(b=>b.disabled=false);if(current())paint();}
 };
};
universeComics=async function(v){
 const filterUser=state.profile?.id;if(comicFilterUser!==filterUser){comicFilterUser=filterUser;comicLanguageFilter=null;}
 const rows=state.demo?[]:await lifeRows('universe_comics');
 let receivedUnavailable=false;
 if(!state.demo){
  try{
   const {data,error}=await db.rpc('jj_received_comics_api');
   if(error)throw error;
   rows.push(...data.map(item=>{
    const pdf=item.files.length===1&&(item.files[0].mime==='application/pdf'||/\.pdf$/i.test(item.files[0].name||''));
    return {id:item.id,title:item.title,position:1,page_text:{__comic_language:{code:item.language}},
      giftBucket:'jj-secret-gifts',giftPdf:pdf?item.files[0]:null,pages:pdf?[]:item.files.map(file=>file.path)};
   }));
  }catch{receivedUnavailable=true;}
 }
 try{rows.push(...await WinterEvent.comicRows());}catch{}
 if(!state.demo&&['jesus','julisa'].includes(state.profile?.handle)){
  try{const {data,error}=await db.rpc('jj_december3_comics_available');if(error)throw error;if(data===true){
   for(const [lang,title] of [['es','La calidez que quería darte'],['en','The Warmth I Wanted to Give You']]){
    const id='december3-2026-'+lang;if(rows.some(r=>r.id===id))continue;
    rows.push({id,title,title_en:lang==='en'?title:'',position:1,created_at:'2026-12-03T06:00:00Z',page_text:{__comic_language:{code:lang},__comic_cover:{path:'assets/december-3-2026/cover-'+lang+'.webp'}},pages:[],december3Pdf:true});
   }
  }}catch(e){console.warn('December 3 comic archive unavailable',e);}
 }
 if(v!==state.version)return;
 const options=[['es','Español','Español'],['en','English','English'],['unassigned','Sin clasificar','Unassigned']];
 if(comicLanguageFilter===null){const preferred=say('es','en');comicLanguageFilter=rows.some(r=>comicLanguage(r)===preferred)?preferred:options.find(([code])=>rows.some(r=>comicLanguage(r)===code))?.[0]||preferred;}
 const pdfPreviews=new Map();
 const paint=()=>{
  if(v!==state.version)return;
  const selected=rows.filter(r=>comicLanguage(r)===comicLanguageFilter).sort((a,b)=>a.position-b.position||String(a.created_at||'').localeCompare(String(b.created_at||'')));
  $('#main').innerHTML=lifeHeading('Cómics','Comics','Nuestras historias, una portada a la vez.','Our stories, one cover at a time.')+
   `<div class="comic-toolbar"><label>${bi('Idioma del cómic','Comic language')}<select id="comic-language-filter">${options.map(([code,es,en])=>`<option value="${code}" ${comicLanguageFilter===code?'selected':''}>${say(es,en)} (${rows.filter(r=>comicLanguage(r)===code).length})</option>`).join('')}</select></label>${jjButton('add-comic','+ Añadir cómic','+ Add comic')}</div>`+
   `<div class="comic-library">${selected.map(r=>`<article class="comic-card"><button class="comic-card-open" data-read-comic="${esc(r.id)}"><span class="comic-card-cover"><img data-comic-cover="${esc(r.id)}" alt="${esc(comicTitle(r))}" loading="lazy" style="opacity:0"><span class="comic-cover-placeholder">${bi('Cómic','Comic')}</span></span><h2 translate="no">${esc(comicTitle(r))}</h2>${r.december3Pdf?`<small>${bi('3 de diciembre · PDF · 15 páginas','December 3 · PDF · 15 pages')}</small>`:r.giftPdf?.name?`<small translate="no">${esc(r.giftPdf.name)}</small>`:''}</button>${r.owner_id===state.profile.id?`<button class="text-button" data-edit-comic="${esc(r.id)}">${bi('Editar cómic','Edit comic')}</button>`:''}</article>`).join('')}</div>${selected.length?'':`<p class="comic-empty">${bi('No hay cómics en este filtro. Elige otro idioma arriba; los anteriores sin idioma están en Sin clasificar.','No comics match this filter. Choose another language above; older comics without a language are under Unassigned.')}</p>`}${comicLanguageFilter==='unassigned'&&selected.length?`<p class="hint">${bi('Estos cómics aún no tienen idioma. Abre Editar cómic y elige Español o English para clasificarlos.','These comics do not have a language yet. Open Edit comic and choose Español or English to classify them.')}</p>`:''}`;
  if(receivedUnavailable){
   const notice=document.createElement('p');notice.className='hint';
   notice.textContent=say('Los cómics recibidos no cargaron. Vuelve a abrir este apartado.','Received comics did not load. Reopen this section.');
   $('#main').prepend(notice);
  }
  const filter=$('#comic-language-filter');filter.onchange=e=>{comicLanguageFilter=e.target.value;paint();};$('#add-comic').onclick=()=>universeComicForm();
  document.querySelectorAll('[data-edit-comic]').forEach(b=>b.onclick=()=>universeComicForm(rows.find(r=>r.id===b.dataset.editComic)));
  document.querySelectorAll('[data-read-comic]').forEach(b=>b.onclick=()=>universeReadComic(rows.find(r=>r.id===b.dataset.readComic)));
  document.querySelectorAll('[data-comic-cover]').forEach(img=>{
   const row=rows.find(r=>r.id===img.dataset.comicCover);
   const path=row.giftPdf?.cover_path||comicCover(row);
   if(!path&&!row.giftPdf)return;
   const current=()=>v===state.version&&img.isConnected,placeholder=img.nextElementSibling;
   let retry;
   const failed=()=>{if(!current())return;img.style.opacity='0';placeholder.hidden=false;placeholder.textContent=say('Portada pendiente','Cover unavailable');if(!retry){retry=document.createElement('button');retry.className='text-button';retry.textContent=say('Reintentar portada','Retry cover');retry.onclick=load;img.closest('.comic-card').append(retry);}retry.disabled=false;};
   const load=async()=>{
    if(retry)retry.disabled=true;
    try{
     if(path){
      await comicImage(path,img,current,row.giftBucket);
     }else{
      if(!pdfPreviews.has(row.id)){
       const storage=db.storage.from(row.giftBucket);
       const preview=GiftPdfCover.firstPage(()=>GiftPdfCover.signedUrl(storage,row.giftPdf.path)).catch(error=>{
        pdfPreviews.delete(row.id);
        throw error;
       });
       pdfPreviews.set(row.id,preview);
      }
      const source=await pdfPreviews.get(row.id);
      if(current())img.src=source;
     }
    }catch{failed();}
   };
   img.onload=()=>{if(!current())return;img.style.opacity='1';placeholder.hidden=true;retry?.remove();retry=null;};img.onerror=failed;load();
  });
 };paint();
};
