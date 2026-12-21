// Personalized ability descriptions. Pure: shared by the browser, the Node server and the cloud worker.
// Writers (AI or the procedural fallback) only interpret rolls. They receive a brief built from a replayed
// character and return text; nothing here can change a roll, a stat, a tag or a probability.
import {profileSummary} from './engine.js';
import {ABILITY_FLAVOR} from './ability-flavor.js';
import {DISCIPLINE_FLAVOR} from './discipline-flavor.js';

export const ABILITY_TEXT_VERSION=2;
export const FIELDS=['name','description','visual','combat','limitations','mastery','synergies'];
const LIMITS={name:60,description:420,visual:300,combat:300,limitations:300,mastery:240,synergies:240};

const hash=text=>{let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const lower=text=>text?text.charAt(0).toLowerCase()+text.slice(1):'';

const NOT_ABILITIES=new Set(['aptitude','training','catalyst','equipment','convergence']);
/** Every ability a character holds: race disciplines, additional abilities and journey-learned powers. */
export function heldAbilities(catalog,character,life=null){
 const out=new Map();
 for(const a of (life??character).abilities??[]){
  const wheel=catalog.wheels.find(w=>w.id===a.wheelId),option=wheel?.options.find(o=>o.id===a.optionId);
  if(!option||NOT_ABILITIES.has(wheel.id))continue;
  const key=wheel.gift?option.id:`${wheel.id}-${option.id}`;
  out.set(key,{key,type:option.name,category:wheel.gift?option.categoryLabel:wheel.name,rarity:wheel.gift?option.tier:'discipline',discipline:!wheel.gift});
 }
 return [...out.values()];
}

/** Everything a writer may know about this character. No names typed by the player, no browser data. */
export function abilityBrief(catalog,character,life=null){
 const state=life??character,race=catalog.races.find(r=>r.id===character.raceId);
 const profile=new Map(profileSummary(catalog,character).map(p=>[p.slot,p]));
 // The journey can re-roll profile slots, so the live profile wins over the creation history.
 const slot=name=>catalog.wheels.find(w=>w.slot===name&&w.options.some(o=>o.id===state.profile?.[name]))?.options.find(o=>o.id===state.profile[name]);
 const levelWheel=catalog.wheels.find(w=>w.slot==='powerLevel'),masteryWheel=catalog.wheels.find(w=>w.slot==='powerMastery');
 const level=slot('powerLevel'),mastery=slot('powerMastery');
 const items=kind=>(life?.life.items??[]).filter(i=>i.active&&i.kind===kind).map(i=>i.name);
 const weapons=life?items('weapon'):[slot('weapon')?.name].filter(Boolean);
 const weaknesses=life?items('weakness'):['weakness','flaw','curse','drawback','formLimit'].map(s=>slot(s)?.name).filter(Boolean);
 return {
  facts:{
   universe:catalog.universes.find(u=>u.id===character.universeId)?.name??'Unknown',race:race?.name??'Unknown',identity:race?.kind??'',
   subrace:slot('subrace')?.name??'',personality:slot('personality')?.name??'',
   power:level?.name??'Unrated',powerMeaning:level?.description??'',powerRank:level?levelWheel.options.findIndex(o=>o.id===level.id):null,
   powerMastery:mastery?.name??'Unrated',masteryMeaning:mastery?.description??'',masteryRank:mastery?masteryWheel.options.findIndex(o=>o.id===mastery.id):null,
   racialAbility:race?.racial?`${race.racial.name}: ${race.racial.description}`:'',
   transformations:catalog.forms.filter(f=>state.forms.includes(f.id)).map(f=>f.name),
   weapons:weapons.length?weapons:[slot('sidearm')?.name].filter(Boolean),weaknesses,
   history:[slot('background')?.name,slot('occupation')?.name,profile.get('motivation')?.value,...(life?.life.accomplishments??[]).slice(-6)].filter(Boolean),
   otherAbilities:state.abilities.map(a=>catalog.wheels.find(w=>w.id===a.wheelId)?.options.find(o=>o.id===a.optionId)?.name).filter(Boolean).slice(0,24)
  },
  abilities:heldAbilities(catalog,character,life)
 };
}

/** Descriptions are tied to Power and mastery: when either changes they are rewritten, keeping their names. */
export const signatureOf=facts=>`${facts.power}|${facts.powerMastery}`;

// How far effects reach at each Power rank, in the order of the Power wheel.
const REACH=['do not manifest at all right now','reach no further than a touch','match what a person could manage with good tools','can wreck a building','can cover a whole city','can swallow an island',
 'can sweep across an entire country','can reshape a continent','can engulf a planet','can rival a star','can span a solar system','can span a galaxy','can fill a universe',
 'can pour across multiple universes at once','act from beyond space and time','can hold entire realities inside them, with no limit'];
const HANDLING=[t=>`They have no control: the ${t} start on their own and they mostly try to aim them away from friends.`,t=>`Activation is a gamble, and the ${t} often overshoot.`,
 t=>`The ${t} behave when they are calm and focused, and waver when they are not.`,t=>`They can rely on the ${t} in an ordinary fight.`,t=>`They shape the ${t} precisely, even under pressure.`,
 t=>`They bend the ${t} into new techniques on the fly.`,t=>`Their control is perfect: the ${t} do exactly what they intend, with nothing wasted.`];
const sentence=text=>text.charAt(0).toUpperCase()+text.slice(1);
const flavorFor=ability=>(ability.discipline?DISCIPLINE_FLAVOR[ability.key]:ABILITY_FLAVOR[ability.type])
 ??{signature:ability.type,things:'effects',does:`wields ${ability.type.toLowerCase()}`,looks:'A visible surge marks each use.',fight:'gives them another angle of attack',catch:'It takes attention to use.'};
/** A partner among the character's other abilities: prefer one from a different category. */
function synergy(facts,ability,flavor){
 const others=facts.otherAbilities.filter(n=>n!==ability.type),partner=others.length?others[hash(ability.key)%others.length]:'';
 if(partner){const other=ABILITY_FLAVOR[partner];return other?`Pairs with ${partner}: the ${flavor.things} set up the ${other.things}.`:`Pairs with ${partner}, covering each other's openings.`;}
 const racial=facts.racialAbility.split(':')[0];
 return racial?`Works alongside their racial gift, ${racial}.`:'No obvious partner ability yet.';
}

/** The offline writer: hand-written text scaled by the rolled Power and mastery. Uses no gameplay randomness. */
export function proceduralText(seed,facts,ability,previousName){
 const flavor=flavorFor(ability),rank=facts.powerRank,items=facts.weaknesses;
 const weakness=items.length?` Their weaknesses still apply: ${items.slice(0,4).join(', ')}.`:'';
 return {
  name:previousName??(ability.discipline?ability.type:flavor.signature),
  description:`This ${facts.race} ${flavor.does}.${rank===null?'':` At ${facts.power} power, the ${flavor.things} ${REACH[rank]}.`}`,
  visual:flavor.looks,
  combat:`${sentence(flavor.fight)}${facts.weapons.length?`, alongside ${facts.weapons[0]}`:''}.`.slice(0,300),
  limitations:`${flavor.catch}${weakness}`.slice(0,300),
  mastery:facts.masteryRank===null?'How well they control it has not been measured.':HANDLING[facts.masteryRank](flavor.things),
  synergies:synergy(facts,ability,flavor).slice(0,240)
 };
}

// Words that claim a scale, with the lowest Power rank allowed to use them.
const SCALE_CLAIMS=[[/\bcit(y|ies)\b/i,4],[/\bislands?\b/i,5],[/\b(countr(y|ies)|nations?)\b/i,6],[/\bcontinent(s|al)?\b/i,7],[/\bplanet(s|ary)?\b/i,8],[/\bstars?\b|\bsupernova\b/i,9],
 [/\bsolar systems?\b/i,10],[/\bgalax(y|ies)\b/i,11],[/\b(universes?|universal|cosmos)\b/i,12],[/\bmultivers(e|es|al)\b/i,13],[/\bouterversal\b/i,14],[/\b(boundless|omnipoten(t|ce)|limitless)\b/i,15]];
const clean=(value,max)=>{
 if(typeof value!=='string')return null;
 const text=value.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim();
 return text&&text.length<=max&&!/https?:|www\.|[<>]/i.test(text)?text:null;
};

/**
 * Validates a writer's JSON. Returns {key: fields} for the requested abilities only; anything else (unrequested
 * abilities, missing fields, oversized text, a scale above the rolled Power) is dropped.
 */
export function validateAbilityResponse(payload,facts,requested,previous={}){
 const accepted={},wanted=new Set(requested.map(a=>a.key));
 for(const item of Array.isArray(payload?.abilities)?payload.abilities:[]){
  if(!item||!wanted.has(item.key)||accepted[item.key])continue;
  const entry={};
  for(const field of FIELDS)entry[field]=clean(item[field],LIMITS[field]);
  if(previous[item.key]?.name)entry.name=previous[item.key].name;// progression never renames an ability
  if(FIELDS.some(f=>entry[f]===null))continue;
  if(facts.powerRank!==null){
   const claims=`${entry.description} ${entry.visual} ${entry.combat}`;
   if(SCALE_CLAIMS.some(([pattern,rank])=>rank>facts.powerRank&&pattern.test(claims)))continue;
  }
  accepted[item.key]=entry;
 }
 return accepted;
}

export function abilityMessages(facts,requested,previous={}){
 const abilities=requested.map(a=>({key:a.key,type:a.type,category:a.category,rarity:a.rarity,...(previous[a.key]?.name?{keepName:previous[a.key].name}:{})}));
 const {powerRank,masteryRank,...shown}=facts;
 return [
  {role:'system',content:`You write ability entries for a character in an anime-fantasy spinning-wheel game. The game has already decided everything by dice; you only interpret it.
Rules:
- Write exactly one entry for each listed ability, using its key. Add no other abilities and no new powers.
- The effects must stay at the character's Power classification. Never describe a larger scale than "${facts.power}".
- Control must match Power mastery "${facts.powerMastery}", even when that is far above or below the Power.
- Keep every weakness. Limitations must follow from the character's weaknesses, mastery and Power.
- If keepName is given, use that name unchanged.
- Original names only; never copy a named franchise technique. No slurs, sexual content, gore, links or markup.
Reply with JSON only: {"abilities":[{"key":"","name":"","description":"","visual":"","combat":"","limitations":"","mastery":"","synergies":""}]}
name: up to 40 characters. description: 1-2 sentences. visual, combat, limitations, mastery, synergies: one short sentence each.`},
  {role:'user',content:JSON.stringify({character:shown,abilities})}
 ];
}

/** Keeps only well-formed stored entries (stored and imported records are untrusted). */
export function sanitizeAbilityText(input){
 const entries={};
 if(input?.version===ABILITY_TEXT_VERSION&&input.entries&&typeof input.entries==='object'){
  for(const [key,item] of Object.entries(input.entries).slice(0,200)){
   if(!/^[a-z0-9-]{1,60}$/.test(key)||!item)continue;
   const entry={};for(const field of FIELDS)entry[field]=clean(item[field],LIMITS[field]);
   if(FIELDS.some(f=>entry[f]===null))continue;
   entries[key]={...entry,signature:clean(item.signature,80)??'',source:item.source==='ai'?'ai':'procedural'};
  }
 }
 return {version:ABILITY_TEXT_VERSION,entries};
}

/**
 * Fills every held ability with a current entry, offline. Entries whose Power or mastery changed are rewritten
 * under their old names. Returns {text, changed}.
 */
export function ensureAbilityText(seed,brief,stored){
 const text=sanitizeAbilityText(stored),signature=signatureOf(brief.facts);let changed=false;
 for(const ability of brief.abilities){
  const current=text.entries[ability.key];
  if(current?.signature===signature&&current.source==='ai')continue;
  const next={...proceduralText(seed,brief.facts,ability,current?.name),signature,source:'procedural'};
  if(current?.signature===signature&&FIELDS.every(f=>current[f]===next[f]))continue;
  text.entries[ability.key]=next;changed=true;
 }
 return {text,changed};
}

/** Abilities that an AI writer could still improve. */
export const awaitingAi=(brief,text)=>brief.abilities.filter(a=>{const e=text?.entries?.[a.key];return !e||e.source!=='ai'||e.signature!==signatureOf(brief.facts);});

/** Merges accepted AI entries into stored text, only where the character still has the same Power and mastery. */
export function applyAiText(text,entries,signature){
 let changed=false;const next=sanitizeAbilityText(text);
 for(const [key,entry] of Object.entries(entries??{})){
  const current=next.entries[key];if(!current||current.signature!==signature)continue;
  next.entries[key]={...entry,name:entry.name,signature,source:'ai'};changed=true;
 }
 return {text:sanitizeAbilityText(next),changed};
}
