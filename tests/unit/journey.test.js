import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {generate,replayCharacter,portraitPrompt} from '../../src/core/engine.js';
import {beginLife,nextJourneyWheel,journeyOptions,rollJourney,replayLife,journeyRecord,sanitizeJourney,simulateLife,
 validateJourney,journeyStream,lifeSummary,lifePortraitDetails,meterTier,fill,MAX_JOURNEY_ROLLS} from '../../src/journey/journey.js';
import {lifeSnapshots} from '../../src/core/life-context.js';
import {validateCommentary,inspectCommentary} from '../../src/commentary/commentary.js';
import {rollCount} from '../../src/core/character-record.js';
import {createServer} from '../../server.mjs';
const catalog=JSON.parse(await readFile(new URL('../../data/catalog.json',import.meta.url),'utf8'));
const library=JSON.parse(await readFile(new URL('../../public/commentary/lines.json',import.meta.url),'utf8'));
const J=catalog.journey,wheel=id=>J.wheels.find(w=>w.id===id);
const base=(seed,creation=2)=>generate(catalog,{seed,creation});

test('the journey catalog is valid and starts with the title, then "What do you do now?"',()=>{
 assert.deepEqual(validateJourney(catalog),[]);
 assert.equal(J.first,'title');assert.equal(wheel(J.main).name,'What do you do now?');
 const actions=wheel(J.main).options.map(o=>o.id);
 for(const id of ['retire','study','train','weapon-enhance','learn-power','invent-spell','relationship','allies','treasure','war','prison','organization','quest','business','rank','explore'])
  assert.ok(actions.includes(id),`missing action ${id}`);
 const s=beginLife(catalog,base('journey-start'));assert.equal(nextJourneyWheel(catalog,s).id,'title');
 const after=rollJourney(catalog,s,journeyStream('journey-start')).state;assert.equal(nextJourneyWheel(catalog,after).id,J.main);
 assert.ok(after.life.title);
});

test('journey ids do not collide with creation wheels, and creation is untouched by the journey',()=>{
 const creationIds=new Set(catalog.wheels.map(w=>w.id));
 for(const w of J.wheels)if(!w.reuse||w.reuse.startsWith('@'))assert.ok(!creationIds.has(w.id)||w.id===w.reuse,`journey wheel ${w.id} shadows a creation wheel`);
 for(const seed of ['c1','c2','c3']){
  const character=base(seed),before=JSON.stringify(character);
  simulateLife(catalog,character);assert.equal(JSON.stringify(character),before,'simulating a life must not mutate the character');
  const strip=({id,createdAt,...rest})=>rest;assert.deepEqual(strip(replayCharacter(catalog,character)),strip(replayCharacter(catalog,JSON.parse(before))));
 }
});

test('a life is deterministic for a seed, replays exactly, and differs between seeds',()=>{
 const character=base('journey-determinism'),a=simulateLife(catalog,character),b=simulateLife(catalog,character);
 assert.deepEqual(a.life.history,b.life.history);
 const replayed=replayLife(catalog,character,journeyRecord(a));
 assert.deepEqual(replayed.life,a.life);assert.deepEqual(replayed.stats,a.stats);assert.deepEqual(replayed.tags,a.tags);
 // Seeds that share a suffix must not share a life (the creation stream has that weakness).
 const firsts=new Set(['life-7','life-42','life-107','life-1042'].map(seed=>simulateLife(catalog,base(seed)).life.history.slice(0,4).map(h=>h.optionId).join()));
 assert.equal(firsts.size,4);
});

test('every life ends, by retiring or falling, within the limits',()=>{
 for(let i=0;i<150;i++){
  const life=simulateLife(catalog,base('end-'+i,i%3?2:1));
  assert.ok(['retired','fallen'].includes(life.life.ended),life.life.ended);
  assert.ok(life.stats.actions<=J.maxActions);assert.ok(life.life.history.length<MAX_JOURNEY_ROLLS);
  assert.equal(nextJourneyWheel(catalog,life),null);
  assert.ok(!life.tags.some(t=>t.startsWith('story:')),'storyline flags are cleared when a storyline ends');
  for(const h of life.life.history)assert.ok(h.probability>0&&h.probability<=1);
 }
});

test('storylines keep spinning until resolved and remember what happened',()=>{
 let seen=0;
 for(let i=0;i<300&&seen<5;i++){
  const life=simulateLife(catalog,base('story-'+i));
  const rel=life.life.history.filter(h=>h.wheelId==='relationship');if(rel.length<3)continue;seen++;
  const last=rel.at(-1);assert.ok(last.story.end,'the last relationship event resolves it');
  assert.deepEqual(last.story.path,rel.slice(-last.story.events).map(h=>h.optionId),'each event carries the whole storyline path');
  const race=life.life.history[life.life.history.indexOf(rel[0])-1];assert.equal(race.wheelId,'partner-race');
 }
 assert.ok(seen>=3,'some relationships run for several events');
 // Past the limit only endings remain.
 const s=beginLife(catalog,base('story-limit'));s.life.story={id:'relationship',events:wheel('relationship').max,path:[],names:[]};
 assert.ok(journeyOptions(catalog,s,'relationship').every(o=>o.end));
});

test('reused wheels update the character: study re-rolls IQ, powers are added, the godly weapon arrives',()=>{
 let study=0,power=0,godly=0;
 for(let i=0;i<400&&!(study&&power&&godly);i++){
  const character=base('reuse-'+i),life=simulateLife(catalog,character);
  const hist=life.life.history,replay=lifeSnapshots(catalog,character,life);
  hist.forEach((h,k)=>{
   const prev=k?replay[k-1].state:beginLife(catalog,character),next=replay[k].state;
   if(h.wheelId==='study'&&next.profile){study++;assert.equal(next.profile.iq,h.optionId);}
   if(h.wheelId==='learn-power'){power++;assert.ok(next.abilities.length>prev.abilities.length||next.history.length>=prev.history.length);}
   if(h.wheelId==='godly-weapon'){godly++;assert.ok(next.life.items.some(it=>it.kind==='weapon'&&it.active&&it.name===h.name));}
  });
 }
 assert.ok(study&&power&&godly,`study ${study} power ${power} godly ${godly}`);
});

test('tampered or foreign journey records are rejected; missing journeys are fine',()=>{
 const character=base('journey-tamper'),life=simulateLife(catalog,character),record=journeyRecord(life);
 assert.deepEqual(sanitizeJourney(catalog,character,record),record);
 assert.equal(sanitizeJourney(catalog,character,null),null);
 assert.equal(sanitizeJourney(catalog,character,{history:[{wheelId:'action',optionId:'retire'}]}),null,'skipping the title');
 const forged=structuredClone(record);forged.history[0].optionId='not-a-title';assert.equal(sanitizeJourney(catalog,character,forged),null);
 assert.equal(sanitizeJourney(catalog,character,{history:new Array(MAX_JOURNEY_ROLLS+1).fill(record.history[0])}),null);
 const other=base('journey-other');assert.notEqual(JSON.stringify(sanitizeJourney(catalog,other,record)),JSON.stringify(record));
 // A creation record without a journey (every save before this feature) still loads.
 assert.doesNotThrow(()=>replayCharacter(catalog,JSON.parse(JSON.stringify(character))));
 assert.equal(rollCount(character),character.history.length);
 assert.equal(rollCount({...character,journey:record}),character.history.length+record.history.length);
});

test('the legacy summary, tiers and portrait details describe the life',()=>{
 const character=base('journey-summary'),life=simulateLife(catalog,character),summary=lifeSummary(catalog,life);
 assert.ok(summary);assert.equal(typeof meterTier('wealth',0),'string');assert.equal(meterTier('renown',100),'Mythic');
 assert.equal(lifePortraitDetails(catalog,null),'');assert.ok(lifePortraitDetails(catalog,life).length>0);
 assert.equal(fill('Founder of {org}',{org:{name:'A guild'}}),'Founder of a guild');
 assert.equal(fill('{org} rises',{org:{name:'A guild'}}),'A guild rises');
});

test('journey commentary is valid, fills every template and reacts to the story',()=>{
 assert.deepEqual(validateCommentary(library),[]);
 const spoken=new Set();let rolls=0;
 for(let i=0;i<120;i++){
  const character=base('comment-'+i),life=simulateLife(catalog,character);const commentary=[];
  for(const snapshot of lifeSnapshots(catalog,character,life)){
   rolls++;const r=inspectCommentary(snapshot,library,{commentary,seed:'t'+i});
   if(!r.winner)continue;assert.doesNotMatch(r.text,/\{\w+\}/,r.winner.id);spoken.add(r.winner.id);
   commentary.push({id:r.winner.id,mood:r.winner.mood,roll:snapshot.context.rolls});
  }
 }
 assert.ok(rolls>1000);
 for(const id of ['retire-normal','deed-train','power-any'])assert.ok(spoken.has(id),id);
 // A callback: burning the letters reads differently when someone had been investigating.
 const line=library.lines.find(l=>l.id==='rel-letters-burned');assert.match(JSON.stringify(line.when),/storyPath/);
});

test('the server portrait prompt is unchanged without a journey and grows with one',async()=>{
 const character=generate(catalog,{seed:'journey-portrait'}),life=simulateLife(catalog,character),prompts=[];
 // The server allows one generation per 30 s, so each request gets its own server.
 const once=async body=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'fatebound-test-'));
  const server=createServer({apiKey:'k',portraitDir:dir,fetchImpl:async(url,options)=>{prompts.push(JSON.parse(options.body).prompt);
   return {ok:true,json:async()=>({data:[{b64_json:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jE1sAAAAASUVORK5CYII='}]})};}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{return (await fetch(`http://127.0.0.1:${server.address().port}/api/portrait`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).status;}
  finally{await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true});}
 };
 assert.equal(await once(character),200);
 assert.equal(await once({...character,journey:journeyRecord(life)}),200);
 assert.equal(await once({...character,journey:{history:[{wheelId:'action',optionId:'retire'}]}}),400);
 assert.equal(prompts.length,2);
 assert.equal(prompts[0],portraitPrompt(catalog,replayCharacter(catalog,character)));
 assert.ok(prompts[1].startsWith(prompts[0])&&prompts[1].length>prompts[0].length);
});

test('journey training raises Power and Power mastery, never lowers them, and is hidden from older characters',()=>{
 for(const [wheelId,slot] of [['train-power-level','powerLevel'],['train-power-mastery','powerMastery']]){
  const life=beginLife(catalog,base('raise',4)),def=catalog.journey.wheels.find(w=>w.id===wheelId);
  life.life.queue=[wheelId];
  const rank=id=>catalog.wheels.find(w=>w.slot===slot).options.find(o=>o.id===id).rank;
  for(const o of nextJourneyWheel(catalog,life).options)assert.ok(rank(o.source.option)>=rank(life.profile[slot]),def.id);
 }
 const offered=creation=>{const life=beginLife(catalog,base('raise',creation));life.life.queue=['train-focus'];return nextJourneyWheel(catalog,life).options.map(o=>o.id);};
 assert.ok(offered(4).includes('power-level')&&offered(4).includes('power-mastery'));
 assert.ok(!offered(3).includes('power-level')&&!offered(3).includes('power-mastery'));
});
