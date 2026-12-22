import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {layoutWheel,distributeOptions,landingRotation,segmentAt,TAU} from '../../src/wheel/wheel-geometry.js';
import {RARITY_FX,rarityForProbability} from '../../src/wheel/wheel-fx-registry.js';
import {WheelParticles} from '../../src/wheel/wheel-particles.js';
import {generate} from '../../src/core/engine.js';
import {spinTo} from '../../src/wheel/wheel-spin.js';
test('display distribution preserves weights, exact arcs, input order and deterministic placement',()=>{
 const options=[{id:'a',weight:40},{id:'b',weight:40},{id:'c',weight:40},{id:'x',weight:1},{id:'y',weight:2},{id:'z',weight:3}],before=structuredClone(options),segments=layoutWheel(options);
 assert.deepEqual(options,before);assert.deepEqual(distributeOptions(options),distributeOptions(options));assert.equal(new Set(segments.map(s=>s.option.id)).size,options.length);
 for(const s of segments)assert.ok(Math.abs(s.arc/TAU-s.option.weight/126)<1e-14);
 assert.ok(Math.abs(segments.at(-1).end-segments[0].start-TAU)<1e-14);
 const special=segments.map(s=>s.probability<=.08);for(let i=0;i<special.length;i++)assert.ok(!(special[i]&&special[(i+1)%special.length]));
});
test('landing targets every displayed sector at arbitrary previous rotation, including tiny outcomes',()=>{
 const segments=layoutWheel([{id:'common',weight:10000},{id:'rare',weight:1},{id:'tiny',weight:.001}]);
 for(const initial of [0,.25,25.79,1000])for(const s of segments){const angle=landingRotation(segments,s.option.id,initial);assert.ok(angle>initial);assert.equal(segmentAt(segments,-Math.PI/2-angle).option.id,s.option.id);}
});
test('ten effect tiers are distinct, probability-based, and synthetic overrides cannot affect game rendering',()=>{
 assert.equal(Object.keys(RARITY_FX).length,10);assert.equal(new Set(Object.values(RARITY_FX).map(f=>f.kind)).size,10);
 assert.equal(rarityForProbability(.0001),'boundless');assert.equal(rarityForProbability(1),'common');
 const options=[{id:'test',weight:1,fx:'boundless'}];assert.equal(layoutWheel(options)[0].rarity,'common');assert.equal(layoutWheel(options,{demo:true})[0].rarity,'boundless');
});
test('display work and particle RNG cannot change a seeded character',async()=>{
 const catalog=JSON.parse(await readFile('data/catalog.json','utf8')),selection={seed:'fx-independence'},before=generate(catalog,selection).history;
 const particles=new WheelParticles(),segments=layoutWheel([{id:'a',weight:999},{id:'b',weight:1}]);for(let i=0;i<120;i++)particles.update(1/60,segments,i*.1,2,{external:true,intensity:2,density:2,auraLength:1},48);
 assert.deepEqual(generate(catalog,selection).history,before);assert.ok(particles.pool.length<=48);assert.ok(particles.count>0);for(let i=0;i<100;i++)particles.update(.05,segments,0,0,{external:false},48);assert.equal(particles.count,0);
});

test('spin completion follows the final rendered frame, not the predicted deadline',async()=>{
 const saved=globalThis.requestAnimationFrame,frames=[],events=[];
 globalThis.requestAnimationFrame=fn=>{frames.push(fn);return frames.length;};
 try{
  const renderer={rotation:0,segments:layoutWheel([{id:'a',weight:1},{id:'b',weight:1}]),setRotation(angle){this.rotation=angle;requestAnimationFrame(()=>events.push('paint'));}};
  let complete=false;const spin=spinTo(renderer,'b',{duration:1000,jitter:.5,onStart:()=>events.push('start')}).then(()=>{complete=true;});
  frames.shift()(100);assert.deepEqual(events,['start']);
  frames.shift()(1100);frames.shift()(1500);await Promise.resolve();assert.equal(complete,false);
  assert.equal(segmentAt(renderer.segments,-Math.PI/2-renderer.rotation).option.id,'b');
  frames.shift()(1516);assert.equal(complete,false);frames.shift()(1516);await spin;
  assert.equal(complete,true);assert.deepEqual(events,['start','paint','paint']);
 }finally{if(saved)globalThis.requestAnimationFrame=saved;else delete globalThis.requestAnimationFrame;}
});
