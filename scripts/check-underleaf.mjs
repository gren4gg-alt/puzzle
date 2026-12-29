// Local-only browser QA. Runtime hooks and shortcuts exist only in the second test page.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(resolve('package.json'))('playwright-core');
const html=readFileSync(new URL('../games/underleaf-ant-simulator.html',import.meta.url),'utf8').replaceAll('\r\n','\n');
const channel=process.env.CHROME_CHANNEL||'chrome';
const browser=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader']});
const url='https://broshere.com/games/underleaf-ant-simulator.html';
const issues=[];
async function load(body,mobile=false){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:850,height:540},reducedMotion:'reduce',hasTouch:mobile,isMobile:mobile});
 p.setDefaultTimeout(24000);
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,260))});
 p.on('pageerror',e=>issues.push(String(e.stack).slice(0,350)));
 await p.route('**/*',r=>{
  if(r.request().url()===url)return r.fulfill({contentType:'text/html',body});
  issues.push('Unexpected request '+r.request().url().slice(0,100));
  return r.abort()
 });
 await p.goto(url);
 assert(await p.isHidden('#unsupported'),'WebGL');
 await p.locator('#start').waitFor();
 return p
}
async function smoke(){
 const p=await load(html);
 await p.click('#start');
 await p.keyboard.down('w');
 await p.waitForFunction(()=>document.getElementById('bag').textContent==='2/4');
 await p.keyboard.up('w');
 await p.keyboard.down('s');
 await p.waitForFunction(()=>+document.getElementById('food').textContent>=4);
 await p.keyboard.up('s');
 await p.keyboard.press('b');
 await p.click('[data-btn=b0]');
 await p.click('#close');
 await p.locator('#squad').waitFor();
 await p.keyboard.press('p');
 assert.equal(await p.innerText('#sheetTitle'),'Colony paused');
 await p.reload();
 await p.click('#start');
 await p.locator('#squad').waitFor();
 await p.click('#mapBtn');
 assert.equal(await p.locator('#dest option').count(),138);
 await p.click('#closer');
 assert.equal(await p.innerText('#closer'),'−');
 await p.selectOption('#dest','n27');
 await p.click('[data-btn=mark]');
 await p.waitForFunction(()=>document.getElementById('missionTitle').textContent.includes('Citadel'));
 await p.close();
 console.log('Keyboard, building, map, pause and reload passed');
 const m=await load(html,true);
 await m.tap('#start');
 const box=await m.locator('#joy').boundingBox();
 const cdp=await m.context().newCDPSession(m);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+5}]});
 await m.waitForFunction(()=>document.getElementById('bag').textContent!=='0/4');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await m.tap('#pause');
 assert(await m.isVisible('dialog[open]'));
 await m.tap('[data-btn=cancel]');
 await m.setViewportSize({width:844,height:390});
 await m.tap('#mapBtn');
 await m.tap('#close');
 await m.setViewportSize({width:390,height:844});
 await m.reload();await m.tap('#tunnel');
 const btn=await m.locator('#attack').boundingBox();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:btn.x+btn.width/2,y:btn.y+btn.height/2}]});
 await m.waitForFunction(()=>Number(document.getElementById('clay').textContent)>0);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await m.tap('#mapBtn');await m.tap('[data-btn=surface]');await m.locator('#packCount').waitFor();
 await m.close();
 console.log('Emulated portrait and landscape touch passed')
}
// Run fixed simulation steps to cover the long campaign. Place the scout at the
// entrances between trials. No substitute combat, collection or unlock logic.
function probe(){
 const ok=(v,why)=>{if(!v)throw Error(why+' ['+zone+' '+menu+' '+hero.x+', '+hero.z+']')};
 const run=(n,test=()=>false)=>{for(let i=0;i<n&&!playBlocked()&&!test();i++)step(.033)};
 const moveKey=(k,n,test)=>{keys.add(k);run(n,test);keys.clear()};
 function place(o,d){
  zone='field';tree=null;clearFoes();
  hero.x=o.x;hero.z=o.z+d;hero.yaw=globalYaw=0;clampField(hero);
  ok(dist(hero,o)<d+.1&&Number.isFinite(hero.y),'Blocked '+o.name);
  changedZone();stream();gatherNear();syncUnits(true);refreshFoes();
  ok(streamed.size===25,'tile budget')
 }
 window.scout={
  ready(){return Promise.all(habitatArt.map(t=>t.image.decode())).then(()=>true)},
  digTest(){
   ok(habitatArt.length===4&&habitatArt.every(m=>m.image.naturalWidth>=1024&&m.version>0),'environment art');
   ok(facePaint.image.naturalWidth>1000&&paintAtlas.image.naturalWidth>1000,'model maps');
   data.music=data.sound=false;audio.quiet();
   ok(data.rooms[0]===1&&owned(nests[0])&&!data.runs,'old save preserved');
   travel(home);openBurrow();ok(zone==='nest'&&depth===0,'shortcut');
   openChart();const bounds=$('plan').getBoundingClientRect();
   $('plan').dispatchEvent(new MouseEvent('click',{clientX:bounds.left+bounds.width*.65,clientY:bounds.top+bounds.height*.62,bubbles:true}));
   ok(minePin>=0&&layer(minePin)===0,'placing a tunnel marker');
   $('unpin').click();ok(minePin===-1,'removing a marker');dismiss(true);
   const m=data.mine;
   moveKey('KeyW',45);ok(m.dug.length===0&&ix(here())===3,'undug rock collision');
   moveKey('Space',6);show('pause');ok(!excavation&&!inputs.held,'stop on pause');dismiss();
   const bore=(n,key='KeyW')=>{
    const start=m.dug.length;
    keys.add(key);keys.add('Space');run(n*112+100,()=>m.dug.length>=start+n);clearInputs();
    ok(m.dug.length===start+n,'dig '+n+' at '+ix(here())+','+iz(here()));
    moveKey(key,18);ok(passable(hero.x,hero.z),'floor');draw()
   };
   const create=k=>{
    interact();ok(menu==='expand','chamber location '+k);
    const count=m.builds.length;
    opt('put'+k);ok(m.builds.length===count+1&&m.builds.at(-1).k===k,'build '+k+' clay '+m.clay);
    run(2);draw()
   };
   bore(4);create(0);
   const before=data.food;run(1290);ok(data.food>=before+3,'farm harvest');
   bore(7);create(4);interact();ok(depth===1,'first shaft');
   interact();ok(depth===0,'climb back');interact();ok(depth===1,'return');
   bore(7,'KeyA');create(4);interact();ok(depth===2,'second shaft');
   bore(4,'KeyD');create(1);bore(9);create(2);bore(6,'KeyA');create(3);
   // Verify upgrades and the three-harvest kiln cycle in isolation.
   m.clay=140;data.food=data.wood=140;
   interact();opt('put3');interact();opt('put3');ok(yieldRates[3]===3,'lodge tiers');
   const gems=data.gems;tickHarvest(42);tickHarvest(42);tickHarvest(42);ok(data.gems===gems+1,'kiln');
   openChart();opt('closerMine');opt('deck0');opt('queen');ok(depth===0&&zone==='nest','return queen');
   openChart();opt('visit'+m.builds.at(-1).id);ok(depth===2,'shaft travel');
   save();return [m.dug.length,m.builds.length,hero.x,hero.z]
  },
  digRestore(snapshot){
   const m=data.mine;
   ok(zone==='nest'&&depth===2&&posts.size===8&&yieldRates[3]===3,'underground reload');
   ok([m.dug.length,m.builds.length,hero.x,hero.z].join()===snapshot.join(),'tunnel location');
   ok(m.dug.every(id=>cut[id]),'saved cuts');
   openChart();opt('surface');ok(zone==='field','exit');
   show('pause');opt('reset');opt('confirm');ok(!data.mine.dug.length&&!data.mine.clay&&!posts.size&&!data.taken,'wipe new game')
  },
  intro(){
   data.sound=data.music=false;audio.quiet();
   ok(new Set(marks.map(o=>o.id)).size===138,'atlas');
   for(const o of marks)for(const w of waters)ok(dist(o,w)>w.r+2,'water '+o.name);
   moveKey('KeyW',36);
   ok(data.bag.length===2&&scouting?.k===0,'starter food & scent');
   moveKey('KeyS',50);
   ok(data.food>=4&&data.wood>=3&&data.trips===1,'deposit');
   ok(relays.length===1&&relays[0].team.length===2,'trail recruits');
   const expected=data.food+4;
   run(140);
   ok(data.food===expected&&data.runs===2&&!scouting,'worker harvest');
   run(60);ok(!relays.length&&data.food===expected,'trail exhausted');
   show('build');build(0);dismiss(true);
   ok(units.length===3,'first brood');
   const captain=units[0];captain.life=3;captain.cd=2;captain.x+=52;
   friendAI(.033);
   ok(captain.life<5&&captain.cd>1.9&&dist(captain,hero)<6,'regroup with damage');
   captain.life=0;captain.wait=1;
   interact();ok(zone==='nest','nest');
   run(13);ok(captain.wait<=0&&captain.life>0,'squad recovery in nest');
   hero.x=0;hero.z=0;interact();ok(menu==='evolve','queen');dismiss(true);
   hero.z=10;interact();ok(zone==='field','arch');
   command();run(210);ok(data.food+data.wood>0,'foraging');
   command();
   hurt(maxHP()*2);ok(menu==='down','defeat');opt('revive');ok(data.hp===maxHP()&&!menu,'revive');
   // Supply construction materials here to isolate all chamber upgrades.
   data.food=data.wood=320;
   goBelow();
   for(const r of rooms){
    hero.x=r.x;hero.z=r.z;interact();ok(menu==='build',r.name);
    for(let j=data.rooms[r.i];j<3;j++)build(r.i);
    ok(data.rooms[r.i]===3,'build '+r.name);dismiss(true)
   }
   travel(home);ok(capacity()===10&&units.length===7,'capacity');
   save()
  },
  trees(){
   for(const t of trees){
    place(t,t.r+1);interact();ok(zone==='bark','climb '+t.name);
    moveKey('KeyW',480,()=>zone!=='bark');ok(zone==='crown'&&streamed.size===49,'canopy '+t.name);
    moveKey('KeyW',35);interact();ok(crowned(t),'pearl '+t.name);glide();interact();run(125,()=>zone==='field');ok(zone==='field','drop '+t.name)
   }
   ok(bits(data.treetops)===29,'crown count');
   hero.cool=0;fly();ok(zone==='fly','dragonfly');moveKey('KeyW',52);interact();interact();run(130,()=>zone==='field');ok(zone==='field','landing');
   travel(trees[15]);ok(dist(hero,trees[15])<10,'fast travel')
  },
  caches(){
   for(const o of sites){place(o,2.4);interact();ok(found(o)&&where(o),'cache '+o.name)}
   ok(bits(data.secrets)===80,'cache count');
   for(const p of rescues){
    place(p.site,2.4);interact();ok(passenger()===p,'grub '+p.name);
    fly();ok(zone==='field','no flight');
    place(home,6);moveKey('KeyW',4);ok(rescued(p)&&!passenger(),'saved '+p.name)
   }
   ok(bits(data.brood)===9,'nursery');
   show('evolve');
   for(let i=0;i<3;i++)for(let j=0;j<8;j++)evolve(i);
   dismiss(true);
   ok(data.skills.every(n=>n===8),'skills');
   travel(home);data.mode=2;startRaid();ok(raidWave,'defense');
   inputs.held=true;run(1100,()=>!raidWave);clearInputs();
   ok(data.raids===1,'raid reward');
   save()
  },
  battle(i){
   const n=nests[i];place(n,4);
   if(i===0||i===27){
    clearFoes();zone='fly';land();
    ok(n.awake&&critters.filter(a=>a.post===n).length===n.num,'guards respond to landing');
    clearFoes();strikeTarget(n,n.hp+1,hero);
    ok(n.awake&&n.life===n.hp&&!owned(n),'first hit on dormant flag');
   }
   ok(critters.filter(a=>a.post===n).length===n.num,'guards '+n.name);
   strikeTarget(n,n.hp+1,hero);ok(!owned(n)&&n.life===n.hp,'guards can defend '+n.name);
   if(n.tier===3){
    const boss=critters.find(a=>a.boss);ok(boss,'guardian');
    specialMoves(boss,2);ok(hazards.length>=2,'attack pattern');draw()
   }
   inputs.held=true;run(1600,()=>owned(n));clearInputs();
   ok(owned(n),'battle '+n.name+' HP '+data.hp+' alive '+critters.filter(a=>a.post===n&&a.life>0).map(a=>a.kind+':'+floor(a.life)+' at '+round(dist(hero,a))).join(',')+' squad '+units.filter(a=>!a.wait).length);
   if(n.tier===3)ok(relic(n.prov-1),'relic')
  },
  end(){
   ok(data.finished&&menu==='victory','victory');opt('continue');ok(!playBlocked(),'continue');
   ok(units.length===20,'army');
   let baseline;
   for(let i=0;i<5;i++){
    travel(sites[79]);draw();travel(home);draw();
    const gpu=renderer.info.memory;
    if(i===0)baseline={...gpu};
    ok(gpu.geometries<=baseline.geometries&&gpu.textures===baseline.textures,'stream cleanup')
   }
   ok(streamed.size===25&&renderer.info.memory.geometries<82,'geometry budget');
   save();return [data.kills,level(),units.length,renderer.info.memory.geometries]
  },
  // A fresh game. Only steer, move, interact and spend what we gather.
  firstFlag(){
   const go=(o,d,n=700)=>{
    keys.add('KeyW');
    for(let i=0;i<n&&dist(hero,o)>d&&!playBlocked();i++){
      globalYaw=angle(hero,o);step(.033);
    }
    keys.clear();ok(dist(hero,o)<=d,'Could not walk to '+o.name+' '+dist(hero,o))
   };
   moveKey('KeyW',36);moveKey('KeyS',50);
   show('build');build(0);dismiss(true);
   ok(units.length===3,'first brood');
   go(trees[0],6.4);interact();ok(zone==='bark','climb');
   moveKey('KeyW',325,()=>zone==='crown');go(trees[0],2.3);interact();ok(crowned(trees[0]),'Pearl');
   show('evolve');evolve(0);dismiss(true);command();command();
   interact();ok(zone==='glide','Glide');go(nests[0],6);
   inputs.held=true;go(nests[0],4);run(650,()=>owned(nests[0]));
   ok(owned(nests[0]),'siege');clearInputs();save();return [units.length, data.kills,level(),data.hp,maxHP(),data.clock]
  },
  check(){
   ok(bits(data.brood)===9&&bits(data.secrets)===80&&bits(data.taken)===28&&bits(data.treetops)===29&&data.finished,'resume');
   ok(titans.every(t=>relic(t.i))&&units.length===20&&data.rooms.every(v=>v===3),'upgrades');
   show('pause');opt('reset');opt('confirm');ok(!data.taken&&!data.treetops&&!units.length&&!data.food&&!data.kills&&!data.runs&&!relays.length&&!scouting,'new colony')
  }
 }
}
async function campaign(){
 const body=html.replace('function schedule(){','function schedule(){return;').replace('boot();\n})();',()=> 'boot();('+probe.toString()+')();\n})();');
 assert(body.includes('window.scout='));
 const p=await load(body);await p.click('#start');
 for(const section of ['intro','trees','caches']){
  await p.evaluate(section=>window.scout[section](),section);
  console.log(section+' passed')
 }
 for(let i=0;i<28;i++)await p.evaluate(i=>window.scout.battle(i),i);
 console.log('Campaign kills, level, soldiers and active geometries',await p.evaluate(()=>window.scout.end()));
 await p.reload();await p.click('#start');
 await p.evaluate(()=>window.scout.check());
 console.log('First flag, no shortcuts',await p.evaluate(()=>window.scout.firstFlag()));
 // Emulate a pre-expansion save by removing only the new underground data.
 await p.evaluate(()=>{const key='broshere.underleaf.1',v=JSON.parse(localStorage.getItem(key));delete v.mine;delete v.runs;localStorage.setItem(key,JSON.stringify(v))});
 await p.reload();await p.click('#start');
 await p.evaluate(async()=>{await Promise.all(Array.from(document.images).map(i=>i.decode()))});
 await p.evaluate(()=>window.scout.ready());
 const snapshot=await p.evaluate(()=>window.scout.digTest());
 await p.reload();await p.click('#start');
 await p.evaluate(info=>window.scout.digRestore(info),snapshot);
 console.log('Old save migration, excavation, six chambers, both shafts, harvest, reload and reset passed',snapshot);
 await p.close()
}
try{
 if(!process.env.ANT_SMOKE)await campaign();
 if(!process.env.ANT_CAMPAIGN)await smoke();
 assert.deepEqual(issues,[]);
 console.log('Underleaf passed in '+channel)
}finally{if(issues.length)console.error(issues.slice(0,3));await browser.close()}
