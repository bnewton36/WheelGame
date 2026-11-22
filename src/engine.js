// Pure, content-agnostic game engine. New content belongs in data/catalog.json.
export function matches(rule={},state) {
  const tags=new Set(state.tags);
  return (!rule.tags||rule.tags.every(t=>tags.has(t))) &&
    (!rule.min||Object.entries(rule.min).every(([k,v])=>(state.stats[k]??0)>=v)) &&
    (!rule.all||rule.all.every(r=>matches(r,state))) &&
    (!rule.any||rule.any.some(r=>matches(r,state))) &&
    (!rule.not||!matches(rule.not,state));
}
export function explain(rule={}) {
  return [rule.tags?.join(' + '), rule.min&&Object.entries(rule.min).map(([k,v])=>`${k} ≥ ${v}`).join(', '),
    rule.all?.map(explain).join('; '),rule.any&&`(${rule.any.map(explain).join(' or ')})`,rule.not&&`Not: ${explain(rule.not)}`].filter(Boolean).join('; ')||'No additional gate';
}
export function seededRandom(seed) {
  let a=2166136261;
  for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);
  return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
}
export function random() {const n=new Uint32Array(1);globalThis.crypto.getRandomValues(n);return n[0]/4294967296;}
export function weightedPick(options,rng=random) {
  const total=options.reduce((n,o)=>n+o.weight,0);
  if(!options.length||!Number.isFinite(total)||total<=0||options.some(o=>!Number.isFinite(o.weight)||o.weight<=0))throw new Error('Invalid weighted pool');
  const value=rng();if(value<0||value>=1||!Number.isFinite(value))throw new Error('Random source must return [0, 1)');
  let cursor=value*total;
  for(const option of options){cursor-=option.weight;if(cursor<0)return {option,probability:option.weight/total};}
  return {option:options.at(-1),probability:options.at(-1).weight/total};
}
export function createCharacter(catalog,{universe='',race='',seed=''}={}) {
  if(universe&&!catalog.universes.some(u=>u.id===universe))throw new Error('Unknown universe');
  const pinned=race&&catalog.races.find(r=>r.id===race);
  if(race&&!pinned)throw new Error('Unknown identity');
  if(pinned&&universe&&pinned.universe!==universe)throw new Error('Identity does not belong to selected universe');
  return {version:1,id:globalThis.crypto.randomUUID(),name:'Unnamed wanderer',createdAt:new Date().toISOString(),
    selections:{universe:pinned?pinned.universe:universe,race,seed},universeId:null,raceId:null,tags:[],stats:{},
    abilities:[],forms:[],history:[],logProbability:0,complete:false};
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
  const safe=safeState(catalog,state);
  for(const w of catalog.wheels){
    if(done.has(w.id)||!matches(w.requires,safe))continue;
    const options=w.options.filter(o=>matches(o.requires,safe));
    if(options.length)return {...w,options};
  }
  for(const f of catalog.forms){
    if(done.has(`form:${f.id}`)||formStatus(catalog,state,f)!=='eligible')continue;
    return {id:`form:${f.id}`,name:`Awakening · ${f.name}`,form:f,options:[
      {id:f.id,name:f.name,weight:f.chance,description:f.cost,tags:f.tags??[]},
      {id:`dormant-${f.id}`,name:catalog.rules.awakeningDormantLabel,weight:100-f.chance,tags:[],description:'The path remains part of your potential.'}]};
  }
  return null;
}
export function applyChoice(catalog,state,wheel,optionId) {
  const expected=nextWheel(catalog,state);
  if(!expected||expected.id!==wheel.id)throw new Error('Wheel is out of sequence');
  const option=expected.options.find(o=>o.id===optionId);
  if(!option)throw new Error('Outcome is not eligible');
  const s=structuredClone(state);
  const probability=option.weight/expected.options.reduce((sum,o)=>sum+o.weight,0);
  const entry={wheelId:expected.id,wheelName:expected.name,optionId:option.id,name:option.name,probability,pinned:!!expected.pinned};
  s.history.push(entry);s.logProbability+=Math.log10(probability);
  if(expected.id==='universe')s.universeId=option.id;
  else if(expected.id==='identity'){s.raceId=option.id;s.tags=[...option.tags];s.stats={...option.base};}
  else {
    s.tags=[...new Set([...s.tags,...(option.tags??[])])];
    if(expected.form){if(option.id===expected.form.id)s.forms.push(option.id);}
    else {
      for(const [stat,value] of Object.entries(option.bonus??{}))s.stats[stat]=Math.max(0,Math.min(catalog.rules.statCap,(s.stats[stat]??0)+value));
      if(!['aptitude','training','catalyst','convergence'].includes(expected.id))s.abilities.push({wheelId:expected.id,optionId:option.id});
    }
  }
  s.complete=!nextWheel(catalog,s);
  return s;
}
export function roll(catalog,state,rng=random) {
  const wheel=nextWheel(catalog,state);if(!wheel)return {state,wheel:null,option:null};
  const {option,probability}=weightedPick(wheel.options,rng);
  return {state:applyChoice(catalog,state,wheel,option.id),wheel,option,probability};
}
export function generate(catalog,selections={},rng) {
  let state=createCharacter(catalog,selections);
  const source=rng??(selections.seed?seededRandom(selections.seed):random);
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
  const raw=weighted(catalog.rules.rating.raw),combat=weighted(catalog.rules.rating.combat);
  const potential=Math.min(100,Math.round(state.stats.potential??0));
  const tier=catalog.rules.rating.tiers.filter(([,threshold])=>combat>=threshold).at(-1)?.[0]??'D';
  const rarityBits=-state.logProbability/Math.log10(2);
  return {raw,combat,potential,tier,stats,active:active.map(f=>f.id),rarityBits,oddsLog10:-state.logProbability};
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
  return `Create an original adult anime-fantasy character portrait for the unofficial FATEBOUND fan project. Never copy a named franchise character, costume, logo or screenshot. Identity: ${race.name}. Anatomy and inherited traits: ${race.appearance}. Energy systems: ${catalog.affinities.filter(a=>state.tags.includes(a.id)).map(a=>a.name).join(', ')}. Rolled techniques: ${abilities.map(a=>a.name).join(', ')}. Equipment and visible power details: ${abilities.map(a=>a.appearance).filter(Boolean).join('; ')}. Active transformations: ${forms.length?forms.map(f=>`${f.name}: ${f.appearance}`).join('; '):'base form; do not add unearned transformations'}. Combine these features coherently into a single original design; preserve species anatomy. Distinctive original face, clothing and pose. Painterly anime concept art, cinematic charcoal background, muted gold and violet rim light, full upper body, highly detailed. No text, watermark, existing insignia or franchise character likeness.`;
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
  const statNames=new Set(['power','speed','durability','control','skill','will','potential']);
  function rule(r={}) {for(const k of Object.keys(r))if(!['tags','min','all','any','not'].includes(k))errors.push(`Unknown rule operator: ${k}`);if(r.min)for(const [s,v]of Object.entries(r.min))if(!statNames.has(s)||!Number.isFinite(v))errors.push(`Invalid stat gate ${s}`);for(const part of [...(r.all??[]),...(r.any??[]),...(r.not?[r.not]:[])])rule(part);}
  for(const r of c.races){if(!universes.has(r.universe))errors.push(`Unknown universe: ${r.id}`);if(!(r.weight>0))errors.push(`Invalid identity weight: ${r.id}`);for(const s of statNames)if(!Number.isFinite(r.base[s]))errors.push(`Missing base stat ${r.id}:${s}`);}
  for(const w of c.wheels){unique(w.options,`option in ${w.id}`);rule(w.requires);if(!w.options.length)errors.push(`Empty wheel ${w.id}`);for(const o of w.options){if(!(o.weight>0))errors.push(`Invalid weight: ${o.id}`);rule(o.requires);}}
  const prior=new Set();for(const f of c.forms){rule(f.requires);for(const p of f.parents)if(!prior.has(p))errors.push(`Missing, cyclic or unordered parent: ${f.id} -> ${p}`);if(!(f.chance>0&&f.chance<100))errors.push(`Invalid awakening chance: ${f.id}`);prior.add(f.id);}
  return errors;
}
