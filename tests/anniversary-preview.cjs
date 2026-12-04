'use strict';
// Capture the real anniversary page in an isolated demo profile. No live account or DB.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'anniversary-preview-captures');
fs.mkdirSync(output,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://local');
  const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  fs.readFile(file,(err,bytes)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(bytes);});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
   browser=await chromium.launch({headless:true,...(process.env.PW_CHROMIUM_PATH?{executablePath:process.env.PW_CHROMIUM_PATH}:{})});
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'es-MX'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*.supabase.co/**',r=>r.abort());
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.evaluate(async()=>{state.demo=true;state.profile={id:'demo-anniversary',handle:'jesus',display_name:'Jesús'};await navigate('anniversary-preview');});
   const panel=page.locator('.ann-journey-panel');
   await panel.waitFor();
   const capture=async(name)=>{await page.evaluate(()=>document.fonts.ready);await panel.screenshot({path:path.join(output,name+'.png'),timeout:20000});};
   const stage=async(n)=>{await page.locator('[data-anniversary-action="preview-stage"][data-value="'+n+'"]').click();await panel.waitFor();};
   await capture('01-historia-es');
   await page.locator('[data-anniversary-action="story-snack"][data-value="popcorn"]').click();
   assert.match(await panel.textContent(),/La noche apenas comienza/);
   await capture('01b-historia-plan-es');
   await page.locator('[data-anniversary-action="story-choice"][data-value="both"]').click();
   assert.match(await panel.textContent(),/El susto con coreografía/);
   await capture('01c-historia-confirmacion-es');
   await page.locator('[data-anniversary-action="story-back"]').click();
   assert.equal(await page.locator('[data-anniversary-action="story-choice"]').count(),3);
   await page.locator('[data-anniversary-action="story-choice"][data-value="dance"]').click();
   await page.locator('[data-anniversary-action="route"]').click();
   assert.equal(await page.locator('.ann-level-meter span').count(),4);
   await stage(1);assert.equal(await page.locator('.ann-level-meter span').count(),4);await capture('02-simbolos-es');
   for(const code of ['201302','3102031']){
     for(const digit of code)await page.locator('[data-anniversary-action="symbol"][data-value="'+digit+'"]').click();
     await page.locator('[data-anniversary-action="sequence"]').click();
   }
   assert.equal(await page.locator('.ann-clue-mirror').count(),1);
   assert.equal(await page.locator('.ann-code-slots span').count(),8);
   await capture('02b-simbolos-espejo-es');
   for(const digit of '01322031')await page.locator('[data-anniversary-action="symbol"][data-value="'+digit+'"]').click();
   await page.locator('[data-anniversary-action="sequence"]').click();
   assert.equal(await page.locator('.ann-code-slots span').count(),9);
   await stage(2);await capture('03-ritmo-es');
   await page.locator('[data-anniversary-action="dance_ready"]').click();assert.equal(await page.locator('.ann-beats i').count(),16);assert.equal(await page.locator('#ann-rhythm-target').count(),1);await capture('04-pulsos-es');
   await stage(3);
   for(let n=0;n<6;n++){
     const comic=page.locator('.ann-motion-comic');
     assert.equal(await comic.locator('.ann-comic-actor').count(),2);
     assert.equal(await comic.locator('.ann-pose').count(),8);
     await comic.locator('[data-anniversary-action="comic-pause"]').click();
     await comic.locator('input[type=range]').evaluate(el=>{el.value='8000';el.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.match(await comic.locator('output').textContent(),/0:08/);
     await capture('05-comic-'+(n+1)+'-es');
     if(n===2){
       await comic.locator('input[type=range]').evaluate(el=>{el.value='12000';el.dispatchEvent(new Event('input',{bubbles:true}));});
       await capture('05-comic-3-sueno-es');
     }
     if(n<5)await page.locator('[data-anniversary-action="next"]').click();
   }
   await page.locator('[data-anniversary-action="comic-replay"]').click();
   assert.equal(await page.locator('.ann-comic-paused').count(),0);
   await stage(4);assert.equal(await page.locator('.ann-puzzle button').count(),12);
   await page.locator('[data-anniversary-action="puzzle-hint"]').click();
   assert.equal(await page.locator('.ann-hint-slot').count(),1);assert.equal(await page.locator('.ann-hint-piece').count(),1);
   await capture('06-rompecabezas-pista-es');
   await page.locator('[data-anniversary-action="puzzle-reference"]').click();
   assert.equal(await page.locator('.ann-reference').count(),1);
   await capture('06b-rompecabezas-referencia-es');
   await page.locator('[data-anniversary-action="piece"][data-value="7"]').click();
   await page.locator('[data-anniversary-action="slot"][data-value="1"]').click();
   assert.equal(await page.locator('.ann-piece-owner.julisa').count(),1);
   await capture('06c-rompecabezas-progreso-es');
   await stage(6);
   assert.equal(await page.locator('.ann-finale-stats strong').count(),3);
   await capture('07-final-celebracion-es');
   const downloadPromise=page.waitForEvent('download');
   await page.locator('[data-anniversary-action="keepsake"]').click();
   const download=await downloadPromise;
   assert.match(download.suggestedFilename(),/JxJ-amanecer-es-preview\.svg$/);
   const saved=await download.path();assert.match(fs.readFileSync(saved,'utf8'),/VISTA PREVIA/);
   await page.locator('[data-anniversary-action="review-comic"]').click();
   assert.equal(await page.locator('.ann-motion-comic').count(),1);
   await stage(6);
   await page.locator('[data-anniversary-action="short"]').click();
   await capture('07-corto-es');
   await page.evaluate(()=>navigate('anniversary-preview'));
   await page.locator('[data-language="en"]').first().click();
   await panel.waitFor();await capture('08-story-en');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   // Complete the English rehearsal from the beginning, without preview-stage jumps.
   const clickAction=(action,value)=>page.locator('[data-anniversary-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).click();
   assert.match(await panel.innerText(),/The perfect plan/);
   await clickAction('story-snack','cocoa');await capture('08b-story-snack-en');
   await clickAction('story-choice','both');await clickAction('route');
   await capture('09-symbols-en');
   for(const code of ['201302','3102031','01322031','320101203']){
     for(const digit of code)await clickAction('symbol',digit);
     await clickAction('sequence');
   }
   await page.locator('[data-anniversary-action="dance_ready"]').waitFor();
   await capture('10-rhythm-en');
   // Accelerate the isolated rehearsal clock only; actual rules and button handlers remain intact.
   await page.evaluate(()=>{window.__annRealNow=Date.now;window.__annTestNow=Date.now();Date.now=()=>window.__annTestNow;});
   const patterns=[
     Array.from({length:16},(_,i)=>i*900),
     [0,750,1650,2600,3500,4150,5100,6050,7000,7800,8750,9550,10500,11250,12400,13500],
     [0,650,1500,2550,3350,4000,5050,5700,6750,7550,8550,9250,10350,11100,12300,13500]
   ];
   try{
     for(const pattern of patterns){
       await clickAction('dance_ready');
       await page.waitForTimeout(100);
       await page.evaluate(pattern=>{
         const start=window.__annTestNow+3500;
         for(const time of pattern){window.__annTestNow=start+time;document.querySelector('[data-anniversary-action="beat"]').click();}
         window.__annTestNow=start+14500;
       },pattern);
       await page.locator('[data-anniversary-action="beat"]').waitFor({state:'detached'});
     }
   }finally{await page.evaluate(()=>{Date.now=window.__annRealNow;delete window.__annTestNow;delete window.__annRealNow;});}
   await page.locator('.ann-motion-comic').waitFor();
   await capture('11-comic-en');
   for(let n=0;n<5;n++)await clickAction('next');
   await clickAction('comic');
   await page.locator('.ann-puzzle').waitFor();
   await capture('12-puzzle-en');
   const solution=[7,1,10,4,2,9,5,12,11,6,8,3];
   for(let i=0;i<solution.length;i++){
     await clickAction('piece',solution[i]);await clickAction('slot',i+1);
   }
   assert.match(await page.locator('.ann-puzzle-count').innerText(),/12\/12/);
   await capture('12b-puzzle-complete-en');
   await clickAction('confirm');
   await page.locator('.ann-finale').waitFor();
   await capture('13-finale-en');
   const enDownloadPromise=page.waitForEvent('download');
   await clickAction('keepsake');
   const enDownload=await enDownloadPromise;
   assert.match(enDownload.suggestedFilename(),/JxJ-amanecer-en-preview\.svg$/);
   assert.match(fs.readFileSync(await enDownload.path(),'utf8'),/PREVIEW/);
   await clickAction('short');
   await page.locator('.ann-short-clock').waitFor();
   await capture('14-short-en');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);
   console.log('Anniversary UI: screenshots and core mobile controls verified.');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
