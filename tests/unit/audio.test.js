import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {validateRegistry,validateDirector,normalizeAsset,LAYERS,RARITIES} from '../../src/audio/registry.js';
import {AudioDirector,chooseProfile,audioContext} from '../../src/audio/director.js';
import {AudioEngine} from '../../src/audio/engine.js';
import {Mixer} from '../../src/audio/mixer.js';
import {generate,seededRandom} from '../../src/core/engine.js';

const registry=JSON.parse(await readFile('public/audio/registry.json','utf8'));
const director=JSON.parse(await readFile('public/audio/director.json','utf8'));
const normalized={...registry,assets:registry.assets.map(a=>normalizeAsset(a,registry))};
const never=()=>.999999;

test('registry and director validate, every source file exists and every asset has provenance and loudness',async()=>{
 assert.deepEqual(validateRegistry(registry),[]);assert.deepEqual(validateDirector(director,registry),[]);
 for(const s of Object.values(registry.sources))assert.ok((await stat('.'+s.file)).size>0,s.file);
 for(const a of normalized.assets){assert.ok(a.license?.name,a.id);assert.ok(Number.isFinite(a.loudness),`${a.id} needs node scripts/measure/audio-loudness.mjs`);}
 // Every layer and every rarity can be heard, and every clip region lies inside its file.
 for(const l of LAYERS)assert.ok(normalized.assets.some(a=>a.layer===l),l);
 for(const [i] of RARITIES.entries())assert.ok(normalized.assets.some(a=>a.events.some(e=>e.startsWith('impact.'))&&a.rarityRange[0]<=i&&i<=a.rarityRange[1]&&!a.easterEgg));
 for(const a of normalized.assets.filter(a=>a.source))assert.ok(a.source.end<=13,a.id);
});
test('validation rejects broken entries without touching the engine',()=>{
 const broken=structuredClone(registry);broken.assets.push({...broken.assets[0],id:'clip-boom'});
 broken.assets.push({...broken.assets[1],id:'bad-layer',layer:'nope'},{...broken.assets[1],id:'bad-rarity',rarity:['boundless','common']},{...broken.assets[1],id:'both',synth:{recipe:'tick'}});
 const errors=validateRegistry(broken).join('\n');
 for(const text of ['repeated id','Unknown layer','Invalid rarity range','exactly one of source or synth'])assert.match(errors,new RegExp(text,'i'));
 const d=structuredClone(director);d.profiles[0].steps.push({at:0,event:'meme.nonexistent'});assert.match(validateDirector(d,registry).join(),/No sound answers meme.nonexistent/);
});
const segs=rarities=>{let start=-Math.PI/2;const arc=2*Math.PI/rarities.length;return rarities.map((rarity,i)=>{const s={option:{id:`s${i}`},index:i,rarity,start,end:start+arc,mid:start+arc/2,arc};start+=arc;return s;});};
const profileFor=(context,segments=segs(['common','uncommon','rare','common']),id='s0')=>chooseProfile(director,audioContext(context,segments,id),never).profile.id;
test('context, not rarity alone, picks the reaction',()=>{
 assert.equal(profileFor({}),'default');
 assert.equal(profileFor({bad:1,badStreak:1}),'flop');
 assert.equal(profileFor({rare:1,bad:1,badStreak:1},segs(['epic','common']),'s0'),'cursed-rare','a rare but terrible roll is comedy, not a celebration');
 assert.equal(profileFor({combatGain:12}),'big-upgrade');
 assert.equal(profileFor({rare:1},segs(['legendary','common']),'s0'),'legendary');
 assert.equal(profileFor({rare:1},segs(['mythic','common']),'s0'),'mythic-reveal');
 assert.equal(profileFor({rare:1},segs(['boundless','common']),'s0'),'cosmic-reveal');
 assert.equal(profileFor({newContradiction:1}),'contradiction');
});
test('bad-roll comedy escalates with the streak',()=>{
 assert.deepEqual([1,2,3,4,7].map(n=>profileFor({bad:1,badStreak:n})),['flop','comedy-awkward','comedy-silence','comedy-meltdown','comedy-meltdown']);
 const silence=director.profiles.find(p=>p.id==='comedy-silence');assert.ok(silence.steps.some(s=>s.silence)&&silence.steps.find(s=>s.event==='meme.disappointed').at>=1,'third flop reacts after a silence');
});
test('near misses follow the wheel direction: the segment just passed or just short',()=>{
 // The pointer reaches index+1 immediately before landing on index.
 const wheel=segs(['common','outerversal','common','common','common']);
 assert.equal(audioContext({},wheel,'s0').nearMiss,1);assert.equal(audioContext({},wheel,'s2').nearMiss,1);assert.equal(audioContext({},wheel,'s3').nearMiss,0);
 assert.equal(profileFor({},wheel,'s0'),'near-miss');
});
test('chance profiles and Easter eggs only fire when their roll wins',()=>{
 const ctx=audioContext({},segs(['common','common']),'s0');
 assert.equal(chooseProfile(director,ctx,()=>0).profile.id,'egg-overreaction');assert.equal(chooseProfile(director,ctx,never).profile.id,'default');
 const rareBad=audioContext({rare:1,bad:1,badStreak:1},segs(['epic','common']),'s0');
 assert.equal(chooseProfile(director,rareBad,()=>0).profile.id,'cursed-rare-fakeout');
});

// Engine selection logic without audio hardware: a context that is "running" but never plays.
function engine(random=Math.random){const e=new AudioEngine({registry:normalized,director},{storage:null,random});e.ctx={state:'running',currentTime:0};return e;}
test('selection respects rarity, mood, rules and cooldowns, and avoids repeats',()=>{
 const e=engine();
 for(let i=0;i<200;i++){const a=e.pick('impact.big',{rarity:0});assert.ok(a.rarityRange[0]<=0,a.id);}
 for(let i=0;i<200;i++){const a=e.pick('impact.small',{rarity:0,mood:'negative'});assert.notEqual(a?.sentiment,'positive');}
 assert.ok(!e.candidates('meme.disappointed',{context:{badStreak:1}}).some(a=>a.id==='syn-womp-slow'),'rule-gated sound needs its context');
 assert.ok(e.candidates('meme.disappointed',{context:{badStreak:3}}).some(a=>a.id==='syn-womp-slow'));
 const womp=e.assets.get('syn-womp');e.remember('meme.disappointed',womp,10);
 assert.ok(!e.candidates('meme.disappointed',{at:11}).includes(womp));assert.ok(e.candidates('meme.disappointed',{at:13.5}).includes(womp));
 // Repeats: over many picks the last pick is strongly down-weighted.
 const f=engine();let repeats=0;for(let i=0;i<400;i++){const a=f.pick('meme.hype',{rarity:4,mood:'positive',at:i*100});if(f.recent.get('meme.hype')?.at(-1)===a.id)repeats++;f.remember('meme.hype',a,i*100);}
 assert.ok(repeats<80,`too many back-to-back repeats: ${repeats}`);
 assert.equal(engine(()=>.999).pick('impact.ring',{rarity:3}).easterEgg,undefined,'eggs stay hidden when their roll loses');
 assert.equal(engine(()=>0).pick('impact.ring',{rarity:3}).id,'egg-ring-triple');
});
test('loudness normalisation brings every sound to the target, within limits',()=>{
 const e=engine();for(const a of normalized.assets){const g=e.gainFor(a)/a.volume,db=20*Math.log10(g);assert.ok(Math.abs(db-Math.max(-18,Math.min(18,registry.targetLoudness-a.loudness)))<.01,a.id);}
});
test('voice limits steal lower priorities and refuse when outranked',()=>{
 const e=engine();e.mixer={input(){}};const stops=[];
 const voice=(priority,layer='meme')=>({layer,priority,start:0,end:5,stop:()=>stops.push(priority)});
 e.voices=[voice(40),voice(60)];
 assert.equal(e.admit({layer:'meme',priority:50},0,1),true);assert.deepEqual(stops,[40]);
 e.voices=[voice(70),voice(80)];assert.equal(e.admit({layer:'meme',priority:50},0,1),false);assert.equal(e.stats.dropped,1);
});
test('overlapping ducks follow the deepest one and recover',()=>{
 const param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
 const node=()=>({gain:param(),connect(n){return n;}});
 const ctx={currentTime:0,destination:{},createGain:node,createDynamicsCompressor:()=>({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(n){return n;}})};
 const m=new Mixer(ctx,director.layers,{muted:false,master:1,layers:Object.fromEntries(LAYERS.map(l=>[l,1]))});
 m.duck(['music'],{to:.5,attack:.1,hold:1,release:1});m.duck(['music'],{to:.2,attack:.1,hold:.3,release:.5});
 assert.equal(m.level('music',.2),.2);assert.equal(m.level('music',.8),.5);assert.ok(m.level('music',1.6)>.5&&m.level('music',1.6)<1);assert.equal(m.level('music',3),1);assert.equal(m.level('meme',.2),1);
});
test('audio never touches outcomes: seeded results are identical with the audio modules loaded',()=>{
 const run=()=>generate(JSON.parse(JSON.stringify(globalThis.__catalog)),{seed:'audio-parity'},seededRandom('audio-parity'));
 return readFile('data/catalog.json','utf8').then(text=>{globalThis.__catalog=JSON.parse(text);const a=run(),b=run();assert.deepEqual(a.history,b.history);
  // The audio modules import nothing from the game engine's RNG.
  return Promise.all(['engine','director','registry','mixer','buffers','synth','index'].map(f=>readFile(`src/audio/${f}.js`,'utf8'))).then(files=>{for(const f of files)assert.doesNotMatch(f,/seededRandom|from '\.\.\/engine\.js'|applyChoice|roll\(/);});});
});

function timingEngine(){
 const calls=[],e={now:0,ready:true,director,preload(){},mixer:{clearDucks(){},duck(){},silence(){}},
  loop:()=>({set(){},stop(at){calls.push({stop:at});}}),
  trigger:async(event,options)=>{calls.push({event,...options});return null;}};
 return {e,calls,d:new AudioDirector(e,{random:never})};
}
test('landing impacts wait for the actual stop, even past the estimate, and fire only once',async()=>{
 const {e,calls,d}=timingEngine();const plan=d.spinStart({segments:segs(['common']),optionId:'s0',duration:1000,context:{},forceProfile:'default'});
 assert.equal(calls.filter(c=>c.event).length,0);e.now=1.4;
 assert.equal(calls.filter(c=>c.event).length,0,'the estimated deadline cannot trigger the result');
 d.landed();await Promise.resolve();d.landed();
 const hits=calls.filter(c=>c.event==='impact.small');assert.equal(hits.length,1);assert.equal(hits[0].when,1.4);
 assert.equal(plan.estimatedLandingAt,1);assert.equal(plan.landedAt,1.4);assert.equal(d.active,plan,'post-roll cues remain cancellable');d.cancel();
});
test('reduced-motion impacts have no countdown and cancelled delayed cues never fire',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});const {e,calls,d}=timingEngine();
 d.spinStart({segments:segs(['common']),optionId:'s0',duration:0,context:{bad:1},forceProfile:'flop'});
 assert.equal(calls.length,0);e.now=.02;d.landed();await Promise.resolve();assert.equal(calls.filter(c=>c.event==='impact.small').length,1);
 d.cancel();t.mock.timers.tick(2000);await Promise.resolve();assert.equal(calls.filter(c=>c.event==='meme.disappointed').length,0);
});
test('an audio file resolving after cancellation or too late cannot start a stale cue',async()=>{
 for(const cancel of [true,false]){
  const e=engine(),asset=e.assets.get('clip-boom'),abort=new AbortController();let resolveLoad,plays=0;
  e.pick=()=>asset;e.buffers={peek:()=>null,load:()=>new Promise(r=>resolveLoad=r)};e.play=()=>{plays++;};
  const pending=e.trigger('impact.big',{when:0,signal:abort.signal,maxLate:.15});
  if(cancel)abort.abort();else e.ctx.currentTime=.5;resolveLoad();await pending;assert.equal(plays,0);
 }
});
test('a cold landing uses an immediately available synth instead of waiting for a clip',()=>{
 const e=engine(()=>0);e.buffers={entries:new Map()};
 const asset=e.pick('impact.small',{rarity:0,readyOnly:true,forceId:'egg-slowmo-boom'});assert.ok(asset.synth);assert.equal(asset.file,null);
});
