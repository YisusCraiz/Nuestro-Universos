const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','jj-christmas-campaign.js'),'utf8');
const extract=(start,end)=>base.slice(base.indexOf(start),base.indexOf(end,base.indexOf(start)));
const part=extract('    const speed=','    const keyMove=')+extract('    function drawTrail(){','    let runes=')+extract('    async function syncTrail(','    function trailClick(');
const flush=async()=>{for(let n=0;n<12;n++)await Promise.resolve()};
async function test(round, delays, miss=[],lang='es',player='jesus',lost=[],preview=false){
  let clock=0,seq=0,events=[],server={r:round,start:100000,ready:[],scores:{},gate:0,keys:[],time:100000};
  const start=server.start;
  const sendLog=[],scoreLog=[],ctx=new Proxy({}, {get:(o,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
  const canvas={getContext:()=>ctx};const query=sel=>sel==='canvas.jx-run'?canvas:null;
  function timer(cb,ms){const id=++seq;events.push({id,t:clock+ms,cb});return id}
  function cancel(id){events=events.filter(x=>x.id!==id)}
  function rpc(name,p){
    assert.equal(name,'jj_snow');
    const key=round+':'+player;let score=server.scores[key]||{score:0,last:-1};
    if(p.a==='dodge'){
      sendLog.push(p.n);
      const speed=2100-300*round, elapsed=clock, h=p.n===0?0:(p.n*7+Math.floor(p.n/3)+round*3)%5;
      assert.ok(elapsed>=(p.n+1)*speed-250&&elapsed<=(p.n+1)*speed+1499);
      if(p.n-score.score/100>=0&&p.n-score.score/100<=2&&score.last<p.n&&(h<3?p.v%3===h:Math.floor(p.v/3)===h-2)){
        score={score:score.score+100,last:p.n};server.scores[key]=score;scoreLog.push(p.n)
      }
    }
    server.time=start+clock;
    const snapshot=structuredClone(server);
    return new Promise((resolve,reject)=>{
      const delay=p.a==='read'?Math.max(100,delays[0]):delays[p.n%delays.length];
      timer(()=>p.a==='dodge'&&lost.includes(p.n)?reject(Error('network response lost')):resolve(snapshot),delay);
    })
  }
  const sandbox={Date:{now:()=>start+clock},setTimeout:timer,clearTimeout:cancel,Math,Map,Promise,Object,Number,Error,JSON,console,rpc,root:{querySelector:query},init:structuredClone(server),active:()=>true,me:player,handles:['jesus','julisa'],labels:{jesus:'Jesús',julisa:'Julie'},say:(s,e)=>lang==='es'?s:e,sprint:()=>{},paint:()=>{},isPreview:preview};
  vm.createContext(sandbox);
  const code=`let trail=init,delta=0,reading=false,acting=false,preview=isPreview,stamp='',notice='',attempt=-1,holiday=null,screen='snow';const setNotice=(s,e)=>notice=say(s,e); `+part+
  `globalThis.run={resetRun,drawTrail,syncTrail,hazard,speed,racing,lives,score,moveTo:(h,correct)=>{lane=h<3?(correct?h:(h+1)%3):1;move=h<3?0:correct?h-2:0;until=elapsed()+1000;},state:()=>({index,points,lives:lives(),confirmed:score(trail.r,me),notice,round:trail.r})};`;
  vm.runInContext(code,sandbox);const run=sandbox.run;run.resetRun();
  async function advance(t){while(true){events.sort((a,b)=>a.t-b.t||a.id-b.id);if(!events.length||events[0].t>t)break;const next=events.shift();clock=next.t;next.cb();await flush()}clock=t;await flush()}
  const speed=run.speed(),len=8;
  for(let i=0;i<len;i++){
    await advance((i+1)*speed);
    run.moveTo(run.hazard(i),!miss.includes(i));
    run.drawTrail();
    if(!preview)void run.syncTrail();
    await flush();
    if(i===5&&miss.length===0)assert.equal(run.lives(),3,'six consecutive dodges');
  }
  const during=run.state();
  await advance(clock+10000);
  if(!preview){void run.syncTrail();await advance(clock+10000);}
  const end=run.state();
  console.log('PASS', {round,delays,miss,lang,player,lost,preview,points:end.points,lives:end.lives});
  {assert.equal(end.points,(len-miss.length)*100);assert.equal(end.lives,3-miss.length);assert.equal(end.confirmed,end.points);assert.equal(new Set(sendLog).size,sendLog.length);if(!preview)assert.equal(scoreLog.length,len-miss.length);}
  return end;
}
(async()=>{
 for(let r=1;r<=3;r++){
  await test(r,[100]);
  await test(r,[1600]);
  await test(r,[2400]);
  await test(r,[2900,100,2400,400],[],'en','julisa');
  await test(r,[2400],[1,4]);
  await test(r,[2400],[],'es','jesus',[2,6]);
 }
 await test(1,[0],[],'en','jesus',[],true);
 console.log('PASS 19 cases');
})().catch(e=>{console.error(e);process.exit(1)});
