import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {generate,replayCharacter} from '../../src/core/engine.js';
import {beginLife,nextJourneyWheel} from '../../src/journey/journey.js';
import {abilityBrief,ensureAbilityText,validateAbilityResponse,abilityMessages,applyAiText,awaitingAi,sanitizeAbilityText,signatureOf,FIELDS,proceduralText} from '../../src/abilities/abilities.js';
import {ABILITY_FLAVOR} from '../../src/abilities/ability-flavor.js';
import {DISCIPLINE_FLAVOR} from '../../src/abilities/discipline-flavor.js';
import {providersFromEnv,writeAbilities} from '../../src/abilities/ability-service.js';
import {createServer} from '../../server.mjs';

const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const gifted=Array.from({length:200},(_,i)=>generate(catalog,{seed:'gift-'+i})).filter(c=>c.profile.giftCount);
const one=gifted[0],facts=abilityBrief(catalog,one).facts;
const reply=(brief,patch={})=>({abilities:brief.abilities.map(a=>({key:a.key,...Object.fromEntries(FIELDS.map(f=>[f,'Plain '+f+' text.'])),name:'Quiet '+a.key,...patch}))});
const record=c=>({selections:c.selections,history:c.history});

test('the ability catalog is large and weighted, and every race has a racial ability',()=>{
 const pool=catalog.wheels.find(w=>w.id==='gift-1').options;
 assert.ok(pool.length>=300,String(pool.length));
 assert.equal(new Set(pool.map(o=>o.id)).size,pool.length);
 for(const name of ['Levitation','Darkness Manipulation','Regeneration','Gravity Manipulation','Reality Warping','Bubble Manipulation'])assert.ok(pool.some(o=>o.name===name),name);
 assert.ok(catalog.races.every(r=>r.racial?.name&&r.racial.description));
});

test('eligibility decides, the count wheel sets how many, and abilities never repeat',()=>{
 let none=0;
 for(let i=0;i<300;i++){
  const c=generate(catalog,{seed:'count-'+i}),rolled=c.history.filter(h=>/^gift-\d$/.test(h.wheelId));
  if(c.profile.giftEligibility==='no'){none++;assert.equal(rolled.length,0);continue;}
  assert.equal(rolled.length,['one','two','three','four','five'].indexOf(c.profile.giftCount)+1);
  assert.equal(new Set(rolled.map(h=>h.optionId)).size,rolled.length);
 }
 assert.ok(none>90&&none<210,String(none));
});

test('ruleset 5 keeps every ruleset 4 result',()=>{
 for(let i=0;i<300;i++){
  const seed='five-'+i,four=generate(catalog,{seed,creation:4}),five=generate(catalog,{seed,creation:5});
  const rolled=new Map(five.history.map(h=>[h.wheelId,h.optionId]));
  for(const h of four.history)assert.equal(rolled.get(h.wheelId),h.optionId,seed+' '+h.wheelId);
  assert.deepEqual(five.stats,four.stats);
 }
});

test('offline text is deterministic, keeps names through progression and changes no roll',()=>{
 const brief=abilityBrief(catalog,one),before=JSON.stringify(one);
 const first=ensureAbilityText('s',brief,undefined);
 assert.deepEqual(ensureAbilityText('s',brief,undefined).text,first.text);
 assert.equal(ensureAbilityText('s',brief,first.text).changed,false);
 const raised={...brief,facts:{...brief.facts,power:'Boundless',powerRank:15,powerMeaning:'No limit.'}};
 const next=ensureAbilityText('s',raised,first.text);
 for(const {key} of brief.abilities){assert.equal(next.text.entries[key].name,first.text.entries[key].name);assert.notEqual(next.text.entries[key].signature,first.text.entries[key].signature);}
 assert.equal(JSON.stringify(one),before);
});

test('AI output cannot add abilities, rename on progression, exceed the rolled Power or inject markup',()=>{
 const brief=abilityBrief(catalog,one),key=brief.abilities[0].key,low={...brief.facts,power:'Building level',powerRank:3};
 const accept=(patch,previous)=>validateAbilityResponse(reply(brief,patch),low,brief.abilities,previous);
 assert.equal(Object.keys(accept({})).length,brief.abilities.length);
 const extra=reply(brief);extra.abilities.push({...extra.abilities[0],key:'absolute-wish'});
 assert.equal(validateAbilityResponse(extra,low,brief.abilities)['absolute-wish'],undefined);
 assert.deepEqual(accept({description:'It burns entire multiverses.'}),{});
 assert.deepEqual(accept({visual:'<img src=x>'}),{});
 assert.deepEqual(accept({combat:''}),{});
 assert.equal(accept({},{[key]:{name:'Old Name'}})[key].name,'Old Name');
 assert.match(abilityMessages(low,brief.abilities)[0].content,/Never describe a larger scale than "Building level"/);
});

test('stored text is sanitized and AI text only replaces entries for the current Power and mastery',()=>{
 const brief=abilityBrief(catalog,one),{text}=ensureAbilityText('s',brief,undefined),signature=signatureOf(brief.facts);
 assert.deepEqual(sanitizeAbilityText({version:1,entries:{'../x':{},bad:{name:'<b>'}}}).entries,{});
 const entries=validateAbilityResponse(reply(brief),facts,brief.abilities);
 assert.equal(applyAiText(text,entries,'stale|signature').changed,false);
 assert.equal(awaitingAi(brief,applyAiText(text,entries,signature).text).length,0);
});

test('providers come from the environment; failures fall through; answers are cached',async()=>{
 assert.deepEqual(providersFromEnv({}),[]);
 assert.deepEqual(providersFromEnv({GEMINI_API_KEY:'a',GROQ_API_KEY:'b'}).map(p=>p.name),['gemini','groq']);
 const brief=abilityBrief(catalog,one),store=new Map();let calls=0;
 const providers=[{name:'down',async call(){throw new Error('HTTP 429');}},{name:'up',async call(){calls++;return JSON.stringify(reply(brief));}}];
 const options={providers,cache:{get:k=>store.get(k),set:(k,v)=>store.set(k,v)},digest:async text=>text};
 const first=await writeAbilities(catalog,record(one),options),second=await writeAbilities(catalog,record(one),options);
 assert.equal(Object.keys(first.entries).length,brief.abilities.length);
 assert.equal(second.cached,true);assert.equal(calls,1);
 await assert.rejects(writeAbilities(catalog,{selections:{},history:[{wheelId:'nope'}]},options));
});

test('the local endpoint writes abilities and reports when no provider is configured',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'abilities-')),brief=abilityBrief(catalog,one);
 const run=async providers=>{
  const server=createServer({apiKey:'',abilityProviders:providers,abilityDir:dir});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port;
  try{return [(await (await fetch(url+'/api/config')).json()).abilitiesEnabled,await (await fetch(url+'/api/abilities',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record(one))})).json()];}
  finally{server.close();}
 };
 try{
  assert.equal((await run([]))[0],false);
  const [enabled,result]=await run([{name:'fake',async call(){return JSON.stringify(reply(brief));}}]);
  assert.equal(enabled,true);assert.equal(Object.keys(result.entries).length,brief.abilities.length);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('learning a power on the journey reopens the ability wheel without offering owned abilities',()=>{
 const life=beginLife(catalog,replayCharacter(catalog,one));life.life.queue=['learn-power'];
 const options=nextJourneyWheel(catalog,life).options,owned=new Set(one.abilities.map(a=>a.optionId));
 assert.ok(options.length>=300-owned.size);
 assert.ok(options.every(o=>o.source.wheel==='gift-1'&&!owned.has(o.source.option)));
});

test('every additional ability and race discipline has its own hand-written text',()=>{
 const types=catalog.wheels.find(w=>w.id==='gift-1').options.map(o=>o.name);
 assert.deepEqual(types.filter(n=>!ABILITY_FLAVOR[n]),[]);
 assert.equal(Object.keys(ABILITY_FLAVOR).length,types.length);
 const skip=new Set(['aptitude','training','catalyst','equipment']);
 const disciplines=catalog.wheels.filter(w=>!w.slot&&!w.gift&&!w.since&&!skip.has(w.id)).flatMap(w=>w.options.map(o=>w.id+'-'+o.id));
 assert.deepEqual(disciplines.filter(k=>!DISCIPLINE_FLAVOR[k]),[]);
 assert.equal(Object.keys(DISCIPLINE_FLAVOR).length,disciplines.length);
 const all=[...Object.values(ABILITY_FLAVOR),...Object.values(DISCIPLINE_FLAVOR)];
 for(const f of all)for(const value of Object.values(f))assert.ok(value&&value.length<200,JSON.stringify(f));
 assert.equal(new Set(Object.values(ABILITY_FLAVOR).map(f=>f.signature)).size,types.length);
});

test('offline text scales with Power and mastery and fits the stored limits',()=>{
 const ability={key:'fire-manipulation',type:'Fire Manipulation'};
 const base={...facts,otherAbilities:[],weaknesses:[],weapons:[]};
 const at=(powerRank,masteryRank)=>proceduralText('s',{...base,powerRank,masteryRank},ability);
 assert.match(at(3,0).description,/wreck a building/);assert.match(at(13,6).description,/multiple universes/);
 assert.notEqual(at(3,0).mastery,at(3,6).mastery);
 for(const c of gifted.slice(0,60)){
  const brief=abilityBrief(catalog,c),{text}=ensureAbilityText('s',brief,undefined);
  assert.equal(Object.keys(sanitizeAbilityText(text).entries).length,brief.abilities.length);
 }
});
