import {createCharacter,nextWheel,applyChoice,rate,combatWeights} from './engine.js';
import {rollVerdict} from './roll-verdict.js';

// Read-only build analysis. These values never depend on reactions, media or RNG.
export const rarityFor=p=>p<=.001?'mythic':p<=.01?'legendary':p<=.08?'rare':'common';
// Rarity only pays aura when the result is worth something: a rare neutral roll (verdict 0) earns nothing.
export function auraChange({pinned,bad,miss,awakened,probability,combatGain,recovery,verdict}){
 if(pinned)return 0;
 return (miss||verdict===-2?-1500:bad?-1000:awakened?2500:verdict===0?0:probability<=.001?10000:probability<=.01?2500:probability<=.08?500:0)
  +Math.max(-2000,Math.min(2000,Math.round(combatGain)*100))+(recovery?2000:0);
}
// Ruleset 2 attributes, exposed as metrics (0 for ruleset 1 characters, which do not have them).
export const PROFILE_STATS=['endurance','agility','reflexes','iq','battleIq','wisdom','resistance','mastery'];
const wheelCategory=w=>w.reactionCategory??(w.form?'awakening':['universe','identity','convergence','aptitude','training','catalyst','equipment'].includes(w.id)?w.id:'ability');
function buildTraits(catalog,state,rating){
 const race=catalog.races.find(r=>r.id===state.raceId);
 const abilities=state.abilities.map(a=>catalog.wheels.find(w=>w.id===a.wheelId)?.options.find(o=>o.id===a.optionId)).filter(Boolean);
 const inherited=(race?.tags??[]).filter(t=>!catalog.affinities.some(a=>a.id===t));
 // Synergies must be explicitly authored, or share an earned ability/form tag.
 const forms=catalog.forms.filter(f=>rating.active.includes(f.id));
 const synergies=[...new Set([...abilities.flatMap(a=>a.synergies??[]),...forms.flatMap(f=>(f.requires?.tags??[]).filter(t=>abilities.some(a=>a.tags?.includes(t))))])];
 return {raceId:race?.id??'',race:race?.name??'Unknown origin',bloodlines:[...new Set([...(race?.bloodlines??inherited),...abilities.flatMap(a=>a.bloodlines??[])])],synergies};
}
export function reactionHistory(catalog,character){
 let state=createCharacter(catalog,character.selections),rareStreak=0,badStreak=0,rareCount=0,badCount=0,misses=0,lastBadCombat=null,aura=0,lastSetback='';
 const snapshots=[];
 for(const entry of character.history){
  const wheel=nextWheel(catalog,state),option=wheel?.options.find(o=>o.id===entry.optionId);
  if(!option||wheel.id!==entry.wheelId)throw new Error('Invalid reaction history');
  const previous=rate(catalog,state),priorTraits=buildTraits(catalog,state,previous),priorBad=badCount,priorMisses=misses,previousResult=state.history.at(-1)?.name??'';
  state=applyChoice(catalog,state,wheel,option.id);
  const result=state.history.at(-1),rating=rate(catalog,state),traits=buildTraits(catalog,state,rating);
  const miss=!!wheel.form&&option.id!==wheel.form.id;
  const weights=combatWeights(catalog,state),score=o=>Object.entries(o.bonus??{}).reduce((sum,[key,value])=>sum+value*(weights[key]??0),0);
  // A neutral-looking result that clearly strengthens the build is a good one.
  const own=rollVerdict(wheel,option,{score}),verdict=own===0&&wheel.id!=='identity'&&!wheel.pinned&&rating.combat-previous.combat>=4?1:own,bad=verdict<0;
  const odds=option.odds??result.probability;
  const rare=!wheel.pinned&&odds<=.08;
  rareStreak=rare&&verdict>0?rareStreak+1:0;badStreak=bad?badStreak+1:0;
  rareCount+=Number(rare);badCount+=Number(bad);misses+=Number(miss);
  const gap=r=>Math.max((r.stats.power??0)-(r.stats.control??0),(r.stats.potential??0)-(r.stats.skill??0));
  const awakened=!!wheel.form&&!miss,recovery=verdict>0&&lastBadCombat!==null&&(awakened||rating.combat-lastBadCombat>=12),setback=lastSetback;
  if(bad){lastBadCombat=rating.combat;lastSetback=result.name;}else if(recovery)lastBadCombat=null;
  const storyTags=[...(option.storyTags??[]),...(wheel.id==='convergence'&&option.id!=='native'?['crossover']:[]),...(wheel.id==='catalyst'?(option.tags??[]):[])];
  const context={...traits,probability:odds,rarity:rarityFor(odds),wheelId:wheel.id,wheelCategory:wheelCategory(wheel),
   rare:Number(rare),rareStreak,rareCount,bad:Number(bad),badStreak,badCount,priorBad,verdict,value:result.value??0,miss:Number(miss),misses,priorMisses,awakened:Number(awakened),
   combat:rating.combat,previousCombat:previous.combat,combatGain:rating.combat-previous.combat,raw:rating.raw,potential:rating.potential,
   stats:{...rating.stats},speed:rating.stats.speed??0,will:rating.stats.will??0,power:rating.stats.power??0,durability:rating.stats.durability??0,skill:rating.stats.skill??0,control:rating.stats.control??0,
   powerControlGap:gap(rating),previousGap:gap(previous),forms:state.forms.length,families:rating.active.length,previousFamilies:previous.active.length,
   systems:catalog.affinities.filter(a=>state.tags.includes(a.id)).length,rolls:state.history.length,complete:Number(state.complete),pinned:Number(result.pinned),
   recovery:Number(recovery),crossed80:Number(previous.combat<80&&rating.combat>=80),crossed90:Number(previous.combat<90&&rating.combat>=90),
   newContradiction:Number(gap(rating)>=40&&gap(previous)<40),newAura:Number((rating.stats.will??0)>=85&&(previous.stats.will??0)<85),
   synergyCount:traits.synergies.length,newSynergy:Number(traits.synergies.some(s=>!priorTraits.synergies.includes(s))),
   glassCannon:Number((rating.stats.power??0)>=75&&(rating.stats.durability??0)<=35),strategic:Number((rating.stats.skill??0)>=85&&(rating.stats.control??0)>=75),
   storyTags,unexpectedStory:Number(storyTags.length>0&&result.probability<=.08&&!wheel.pinned),previousResult,setback,previousResults:state.history.slice(0,-1).map(h=>h.optionId),
   wheelGroup:wheel.group??'',profileSlot:wheel.slot??'',...Object.fromEntries(PROFILE_STATS.map(k=>[k,rating.stats[k]??0])),
   powerfulOrigin:Number(Object.values(catalog.races.find(r=>r.id===state.raceId)?.base??{}).some(n=>n>=80))};
  context.auraDelta=auraChange(context);aura+=context.auraDelta;context.aura=aura;
  context.tags=[...new Set([...state.tags,...storyTags,...traits.synergies,...['rare','bad','miss','recovery','newContradiction','newAura','newSynergy','glassCannon','strategic','unexpectedStory'].filter(k=>context[k]),...(verdict>0?['good']:[]),...(verdict===2?['great']:[]),...(verdict===-2?['awful']:[]),...(context.combat>=80?['powerful']:[]),...(context.auraDelta<0?['negative-aura']:[]),...(context.rareStreak>=2?['streak']:[])])];
  snapshots.push({state,entry:result,context});
 }
 return snapshots;
}
