// Browser checks for the older games. Only local project files are served.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const root=path.resolve(import.meta.dirname,'..');
const sizes=[[1280,720],[390,844],[320,568],[844,390],[640,320],[768,1024],[1024,768]];
const targets=process.argv.slice(2);
async function check(key,file,test){
 if(targets.length&&!targets.includes(key))return;
 const errors=[];
 const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(6000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
   const u=new URL(route.request().url());
   const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.hostname!=='broshere.com'||!f.startsWith(root+path.sep)||!fs.existsSync(f))return route.abort();
   if(key==='cozy'&&u.pathname.endsWith('/cozy-fit-game/game.js')){
     const body=fs.readFileSync(f,'utf8').replace('  loadPlayerPreferences();', `  window.cozyProbe={
       get level(){return levelIndex},
       get count(){return pieces.filter(p=>p.placed).length},
       get selection(){return selectedPiece?.index??-1},
       get marks(){return !!helpMarkTimer},
       get timer(){return timerId!==null},
       get loop(){return !!loopNode},
       get effects(){return clips?.length||0},
       get active(){return !!pressState||!!activePiece},
       get current(){return pieces.map(p=>JSON.stringify(p.cells))},
       point(i,col,row){
         const piece=pieces[i],b=boundsFor(piece.cells);
         const x=col===undefined?piece.x+piece.scale*b.cols*CELL/2:BOARD.x+(col+b.cols/2)*CELL;
         const y=row===undefined?piece.y+piece.scale*b.rows*CELL/2:BOARD.y+(row+b.rows/2)*CELL;
         const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());return [p.x,p.y];
       },
       runLevels(){
         setReducedMotionPreference(true);
         for(let i=0;i<LEVELS.length;i++){
           storageSet('cozy-fit-highest-level',String(i));
           startLevel(i);
           for(const piece of pieces){
             const b=boundsFor(piece.cells);
             const x=piece.x,y=piece.y,w=b.cols*CELL*piece.scale,h=b.rows*CELL*piece.scale;
             if(x<0||y<0||x+w>VIEW.w||y+h>VIEW.h)throw Error('clipped piece, level '+(i+1));
             if(x<BOARD.x+BOARD.w&&x+w>BOARD.x&&y<BOARD.y+BOARD.h&&y+h>BOARD.y)throw Error('tray overlaps board');
             if(LEVELS[i].rotationLocked!==true){
               selectPiece(piece);
               for(let n=0;n<4&&JSON.stringify(piece.cells)!==JSON.stringify(piece.targetCells);n++)rotateSelected();
             }
             const key=cells=>cells.map(v=>v.join('/')).sort().join(',');
             if(key(piece.cells)!==key(piece.targetCells)){
                for(let n=0;n<4&&key(piece.cells)!==key(piece.targetCells);n++)rotateSelected();
             }
             if(key(piece.cells)!==key(piece.targetCells))throw Error('wrong rotation, level '+(i+1));
             if(!commitMove(piece,piece.targetCol,piece.targetRow))throw Error('failed to place, level '+(i+1));
           }
           if(!completed||!isLevelCompleted(i))throw Error('not recorded, level '+(i+1));
         }
         return getHighestUnlocked();
       }
     };
  loadPlayerPreferences();`);
     return route.fulfill({body,contentType:'text/javascript'});
   }
   if(key==='dune'&&u.pathname.endsWith('/DesertRunner/index.html')){
     const body=fs.readFileSync(f,'utf8').replace('try { init(); }',`window.duneProbe={
 get coins(){return coins},get ready(){return costumeLibrary.size},
 get running(){return running&&!paused},get muted(){return muted},
 get asleep(){return paused&&musicTimer===null&&loopId===null},
 get loopOn(){return loopId!==null},
 get saved(){return [coins,equippedCostume,...ownedCostumes,bestScore,bestDist]},
 shield(){invuln=60},
 previewMeshes(){let n=0;menuStand.traverse(o=>{if(o.isMesh)n++});return n}
};
try { init(); }`);
     return route.fulfill({body,contentType:'text/html'});
   }
   if(key==='ball'&&u.pathname.endsWith('/ball_runner.html')){
    const body=fs.readFileSync(f,'utf8').replace("displayScreen('home');",`window.ballTest={
  snapshot:()=>({jumps:player.jumpsUsed,dist,state,biomeIdx,muted:SFX.isMuted()}),
  advance(frames){const reached=new Set();let lands=0,falls=0;
   for(let n=0;n<frames;n++){
     player.invulnTimer=40;
     const before=state;
     update();
     if(n%90===0||before!==state)draw();
     if(before!==state&&state==='falling')falls++;
     if(before!==state&&state==='landing')lands++;
     reached.add(biomeIdx);
   }
   return {zones:[...reached],falls,lands,dist,state};
  },
  lose(){endGame()}
};
displayScreen('home');`);
    return route.fulfill({body,contentType:'text/html'});
   }
   await route.fulfill({path:fs.statSync(f).isDirectory()?path.join(f,'index.html'):f});
 });
 try{
   await page.goto('https://broshere.com/games/'+file);
   await test(page);
   assert.deepEqual(errors,[]);
   console.log('PASS',file);
 }finally{await page.close()}
}
async function fit(page,selector){
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  // Wait for viewport change handlers and transitions after rotating the emulated phone.
  await page.waitForTimeout(220);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const problem=await page.evaluate(selector=>{
   const issues=[];
   if(document.documentElement.scrollWidth>window.innerWidth+1)issues.push('horizontal page scroll');
   for(const el of document.querySelectorAll(selector)){
    if(el.offsetWidth===0||!el.getClientRects().length)continue;
    const b=el.getBoundingClientRect();
    if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5)issues.push(el.id||el.textContent.substring(0,34));
   }
   return issues;
  },selector);
  assert.deepEqual(problem,[],width+' × '+height+' layout '+problem.join(', '));
 }
}
try{
await check('word','word_fall_game.html',async p=>{
 await fit(p,'#startBtn,#ovTitle,.cat-btn');
 await p.locator('#catAnimals').click();
 await p.locator('#mMedium').click();
 await p.click('#startBtn');
 const word=await p.evaluate(()=>letters.slice(0,3).map(l=>l.char).join(''));
 assert(await p.evaluate(word=>WORD_DB.animals.has(word.toLowerCase()),word));
 await p.keyboard.type(word);
 assert.equal(await p.locator('#currentWord').textContent(),word);
 await p.keyboard.press('Enter');await p.keyboard.press('Enter');
 assert.deepEqual(await p.evaluate(()=>[score,wordsFound,selectedLetters.length]),[60,1,0]);
 await p.click('#puFreeze');await p.click('#pauseBtn');
 assert(await p.evaluate(()=>frozen&&gamePaused));
 await p.locator('#pauseOverlay .speaker').click();
 await p.locator('#pauseOverlay .pm-retry').click();
 assert(await p.evaluate(()=>!gamePaused&&!frozen&&gameRunning&&score===0));
 await p.click('#helpBtn');assert(await p.evaluate(()=>gamePaused));await p.keyboard.press('Escape');
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));assert(await p.evaluate(()=>gamePaused));
 await p.click('.pm-resume');
 await fit(p,'#wordBar button,#gameCanvas,#powerupBar button,#hud button');
 const coords=await p.evaluate(()=>{const t=letters.find(l=>l.y>4&&l.y<H);const b=canvas.getBoundingClientRect();return [t.x+b.left,t.y+b.top]});
 await p.touchscreen.tap(...coords);
 assert.equal(await p.evaluate(()=>selectedLetters.length),1);
 await p.evaluate(()=>{timeLeft=.01});
 await p.waitForSelector('#summary:visible');
 await p.click('#startBtn');
 assert(await p.evaluate(()=>gameRunning&&wordsFound===0));
});
await check('ball','ball_runner.html',async p=>{
  await fit(p,'#go,#btnHelpMenu,#center-msg h1');
  await p.setViewportSize({width:390,height:844});
  await p.click('#go');
  await p.tap('#btnJump');await p.waitForTimeout(80);
  await p.tap('#btnJump');
  await p.waitForFunction(()=>ballTest.snapshot().jumps===2,null,{timeout:2000});
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await p.waitForSelector('#pause-msg:visible');
  const held=await p.evaluate(()=>ballTest.snapshot().dist);
  await p.waitForTimeout(130);
  assert.equal(await p.evaluate(()=>ballTest.snapshot().dist),held);
  await p.click('#resumeBtn');await p.keyboard.press('p');await p.click('#resumeBtn');
  await p.click('#btnHelp');await p.keyboard.press('Escape');await p.click('#btnMute');
  assert((await p.evaluate(()=>ballTest.snapshot())).muted);
  const run=await p.evaluate(()=>ballTest.advance(7000));
  assert.equal(run.zones.length,4);
  assert(run.falls>=2&&run.lands>=2,JSON.stringify(run));
  assert(run.dist>3300);
  await fit(p,'#c,#btnLeft,#btnRight,#btnJump,#btnDuck,#btnMute');
  await p.evaluate(()=>ballTest.lose());
  await p.waitForSelector('#center-msg:visible');
  await p.click('#go');
  assert(await p.evaluate(()=>ballTest.snapshot().dist<60&&ballTest.snapshot().state==='running'));
  // Two press/release pairs in the same frame must both reach the physics loop.
  const quick=await p.evaluate(()=>{
    for(let n=0;n<2;n++){
      for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,{code:'Space',key:' ',bubbles:true}));
    }
    ballTest.advance(2);
    return ballTest.snapshot();
  });
  assert.equal(quick.jumps,2);
});
await check('dune','DesertRunner/index.html',async p=>{
  await fit(p,'#startbtn,#costumebtn,#howtobtn,#gear,#muteRun');
  await p.click('#costumebtn');
  await p.waitForSelector('#costumelist [data-card]');
  await p.locator('#costumelist [data-card="PANDA"]').click({position:{x:8,y:8}});
  await p.waitForFunction(()=>duneProbe.previewMeshes()>2);
  assert.equal(await p.evaluate(()=>duneProbe.coins),0);
  await p.locator('#costumelist [data-card="PINKY"]').click({position:{x:8,y:8}});
  await p.waitForFunction(()=>duneProbe.ready===2&&duneProbe.previewMeshes()>2);
  await p.click('#costumebackbtn');
  await p.click('#startbtn');
  await p.click('#tutstartbtn');
  await p.waitForSelector('#holdRun:visible');
  await p.click('#muteRun');
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(100);await p.keyboard.up('ArrowRight');
  assert(await p.evaluate(()=>duneProbe.muted&&duneProbe.running));
  await p.click('#holdRun');
  await p.waitForSelector('#pausescreen:visible');
  assert(await p.evaluate(()=>duneProbe.asleep));
  await p.click('#pausesettingsbtn');
  await p.locator('#q-res').press('Home');
  await p.click('#settingsbackbtn');
  await p.click('#resumebtn');
  await p.click('#muteRun');
  assert(await p.evaluate(()=>!duneProbe.muted&&duneProbe.running));
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await p.waitForSelector('#pausescreen:visible');
  await p.click('#restartbtn');
  await p.evaluate(()=>duneProbe.shield());
  await fit(p,'#gear,#muteRun,#holdRun,#integrity,#shardcount');
  assert(await p.evaluate(()=>duneProbe.running));
  await p.keyboard.press('p');await p.click('#resumebtn');
  assert(await p.evaluate(()=>duneProbe.running&&duneProbe.loopOn&&!duneProbe.asleep));
  // All currency and progress in this browser context are isolated fixtures.
  await p.evaluate(()=>{
    localStorage.setItem('duneRunnerBest','601');localStorage.setItem('duneRunnerDist','204');
    localStorage.setItem('duneRunnerCoins','17');
    localStorage.setItem('duneRunnerWardrobe',JSON.stringify({owned:['PANDA'],equipped:'PANDA'}));
  });
  await p.reload();await p.waitForFunction(()=>duneProbe.previewMeshes()>2);
  assert.deepEqual(await p.evaluate(()=>duneProbe.saved),[17,'PANDA','PANDA',601,204]);
  await p.click('#costumebtn');
  const pink=p.locator('#costumelist button[data-id="PINKY"]');
  await pink.click();
  await p.waitForFunction(()=>duneProbe.saved[1]==='PINKY');
  assert.deepEqual(await p.evaluate(()=>duneProbe.saved),[7,'PINKY','PANDA','PINKY',601,204]);
  await p.reload();await p.waitForFunction(()=>duneProbe.previewMeshes()>2);
  assert.deepEqual(await p.evaluate(()=>duneProbe.saved),[7,'PINKY','PANDA','PINKY',601,204]);
});
await check('drift','ragebait/level-1.html',async p=>{
  await p.goto('https://broshere.com/games/ragebait/ragebaitgameindex.html');
  assert.equal(await p.locator('a.card.playable').count(),1);
  assert.equal(await p.getAttribute('.play','href'),'level-1.html');
  await fit(p,'.play');
  for(let i=1;i<=8;i++){
    const mobile=i%2===1;
    await p.setViewportSize(mobile?{width:390,height:844}:{width:844,height:390});
    await p.goto('https://broshere.com/games/ragebait/level-'+i+'.html');
    await p.waitForSelector('#overlay canvas.mascot');
    await p.click('#startBtn');
    await p.waitForFunction(()=>running&&!paused);
    await p.keyboard.down('ArrowRight');await p.waitForTimeout(75);await p.keyboard.up('ArrowRight');
    await p.tap('#btnJump');
    await p.waitForFunction(()=>!player.onGround&&player.vy<0);
    await p.click('#btnHelp');
    await p.waitForSelector('#helpScreen:visible');
    await p.keyboard.press('Escape');
    assert(await p.evaluate(()=>running&&!paused));
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert(await p.evaluate(()=>paused&&!Snd.musicTimer));
    const state=()=>p.evaluate(()=>[player.x,player.y,player.vx,player.vy,simTime,portal.x,portal.y,PLAY_H,deaths]);
    const before=await state();
    await p.setViewportSize(mobile?{width:844,height:390}:{width:320,height:568});
    await p.waitForTimeout(360);
    assert.deepEqual(await state(),before,'rotating level '+i+' kept the current course');
    await p.click('#resumeBtn');
    assert(await p.evaluate(()=>running&&!paused));
    await p.evaluate(()=>{deaths=3;onWin()});
    await p.waitForSelector('#overlay.cleared');
    const progress=await p.evaluate(()=>loadProgress());
    assert.equal(progress.unlocked,Math.min(i+1,8));
    assert.equal(progress.completed['level-'+i].bestDeaths,3);
    if(i<8)assert(await p.isVisible('#nextBtn'));
    if(i===1){
      await p.goto('https://broshere.com/games/ragebait/ragebaitgameindex.html');
      assert.equal(await p.getAttribute('.play','href'),'level-2.html');
      assert.equal(await p.locator('a.card.playable').count(),2);
    }
    if(i===8)assert(!await p.isVisible('#nextBtn'));
  }
  await p.goto('https://broshere.com/games/ragebait/ragebaitgameindex.html');
  assert.equal(await p.locator('a.card.playable').count(),8);
  assert.equal(await p.getAttribute('.play','href'),'level-1.html');
  assert.equal(await p.locator('#totalFalls').textContent(),'24');
  assert.equal(await p.locator('#clearedCount').textContent(),'8');
  p.once('dialog',d=>d.dismiss());await p.click('#resetBtn');
  assert.equal(await p.locator('#clearedCount').textContent(),'8');
});
await check('cozy','cozy-fit-game/index.html',async p=>{
 const touch=async i=>p.touchscreen.tap(...await p.evaluate(i=>cozyProbe.point(i),i));
 const drop=async (i,x,y)=>p.touchscreen.tap(...await p.evaluate(([i,x,y])=>cozyProbe.point(i,x,y),[i,x,y]));
 const grab=async i=>{await p.mouse.move(...await p.evaluate(i=>cozyProbe.point(i),i));await p.mouse.down()};
 const move=async (i,x,y)=>p.mouse.move(...await p.evaluate(([i,x,y])=>cozyProbe.point(i,x,y),[i,x,y]),{steps:5});
 await p.setViewportSize({width:390,height:844});
 assert.equal(await p.locator('.map-level-node:enabled').count(),1);
 await p.tap('#continueBtn');
 await p.waitForFunction(()=>cozyProbe.effects>0);
 assert.equal(await p.isDisabled('#rotateBtn'),true);
 await fit(p,'#gameSvg,#rotateBtn,#helpBtn,#resetBtn,#settingsBtn,#homeBtn');
 await p.setViewportSize({width:390,height:844});
 await p.tap('#musicBtn');
 await p.waitForFunction(()=>cozyProbe.loop);
 await touch(0);await drop(0,0,0);
 assert.equal(await p.evaluate(()=>cozyProbe.count),1,'tap to place');
 await grab(1);await move(1,2,0);await p.mouse.up();
 assert.equal(await p.evaluate(()=>cozyProbe.count),2,'drag to place');
 await grab(1);await move(1,0,2);
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 assert(await p.evaluate(()=>!cozyProbe.loop&&!cozyProbe.timer&&!cozyProbe.active&&cozyProbe.count===2));
 await p.mouse.up();
 await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
 assert(await p.evaluate(()=>cozyProbe.loop&&cozyProbe.timer));
 await p.tap('#settingsBtn');
 assert(await p.evaluate(()=>!cozyProbe.loop&&!cozyProbe.timer));
 await p.keyboard.press('Escape');
 assert(await p.evaluate(()=>cozyProbe.loop&&cozyProbe.timer));
 await p.tap('#musicBtn');
 await p.evaluate(()=>document.dispatchEvent(new Event('cozy-ad-start')));
 assert(!await p.evaluate(()=>cozyProbe.timer));
 await p.evaluate(()=>document.dispatchEvent(new Event('cozy-ad-end')));
 assert(await p.evaluate(()=>cozyProbe.timer&&!cozyProbe.loop));
 await p.tap('#helpBtn');
 assert(await p.evaluate(()=>cozyProbe.marks));
 await p.locator('.piece[data-id="piece-2"]').focus();
 for(const key of ['ArrowDown','ArrowDown','ArrowDown','Enter'])await p.keyboard.press(key);
 assert.equal(await p.evaluate(()=>cozyProbe.count),3,'keyboard placement');
 await p.keyboard.press('Delete');
 assert.equal(await p.evaluate(()=>cozyProbe.count),2,'keyboard removal');
 await touch(2);await drop(2,0,2);
 await touch(3);await drop(3,2,2);
 await p.waitForSelector('#winOverlay:visible');
 assert.equal(await p.textContent('#winMoves'),'6');
 await p.tap('#nextBtn');
 assert.equal(await p.evaluate(()=>cozyProbe.level),1);
 await p.reload();
 assert.equal(await p.textContent('#continueLabel'),'Level 2');
 assert.equal(await p.locator('.map-level-node:enabled').count(),2);
 await p.evaluate(()=>localStorage.setItem('cozy-fit-highest-level','2'));
 await p.reload();
 await p.tap('#continueBtn');
 assert(await p.isEnabled('#rotateBtn'));
 await p.locator('.parking-bubble').first().evaluate(el=>{
  const box=el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent('pointerdown',{clientX:box.x+box.width/2,clientY:box.y+box.height/2,bubbles:true,pointerId:8}));
  document.getElementById('gameSvg').dispatchEvent(new PointerEvent('pointerup',{pointerId:8}));
 });
 const before=await p.evaluate(()=>cozyProbe.current);
 await p.tap('#rotateBtn');
 assert.notDeepEqual(await p.evaluate(()=>cozyProbe.current),before);
 await p.tap('#resetBtn');
 assert.deepEqual(await p.evaluate(()=>cozyProbe.current),before);
 assert.equal(await p.evaluate(()=>cozyProbe.runLevels()),49);
 await p.waitForSelector('#winOverlay:visible');
 await p.tap('#winMapBtn');
 assert.equal(await p.locator('.map-level-node:enabled').count(),50);
 await p.evaluate(()=>localStorage.clear());
 await p.addInitScript(()=>{
   Storage.prototype.setItem=()=>{throw new Error('No storage')};
   Storage.prototype.getItem=()=>{throw new Error('No storage')};
 });
 await p.reload();
 await p.tap('#continueBtn');
 for(let i=0;i<4;i++){await touch(i);await drop(i,(i%2)*2,i<2?0:2)}
 await p.waitForSelector('#winOverlay:visible');await p.tap('#nextBtn');
 assert.equal(await p.evaluate(()=>cozyProbe.level),1);
});
}finally{await browser.close()}

