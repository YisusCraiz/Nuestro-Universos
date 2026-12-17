'use strict';
window.GiftPdfCover=(()=>{
  // Same-origin PDF.js legacy build, including its worker. No remote script needed.
  const base=new URL('assets/pdfjs/',document.currentScript.src).href;
  let library,queue=Promise.resolve();
  function limit(p,ms=18000,cancel){
    let timer;
    return Promise.race([p,new Promise((_,reject)=>{
      timer=setTimeout(()=>{reject(Error('PDF_TIMEOUT'));cancel?.()},ms);
    })]).finally(()=>clearTimeout(timer));
  }
  async function signedUrl(storage,path){
    const {data,error}=await limit(storage.createSignedUrl(path,600),12000);
    if(error)throw error;
    return data.signedUrl;
  }
  async function bytes(source){
    if(source instanceof ArrayBuffer)return source;
    if(typeof source!=='string')return limit(source.arrayBuffer(),20000);
    const ctrl=new AbortController();
    return limit((async()=>{
      const response=await fetch(source,{signal:ctrl.signal,cache:'no-store'});
      if(!response.ok)throw Error('PDF_FETCH');
      return response.arrayBuffer();
    })(),30000,()=>ctrl.abort());
  }
  async function openDocument(source){
    library ||= limit(import(base+'pdf.min.mjs'),15000).catch(e=>{library=null;throw e});
    const [pdf,data]=await Promise.all([library,bytes(source)]);
    pdf.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';
    return pdf.getDocument({data,isEvalSupported:false,enableXfa:false,isOffscreenCanvasSupported:false,useSystemFonts:true});
  }
  function destroy(task){
    if(task)Promise.resolve().then(()=>task.destroy()).catch(()=>{});
  }
  async function image(pdf,n,size){
    const page=await limit(pdf.getPage(n));
    const canvas=document.createElement('canvas');
    try{
      const v=page.getViewport({scale:1});
      const viewport=page.getViewport({scale:Math.min(4,size/Math.max(v.width,v.height))});
      canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));
      const rendering=page.render({canvasContext:canvas.getContext('2d'),viewport,background:'white'});
      await limit(rendering.promise,22000,()=>rendering.cancel());
      const blob=await limit(new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF_IMAGE')),'image/jpeg',.91)),8000);
      return blob;
    }finally{canvas.width=canvas.height=0;page.cleanup()}
  }
  function firstPage(source){
    const preview=queue.then(async()=>{
      const input=await limit(Promise.resolve().then(source),14000);
      const task=await openDocument(input);
      try{
        const blob=await image(await limit(task.promise),1,480);
        return await limit(new Promise((resolve,reject)=>{
          const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob);
        }),6000);
      }finally{destroy(task)}
    });
    queue=preview.catch(()=>{});
    return preview;
  }
  function read({storage,path,root,controls,note,current,t,dialog}){
    let closed=false,task,observer,sequence=0,chain=Promise.resolve();
    const urls=new Set(),alive=()=>!closed&&current()&&root.isConnected;
    const text=s=>{if(alive())note.textContent=s};
    function button(parent,label,fn){
      const b=document.createElement('button');b.type='button';b.className='btn secondary';
      b.style.cssText='min-height:44px;line-height:1.4;padding:10px 16px;white-space:normal';
      b.textContent=label;b.onclick=fn;parent.append(b);return b;
    }
    function reset(){
      sequence++;observer?.disconnect();destroy(task);task=null;
      urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();chain=Promise.resolve();
    }
    const watch=new MutationObserver(()=>{if(!alive())close()});
    function close(){
      if(closed)return;
      closed=true;watch.disconnect();dialog?.removeEventListener('close',close);reset();
    }
    dialog?.addEventListener('close',close);
    watch.observe(dialog||document.body,{childList:true,subtree:true});
    const lite=button(controls,t('Modo ligero','Light mode'),()=>start(true));
    const retry=button(controls,t('Reintentar lector','Retry reader'),()=>start(false));
    async function start(light){
      if(!alive())return;
      reset();const id=sequence,valid=()=>id===sequence&&alive();
      root.replaceChildren();retry.hidden=true;lite.hidden=light;
      text(t('Descargando cómic…','Downloading comic…'));
      try{
        let input;
        try{
          input=await signedUrl(storage,path);
          if(!valid())return;
          const buffer=await bytes(input);
          input=buffer;
        }catch{
          if(!valid())return;
          text(t('Probando descarga directa…','Trying direct download…'));
          const res=await limit(storage.download(path),25000);
          if(res.error||!res.data)throw Error('PDF_DOWNLOAD');
          input=res.data;
        }
        if(!valid())return;
        text(t('Preparando páginas…','Preparing pages…'));
        const job=await openDocument(input);
        if(!valid()){destroy(job);return}
        task=job;
        const pdf=await limit(job.promise,20000);
        if(!valid())return;
        const count=pdf.numPages;
        text(count+t(' páginas',' pages'));
        const render=async(article,i)=>{
          if(!valid()||!article.isConnected)return;
          article.textContent=t('Cargando página ','Loading page ')+i+' / '+count;
          let url;
          try{
            const blob=await image(pdf,i,light?960:Math.min(1700,Math.max(1240,root.clientWidth*2)));
            if(!valid()||!article.isConnected)return;
            const img=new Image();img.alt=t('Página ','Page ')+i;img.style.cssText='display:block;width:100%;height:auto;margin:0;max-height:none;object-fit:contain';
            url=URL.createObjectURL(blob);urls.add(url);
            await limit(new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url}),10000);
            if(!valid()||!article.isConnected)return;
            article.replaceChildren(img);article.style.minHeight='';article.style.aspectRatio='';article.style.lineHeight='0';
            if(light||i===1)text(t('Página ','Page ')+i+' / '+count);
          }catch{
            if(url){URL.revokeObjectURL(url);urls.delete(url)}
            if(!valid()||!article.isConnected)return;
            retry.hidden=false;article.replaceChildren();
            button(article,t('Reintentar página ','Retry page ')+i,()=>enqueue(article,i));
          }
        };
        function enqueue(article,i){
          if(!valid())return;
          chain=chain.then(()=>render(article,i)).catch(()=>{if(valid())retry.hidden=false});
        }
        function slot(i){
          const a=document.createElement('article');a.dataset.pdfPage=i;
          a.style.cssText='width:100%;min-height:170px;aspect-ratio:3/4;line-height:1.6;text-align:center;color:white;background:#171321';
          a.textContent=t('Página ','Page ')+i;root.append(a);return a;
        }
        if(light){
          const bar=document.createElement('div');bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:8px;background:#211933;color:white;line-height:1.5';
          root.append(bar);let pos=1;
          const prev=button(bar,t('Anterior','Previous'),()=>show(pos-1));
          const number=document.createElement('span');bar.append(number);
          const next=button(bar,t('Siguiente','Next'),()=>show(pos+1));
          function show(n){
            if(!valid()||n<1||n>count)return;
            pos=n;prev.disabled=n===1;next.disabled=n===count;number.textContent=n+' / '+count;
            root.querySelector('article')?.remove();urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();
            enqueue(slot(n),n);
          }
          show(1);
        }else{
          if(typeof IntersectionObserver==='function')observer=new IntersectionObserver(entries=>{
            if(!valid())return;
            for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);enqueue(e.target,+e.target.dataset.pdfPage)}
          },{rootMargin:'500px 0px'});
          for(let i=1;i<=count;i++){
            const a=slot(i);
            if(i===1||!observer)enqueue(a,i);else observer.observe(a);
          }
        }
      }catch{
        if(!valid())return;
        destroy(task);task=null;retry.hidden=false;
        text(t('No cargó el cómic. Reintenta o abre el PDF.','Comic could not load. Retry or open the PDF.'));
      }
    }
    start(false);return close;
  }
  return {signedUrl,openDocument,firstPage,read,limit};
})();
