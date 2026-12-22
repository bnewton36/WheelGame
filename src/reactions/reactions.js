import {reactionHistory} from '../core/build-context.js';
import {toneOf} from '../core/roll-verdict.js';
export {reactionHistory} from '../core/build-context.js';
export const REACTION_CATEGORIES=['disbelief','lucky','terrible','comeback','overpowered','contradiction','embarrassing','aura','streak','broken','mastermind','overconfidence'];
export const PRESETS=['meme-cutaway','dramatic-zoom','freeze-frame','grayscale-disappointment','awkward-silence','bass-impact','screen-shake','animated-lightning','golden-shockwave','cosmic-explosion','reality-distortion'];
export const CINEMATIC_PRESETS=['animated-lightning','golden-shockwave','cosmic-explosion','reality-distortion'];
const visual=/\.(jpe?g|png|webp|gif|mp4|webm)$/i,audio=/\.(wav|mp3|ogg|m4a|aac|flac)$/i,still=/\.(jpe?g|png|webp)$/i;
export const mediaTypeFor=path=>audio.test(path)?'audio':/\.(mp4|webm)$/i.test(path)?'video':/\.gif$/i.test(path)?'gif':'image';
export function localAsset(path,kind='visual'){
 return typeof path==='string'&&/^\/public\/reactions\/[a-zA-Z0-9_./-]+$/.test(path)&&!path.split('/').includes('..')&&(kind==='audio'?audio:visual).test(path);
}
export const METRICS=new Set(['wheelGroup','profileSlot','endurance','agility','reflexes','iq','battleIq','wisdom','resistance','mastery','probability','rare','rareStreak','rareCount','verdict','value','bad','badStreak','badCount','priorBad','miss','misses','priorMisses','awakened','combat','previousCombat','combatGain','raw','potential','powerControlGap','previousGap','forms','families','previousFamilies','systems','rolls','complete','pinned','recovery','crossed80','crossed90','newContradiction','newAura','raceId','race','bloodlines','wheelId','wheelCategory','rarity','tags','previousResult','previousResults','synergies','synergyCount','newSynergy','power','durability','skill','control','strategic','glassCannon','powerfulOrigin','aura','auraDelta','storyTags','unexpectedStory','comedicMoments','callback','setback',
 // Life journey (src/core/life-context.js)
 'phase','journeyWheel','storyline','storyEvents','storyPath','storyPrevious','storyEnd','tone','deed','actions','wealth','renown','wealthGain','renownGain','ended','title','years']);
const stringList=value=>Array.isArray(value)&&value.every(v=>typeof v==='string'&&v.length>0);
export function validRule(rule,depth=0){
 if(!rule||typeof rule!=='object'||depth>12)return false;
 if(rule.all||rule.any){const parts=rule.all??rule.any;return Array.isArray(parts)&&parts.length>0&&parts.every(r=>validRule(r,depth+1));}
 if(rule.not)return validRule(rule.not,depth+1);
 if(!METRICS.has(rule.metric))return false;
 if(['gt','gte','lt','lte'].includes(rule.op))return Number.isFinite(rule.value);
 if(['in','intersects'].includes(rule.op))return stringList(rule.value);
 return ['eq','includes'].includes(rule.op)&&(typeof rule.value==='string'||Number.isFinite(rule.value));
}
export function validateReactions(manifest){
 const errors=[],ids=new Set(),assetIds=new Set();
 if(manifest?.version!==2||!Array.isArray(manifest.categories)||!manifest.categories.length||manifest.rules!==undefined&&!Array.isArray(manifest.rules))return ['Expected a version 2 reaction manifest with categories.'];
 for(const category of manifest.categories){
  if(!/^[a-z][a-z0-9-]*$/.test(category.id)||ids.has(category.id))errors.push(`Invalid or repeated category: ${category.id}`);
  ids.add(category.id);
  if(!category.label||!Number.isFinite(category.priority)||!Number.isInteger(category.cooldown)||category.cooldown<0)errors.push(`Invalid category settings: ${category.id}`);
  if(category.tones&&(!Array.isArray(category.tones)||!category.tones.length||category.tones.some(t=>!['good','neutral','bad'].includes(t))))errors.push(`Invalid tones: ${category.id}`);
  if(!validRule(category.when))errors.push(`Invalid rule: ${category.id}`);
  if(!Array.isArray(category.assets)||category.assets.length<2){errors.push(`Add at least two assets: ${category.id}`);continue;}
  for(const a of category.assets){
   if(typeof a.id!=='string'||!a.id||assetIds.has(a.id))errors.push(`Repeated/missing asset ID: ${a.id}`);assetIds.add(a.id);
   if(!localAsset(a.src,a.mediaType==='audio'?'audio':'visual')||!localAsset(a.poster)||!still.test(a.poster)||a.sound&&!localAsset(a.sound,'audio'))errors.push(`Invalid local media path: ${a.id}`);
   if(a.mediaType!==mediaTypeFor(a.src)||a.category!==category.id)errors.push(`Invalid media type or category: ${a.id}`);
   if(!stringList(a.tags)||!stringList(a.wheelCategories)||!a.wheelCategories.length||!Number.isFinite(a.weight)||a.weight<=0||!Number.isInteger(a.cooldown)||a.cooldown<0)errors.push(`Invalid selection settings: ${a.id}`);
   if(a.conditions&&!validRule(a.conditions))errors.push(`Invalid asset conditions: ${a.id}`);
   if(a.priority!==undefined&&(!Number.isFinite(a.priority)||a.priority<0||a.priority>100))errors.push(`Invalid asset priority: ${a.id}`);
   if(a.raceConditions&&Object.entries(a.raceConditions).some(([k,v])=>!['races','bloodlines','excludeRaces'].includes(k)||!stringList(v)))errors.push(`Invalid race conditions: ${a.id}`);
   if(!PRESETS.includes(a.preset))errors.push(`Invalid animation preset: ${a.id}`);
   if(a.style&&!['raw','deadpan','fried','agenda','manga','cinematic'].includes(a.style))errors.push(`Invalid visual style: ${a.id}`);
   if(!Number.isFinite(a.durationMs)||a.durationMs<800||a.durationMs>8000)errors.push(`Duration must be 800–8000ms: ${a.id}`);
   if(a.startMs!==undefined&&(!Number.isInteger(a.startMs)||a.startMs<0)||a.gain!==undefined&&!(a.gain>0&&a.gain<=1))errors.push(`Invalid clip settings: ${a.id}`);
   if(!a.alt||!Array.isArray(a.captions)||!a.captions.length||a.captions.some(c=>typeof c!=='string'||!c.trim()||c.length>300))errors.push(`Missing caption or alt text: ${a.id}`);
   if(!a.license?.name||!a.license?.source)errors.push(`Missing provenance: ${a.id}`);
  }
 }
 const ruleIds=new Set();
 for(const rule of manifest.rules??[]){if(!rule.id||ruleIds.has(rule.id)||!ids.has(rule.category)||!Number.isFinite(rule.priority)||!validRule(rule.when))errors.push(`Invalid additional rule: ${rule.id}`);ruleIds.add(rule.id);}
 return errors;
}
export function matchesReaction(rule,context){
 if(rule.all)return rule.all.every(r=>matchesReaction(r,context));
 if(rule.any)return rule.any.some(r=>matchesReaction(r,context));
 if(rule.not)return !matchesReaction(rule.not,context);
 const value=context[rule.metric];if(value===undefined)return false;
 switch(rule.op){case 'eq':return value===rule.value;case 'gte':return value>=rule.value;case 'lte':return value<=rule.value;case 'gt':return value>rule.value;case 'lt':return value<rule.value;case 'includes':return Array.isArray(value)&&value.includes(rule.value);case 'in':return rule.value.includes(value);case 'intersects':return Array.isArray(value)&&value.some(v=>rule.value.includes(v));default:return false;}
}
/** Whether a category suits a roll: a category may list the tones (good, neutral, bad) it is meant for. */
export const suitsVerdict=(category,context)=>!category.tones||context.verdict===undefined||category.tones.includes(toneOf(context.verdict));
export function assetEligibility(asset,context){
 if(asset.enabled===false)return 'Disabled';
 if(!asset.wheelCategories.includes('*')&&!asset.wheelCategories.includes(context.wheelCategory)&&!asset.wheelCategories.includes(context.wheelId))return 'Different wheel';
 if(asset.tags.length&&!asset.tags.some(t=>context.tags?.includes(t)))return 'Context tags do not match';
 const race=asset.raceConditions;
 if(race?.races?.length&&!race.races.includes(context.raceId)||race?.excludeRaces?.includes(context.raceId)||race?.bloodlines?.length&&!race.bloodlines.some(b=>context.bloodlines?.includes(b)))return 'Different race or bloodline';
 if(asset.conditions&&!matchesReaction(asset.conditions,context))return 'Build conditions do not match';
 return null;
}
function hash(value){let n=2166136261;for(const c of value)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
// Private stream: never import or advance the wheel's RNG.
export function reactionRandom(seed){let n=hash(`fatebound-reaction-v2:${seed}`);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function weightedReaction(pool,rng){
 const total=pool.reduce((n,a)=>n+a.weight,0);if(!pool.length||!Number.isFinite(total)||total<=0||pool.some(a=>!Number.isFinite(a.weight)||a.weight<=0))return null;
 const value=rng();if(!Number.isFinite(value)||value<0||value>=1)throw new Error('Reaction RNG must return [0, 1)');
 let cursor=value*total;for(const asset of pool){cursor-=asset.weight;if(cursor<0)return asset;}return pool.at(-1);
}
export function captionFor(template,{entry,context}){
 const values={result:entry.name,chance:`${(entry.probability*100).toFixed(2)}%`,streak:context.rareStreak,badStreak:context.badStreak,combat:context.combat,misses:context.priorMisses,gap:context.powerControlGap,rolls:context.rolls,race:context.race,bloodline:context.bloodlines?.join(' / '),aura:context.aura,auraDelta:context.auraDelta,previous:context.previousResult,callback:context.callback||context.setback||'that last disaster',synergy:context.synergies?.join(' + '),title:context.title||'the wanderer',years:context.years??0,deed:context.deed??'',wealthGain:context.wealthGain??0,renownGain:context.renownGain??0};
 return template.replace(/\{(\w+)\}/g,(whole,key)=>values[key]??whole);
}
export const createReactionMemory=()=>({turn:0,lastRoll:0,runId:null,lastGlobal:-100,lastCategory:{},lastAsset:{},recent:[]});
const comedy=new Set(['terrible','contradiction','embarrassing','overconfidence']);
export function prepareMemory(memory,runId,roll){
 const next=structuredClone(memory??createReactionMemory());
 next.lastAsset??={};
 if(next.runId!==runId){next.lastRoll=0;next.runId=runId;next.lastCategory={};next.lastGlobal=-100;}
 next.turn+=Math.max(0,roll-next.lastRoll);next.lastRoll=roll;return next;
}
export function inspectReaction(snapshot,manifest,memory=createReactionMemory()){
 const recentComedy=memory.recent.filter(r=>r.runId===memory.runId&&comedy.has(r.category));
 const context={...snapshot.context,comedicMoments:Math.max(recentComedy.length,snapshot.context.comedicMoments??0),callback:recentComedy.at(-1)?.result??snapshot.context.callback??snapshot.context.setback??''};
 const rules=[...manifest.categories.map(c=>({id:c.id,category:c.id,priority:c.priority,when:c.when})),...(manifest.rules??[])].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
 const rows=rules.map(rule=>{
  const category=manifest.categories.find(c=>c.id===rule.category),matched=matchesReaction(rule.when,context);
  const blocked=context.pinned?'Pinned origin':!matched?'Rule did not match':memory.turn-(memory.lastCategory[category.id]??-100)<=category.cooldown&&rule.priority<90?'Category cooldown':memory.turn-memory.lastGlobal<3&&rule.priority<90?'Reaction spacing':null;
  const assets=category.assets.map(asset=>{
   const recent=memory.recent.filter(r=>r.family===(asset.family??asset.src)||r.id===asset.id);
   const last=memory.lastAsset?.[asset.family??asset.src];if(last)recent.push(last);
   const cooling=recent.some(r=>memory.turn-r.turn<=Math.max(5,asset.cooldown,r.cooldown??0));
   const captions=asset.captions.filter(template=>!memory.recent.slice(-8).some(r=>r.template===template||r.caption===captionFor(template,{...snapshot,context})));
   return {asset,captions,blocked:assetEligibility(asset,context)??(cooling?'Asset / media family cooldown':!captions.length?'Caption history':null)};
  });
  // A tailored image/caption wins over a generic one only while it is eligible
  // and fresh. Its family cooldown still applies across every category/variant.
  const eligible=assets.filter(a=>!a.blocked),priority=Math.max(0,...eligible.map(a=>a.asset.priority??0));
  for(const item of eligible)if((item.asset.priority??0)<priority)item.blocked='More specific reaction available';
  const pool=assets.filter(a=>!a.blocked);
  return {rule,category,matched,blocked:blocked??(!pool.length?'No eligible media':null),assets,pool};
 });
 return {context,rows,winner:rows.find(r=>!r.blocked)??null};
}
export function chooseReaction(snapshot,manifest,memory,seed){
 const {context,winner}=inspectReaction(snapshot,manifest,memory);if(!winner)return null;
 const rng=reactionRandom(`${seed}:${context.rolls}:${snapshot.entry.optionId}:${memory.recent.map(r=>r.id).join(',')}`);
 const asset=weightedReaction(winner.pool.map(p=>p.asset),rng),captions=winner.pool.find(p=>p.asset===asset).captions,template=captions[Math.floor(rng()*captions.length)];
 const caption=captionFor(template,{...snapshot,context}),{category,rule}=winner;
 memory.lastCategory[category.id]=memory.turn;memory.lastGlobal=memory.turn;
 memory.lastAsset??={};memory.lastAsset[asset.family??asset.src]={turn:memory.turn,cooldown:asset.cooldown};
 memory.recent.push({id:asset.id,family:asset.family??asset.src,category:category.id,turn:memory.turn,cooldown:asset.cooldown,template,caption,result:snapshot.entry.name,runId:memory.runId});memory.recent=memory.recent.slice(-64);
 const jackpot=context.probability<=.001&&(context.verdict===undefined?!context.bad:context.verdict>0);
 const cinematic=CINEMATIC_PRESETS.includes(asset.preset)||jackpot,preset=jackpot&&!CINEMATIC_PRESETS.includes(asset.preset)?'cosmic-explosion':asset.preset;
 return {category:category.id,label:category.label,ruleId:rule.id,priority:rule.priority,asset,preset,rarity:context.rarity,cinematic,caption,context,
  detail:`${snapshot.entry.name} · ${(snapshot.entry.probability*100).toFixed(2)}% chance · Roll ${context.rolls} · ${context.auraDelta>=0?'+':''}${context.auraDelta} aura`};
}
// Deterministic replay utility. Live playback stores only reactions actually played.
export function selectReaction(catalog,character,manifest){
 let memory=createReactionMemory(),selected=null;
 for(const snapshot of reactionHistory(catalog,character)){
  memory=prepareMemory(memory,'replay',snapshot.context.rolls);
  selected=chooseReaction(snapshot,manifest,memory,character.selections.seed??'');
 }
 return selected;
}
