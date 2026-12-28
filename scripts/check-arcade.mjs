// Exercise the rules from the published HTML. No browser or npm packages required.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const readFile = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const hub = readFile('games/gameindex.html');
const guides = readFile('guides/index.html');
const sitemap = readFile('sitemap.xml');

function check(slug, test){
  const url = 'https://broshere.com/games/' + slug + '.html';
  const html = readFile('games/' + slug + '.html');
  const info = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(info.url, url);
  assert.equal(info['@type'], 'VideoGame');
  assert.equal(sitemap.split('<loc>' + url + '</loc>').length, 2);
  assert.equal(hub.split('href="' + slug + '.html"').length, 2);
  assert(guides.includes(slug + '.html#how-to-play'));
  assert(fs.existsSync(new URL('..' + new URL(info.image).pathname, import.meta.url)));
  const rules = html.match(/function createGame\(\) \{([\s\S]*?)\n  return \{ reset, draw,/);
  assert(rules, 'Missing rules in ' + slug);

  const noop = () => {};
  const gradient = () => ({addColorStop:noop});
  const ctx = new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},
    {get:(target,key) => target[key] || noop});
  const canvas = {getContext:()=>ctx};
  const io = {result:null, saves:new Map()};
  const sandbox = {
    assert, io, canvas, ctx, document:{createElement:()=>canvas},
    stats:noop, label:noop, enable:noop, sfx:noop, animate:noop, say:noop,
    read:(k,fallback)=>io.saves.get(k) ?? fallback,
    save:(k,v)=>io.saves.set(k,v),
    finish:(title,msg,label,next)=>{ io.result={title,next}; }
  };
  vm.runInNewContext("'use strict';\n" + rules[1] + '\n' + test, sandbox, {filename:slug,timeout:30000});
  console.log('PASS',info.name);
}

check('cloud-putt', `
  // Replay a route at or below par on every island and compare with the aim preview.
  const shots=[
    [[424,168]], [[250,112],[463,420]], [[100,204],[350,112]],
    [[100,112],[350,112],[467,293]], [[301,140],[350,158],[301,140]],
    [[100,296],[250,480],[200,112],[457,157]],
    [[294,152],[100,250],[500,158]], [[130,153],[130,153]],
    [[100,434],[450,250]], [[500,204],[100,342],[100,434],[477,446]],
    [[457,148],[400,388],[400,480],[400,112],[457,148]], [[200,388],[300,112]]
  ];
  assert.equal(shots.length,islands.length);
  reset();
  for (const [i,route] of shots.entries()){
    assert.equal(index,i);
    for(const [x,y] of route){
      press(x,y); release(); const end=ghost.at(-1);
      action(0);
      for(let j=0;j<300 && rolling;j++)tick(1/30);
      assert(!rolling);
      assert.equal(sunk,end.cup);
      assert(Math.hypot(ball.x-end.x,ball.y-end.y)<.00001);
    }
    assert(sunk && strokes<=course[2]);
    for(let i=0;i<15;i++)tick(.05);
    assert.equal(records[index],strokes);
    io.result.next();
  }
  assert.equal(index,0);
`);

check('switchyard', `
  reset();press(158,239);action(0);key('p');
  const start=trains[0].t;
  tick(.05);assert.equal(trains[0].t,start);
  key('p');
  for(let i=0; i<5000 && points<50; i++){
    for(const train of trains){
      if(train.id>2) continue;
      const side=train.id===0?Math.floor(train.dest/2):train.dest%2;
      if(selected[train.id]!==side)key(String(train.id+1));
    }
    tick(.05);
  }
  assert.equal(points,50); assert.equal(lives,3);
  reset();assert.equal(record,50);
  action(0);
  for(let i=0;i<900 && lives;i++)tick(.05);
  assert.equal(lives,0);io.result.next();assert.equal(lives,3);
`);

check('moonhook', `
  reset();press();action(1);
  const t=flight.t; tick(.05);assert.equal(t,flight.t);
  key('p');
  for (let n=1;n<=120;n++){
    for(let j=0;j<60 && mode!=='orbit';j++)tick(.05);
    assert.equal(points,n*2);assert.equal(mode,'orbit');
    if(n===120)break;
    for(let j=0;j<500 && Math.cos(bearing()-angle)<.999;j++)tick(.016);
    key(' ');
  }
  for(let n=2;n>=0;n--){
    angle=bearing()+Math.PI; action(0);
    for(let i=0;i<100;i++)tick(.05);
    assert.equal(lives,n);
  }
  io.result.next();assert.equal(points,0);assert.equal(best,240);
`);

check('reef-rally', `
  reset();
  const offsets=[22,-43,8,31,-8,-41,-23,19,37,27,-36];
  for(let n=0;n<reefs.length;n++){
    assert.equal(reefNumber,n);press(300);
    let target=0, adjusted=false;
    for(let i=0;i<21000&&!over;i++){
      if(charge===6&&!surge)action(0);
      if(pearl.vy>0&&pearl.y>390&&!adjusted){target++;adjusted=true;}
      if(pearl.vy<=0)adjusted=false;
      drag(pearl.x+offsets[target%offsets.length]);
      tick([.05,.016,.033][i%3]);
      assert(Number.isFinite(pearl.x)&&Number.isFinite(pearl.y));
    }
    assert.equal(blocks.length,0);assert(over);io.result.next();
  }
  assert.equal(reefNumber,0);
`);

check('copper-grove', `
  for(stage=0;stage<total;stage++){
    reset();io.result=null;
    assert(water.size<pipes.length);
    for(let j=0;!io.result && j<3*pipes.length;j++){
      action(0);key('enter');tick(.2);
    }
    assert(io.result);assert.equal(water.size,pipes.length);
  }
`);

check('prism-post', `
  for(stage=0;stage<total;stage++){
    reset();io.result=null;
    assert(!beams.every(b=>b.hit));
    const minimum=Math.min(...answers.map(mask=>countBits(mask^layout)));
    for(let i=0;!io.result && i<minimum;i++){
      action(0);assert(tip>=0);press(px(mirrors[tip]),py(mirrors[tip]));tick(.2);
    }
    assert(io.result);assert(beams.every(b=>b.hit));assert.equal(turns.length,minimum);
  }
`);

check('ice-freight', `
  for(stage=0;stage<total;stage++){
    reset();io.result=null;
    assert(!parked(cargo));
    for(let j=0;!io.result && j<150;j++){
      action(0);assert(tip!==null);
      const d=vectors.indexOf(tip-player);
      if(j%2===0)key('arrow'+moves[d]);
      else{press(300,300);release([200,400,300,300][d],[300,300,200,400][d]);}
      tick(.15);
    }
    assert(io.result);assert(parked(cargo));
  }
`);

check('bento-band', `
  reset(); key(' ');action(0);assert.equal(phase,'peek');
  for(let j=0;j<50;j++)tick(.05);
  assert.equal(peeks,0);assert.equal(phase,'choose');
  for(let i=0;i<8;i++){
    pick(tray.indexOf(i));pick(tray.lastIndexOf(i));
    for(let j=0;j<25;j++)tick(.05);
  }
  assert.equal(score,2600);assert.equal(peeks,2);
  assert.equal(io.result.title,'Perfect lunch!');
`);

check('honey-circuit', `
  reset();press(300,300);press(300,300);
  assert.equal(total,90);
  for(let i=0;i<11;i++){
    for(let j=0;j<12;j++)tick(.05);
    if(i===5)key('s');
    const cell=cells[i*3];press(cell.x,cell.y);
    const expected=total+hiveValue();action(0);
    assert.equal(total,expected);assert.equal(picksLeftH,10-i);
    assert.equal(bee,cell.id);
  }
  for(let j=0;j<12;j++)tick(.05);
  assert.equal(io.result.title,'Harvest complete!');
`);

check('rune-vault', `
  assert.equal(codesV.length,360);
  for(const answer of codesV){
    reset();answerV=answer;io.result=null;
    for(let j=0;j<6&&!openV;j++){
      key('h');key('enter');assert(poolV.includes(answer));
    }
    assert(openV);tick(1);assert.equal(io.result.title,'Vault opened!');
  }
  assert.equal(io.saves.get('solved'),360);
`);

