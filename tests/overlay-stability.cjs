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
 await p.locator('#mobile-menu').click();
 await p.locator('#jj-menu-search').fill('profile');
 await p.locator('#jj-arcade-menu [data-arcade-route="profile"]').waitFor({state:'visible'});
 await p.locator('#jj-menu-search').fill('zzzz-no-match');
 await p.locator('.arcade-search-empty').waitFor({state:'visible'});
 await p.locator('#jj-arcade-menu .arcade-close').click();
 await p.evaluate(async()=>{state.demo=true;JJSections.user=state.profile.id;JJSections.values=Object.fromEntries(menus.map(([id])=>[id,true]));await navigate('home');});
 await p.locator('#jj-home-games').waitFor({state:'visible'});
 assert.equal(await p.locator('#jj-home-games [data-jhu-view]').count(),4);
 assert.equal(await p.locator('#jj-home-games [data-jhu-game]').count(),4);
 assert.equal(await p.locator('#main > #crown-hall .crown-ending img').count(),1);
 assert.match(await p.locator('#crown-hall .crown-ending img').getAttribute('src'),/assets\/crowns\/final-/);
 await p.waitForFunction(()=>window.JJCharacterScenes?.ready()===true);
 await p.waitForFunction(()=>[...document.querySelectorAll('#jj-home-games canvas')].every(c=>c.dataset.jxjArt==='illustrated'));
 const art=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=180;c.height=180;const ctx=c.getContext('2d'),calls=[],original=ctx.drawImage.bind(ctx);
  ctx.drawImage=(source,...args)=>{calls.push({path:new URL(source.src).pathname,args});original(source,...args);};
  const themes=['academy','train','knight','mage','racer','chef','fire','water','nature','earth'];
  for(const h of ['jesus','julisa'])for(const theme of themes){ctx.clearRect(0,0,180,180);window.JJCharacterScenes.draw(ctx,90,131,145,h,theme);}
  return calls;
 });
 assert.equal(art.length,20);
 assert.equal(art.filter(x=>x.path.endsWith('/jxj-couture/atlas.webp')).length,18);
 assert.ok(art.some(x=>x.path.endsWith('/characters-v2.png')));
 assert.ok(art.every(x=>x.args.length===8&&x.args[4]>=-15&&x.args[5]>=0&&x.args[5]+x.args[7]<=180));
 console.log(handle+': 20 illustrated sprite combinations, original sources, full-body bounds and all 8 home canvases passed');
 const pixel=await p.locator('[data-jhu-person]').first().evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));assert.equal(pixel,true);
 await p.locator('#jj-home-games [data-jhu-game="jj-kart"]').click();
 await p.locator('#jj-kart details[open]').waitFor({state:'visible'});
 await p.locator('#jj-kart .jai-lobby-art').waitFor({state:'visible'});
 await p.evaluate(async()=>{await navigate('home');});
 await p.locator('[data-jhu-view="progress"]').click();
 await p.locator('#main[data-jal="progress"]').waitFor({state:'visible'});
 console.log(handle+': unified home, original crown artwork, contextual canvas and direct game/progress links passed');
  await p.evaluate(async()=>{state.demo=true;JJSections.user=state.profile.id;JJSections.values=Object.fromEntries(menus.map(([id])=>[id,true]));await navigate('games');});
 await p.locator('#jj-arena-guide').waitFor({state:'visible'});
 assert.equal(await p.locator('#main').getAttribute('data-jal'),'solo');
 await p.locator('[data-jal-select="progress"]').click();
 assert.equal(await p.locator('#main').getAttribute('data-jal'),'progress');
 await p.locator('.ca-grid').waitFor({state:'hidden'});
 await p.locator('[data-jal-select="rewards"]').click();
 await p.locator('.cv-panel').waitFor({state:'visible'});
 await p.locator('[data-jal-select="solo"]').click();
 await p.locator('.ca-grid').waitFor({state:'visible'});
 await p.locator('[data-jal-select="duo"]').click();
 await p.locator('.royal-vs .universe-grid').waitFor({state:'visible'});
 assert.equal(await p.locator('.royal-vs .universe-grid [data-jai-game]').count(),4);
 assert.equal(await p.locator('.royal-vs .universe-grid [data-universe-route]').count(),10);
 await p.locator('[data-jai-game="jj-dungeon"]').click();
 assert.equal(await p.locator('#jj-dungeon details[data-jd-open]').getAttribute('open'),'');
 await p.locator('[data-jal-select="solo"]').click();
 await p.locator('#main[data-jal=solo]').waitFor();
 assert.equal(await p.locator('#jj-dungeon details[data-jd-open][open]').count(),0);
 console.log(handle+': search, four arena views, game shortcut and panel collapse passed');
 await context.close();
 }
 }finally{clearTimeout(watchdog);await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
