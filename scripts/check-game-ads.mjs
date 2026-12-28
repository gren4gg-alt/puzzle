// Offline checks for the site's pre-approval configuration. No Google requests.
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const account=read('index.html').match(/name="google-adsense-account" content="(ca-pub-\d{16})"/)?.[1];
assert(account,'Missing publisher verification');
assert(read('ads.txt').split(/\r?\n/).some(line=>line.trim()===`google.com, ${account.slice(3)}, DIRECT, f08c47fec0942fa0`),'Check publisher ID and ads.txt');
const controllers=[],inactive=[];
let pages=0;
function inspect(folder=''){
 for(const f of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){
   if(f.name.startsWith('.')||['node_modules','scripts'].includes(f.name))continue;
   const file=folder+f.name;
   if(f.isDirectory()){inspect(file+'/');continue}
   if(!f.isFile()||!/\.(?:html|js)$/i.test(file))continue;
   const source=read(file);
   if(file.endsWith('.html'))pages++;
   assert(!/<(?:script|iframe|link)\b[^>]*(?:src|href)\s*=\s*["'][^"']*(?:googlesyndication\.com|doubleclick\.net|googletagservices\.com)/i.test(source),file+' has a static ad loader');
   for(const id of source.matchAll(/\bca-pub-\d{16}\b/g))assert.equal(id[0],account,file+' publisher');
   if(!file.startsWith('games/'))assert(!/adsbygoogle|\.adBreak\b|pagead2\./i.test(source),file+' ad code outside game');
   if(file==='games/cozy-fit-game/ad-manager.js')continue;
   const settings=source.match(/\bconst\s+ads\s*=\s*(?:Object\.freeze\()?\s*\{([^}]+)\}/)?.[1];
   if(settings)assert(/\benabled\s*:\s*false\b/.test(settings),file+' must have advertising off');
   if(!/adsbygoogle|\.adBreak\b|pagead2\./i.test(source)){
     if(settings)inactive.push(file);
     continue
   }
   assert(settings,file+' has an unrecognized ad loader');
   for(const flag of ['h5Approved','consentReady'])assert(new RegExp(flag+'\\s*:\\s*false\\b').test(settings),file+' '+flag);
   assert(settings.includes(account),file+' verify client');
   assert(!settings.includes('bannerSlot')||/bannerSlot\s*:\s*(?:''|"")/.test(settings),file+' unexpected slot');
   assert(source.includes('broshere.h5.last'),file+' missing shared cooldown');
   controllers.push(file)
 }
}
inspect();
assert(controllers.length>=20,'Expected the prepared H5 games');
console.log('PASS',pages,'HTML pages,',controllers.length,'disabled inline H5 configurations,',inactive.length,'inactive configurations without a loader.');
const cfgSource=read('games/cozy-fit-game/ads-config.js');
const controller=read('games/cozy-fit-game/ad-manager.js');
assert(!/webAdSlot|web-ad-slot|adsbygoogle/i.test(read('games/cozy-fit-game/index.html')));
const cfg=vm.runInNewContext(cfgSource+';window.COZY_ADS_CONFIG',{window:{}});
assert.equal(cfg.enabled,false);
assert.equal(cfg.web.enabled,false);
assert.equal(cfg.web.h5GamesEnabled,false);
assert.equal(cfg.web.consentReady,false);
assert.equal(cfg.web.adsenseClient,account);
function sandbox(config,host='broshere.com'){
 const events=[],scripts=[],storage=new Map(),document=Object.assign(new EventTarget(),{
   getElementById:()=>null,hasFocus:()=>true,hidden:false,
   createElement:tag=>({tag,dataset:{}}),head:{appendChild:tag=>scripts.push(tag)}
 });
 for(const k of ['start','end'])document.addEventListener('cozy-ad-'+k,()=>events.push(k));
 const window=Object.assign(new EventTarget(),{COZY_ADS_CONFIG:config});
 window.top=window;
 vm.runInNewContext(controller,{window,document,location:{protocol:'https:',hostname:host},navigator:{},
   sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},CustomEvent,setTimeout,clearTimeout});
 return {window,document,storage,scripts,events,manager:window.CozyAds}
}
const on={...cfg,enabled:true,web:{...cfg.web,enabled:true,h5GamesEnabled:true,consentReady:true}};
const next={completedLevelIndex:6,reason:'next',finalLevel:false};
for(const [opt,host] of [[cfg],[undefined],[{}],[on,'test.invalid'],...[ 'enabled','h5GamesEnabled','consentReady' ].map(k=>[{...on,web:{...on.web,[k]:false}}])]){
 const {manager,scripts,storage}=sandbox(opt,host);
 await manager.setScreen('game');manager.noteLevelComplete(8,300);
 assert.equal(await manager.beforeLevelTransition(next),false);
 assert.equal(scripts.length,0);assert.equal(storage.size,0)
}
const {manager,scripts,events,window,storage,document}=sandbox(on);
assert.equal(scripts.length,0,'No script on the level map');
await manager.setScreen('game');await manager.setScreen('game');
assert.equal(scripts.length,1);
const placements=[];
window.adsbygoogle[0].onReady();
window.adBreak=a=>placements.push(a);
for(let i=0;i<4;i++)manager.noteLevelComplete(i,15);
assert.equal(await manager.beforeLevelTransition(next),false,'Wait for sufficient play time');
manager.noteLevelComplete(4,180);
for(const item of [{...next,reason:'map'},{...next,finalLevel:true}])assert.equal(await manager.beforeLevelTransition(item),false);
assert.equal(placements.length,0);
const shown=manager.beforeLevelTransition(next);
placements[0].beforeAd();
assert.equal(await manager.beforeLevelTransition(next),false);
placements[0].afterAd();placements[0].adBreakDone({});placements[0].afterAd();
assert.equal(await shown,true);assert.deepEqual(events,['start','end']);
for(let i=0;i<4;i++)manager.noteLevelComplete(i,70);
assert.equal(await manager.beforeLevelTransition(next),false,'Shared cooldown');
storage.clear();
// Use a separate session for no-fill, cancellation and delayed callbacks.
const other=sandbox(on);
await other.manager.setScreen('game');other.window.adsbygoogle[0].onReady();
other.window.adBreak=a=>placements.push(a);
for(const stage of ['unavailable','background','pagehide']){
 for(let i=0;i<4;i++)other.manager.noteLevelComplete(i,65);
 const pending=other.manager.beforeLevelTransition(next),entry=placements.at(-1);
 if(stage==='unavailable')entry.adBreakDone({breakStatus:'noAdAvailable'});
 if(stage==='background'){other.document.hidden=true;other.document.dispatchEvent(new Event('visibilitychange'));other.document.hidden=false}
 if(stage==='pagehide'){entry.beforeAd();other.window.dispatchEvent(new Event('pagehide'))}
 assert.equal(await pending,stage==='pagehide');
 assert.throws(()=>entry.beforeAd(),/Expired/);
 entry.adBreakDone({});entry.afterAd()
}
assert.deepEqual(other.events,['start','end']);
console.log('PASS Cozy Fit defaults, absent config, host checks, menu, cooldown, no fill, hidden page and repeated callbacks.');

