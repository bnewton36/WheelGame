// Spin pacing measured from the 4:10 reference video (30 fps, 37 spins; see docs/systems/PACING.md).
// Presentation only: nothing here selects an outcome or consumes gameplay randomness.

/** Reference measurements, in milliseconds unless noted. */
export const REFERENCE={
 spinMs:2870,          // motion start to standstill (median 2.80 s visible + sub-0.5°/frame creep)
 turns:5.6,            // median total rotation ≈ 2,000°
 peakDegPerSec:7500,   // reached within ~2 frames; ~21 revolutions per second
 preSpinMs:200,        // next wheel shows "???" before it moves
 spotlightDelayMs:400, // standstill → losing segments dim (median 0.40 s)
 holdMs:1000,          // spotlight hold before a cutaway (median 1.0 s)
 directHoldMs:1230,    // spotlight hold when the next wheel follows directly (stop → next spin 1.83 s = 0.40 + 1.23 + 0.20)
 fadeMs:300,           // wheel fade-out before a cutaway; cutaway fade-in/out
 cutawayHoldMs:1800    // meme cutaway at full opacity
};

// Fitted velocity shape (relative error ≈ 6% per frame after the aliased first two frames):
// v(t) = (1 − e^(−t/0.02)) · (0.75 e^(−6t) + 0.25 e^(−1.5t)) · (1 − (t/T)^6), t in reference seconds.
const T=REFERENCE.spinMs/1000,RAMP=.02,FAST=6,SLOW=1.5,MIX=.75,TAIL=6,SAMPLES=1024;
const velocity=t=>t<=0||t>=T?0:(1-Math.exp(-t/RAMP))*(MIX*Math.exp(-FAST*t)+(1-MIX)*Math.exp(-SLOW*t))*(1-(t/T)**TAIL);
// Cumulative progress table, integrated once. Lookups interpolate, so pacing is frame-rate independent.
const table=new Float64Array(SAMPLES+1),speedTable=new Float64Array(SAMPLES+1);
{const steps=SAMPLES*16;let sum=0,peak=0;for(let i=0;i<=steps;i++){const v=velocity(i/steps*T);peak=Math.max(peak,v);if(i)sum+=v;if(i%16===0){table[i/16]=sum;speedTable[i/16]=v;}}
 for(let i=0;i<=SAMPLES;i++){table[i]/=sum;speedTable[i]/=peak;}table[SAMPLES]=1;}
const lookup=(values,x)=>{if(x<=0)return values[0];if(x>=1)return values[SAMPLES];const f=x*SAMPLES,i=Math.floor(f);return values[i]+(values[i+1]-values[i])*(f-i);};
/** Fraction of the total rotation completed at normalised time x (0–1). Monotonic, 0 → 1. */
export const spinProgress=x=>lookup(table,x);
/** Angular speed at normalised time x, relative to the peak (0–1). */
export const spinSpeed=x=>lookup(speedTable,x);

/** Presets scale the whole timeline; "reference" is the measured pace. */
export const PACING_PRESETS={
 reference:{label:'Reference',scale:1},
 brisk:{label:'Brisk',scale:.65},
 quick:{label:'Quick',scale:.35}
};
const KEY='fatebound.pacing.v1';
export function loadPacing(storage=globalThis.localStorage){
 let saved={};try{saved=JSON.parse(storage?.getItem(KEY)??'{}')??{};}catch{}
 const preset=PACING_PRESETS[saved.preset]?saved.preset:'reference';
 // Developer override: ?spinScale=0.5 (0.1–3) for timing experiments; never persisted.
 let scale=PACING_PRESETS[preset].scale;try{const q=Number(new URLSearchParams(globalThis.location?.search).get('spinScale'));if(q>=.1&&q<=3)scale=q;}catch{}
 return {preset,scale};
}
export function savePacing(preset,storage=globalThis.localStorage){if(!PACING_PRESETS[preset])return;try{storage?.setItem(KEY,JSON.stringify({preset}));}catch{}}

/** The timeline for one roll at a given scale. reduced=true removes motion and waits. */
export function pacingTimeline({scale=1,reduced=false}={}){
 if(reduced)return {spinMs:0,turns:0,preSpinMs:0,spotlightDelayMs:0,holdMs:250,directHoldMs:250,fadeMs:0,cutawayHoldMs:REFERENCE.cutawayHoldMs};
 const s=x=>Math.round(x*scale);
 // landingRotation adds 0–1 turn of alignment to the whole turns, so 5 whole turns average the measured 5.6.
 return {spinMs:s(REFERENCE.spinMs),turns:Math.max(2,Math.round((REFERENCE.turns-.5)*Math.min(1,.4+.6*scale))),preSpinMs:s(REFERENCE.preSpinMs),spotlightDelayMs:s(REFERENCE.spotlightDelayMs),holdMs:s(REFERENCE.holdMs),directHoldMs:s(REFERENCE.directHoldMs),fadeMs:s(REFERENCE.fadeMs),cutawayHoldMs:REFERENCE.cutawayHoldMs};
}
