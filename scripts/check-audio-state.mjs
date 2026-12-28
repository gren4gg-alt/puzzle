// Run offline with Node. Exercise the exact controller embedded in each release file.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const dir=new URL('../games/',import.meta.url);
const files=[
 ...readdirSync(dir).filter(f=>f.endsWith('.html')&&f!=='gameindex.html'),
 'cozy-fit-game/game.js','ragebait/engine.js','DesertRunner/index.html'
];
const controls=new Set();
let tested=0;
for(const file of files){
 const source=readFileSync(new URL(file,dir),'utf8').replaceAll('\r\n','\n');
 if(!source.includes('AudioContext'))continue;
 const blocks=source.match(/const requestAudioState = \(\(\) => \{[\s\S]*?\n\}\)\(\);/g);
 assert.equal(blocks?.length,1,file+' needs a single audio controller');
 const body=source.replace(blocks[0],'');
 assert(body.includes('requestAudioState('),file+' controller not wired');
 controls.add(blocks[0]);tested++;
}
assert(tested>=25);
assert.equal(controls.size,1,'Keep the audio controller consistent across standalone files');
const set=runInNewContext([...controls][0]+'\nrequestAudioState');
function makeContext(initial){
 const queue=[];
 const issue=state=>new Promise((ok,fail)=>queue.push({
  finish(){if(ctx.state!=='closed')ctx.state=state;ok()},reject(){fail(new Error('Blocked'))}
 }));
 const ctx={
  state:initial,queue,
  resume(){return issue('running')},suspend(){return issue('suspended')}
 };
 return ctx;
}
function* orders(values){
 if(!values.length){yield [];return}
 for(const first of values)for(const tail of orders(values.filter(x=>x!==first)))yield [first,...tail];
}
const tick=()=>new Promise(done=>setImmediate(done));
for(const initial of ['suspended','running']){
 const start=initial==='suspended';
 for(const order of orders([0,1,2,3])){
  const ctx=makeContext(initial);
  set(ctx,!start);assert.equal(ctx.queue.length,0);
  for(const value of [start,!start,start,!start]){set(ctx,value);set(ctx,value)}
  assert.equal(ctx.queue.length,4,'Only changes issue requests');
  for(const n of order){ctx.queue[n].finish();await tick()}
  for(let n=4;n<ctx.queue.length;n++){
   assert(n<7,'Unexpected retries');ctx.queue[n].finish();await tick()
  }
  assert.equal(ctx.state,initial,'Latest request wins for order '+order);
 }
 const ctx=makeContext(initial);
 set(ctx,start);ctx.queue[0].reject();await tick();
 assert.equal(ctx.queue.length,1,'No spin after rejection');
 set(ctx,start);assert.equal(ctx.queue.length,2,'Another gesture can recover');
 set(ctx,!start);ctx.state='closed';ctx.queue[2].finish();ctx.queue[1].finish();await tick();
 set(ctx,start);assert.equal(ctx.queue.length,3,'Never resume a closed context');
}
set(undefined,true);
const unsupported={state:'interrupted',resume(){throw Error('Unavailable')}};
set(unsupported,true);
console.log('Passed '+tested+' audio controllers, 48 completion orders, repeated input, interruptions, rejection and shutdown.');
