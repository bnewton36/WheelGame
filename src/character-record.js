// Centralized character record: the engine state (rolls are the source of truth, replayed to rebuild
// everything else) plus the commentary that was shown, and a derived chronological timeline.
// Nothing here consumes gameplay randomness or changes an outcome.
import {reactionHistory} from './build-context.js';
import {rate} from './engine.js';

export const MOODS=['hype','shock','roast','contradiction','comeback','aura','smug','deadpan','ominous','wholesome'];
const SOURCES=['curated','ai','reaction'];
const clean=text=>String(text).replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim();

/** Keep only well-formed commentary entries that refer to rolls the history actually has. One per roll. */
export function sanitizeCommentary(list,historyLength){
 if(!Array.isArray(list))return [];
 const byRoll=new Map();
 for(const item of list.slice(0,500)){
  if(!item||!Number.isInteger(item.roll)||item.roll<1||item.roll>historyLength)continue;
  const text=typeof item.text==='string'?clean(item.text).slice(0,200):'';if(!text)continue;
  byRoll.set(item.roll,{roll:item.roll,id:typeof item.id==='string'?item.id.slice(0,80):'line',text,mood:MOODS.includes(item.mood)?item.mood:'deadpan',source:SOURCES.includes(item.source)?item.source:'curated',cutaway:!!item.cutaway});
 }
 return [...byRoll.values()].sort((a,b)=>a.roll-b.roll);
}

/** Rolls a character has: creation, then the life journey. Commentary roll numbers continue across both. */
export const rollCount=character=>(character?.history?.length??0)+(character?.journey?.history?.length??0);
/** Returns a copy of the character with this roll's commentary recorded (replacing any for the same roll). */
export function recordCommentary(state,entry){
 const next=structuredClone(state);
 next.commentary=sanitizeCommentary([...(state.commentary??[]).filter(c=>c.roll!==entry.roll),entry],rollCount(state));
 return next;
}

const STAT_KEYS=['power','speed','durability','control','skill','will','potential','endurance','agility','reflexes','iq','battleIq','wisdom','resistance','mastery'];
const FLAGS=['rare','bad','miss','awakened','recovery','newContradiction','newSynergy','newAura','glassCannon','crossed80','crossed90'];
/**
 * Chronological event history. One event per roll, oldest first:
 * {roll, wheelId, wheelName, result, probability, rarity, pinned, combat, combatGain,
 *  statChanges:{stat:delta}, gained:{tags,forms}, flags:[...], commentary|null}
 */
export function characterTimeline(catalog,state){
 const comments=new Map(sanitizeCommentary(state.commentary,state.history.length).map(c=>[c.roll,c]));
 let previousStats=null,previousTags=new Set(),previousForms=new Set();
 return reactionHistory(catalog,state).map(({state:s,entry,context})=>{
  const stats=rate(catalog,s).stats,statChanges={};
  for(const key of STAT_KEYS){const delta=(stats[key]??0)-(previousStats?.[key]??stats[key]??0);if(previousStats&&delta)statChanges[key]=delta;}
  const tags=s.tags.filter(t=>!previousTags.has(t)),forms=s.forms.filter(f=>!previousForms.has(f));
  previousStats=stats;previousTags=new Set(s.tags);previousForms=new Set(s.forms);
  return {roll:context.rolls,wheelId:entry.wheelId,wheelName:entry.wheelName,result:entry.name,optionId:entry.optionId,probability:entry.probability,rarity:context.rarity,pinned:!!entry.pinned,
   combat:context.combat,combatGain:context.combatGain,statChanges,gained:{tags,forms},flags:FLAGS.filter(f=>context[f]),commentary:comments.get(context.rolls)??null};
 });
}
