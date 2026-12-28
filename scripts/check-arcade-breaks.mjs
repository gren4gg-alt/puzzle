// Exercise each prepared browser transition under an intercepted HTTPS origin.
// The application scripts use fake clocks and locally fulfilled callbacks during this test only.
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const folder=path.resolve(import.meta.dirname,'../games');
const files=fs.readdirSync(folder).filter(f=>f.endsWith('.html')&&fs.readFileSync(path.join(folder,f),'utf8').includes('function prepareRoundBreak('));
assert(files.length>=11);
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
try{
 for(const file of files){
   const pond=file.startsWith('glowpond');
   const page=await browser.newPage({viewport:{width:1170,height:900},reducedMotion:'reduce'});
   const errors=[],unexpected=[];
   let ads=0;
   page.setDefaultTimeout(11000);
   page.on('pageerror',e=>errors.push(e.message));
   const url='https://broshere.com/games/'+file;
   const original=fs.readFileSync(path.join(folder,file),'utf8');
   assert(original.includes('enabled:false, h5Approved:false, consentReady:false'));
   assert(original.includes('interstitials:false'));
   const marker=original.lastIndexOf(pond?'</script>':'})();');
   assert(marker>0);
   const test=`
     window.timeForBreak=0;
     window.roundTest={
       mark(seconds=61){
         roundBreak.input();timeForBreak+=seconds*1000;
         ${pond?"finish()":"finish('Finished','Next round','Next',()=>reset())"}
       },
       get pending(){return roundBreak.busy()},
       get visible(){return !document.getElementById('${pond?'win':'result'}').hidden}
     };
   `;
   let body=original.slice(0,marker)+test+original.slice(marker);
   body=body.replace('enabled:false, h5Approved:false, consentReady:false','enabled:true, h5Approved:true, consentReady:true')
     .replace('interstitials:false','interstitials:true')
     .replace(/function prepareRoundBreak\([\s\S]+?\n\}/,s=>s.replaceAll('performance.now()','window.timeForBreak'));
   await page.route('**/*',r=>{
     const target=r.request().url();
     if(target===url)return r.fulfill({body,contentType:'text/html'});
     if(target.startsWith('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=')){
       ads++;
       return r.fulfill({contentType:'text/javascript',body:`
          window.placements=[];
          for(const item of window.adsbygoogle)item.onReady?.();
          window.adConfig=()=>{};
          window.adBreak=o=>{
            placements.push(o);
            if(window.mockFailure)throw Error('Mock unavailable');
            if(window.mockNoAd)o.adBreakDone({breakStatus:'noAdAvailable'});
          };`})
     }
     unexpected.push(target);return r.abort()
   });
   try{
     await page.goto(url);await page.waitForFunction(()=>!!window.roundTest);
     assert.equal(ads,0,'No SDK without play');
     const complete=async (s=61)=>{
       await page.evaluate(s=>roundTest.mark(s),s);
       await page.click('#next');
     };
     const count=()=>page.evaluate(()=>window.placements?.length||0);
     await complete();await page.waitForFunction(()=>Array.isArray(window.placements));
     for(let i=0;i<2;i++)await complete();
     assert.equal(await count(),0,file+' waits for four rounds');
     await complete(1);
     assert.equal(await count(),0,file+' waits for four minutes');
     await complete();assert.equal(await count(),1,file+' eligible after sufficient activity');
     assert.equal(await page.evaluate(()=>roundTest.pending&&document.querySelector('main').inert),true);
     const frozen=await page.evaluate(()=>{
       placements[0].beforeAd();
       window.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true}));
       return roundTest.visible&&roundTest.pending
     });
     assert(frozen,'Keep results safe while an ad is open');
     await page.evaluate(()=>{placements[0].afterAd();placements[0].adBreakDone({});placements[0].afterAd()});
     assert(await page.evaluate(()=>!roundTest.pending&&!roundTest.visible&&!document.querySelector('main').inert));
     for(let i=0;i<4;i++)await complete();
     assert.equal(await count(),1,file+' shared cooldown');
     await page.evaluate(()=>{const base=Date.now();Date.now=()=>base+320000;window.mockNoAd=true});
     await complete();assert.equal(await count(),2);
     assert(await page.evaluate(()=>!roundTest.visible&&!roundTest.pending));
     if(pond||file==='cloud-putt.html'){
       await page.evaluate(()=>{window.mockNoAd=false;window.mockFailure=true});
       for(let i=0;i<4;i++)await complete();
       assert.equal(await count(),3);
       assert(await page.evaluate(()=>!roundTest.visible&&!roundTest.pending));
       await page.evaluate(()=>{window.mockFailure=false});
       for(let i=0;i<4;i++)await complete();
       assert.equal(await count(),4);
       await page.waitForFunction(()=>!roundTest.pending);
       assert(await page.evaluate(()=>{
         try{placements[3].beforeAd();return false}catch{}
         placements[3].afterAd();return !roundTest.visible
       }));
       for(let i=0;i<4;i++)await complete();
       assert.equal(await count(),5);
       assert(await page.evaluate(()=>{
         window.dispatchEvent(new Event('blur'));
         placements[4].adBreakDone({});
         return !roundTest.pending&&roundTest.visible&&!document.querySelector('main').inert
       }))
     }
     assert.equal(ads,1,'Only one SDK initialization');
     assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
     console.log('PASS',file,'simulated transitions')
   }catch(e){console.error(file,errors,unexpected);throw e}finally{await page.close()}
 }
}finally{await browser.close()}
