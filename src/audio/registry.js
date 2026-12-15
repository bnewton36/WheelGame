// Audio registry: loading, defaults and validation. Adding a sound means adding a JSON entry;
// nothing here or in the engine needs to change.
import {SYNTH_IDS} from './synth.js';

export const RARITIES=['common','uncommon','rare','epic','legendary','mythic','divine','multiversal','outerversal','boundless'];
export const rarityIndex=name=>Math.max(0,RARITIES.indexOf(name));
export const LAYERS=['wheel','pointer','energy','impact','meme','anime','music'];
export const SENTIMENTS=['positive','negative','neutral','comedic'];
// Known events. New ones are allowed (registry and director must agree), so this list documents
// rather than restricts; validation only checks the shape.
export const EVENTS=['wheel.spin','pointer.tick','energy.ambience','energy.riser','suspense.heartbeat','impact.small','impact.big','impact.cosmic','impact.ring','reveal.composite','anime.charge','anime.release','meme.hype','meme.shock','meme.disappointed','meme.awkward','meme.scream','meme.scratch','music.bed'];
const EVENT=/^[a-z]+\.[a-z-]+$/;
const SYNTH_LICENSE={name:'Original procedural sound',source:'src/audio/synth.js',author:'FATEBOUND'};

export function normalizeAsset(raw,registry){
 const a={weight:1,volume:1,delay:0,cooldown:0,priority:50,sentiment:'neutral',rarity:['common','boundless'],events:[],...raw};
 a.rarityRange=[rarityIndex(a.rarity[0]),rarityIndex(a.rarity[1])];
 a.license=a.license??(a.synth?SYNTH_LICENSE:registry.sources?.[a.source?.id]?.license);
 a.file=a.source?registry.sources?.[a.source.id]?.file:null;
 a.preload=a.preload??(a.source?!!registry.sources?.[a.source.id]?.preload:true);
 if(a.duration===undefined&&a.source)a.duration=(a.source.end-a.source.start)/(a.rate??1);
 return a;
}

export function validateRegistry(registry){
 const errors=[];
 if(registry?.version!==1||!Array.isArray(registry.assets))return ['Expected a version 1 audio registry with assets.'];
 for(const [id,s] of Object.entries(registry.sources??{})){
  if(!/^\/public\/audio\/[a-zA-Z0-9_./-]+\.(mp3|ogg|wav|m4a|aac|flac|webm)$/.test(s.file??'')||s.file.split('/').includes('..'))errors.push(`Invalid source file: ${id}`);
  if(!s.license?.name||!s.license?.source)errors.push(`Missing source licence: ${id}`);
 }
 const ids=new Set();
 for(const a of registry.assets){
  const at=`asset ${a.id}`;
  if(typeof a.id!=='string'||!/^[a-z0-9-]+$/.test(a.id)||ids.has(a.id))errors.push(`Invalid or repeated id: ${a.id}`);ids.add(a.id);
  if(!LAYERS.includes(a.layer))errors.push(`Unknown layer: ${at}`);
  if(!!a.source===!!a.synth)errors.push(`Give exactly one of source or synth: ${at}`);
  if(a.source){const s=registry.sources?.[a.source.id];if(!s)errors.push(`Unknown source: ${at}`);if(!(a.source.start>=0&&a.source.end>a.source.start))errors.push(`Invalid region: ${at}`);}
  if(a.synth&&!SYNTH_IDS.includes(a.synth.recipe))errors.push(`Unknown synth recipe: ${at}`);
  if(!Array.isArray(a.events)||!a.events.length||a.events.some(e=>!EVENT.test(e)))errors.push(`Invalid events: ${at}`);
  if(!Array.isArray(a.rarity)||a.rarity.length!==2||a.rarity.some(r=>!RARITIES.includes(r))||rarityIndex(a.rarity[0])>rarityIndex(a.rarity[1]))errors.push(`Invalid rarity range: ${at}`);
  if(!SENTIMENTS.includes(a.sentiment))errors.push(`Invalid sentiment: ${at}`);
  for(const [k,min,max] of [['weight',0,1e3],['volume',0,4],['delay',0,10],['cooldown',0,3600],['priority',0,100],['duration',0,60]])if(!(Number.isFinite(a[k])&&a[k]>=min&&a[k]<=max)||k==='weight'&&a[k]<=0)errors.push(`Invalid ${k}: ${at}`);
  if(a.rate!==undefined&&!(a.rate>=.25&&a.rate<=4))errors.push(`Invalid rate: ${at}`);
  if(a.hit!==undefined&&!(a.hit>=0&&a.hit<=a.duration+.001))errors.push(`Hit outside the sound: ${at}`);
  if(a.easterEgg&&!(a.easterEgg.chance>0&&a.easterEgg.chance<=1))errors.push(`Invalid Easter egg chance: ${at}`);
  if(a.loudness!==undefined&&!Number.isFinite(a.loudness))errors.push(`Invalid loudness: ${at}`);
  if(!a.license&&!a.synth&&!registry.sources?.[a.source?.id]?.license)errors.push(`Missing licence: ${at}`);
 }
 return errors;
}

export function validateDirector(director,registry){
 const errors=[];
 if(director?.version!==1||!Array.isArray(director.profiles))return ['Expected a version 1 director file with profiles.'];
 for(const l of LAYERS)if(!director.layers?.[l]||!(director.layers[l].maxVoices>=1))errors.push(`Missing layer settings: ${l}`);
 const events=new Set(registry.assets.flatMap(a=>a.events)),ids=new Set(registry.assets.map(a=>a.id)),seen=new Set();
 for(const p of director.profiles){
  if(!p.id||seen.has(p.id)||!Number.isFinite(p.priority)||!p.when||!Array.isArray(p.steps))errors.push(`Invalid profile: ${p.id}`);seen.add(p.id);
  if(p.chance!==undefined&&!(p.chance>0&&p.chance<=1))errors.push(`Invalid chance: ${p.id}`);
  for(const s of p.steps??[]){
   if(!Number.isFinite(s.at))errors.push(`Step without time: ${p.id}`);
   if(s.event&&!events.has(s.event))errors.push(`No sound answers ${s.event}: ${p.id}`);
   if(s.fallback&&!events.has(s.fallback))errors.push(`No sound answers ${s.fallback}: ${p.id}`);
   if(s.forceEasterEgg&&!ids.has(s.forceEasterEgg))errors.push(`Unknown Easter egg ${s.forceEasterEgg}: ${p.id}`);
   if(s.duck&&(!Array.isArray(s.duck.layers)||s.duck.layers.some(l=>!LAYERS.includes(l))))errors.push(`Invalid duck: ${p.id}`);
   if(!s.event&&!s.duck&&!s.silence)errors.push(`Empty step: ${p.id}`);
  }
 }
 return errors;
}

export async function loadAudioData(fetchImpl=fetch){
 const [registry,director]=await Promise.all(['/public/audio/registry.json','/public/audio/director.json'].map(async url=>{const r=await fetchImpl(url);if(!r.ok)throw new Error(`Audio data unavailable: ${url}`);return r.json();}));
 const errors=[...validateRegistry(registry),...validateDirector(director,registry)];if(errors.length)throw new Error(errors.join('\n'));
 return {registry:{...registry,assets:registry.assets.map(a=>normalizeAsset(a,registry))},director};
}
