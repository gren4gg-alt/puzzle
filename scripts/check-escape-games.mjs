// Run with Node 22+ from a directory with playwright-core and Chrome installed.
// These tests play the release HTML offline. Only the separate ad simulation uses a mock HTTPS origin.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const root=path.resolve(import.meta.dirname,'..');
const files={hour:'escape-room-the-last-hour',house:'stormglass-house-escape',orbit:'last-orbit-space-station-escape'};
const source=k=>path.join(root,'games',files[k]+'.html');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
let current;
async function play(key,size='desktop',fallback=false){
 const phone=size==='touch', small=size==='compact';
 const p=current=await browser.newPage({viewport:phone?{width:390,height:844}:small?{width:568,height:320}:{width:1280,height:720},isMobile:phone||small,hasTouch:phone||small,reducedMotion:'reduce'});
 const errors=[],external=[];
 const label=[key,size,fallback?'list':'3D'].join(' ');
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{errors.push(e.message.slice(0,260));console.error(e.stack?.slice(0,500))});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url().slice(0,180))});
 await p.route(/^https?:/,r=>r.abort());
 if(fallback)await p.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   if(type.startsWith('webgl'))return null;
   return get.call(this,type,...args)
  }
 });
 await p.goto(pathToFileURL(source(key)).href);
 const loc=s=>p.locator(s),txt=s=>loc(s).innerText();
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:`qa-${key}-${size}-${n}.jpg`,quality:86})};
 const click=async target=>{
    const el=typeof target==='string'?loc(target):target;
    await (phone||small?el.tap():el.click());
    assert.deepEqual(errors,[],label+' runtime errors')
 };
 const word=(area,name)=>click(loc(area).getByRole('button',{name,exact:typeof name==='string'}));
 const act=name=>word('#inspect',name);
 const keypress=k=>p.keyboard.press(k);
 const storage=()=>p.evaluate(k=>JSON.parse(localStorage.getItem('broshere.escape.'+k+'.1')),key);
 const close=async()=>{if(await loc('#inspect').isVisible())await click('#exitInspect')};
 const spot=async(id,room)=>{
   await close();
   if(fallback)await click(`.fallback-board [data-spot="${id}"]`);
   else await click(`.pin[data-spot="${id}"]`);
   if(room)await p.waitForFunction(r=>document.getElementById('roomName').textContent===r,room);
   else await p.waitForSelector('#inspect[open]')
 };
 const set=async(data,args)=>{for(const n of args)await click(`#art [data-${data}="${n}"]`)};
 const hr=(...args)=>set('hr',args);
 const lo=(...args)=>set('lo',args);
 const seq=async names=>{for(const name of names.split(' '))await word('#art .choices',name)};
 const dial=async number=>{
   await act('Check');assert.ok((await txt('#feedback')).length,'Wrong code must give feedback');
   for(const [i,n] of [...number].entries()){
     const group=loc('.dial').nth(i);
     for(let j=0;j<10&&await group.locator('b').innerText()!==n;j++)await click(group.locator('button').first());
     assert.equal(await group.locator('b').innerText(),n)
   }
   await act('Check')
 };
 const visit=async(id,name)=>{await spot(id);if(name)await act(name);await close()};
 const resume=async()=>{
   const before=await storage();
   await p.reload();await p.waitForSelector('#play:enabled');
   assert.match(await txt('#play'),/Continue/);
   await click('#play');
   const saved=await storage();
   for(const name of ['notes','flags','room','items','hints','visited','position'])assert.deepEqual(saved[name],before[name],'Preserve '+name);
 };
 await p.waitForSelector('#play:enabled');
 assert.equal(await loc('.flat-mode').count(),fallback?1:0,label);
 await click('#instructions');await click('#exitOverlay');
 await click('#play');
 if(!fallback){
  await click('#look');await shot('look');
  const collisions=await p.evaluate(()=>{
   const labels=[...document.querySelectorAll('.pin span')].map(el=>el.getBoundingClientRect());
   return labels.filter((r,i)=>labels.some((s,j)=>i!==j&&s.left<r.right&&s.top<r.bottom&&r.left<s.right&&r.top<s.bottom)).length
  });
  assert.equal(collisions,0,label+' overlapping labels');
  await click('#look');await click('#zoomIn');await p.waitForSelector('#zoomOut:enabled');await click('#zoomOut');await p.waitForSelector('#zoomOut:disabled')
 }
 await click('#help');await word('#overlay','First hint');await click('#exitOverlay');
 assert.equal((await storage()).hints,1);
 await click('#sound');await click('#sound');
 await keypress('p');assert.equal(await txt('#overlayTitle'),'Paused');
 await word('#overlay','Restart');await word('#overlay','Keep playing');await word('#overlay','Resume');
 await keypress('i');await keypress('Escape');
 await click('#places');await click('#exitOverlay');
 console.log(label,'interface ready');
 if(key==='hour'){
  await visit('bench','Take the polished lens');
  await spot('window');await hr(0,1);await click('#pinNotes');await click('#exitOverlay');
  await hr(2,3);await shot('stars');await act('Record the etchings');
  await spot('bells');await seq('Cup Cup Cup Cup');assert.ok(await txt('#feedback'));
  await act('Clear');await seq('Sail Kite Crown Cup');await close();await resume();
  await spot('planet');await hr('reset',0,0,1,1,1,2);await shot('orrery');await act('Test alignment');
  await spot('case');await dial('463');
  await spot('bench');await hr('reset',0,2,1,3,2,3);await shot('gears');await act('Test the gears');
  await spot('tower');await act('Install movement and weight');
  await hr('reset',-60,-60,-60,-60,5,5,5,5,5);await shot('clock');await act('Start the pendulum');
  await spot('door');await hr(0);await act('Try selected key');assert.ok(await txt('#feedback'));
  await hr(4);await act('Try selected key');await act(/Step outside/i)
 }

 if(key==='house'){
   await visit('letters');await spot('toKitchen','Kitchen');await spot('mosaic');
   await click('[data-peek]');await shot('painting');await click('[data-peek]');await click('[data-digits]');
   const nums=await loc('#art [data-tile] span').allTextContents();
   assert.equal(nums.length,12);
   for(let i=0;i<12;i++){
     const j=nums.indexOf(String(i+1));
     if(j===i)continue;
     await set('tile',[i,j]);[nums[i],nums[j]]=[nums[j],nums[i]]
   }
   await click('[data-try]');await visit('rack','Take lens');await visit('tin','Take sprats');
   await spot('fromKitchen','Hall');await visit('pip','Give Pip the sprats');
   await spot('power');await act('Fit power cell');
   await set('lamp',[2,6,7,10,11,12,14,15,16,17,18,19,21,22,23]);await shot('power');await click('[data-try]');
   await spot('toLibrary','Library');await spot('stamps');await seq('Anchor Shell Star Gull');await visit('herbs');await resume();
   await spot('fromLibrary','Hall');await spot('toKitchen','Kitchen');await spot('toGlass','Glasshouse');
   await visit('plants');await spot('seedSafe');await dial('3794');await spot('fromGlass','Kitchen');await spot('fromKitchen','Hall');
   await spot('toAttic');await act('Unlock gate');await spot('projector');await act('Fit lens');
   await set('mirror',[0,3,4,5]);await shot('mirrors');await click('[data-try]');await visit('screen','Copy chart');
   await spot('fromAttic','Hall');await spot('toBoat','Boathouse');await spot('winch');await act('Fit winch handle');
   await set('peg',[0,2,0,1,2,1,0,2,1,0,1,2,0,2]);await shot('reels');await click('[data-try]');
   await spot('skiff');await set('course',[1,2,0]);await act('Sail to Lantern Cove')
 }
 if(key==='orbit'){
   await visit('log');await spot('locker');await dial('862');await visit('rack','Take badge');
   await spot('bus');await act('Fit service fuse');await lo('reset');
   for(const [i,n] of [...'112032131011'].entries())await set('tile',Array(+n).fill(i));
   await shot('wiring');await lo('test');await spot('toGarden','Air Garden');
   await visit('beds');await visit('grille','Use socket wrench');await visit('blooms','Keep the seeds');
   await spot('valves');await lo('reset','big','toSmall','ventSmall','toSmall','big','toSmall','ventSmall');await shot('valves');await lo('test');
   await close();await resume();await spot('toRelay','Relay Deck');await visit('dish','Insert radio crystal');
   await spot('tuner');await lo('reset','inc0','inc1','inc1','dec2');await shot('tuner');await lo('test');
   await spot('kite');await act('Show crew badge');await seq('Bolt Leaf Star Leaf Bolt Moon');
   await spot('toDock','Launch Dock');
   await visit('port','Connect cylinder');await visit('keyway','Turn pilot key');await spot('plot');
   await set('way',[21,22,17,16,11,6,7,8,9,4]);await shot('route');await lo('test');
   await visit('board','Invite Kite aboard');await spot('pod');await act('Launch escape pod')
 }
 await p.waitForSelector('#victory:visible');await shot('win');
 const done=await storage();
 assert.ok(done.complete&&done.best>0&&done.escapes===1,'Victory and best time');
 assert.equal(done.visited.length,{hour:1,house:6,orbit:4}[key]);
 assert.equal(done.hints,1);
 console.log(label,'escaped',done.notes.length,'notes',done.visited.length,'rooms');
 await click('#again');await p.waitForSelector('[data-mode=play]');
 const fresh=await storage();assert.equal(fresh.best,done.best);
 assert.ok(!fresh.items.length&&!fresh.notes.length&&!fresh.complete&&!fresh.hints);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await p.close()
}
try{
 const keys=process.argv.length>2?process.argv.slice(2):Object.keys(files);
 for(const k of keys)await play(k,process.env.SIZE||'desktop',!!process.env.LIST);
} catch(e){
 if(current&&!current.isClosed()){
   console.log(await current.evaluate(()=>[...document.querySelectorAll('#stage button,#inspectTitle,#inspectBody,#goal,#feedback,#roomName')].filter(el=>el.offsetWidth).map(el=>el.innerText?.trim().slice(0,66)).filter(Boolean)));
   if(process.env.SHOTS)await current.screenshot({path:'oops.jpg',quality:87})
 }
 console.error(e.stack?.slice(0,550));process.exitCode=1
}finally{await browser.close()}
