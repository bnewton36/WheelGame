// Mixer: one channel per layer (user volume -> duck -> master), a master limiter, instant mute.
// Ducks are envelopes; when several overlap, each layer follows the lowest of them.
import {LAYERS} from './registry.js';
const STEP=.04;

export class Mixer{
 constructor(ctx,layers,settings){
  this.ctx=ctx;this.layers={};this.ducks=Object.fromEntries(LAYERS.map(l=>[l,[]]));
  this.limiter=ctx.createDynamicsCompressor();
  this.limiter.threshold.value=-8;this.limiter.knee.value=6;this.limiter.ratio.value=14;this.limiter.attack.value=.003;this.limiter.release.value=.2;
  this.master=ctx.createGain();this.master.connect(this.limiter).connect(ctx.destination);
  for(const l of LAYERS){const volume=ctx.createGain(),duck=ctx.createGain();volume.connect(duck).connect(this.master);this.layers[l]={input:volume,volume,duck,config:layers[l]};}
  this.apply(settings,true);
 }
 input(layer){return this.layers[layer].input;}
 apply(settings,instant=false){
  const t=this.ctx.currentTime,k=instant?.001:.03;
  this.master.gain.setTargetAtTime(settings.muted?0:settings.master,t,settings.muted?.005:k);
  for(const l of LAYERS)this.layers[l].volume.gain.setTargetAtTime(settings.layers[l]??0,t,k);
 }
 // Duck `layers` to `to` (0–1): ramp down over `attack`, hold, then recover over `release`.
 duck(layers,{to=.3,attack=.05,hold=.5,release=.6,at=this.ctx.currentTime}={}){
  for(const l of layers){const list=this.ducks[l];if(!list)continue;list.push({to,start:at,down:at+attack,up:at+attack+hold,end:at+attack+hold+release});this.render(l);}
 }
 // Sudden silence: every layer except `except` drops almost instantly.
 silence({hold=.8,release=1.2,at=this.ctx.currentTime,except=[]}={}){this.duck(LAYERS.filter(l=>!except.includes(l)),{to:0,attack:.015,hold,release,at});}
 level(l,t){let g=1;for(const d of this.ducks[l]){if(t<d.start||t>=d.end)continue;const v=t<d.down?1+(d.to-1)*(t-d.start)/(d.down-d.start||1):t<d.up?d.to:d.to+(1-d.to)*(t-d.up)/(d.end-d.up||1);g=Math.min(g,v);}return g;}
 render(l){
  const now=this.ctx.currentTime,list=this.ducks[l]=this.ducks[l].filter(d=>d.end>now),param=this.layers[l].duck.gain;
  param.cancelScheduledValues(now);param.setValueAtTime(this.level(l,now),now);
  const end=Math.max(now,...list.map(d=>d.end));
  // Sample the combined envelope at its corners plus a regular grid, then ramp linearly between.
  const times=new Set(list.flatMap(d=>[d.start,d.down,d.up,d.end]).filter(t=>t>now));for(let t=now+STEP;t<end;t+=STEP)times.add(t);
  for(const t of [...times].sort((a,b)=>a-b))param.linearRampToValueAtTime(this.level(l,t),t);
 }
 clearDucks(){const now=this.ctx.currentTime;for(const l of LAYERS){this.ducks[l]=[];const p=this.layers[l].duck.gain;p.cancelScheduledValues(now);p.setTargetAtTime(1,now,.08);}}
}
