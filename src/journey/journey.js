// Life journey: what happens after character creation. Pure and data-driven (catalog.journey).
//
// The journey is a second roll history on the character (character.journey.history), replayed on top of the
// completed creation state exactly like creation is: the derived "life" state is never stored. It draws from its
// own seeded stream, so creation results and old saves are unchanged, and any completed character can begin one.
//
// A journey wheel either lists its own options, or reuses an existing catalog wheel:
//   reuse:'iq' (any profile wheel)  re-rolls that slot; the new result replaces the old one and its stat change.
//   reuse:'@powers'                 every discipline the character is eligible for and does not know yet.
//   reuse:'@races'                  every identity in the catalog (a partner's or rival's race).
// Wheels with `story` are ongoing storylines: they spin again until an option with `end` lands. Story flags
// (option.sets/clears) are tags named "story:<flag>", so later events can require earlier ones.
import {matches,slotWheel,effectiveWeight,weightedPick,random,formStatus,rate} from '../core/engine.js';

export const JOURNEY_VERSION=1;
export const MAX_JOURNEY_ROLLS=600;
const REPEAT_DAMPING=.35;
const METERS=['wealth','renown'];
const COUNTERS=['storyEvents','actions','chain'];
const LIMITATION_SLOTS=['weakness','flaw','curse','drawback'];
const NOT_POWERS=new Set(['aptitude','training','catalyst','equipment']);

/**
 * The journey's own random stream: crypto randomness, or the seed's journey stream advanced past `done` rolls.
 * The creation streams' generator gives correlated first draws for seeds that share a suffix ("life-7", "life-42"),
 * so the journey mixes its seed fully (FNV-1a, murmur3 finalizer) and uses splitmix32.
 */
export function journeyStream(seed,done=0){
 if(!seed)return random;
 let h=2166136261;for(const c of `fatebound-journey\u0000${seed}`)h=Math.imul(h^c.charCodeAt(0),16777619);
 h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
 let a=h|0;
 const rng=()=>{a=a+0x9e3779b9|0;let t=a^a>>>16;t=Math.imul(t,0x21f0aaad);t^=t>>>15;t=Math.imul(t,0x735a2d97);return((t^t>>>15)>>>0)/4294967296;};
 for(let i=0;i<done;i++)rng();return rng;
}
const isPowerWheel=w=>!w.slot&&!w.gift&&!NOT_POWERS.has(w.id);
const optionScore=o=>o.rank??Object.values(o.bonus??{}).reduce((a,b)=>a+b,0);
// Wheel labels are capitalized ("A guild"); inside a sentence the article is lowercased ("Founder of a guild").
const inline=(value,offset)=>offset>0?String(value).replace(/^(A|An|The) /,m=>m.toLowerCase()):String(value);
export const fill=(text,vars,option)=>String(text).replace(/\{(\w+)\}/g,(whole,key,offset)=>{const value=key==='option'?option?.name:vars[key]?.name??vars[key];return value===undefined?whole:inline(value,offset);});

/** The starting life state for a completed character. */
export function beginLife(catalog,base){
 if(!base?.complete)throw new Error('Finish the character before starting a journey');
 const j=catalog.journey,s=structuredClone(base);
 delete s.journey;delete s.commentary;
 s.profile??=null;
 const status=s.profile?.status;
 s.stats.wealth=j.start.wealth[status]??j.start.wealth.default;
 s.stats.renown=j.start.renown[status]??j.start.renown.default;
 for(const k of COUNTERS)s.stats[k]=0;
 s.tags=[...new Set([...s.tags,...(s.profile?['profiled']:[])])];
 s.life={queue:[j.first],story:null,vars:{},items:originItems(catalog,s),accomplishments:[],title:null,titles:[],years:0,ended:null,history:[],
  streak:{rare:0,bad:0,rareCount:0,badCount:0},start:{stats:{...s.stats},profile:{...(s.profile??{})},forms:[...s.forms],abilities:s.abilities.length}};
 syncTags(catalog,s);
 return s;
}

function originItems(catalog,s){
 const items=[],slot=(id,slotName)=>{const w=catalog.wheels.find(w=>w.id===id),o=w?.options.find(o=>o.id===s.profile?.[slotName]);return o;};
 const weapon=slot('weapon','weapon');if(weapon)items.push({kind:'weapon',id:'origin-weapon',name:weapon.name,detail:weapon.description||'',source:'origin',active:true});
 for(const a of s.abilities){
  const w=catalog.wheels.find(w=>w.id===a.wheelId),o=w?.options.find(o=>o.id===a.optionId);if(!o)continue;
  items.push({kind:a.wheelId==='equipment'?'relic':'power',id:`origin-${a.wheelId}-${a.optionId}`,name:o.name,detail:w.gift?'Additional ability':w.name,source:'origin',active:true});
 }
 for(const f of catalog.forms.filter(f=>s.forms.includes(f.id)))items.push({kind:'form',id:`origin-form-${f.id}`,name:f.name,detail:'Transformation',source:'origin',active:true});
 const limitWheels=catalog.wheels.filter(w=>LIMITATION_SLOTS.includes(w.slot));
 for(const w of limitWheels){const o=w.options.find(o=>o.id===s.profile?.[w.slot]);if(o)items.push({kind:'weakness',id:`origin-${w.slot}`,name:o.name,detail:w.name,source:'origin',active:true});}
 return items;
}

/** Forms that could awaken now: eligible, or rolled dormant earlier, with parents and gates satisfied. */
function awakenable(catalog,s){
 return catalog.forms.find(f=>!s.forms.includes(f.id)&&['eligible','dormant'].includes(formStatus(catalog,s,f))&&f.parents.every(p=>s.forms.includes(p))&&matches(f.requires,s));
}
// Derived tags: "life:<kind>" for every kind of item the character currently has, plus a few states.
function syncTags(catalog,s){
 const kinds=new Set(s.life.items.filter(i=>i.active).map(i=>i.kind));
 const partnered=s.life.items.some(i=>i.active&&i.kind==='relationship'&&i.bond);
 s.tags=s.tags.filter(t=>!t.startsWith('life:'));
 s.tags.push(...[...kinds].map(k=>`life:${k}`),...(partnered?['life:partnered']:[]),...(awakenable(catalog,s)?['life:can-awaken']:[]),...(s.life.title?['life:titled']:[]),...(s.profile?.powerLevel?['life:powered']:[]));
}

function reuseOptions(catalog,s,def){
 if(def.reuse==='@races')return catalog.races.map(r=>({id:r.id,name:r.name,weight:r.weight,description:r.appearance,tone:'neutral'}));
 if(def.reuse==='@powers'){
  const owned=new Set(s.abilities.map(a=>`${a.wheelId}~${a.optionId}`)),out=[];
  // Ruleset 5: learning reopens the ability wheel itself.
  if((s.selections.creation??1)>=5)return catalog.wheels.find(w=>w.id==='gift-1').options.filter(o=>!s.tags.includes(`gift:${o.id}`))
   .map(o=>({...o,id:`gift-1~${o.id}`,source:{wheel:'gift-1',option:o.id},tone:'good'}));
  for(const w of catalog.wheels){
   if(!isPowerWheel(w)||!matches(w.requires,s))continue;
   for(const o of w.options)if(!owned.has(`${w.id}~${o.id}`)&&matches(o.requires,s))out.push({...o,id:`${w.id}~${o.id}`,weight:effectiveWeight(o,s),source:{wheel:w.id,option:o.id},description:o.description||w.name,tone:'good'});
  }
  return out;
 }
 const w=slotWheel(catalog,s,catalog.wheels.find(w=>w.id===def.reuse).slot);
 const current=w.options.find(o=>o.id===s.profile?.[w.slot]),floor=def.floor&&current?optionScore(current):-Infinity;
 return w.options.filter(o=>matches(o.requires,s)&&optionScore(o)>=floor).map(o=>{
  const delta=current?optionScore(o)-optionScore(current):optionScore(o);
  return {...o,weight:effectiveWeight(o,s),source:{wheel:w.id,option:o.id},tone:o.tone??(delta>0?'good':delta<0?'bad':'neutral')};
 });
}

function rawOptions(catalog,s,def){
 if(def.reuse)return reuseOptions(catalog,s,def);
 return def.options.filter(o=>matches(o.requires,s)).map(o=>o.weightIf?{...o,weight:effectiveWeight(o,s)}:o);
}
function journeyWheel(catalog,id){const def=catalog.journey.wheels.find(w=>w.id===id);if(!def)throw new Error(`Unknown journey wheel ${id}`);return def;}

/** The options a journey wheel offers in this state, after storyline, chain and length limits. */
export function journeyOptions(catalog,s,id,{depth=0}={}){
 const j=catalog.journey,def=journeyWheel(catalog,id);let options=rawOptions(catalog,s,def);
 const story=def.story&&s.life.story?.id===def.story?s.life.story:null;
 // Storylines and chains always end: past their limit only resolving outcomes remain.
 if(def.story&&(story?.events??0)>=def.max)options=options.filter(o=>o.end);
 // A storyline moves forward: an event that already happened in it is less likely to happen again.
 if(story)options=options.map(o=>!o.end&&story.path.includes(o.id)?{...o,weight:o.weight*REPEAT_DAMPING**story.path.filter(id=>id===o.id).length}:o);
 if(id!==j.main&&s.stats.chain>=j.chainLimit)options=options.filter(o=>!o.then&&(!def.story||o.end));
 if(id===j.main&&s.stats.actions>=j.maxActions)options=options.filter(o=>o.effects?.end);
 // An option that leads to a wheel with nothing on it (every power already learned) is not offered.
 if(depth<1)options=options.filter(o=>![].concat(o.then??[]).some(next=>!journeyOptions(catalog,s,next,{depth:depth+1}).length));
 return options;
}

/** The next journey wheel, or null once the journey has ended. */
export function nextJourneyWheel(catalog,s){
 if(!s?.life||s.life.ended)return null;
 const id=s.life.queue[0]??catalog.journey.main,def=journeyWheel(catalog,id);
 const options=journeyOptions(catalog,s,id);
 if(!options.length)throw new Error(`Journey wheel ${id} has no eligible outcomes`);
 return {...def,id,name:fill(def.name,s.life.vars,{name:''}),options,journey:true};
}

function clamp(catalog,stat,value){return METERS.includes(stat)?Math.max(0,Math.min(100,value)):COUNTERS.includes(stat)?value:Math.max(0,Math.min(catalog.rules.statCap,value));}
function addStat(catalog,s,stat,delta){if(!Number.isFinite(delta)||!delta)return;s.stats[stat]=clamp(catalog,stat,(s.stats[stat]??0)+delta);}

function applyReuse(catalog,s,def,option){
 if(def.reuse==='@races')return;
 const w=catalog.wheels.find(w=>w.id===option.source.wheel),picked=w.options.find(o=>o.id===option.source.option);
 if(def.reuse==='@powers'){
  s.abilities.push({wheelId:w.id,optionId:picked.id});
  for(const [k,v] of Object.entries(picked.bonus??{}))addStat(catalog,s,k,v);
  s.tags=[...new Set([...s.tags,...(picked.tags??[])])];
  s.life.items.push({kind:'power',id:`power-${s.life.history.length}`,name:picked.name,detail:w.gift?'Learned ability':w.name,source:'journey',active:true});
  return;
 }
 s.profile??={};
 const current=w.options.find(o=>o.id===s.profile[w.slot]);
 for(const [k,v] of Object.entries(current?.bonus??{}))addStat(catalog,s,k,-v);
 for(const [k,v] of Object.entries(picked.bonus??{}))addStat(catalog,s,k,v);
 s.tags=[...new Set([...s.tags.filter(t=>!(current?.tags??[]).includes(t)),...(picked.tags??[])])];
 s.profile[w.slot]=picked.id;
 if(w.slot==='weapon'){
  for(const i of s.life.items)if(i.kind==='weapon'&&i.active&&i.id==='origin-weapon'){i.active=false;i.lost='Replaced';}
  s.life.items.push({kind:'weapon',id:`weapon-${s.life.history.length}`,name:picked.name,detail:picked.description||'',source:'journey',active:true});
  if(!s.tags.includes('armed'))s.tags.push('armed');
 }
 if(LIMITATION_SLOTS.includes(w.slot)){
  for(const i of s.life.items)if(i.id===`origin-${w.slot}`&&i.active){i.active=false;i.lost='Overcome';}
  s.life.items.push({kind:'weakness',id:`weakness-${s.life.history.length}`,name:picked.name,detail:w.name,source:'journey',active:true});
 }
}

function loseItem(s,{kind,pick='last',reason='Lost'}){
 const active=s.life.items.filter(i=>i.active&&i.kind===kind);if(!active.length)return null;
 const item=pick==='first'?active[0]:active.at(-1);item.active=false;item.lost=reason;return item;
}

function applyEffects(catalog,s,effects={},option){
 const vars=s.life.vars,text=t=>fill(t,vars,option);
 if(effects.vars)for(const [k,v] of Object.entries(effects.vars))vars[k]={id:k,name:text(v)};
 for(const [stat,delta] of Object.entries(effects.stats??{}))addStat(catalog,s,stat.startsWith('$')?vars[stat.slice(1)]?.id:stat,delta);
 if(effects.add)s.tags=[...new Set([...s.tags,...effects.add])];
 if(effects.remove)s.tags=s.tags.filter(t=>!effects.remove.includes(t));
 for(const loss of [].concat(effects.lose??[])){const item=loseItem(s,loss);if(item&&loss.kind==='weapon'&&!s.life.items.some(i=>i.active&&i.kind==='weapon'))s.tags=s.tags.filter(t=>t!=='armed');}
 for(const gain of [].concat(effects.gain??[])){
  const item={kind:gain.kind,id:`${gain.kind}-${s.life.history.length}-${s.life.items.length}`,name:text(gain.name),detail:text(gain.detail??''),source:'journey',active:true,...(gain.bond?{bond:true}:{})};
  s.life.items.push(item);if(gain.kind==='weapon'&&!s.tags.includes('armed'))s.tags.push('armed');
 }
 if(effects.mark){const item=s.life.items.filter(i=>i.active&&i.kind===effects.mark.kind).at(-1);if(item)item.detail=[item.detail,text(effects.mark.detail)].filter(Boolean).join(' · ');}
 if(effects.awaken){const form=awakenable(catalog,s);if(form){s.forms.push(form.id);vars.awakened={id:form.id,name:form.name};s.life.items.push({kind:'form',id:`form-${form.id}`,name:form.name,detail:'Awakened on the journey',source:'journey',active:true});}}
 if(effects.title){const title=text(effects.title);s.life.title=title;if(s.life.titles.at(-1)!==title)s.life.titles.push(title);}
 if(effects.accomplishment)s.life.accomplishments.push(text(effects.accomplishment));
 if(effects.years)s.life.years+=effects.years;
 if(effects.end)s.life.ended=effects.end;
}

/** Applies one journey result. Throws if the wheel or outcome is not what the state allows. */
export function applyJourneyChoice(catalog,s,wheel,optionId){
 const expected=nextJourneyWheel(catalog,s);
 if(!expected||expected.id!==wheel.id)throw new Error('Journey wheel is out of sequence');
 const option=expected.options.find(o=>o.id===optionId);if(!option)throw new Error('Journey outcome is not eligible');
 const j=catalog.journey,n=structuredClone(s),life=n.life,isMain=expected.id===j.main;
 const probability=option.weight/expected.options.reduce((sum,o)=>sum+o.weight,0);
 // Derived entries also carry tone, the current deed and the storyline so far (journeyRecord stores only the rolls).
 const entry={wheelId:expected.id,wheelName:expected.name,optionId:option.id,name:option.name,probability,tone:option.tone??'neutral'};
 life.history.push(entry);life.queue.shift();
 if(isMain){n.stats.actions++;n.stats.chain=0;life.vars={};life.years+=option.years??1;life.deed=option.name;}else n.stats.chain++;
 entry.deed=life.deed??'';
 if(expected.reuse)applyReuse(catalog,n,expected,option);
 if(expected.capture)life.vars[expected.capture]={id:option.source?.option??option.id,name:option.name};
 if(expected.story){
  if(life.story?.id!==expected.story)life.story={id:expected.story,events:0,path:[],names:[]};
  life.story.events++;life.story.path.push(option.id);life.story.names.push(option.name);n.stats.storyEvents=life.story.events;
  entry.story={id:life.story.id,events:life.story.events,path:[...life.story.path],names:[...life.story.names],end:!!option.end};
 }
 applyEffects(catalog,n,option.effects,option);
 if(option.sets)n.tags=[...new Set([...n.tags,...option.sets.map(f=>`story:${f}`)])];
 if(option.clears)n.tags=n.tags.filter(t=>!option.clears.map(f=>`story:${f}`).includes(t));
 const next=[...[].concat(option.then??expected.thenMap?.[option.id]??expected.then??[])];
 if(expected.story){
  if(option.end){n.tags=n.tags.filter(t=>!t.startsWith('story:'));life.story=null;n.stats.storyEvents=0;}
  else if(!option.then)next.push(expected.id);
 }
 life.queue=life.ended?[]:[...next,...life.queue];
 const rare=probability<=.08&&expected.options.length>1,bad=option.tone==='bad';
 life.streak={rare:rare&&!bad?life.streak.rare+1:0,bad:bad?life.streak.bad+1:0,rareCount:life.streak.rareCount+Number(rare),badCount:life.streak.badCount+Number(bad)};
 syncTags(catalog,n);
 return n;
}

/** Rolls the next journey wheel with `rng` (use journeyStream for seeded runs). */
export function rollJourney(catalog,s,rng=random){
 const wheel=nextJourneyWheel(catalog,s);if(!wheel)return {state:s,wheel:null,option:null};
 const {option,probability}=weightedPick(wheel.options,rng);
 return {state:applyJourneyChoice(catalog,s,wheel,option.id),wheel,option,probability};
}

/** Rebuilds the life state from a completed creation state and its journey record. Throws if the record is invalid. */
export function replayLife(catalog,base,record){
 const history=record?.history??[];
 if(!Array.isArray(history)||history.length>MAX_JOURNEY_ROLLS)throw new Error('Invalid journey record');
 let s=beginLife(catalog,base);
 for(const h of history){const wheel=nextJourneyWheel(catalog,s);if(!wheel||wheel.id!==h?.wheelId)throw new Error('Invalid journey history');s=applyJourneyChoice(catalog,s,wheel,h.optionId);}
 return s;
}
/** The storable journey record for a life state: rolls only, the source of truth. */
export function journeyRecord(life){return {version:JOURNEY_VERSION,history:life.life.history.map(({wheelId,wheelName,optionId,name,probability})=>({wheelId,wheelName,optionId,name,probability}))};}
/** Validates an untrusted journey record against a completed character; returns a clean record or null. */
export function sanitizeJourney(catalog,base,record){
 if(!record||typeof record!=='object')return null;
 try{return journeyRecord(replayLife(catalog,base,record));}catch{return null;}
}
/** Runs a whole journey (tests and tools). */
export function simulateLife(catalog,base,rng){
 let s=beginLife(catalog,base);const source=rng??journeyStream(base.selections?.seed);
 for(let i=0;i<MAX_JOURNEY_ROLLS;i++){if(!nextJourneyWheel(catalog,s))return s;s=rollJourney(catalog,s,source).state;}
 throw new Error('Journey did not end');
}

const TIERS={wealth:['Destitute','Poor','Modest','Comfortable','Affluent','Rich','Wealthy','Opulent'],renown:['Unknown','Local name','Known','Respected','Famous','Renowned','Legendary','Mythic']};
/** A wealth or renown value (0–100) as a word. */
export const meterTier=(meter,value)=>TIERS[meter][Math.min(TIERS[meter].length-1,Math.floor((value??0)/100*TIERS[meter].length))];

/** Everything the final card and the live sheet show, in display order. */
export function lifeSummary(catalog,s){
 const life=s.life,items=kind=>life.items.filter(i=>i.kind===kind),active=kind=>items(kind).filter(i=>i.active);
 const rating=rate(catalog,s),start=rate(catalog,{...s,stats:life.start.stats,forms:life.start.forms});
 const age=s.profile?.ageValue;
 return {title:life.title,titles:life.titles,ended:life.ended,deeds:s.stats.actions,rolls:life.history.length,years:life.years,
  age:age!==undefined?{start:age,now:age+life.years}:null,
  wealth:{value:s.stats.wealth,tier:meterTier('wealth',s.stats.wealth),start:life.start.stats.wealth},
  renown:{value:s.stats.renown,tier:meterTier('renown',s.stats.renown),start:life.start.stats.renown},
  weapons:active('weapon'),powers:[...active('power'),...active('spell'),...active('form')],relics:active('relic'),weaknesses:active('weakness'),
  relationships:items('relationship'),allies:active('ally'),affiliations:active('affiliation'),possessions:active('possession'),
  lost:life.items.filter(i=>!i.active&&i.lost!=='Replaced'),
  accomplishments:life.accomplishments,rating,startRating:start};
}

/** Validation for catalog.journey; returns a list of problems. */
export function validateJourney(catalog){
 const j=catalog.journey,errors=[];if(!j)return ['Missing journey content'];
 const ids=new Set(j.wheels.map(w=>w.id)),statNames=new Set([...Object.keys(catalog.wheels.flatMap(w=>w.options).reduce((m,o)=>Object.assign(m,o.bonus),{})),...METERS,...COUNTERS,'power','speed','durability','control','skill','will','potential']);
 if(ids.size!==j.wheels.length)errors.push('Repeated journey wheel id');
 for(const id of [j.main,j.first])if(!ids.has(id))errors.push(`Unknown journey wheel ${id}`);
 if(!j.wheels.find(w=>w.id===j.main)?.options?.some(o=>o.effects?.end))errors.push('The main wheel needs an ending outcome');
 if(!(j.maxActions>0&&j.chainLimit>0))errors.push('Journey limits must be positive');
 const checkThen=(from,then)=>{for(const t of [].concat(then??[]))if(!ids.has(t))errors.push(`${from} leads to unknown wheel ${t}`);};
 for(const w of j.wheels){
  if(!w.name)errors.push(`Unnamed journey wheel ${w.id}`);
  checkThen(w.id,w.then);for(const t of Object.values(w.thenMap??{}))checkThen(w.id,t);
  if(w.reuse){if(!['@races','@powers'].includes(w.reuse)&&!catalog.wheels.find(c=>c.id===w.reuse&&c.slot))errors.push(`${w.id} reuses unknown profile wheel ${w.reuse}`);if(w.options)errors.push(`${w.id} reuses a wheel and lists options`);continue;}
  if(!w.options?.length){errors.push(`Empty journey wheel ${w.id}`);continue;}
  if(w.story&&!(Number.isInteger(w.max)&&w.max>0))errors.push(`Storyline ${w.id} needs a positive max`);
  // Termination: past a storyline's limit (or a long chain) only these outcomes remain, so one must always qualify.
  const bare={tags:[],forms:[],stats:{storyEvents:w.max??0}};
  if(w.story&&!w.options.some(o=>o.end&&!o.then&&matches(o.requires??{},bare)))errors.push(`Storyline ${w.id} needs an ending that is always available`);
  if(!w.story&&w.id!==j.main&&!w.options.some(o=>!o.then&&matches(o.requires??{},bare)))errors.push(`${w.id} needs an outcome that is always available and returns`);
  const optionIds=new Set();
  for(const o of w.options){
   if(!o.id||optionIds.has(o.id))errors.push(`Repeated option ${w.id}/${o.id}`);optionIds.add(o.id);
   if(!(o.weight>0))errors.push(`Invalid weight ${w.id}/${o.id}`);
   if(o.tone&&!['good','bad','neutral','chaos'].includes(o.tone))errors.push(`Invalid tone ${w.id}/${o.id}`);
   checkThen(`${w.id}/${o.id}`,o.then);
   for(const shift of o.weightIf??[])if(!(shift.times>0))errors.push(`Invalid weight shift ${w.id}/${o.id}`);
   for(const stat of Object.keys(o.effects?.stats??{}))if(!stat.startsWith('$')&&!statNames.has(stat))errors.push(`Unknown stat ${stat} in ${w.id}/${o.id}`);
   if(o.effects?.end&&!['retired','fallen'].includes(o.effects.end))errors.push(`Unknown ending ${w.id}/${o.id}`);
  }
 }
 return errors;
}

/** Extra portrait prompt text for a lived life: title, current weapon, scars and age. Empty before the journey. */
export function lifePortraitDetails(catalog,s){
 if(!s?.life?.history?.length)return '';
 const sum=lifeSummary(catalog,s),weapon=sum.weapons.at(-1),scars=s.life.items.some(i=>i.source==='journey'&&i.kind==='weakness');
 return [' Life lived:',sum.title&&` Known by the title "${sum.title}".`,
  sum.age&&` Now about ${Math.max(18,Math.min(sum.age.now,90))} years old${sum.age.now>90?' (ageless, looks this age)':''}.`,
  weapon&&` Carries ${weapon.name}${weapon.detail?` (${weapon.detail})`:''}.`,
  scars&&' Shows the scars of a hard life.',` Clothing suggests someone ${sum.wealth.tier.toLowerCase()}.`,
  sum.ended==='fallen'?' Depicted in their final battle.':' Depicted as a seasoned legend after a long journey.'].filter(Boolean).join('');
}
