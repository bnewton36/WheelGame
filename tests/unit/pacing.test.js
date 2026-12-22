import test from 'node:test';
import assert from 'node:assert/strict';
import {spinProgress,spinSpeed,pacingTimeline,loadPacing,savePacing,REFERENCE} from '../../src/wheel/spin-pacing.js';

// Median angular speed (degrees per 30 fps frame) across 35 reference spins, starting at the first
// frame under 100°/frame (frame 6 of the spin). Measured in docs/systems/PACING.md.
const MEASURED=[90,77,68.5,62.5,56,51,46,42.5,39,36,33,31,28.5,26.5,25,23.5,22,20.5,19.5,18,17,16,15,14.5,13.5,13,12,11.5,11,10.5,10,9.5,9,8.5,8,7.5,7,7,6.5,6,6,5.5,5,5,5,4.5,4.5,4,4,3.5,3.5,3,3,3,2.5,2.5,2.5,2.5,2,2,2,2,1.5,1.5,1.5,1.5,1.5,1,1,1,1,1,.5];

test('progress is monotonic from 0 to 1 and speed peaks at the start',()=>{
 let previous=-1;for(let i=0;i<=400;i++){const p=spinProgress(i/400);assert.ok(p>=previous);previous=p;}
 assert.equal(spinProgress(0),0);assert.equal(spinProgress(1),1);assert.equal(spinProgress(2),1);
 const peakAt=Array.from({length:200},(_,i)=>i/200).reduce((best,x)=>spinSpeed(x)>spinSpeed(best)?x:best,0);
 assert.ok(peakAt<.03,`peak at ${peakAt}`);assert.ok(spinSpeed(.999)<.002);
});

test('the curve reproduces the reference deceleration within 20% per frame',()=>{
 const frames=Math.round(REFERENCE.spinMs/1000*30),total=REFERENCE.turns*360;
 const model=i=>(spinProgress((i+1)/frames)-spinProgress(i/frames))*total;
 let worst=0;for(let k=0;k<MEASURED.length;k++){const m=model(k+6);if(MEASURED[k]<3)continue;worst=Math.max(worst,Math.abs(m-MEASURED[k])/MEASURED[k]);}
 assert.ok(worst<.2,`worst relative error ${worst.toFixed(3)}`);
 // Half of the ~2,000° is covered by frame 7–8 (≈0.25 s) in the video: the long tail is slow creep.
 const half=Array.from({length:1000},(_,i)=>i/1000).find(x=>spinProgress(x)>=.5)*REFERENCE.spinMs;
 assert.ok(half>200&&half<330,`half rotation at ${half} ms`);
});

test('timelines scale every interval and reduced motion removes the spin',()=>{
 const ref=pacingTimeline(),quick=pacingTimeline({scale:.35}),still=pacingTimeline({reduced:true});
 assert.equal(ref.spinMs,2870);assert.equal(ref.turns,5);assert.equal(ref.spotlightDelayMs,400);
 assert.equal(ref.spotlightDelayMs+ref.directHoldMs+ref.preSpinMs,1830);
 assert.ok(quick.spinMs<1100&&quick.turns>=2&&quick.turns<ref.turns);
 assert.equal(still.spinMs,0);assert.equal(still.preSpinMs,0);
});

test('pacing preference persists and ignores unknown presets',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 assert.deepEqual(loadPacing(storage),{preset:'reference',scale:1});
 savePacing('quick',storage);assert.equal(loadPacing(storage).preset,'quick');
 savePacing('nope',storage);assert.equal(loadPacing(storage).preset,'quick');
 store.set('fatebound.pacing.v1','{broken');assert.equal(loadPacing(storage).preset,'reference');
});
