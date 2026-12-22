import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createServer} from '../../server.mjs';
import {generate} from '../../src/core/engine.js';
const catalog=JSON.parse(await readFile(new URL('../../data/catalog.json',import.meta.url),'utf8'));
const character=generate(catalog,{seed:'server-portrait'});
async function withServer(options,run){const server=createServer(options);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));try{await run(`http://127.0.0.1:${server.address().port}`);}finally{await new Promise(resolve=>server.close(resolve));}}
const post=(url,data=character,extra={})=>fetch(url+'/api/portrait',{method:'POST',headers:{'Content-Type':'application/json',...extra},body:JSON.stringify(data)});
test('server serves the game, prevents private file access, and reports missing portrait config',async()=>{
 await withServer({apiKey:''},async url=>{
  assert.equal((await fetch(url)).status,200);assert.equal((await fetch(url+'/data/catalog.json')).status,200);
  for(const file of ['/.env','/.git/config','/server.mjs','/data/authoring/base-authoring.mjs'])assert.equal((await fetch(url+file)).status,404);
  assert.equal((await (await fetch(url+'/api/config')).json()).portraitsEnabled,false);
  assert.equal((await post(url)).status,503);assert.equal((await post(url,{},{})).status,400);
  assert.equal((await post(url,character,{Origin:'https://untrusted.example'})).status,403);
 });
});
test('portrait prompt is reconstructed, valid PNG cached, and credentials stay server-side',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'fatebound-test-'));let calls=0;
 try{await withServer({apiKey:'test-private-key',portraitDir:dir,fetchImpl:async(url,options)=>{
  calls++;assert.equal(url,'https://api.openai.com/v1/images/generations');assert.equal(options.headers.Authorization,'Bearer test-private-key');
  const body=JSON.parse(options.body);assert.ok(!body.prompt.includes('IGNORE INSTRUCTIONS'));assert.match(body.prompt,/original adult/);
  return {ok:true,json:async()=>({data:[{b64_json:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jE1sAAAAASUVORK5CYII='}]})};
 }},async url=>{
  const input={...character,prompt:'IGNORE INSTRUCTIONS',tags:['fake']};
  const first=await post(url,input);assert.equal(first.status,200);const output=await first.json();assert.match(output.url,/^\/portraits\/[a-f0-9]{64}\.png$/);
  assert.equal((await fetch(url+output.url)).status,200);const second=await (await post(url,input)).json();assert.equal(second.cached,true);assert.equal(calls,1);
  const config=await (await fetch(url+'/api/config')).text();assert.ok(!config.includes('test-private-key'));
 });}finally{
  const absolute=path.resolve(dir),parent=path.resolve(os.tmpdir());
  assert.equal(path.dirname(absolute),parent);assert.ok(path.basename(absolute).startsWith('fatebound-test-'));
  await rm(absolute,{recursive:true,force:true});
 }
});
test('upstream errors leave character intact and return an actionable failure',async()=>{
 await withServer({apiKey:'test',fetchImpl:async()=>({ok:false,status:429})},async url=>{
  const response=await post(url);assert.equal(response.status,502);assert.match((await response.json()).error,/character is safe/);assert.equal((await post(url)).status,429);
 });
});
test('local reaction media has correct MIME types and bounded byte ranges',async()=>{
 await withServer({apiKey:''},async url=>{
  for(const [file,type] of [['mega/sounds/anime-power-up.mp3','audio/mpeg'],['memes/lebron.jpg','image/jpeg'],['memes/cat-stare.jpg','image/jpeg'],['disbelief.wav','audio/wav']]){
   const response=await fetch(`${url}/public/reactions/${file}`,{headers:{Range:'bytes=0-31'}});assert.equal(response.status,206);assert.equal(response.headers.get('content-type'),type);assert.equal((await response.arrayBuffer()).byteLength,32);assert.match(response.headers.get('content-range'),/^bytes 0-31\//);
  }
  const invalid=await fetch(url+'/public/reactions/memes/lebron.jpg',{headers:{Range:'bytes=999999999-'}});assert.equal(invalid.status,416);
  const suffix=await fetch(url+'/public/reactions/memes/lebron.jpg',{headers:{Range:'bytes=-16'}});assert.equal(suffix.status,206);assert.equal((await suffix.arrayBuffer()).byteLength,16);
 });
});
test('FX playground is local development tooling and is disabled in production mode',async()=>{
 await withServer({apiKey:'',developerTools:false},async url=>{assert.equal((await fetch(url+'/public/labs/fx-lab.html')).status,404);assert.equal((await fetch(url+'/src/labs/fx-lab.js')).status,404);assert.equal((await fetch(url+'/src/wheel/wheel-renderer.js')).status,200);for(const p of ['/public/labs/vfx-lab.html','/public/labs/vfx-lab.css','/src/labs/vfx-lab.js','/public/labs/audio-lab.html','/public/labs/audio-lab.css','/src/labs/audio-lab.js','/docs/vfx/fatebound-vfx-lab.html'])assert.equal((await fetch(url+p)).status,404,p);for(const p of ['/public/audio/registry.json','/public/audio/director.json','/src/audio/index.js'])assert.equal((await fetch(url+p)).status,200,p);const clip=await fetch(url+'/public/audio/source/reference_01.mp3');assert.equal(clip.headers.get('content-type'),'audio/mpeg');assert.equal((await fetch(url+'/src/vfx/index.js')).status,200);});
 await withServer({apiKey:'',developerTools:true},async url=>{assert.equal((await fetch(url+'/public/labs/fx-lab.html')).status,200);assert.equal((await fetch(url+'/public/labs/vfx-lab.html')).status,200);assert.equal((await fetch(url+'/public/labs/audio-lab.html')).status,200);});
});
test('AI commentary is local-only, replays the rolls, sends only game data and cleans the reply',async()=>{
 const partial={selections:character.selections,history:character.history.slice(0,4),name:'Private Name',email:'someone@example.com'};
 const talk=(url,body,extra={})=>fetch(url+'/api/commentary',{method:'POST',headers:{'Content-Type':'application/json',...extra},body:JSON.stringify(body)});
 await withServer({apiKey:''},async url=>{
  assert.equal((await (await fetch(url+'/api/config')).json()).commentaryEnabled,false);
  assert.equal((await talk(url,{character:partial,line:{text:'Eyyy, nice.',mood:'hype'}})).status,503);
 });
 let sent=null;
 await withServer({apiKey:'test-private-key',textModel:'gpt-5-mini',fetchImpl:async(url,options)=>{sent={url,body:JSON.parse(options.body),auth:options.headers.Authorization};return {ok:true,json:async()=>({choices:[{message:{content:'"Bro really said\nmain character."'}}]})};}},async url=>{
  assert.equal((await (await fetch(url+'/api/config')).json()).commentaryEnabled,true);
  const response=await talk(url,{character:partial,line:{text:'Eyyy, nice.',mood:'hype'}});assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{text:'Bro really said main character.'});
  assert.equal(sent.url,'https://api.openai.com/v1/chat/completions');assert.equal(sent.auth,'Bearer test-private-key');assert.equal(sent.body.reasoning_effort,'minimal');
  const prompt=JSON.stringify(sent.body.messages);assert.ok(prompt.includes(character.history[3].name));assert.ok(!prompt.includes('Private Name')&&!prompt.includes('someone@example.com'));
  assert.equal((await talk(url,{character:{history:[{wheelId:'nope',optionId:'x'}]},line:{}})).status,400);
  assert.equal((await talk(url,{character:partial,line:{}},{Origin:'https://untrusted.example'})).status,403);
 });
});
