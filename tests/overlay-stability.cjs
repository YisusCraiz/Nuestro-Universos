'use strict';
// Static UI regression only. No real Supabase requests or accounts.
const {chromium}=require('playwright-core');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const root=process.cwd(),server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,b)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream');res.end(b);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;let browser;
 const watchdog=setTimeout(()=>{console.error('UI watchdog exceeded 75 seconds');process.exit(1);},75000);
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 for(const handle of ['jesus','julisa']){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 const p=await context.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000});
 await p.evaluate(async h=>{
 state.profile={id:'test-'+h,handle:h,display_name:h==='jesus'?'Jesús':'Julissa'};state.demo=true;
 UniverseI18n.setLanguage(h==='jesus'?'es':'en',false);await navigate('home');
 // Fixture data only. No real auth or RPC calls.
 const rows=Array.from({length:50},(_,i)=>({id:100-i,kind:i%2?'messages':'crown',name:h==='jesus'?'Julie':'Jesús',reference:'2026-11-23',created_at:'2026-12-06T12:00:00Z',read_at:null}));
 const data={notices:rows,people:[],unread:50};
 rpc=async(name,args)=>{if(name==='jj_activity')return data;if(name==='jj_sections')return Object.fromEntries(menus.map(([id])=>[id,true]));return {};};
 state.demo=false;JJSections.user=state.profile.id;JJSections.values=Object.fromEntries(menus.map(([id])=>[id,true]));JJActivity.user=state.profile.id;JJActivity.data=data;JJActivity.lastPing=Date.now();JJActivity.session='fixture';paintBell();
 },handle);
 for(let i=0;i<5;i++){
 await p.locator('#mobile-menu').click();await p.locator('#jj-arcade-menu[open]').waitFor({state:'visible'});
 assert.equal(await p.locator('#app').evaluate(el=>el.inert),false);
 await p.locator('#jj-arcade-menu .arcade-close').click();await p.locator('#jj-arcade-menu').waitFor({state:'detached'});
 await p.locator('#jj-notification-button').click();await p.locator('#jj-notice-panel').waitFor({state:'visible'});
 assert.equal(await p.locator('#jj-inbox .notice').count(),12);
 if(i===0){await p.locator('#more-notices').click();assert.equal(await p.locator('#jj-inbox .notice').count(),24);}
 await p.locator('#jj-notice-close').click();await p.locator('#jj-notice-panel').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>document.documentElement.hasAttribute('data-jj-menu-open')||document.documentElement.hasAttribute('data-jj-notices-open')),false);
 }
 await p.locator('#mobile-menu').click();await p.keyboard.press('Escape');await p.locator('#jj-arcade-menu').waitFor({state:'detached'});
 assert.equal(await p.evaluate(()=>document.getElementById('app').inert),false);
 console.log(handle+': menu and notifications opened/closed 5 times, pagination and Escape passed; browser errors: '+JSON.stringify(errors));
 await context.close();
 }
 }finally{clearTimeout(watchdog);await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
