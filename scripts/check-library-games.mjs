// Runs in Chrome with local files only. H5 callbacks below are test doubles.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const root=path.resolve(import.meta.dirname,'..');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const targets=process.argv.slice(2);
const arcade=['cloud-putt','moonhook','copper-grove','bento-band','switchyard',
  'prism-post','reef-rally','honey-circuit','ice-freight','rune-vault'];
const pond='glowpond-one-line-puzzle';
const skyline='tower-stacking-game', sort='water-sort-puzzle';
const controls=['#help','#reset','#mute','#expand'];
const sizes=[[1280,720],[390,844],[320,568],[568,320],[480,320],[667,375],[540,720],[768,1024]];
const failures=[];

async function check(key, test, adMock=false){
  if(targets.length&&!targets.includes(key)&&!(adMock&&targets.includes('ads')))return;
  const errors=[],external=[];
  const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,
    reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(e.message));
  let mockCount=0;
  const url='https://broshere.com/games/'+key+'.html';
  const original=fs.readFileSync(path.join(root,'games',key+'.html'),'utf8');
  // Probe the decoded stream and the number of cues only in this response.
  let body=original.replace('clip=decoded;','window.clipReady=decoded.duration;clip=decoded;')
    .replace('node.start(0,start,len);','node.start(0,start,len);window.cuesPlayed=(window.cuesPlayed||0)+1;');
  if(adMock){
    // Change only this in-memory page. Do not run the real SDK or send ad requests.
    assert.match(original,/enabled:false,client:'[^']+',h5Approved:false,consentReady:false,bannerSlot:''/);
    body=body.replace('enabled:false,client:', 'enabled:true,client:')
      .replace('h5Approved:false,consentReady:false','h5Approved:true,consentReady:true')
      .replace('return {enabled,activity,canOffer,request};',`
        window.breakProbe={request,canOffer,seed(ms=30000,runs=0){
          activeMs=ms;activeSince=null;finished=runs;lastShown=0;
          sessionStorage.removeItem('broshere.h5.last');
        },get busy(){return !!pending},get shown(){return lastShown},
        expire(){pending?.expire()}};
        return {enabled,activity,canOffer,request};`);
  }
  await page.route('**/*', route=>{
    const u=route.request().url();
    if(u===url)return route.fulfill({contentType:'text/html; charset=utf-8',body});
    if(adMock&&u.startsWith('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?')){
      mockCount++;
      return route.fulfill({contentType:'text/javascript',body:`
        for(const item of window.adsbygoogle)item.onReady?.();
        window.adBreak=opts=>window.lastBreak=opts;window.mockReady=true;`});
    }
    if(!u.endsWith('/favicon.ico'))external.push(u.slice(0,90));
    return route.abort();
  });
  try{
    await page.goto(url);
    await page.bringToFront();
    await frame(page);
    assert.deepEqual(errors,[]);
    await test(page,key);
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
    assert.equal(mockCount,adMock?1:0);
    console.log('PLAY PASS',key,adMock?'mock ads':'');
  }catch(error){
    failures.push([key,adMock?'mock ads':'',error.message,errors,external]);
    console.error('FAIL',key,error.message.slice(0,340),errors.slice(0,3));
  }finally{await page.close()}
}

async function frame(p){
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
}
async function layout(p,key,selectors){
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    await frame(p);
    const out=await p.evaluate(selectors=>{
      const problems=[];
      if(document.documentElement.scrollWidth>innerWidth+1)problems.push('horizontal overflow');
      for(const selector of selectors){
        const el=document.querySelector(selector);
        if(!el){problems.push('no '+selector);continue}
        const b=el.getBoundingClientRect();
        if(b.top< -2||b.bottom>innerHeight+2||b.left< -2||b.right>innerWidth+2||b.height<5)
          problems.push(selector+' '+[b.left,b.top,b.width,b.height].map(Math.round).join(','));
        else if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)))
          problems.push(selector+' covered');
      }
      return problems;
    },selectors);
    if(out.length){
      failures.push([key,width,height,out]);
      console.error('LAYOUT',key,width,height,out.slice(0,4));
    }
  }
  await p.setViewportSize({width:1280,height:720});
  await frame(p);
}

async function audio(p,paired=false){
  const id=paired?'#sound':'#mute',attr=paired?'aria-pressed':'aria-label';
  const initial=await p.getAttribute(id,attr);
  await p.keyboard.press('m');
  assert.notEqual(await p.getAttribute(id,attr),initial,'M must toggle exactly once');
  await p.tap(id);
  assert.equal(await p.getAttribute(id,attr),initial);
  await p.waitForFunction(()=>window.clipReady>0&&window.cuesPlayed>0);
}

async function fullscreen(p){
  const on=()=>document.fullscreenElement!==null||document.body.classList.contains('focus-board');
  await p.keyboard.press('f');
  await p.waitForFunction(on);
  await frame(p);
  assert.equal(await p.evaluate(on),true);
  await p.click('#expand');
  await p.waitForFunction(()=>!document.fullscreenElement&&!document.body.classList.contains('focus-board'));
  // Also exercise the in-page fallback on browsers that deny fullscreen.
  await p.evaluate(()=>{document.documentElement.requestFullscreen=()=>Promise.reject(Error('unavailable'))});
  await p.tap('#expand');
  await p.waitForFunction(()=>document.body.classList.contains('focus-board'));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.body.classList.contains('focus-board'));
}
async function showHelp(p){
  await p.tap('#help');
  await p.waitForSelector('dialog[open]');
  await p.tap('#close');
  await p.waitForSelector('dialog[open]',{state:'detached'});
}
async function blur(p){
  await p.evaluate(()=>{window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus'))});
}
async function arcadeTest(p,key){
  const buttons=[...controls,'#board','[data-action="0"]'];
  if(key!=='bento-band')buttons.push('[data-action="1"]');
  await layout(p,key,buttons);
  await audio(p);
  await fullscreen(p);
  await showHelp(p);
  if(key==='ice-freight'||key==='cloud-putt'){
    const score=async()=>p.locator('.scores b').allTextContents();
    const before=await score();
    await p.evaluate(()=>{
      const el=document.querySelector('#board'),b=el.getBoundingClientRect();
      for(const type of ['pointerdown','pointermove','pointercancel','pointerup']){
        el.dispatchEvent(new PointerEvent(type,{pointerId:13,button:0,isPrimary:true,
          clientX:b.left+b.width*(type==='pointerdown'?.45:.79),clientY:b.top+b.height*.56}));
      }
    });
    assert.deepEqual(await score(),before,'cancelled pointer must discard the gesture');
  }
  const action=p.locator('[data-action="0"]');
  if(await action.isEnabled())await action.tap();
  if(['moonhook','switchyard','reef-rally'].includes(key)){
    const pause=p.locator('[data-action="1"]');
    await blur(p);
    assert.match(await pause.innerText(),/resume/i);
    await pause.tap();
    assert.match(await pause.innerText(),/pause/i);
  }
  await p.tap('#reset');
  await p.keyboard.press('r');
  await p.tap('#help');
  await p.click('#more');
  await p.waitForFunction(()=>location.hash==='#how-to-play'&&document.querySelector('#how-to-play').getBoundingClientRect().top<innerHeight);
}

async function pondTest(p,key){
  await layout(p,key,[...controls,'#water','#hint','#undo']);
  await audio(p);
  await fullscreen(p);
  await showHelp(p);
  await p.tap('#hint');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('z');
  assert.equal(await p.textContent('#moves'),'0');
  await p.tap('#levels');
  assert.equal(await p.locator('#list button').count(),40);
  await p.tap('#list button:first-child');
  await p.keyboard.press('m');
  const completed=await p.evaluate(()=>{
    for(let i=0;i<boards.length;i++){
      start(i);
      const directions=solve(pos(),new Set(path));
      if(!directions?.length)throw Error('No solution for pond '+(i+1));
      for(const dir of directions)move(dir);
      if(document.getElementById('win').hidden||path.length!==total)
        throw Error('Unfinished pond '+(i+1));
    }
    return records.filter(x=>x===2).length;
  });
  assert.equal(completed,40);
  await p.tap('#next');
  assert.match(await p.textContent('#count'),/40 of 40/);
}
async function pairTest(p,key){
  const tower=key===skyline;
  await layout(p,key,tower?['#play','#drop','#pause','#sound','#help']:
    ['#board','#restart','#hint','#undo','#help','#sound']);
  await audio(p,true);
  await p.click('#help');
  await p.waitForSelector('dialog[open]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog[open]',{state:'detached'});
  if(tower){
    await p.click('#drop');
    await blur(p);
    await p.waitForSelector('dialog#paused[open]');
    await p.tap('#resume');
    await p.keyboard.press('p');
    await p.tap('#restart');
    await p.waitForSelector('dialog[open]',{state:'detached'});
  }else{
    await p.click('#hint');
    const move=await p.textContent('#note');
    const target=move.match(/into bottle (\d+)/i)?.[1];
    assert.ok(target,move);
    await p.keyboard.press(String(target));
    assert.equal(await p.isEnabled('#undo'),true);
    await p.click('#undo');
    assert.equal(await p.isEnabled('#undo'),false);
  }
}

async function adsTest(p,key){
  const tower=key===skyline;
  assert.equal(await p.evaluate(()=>window.mockReady),undefined);
  if(tower){
    await p.tap('#drop');
    await p.keyboard.press('p');
  }else await p.locator('#board button').first().tap();
  await p.waitForFunction(()=>window.mockReady&&!!window.breakProbe);
  await p.evaluate(({tower})=>{
    const b=window.breakProbe,root=document.querySelector(tower?'#play':'#reef');
    let delivered=0,done=0;
    function expect(cond,msg){if(!cond)throw Error(msg)}
    function request(kind='reward'){
      window.lastBreak=null;
      b.request(kind,earned=>{done++;if(earned)delivered++});
      return window.lastBreak;
    }
    b.seed(0);
    expect(!b.canOffer()&&!request()&&done===1,'first impression limited');
    b.seed();
    expect(b.canOffer(),'eligible reward');
    let cb=request();
    expect(b.busy&&root.inert&&cb,'input must be disabled');
    b.request('reward',()=>{throw Error('duplicate request')});
    cb.adBreakDone({breakStatus:'noAdPreloaded'});
    cb.afterAd();
    expect(!b.busy&&!root.inert&&done===2&&!delivered,'no-fill cleanup');
    cb=request();
    b.expire();
    cb.beforeReward(()=>{throw Error('late placement')});
    cb.adViewed();cb.afterAd();
    expect(!b.busy&&done===3&&!delivered,'expired placement');
    cb=request();
    cb.beforeReward(()=>cb.beforeAd());
    cb.adDismissed();cb.adViewed();cb.afterAd();cb.adBreakDone();
    expect(done===4&&!delivered&&!b.canOffer(),'dismissal');
    b.seed();
    cb=request();
    cb.beforeReward(()=>cb.beforeAd());
    cb.adViewed();cb.adViewed();cb.afterAd();cb.adBreakDone();
    expect(done===5&&delivered===1&&!b.busy&&!b.canOffer()&&b.shown,'successful view');
    expect(Number(sessionStorage.getItem('broshere.h5.last'))>0,'shared session cooldown');
    const normal=tower?'start':'next';
    b.seed(250000,2);
    expect(!request(normal),'wait four runs');
    cb=request(normal);
    expect(cb?.type===normal,'natural break');
    cb.beforeAd();cb.afterAd();cb.adBreakDone();
    expect(done===7&&delivered===1,'interstitial');
    b.seed(239000,7);
    expect(!request(normal),'wait four active minutes');
    b.seed();
    cb=request();
    cb.beforeReward(()=>cb.beforeAd());
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
    cb.adViewed();cb.afterAd();
    expect(!b.busy&&!root.inert&&done===8,'teardown');
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
    expect(done===9&&delivered===1,'recover once');
    b.seed();
    window.adBreak=()=>{throw Error('offline')};
    request();
    expect(!b.busy&&!root.inert&&done===10,'offline');
  },{tower});
}
try{
  for(const key of arcade)await check(key,arcadeTest);
  await check(pond,pondTest);
  for(const key of [skyline,sort]){
    await check(key,pairTest);
    await check(key,adsTest,true);
  }
}finally{await browser.close()}
if(failures.length)throw Error(failures.length+' browser checks failed');

