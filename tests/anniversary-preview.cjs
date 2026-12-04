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
   await stage(2);await capture('03-ritmo-es');
   await page.locator('[data-anniversary-action="dance_ready"]').click();assert.equal(await page.locator('.ann-beats i').count(),16);await capture('04-pulsos-es');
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
   await stage(5);await capture('07-corto-es');
   await page.evaluate(()=>navigate('anniversary-preview'));
   await page.locator('[data-language="en"]').first().click();
   await panel.waitFor();await capture('08-story-en');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);
   console.log('Anniversary UI: screenshots and core mobile controls verified.');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
