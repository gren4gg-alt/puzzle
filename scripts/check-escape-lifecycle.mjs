// Chrome lifecycle tests. The harness intercepts all network activity, including the opt-in ad test.
// No production testing hooks or live requests are used.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const root=path.resolve(import.meta.dirname,'..');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const files={hour:'escape-room-the-last-hour',house:'stormglass-house-escape',orbit:'last-orbit-space-station-escape'};
const read=k=>fs.readFileSync(path.join(root,'games',files[k]+'.html'),'utf8');
const source=k=>'https://broshere.com/games/'+files[k]+'.html';
function insert(s,from,to){
 assert(s.includes(from),'Missing test target '+from);
 return s.replace(from,()=>to)
}
async function test(k,ad=false){
 const p=await browser.newPage({viewport:{width:960,height:625}});
 p.setDefaultTimeout(18000);
 const errors=[],requests=[],attempts=[];
 p.on('pageerror',e=>errors.push(e.stack?.slice(0,390)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
 let s=insert(read(k),'const renderer=new T.WebGLRenderer','const renderer=window.testRenderer=new T.WebGLRenderer');
 s=insert(s,'chapter.furnish(room.id,kit);','window.roomBuilds=(window.roomBuilds||0)+1;chapter.furnish(room.id,kit);');
 s=insert(s,'loadGame();',`window.harness={
   read:()=>({mode,heldMode,position:gameView?.position(),age:data.seconds,clips:!!readyClip,bed:!!bed,voices:voices.size,audio:audio?.state,
     stageInert:stage.inert,active:!!activeBreak,muted:!soundOn,covered:document.hidden,loaded:adLoaded,ready:adReady,savedOK,
     bounds:!readyClip?false:Object.values(clips).every(([t,d])=>t>=0&&d>0&&t+d<=readyClip.duration),
     points:bed?[bed.loopStart,bed.loopEnd,readyClip.duration]:null,
     builds:window.roomBuilds,renderer:{...window.testRenderer.info.render,...window.testRenderer.info.memory}}),
   win:seconds=>{data.seconds=seconds;winGame()},
   moveTo:id=>changeRoom(id),
   spawnHidden:()=>{rest();rest()},
   resume:()=>{wake();wake()}
 };loadGame();`);
 if(ad)s=insert(s,'enabled:false, h5Approved:false, consentReady:false','enabled:true, h5Approved:true, consentReady:true');
 await p.route('**/*',async r=>{
   const url=r.request().url();
   if(url===source(k))return r.fulfill({contentType:'text/html',body:s});
   if(ad&&url.startsWith('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?')){
     attempts.push('mock');
     return r.fulfill({contentType:'application/javascript',body:`
       window.mockBreaks=[];
       const intercept=o=>{
        if(o.onReady)o.onReady();
        if(o.type){
          window.mockBreaks.push(o);
          if(window.mockMode==='no-fill')o.adBreakDone({breakStatus:'noAdAvailable'});
          if(window.mockMode==='error')throw Error('Simulated refusal');
          if(window.mockMode==='success')o.beforeAd()
        }
       };
       window.adsbygoogle.forEach(intercept);
       window.adConfig=window.adBreak=intercept;`})
   }
   requests.push(url.slice(0,150));return r.abort()
 });
 const probe=()=>p.evaluate(()=>harness.read());
 const wait=fn=>p.waitForFunction(fn);
 const click=s=>p.locator(s).click();
 const play=()=>click('#play');
 const screenshot=async n=>{if(process.env.SHOTS)await p.screenshot({path:'qa-'+k+'-'+n+'.jpg',quality:88})};
 try{
 await p.goto(source(k));await p.waitForSelector('#play:enabled');
 assert.equal(await p.locator('.flat-mode').count(),0);
 await play();await wait(()=>harness.read().bed&&harness.read().audio==='running');
 const first=await probe();
 assert.ok(first.bounds);assert.ok(first.points[0]>=0&&first.points[1]>first.points[0]&&first.points[1]<=first.points[2]);
 assert.equal(first.builds,1,'Opening a game should reuse its furnished room');
 if(!ad){
  assert.equal(first.loaded,false);
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(x=>Math.abs(harness.read().position[0]-x)>.1,first.position[0]);await p.keyboard.up('ArrowRight');
  const marker={hour:'bench',house:'letters',orbit:'log'}[k];
  await click('#look');await click('.pin[data-spot="'+marker+'"] span');
  await p.waitForSelector('#inspect[open]');
  const state=await probe();
  assert.ok(Math.hypot(...state.position.map((v,i)=>v-first.position[i]))>1,'Walking changed position');
  await p.keyboard.press('n');await p.waitForSelector('#overlay[open]');
  await p.keyboard.press('Escape');await p.waitForSelector('#overlay',{state:'hidden'});
  await p.keyboard.press('Escape');await p.waitForSelector('#inspect',{state:'hidden'});
  await p.keyboard.press('e');await p.waitForSelector('#inspect[open]');await click('#exitInspect');
  await p.keyboard.press('p');await wait(()=>harness.read().audio==='suspended');
  const paused=await probe();assert.ok(!paused.bed&&!paused.voices);
  await p.waitForTimeout(240);assert.equal((await probe()).age,paused.age);
  await p.keyboard.press('p');await wait(()=>harness.read().bed);
  await click('#sound');await wait(()=>harness.read().audio==='suspended');
  assert.equal((await probe()).voices,0);await click('#sound');await wait(()=>harness.read().bed);
  // Force changes in the same task while resume and suspend are pending.
  await p.evaluate(()=>{for(let n=0;n<7;n++)document.getElementById('sound').click()});
  await wait(()=>harness.read().audio==='suspended'&&harness.read().muted&&!harness.read().bed);
  await p.waitForTimeout(160);assert.equal((await probe()).audio,'suspended');
  await click('#sound');await wait(()=>harness.read().audio==='running'&&harness.read().bed);
  await p.evaluate(()=>harness.spawnHidden());await wait(()=>harness.read().audio==='suspended');
  await p.evaluate(()=>harness.resume());assert.equal((await probe()).heldMode,'pause');
  await p.keyboard.press('p');await wait(()=>harness.read().audio==='running');
  await p.keyboard.press('f');await p.waitForSelector('#full[aria-pressed=true]');
  await p.keyboard.press('f');await p.waitForSelector('#full[aria-pressed=false]');
  await click('#look');
  await screenshot('motion');
  const here=(await probe()).renderer;
  console.log(k,'motion, notes, audio, pause, fullscreen',here.calls,'draws',here.triangles,'triangles',here.textures,'textures');
  // Check that controlled room replacements release the previous models and textures.
  const move=id=>p.evaluate(async r=>{
    harness.moveTo(r);
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const {geometries,textures}=harness.read().renderer;return [geometries,textures]
  },id);
  const rooms=k==='house'?['kitchen','glass','library','attic','dock','hall']:k==='orbit'?['garden','relay','dock','bay']:[];
  if(rooms.length){
    const rounds=[];
    for(let i=0;i<3;i++){
      const series=[];
      for(const id of rooms)series.push(await move(id));
      rounds.push(series)
    }
    assert.deepEqual(rounds[2],rounds[1],'GPU resource counts should stabilize on repeated visits');
    console.log(k,'stable object and texture counts after',3*rooms.length,'room changes')
  }
  if(k==='hour'){
    await p.evaluate(()=>{const ext=testRenderer.getContext().getExtension('WEBGL_lose_context');if(ext){window.restoreGL=()=>ext.restoreContext();ext.loseContext()}});
    if(await p.evaluate(()=>!!window.restoreGL)){
      await wait(()=>harness.read().heldMode==='pause');
      await p.evaluate(()=>window.restoreGL());
      await wait(()=>!testRenderer.getContext().isContextLost());
      await p.keyboard.press('p');await wait(()=>harness.read().bed);await p.keyboard.press('l');await p.waitForSelector('#overlay[open]');
      await click('#exitOverlay');console.log('Context loss paused play and recovered')
    }
  }
 }else{
   await wait(()=>harness.read().ready);
   const request=async (sec,stage)=>{
     await p.evaluate(([n,mode])=>{window.mockMode=mode;harness.win(n)},[sec,stage]);
     await click('#again')
   };
   for(let i=0;i<4;i++)await request(10,'success');
   assert.equal(await p.evaluate(()=>mockBreaks.length),0,'Short sessions must never trigger an ad');
   await request(207,'success');
   assert.equal(await p.evaluate(()=>mockBreaks.length),1);
   const started=await probe();
   assert.ok(started.stageInert&&started.active&&!started.bed&&!started.voices);
   await p.evaluate(()=>{mockBreaks[0].afterAd();mockBreaks[0].adBreakDone({breakStatus:'viewed'});mockBreaks[0].afterAd()});
   await wait(()=>harness.read().mode==='play'&&harness.read().bed);
   for(let i=0;i<4;i++)await request(70,'success');
   assert.equal(await p.evaluate(()=>mockBreaks.length),1,'Honor cooldown');
   await p.evaluate(()=>{window.originalNow=Date.now;Date.now=()=>originalNow()+310000});
   await request(90,'no-fill');assert.equal((await probe()).mode,'play');
   for(let i=0;i<4;i++)await request(67,'error');
   assert.equal((await probe()).mode,'play');
   for(let i=0;i<4;i++)await request(70,'timeout');
   await wait(()=>!harness.read().active&&harness.read().mode==='play');
   assert.equal(await p.evaluate(()=>mockBreaks.length),4);
   assert.equal(attempts.length,1);
   console.log('Mock only. Passed cooldown, no fill, error, timeout and duplicate ad callbacks')
 }
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 }finally{if(errors.length)console.log(errors);await p.close()}
}
try{
 const list=process.argv.length>2?process.argv.slice(2):[...Object.keys(files),'ads'];
 for(const k of list)await test(k==='ads'?'hour':k,k==='ads')
} finally {await browser.close()}
