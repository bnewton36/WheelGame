// Reaction, commentary and audio context for one journey roll. Read-only: nothing here consumes the journey's
// random stream or changes an outcome. It reuses the creation metrics (src/core/build-context.js), so existing reaction
// and commentary rules work during the journey, and adds journey metrics:
//   phase 'journey' · journeyWheel · storyline · storyEvents · storyPath (outcome ids so far) · storyPrevious
//   tone (good/bad/neutral/chaos) · deed (the current action) · actions · wealth/renown and their change · ended
// tags also carry live profile slots as `slot:option`; template values are in `lifeVars` ({partner}, {rival}, {org}, {quest}, {place}, {spell}, {side}, {biz}, {focus}).
import {rate} from './engine.js';
import {rarityFor,auraChange,reactionHistory,PROFILE_STATS} from './build-context.js';
import {meterTier,beginLife,applyJourneyChoice,nextJourneyWheel} from '../journey/journey.js';

/** Traits that come from creation (race, bloodlines, synergies). Compute once per character. */
export function creationTraits(catalog,character){
 const last=reactionHistory(catalog,character).at(-1)?.context??{};
 return {race:last.race??'',raceId:last.raceId??'',bloodlines:last.bloodlines??[],synergies:last.synergies??[],synergyCount:last.synergyCount??0,powerfulOrigin:last.powerfulOrigin??0};
}

const gap=r=>Math.max((r.stats.power??0)-(r.stats.control??0),(r.stats.potential??0)-(r.stats.skill??0));

/** Snapshot {state, entry, context} for the latest journey roll (prev → next). */
export function lifeSnapshot(catalog,prev,next,traits){
 const entry=next.life.history.at(-1),wheel=catalog.journey.wheels.find(w=>w.id===entry.wheelId);
 const rating=rate(catalog,next),previous=rate(catalog,prev);
 const rolls=next.history.length+next.life.history.length;
 const rare=entry.probability<=.08,bad=entry.tone==='bad',story=entry.story??null;
 const verdict=bad?(next.life.ended==='fallen'?-2:-1):entry.tone==='good'?(next.forms.length>prev.forms.length?2:1):0;
 const earlier=next.life.history.slice(0,-1),lastBad=[...earlier].reverse().find(h=>h.tone==='bad');
 const reused=wheel.reuse&&!wheel.reuse.startsWith('@')?wheel.reuse:null;
 const vars=Object.fromEntries(Object.entries(next.life.vars).map(([k,v])=>[k,v?.name??String(v)]));
 // Callbacks: a partner from an earlier relationship is still {partner} during a later war or rivalry.
 vars.partner??=next.life.items.filter(i=>i.kind==='relationship'&&i.bond&&i.active).at(-1)?.name;if(!vars.partner)delete vars.partner;
 const context={...traits,
  phase:'journey',journeyWheel:entry.wheelId,wheelId:reused??entry.wheelId,wheelName:entry.wheelName,wheelCategory:'journey',wheelGroup:story?'story':'journey',profileSlot:'',
  probability:entry.probability,rarity:rarityFor(entry.probability),rare:Number(rare),bad:Number(bad),verdict,value:0,tone:entry.tone,
  rareStreak:next.life.streak.rare,badStreak:next.life.streak.bad,rareCount:next.life.streak.rareCount,badCount:next.life.streak.badCount,priorBad:prev.life.streak.badCount,
  miss:0,misses:0,priorMisses:0,awakened:Number(next.forms.length>prev.forms.length),
  combat:rating.combat,previousCombat:previous.combat,combatGain:rating.combat-previous.combat,raw:rating.raw,potential:rating.potential,
  stats:{...rating.stats},speed:rating.stats.speed??0,will:rating.stats.will??0,power:rating.stats.power??0,durability:rating.stats.durability??0,skill:rating.stats.skill??0,control:rating.stats.control??0,
  ...Object.fromEntries(PROFILE_STATS.map(k=>[k,rating.stats[k]??0])),
  powerControlGap:gap(rating),previousGap:gap(previous),forms:next.forms.length,families:rating.active.length,previousFamilies:previous.active.length,
  systems:catalog.affinities.filter(a=>next.tags.includes(a.id)).length,rolls,complete:1,pinned:0,
  recovery:Number(verdict>0&&prev.life.streak.bad>=2),crossed80:Number(previous.combat<80&&rating.combat>=80),crossed90:Number(previous.combat<90&&rating.combat>=90),
  newContradiction:0,newAura:Number((rating.stats.will??0)>=85&&(previous.stats.will??0)<85),newSynergy:0,
  glassCannon:Number((rating.stats.power??0)>=75&&(rating.stats.durability??0)<=35),strategic:Number((rating.stats.skill??0)>=85&&(rating.stats.control??0)>=75),
  storyTags:[],unexpectedStory:Number(rare&&!!story),
  previousResult:earlier.at(-1)?.name??next.history.at(-1)?.name??'',setback:lastBad?.name??'',previousResults:earlier.map(h=>h.optionId),
  storyline:story?.id??'',storyEvents:story?.events??0,storyPath:story?.path??[],storyPrevious:story?.names.at(-2)??'',storyEnd:Number(!!story?.end),
  deed:entry.deed,actions:next.stats.actions,wealth:next.stats.wealth,renown:next.stats.renown,
  wealthGain:next.stats.wealth-prev.stats.wealth,renownGain:next.stats.renown-prev.stats.renown,
  ended:next.life.ended??'',title:next.life.title??'',years:next.life.years,
  wealthTier:meterTier('wealth',next.stats.wealth),renownTier:meterTier('renown',next.stats.renown),lifeVars:vars
 };
 context.auraDelta=auraChange(context);context.aura=context.auraDelta;
 context.tags=[...new Set([...next.tags,'journey',
  // Live profile slots as `slot:option` (weakness:directions), so lines can call back to creation traits.
  ...Object.entries(next.profile??{}).filter(([k,v])=>typeof v==='string'&&!k.endsWith('Value')).map(([k,v])=>`${k}:${v}`),`tone-${entry.tone}`,...(story?[`storyline-${story.id}`]:[]),
  ...(verdict>0?['good']:[]),...(verdict===-2?['awful']:[]),...['rare','bad','recovery','newAura','glassCannon','strategic','unexpectedStory'].filter(k=>context[k]),...(context.combat>=80?['powerful']:[]),...(context.auraDelta<0?['negative-aura']:[])])];
 return {state:next,entry,context};
}

/** Every journey roll as a snapshot, oldest first (replays; for timelines, tests and tools). */
export function lifeSnapshots(catalog,character,life){
 const traits=creationTraits(catalog,character),out=[];
 let s=beginLife(catalog,character);
 for(const h of life.life.history){const wheel=nextJourneyWheel(catalog,s);const n=applyJourneyChoice(catalog,s,wheel,h.optionId);out.push(lifeSnapshot(catalog,s,n,traits));s=n;}
 return out;
}
