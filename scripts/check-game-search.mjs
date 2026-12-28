// Run with Node 22+. Optional --sync refreshes the collection and image sitemap from the cards.
// The human-written descriptions, titles, URLs and last-modified dates stay under editorial control.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

const root = path.resolve(import.meta.dirname,'..');
const base = 'https://broshere.com';
const hubPath = 'games/gameindex.html';
const sync = process.argv.includes('--sync');
const read = file => fs.readFileSync(path.resolve(root,file),'utf8');
const changes = new Map();
function localPath(url){
  const u = new URL(url);
  assert.equal(u.origin,base,url+' must be hosted on Broshere');
  assert(!u.search && !u.hash && !u.username && !u.password,'Expected a clean public URL for '+url);
  let file=decodeURIComponent(u.pathname.slice(1));
  if(!file||file.endsWith('/'))file+='index.html';
  assert(path.resolve(root,file).startsWith(root+path.sep),'Invalid project path');
  return file;
}
function plain(value){
  return value.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'")
    .replaceAll('&middot;','·').replaceAll('&lt;','<').replaceAll('&gt;','>');
}
const schemaPattern=/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i;
const schemaOf=source=>JSON.parse(source.match(schemaPattern)?.[1]||'null');
const attr=(tag,key)=>plain(tag?.match(new RegExp('\\s'+key+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1]||'');
function metas(head){
  const result=new Map();
  for(const tag of head.match(/<meta\b[^>]+>/gi)||[]){
    const name=attr(tag,'name')||attr(tag,'property');
    if(!name||!['robots','description','twitter:card'].includes(name)&&!name.startsWith('og:'))continue;
    assert(!result.has(name),'Duplicate metadata for '+name);
    result.set(name,attr(tag,'content'));
  }
  return key=>result.get(key);
}
function dimensions(file){
  const data=fs.readFileSync(path.join(root,file));
  assert(data.length>4&&data.readUInt16BE(0)===0xffd8&&data.readUInt16BE(data.length-2)===0xffd9,file+' must be a complete JPEG');
  for(let i=2;i+9<data.length;){
    assert.equal(data[i],255,file+' has an invalid JPEG marker');
    while(data[i]===255)i++;
    const code=data[i++],size=data.readUInt16BE(i);
    if([0xc0,0xc1,0xc2].includes(code))return [data.readUInt16BE(i+5),data.readUInt16BE(i+3)];
    if(size<2||code===0xda)break;
    i+=size;
  }
  throw Error('Missing JPEG dimensions in '+file);
}
const gameTitles=new Set(), gameDescriptions=new Set(), images=new Set();
function checkHead(file,type){
  const source=read(file);
  const head=source.slice(0,source.indexOf('</head>'));
  const title=plain(head.match(/<title>([^<]+)<\/title>/i)?.[1]||'');
  const canonical=(head.match(/<link\b[^>]*>/gi)||[]).filter(tag=>attr(tag,'rel')==='canonical');
  assert.equal(canonical.length,1,file+' needs one canonical URL');
  const url=attr(canonical[0],'href');
  assert.equal(localPath(url),file,'Canonical target for '+file);
  const meta=metas(head), description=meta('description'), image=meta('og:image'), alt=meta('og:image:alt');
  assert(title&&description,file+' needs a title and description');
  assert.match(meta('robots')||'',/max-image-preview:large/,file);
  assert(!/(noindex|noimageindex|nosnippet|none)/i.test(meta('robots')),file+' has a restricted search preview');
  assert.equal(meta('og:url'),url,file+' social URL');
  assert(meta('og:title')&&meta('og:description')&&alt,file+' social title, summary or image description');
  assert.equal(meta('twitter:card'),'summary_large_image',file);
  const dims=dimensions(localPath(image));
  assert.equal(dims.join('x'),meta('og:image:width')+'x'+meta('og:image:height'),file+' social image dimensions');
  assert(dims[0]>=1200&&dims[0]*dims[1]>=300000&&Math.abs(dims[0]/dims[1]-16/9)<.02,'Check preview dimensions for '+file);
  const schema=schemaOf(head);
  assert.equal(schema?.['@type'],type,file+' schema type');
  assert.equal(schema['@context'],'https://schema.org',file+' schema context');
  assert.equal(schema.url,url,file+' schema URL');
  assert.equal(schema.description,description,file+' schema description');
  if(type==='VideoGame'){
    assert(!gameTitles.has(title),'Duplicate game title '+title);
    assert(!gameDescriptions.has(description),'Duplicate game description '+description);
    assert(!images.has(image),'Duplicate game image '+image);
    gameTitles.add(title);gameDescriptions.add(description);images.add(image);
    assert(schema.name&&title.toLowerCase().includes(schema.name.toLowerCase()),file+' game name should be in the title');
    assert.equal(schema.image,image,file+' schema image');
    assert.equal(schema.isAccessibleForFree,true,file+' free play');
    assert(source.includes('id="how-to-play"')||/href="(?:\.\.\/)+guides\/[^"]+\.html"/.test(source),file+' game guide');
  }
  return {title,url,description,image,alt,schema,source};
}

checkHead('index.html','WebSite');
const hub=checkHead(hubPath,'CollectionPage');
const games=[];
for(const card of hub.source.matchAll(/<a\b([^>]*\bclass="[^"]*\bapp-card\b[^"]*"[^>]*)>([\s\S]*?)<\/a>/gi)){
  const link=attr(card[0].split('>')[0],'href');
  const file=localPath(new URL(link,hub.url));
  assert(file.startsWith('games/')&&file.endsWith('.html'),file+' should be an HTML game');
  const game=checkHead(file,'VideoGame');
  const thumb=card[2].match(/<img\b[^>]+>/i)?.[0];
  assert(thumb,file+' missing cover on games page');
  assert.equal(new URL(attr(thumb,'src'),hub.url).href,game.image,file+' preview on games page');
  assert.equal(attr(thumb,'alt'),game.alt,file+' alt text should match the displayed image');
  assert.equal(attr(thumb,'width')+'x'+attr(thumb,'height'),dimensions(localPath(game.image)).join('x'),file+' card dimensions');
  assert(plain(card[2]).includes(game.schema.name),file+' missing name on card');
  games.push({name:game.schema.name,url:game.url,image:game.image});
}
assert(games.length>0,'No cards found');
const list={
  '@type':'ItemList',numberOfItems:games.length,
  itemListElement:games.map(({name,url},i)=>({'@type':'ListItem',position:i+1,name,url}))
};
const collection={...hub.schema,image:games.slice(0,3).map(g=>g.image),mainEntity:list};
if(!isDeepStrictEqual(hub.schema,collection)){
  assert(sync,'Out-of-date collection. Check the cards, then run with --sync.');
  const json=JSON.stringify(collection,null,2).replaceAll('<','\\u003c');
  changes.set(hubPath,hub.source.replace(schemaPattern,tag=>tag.replace(schemaPattern.exec(tag)[1],()=>'\n'+json+'\n')));
}
assert(hub.title.startsWith(games.length+' ')&&hub.description.includes(games.length+' free'), 'Review the game count in the hub title and description');

const imageNs='xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"';
const originalMap=read('sitemap.xml');
let xml=originalMap;
if(!xml.includes(imageNs))xml=xml.replace(/<urlset\b[^>]*>/,tag=>tag.slice(0,-1)+' '+imageNs+'>');
const remaining=new Map(games.map(g=>[g.url,g.image]));
const urls=new Set();
xml=xml.replace(/<url>([\s\S]*?)<\/url>/g,(record,body)=>{
  const url=body.match(/<loc>([^<]+)<\/loc>/)?.[1];
  assert(url&&!urls.has(url),'Missing or duplicate sitemap URL '+url);
  localPath(url);
  urls.add(url);
  if(!remaining.has(url))return record;
  const image=remaining.get(url);
  remaining.delete(url);
  const block='<image:image><image:loc>'+image+'</image:loc></image:image>';
  if(body.includes(block))return record;
  if(body.includes('<image:image>')){
    assert.equal(body.match(/<image:image>/g).length,1,'Review multiple images on '+url);
    return record.replace(/<image:image>[\s\S]*?<\/image:image>/,block);
  }
  return '<url>'+body+block+'</url>';
});
for(const [url,image] of remaining){
  xml=xml.replace('</urlset>','  <url><loc>'+url+'</loc><image:image><image:loc>'+image+'</image:loc></image:image></url>\n</urlset>');
}
assert(urls.has(hub.url)&&urls.has(base+'/'),'Include the home and games pages in sitemap.xml');
if(xml!==originalMap){
  assert(sync,'Out-of-date image sitemap. Review the game images, then run with --sync.');
  changes.set('sitemap.xml',xml);
}
const directives=read('robots.txt');
assert(directives.includes('Sitemap: '+base+'/sitemap.xml'),'robots.txt sitemap');
assert(!/^Disallow:\s*\/(?:$|assets|games)/mi.test(directives),'Review access to game pages and images in robots.txt');
for(const [file,content] of changes){
  fs.writeFileSync(path.join(root,file),content);
  console.log('Updated '+file);
}
console.log('PASS: '+games.length+' game pages with unique previews, metadata, structured data and image sitemap entries.');

