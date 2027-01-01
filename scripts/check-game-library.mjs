// Check the published HTML directly. No development server or external requests required.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const root=path.resolve(import.meta.dirname,'..');
const url=file=>pathToFileURL(path.join(root,file)).href;
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const issues=[];
const shots=process.env.SAVE_REVIEW;
try {
 const page=await browser.newPage({reducedMotion:'reduce',hasTouch:true});
 page.setDefaultTimeout(7000);
 page.on('pageerror',error=>issues.push(error.message));
 page.on('requestfailed',request=>issues.push(request.url().slice(0,150)+' '+request.failure()?.errorText));
 await page.route(/^https?:/,r=>r.abort());
 async function load(file){
   await page.goto(url(file));
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+' has horizontal scrolling');
 }
 async function picture(name){
   if(shots)await page.screenshot({type:'jpeg',quality:90,path:name+'.jpg'});
 }
 async function images(selector){
   return page.locator(selector).evaluateAll(async els=>{
     for(const el of els)el.loading='eager';
     await Promise.all(els.map(i=>i.decode()));
     return els.map(el=>[el.naturalWidth,el.naturalHeight]);
   });
 }
 await load('games/gameindex.html');
 await images('#gameGrid img');
 const games=await page.locator('#gameGrid .app-card').evaluateAll(nodes=>nodes.map(el=>({
    title:el.querySelector('h2').textContent.split('·')[0].trim(),url:el.href,
    genre:el.dataset.genre,three:el.hasAttribute('data-3d'),escape:el.hasAttribute('data-escape')
 })));
 assert(games.length>0);
 const groups=await page.locator('#filters button').evaluateAll(nodes=>nodes.map(el=>el.dataset.group));
 const gameMap=new Map(games.map(g=>[g.url,g.title]));
 assert.equal(gameMap.size,games.length);
 for(const [width,height] of [[1180,950],[390,844],[320,568],[844,390],[768,1024]]){
   await page.setViewportSize({width,height});
   await load('index.html');
   const apps=await page.locator('#appGrid .app-card').count();
   assert.equal(await page.textContent('#appCount'),apps+' apps');
   assert.equal(await page.locator('#tools').count(),1);
   assert(gameMap.has(await page.locator('#dailyGame').evaluate(el=>el.href)));
   await images('#dailyImage');
   await picture('start-'+width);
   await load('games/gameindex.html');
   // Decode lazy covers before filtering or navigating away, including on mobile.
   assert((await images('#gameGrid img')).every(([w,h])=>w===1280&&h===720));
   await picture('games-'+width);
   for(const group of groups){
     const count=games.filter(game=>group==='all'||group==='3d'&&game.three||group==='escape'&&game.escape||game.genre===group).length;
     await page.click('[data-group="'+group+'"]');
     assert.equal(await page.locator('#gameGrid .app-card:visible').count(),count);
     assert.equal(parseInt(await page.textContent('#gameCount')),count);
   }
   await page.fill('#gameSearch','car');
   assert(await page.isVisible('#noResults'));
   await page.click('#resetFilters');
   for(const [term,title] of [['farming simulator','Bearbend Farm'],['harvest crops','Bearbend Farm'],['ant colony','Underleaf'],['dig tunnels','Underleaf'],['open world','Underleaf'],['cooking','Mango Bay Kitchen'],['mixer','Mango Bay Kitchen'],['escape room','The Last Hour'],['puffin','Stormglass House'],['space station','Last Orbit'],['FISH','Reef Crown'],['snow ball','Powder Break'],['car drive','Coast Shift'],['golf','Cloud Putt'],['word','Word Fall'],['bubblegum nomatch',null]]){
     await page.fill('#gameSearch',term);
     const visible=await page.locator('#gameGrid .app-card:visible h2').allTextContents();
     if(title)assert(visible.some(text=>text.includes(title)),term+' should find '+title);
     else assert.equal(visible.length,0);
   }
   await page.click('#resetFilters');
   assert.equal(await page.locator('#gameGrid .app-card:visible').count(),games.length);
   await load('guides/index.html');
   assert.equal(await page.locator('.guide-game').count(),games.length);
   await images('.guide-game img');
   await picture('guides-'+width);
   if(width===320||width===1180){
     for(const guide of ['ball-runner','cozy-fit','drift-hop','dune-runner','word-fall']){
       await load('guides/'+guide+'.html');
       assert.deepEqual(await images('.play-example img'),[[1280,720]]);
     }
     for(const file of ['privacy','terms','about','contact','game-terms'])await load(file+'.html');
   }
   console.log('PASS layout, search, filters and guides at '+width+' × '+height);
 }
 // Exercise one complete collection of daily challenges and the India date boundary.
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
   window.testNow=Date.UTC(2026,11,26,18,29,59);
   Date.now=()=>window.testNow;
 });
 await load('index.html');
 assert.match((await page.textContent('#dailyDate')).toLowerCase(),/^26 dec/);
 const seen=new Set();
 for(let i=0;i<games.length;i++){
   await page.evaluate(i=>{
     window.testNow=Date.UTC(2026,11,26+i,18,30);
     window.dispatchEvent(new Event('pageshow'));
   },i);
   if(i===0)assert.match((await page.textContent('#dailyDate')).toLowerCase(),/^27 dec/);
   const dest=await page.locator('#dailyGame').evaluate(el=>el.href);
   assert.equal(await page.textContent('#dailyName'),gameMap.get(dest),dest);
   assert((await page.textContent('#dailyTask')).trim().length>0);
   const [[w,h]]=await images('#dailyImage');
   assert.equal(w/h,16/9);
   seen.add(dest);
 }
 assert.equal(seen.size,games.length);
 assert.deepEqual(issues,[]);
 console.log('PASS '+seen.size+' different daily challenges with local covers and working game links.');
 // Test the homepage and the library on one simulated HTTPS origin.
 await page.route('https://broshere.com/**',async r=>{
   const url=new URL(r.request().url());
   const file=path.join(root,decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
   if(!file.startsWith(root+path.sep))return r.abort();
   await r.fulfill({path:file})
 });
 const hub='https://broshere.com/games/gameindex.html';
 await page.goto(hub);
 await images('#gameGrid img');
 await page.evaluate(()=>{
   localStorage.setItem('broshere.bearbend.1',JSON.stringify({v:1,started:true,day:71,cash:53}));
   localStorage.setItem('broshere.underleaf.1',JSON.stringify({v:1,started:true,taken:0x8000005}));
   localStorage.setItem('broshere.mango-bay.1',JSON.stringify({day:2,served:3,job:{phase:'work'}}));
   localStorage.setItem('broshere.escape.hour.1', JSON.stringify({version:1,started:true,complete:false,seconds:144}));
   localStorage.setItem('broshere.escape.house.1',JSON.stringify({version:1,started:true,complete:true,best:699}));
   localStorage.setItem('broshere.escape.orbit.1','{invalid')
 });
 for(const link of ['https://broshere.com/',hub]){
   await page.goto(link);
   await images('#gameGrid img');
   assert.match(await page.locator('[data-farm] .card-cta').innerText(),/Continue · Summer 1, Year 2/);
   assert.match(await page.locator('[data-kitchen] .card-cta').innerText(),/Continue · Day 2/);
   assert.match(await page.locator('[data-underleaf] .card-cta').innerText(),/Continue · 3\/28 flags/);
   const cards=page.locator('.app-card[data-escape]');
   for(const node of await cards.all()){
     const id=await node.getAttribute('data-escape');
     const label=await node.locator('.card-cta').innerText();
     if(id==='hour')assert.match(label,/Continue · 2:24/);
     if(id==='house')assert.match(label,/Play again · Best 11:39/);
     if(id==='orbit')assert.match(label,/Play Last Orbit/)
   }
   if(link===hub)assert.equal(await cards.count(),3);
 }
 for(const [save,pattern] of [
   [{v:1,started:true,day:56,cash:0},/Continue · Winter 14, Year 1/],
   [{v:1,started:true,day:57,cash:3},/Continue · Spring 1, Year 2/],
   [{v:1,started:true,day:0,cash:3},/Play Bearbend Farm/],
   [{v:1,started:false,day:1,cash:12},/Play Bearbend Farm/],
   [null,/Play Bearbend Farm/]
 ]){
   await page.evaluate(save=>{
     const key='broshere.bearbend.1';
     localStorage.setItem(key,save?JSON.stringify(save):'{damaged');
     window.dispatchEvent(new StorageEvent('storage',{key}))
   },save);
   assert.match(await page.locator('[data-farm] .card-cta').innerText(),pattern);
 }
 for(const [save,pattern] of [
   [{v:1,started:true,taken:268435455},/Explore your kingdom/],
   [{v:1,started:true,taken:268435456},/Play Underleaf/],
   [null,/Play Underleaf/]
 ]){
   await page.evaluate(save=>{
     const key='broshere.underleaf.1';
     localStorage.setItem(key,save?JSON.stringify(save):'{damaged');
     window.dispatchEvent(new StorageEvent('storage',{key}))
   },save);
   assert.match(await page.locator('[data-underleaf] .card-cta').innerText(),pattern);
 }
 for(const [save,pattern] of [
   [{day:2,rush:{over:false}},/Continue Lunch Rush/],
   [{day:7,shiftDone:true},/View day 7 report/],
   [{day:1,job:{phase:'result'}},/View earnings/],
   [{day:1,job:null},/Play Mango Bay Kitchen/],
   [null,/Play Mango Bay Kitchen/]
 ]){
   await page.evaluate(save=>{
     const key='broshere.mango-bay.1';
     localStorage.setItem(key,save?JSON.stringify(save):'{damaged');
     window.dispatchEvent(new StorageEvent('storage',{key}))
   },save);
   assert.match(await page.locator('[data-kitchen] .card-cta').innerText(),pattern);
 }
 await page.evaluate(()=>{localStorage.clear();window.dispatchEvent(new StorageEvent('storage'))});
 assert.equal(await page.locator('[data-progress=saved],[data-progress=escaped]').count(),0);
 assert.deepEqual(issues,[]);
 console.log('PASS save labels across pages, unreadable records and cleared progress.');

} finally {await browser.close()}

