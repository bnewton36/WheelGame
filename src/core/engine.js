// Pure, content-agnostic game engine. New content belongs in data/catalog.json.
export function matches(rule={},state) {
  const tags=new Set(state.tags);
  return (!rule.tags||rule.tags.every(t=>tags.has(t))) &&
    (!rule.min||Object.entries(rule.min).every(([k,v])=>(state.stats[k]??0)>=v)) &&
    (!rule.max||Object.entries(rule.max).every(([k,v])=>(state.stats[k]??0)<=v)) &&
    (!rule.forms||(state.forms?.length??0)>=rule.forms) &&
    (!rule.all||rule.all.every(r=>matches(r,state))) &&
    (!rule.any||rule.any.some(r=>matches(r,state))) &&
    (!rule.not||!matches(rule.not,state));
}
export function explain(rule={}) {
  return [rule.tags?.join(' + '), rule.min&&Object.entries(rule.min).map(([k,v])=>`${k} ≥ ${v}`).join(', '),rule.max&&Object.entries(rule.max).map(([k,v])=>`${k} ≤ ${v}`).join(', '),rule.forms&&`${rule.forms}+ transformations`,
    rule.all?.map(explain).join('; '),rule.any&&`(${rule.any.map(explain).join(' or ')})`,rule.not&&`Not: ${explain(rule.not)}`].filter(Boolean).join('; ')||'No additional gate';
}
export function seededRandom(seed) {
  let a=2166136261;
  for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);
  return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
}
/** Independent seeded streams: the original wheels use "main"; ruleset 2 profile wheels use their own stream. */
export function seededStreams(seed) {return {main:seededRandom(seed),profile:seededRandom(`${seed}\u0000profile`),extra:seededRandom(`${seed}\u0000extra`),magnitude:seededRandom(`${seed}\u0000magnitude`),gifts:seededRandom(`${seed}\u0000gifts`)};}
const sourceFor=(rng,wheel)=>typeof rng==='function'?rng:(rng[wheel.stream]??rng.main);
export const CREATION=10;
const RULESETS=[1,2,3,4,5,6,7,8,9,10];
const BASE_STATS=['power','speed','durability','control','skill','will','potential'];
const creationOf=state=>state.selections?.creation??1;
export function random() {const n=new Uint32Array(1);globalThis.crypto.getRandomValues(n);return n[0]/4294967296;}
export function weightedPick(options,rng=random) {
  const total=options.reduce((n,o)=>n+o.weight,0);
  if(!options.length||!Number.isFinite(total)||total<=0||options.some(o=>!Number.isFinite(o.weight)||o.weight<=0))throw new Error('Invalid weighted pool');
  const value=rng();if(value<0||value>=1||!Number.isFinite(value))throw new Error('Random source must return [0, 1)');
  let cursor=value*total;
  for(const option of options){cursor-=option.weight;if(cursor<0)return {option,probability:option.weight/total};}
  return {option:options.at(-1),probability:options.at(-1).weight/total};
}
// creation is the ruleset: 1 = original wheels only (records without one), 2 = full character profile,
// 3 = profile plus strength, speed, fighting skill and a weapon answer for everyone,
// 4 = also Power and Power mastery, separate from abilities and physical stats,
// 5 = also additional abilities: eligibility, count and ability type,
// 6 = Age runs from young adult to older than the galaxy,
// 7 = feature wheels give every eligible option the same chance,
// 8 = longer Height, Background, IQ and Speed wheels,
// 9 = the Height wheel holds every inch from 3′11″ to 20′0″,
// 10 = longer Strength wheel, from Weak to Boundless.
export function createCharacter(catalog,{universe='',race='',seed='',creation=1}={}) {
  if(!RULESETS.includes(creation))throw new Error('Unknown creation ruleset');
  if(universe&&!catalog.universes.some(u=>u.id===universe))throw new Error('Unknown universe');
  const pinned=race&&catalog.races.find(r=>r.id===race);
  if(race&&!pinned)throw new Error('Unknown identity');
  if(pinned&&universe&&pinned.universe!==universe)throw new Error('Identity does not belong to selected universe');
  return {version:1,id:globalThis.crypto.randomUUID(),name:'Unnamed wanderer',createdAt:new Date().toISOString(),
    selections:{universe:pinned?pinned.universe:universe,race,seed,...(creation>1?{creation}:{})},universeId:null,raceId:null,tags:[],stats:{},
    abilities:[],forms:[],history:[],logProbability:0,complete:false,...(creation>1?{profile:{}}:{})};
}
function safeState(catalog,state) {
  let tags=[...state.tags];
  for(const conflict of catalog.rules.incompatibilities){
    if(conflict.tags.every(t=>tags.includes(t))&&!tags.includes(conflict.unless))tags=tags.filter(t=>t!==conflict.tags[0]);
  }
  return {...state,tags};
}
export function formStatus(catalog,state,form) {
  const parents=form.parents.every(id=>state.forms.includes(id));
  const eligible=parents&&matches(form.requires,safeState(catalog,state));
  const rolled=state.history.some(h=>h.wheelId===`form:${form.id}`);
  return state.forms.includes(form.id)?'unlocked':rolled?'dormant':eligible?'eligible':'locked';
}
export function nextWheel(catalog,state) {
  const done=new Set(state.history.map(h=>h.wheelId));
  if(!done.has('universe')){
    const options=catalog.universes.filter(u=>!state.selections.universe||u.id===state.selections.universe)
      .map(u=>({...u,weight:u.weight??catalog.rules.universeWeight}));
    return {id:'universe',name:'The universe calls',options,pinned:!!state.selections.universe};
  }
  if(!done.has('identity'))return {id:'identity',name:'Your origin',pinned:!!state.selections.race,
    options:catalog.races.filter(r=>r.universe===state.universeId&&(!state.selections.race||r.id===state.selections.race))};
  if(!done.has('convergence')){
    const foreign=catalog.affinities.filter(a=>!state.tags.includes(a.id));
    return {id:'convergence',name:'Beyond your universe',options:[
      {id:'native',name:'Native affinity',weight:catalog.rules.nativeWeight,tags:[]},
      ...foreign.map(a=>({...a,id:`echo-${a.id}`,name:`${a.name} echo`,weight:catalog.rules.crossoverWeight/foreign.length,tags:[a.id,'convergence'],description:'A rare cross-universe affinity, not a new biological ancestry.'}))]};
  }
  const safe=safeState(catalog,state),creation=creationOf(state);
  const open=w=>{
    if(done.has(w.id)||(w.since??1)>creation||(w.until??Infinity)<creation||!matches(w.requires,safe))return null;
    // Ruleset 7 even wheels give every eligible option the same chance (no race or build weighting).
    const even=isEven(w,state),options=w.options.filter(o=>matches(o.requires,safe)).map(even?o=>({...o,weight:1}):o=>o.weightIf?{...o,weight:effectiveWeight(o,safe)}:o);
    return options.length?{...w,options}:null;
  };
  for(const w of catalog.wheels){if(w.late)continue;const wheel=open(w);if(wheel)return wheel;}
  // Late wheels roll after every transformation; once one has rolled, transformations are closed.
  const lateStarted=catalog.wheels.some(w=>w.late&&done.has(w.id));
  for(const f of lateStarted?[]:catalog.forms){
    if(done.has(`form:${f.id}`)||formStatus(catalog,state,f)!=='eligible')continue;
    return {id:`form:${f.id}`,name:`Awakening · ${f.name}`,form:f,options:[
      {id:f.id,name:f.name,weight:f.chance,description:f.cost,tags:f.tags??[]},
      {id:`dormant-${f.id}`,name:catalog.rules.awakeningDormantLabel,weight:100-f.chance,tags:[],description:'The path remains part of your potential.'}]};
  }
  for(const w of catalog.wheels){if(!w.late)continue;const wheel=open(w);if(wheel)return wheel;}
  return null;
}
/** The wheel that fills a profile slot in this character's ruleset (a later ruleset can replace a slot's wheel). */
export function slotWheel(catalog,state,slot) {
  const creation=creationOf(state),wheels=catalog.wheels.filter(w=>w.slot===slot);
  return wheels.find(w=>(w.since??1)<=creation&&(w.until??Infinity)>=creation)??wheels[0];
}
/** The option currently held in a profile slot, including journey re-rolls. */
export function slotOption(catalog,state,slot) {
  return slotWheel(catalog,state,slot)?.options.find(o=>o.id===state.profile?.[slot]);
}
/** Whether this wheel ignores weightIf for this character and gives every eligible option the same chance. */
export const isEven=(wheel,state)=>!!wheel.even&&creationOf(state)>=7;
/** An option's weight after its weightIf multipliers (each applies while its rule holds). */
export function effectiveWeight(option,state) {
  return (option.weightIf??[]).reduce((weight,shift)=>matches(shift.when,state)?weight*shift.times:weight,option.weight);
}
/** Deterministic value inside an option's range (age, height). It uses no gameplay randomness. */
export function rangeValue(state,wheelId,[low,high]) {
  const rng=seededRandom(`fatebound-range:${state.selections?.seed||state.id}:${wheelId}`);
  return low+Math.floor(rng()*(high-low+1));
}
export function applyChoice(catalog,state,wheel,optionId) {
  const expected=nextWheel(catalog,state);
  if(!expected||expected.id!==wheel.id)throw new Error('Wheel is out of sequence');
  const option=expected.options.find(o=>o.id===optionId);
  if(!option)throw new Error('Outcome is not eligible');
  const s=structuredClone(state);
  const probability=option.weight/expected.options.reduce((sum,o)=>sum+o.weight,0);
  const entry={wheelId:expected.id,wheelName:expected.name,optionId:option.id,name:option.name,probability,pinned:!!expected.pinned};
  if(option.range)entry.value=rangeValue(state,expected.id,option.range);
  s.history.push(entry);s.logProbability+=Math.log10(probability);
  if(expected.id==='universe')s.universeId=option.id;
  else if(expected.id==='identity'){
    s.raceId=option.id;s.tags=[...option.tags];s.stats={...option.base};
    // Ruleset 2: starting values for the new stats come from the race's base stats.
    if(creationOf(state)>1)for(const [stat,mix] of Object.entries(catalog.rules.derivedStats??{}))
      s.stats[stat]=Math.round(Object.entries(mix).reduce((sum,[k,f])=>sum+(option.base[k]??0)*f,0));
  }
  else {
    s.tags=[...new Set([...s.tags,...(option.tags??[])])];
    if(expected.form){if(option.id===expected.form.id)s.forms.push(option.id);}
    else {
      for(const [stat,value] of Object.entries(option.bonus??{}))s.stats[stat]=Math.max(0,Math.min(catalog.rules.statCap,(s.stats[stat]??0)+value));
      if(expected.slot){
        s.profile??={};
        s.profile[expected.slot]=option.id;
        if(entry.value!==undefined)s.profile[`${expected.slot}Value`]=entry.value;
      }
      else if(!['aptitude','training','catalyst','convergence'].includes(expected.id))s.abilities.push({wheelId:expected.id,optionId:option.id});
    }
  }
  s.complete=!nextWheel(catalog,s);
  return s;
}
export function roll(catalog,state,rng=random) {
  const wheel=nextWheel(catalog,state);if(!wheel)return {state,wheel:null,option:null};
  const {option,probability}=weightedPick(wheel.options,sourceFor(rng,wheel));
  return {state:applyChoice(catalog,state,wheel,option.id),wheel,option,probability};
}
/** Random source for a run: crypto randomness, or seeded streams advanced past rolls already made. */
export function streamsFor(catalog,selections={},history=[]) {
  if(!selections.seed)return random;
  const streams=seededStreams(selections.seed);
  for(const h of history)sourceFor(streams,catalog.wheels.find(w=>w.id===h.wheelId)??{})();
  return streams;
}
/**
 * The rolled profile in catalog order: [{wheelId, slot, group, label, optionId, value, number, unit, description}].
 * Ruleset 1 characters have no profile and get [].
 */
export function profileSummary(catalog,state) {
  if(!state?.profile)return [];
  const out=[];
  for(const h of state.history){
    const wheel=catalog.wheels.find(w=>w.id===h.wheelId);if(!wheel?.slot)continue;
    const option=wheel.options.find(o=>o.id===h.optionId);
    out.push({wheelId:wheel.id,slot:wheel.slot,group:wheel.group,label:wheel.name,optionId:h.optionId,value:option?.name??h.name,
      number:h.value,unit:wheel.unit,description:option?.description??'',appearance:option?.appearance??'',probability:h.probability});
  }
  return out;
}
export function generate(catalog,selections={},rng) {
  let state=createCharacter(catalog,{creation:CREATION,...selections});
  const source=rng??(selections.seed?seededStreams(selections.seed):random);
  for(let i=0;i<250;i++){if(!nextWheel(catalog,state))return state;state=roll(catalog,state,source).state;}
  throw new Error('Catalog did not terminate');
}
export function activeForms(catalog,state) {
  const families=new Map();
  const score=f=>Object.values(f.bonus).reduce((a,b)=>a+b,0);
  for(const f of catalog.forms.filter(f=>state.forms.includes(f.id))){
    if(!families.has(f.family)||score(f)>score(families.get(f.family)))families.set(f.family,f);
  }
  return [...families.values()].sort((a,b)=>score(b)-score(a)).slice(0,catalog.rules.maxActiveFormFamilies);
}
export function rate(catalog,state) {
  const stats={...state.stats},active=activeForms(catalog,state);
  for(const f of active)for(const [k,v] of Object.entries(f.bonus))stats[k]=Math.min(100,Math.max(0,(stats[k]??0)+v*catalog.rules.rating.formScale));
  const systems=catalog.affinities.filter(a=>state.tags.includes(a.id)).length;
  stats.control=Math.max(0,(stats.control??0)-Math.max(0,systems-1)*catalog.rules.convergenceControlPenalty);
  const weighted=weights=>Math.round(Object.entries(weights).reduce((sum,[k,w])=>sum+(stats[k]??0)*w,0));
  const raw=weighted(catalog.rules.rating.raw),combat=weighted(combatWeights(catalog,state));
  const potential=Math.min(100,Math.round(state.stats.potential??0));
  const tier=catalog.rules.rating.tiers.filter(([,threshold])=>combat>=threshold).at(-1)?.[0]??'D';
  const rarityBits=-state.logProbability/Math.log10(2);
  return {raw,combat,potential,tier,stats,active:active.map(f=>f.id),rarityBits,oddsLog10:-state.logProbability};
}
/** Combat-effectiveness weights for this character's ruleset. */
export function combatWeights(catalog,state) {
  return creationOf(state)>1&&catalog.rules.rating.combatV2?catalog.rules.rating.combatV2:catalog.rules.rating.combat;
}
export function formatOdds(log10) {
  if(log10<6)return `1 in ${Math.max(1,Math.round(10**log10)).toLocaleString('en-US')}`;
  return `1 in ${(10**(log10-Math.floor(log10))).toFixed(2)} × 10^${Math.floor(log10)}`;
}
export function portraitPrompt(catalog,state) {
  if(!state.complete)throw new Error('Finish the character before generating a portrait');
  const race=catalog.races.find(r=>r.id===state.raceId);
  const abilities=state.abilities.map(a=>catalog.wheels.find(w=>w.id===a.wheelId)?.options.find(o=>o.id===a.optionId)).filter(Boolean);
  const forms=activeForms(catalog,state);
  return `Create an original adult anime-fantasy character portrait for the unofficial FATEBOUND fan project. Never copy a named franchise character, costume, logo or screenshot. Identity: ${race.name}. Anatomy and inherited traits: ${race.appearance}. Energy systems: ${catalog.affinities.filter(a=>state.tags.includes(a.id)).map(a=>a.name).join(', ')}. Rolled techniques: ${abilities.map(a=>a.name).join(', ')}. Equipment and visible power details: ${abilities.map(a=>a.appearance).filter(Boolean).join('; ')}. Active transformations: ${forms.length?forms.map(f=>`${f.name}: ${f.appearance}`).join('; '):'base form; do not add unearned transformations'}.${profileDetails(catalog,state)} Combine these features coherently into a single original design; preserve species anatomy. Distinctive original face, clothing and pose. Painterly anime concept art, cinematic charcoal background, muted gold and violet rim light, full upper body, highly detailed. No text, watermark, existing insignia or franchise character likeness.`;
}
function profileDetails(catalog,state) {
  const by=new Map(profileSummary(catalog,state).map(p=>[p.slot,p]));if(!by.size)return '';
  const part=(slot,text)=>by.has(slot)?text(by.get(slot)):'';
  const age=by.get('age'),height=by.get('height');
  const level=by.get('powerLevel'),control=by.get('powerMastery');
  return [' Profile:',
    level&&control&&` Supernatural power: ${level.value} (${level.description}) Control over it: ${control.value} (${control.description}) Show ability effects at exactly this scale and level of control, never larger. Power is separate from muscle and build.`,
    age&&` Apparent age ${Math.max(18,Math.min(age.number??30,80))}${age.number>80?' (an ageless being who looks this age)':''}.`,
    height&&` Height ${height.value.toLowerCase()} (${height.number} cm).`,
    part('personality',p=>` Expression and body language: ${p.value.toLowerCase()}.`),
    part('fightingStyle',p=>` Fighting style: ${p.value.toLowerCase()}.`),
    part('weapon',p=>p.appearance?` Weapon: ${p.appearance}.`:''),
    part('background',p=>` Background: ${p.value.toLowerCase()}.`)
  ].filter(Boolean).join('');
}
export function replayCharacter(catalog,input) {
  if(!input||!Array.isArray(input.history)||input.history.length>250)throw new Error('Invalid character record');
  let state=createCharacter(catalog,input.selections??{});
  for(const h of input.history){
    const wheel=nextWheel(catalog,state);
    if(!wheel||wheel.id!==h.wheelId)throw new Error('Invalid character history');
    state=applyChoice(catalog,state,wheel,h.optionId);
  }
  if(!state.complete)throw new Error('Character is incomplete');
  return state;
}
export function validateCatalog(c) {
  const errors=[],unique=(items,label)=>{const ids=new Set();for(const x of items){if(!x.id||ids.has(x.id))errors.push(`Duplicate/missing ${label} ID: ${x.id}`);ids.add(x.id);}return ids;};
  const universes=unique(c.universes,'universe');unique(c.races,'identity');unique(c.wheels,'wheel');unique(c.forms,'form');unique(c.affinities,'affinity');
  const statNames=new Set([...BASE_STATS,...Object.keys(c.rules.derivedStats??{})]);
  function rule(r={}) {
    for(const k of Object.keys(r))if(!['tags','min','max','forms','all','any','not'].includes(k))errors.push(`Unknown rule operator: ${k}`);
    for(const bound of [r.min,r.max])if(bound)for(const [s,v]of Object.entries(bound))if(!statNames.has(s)||!Number.isFinite(v))errors.push(`Invalid stat gate ${s}`);
    if(r.forms!==undefined&&!(Number.isInteger(r.forms)&&r.forms>0))errors.push('Invalid transformation count gate');
    for(const part of [...(r.all??[]),...(r.any??[]),...(r.not?[r.not]:[])])rule(part);
  }
  for(const [stat,mix] of Object.entries(c.rules.derivedStats??{}))for(const k of Object.keys(mix))if(!statNames.has(k)||stat===k)errors.push(`Invalid derived stat ${stat}`);
  for(const r of c.races){if(!universes.has(r.universe))errors.push(`Unknown universe: ${r.id}`);if(!(r.weight>0))errors.push(`Invalid identity weight: ${r.id}`);for(const s of BASE_STATS)if(!Number.isFinite(r.base[s]))errors.push(`Missing base stat ${r.id}:${s}`);}
  const slots=new Map();
  for(const w of c.wheels){
    unique(w.options,`option in ${w.id}`);rule(w.requires);if(!w.options.length)errors.push(`Empty wheel ${w.id}`);
    if(w.since!==undefined&&!RULESETS.includes(w.since))errors.push(`Unknown ruleset: ${w.id}`);
    if(w.slot!==undefined){const earlier=slots.get(w.slot);if(!/^[a-zA-Z]+$/.test(w.slot)||(earlier&&!(earlier.until<w.since)))errors.push(`Invalid or repeated profile slot: ${w.id}`);slots.set(w.slot,w);if(!(w.since>1))errors.push(`Profile wheels belong to ruleset 2: ${w.id}`);}
    for(const o of w.options){
      if(!(o.weight>0))errors.push(`Invalid weight: ${o.id}`);rule(o.requires);
      for(const shift of o.weightIf??[]){rule(shift.when);if(!(Number.isFinite(shift.times)&&shift.times>0))errors.push(`Invalid weight shift: ${w.id}/${o.id}`);}
      if(o.range&&!(Array.isArray(o.range)&&o.range.length===2&&Number.isInteger(o.range[0])&&Number.isInteger(o.range[1])&&o.range[0]<=o.range[1]))errors.push(`Invalid range: ${w.id}/${o.id}`);
      for(const [stat,value] of Object.entries(o.bonus??{}))if(!statNames.has(stat)||!Number.isFinite(value))errors.push(`Invalid bonus ${stat}: ${w.id}/${o.id}`);
    }
  }
  const prior=new Set();for(const f of c.forms){rule(f.requires);for(const p of f.parents)if(!prior.has(p))errors.push(`Missing, cyclic or unordered parent: ${f.id} -> ${p}`);if(!(f.chance>0&&f.chance<100))errors.push(`Invalid awakening chance: ${f.id}`);prior.add(f.id);}
  return errors;
}
