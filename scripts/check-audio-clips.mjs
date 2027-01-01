// Exercise the actual packed game recordings without opening a speaker or microphone.
import {createRequire} from 'node:module';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(join(process.cwd(),'browser-check.cjs'))('playwright-core');
const root=new URL('../games/',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
const recordings=[];
for(const file of readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='gameindex.html')){
 const text=read(file);
 const data=text.match(/(?:clipMP3\s*=\s*|const samples\s*=\s*|atob\()'(SUQz[A-Za-z0-9+/=]+)'/)?.[1];
 const times=text.match(/(?:\bcues|\bclips)\s*=\s*(\{"[^}]+\})/)?.[1];
 if(!data&&!times)continue;
 assert(data&&times,file+' missing recording or times');
 recordings.push({file,data,cues:JSON.parse(times)});
}
assert(recordings.some(b=>b.file==='bearbend-farm.html'&&b.cues?.yard&&b.cues?.rain),'Missing Bearbend Farm weather loops');
const cozy=read('cozy-fit-game/index.html');
for(const id of ['toyEffects','toyLoop']){
 const data=cozy.match(new RegExp('id="'+id+'">([^<]+)<'))?.[1]?.trim();
 assert(data,id);
 const cues=id==='toyLoop'?null:JSON.parse(read('cozy-fit-game/game.js').match(/const cueTimes\s*=\s*(\{[^}]+\})/)[1]);
 recordings.push({file:'cozy-fit-game/'+id,data,cues});
}
assert(recordings.length>=25,'Missing sounds. Check release banks and cue formats.');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
try{
 const page=await browser.newPage();
 await page.route(/^https?:/,r=>r.abort());
 for(const rate of [44100,48000]){
  let clips=0,loops=0,largestJump=0,peak=0;
  for(const bank of recordings){
   const result=await page.evaluate(async ({bank,rate})=>{
    const require=(ok,message)=>{if(!ok)throw Error(bank.file+' '+message)};
    const ctx=new OfflineAudioContext(2,4096,rate);
    const bytes=Uint8Array.from(atob(bank.data),v=>v.charCodeAt(0));
    const pcm=await ctx.decodeAudioData(bytes.buffer);
    require(pcm.length>0&&pcm.numberOfChannels>=1&&pcm.numberOfChannels<=2&&pcm.sampleRate===rate,'format');
    require(Math.abs(pcm.duration*rate-pcm.length)<.01,'decoded length');
    const cues=bank.cues||{bed:[0,pcm.duration]};
    let loops=0,largestJump=0,peak=0,previous=0;
    for(const [name,[t,d]] of Object.entries(cues).sort((a,b)=>a[1][0]-b[1][0])){
     const begin=Math.round(t*rate),end=Math.round((t+d)*rate);
     require(t>=0&&d>0&&t+d<=pcm.duration&&begin>=previous&&end>begin&&end<=pcm.length,name+' outside decoded audio or overlapping');
     previous=end;
     let max=0;
     for(let c=0;c<pcm.numberOfChannels;c++){
      const samples=pcm.getChannelData(c);
      require(samples.length===pcm.length,'channel size');
      for(let i=begin;i<end;i++)max=Math.max(max,Math.abs(samples[i]));
     }
     require(Number.isFinite(max)&&max>.00001,name+' silence or invalid samples');
     peak=Math.max(peak,max);
     if(name==='bed'||(bank.file==='bearbend-farm.html'&&(name==='yard'||name==='rain'))){
      require(d>.25,name+' too short to loop');
      // Each loop needs a fresh rendering context, including multi-weather recordings.
      const loopContext=new OfflineAudioContext(2,4096,rate);
      const node=loopContext.createBufferSource();
      node.buffer=pcm;node.loop=true;node.loopStart=t;node.loopEnd=t+d;
      node.connect(loopContext.destination);
      node.start(0,(end-2048)/rate);
      const rendered=await loopContext.startRendering();
      for(let c=0;c<rendered.numberOfChannels;c++){
       const samples=rendered.getChannelData(c);
       require(samples.every(Number.isFinite),'invalid loop samples');
       const jump=Math.abs(samples[2048]-samples[2047]);
       const deltas=Array.from(samples,(x,i)=>Math.abs(x-(samples[i-1]??x))).sort((a,b)=>a-b);
       require(jump<.04&&jump<=Math.max(.01,2*deltas[3932]),'large sample change at loop '+jump);
       largestJump=Math.max(largestJump,jump);
      }
      node.disconnect();loops++;
     }
    }
    return {clips:Object.keys(cues).length,loops,largestJump,peak};
   },{bank,rate});
   clips+=result.clips;loops+=result.loops;
   largestJump=Math.max(largestJump,result.largestJump);peak=Math.max(peak,result.peak);
  }
  assert(loops>=9);
  console.log(`PASS ${rate} Hz. ${recordings.length} recordings, ${clips} cues, ${loops} rendered loop joins. Peak ${peak.toFixed(4)}, largest join delta ${largestJump.toFixed(4)}.`);
 }
}finally{await browser.close()}
