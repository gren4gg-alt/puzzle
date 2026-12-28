// Optional browser tests. Run with Node 22+, playwright-core and a local copy of Chrome.
// All game documents and ad responses are fulfilled in memory. No live ad calls.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const root = path.resolve(import.meta.dirname,'..');
const games={
 'reef-crown-3d': {
   capture:'({caught,hp,energy,won,reigning,rank,body,shield,yaw,score,aim:target?.bearing})',
   drive:`if(target){input.dx=Math.abs(target.bearing)>.19?Math.sign(target.bearing)*.65:0;
     input.dy=Math.abs(target.incline)>.25?clamp(target.incline,-.8,.8):0;
     if(target.dist>4&&Math.abs(target.bearing)<.3&&energy>.2)held.add('action');else held.delete('action')}`,
   lose:'hp=1;shield=0;boss.retreat=0;boss.pos.copy(player);',
 },
 'powder-break': {
   capture:'({dist,life,speed,chain,bonus,air,heightOff,airJump,offset,ballSize,previousOffset,safe})',
   drive:`let row=items.filter(i=>!i.pass&&i.d>dist).sort((a,b)=>a.d-b.d)[0];
     if(row){let x=row.x;if(row.type===2||row.type===3)x+=x>0?-3:3;
       input.dx=clamp((x-offset-vx*.14)*.85,-1,1);
       if(row.type===1&&row.d-dist<speed*.32&&air===0)input.hit=true}`,
   lose:`life=1;safe=0;Object.assign(items[0],{type:2,x:offset,d:dist,pass:false})`
 },
 'coast-shift': {
   capture:'({x,dist,speed,timer,passed,boost,dash,stageN,freeDrive,hood,safe})',
   drive:`held.add('up');
     let danger=vehicles.filter(t=>t.d>dist-4&&t.d<dist+33).sort((a,b)=>a.d-b.d);
     const goal=[-4,0,4].filter(l=>!danger.some(t=>Math.abs(l-t.lane)<2)).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]??0;
     input.dx=clamp((goal-x-vel*.12)*.85,-1,1)`,
   lose:'timer=0;'
 }
};
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const active=process.argv.slice(2);
const sizes=[[1280,720],[320,568],[390,844],[844,390],[640,320],[768,1024],[1024,768],[360,640],[740,360]];
const mock=`window.adsbygoogle.push=function(opts){
 if(opts.onReady){opts.onReady();window.mockSdkReady=true;return}
 if(!opts.type)return;
 window.historyOfAds.push(opts.type);
 window.lastAd=opts;
 const show=()=>{opts.beforeAd();window.openedAds++};
 if(opts.beforeReward)opts.beforeReward(show);else show()
};for(const call of window.adsbygoogle.slice())window.adsbygoogle.push(call);`;
function instrument(html,g){
 return html.replace('return {step,reset,paint',`window.testGame={
   get snap(){return ${g.capture}},
   simulate(count,drive=false){
     stopFrame();clearKeys();
     for(let i=0;i<count&&state==='run';i++){
       if(drive){${g.drive}}
       elapsed+=1/90;worldTime+=1/90;game.step(1/90);input.hit=false;
     }
     game.paint(0,false);clearKeys();
     return {elapsed,state,...this.snap}
   },
   lose(){${g.lose};game.step(1/90)},
   get audio(){return {ready:!!bank,playing:!!bed,voices:voices.size}},
   age(seconds){elapsed=seconds},
   get elapsed(){return elapsed},get state(){return state},
   get memory(){return {...renderer.info.memory}},
   get draw(){return {...renderer.info.render}}
 };return {step,reset,paint`)
}
async function open(slug,ads=false){
 const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true,serviceWorkers:'block'});
 const log={errors:[],requests:[]};
 const page=await context.newPage();
 page.on('pageerror',e=>{log.errors.push(String(e));console.log('Browser error',e)});
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,200))});
 await page.addInitScript(()=>{window.openedAds=0;window.historyOfAds=[]});
 const url='https://broshere.com/games/'+slug+'.html';
 const raw=fs.readFileSync(path.join(root,'games',slug+'.html'),'utf8');
 assert(raw.includes('enabled:false, h5Approved:false, consentReady:false'));
 assert.equal(JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]).url,url);
 const source=instrument(raw,games[slug]);
 assert(source.includes('window.testGame='));
 await page.route('**/*',route=>{
   const requested=route.request().url();
   if(requested===url){
     const body=ads?source.replace('enabled:false, h5Approved:false, consentReady:false','enabled:true, h5Approved:true, consentReady:true'):source;
     return route.fulfill({contentType:'text/html',body})
   }
   if(requested.endsWith('/favicon.ico'))return route.fulfill({status:204});
   log.requests.push(requested);
   if(ads&&requested.startsWith('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?'))return route.fulfill({contentType:'application/javascript',body:mock});
   return route.abort()
 });
 await page.goto(url);
 await page.waitForSelector('[data-state=home],[data-state=error]',{timeout:30000});if((await page.locator('#stage').getAttribute('data-state'))==='error')throw Error(JSON.stringify(log.errors));
 await page.evaluate(()=>document.fonts.ready);
 return {page,log,close:()=>context.close()}
}
async function checkLayout(page,slug){
 const issues=await page.evaluate(()=>{
   const problems=[],w=innerWidth,h=innerHeight;
   const elements=[...document.querySelectorAll('#stage button,#stage .guide,#stage .back,#stage #title,#stage #intro,#stage #identity,#stage #stats,#stage #record,#stage #next,#stage #aim,#stage #stick,#stage #meter')];
   const visible=elements.filter(e=>e.offsetWidth&&e.offsetHeight);
   for(let i=0;i<visible.length;i++){
     const a=visible[i].getBoundingClientRect(),id=visible[i].id||visible[i].textContent;
     if(a.left< -1||a.right>w+1||a.top< -1||a.bottom>h+1)problems.push('bounds '+id);
     for(const e of visible.slice(i+1)){
       const b=e.getBoundingClientRect();
       if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+2&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+2)problems.push('overlap '+id+' / '+(e.id||e.textContent))
     }
   }
   if(document.documentElement.scrollWidth>w)problems.push('horizontal overflow');
   return [...new Set(problems)]
 });
 if(issues.length)console.log('LAYOUT',slug,page.viewportSize(),await page.locator('#stage').getAttribute('data-state'),issues);
 return issues.length
}
async function sizesCheck(page,slug){
 let errors=0;
 for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   errors+=await checkLayout(page,slug)
 }
 return errors
}
async function test(slug){
 const {page,log,close}=await open(slug);
 try{
   let issues=await sizesCheck(page,slug);
   await page.tap('#play');
   await page.waitForFunction(()=>testGame.elapsed>.25&&testGame.audio.ready,null,{timeout:8000}).catch(async e=>{console.log(await page.evaluate(()=>[testGame.elapsed,testGame.state,testGame.audio,document.visibilityState]),log);throw e});
   const pre=await page.evaluate(()=>[testGame.draw,testGame.memory,testGame.audio]);
   console.log(slug,pre);
   assert(pre[2].playing);
   await page.keyboard.down('ArrowRight');await page.waitForTimeout(370);await page.keyboard.up('ArrowRight');
   const right=await page.evaluate(()=>testGame.snap);assert((right.x??right.yaw??right.offset)>.03);
   await page.keyboard.press('p');
   const pause=await page.evaluate(()=>testGame.elapsed);await page.waitForTimeout(160);
   assert.equal(await page.evaluate(()=>testGame.elapsed),pause);
   assert.equal(await page.evaluate(()=>testGame.audio.playing),false);
   issues+=await sizesCheck(page,slug);
   await page.tap('#play');
   await page.tap('#sound');assert.equal(await page.evaluate(()=>testGame.audio.playing),false);
   await page.keyboard.press('r');
   issues+=await sizesCheck(page,slug);
   await page.keyboard.press('r');
   const run=await page.evaluate(()=>testGame.simulate(90*120,true));
   console.log('Driven',slug,run);
   if(slug==='reef-crown-3d'){assert(run.won);assert(run.caught>=18)}
   if(slug==='powder-break'){assert(run.dist>1200);assert(run.bonus>200)}
   if(slug==='coast-shift'){assert(run.stageN>=4);assert(run.passed>6)}
   await page.evaluate(()=>{if(testGame.state==='run')testGame.lose()});
   assert.equal(await page.evaluate(()=>testGame.state),'over');
   issues+=await sizesCheck(page,slug);
   if(slug==='reef-crown-3d'){
     await page.tap('#reign');
     const king=await page.evaluate(()=>testGame.simulate(450,true));assert(king.reigning&&king.state==='run'&&king.caught>=18);
     await page.keyboard.press('r')
   }else await page.tap('#play');
   assert.equal(await page.evaluate(()=>testGame.state),'run');
   if(slug==='powder-break'){
     await page.tap('[data-key=action]');await page.waitForTimeout(145);
     await page.tap('[data-key=action]');await page.waitForTimeout(80);
     assert(await page.evaluate(()=>testGame.snap.airJump));
   }else if(slug==='coast-shift'){
     await page.keyboard.press('c');assert(await page.evaluate(()=>testGame.snap.hood));
     await page.keyboard.press('p');await page.tap('#mode');await page.tap('#paint button:nth-child(2)');await page.tap('#cruise');
     const cruise=await page.evaluate(()=>testGame.simulate(9800,true));
     assert(cruise.freeDrive&&cruise.state==='run'&&cruise.timer===36);
   }else{
     const box=await page.locator('#stick').boundingBox();
     await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width,box.y+box.height*.5);
     await page.waitForTimeout(355);await page.mouse.up();
     assert((await page.evaluate(()=>testGame.snap.yaw))>.05)
   }
   const memory=await page.evaluate(()=>testGame.memory);
   assert(memory.geometries<=pre[1].geometries+14);assert(memory.textures<=pre[1].textures+4);
   await page.reload();await page.waitForSelector('[data-state=home]');
   assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
   assert((await page.locator('#record').textContent()).includes('Best'));
   assert.deepEqual(log.errors,[]);assert.deepEqual(log.requests,[]);
   console.log('PASS',slug,'controls, gameplay, audio, saves and offline assets. Layout issues:',issues);
   if(issues)process.exitCode=1
 }finally{await close()}
}
async function testAds(slug){
 const {page,log,close}=await open(slug,true);
 try{
   await page.click('#play');
   await page.waitForFunction(()=>window.mockSdkReady&&document.hasFocus());
   const result=await page.evaluate(()=>{
     const sim=()=>{testGame.simulate(90*16);testGame.lose()};
     sim();const offered=!document.querySelector('#continue').hidden;
     document.querySelector('#continue').click();const before=testGame.snap;
     lastAd.adDismissed();lastAd.adViewed();lastAd.afterAd();lastAd.adBreakDone({});
     const dismissed=testGame.state;
     return {offered,before,dismissed,opened:openedAds}
   });
   assert(result.offered&&result.opened===1&&result.dismissed==='over');
   await page.evaluate(()=>sessionStorage.clear());await page.reload();await page.waitForSelector('[data-state=home]');await page.click('#play');
   await page.waitForFunction(()=>window.mockSdkReady&&document.hasFocus());
   const outcome=await page.evaluate(()=>{
     testGame.simulate(90*16);testGame.lose();document.querySelector('#continue').click();
     const prev=lastAd;prev.adViewed();prev.adViewed();prev.afterAd();prev.adBreakDone({});
     const result={state:testGame.state,open:openedAds,...testGame.snap};
     document.querySelector('#play').click();testGame.lose();prev.afterAd();prev.adViewed();
     return {...result,again:testGame.state,ads:historyOfAds}
   });
   assert(outcome.state==='pause'&&outcome.again==='over'&&outcome.open===1);
   assert.deepEqual(outcome.ads,['reward']);
   if(slug==='coast-shift')assert.equal(outcome.timer,12);else assert.equal(outcome.hp??outcome.life,1);
   assert.deepEqual(log.errors,[]);
   console.log('PASS',slug,'mock reward dismissal, completion, repeated and stale events.')
 }finally{await close()}
}
async function testBreaks(slug){
 const {page,log,close}=await open(slug,true);
 try{
   await page.click('#play');await page.waitForFunction(()=>window.mockSdkReady&&document.hasFocus());
   const result=await page.evaluate(()=>{
     const replay=()=>document.querySelector('#play').click();
     const lose=seconds=>{testGame.age(seconds);testGame.lose()};
     const observe={};
     const original=window.adBreak;
     let missed=0;
     window.adBreak=opts=>{missed++;opts.adBreakDone({breakStatus:'noAdPreloaded'})};
     lose(4);replay();observe.short=missed;
     lose(15);observe.canRetry=!document.querySelector('#play').disabled;replay();
     window.adBreak=()=>{throw new Error('unavailable')};
     lose(25);replay();observe.error=testGame.state;
     window.adBreak=original;
     lose(25);
     const old=lastAd;
     replay();old.adViewed();old.afterAd();
     observe.stale=testGame.state;
     lose(185);
     observe.before=openedAds;
     replay();
     observe.open=openedAds;observe.name=lastAd.type;observe.muted=!testGame.audio.playing;
     lastAd.afterAd();lastAd.adBreakDone({});observe.done=!document.querySelector('#stage').inert;
     if(testGame.state==='over')replay();
     lose(250);observe.cap=document.querySelector('#continue').hidden;
     replay();observe.resume=testGame.state;observe.total=openedAds;
     return observe
   });
   assert.deepEqual(result,{short:0,canRetry:true,error:'run',stale:'run',before:0,open:1,name:'start',muted:true,done:true,cap:true,resume:'run',total:1});
   assert.equal(log.requests.length,1);
   assert.deepEqual(log.errors,[]);
   console.log('PASS',slug,'mock no-fill, exceptions, free retry, timing, muted interstitial and cooldown.');
 }finally{await close()}
}
async function testNoStorage(slug){
 const {page,log,close}=await open(slug,true);
 try{
   await page.addInitScript(()=>{
     Object.defineProperty(window,'localStorage',{get:()=>{throw new DOMException('Blocked','SecurityError')}});
     Object.defineProperty(window,'sessionStorage',{get:()=>{throw new DOMException('Blocked','SecurityError')}});
   });
   await page.route('https://pagead2.googlesyndication.com/**',r=>r.abort());
   await page.reload();await page.waitForSelector('[data-state=home]');
   const blocked=page.waitForEvent('requestfailed',req=>req.url().startsWith('https://pagead2.googlesyndication.com/'));
   await page.click('#play');await blocked;
   const result=await page.evaluate(()=>{
     document.querySelector('#sound').click();
     testGame.age(25);testGame.lose();document.querySelector('#play').click();
     return testGame.state
   });
   assert.equal(result,'run');assert.deepEqual(log.errors.filter(s=>!s.includes('net::ERR_FAILED')),[]);
   console.log('PASS',slug,'blocked storage and unavailable ad loader.');
 }finally{await close()}
}

try{
 for(const slug of Object.keys(games)){
   if(active.length&&!active.includes(slug))continue;
   for(const action of (process.env.BREAKS_ONLY?[testBreaks,testNoStorage]:[test,testAds,testBreaks,testNoStorage])){
     try{await action(slug)}catch(e){console.error('FAIL',slug,action.name,e);process.exitCode=1}
   }
 }
}finally{await browser.close()}

