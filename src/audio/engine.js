// Audio engine: picks sounds from the registry and plays them on mixer layers.
// It only ever listens to the game; nothing here can change an outcome, timing or probability.
import {LAYERS} from './registry.js';
import {SYNTHS} from './synth.js';
import {BufferCache} from './buffers.js';
import {Mixer} from './mixer.js';
import {matchesReaction} from '../reactions/reactions.js';

const KEY='fatebound.audio.v1';
const MAX_NORMALIZE_DB=18;

export function defaultAudioSettings(director){return {muted:false,master:.8,layers:Object.fromEntries(LAYERS.map(l=>[l,director.layers[l].volume]))};}
export function loadAudioSettings(director,storage=globalThis.localStorage){
 const base=defaultAudioSettings(director);
 try{const saved=JSON.parse(storage?.getItem(KEY));if(saved){if(typeof saved.muted==='boolean')base.muted=saved.muted;if(Number.isFinite(saved.master))base.master=clamp01(saved.master);for(const l of LAYERS)if(Number.isFinite(saved.layers?.[l]))base.layers[l]=clamp01(saved.layers[l]);}}catch{}
 return base;
}
const clamp01=v=>Math.min(1,Math.max(0,v));

export class AudioEngine{
 constructor({registry,director},{settings,storage=globalThis.localStorage,random=Math.random,createContext}={}){
  this.registry=registry;this.director=director;this.storage=storage;this.random=random;
  this.settings=settings??loadAudioSettings(director,storage);
  this.createContext=createContext??(()=>new (globalThis.AudioContext??globalThis.webkitAudioContext)({latencyHint:'interactive'}));
  this.assets=new Map(registry.assets.map(a=>[a.id,a]));this.byEvent=new Map();
  for(const a of registry.assets)for(const e of a.events){if(!this.byEvent.has(e))this.byEvent.set(e,[]);this.byEvent.get(e).push(a);}
  this.ctx=null;this.voices=[];this.recent=new Map();this.lastPlayed=new Map();this.overrides=new Map();
  this.stats={played:Object.fromEntries(LAYERS.map(l=>[l,0])),dropped:0,stolen:0,cooldown:0,log:[]};
  this.listeners=new Set();
 }
 get ready(){return this.ctx?.state==='running';}
 get now(){return this.ctx?.currentTime??0;}
 // Browsers only allow audio after a user gesture. Call this from one; it is safe to call often.
 unlock(){
  if(!this.ctx){
   try{this.ctx=this.createContext();}catch{return false;}
   this.mixer=new Mixer(this.ctx,this.director.layers,this.settings);this.buffers=new BufferCache(this.ctx);
   for(const s of Object.values(this.registry.sources??{}))if(s.preload)this.buffers.load(s.file,{pinned:true}).catch(()=>{});
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  this.syncMusic();return true;
 }
 suspend(){if(this.ctx?.state==='running')this.ctx.suspend().catch(()=>{});}
 setSettings(patch){
  this.settings={...this.settings,...patch,layers:{...this.settings.layers,...patch.layers}};
  try{this.storage?.setItem(KEY,JSON.stringify(this.settings));}catch{}
  this.mixer?.apply(this.settings);this.syncMusic();for(const fn of this.listeners)fn(this.settings);
 }
 toggleMute(){this.setSettings({muted:!this.settings.muted});return this.settings.muted;}
 onChange(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 // Music costs CPU, so the loop only exists while it can be heard.
 syncMusic(){
  if(!this.ctx)return;const audible=!this.settings.muted&&this.settings.master>0&&this.settings.layers.music>0;
  if(audible&&!this.music&&this.ready){this.music=this.loop('music.bed');}
  else if(!audible&&this.music){this.music.stop(this.now);this.music=null;}
 }

 gainFor(asset){
  const o=this.overrides.get(asset.id),target=this.registry.targetLoudness??-20;
  const db=Number.isFinite(asset.loudness)?Math.max(-MAX_NORMALIZE_DB,Math.min(MAX_NORMALIZE_DB,target-asset.loudness)):0;
  return 10**(db/20)*(o?.volume??asset.volume);
 }
 // Candidates for an event, filtered by rarity, sentiment, cooldown and the asset's own rule.
 // `mood` keeps the tone right: a flop never gets a positive sound, a celebration never a negative one.
 candidates(event,{context={},rarity=0,anyRarity=false,sentiment,mood,at=this.now,ignoreCooldown=false,readyOnly=false}={}){
  const opposite=mood==='negative'?'positive':mood==='positive'?'negative':null;
  return (this.byEvent.get(event)??[]).filter(a=>(!readyOnly||!a.file||this.buffers?.entries.get(a.file)?.buffer)&&(anyRarity||rarity>=a.rarityRange[0]&&rarity<=a.rarityRange[1])&&(!sentiment||a.sentiment===sentiment)&&a.sentiment!==opposite&&(!a.when||matchesReaction(a.when,context))&&(ignoreCooldown||!this.cooling(a,at)));
 }
 cooling(asset,at=this.now){const last=this.lastPlayed.get(asset.id);return last!==undefined&&at-last<asset.cooldown;}
 // Weighted choice. Easter eggs only join after winning their own roll; recent picks are
 // down-weighted so the same sound rarely plays twice running.
 pick(event,options={}){
  const pool=this.candidates(event,options);if(!pool.length)return null;
  if(options.forceId){const forced=pool.find(a=>a.id===options.forceId)??(!options.readyOnly&&this.assets.get(options.forceId));if(forced)return forced;}
  const eggs=pool.filter(a=>a.easterEgg&&this.random()<a.easterEgg.chance);if(eggs.length)return eggs[Math.floor(this.random()*eggs.length)];
  const regular=pool.filter(a=>!a.easterEgg);if(!regular.length)return null;
  const recent=this.recent.get(event)??[];
  const weights=regular.map(a=>{const i=recent.lastIndexOf(a.id);return a.weight*(i<0?1:i===recent.length-1&&regular.length>1?.12:.5);});
  let cursor=this.random()*weights.reduce((n,w)=>n+w,0);for(let i=0;i<regular.length;i++){cursor-=weights[i];if(cursor<0)return regular[i];}
  return regular.at(-1);
 }
 remember(event,asset,at){const list=this.recent.get(event)??[];list.push(asset.id);if(list.length>4)list.shift();this.recent.set(event,list);this.lastPlayed.set(asset.id,at);}

 // Play now or at an AudioContext time. `hitAt` aligns the asset's hit point instead of its start;
 // if that is already partly past, the sound starts part-way through so the hit still lands on time.
 play(asset,{when,hitAt,until,gain=1,params,event='preview',ignoreLimits=false}={}){
  if(!this.ready||!asset)return null;
  const o=this.overrides.get(asset.id),now=this.now,rate=(o?.rate??1)*(asset.rate??1);
  let start=hitAt!==undefined?hitAt-(asset.hit??0)/(o?.rate??1):(when??now)+(o?.delay??asset.delay);
  let skip=0;if(start<now){skip=(now-start);start=now;}
  const duration=asset.loop?Infinity:asset.duration/(o?.rate??1);
  if(skip>=duration||until!==undefined&&until<=start)return null;
  const layer=this.mixer.input(asset.layer);
  if(!ignoreLimits&&!this.admit(asset,start,duration-skip))return null;
  const out=this.ctx.createGain();out.gain.value=this.gainFor(asset)*gain;out.connect(layer);
  let handle;
  if(asset.synth){
   const p={...asset.synth.params,...params};
   if(skip>0){if(p.length!==undefined&&asset.hit===p.length)p.length=Math.max(.2,p.length-skip);else if(skip>.15){out.disconnect();return null;}}
   handle=SYNTHS[asset.synth.recipe](this.ctx,out,start,p);
  }else{
   handle=this.playRegion(asset,out,start,skip*rate,rate);if(!handle){out.disconnect();return null;}
  }
  // Anticipation may contain an embedded impact. Cut it at the predicted boundary;
  // the director resumes a clip's impact tail only when the wheel actually lands.
  if(until!==undefined){out.gain.setValueAtTime(0,until);handle.stop(until);}
  const voice={asset,event,layer:asset.layer,priority:asset.priority,start,end:Math.min(start+(duration-skip),until??Infinity),out,handle,
   stop:(t=this.now)=>{out.gain.setTargetAtTime(0,t,.015);handle.stop(t+.12);voice.end=Math.min(voice.end,t+.12);},
   set:(name,v,t=this.now)=>handle.set?.(name,v,t)};
  this.voices.push(voice);this.remember(event,asset,start);this.stats.played[asset.layer]++;
  this.stats.log.push({id:asset.id,event,layer:asset.layer,at:+start.toFixed(3),skip:+skip.toFixed(3)});if(this.stats.log.length>80)this.stats.log.shift();
  const duck=this.director.ducking?.[asset.layer];
  if(duck&&Number.isFinite(voice.end))for(const [target,to] of Object.entries(duck))this.mixer.duck([target],{to,attack:.04,hold:Math.min(4,voice.end-start),release:.5,at:start});
  return voice;
 }
 playRegion(asset,out,start,offset,rate){
  const file=asset.file,{start:a,end:z}=asset.source;
  if(asset.reverse){const buffer=this.buffers.reversed(file,a,z);if(!buffer)return null;return this.source(buffer,out,start,offset,buffer.duration-offset,rate,asset.loop);}
  const buffer=this.buffers.peek(file);if(!buffer)return null;
  if(asset.repeat){const nodes=[];let at=start;for(let i=0;i<asset.repeat.count;i++){const r=rate*asset.repeat.rateStep**i;nodes.push(this.source(buffer,out,at,a,z-a,r,false));at+=asset.repeat.gap;}return {stop:t=>nodes.forEach(n=>n.stop(t)),set(){}};}
  return this.source(buffer,out,start,a+offset,z-a-offset,rate,asset.loop,a,z);
 }
 source(buffer,out,start,offset,length,rate,loop,loopStart,loopEnd){
  const s=this.ctx.createBufferSource();s.buffer=buffer;s.playbackRate.value=rate;s.connect(out);
  if(loop){s.loop=true;s.loopStart=loopStart??0;s.loopEnd=loopEnd??buffer.duration;s.start(start,offset);}else s.start(start,offset,length);
  return {stop:t=>{try{s.stop(t);}catch{}},set(){}};
 }
 // Per-layer voice limit with priority stealing.
 admit(asset,start,length){
  const max=this.director.layers[asset.layer].maxVoices,now=this.now;
  this.voices=this.voices.filter(v=>v.end>now);
  const overlapping=this.voices.filter(v=>v.layer===asset.layer&&v.start<start+length&&v.end>start);
  if(overlapping.length<max)return true;
  const weakest=overlapping.reduce((w,v)=>v.priority<w.priority?v:w);
  if(weakest.priority>asset.priority){this.stats.dropped++;return false;}
  weakest.stop(Math.max(now,start));this.stats.stolen++;return true;
 }
 // Pick and play in one go. Waits for a lazily loaded file when there is time before the cue.
 async trigger(event,{context,rarity,anyRarity,sentiment,mood,forceId,when,hitAt,until,gain,params,signal,readyOnly=false,maxLate=Infinity}={}){
  if(!this.ready||signal?.aborted)return null;
  const at=hitAt??when??this.now,asset=this.pick(event,{context,rarity,anyRarity,sentiment,mood,forceId,at,readyOnly});
  if(!asset){this.stats.cooldown++;return null;}
  if(asset.file&&!this.buffers.peek(asset.file)){try{await this.buffers.load(asset.file);}catch{return null;}}
  if(signal?.aborted||!this.ready||this.now-at>maxLate)return null;
  return this.play(asset,{when,hitAt,until,gain,params,event});
 }
 // Load upcoming cues without selecting them or consuming either random stream.
 preload(events){
  if(!this.buffers)return;
  const files=new Set(events.flatMap(event=>(this.byEvent.get(event)??[]).map(a=>a.file)).filter(Boolean));
  for(const file of files)this.buffers.load(file).catch(()=>{});
 }
 loop(event,{params,rarity=0,anyRarity=true}={}){
  const asset=this.pick(event,{rarity,anyRarity,ignoreCooldown:true});if(!asset)return null;
  return this.play({...asset,loop:true},{params,event,ignoreLimits:false});
 }
 stopAll({keepMusic=true}={}){const now=this.now;for(const v of this.voices)if(!(keepMusic&&v===this.music))v.stop(now);this.voices=keepMusic&&this.music?[this.music]:[];this.mixer?.clearDucks();}
 // Plays one asset regardless of rules and limits. Loops stop after four seconds.
 async preview(id,options={}){
  const a=this.assets.get(id);if(!a||!this.ready)return null;
  if(a.file&&!this.buffers.peek(a.file))await this.buffers.load(a.file);
  const v=this.play(a,{...options,event:'preview',ignoreLimits:true});if(a.loop)v?.stop((options.when??this.now)+4);return v;
 }
}
