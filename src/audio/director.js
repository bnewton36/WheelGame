// Audio director: turns one spin into a timed plan. The outcome is already decided by the game
// before the wheel animates; the director only reads it, picks a profile from director.json and
// schedules sound against the landing moment on the audio clock.
import {rarityIndex} from './registry.js';
import {spinSpeed} from '../wheel/spin-pacing.js';
import {matchesReaction} from '../reactions/reactions.js';

// Extra metrics the audio rules can use on top of the reaction context.
export function audioContext(base,segments,optionId){
 const i=segments.findIndex(s=>s.option.id===optionId),landed=segments[i],n=segments.length;
 const idx=s=>rarityIndex(s?.rarity??'common'),here=idx(landed);
 // The wheel turns so the pointer reaches index+1 just before landing; index-1 is the one it fell short of.
 const neighbours=n>1?[segments[(i+1)%n],segments[(i+2)%n],segments[(i-1+n)%n]]:[];
 const nearMiss=Number(neighbours.some(s=>s!==landed&&idx(s)>=Math.max(4,here+3)));
 return {pinned:0,rare:0,bad:0,badStreak:0,rareStreak:0,combatGain:0,recovery:0,newContradiction:0,rolls:0,...base,
  rarityIndex:here,segmentRarity:landed?.rarity??'common',wheelRarityIndex:Math.max(0,...segments.map(idx)),nearMiss};
}

export function chooseProfile(director,context,random=Math.random){
 const trace=[];let chosen=null;
 for(const p of [...director.profiles].sort((a,b)=>b.priority-a.priority)){
  const matched=matchesReaction(p.when,context);let reason=matched?null:'Rule did not match';
  if(matched&&p.chance!==undefined){const roll=random();if(roll>=p.chance)reason=`Chance roll ${roll.toFixed(3)} ≥ ${p.chance}`;}
  if(matched&&chosen)reason=reason??'Lower priority';
  trace.push({id:p.id,label:p.label,priority:p.priority,matched,reason});
  if(!chosen&&matched&&!reason)chosen=p;
 }
 return {profile:chosen,trace};
}

export class AudioDirector{
 constructor(engine,{random=Math.random}={}){this.engine=engine;this.random=random;this.active=null;this.lastTick=-Infinity;this.last=null;}
 // Start-of-spin plan. `duration` is the animation length in ms (0 when motion is reduced).
 spinStart({segments,optionId,duration,context,forceProfile}){
  const e=this.engine;this.cancel();if(!e.ready)return null;
  const now=e.now,landingAt=now+duration/1000,cfg=e.director.spin??{},ctx=audioContext(context,segments,optionId);
  const {profile,trace}=forceProfile?{profile:e.director.profiles.find(p=>p.id===forceProfile),trace:[]}:chooseProfile(e.director,ctx,this.random);
  const plan={landingAt,estimatedLandingAt:landingAt,landedAt:null,profile:profile?.id??null,context:ctx,trace,steps:[],voices:[],timers:[],pending:[],anticipation:[],abort:new AbortController(),leadAbort:new AbortController()};
  this.active=plan;this.last=plan;this.lastTick=-Infinity;
  e.preload((profile?.steps??[]).flatMap(s=>[s.event,s.fallback]).filter(Boolean));
  if(duration>=200){
   plan.whir=e.loop('wheel.spin',{params:{speed:1}});
   if(plan.whir)for(let k=1;k<=16;k++){const t=k/16;plan.whir.set('speed',spinSpeed(t),now+t*duration/1000);}
   if(ctx.wheelRarityIndex>=rarityIndex(cfg.ambienceMinRarity??'rare'))plan.drone=e.loop('energy.ambience',{params:{tier:ctx.wheelRarityIndex}});
   e.music?.set('energy',cfg.musicEnergy??.8,now);
  }
  for(const step of profile?.steps??[]){
   // Only anticipation uses the estimate. Every impact and follow-up waits for the
   // actual rendered stop, including reduced-motion and delayed-frame spins.
   if(step.at<0||step.sync==='hit'&&duration>=200)this.schedule(plan,step,ctx,{lead:true});
   else if(step.sync!=='hit')plan.pending.push(step);
  }
  return plan;
 }
 schedule(plan,step,ctx,{lead=false}={}){
  const e=this.engine,at=plan.landingAt+step.at,now=e.now,record={...step,time:+(at-plan.landingAt).toFixed(3)};plan.steps.push(record);
  if(at<now&&step.optional){record.skipped='Not enough lead time';return;}
  if(step.duck){const lead=Math.max(0,at-now);e.mixer.duck(step.duck.layers,{...step.duck,attack:Math.min(step.duck.attack??.1,Math.max(.02,lead)),at:Math.max(now,at)});return;}
  if(step.silence){e.mixer.silence({...step.silence,at:Math.max(now,at),except:step.silence.except??[]});return;}
  // Profiles can set a mood per step; otherwise bad results default to a negative mood.
  const signal=lead?plan.leadAbort.signal:plan.abort.signal;
  const options={context:ctx,rarity:ctx.rarityIndex,anyRarity:!!step.anyRarity,forceId:step.forceEasterEgg,gain:step.gain??1,mood:step.mood??(ctx.bad?'negative':undefined),signal,maxLate:.15,readyOnly:!lead&&step.at===0};
  if(step.sync==='hit'){options.hitAt=at;options.until=plan.estimatedLandingAt;}else options.when=Math.max(now,at);
  const fire=async event=>{if(signal.aborted)return null;const v=await e.trigger(event,options);if(v){if(signal.aborted){v.stop(e.now);return null;}record.asset=v.asset.id;plan.voices.push(v);if(step.sync==='hit')plan.anticipation.push({voice:v,step});}return v;};
  const go=()=>fire(step.event).then(v=>v||!step.fallback?v:fire(step.fallback)).then(v=>{if(!v)record.skipped??='No eligible sound';});
  // Hit-synced sounds start before the landing, so they are scheduled now; the rest are picked
  // close to their time, so cooldowns and history reflect what actually played.
  if(step.sync==='hit'||at-now<.25)go();else plan.timers.push(setTimeout(()=>{if(!signal.aborted)go();},(at-now-.2)*1000));
 }
 // Called by the spin each time the pointer enters a new segment.
 boundary(speed){
  const e=this.engine;if(!e.ready||!this.active||this.active.landedAt!==null)return;const gap=e.director.spin?.tickMinGap??.028;
  if(e.now-this.lastTick<gap)return;this.lastTick=e.now;e.trigger('pointer.tick',{params:{speed},anyRarity:true});
 }
 landed(){
  const plan=this.active,e=this.engine;if(!plan||plan.landedAt!==null)return plan;
  plan.landedAt=e.now;plan.landingAt=plan.landedAt;plan.leadAbort.abort();
  plan.whir?.stop(e.now);plan.drone?.stop(e.now+(plan.context.rarityIndex>=4?1.6:.3));e.music?.set('energy',0,e.now+.8);
  for(const {voice,step} of plan.anticipation){
   voice.stop(e.now);const a=voice.asset;
   if(a.file&&a.duration>(a.hit??0)+.01){const tail=e.play(a,{hitAt:e.now,gain:step.gain??1,event:step.event});if(tail)plan.voices.push(tail);}
  }
  for(const step of plan.pending)this.schedule(plan,step,plan.context);
  return plan;
 }
 cancel(){const plan=this.active;if(!plan)return;plan.abort.abort();plan.leadAbort.abort();for(const t of plan.timers)clearTimeout(t);const now=this.engine.now;for(const v of [plan.whir,plan.drone,...plan.voices])v?.stop(now);this.engine.mixer?.clearDucks();this.engine.music?.set('energy',0,now);this.active=null;}
}
