// Run from a directory with playwright-core installed. Source is always local.
// An unmodified touch playthrough is followed by deterministic tests with an accelerated cooking clock.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(resolve('bay-check.cjs'))('playwright-core');
const game=new URL('../games/mango-bay-kitchen.html',import.meta.url);
const release=readFileSync(game,'utf8');
const key='broshere.mango-bay.1',web='https://broshere.com/games/mango-bay-kitchen.html';
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const errors=[];
const page=async(width=754,height=505,touch=false)=>{
 const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 p.setDefaultTimeout(16000);p.on('pageerror',error=>errors.push(String(error)));
 return p
};
const storage=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function realPlay(){
 const p=await page(390,844,true);
 await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
 await p.goto(game.href);
 await p.tap('#open');await p.tap('#cook');
 const c=await p.context().newCDPSession(p);
 const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1}]});
 await touch('touchStart',170,284);await touch('touchMove',173,359);await touch('touchCancel');
 assert.equal((await storage(p)).job.marks.length,0,'Cancelled swipe');
 for(let i=0;i<3;i++){
  await touch('touchStart',172,286);await touch('touchMove',172,412);await touch('touchMove',173,556);await touch('touchEnd');
  if(i<2)await p.waitForTimeout(600)
 }
 await p.waitForFunction(()=>document.querySelector('#taskName').textContent.includes('Slice'));
 assert.equal((await storage(p)).job.results[0],300);
 await p.tap('#workArea');await p.waitForTimeout(600);
 assert.equal((await storage(p)).job.marks.length,1);
 await p.reload();await p.tap('#open');
 assert.equal(await p.textContent('#portions'),'1 / 4','Resume cut count');
 await p.tap('#pauseBtn');await p.waitForSelector('#sheet[open]');await p.tap('#resume');
 await p.setViewportSize({width:844,height:390});
 await p.waitForTimeout(250);
 for(let i=0;i<3;i++){await p.tap('#action');await p.waitForTimeout(820)}
 await p.waitForSelector('[data-add="banana"]',{state:'visible'});
 await p.tap('[data-add="berry"]');assert.equal((await storage(p)).job.marks.length,0);
 for(const name of ['banana','berry','honey']){await p.tap('[data-add="'+name+'"]');await p.waitForTimeout(550)}
 await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).job?.phase==='result',key);
 let result=await storage(p);
 assert.equal(result.served,1);assert.equal(result.coins,result.job.pay);assert(result.coins>=25);
 await p.tap('#upgrade');await p.tap('[data-buy="cut"]');
 assert.equal((await storage(p)).coins,result.coins-25);
 assert.equal((await storage(p)).gear.cut,1);
 await p.reload();await p.tap('#open');await p.tap('#cook');
 const next=await storage(p);assert.equal(next.order,1);assert.equal(next.coins,result.coins-25);
 assert.equal(next.job.id,1);assert.equal(next.served,1,'No duplicate payment');
 await p.close();console.log('PASS real touch gestures, interrupted stroke, rough orders, saved cuts, orientation, purchase and payment after reload')
}

const api=`// Reuse the exact production state transitions and controls, advancing their clock by hand.
window.cafe={
 state:()=>({mode:scene.mode,ad:scene.ad,active:!playBlocked(),queued:!!frame,saved,screen:panel,info:world.stats(),gear:{...data.gear},job:job(),day:data.day,order:data.order,rush:data.rush,bestRush:data.bestRush,served:data.served,coins:data.coins,till:data.till,stars:[...data.stars],audio:audio.state(),key:work?.key,level:work?.progress,heat:work?.heat,area:work?.zone,count:work?.count}),
 run(n){for(let i=0;i<n;i++)if(!playBlocked()&&work&&runRush(1/60))stepStation(1/60)},
 photo(){measure();world.resize();world.draw()},
 key(key,down=true){window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key,bubbles:true,cancelable:true}))},
 gesture(type,x,y){
  const event=new PointerEvent(type,{pointerId:777,isPrimary:true,pointerType:'touch',clientX:x,clientY:y,button:0,bubbles:true,cancelable:true});
  $('workArea').dispatchEvent(event)
 },
 completeStation(quality=3,gesture=false,beforeAnimation=false){
   const start=work;let repeat=0;
   if(!start||playBlocked())throw Error('Cannot interact '+panel);
   const doKey=k=>{this.key(k);this.key(k,false)};
   while(work===start&&repeat++<32){
    const w=work;
    if(beforeAnimation&&w.finished>0)return;
    if(w.finished>0||w.lock>0){this.run(1+Math.ceil(60*(w.finished||w.lock)));continue}
    const x=rect.mx,y=rect.my;
    if(w.key==='cut'||w.key==='pan'){
     let n=0;while(quality!==hitQuality(w,w.ind)&&n++<240)this.run(1);
     if(n>=240)throw Error('Unreachable timing grade');
     doKey(' ')
    }else if(gesture&&['peel','press','stir'].includes(w.key)){
     this.gesture('pointerdown',x+(w.key==='stir'?68:0),y);
     if(w.key==='peel')this.gesture('pointermove',x,y+224);
     else if(w.key==='press')this.gesture('pointermove',x+w.hand*181,y);
     else for(let i=0;i<47;i++)this.gesture('pointermove',x+68*Math.cos(i*.17),y+68*Math.sin(i*.17));
     this.gesture('pointerup',x,y)
    }else if(['peel','stir','press'].includes(w.key)){
     const key=w.key==='peel'?'ArrowDown':w.key==='press'?w.hand===1?'ArrowRight':'ArrowLeft':' ';
     this.key(key);this.run(w.key==='stir'?70:50);this.key(key,false)
    }else if(w.key==='blend'){
     this.key(' ');this.run(quality===1?286:38);this.key(' ',false);
     if(!w.finished&&work===w)this.run(39)
    }else if(w.key==='pour'){
     this.key(' ');let n=0;
     if(quality===3)while(w.progress<.8&&n++<300)this.run(1);else this.run(165);
     this.key(' ',false)
    }else if(w.key==='top'){
     const item=dish().toppings[w.count];const opt=w.options.indexOf(item);
     if(quality===1)doKey(String((opt+1)%4+1));
     doKey(String(opt+1))
    }else throw Error('Unknown station')
   }
   if(start===work)throw Error('No progress at '+work.key+' '+work.count+' '+work.lock+' '+work.held+' '+document.activeElement?.id)
 },
 tap(id){$(id).click()},
 book(id){$('sheetContent').querySelector('[data-recipe="'+id+'"]').click()},
 testUpgrade(k){$('sheetContent').querySelector('[data-buy="'+k+'"]').click()},
 activity(n){breaks.start();for(let i=0;i<n;i++){breaks.start();breaks.step(60)}},
 rushOut(){
  while(scene.mode==='ticket')this.tap('cook');
  this.run(90*60+5);return this.state()
 },
 loseContext(){can.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()},
 async fallbackArt(){
  const keys=new Set([...people.map(g=>'c'+g.id),'crown']);
  for(const d of dishes)for(let i=0;i<d.steps.length;i++){
   const [key,arg='']=d.steps[i],n=actions(d,i);
   if(['cut','peel','press'].includes(key)){for(let j=0;j<=n;j++)keys.add(key+arg+j)}
   else if(['blend','pour','top'].includes(key)){for(let j=0;j<(key==='top'?n:3);j++)keys.add(key+d.id+'.'+j)}
   else keys.add(key+arg)
  }
  for(const src of [...Array.from(keys,k=>atlas[k]),...dishes.map(d=>dishArt[d.id])]){
   if(!src||!src.startsWith('data:image/webp;'))throw Error('Missing fallback image');
   const img=new Image();img.src=src;await img.decode();if(img.naturalWidth<150)throw Error('Invalid fallback width')
  }
  return keys.size+dishes.length
 },
 limitTests(){
   return {menu:dishes.length,gear:tools.map(t=>[t.key,t.benefit,[0,1,2,3].map(l=>value(t.key,l))]),rotation:Array.from({length:12},(_,i)=>dayMenu(7+i)).flat()}
 },
 allDays(count){
  let orders=[],best=0;
  if(scene.mode==='home')this.tap('open');
  for(let day=1;day<=count;day++){
   const guests=new Set();
   for(let i=0;i<3;i++){
    if(scene.mode!=='ticket')throw Error('Order missing at '+day+'/'+i);
    guests.add(job().guest);
    const name=dish().name,id=dish().id,steps=dish().steps.length,previous=data.coins;
    this.tap('cook');
    for(let j=0;j<steps;j++)this.completeStation(3,day%2===0);
    const paid=job();
    if(scene.mode!=='result'||paid.stars!==3||paid.pay+previous!==data.coins||!paid.tip)throw Error('Score '+name+JSON.stringify(paid));
    best=Math.max(best,paid.bestStreak);
    orders.push({id,name});
    this.tap('cook')
   }
   if(guests.size!==3)throw Error('Duplicate customer in a shift');
   if(scene.mode!=='shift'||!data.shiftDone||data.shiftStars!==9)throw Error('Shift failed');
   this.tap('nextDay')
  }
  return {earned:data.lifetime,served:data.served,orders,best,info:world.stats(),stars:starCount()}
 }
};
`;
function instrument(markup,noGL,ads){
 let html=markup.replace('function tick(now){','function tick(now){ frame=0;return; ')
 .replace('try{world=createWorld()}',()=>api+(noGL?'\ntry{throw Error("No WebGL")}':'\ntry{world=createWorld()}'));
 if(ads)html=html.replace('enabled:false,h5Approved:false,consentReady:false,interstitials:false','enabled:true,h5Approved:true,consentReady:true,interstitials:true');
 return html
}
async function withProbe({fallback=false,ads=false,blocked=false,multi=false}={}){
 const p=multi?await (await browser.newContext({viewport:{width:620,height:425},reducedMotion:'reduce'})).newPage():await page(620,425);
 if(multi){p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))}
 if(blocked)await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled')}})});
 await p.route('**/*',route=>{
  const url=route.request().url();
  if(url===web)return route.fulfill({contentType:'text/html',body:instrument(release,fallback,ads)});
  if(ads&&url.startsWith('https://pagead2.googlesyndication.com/')){
   return route.fulfill({contentType:'text/javascript',body:`
    const conf=window.adsbygoogle.find(x=>x.onReady);window.shown=0;
    window.adConfig=()=>{};
    window.adBreak=o=>{window.shown++;window.ad=o;if(window.testAd==='empty')o.adBreakDone({breakStatus:'noAdPreloaded'});else if(window.testAd!=='late')o.beforeAd()};
    conf.onReady();window.loaded=true;
   `})
  }
  errors.push(url);return route.abort()
 });
 await p.goto(web);await p.waitForFunction(()=>!!window.cafe);await p.evaluate(()=>document.fonts.ready);
 await p.click('#open');return p
}
const state=p=>p.evaluate(()=>cafe.state());
async function allRecipes(){
 const p=await withProbe();
 const result=await p.evaluate(()=>cafe.allDays(7));
 assert.equal(result.stars,36);assert.equal(result.served,21);assert(result.earned>750);
 assert.equal(new Set(result.orders.map(x=>x.name)).size,12);
 assert(await p.locator('#bay').evaluate(el=>el.classList.contains('sunset')));
 await p.click('#ticketBook');await p.click('#showNotes');
 assert.equal(await p.locator('.postCard.collected').count(),6);
 await p.waitForFunction(()=>[...document.querySelectorAll('.postPhoto img')].every(img=>img.naturalWidth>0));
 await p.click('#showBook');await p.click('#ok');
 await p.click('#audioBtn');await p.click('[data-switch=sunset]');await p.click('#ok');
 await p.reload();await p.click('#open');
 assert(!await p.locator('#bay').evaluate(el=>el.classList.contains('sunset')));
 await p.click('#audioBtn');await p.click('[data-switch=sunset]');await p.click('#ok');
 assert(await p.locator('#bay').evaluate(el=>el.classList.contains('sunset')));
 const control=await p.evaluate(()=>cafe.limitTests());assert.equal(control.gear.length,7);
 for(const [key,,vs] of control.gear)assert.equal(new Set(vs).size,4,key);
 for(let i=0;i<36;i+=12)assert.equal(new Set(control.rotation.slice(i,i+12)).size,12);
 const spent=await p.evaluate(()=>{
  const before=cafe.state();
  cafe.tap('upgrade');
  const keys=Object.keys(before.gear);
  for(let pass=0;pass<2;pass++)for(const k of keys)cafe.testUpgrade(k);
  const after=cafe.state();cafe.tap('ok');
  return {before:before.coins,after:after.coins,gear:after.gear,first:before.job.id}
 });
 assert(spent.after>=0&&spent.before>spent.after);
 assert(Object.values(spent.gear).every(l=>l===2));
 await p.evaluate(()=>{
   cafe.tap('ticketBook');cafe.book(11);cafe.tap('cook');
   for(let n=0;n<5;n++)cafe.completeStation(3,true);
 });
 let info=await state(p);
 assert(info.job.practice&&info.job.stars===3);
 assert.equal(info.order,0);assert.equal(info.served,22);
 await p.evaluate(()=>{cafe.tap('cook');cafe.tap('open')});
 assert.equal((await state(p)).job.id,spent.first);
 await p.evaluate(()=>{cafe.tap('pauseBtn');cafe.tap('exitHome');cafe.tap('rushBtn');cafe.tap('startRush')});
 info=await state(p);assert.equal(info.rush.time,90);
 await p.evaluate(()=>{cafe.tap('cook');cafe.completeStation(3,true);cafe.completeStation();cafe.completeStation()});
 const paid=await state(p);
 assert(paid.rush.count===1&&paid.rush.time<90);
 await p.evaluate(()=>{cafe.tap('cook');cafe.tap('cook');cafe.tap('pauseBtn');cafe.run(900)});
 assert.equal((await state(p)).rush.time,paid.rush.time);
 await p.evaluate(()=>cafe.tap('resume'));
 await p.reload();await p.click('#open');
 const resumed=await state(p);assert.equal(resumed.rush.count,1);assert.equal(resumed.job.id,1);
 info=await p.evaluate(()=>cafe.rushOut());
 assert.equal(info.mode,'shift');assert.equal(info.bestRush,1);assert.equal(info.coins,paid.coins);
 await p.evaluate(()=>{cafe.tap('nextDay');cafe.tap('open')});
 assert.equal((await state(p)).job.id,spent.first);
 const maxed=await p.evaluate(()=>{
  cafe.allDays(8);cafe.tap('upgrade');
  const keys=Object.keys(cafe.state().gear);
  for(const k of keys)cafe.testUpgrade(k);
  const coins=cafe.state().coins;
  for(const k of keys)cafe.testUpgrade(k);
  const after=cafe.state();cafe.tap('ok');
  return {gear:after.gear,coins,unchanged:coins===after.coins,served:after.served}
 });
 assert(maxed.coins>=0&&maxed.unchanged&&maxed.served===47);
 assert(Object.values(maxed.gear).every(level=>level===3));
 await p.reload();await p.click('#open');
 assert.deepEqual((await state(p)).gear,maxed.gear);
 const warm=await p.evaluate(()=>cafe.allDays(4).info);
 const repeat=await p.evaluate(()=>cafe.allDays(4).info);
 assert(warm.draws>0&&warm.draws<80&&warm.triangles>0&&warm.triangles<150000);
 assert(repeat.geometries<=warm.geometries+20&&repeat.textures<=warm.textures+1,JSON.stringify([warm,repeat]));
 console.log('PASS renderer after 23 shifts',warm,repeat);
 await p.waitForFunction(()=>cafe.state().audio.decoded);
 await p.evaluate(()=>{cafe.tap('cook');cafe.loseContext()});
 await p.waitForFunction(()=>cafe.state().info.flat);
 assert.equal((await state(p)).screen,'pause');
 await p.evaluate(()=>cafe.tap('resume'));
 assert.equal((await state(p)).mode,'work');
 await p.close();console.log('PASS all 12 recipes and 36 stars, 69 shift orders, changing menus, 21 upgrades, six postcards, sunset, free play, Lunch Rush, context loss')
}
async function realtime(){
 const p=await page(722,496);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.addInitScript(()=>{
  window.offsets=[];const old=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(this.loop)offsets.push(args[1]);return old.apply(this,args)}
 });
 const measured=release.replace('try{world=createWorld()}',()=>api+'\ntry{world=createWorld()}');
 await p.route('**/*',r=>r.request().url()===web?r.fulfill({contentType:'text/html',body:measured}):r.abort());
 await p.goto(web);await p.click('#open');await p.click('#cook');
 await p.waitForFunction(()=>cafe.state().audio.theme&&cafe.state().key==='peel'&&!cafe.state().queued);
 await p.waitForTimeout(250);assert(!(await state(p)).queued,'Idle tools should let the renderer sleep');
 await p.keyboard.down('Space');await p.waitForFunction(()=>cafe.state().count===1);await p.keyboard.up('Space');
 await p.keyboard.press('p');await p.waitForFunction(()=>cafe.state().audio.ctx==='suspended');
 assert.equal((await state(p)).audio.total,0);
 await p.keyboard.press('p');await p.waitForFunction(()=>cafe.state().audio.theme&&cafe.state().audio.ctx==='running');
 const offsets=await p.evaluate(()=>window.offsets);
 assert(offsets.at(-1)>offsets[0],'Soundtrack restarted on resume');
 await p.keyboard.press('m');await p.waitForFunction(()=>cafe.state().audio.ctx==='suspended');
 assert.equal((await state(p)).audio.total,0);
 await p.keyboard.press('m');await p.waitForFunction(()=>cafe.state().audio.theme);
 await p.keyboard.press('f');await p.waitForFunction(()=>document.fullscreenElement||document.getElementById('bay').classList.contains('max'));
 await p.keyboard.press('f');await p.waitForFunction(()=>!document.fullscreenElement&&!document.getElementById('bay').classList.contains('max'));
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 await p.waitForFunction(()=>cafe.state().audio.ctx==='suspended');
 assert.equal((await state(p)).screen,'pause');
 await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await p.click('#resume');await p.waitForFunction(()=>cafe.state().audio.theme);
 assert.equal((await state(p)).count,1);
 await p.close();console.log('PASS real-time keyboard strokes, idle rendering, soundtrack position, pause, mute, full screen and focus loss')
}
async function twoTabs(){
 const a=await withProbe({fallback:true,multi:true});
 await a.click('#cook');
 await a.evaluate(()=>cafe.completeStation(3,true));
 const second=await a.context().newPage();second.setDefaultTimeout(15000);
 second.on('pageerror',e=>errors.push(e.message));
 await second.route('**/*',r=>r.request().url()===web?r.fulfill({contentType:'text/html',body:instrument(release,true,false)}):r.abort());
 await second.goto(web);await second.click('#open');
 assert.equal((await state(second)).key,'cut');
 await second.evaluate(()=>{cafe.completeStation();cafe.completeStation()});
 const paid=await state(second);assert.equal(paid.served,1);assert(paid.coins>=25);
 await a.bringToFront();await a.waitForFunction(()=>cafe.state().screen==='sync'&&cafe.state().served===1);
 await a.click('#ok');await a.click('#open');
 const latest=await state(a);assert.equal(latest.coins,paid.coins);assert.equal(latest.mode,'result');
 await a.click('#cook');await a.click('#upgrade');await a.click('[data-buy=cut]');await a.click('#ok');
 await second.close();
 const persisted=await storage(a);assert.equal(persisted.order,1);assert.equal(persisted.coins,paid.coins-25);
 await a.click('#cook');
 // A page can lose focus before receiving a queued storage event from another tab.
 const result=await a.evaluate(k=>{
  const s=JSON.parse(localStorage.getItem(k));s.coins+=9;
  localStorage.setItem(k,JSON.stringify(s));window.dispatchEvent(new Event('blur'));
  const coins=JSON.parse(localStorage.getItem(k)).coins;
  window.dispatchEvent(new Event('focus'));return coins
 },key);
 assert.equal(result,paid.coins-16);
 await a.waitForFunction(()=>cafe.state().screen==='sync');assert.equal((await state(a)).coins,result);
 await a.context().close();console.log('PASS two open kitchens, old tab close and delayed storage notification')
}
async function closeDuringAnimation(){
 const p=await withProbe({fallback:true});await p.click('#cook');
 for(const [key,next,n] of [['peel','cut',3],['cut','top',7],['top',undefined,10]]){
  const before=await p.evaluate(()=>{cafe.completeStation(3,true,true);return cafe.state()});
  assert.equal(before.key,key);assert.equal(before.job.streak,n);assert.equal(before.coins,0);
  await p.reload();await p.click('#open');
  const after=await state(p);
  assert.equal(after.key,next);assert.equal(after.job.streak,n);
  if(key==='cut')assert.deepEqual(after.job.cuts,[3,3,3,3])
 }
 const paid=await state(p);
 assert.equal(await p.locator('#ticketBook').getAttribute('aria-label'),'Read Kai’s postcard');
 await p.click('#ticketBook');assert.equal(await p.locator('.postCard.collected').count(),1);
 assert.match(await p.locator('.postCard.collected').first().innerText(),/Banana Split/);
 await p.click('#ok');await p.click('#audioBtn');assert.equal(await p.locator('[data-switch=sunset]').count(),0);await p.click('#ok');
 assert.equal(paid.job.results.length,3);assert.equal(paid.job.stars,3);
 assert.equal(paid.served,1);assert.equal(paid.coins,paid.job.pay);assert(paid.coins>24);
 await p.reload();await p.click('#open');
 assert.equal((await state(p)).coins,paid.coins);
 await p.close();console.log('PASS closing during final peel, knife and topping animations, no repeat action or extra payout')
}
async function accessible(){
 const p=await withProbe({fallback:true,blocked:true});await p.click('#cook');
 const a=await state(p);assert(a.info.flat);assert(!a.saved);
 const total=await p.evaluate(()=>cafe.fallbackArt());
 assert.equal(total,119);console.log('PASS '+total+' fallback and recipe renders decode locally');
 const acc=await p.evaluate(()=>{
  cafe.completeStation(3,true);const start=cafe.state();
  cafe.tap('audioBtn');document.querySelector('[data-switch=calm]').click();cafe.tap('ok');
  const easy=cafe.state();cafe.completeStation(1);cafe.completeStation(1);
  const r=cafe.state();cafe.tap('cook');cafe.tap('cook');cafe.completeStation(1);cafe.completeStation(3,true);
  cafe.key(' ');cafe.run(21);cafe.key(' ',false);
  const before=cafe.state();cafe.completeStation(1);
  return {start,easy,r,before,after:cafe.state()}
 });
 assert(acc.easy.area>acc.start.area);assert(acc.r.job.pay>=24);assert.equal(acc.r.job.results[1],100);
 assert.equal(acc.before.key,'pour');assert.equal(acc.after.mode,'result');
 assert.equal(acc.after.job.results.at(-1),100);assert.match(await p.textContent('#request'),/Tip for next time/);
 await p.close();console.log('PASS blocked storage, non-WebGL mode, relaxed targets, uneven cuts, wrong toppings and spill')
}
async function simulatedAds(){
 for(const kind of ['open','empty','late']){
  const p=await withProbe({fallback:true,ads:true});
  await p.click('#cook');await p.waitForFunction(()=>window.loaded);
  await p.evaluate(kind=>{
   window.testAd=kind;cafe.activity(4);
   for(let i=0;i<3;i++)cafe.completeStation();
   cafe.tap('cook');
   for(let dish=1;dish<12;dish++){
    cafe.tap('cook');
    let n=0;while(cafe.state().mode==='work'&&n++<7)cafe.completeStation();
    cafe.tap('cook');
    if(dish%3===2)cafe.tap('nextDay');
   }
  },kind);
  assert.equal(await p.evaluate(()=>window.shown),1);
  if(kind==='open'){
   assert((await state(p)).ad);
   await p.evaluate(()=>{ad.afterAd();ad.adBreakDone();ad.afterAd()})
  }else if(kind==='late'){
   await p.waitForFunction(()=>!cafe.state().ad);
   await p.evaluate(()=>{let refused=false;try{ad.beforeAd()}catch{refused=true}if(!refused)throw Error('Stale callback accepted');ad.adBreakDone()})
  }
  const status=await state(p);
  assert.equal(status.day,5);assert.equal(status.served,12);assert.equal(status.mode,'ticket');assert(!status.ad);
  await p.close()
 }
 console.log('PASS local ad simulations for completed shifts, no fill, timeout, late and repeated callbacks')
}
try{
 const tasks={realPlay,realtime,allRecipes,closeDuringAnimation,twoTabs,accessible,simulatedAds};
 for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(tasks))await tasks[name]();
 assert.deepEqual(errors,[]);
}finally{await browser.close()}

