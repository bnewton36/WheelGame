import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createCharacter,nextWheel,applyChoice,generate} from '../../src/core/engine.js';
import {validateReactions,localAsset,matchesReaction,reactionHistory,selectReaction,captionFor,REACTION_CATEGORIES,weightedReaction,createReactionMemory,prepareMemory,chooseReaction,inspectReaction,assetEligibility,reactionRandom} from '../../src/reactions/reactions.js';
import {auraChange} from '../../src/core/build-context.js';
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const manifest=JSON.parse(await readFile('public/reactions/manifest.json','utf8'));
function fixture({stats={},wheels=[],forms=[]}={}){
 const c={...catalog,universes:[{id:'test',name:'Test',weight:1}],races:[{id:'hero',name:'Hero',universe:'test',weight:1,tags:[],base:{power:30,speed:30,durability:30,control:30,skill:30,will:30,potential:30,...stats}}],affinities:[],wheels,forms};
 let state=createCharacter(c,{universe:'test',race:'hero'});
 for(const id of ['test','hero','native']){const wheel=nextWheel(c,state);state=applyChoice(c,state,wheel,id);}
 return {c,state};
}
function choice(c,state,id){return applyChoice(c,state,nextWheel(c,state),id);}
const wheel=(id,bonus={power:25})=>({id,name:id,options:[{id:'low',name:'Low',weight:99,bonus:{}},{id:'high',name:'High',weight:1,bonus}]});
test('all categories ship distinct media variants, posters, sounds and provenance',async()=>{
 assert.deepEqual(validateReactions(manifest),[]);assert.equal(manifest.categories.length,15);
 for(const category of manifest.categories){assert.ok(category.assets.length>=2);assert.notEqual(category.assets[0].poster,category.assets[1].poster);
  for(const asset of category.assets)for(const path of [asset.src,asset.poster,asset.sound].filter(Boolean))assert.ok((await stat('.'+path)).size>100);
 }
 // The bundled library is photos only.
 for(const a of manifest.categories.flatMap(c=>c.assets)){assert.match(a.src,/\.(png|jpe?g|webp)$/,a.id);assert.equal(a.mediaType,'image',a.id);}
 assert.ok(manifest.categories.flatMap(c=>c.assets).every(a=>!a.license.name.includes('AI-generated')));
 for(const ext of ['png','webp','gif','mp4','webm','jpg'])assert.equal(localAsset(`/public/reactions/custom/test.${ext}`),true);
});
test('manifest refuses traversal, remote media, invalid rules, unbounded playback and unknown categories',()=>{
 for(const path of ['https://example.com/a.gif','/public/reactions/../private.gif','/public/reactions/a.svg','/public/reactions/a.gif?x','javascript:alert(1)'])assert.equal(localAsset(path),false);
 assert.equal(localAsset('/public/reactions/custom/clip.mp4'),true);
 for(const mutate of [m=>m.categories[0].assets[0].durationMs=9000,m=>m.categories[0].when={metric:'evil',op:'eq',value:1},m=>m.categories[0].assets[0].license=null,m=>m.categories[0].id='oops']){const copy=structuredClone(manifest);mutate(copy);assert.ok(validateReactions(copy).length);}
});
test('rare streaks use actual eligible probabilities, exclude pins and do not change seeded generation',()=>{
 const {c,state:initial}=fixture({wheels:[wheel('first'),wheel('second')]});
 let state=choice(c,initial,'high');state=choice(c,state,'high');
 const trace=reactionHistory(c,state);assert.equal(trace.at(-1).context.rareStreak,2);assert.equal(trace[0].context.rare,0);assert.equal(trace[1].context.rare,0);
 assert.equal(selectReaction(c,state,manifest).category,'streak');
 const before=JSON.stringify(state);selectReaction(c,state,manifest);assert.equal(JSON.stringify(state),before);
 const actual=generate(catalog,{seed:'reaction-proof'});const result=selectReaction(catalog,actual,manifest);assert.deepEqual(result,selectReaction(catalog,actual,manifest));assert.deepEqual(actual.history,generate(catalog,{seed:'reaction-proof'}).history);
});
test('a low roll in the distant history can earn a comeback; rare misses never become lucky',()=>{
 const {c,state:initial}=fixture({wheels:[wheel('setback'),wheel('training',{power:35,speed:35,skill:35})]});
 let state=choice(c,initial,'low');state=choice(c,state,'high');
 assert.equal(reactionHistory(c,state).at(-1).context.recovery,1);assert.equal(selectReaction(c,state,manifest).category,'comeback');
 const f={id:'form',name:'Test awakening',family:'test',parents:[],requires:{},chance:99,bonus:{power:10}};
 const missed=fixture({forms:[f]});missed.state=choice(missed.c,missed.state,'dormant-form');const snapshot=reactionHistory(missed.c,missed.state).at(-1);
 assert.equal(snapshot.context.miss,1);assert.equal(snapshot.context.rare,1);assert.equal(matchesReaction(manifest.categories.find(c=>c.id==='lucky').when,snapshot.context),false);
});
test('contradiction and overpower milestones use the earned build and only trigger on crossing',()=>{
 const {c,state:initial}=fixture({stats:{power:80,control:20,potential:40,skill:40},wheels:[wheel('one'),wheel('two')]});
 let trace=reactionHistory(c,initial);assert.equal(trace[1].context.newContradiction,1);
 const state=choice(c,initial,'high');trace=reactionHistory(c,state);assert.equal(trace.at(-1).context.newContradiction,0);
 const powerful=fixture({stats:{power:78,speed:78,durability:78,control:78,skill:78,will:78},wheels:[wheel('power',{power:20,speed:20,skill:20})]});
 powerful.state=choice(powerful.c,powerful.state,'high');assert.equal(reactionHistory(powerful.c,powerful.state).at(-1).context.crossed80,1);
});
test('every category predicate recognizes its intended contextual trigger',()=>{
 const contexts={disbelief:{probability:.0005,bad:0,verdict:1},lucky:{rare:1,bad:0,verdict:1},terrible:{bad:1},comeback:{recovery:1},overpowered:{crossed80:1},contradiction:{newContradiction:1},embarrassing:{miss:1,priorMisses:2,combat:40},aura:{newAura:1,combat:75},streak:{rareStreak:3,bad:0},broken:{combat:94,families:2,crossed90:1},mastermind:{newSynergy:1},overconfidence:{glassCannon:1,combatGain:5}};
 for(const id of REACTION_CATEGORIES)assert.equal(matchesReaction(manifest.categories.find(c=>c.id===id).when,contexts[id]),true,id);
 assert.equal(captionFor('{result} • {chance} • {streak}',{entry:{name:'<literal>',probability:.025},context:{rareStreak:3}}),'<literal> • 2.50% • 3');
});
test('weighted selection uses cumulative weight boundaries and a separate repeatable stream',()=>{
 const pool=[{id:'a',weight:1},{id:'b',weight:3},{id:'c',weight:6}];
 for(const [value,id] of [[0,'a'],[.0999,'a'],[.1,'b'],[.3999,'b'],[.4,'c'],[.9999,'c']])assert.equal(weightedReaction(pool,()=>value).id,id);
 assert.equal(weightedReaction([{weight:0}],()=>0),null);assert.throws(()=>weightedReaction(pool,()=>1));
 const one=reactionRandom('seed'),two=reactionRandom('seed');assert.deepEqual(Array.from({length:10},one),Array.from({length:10},two));
});
test('eligibility enforces wheel, contextual tags, race, bloodline and additional conditions',()=>{
 const asset={...manifest.categories[0].assets[0],tags:['rare'],wheelCategories:['awakening'],raceConditions:{races:['db-saiyan'],bloodlines:['saiyan'],excludeRaces:['human']},conditions:{metric:'combat',op:'gte',value:80}};
 const context={wheelCategory:'awakening',raceId:'db-saiyan',bloodlines:['saiyan'],tags:['rare'],combat:90};
 assert.equal(assetEligibility(asset,context),null);
 for(const change of [{wheelCategory:'training'},{raceId:'human'},{bloodlines:['human']},{tags:['bad']},{combat:50}])assert.ok(assetEligibility(asset,{...context,...change}));
});
test('highest priority eligible rule wins; an exhausted category yields to the next eligible rule',()=>{
 const {c,state}=fixture({wheels:[wheel('a'),wheel('b')]});let s=choice(c,state,'high');s=choice(c,s,'high');
 const snapshot=reactionHistory(c,s).at(-1),memory=prepareMemory(null,'run',snapshot.context.rolls);
 assert.equal(inspectReaction(snapshot,manifest,memory).winner.rule.id,'streak');
 const copy=structuredClone(manifest);copy.categories.find(c=>c.id==='streak').assets.forEach(a=>a.enabled=false);
 assert.notEqual(inspectReaction(snapshot,copy,memory).winner?.rule.id,'streak');
});
test('full history exposes bad streaks, lineage, synergy, story tags and independent aura deltas',()=>{
 const {c,state}=fixture({wheels:[wheel('a'),wheel('b'),wheel('c')]});
 c.races[0].tags=['hero-blood'];c.wheels[2].options[0].storyTags=['humiliation'];c.wheels[2].options[0].synergies=['precision'];
 let s=state;for(let i=0;i<3;i++)s=choice(c,s,'low');
 const history=reactionHistory(c,s),context=history.at(-1).context;
 assert.equal(context.badStreak,3);assert.ok(context.bloodlines.includes('hero-blood'));assert.ok(context.synergies.includes('precision'));assert.ok(context.storyTags.includes('humiliation'));assert.equal(context.newSynergy,1);
 assert.equal(context.aura,history.reduce((n,h)=>n+auraChange(h.context),0));
 assert.equal(context.auraDelta,-1000);assert.equal(selectReaction(c,s,manifest).category,'terrible');
 const before=JSON.stringify(s);const disabled=structuredClone(manifest);disabled.categories.forEach(c=>c.assets.forEach(a=>a.enabled=false));
 selectReaction(c,s,disabled);assert.equal(JSON.stringify(s),before);assert.deepEqual(reactionHistory(c,s).map(h=>h.context),history.map(h=>h.context));
});
test('caption history and media-family cooldowns survive serialization and fuel callbacks only within the run',()=>{
 const {c,state}=fixture({wheels:[wheel('setback'),wheel('recovery',{power:35,speed:35,skill:35})]});
 let s=choice(c,state,'low'),snapshot=reactionHistory(c,s).at(-1),memory=prepareMemory(null,'actual-run',snapshot.context.rolls);
 const first=chooseReaction(snapshot,manifest,memory,'caption-test');assert.ok(first);assert.ok(['terrible','embarrassing'].includes(first.category));
 memory=JSON.parse(JSON.stringify(memory));s=choice(c,s,'high');snapshot=reactionHistory(c,s).at(-1);memory=prepareMemory(memory,'actual-run',snapshot.context.rolls);
 const inspection=inspectReaction(snapshot,manifest,memory);assert.equal(inspection.context.callback,'Low');assert.equal(inspection.context.comedicMoments,1);assert.equal(inspection.winner.rule.id,'comedic-callback');
 const second=chooseReaction(snapshot,manifest,memory,'caption-test');assert.notEqual(first.asset.family,second.asset.family);assert.notEqual(first.caption,second.caption);
 const newRun=prepareMemory(memory,'another-run',1);assert.equal(inspectReaction(snapshot,manifest,newRun).context.comedicMoments,0);
});
test('manifest validates all v2 selection fields and accepts new data-only categories',()=>{
 for(const change of [a=>a.weight=0,a=>a.cooldown=-1,a=>a.preset='unknown',a=>a.mediaType='video',a=>a.wheelCategories=[],a=>a.raceConditions={races:'saiyan'},a=>a.conditions={metric:'combat',op:'gte',value:'oops'}]){const copy=structuredClone(manifest);change(copy.categories[0].assets[0]);assert.ok(validateReactions(copy).length);}
 const copy=structuredClone(manifest),extra=structuredClone(copy.categories[0]);extra.id='new-agenda';extra.assets.forEach(a=>{a.id=`new-${a.id}`;a.category=extra.id;});copy.categories.push(extra);assert.deepEqual(validateReactions(copy),[]);
});
test('category cooldowns and asset rotation survive a fresh director and full history replay',()=>{
 const {c,state:initial}=fixture({wheels:Array.from({length:10},(_,i)=>wheel(`step-${i}`))});let state=initial;const events=[];
 for(let i=0;i<10;i++){state=choice(c,state,'high');const event=selectReaction(c,state,manifest);if(event)events.push(event);}
 const streaks=events.filter(e=>e.category==='streak');assert.ok(streaks.length>=2);assert.notEqual(streaks[0].asset.src,streaks[1].asset.src);
 const restored=JSON.parse(JSON.stringify(state));assert.deepEqual(selectReaction(c,restored,manifest),selectReaction(c,state,manifest));
 for(let i=0;i<events.length;i++)for(let j=i+1;j<events.length;j++)if(events[j].context.rolls-events[i].context.rolls<=5)assert.notEqual(events[j].asset.family,events[i].asset.family);
});

test('all new image scenarios are valid, specific and share the original image cooldown',()=>{
 const scenarios=manifest.categories.flatMap(c=>c.assets).filter(a=>a.id.startsWith('scenario-'));
 assert.equal(scenarios.length,24);
 for(const a of scenarios){assert.ok(a.conditions);assert.ok(a.priority>=0);assert.ok(manifest.categories.flatMap(c=>c.assets).some(original=>original.id.startsWith('user-')&&original.family===a.family&&original.src===a.src),a.id);}
 const context={rolls:10,pinned:0,bad:1,badStreak:4,rare:0,tags:['bad'],raceId:'test',wheelId:'training',wheelCategory:'training'};
 const snapshot={entry:{name:'Disaster',optionId:'bad',probability:.5},context},memory=prepareMemory(null,'scenario-run',10);
 const inspection=inspectReaction(snapshot,manifest,memory);assert.equal(inspection.winner.rule.id,'three-roll-fumble');
 assert.ok(inspection.winner.pool.some(p=>p.asset.id.startsWith('scenario-')));assert.ok(inspection.winner.pool.every(p=>p.asset.mediaType==='image'));
 const first=chooseReaction(snapshot,manifest,memory,'scenario-family');assert.doesNotMatch(first.caption,/\{\w+\}/);
 const next=prepareMemory(memory,'scenario-run',11),second=chooseReaction({...snapshot,context:{...context,rolls:11}},manifest,next,'scenario-family');
 assert.notEqual(second?.asset.family,first.asset.family);
});

test('specific variants fall back to generic media without bypassing cooldown or hard conditions',()=>{
 const snapshot={entry:{name:'Setback',probability:.5},context:{rolls:10,bad:1,badStreak:3,pinned:0,tags:['bad']}};
 const memory=prepareMemory(null,'specific-fallback',10);
 for(const a of manifest.categories.find(c=>c.id==='terrible').assets.filter(a=>a.conditions))memory.lastAsset[a.family]={turn:10,cooldown:5};
 const row=inspectReaction(snapshot,manifest,memory).rows.find(r=>r.rule.id==='three-roll-fumble');
 assert.ok(row.pool.length);assert.ok(row.pool.every(p=>!p.asset.conditions));
 const invalid=structuredClone(manifest);invalid.categories[0].assets[0].priority=Infinity;assert.match(validateReactions(invalid).join(),/Invalid asset priority/);
});

test('no-powers and journey-ending rules use actual game context and keep captions complete',()=>{
 const rule=manifest.rules.find(r=>r.id==='no-additional-powers');
 assert.equal(matchesReaction(rule.when,{wheelId:'gift-eligibility',tags:[]}),true);
 assert.equal(matchesReaction(rule.when,{wheelId:'gift-eligibility',tags:['gifted']}),false);
 for(const ended of ['retired','fallen']){
  const context={ended,phase:'journey',years:53,rolls:70,pinned:0,bad:Number(ended==='fallen'),tags:[]},snapshot={entry:{name:'Final chapter',optionId:ended,probability:.5},context};
  const event=chooseReaction(snapshot,manifest,prepareMemory(null,ended,70),'journey-end');
  assert.equal(event.ruleId,`journey-${ended==='retired'?'retirement':'fallen'}`);assert.equal(event.asset.id,`scenario-${ended==='retired'?'retirement':'fallen'}`);assert.doesNotMatch(event.caption,/\{\w+\}/);
 }
});
