// FATEBOUND audio: public entry point.
//   const audio = await createAudioSystem();  // null if audio data or Web Audio is unavailable
//   audio.spinStart({...}); audio.boundary(speed); audio.landed();
import {loadAudioData} from './registry.js';
import {AudioEngine} from './engine.js';
import {AudioDirector} from './director.js';
export {LAYERS,RARITIES,EVENTS} from './registry.js';
export {AudioEngine} from './engine.js';
export {AudioDirector,audioContext,chooseProfile} from './director.js';

export async function createAudioSystem({doc=globalThis.document,data}={}){
 if(!globalThis.AudioContext&&!globalThis.webkitAudioContext)return null;
 let loaded;try{loaded=data??await loadAudioData();}catch(error){console.warn('Audio disabled:',error.message);return null;}
 const engine=new AudioEngine(loaded),director=new AudioDirector(engine);
 // Autoplay policy: nothing is created until the first real gesture.
 const unlock=()=>{if(engine.unlock()&&engine.ready)for(const t of ['pointerdown','keydown','touchend'])doc.removeEventListener(t,unlock,true);};
 for(const t of ['pointerdown','keydown','touchend'])doc.addEventListener(t,unlock,true);
 // A hidden tab makes no sound and spends no CPU on audio.
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden){director.cancel();engine.suspend();}else if(engine.ctx)engine.unlock();});
 // Instant mute: the M key anywhere outside a text field.
 doc.addEventListener('keydown',event=>{if(event.key?.toLowerCase()!=='m'||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;const t=event.target;if(t?.closest?.('input,textarea,select,[contenteditable]'))return;engine.toggleMute();});
 return {engine,director,
  get settings(){return engine.settings;},
  setSettings:patch=>engine.setSettings(patch),toggleMute:()=>engine.toggleMute(),onChange:fn=>engine.onChange(fn),
  unlock:()=>engine.unlock(),
  spinStart:options=>director.spinStart(options),boundary:speed=>director.boundary(speed),landed:()=>director.landed(),cancel:()=>director.cancel(),
  duck:(layers,options)=>engine.ready&&engine.mixer.duck(layers,options),
  get stats(){return {...engine.stats,ready:engine.ready,voices:engine.voices.length,buffers:engine.buffers?.status()??[],bytes:engine.buffers?.bytes??0,last:director.last&&{profile:director.last.profile,estimatedLandingAt:director.last.estimatedLandingAt,landedAt:director.last.landedAt,steps:director.last.steps}};}};
}
