import {PRESETS,CINEMATIC_PRESETS,captionFor,createReactionMemory,prepareMemory,inspectReaction,chooseReaction,reactionHistory,METRICS} from './reactions.js';
const label=id=>id.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
const option=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o;};
export const sampleSnapshot=()=>({entry:{optionId:'preview',name:'Preview roll',probability:.025},context:{probability:.025,rarity:'rare',wheelId:'training',wheelCategory:'training',raceId:'db-saiyan',race:'Saiyan',bloodlines:['saiyan'],rare:1,rareStreak:3,bad:0,badStreak:0,combat:94,combatGain:15,priorMisses:2,powerControlGap:48,rolls:12,pinned:0,recovery:0,families:2,crossed90:1,aura:9500,auraDelta:2500,synergies:[],storyTags:[],tags:['rare','streak','powerful'],previousResult:'Dormant awakening',setback:'Dormant awakening'}});
export class ReactionStudio{
 constructor(player){
  this.player=player;this.root=player.settings;this.$=s=>this.root.querySelector(s);
  this.$('[name=category]').addEventListener('change',()=>this.refreshAssets());
  this.$('[name=lab-asset]').onchange=()=>this.refreshCaptions();
  this.$('[name=lab-caption]').onchange=()=>this.assetInfo();
  this.$('[data-lab-play]').onclick=()=>player.preview(true);
  this.$('[data-test-sound]').onclick=()=>this.testSound();this.$('[data-stop-sound]').onclick=()=>this.stopSound();
  this.$('[data-evaluate]').onclick=()=>this.evaluate();this.$('[data-play-match]').onclick=()=>this.playMatch();
  this.$('[data-reset-context]').onclick=()=>this.setSample(sampleSnapshot());
  this.$('[data-use-build]').onclick=()=>{
   const build=player.getBuild?.();if(!build?.state?.history.length){this.$('[data-rule-status]').textContent='No rolls yet. Use the sample context or spin once.';return;}
   const snapshot=reactionHistory(build.catalog,build.state).at(-1);
   this.contextMemory=prepareMemory(player.memory,build.state.id,snapshot.context.rolls);this.setSample(snapshot,false);this.evaluate();
  };
  this.root.addEventListener('close',()=>this.stopSound());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stopSound();});
  this.setSample(sampleSnapshot());
 }
 load(){
  for(const preset of PRESETS)this.$('[name=lab-preset]').append(option(preset,label(preset)));
  this.refresh();for(const selector of ['[data-lab-play]','[data-test-sound]','[data-evaluate]','[data-play-match]'])this.$(selector).disabled=false;
 }
 refresh(){
  const select=this.$('[name=lab-sound]'),value=select.value;
  const sounds=[...new Set(this.player.manifest.categories.flatMap(c=>c.assets.flatMap(a=>[a.sound,a.mediaType==='audio'?a.src:null])).filter(Boolean))];
  select.replaceChildren(option('','Asset default'),option('none','Silence'),...sounds.map(src=>option(src,src.startsWith('blob:')?'Imported sound':src.split('/').at(-1))));select.value=sounds.includes(value)||value==='none'?value:'';
  this.refreshAssets();
 }
 category(){return this.player.manifest?.categories.find(c=>c.id===this.$('[name=category]').value);}
 selectImported(record){
  this.$('[name=category]').value=record.category;this.refreshAssets();
  this.$('[name=lab-asset]').value=record.id;this.refreshCaptions();
  for(const name of ['lab-text','lab-preset','lab-sound'])this.$(`[name=${name}]`).value='';
 }
 asset(){return this.category()?.assets.find(a=>a.id===this.$('[name=lab-asset]').value)??this.category()?.assets[0];}
 refreshAssets(){
  const select=this.$('[name=lab-asset]'),previous=select.value;
  select.replaceChildren(option('','Cycle category assets'),...(this.category()?.assets??[]).map(a=>option(a.id,`${a.id} · ${a.mediaType}`)));
  if([...select.options].some(o=>o.value===previous))select.value=previous;this.refreshCaptions();
 }
 refreshCaptions(){
  const asset=this.asset(),select=this.$('[name=lab-caption]');select.replaceChildren(option('','Asset default'),...(asset?.captions??[]).map((c,i)=>option(String(i),c)));
  this.assetInfo();
 }
 assetInfo(){const asset=this.asset(),index=Number(this.$('[name=lab-caption]').value||0);this.$('[data-asset-info]').textContent=asset?`${asset.alt} · weight ${asset.weight} · cooldown ${asset.cooldown} rolls · ${(asset.durationMs/1000).toFixed(1)}s. Caption: ${asset.captions[index]??asset.captions[0]}`:'';}
 setSample(snapshot,reset=true){
  this.$('[name=lab-context]').value=JSON.stringify({entry:snapshot.entry,context:snapshot.context},null,2);
  if(reset)this.contextMemory=createReactionMemory();this.$('[data-rule-status]').textContent=reset?'Illustrative sample loaded.':'Current build loaded. Playback cooldowns included.';this.$('[data-rule-trace]').replaceChildren();
 }
 readSample(){
  const raw=this.$('[name=lab-context]').value;if(raw.length>30000)throw new Error('Keep the sample under 30 KB.');
  const sample=JSON.parse(raw),c=sample.context;
  if(!sample.entry||typeof sample.entry.name!=='string'||!c||Array.isArray(c)||!Number.isFinite(c.probability)||c.probability<=0||c.probability>1||!Number.isInteger(c.rolls)||c.rolls<1)throw new Error('Include entry.name, context.probability (0–1) and context.rolls (a positive integer).');
  for(const [key,value] of Object.entries(c)){if(!METRICS.has(key))throw new Error(`Unknown context field: ${key}`);if(!(typeof value==='string'||Number.isFinite(value)||Array.isArray(value)&&value.every(v=>typeof v==='string')))throw new Error(`Invalid value for ${key}`);}
  sample.entry.probability=c.probability;return sample;
 }
 evaluate(){
  try{
   const sample=this.readSample(),memory=structuredClone(this.contextMemory??createReactionMemory());if(!memory.runId){memory.turn=sample.context.rolls;memory.runId='studio';}
   const inspection=inspectReaction(sample,this.player.manifest,memory);this.$('[data-rule-trace]').replaceChildren();
   for(const row of inspection.rows){
    const li=document.createElement('li'),details=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ul');
    summary.textContent=`${row.rule.priority} · ${row.rule.id} — ${row.blocked??`${row.pool.length} eligible assets`}`;
    if(row===inspection.winner)li.dataset.winner='true';
    for(const item of row.assets){const detail=document.createElement('li');detail.textContent=`${item.asset.id}: ${item.blocked??`eligible · weight ${item.asset.weight} · ${item.captions.length} fresh captions`}`;list.append(detail);}
    details.append(summary,list);li.append(details);this.$('[data-rule-trace]').append(li);
   }
   const event=chooseReaction(sample,this.player.manifest,memory,'studio');this.$('[data-rule-status]').textContent=event?`Selected: ${event.label} · ${event.asset.id} · ${event.caption}`:'No eligible reaction. The wheel would continue normally.';
   return event;
  }catch(error){this.$('[data-rule-status]').textContent=`Cannot evaluate: ${error.message}`;this.$('[data-rule-trace]').replaceChildren();return null;}
 }
 async playMatch(){const event=this.evaluate();if(event)await this.player.previewEvent(event);}
 editEvent(asset,category,manual){
  const sample=sampleSnapshot(),preset=manual&&this.$('[name=lab-preset]').value||asset.preset;
  let sound=manual?this.$('[name=lab-sound]').value:'';sound=sound==='none'?null:sound||asset.sound;
  const captionIndex=manual?Number(this.$('[name=lab-caption]').value||0):0;
  return {category:category.id,label:category.label,asset:{...asset,sound},silent:manual&&this.$('[name=lab-sound]').value==='none',preserveCaption:manual,preset,rarity:manual?this.$('[name=lab-rarity]').value:CINEMATIC_PRESETS.includes(preset)?'mythic':'rare',cinematic:CINEMATIC_PRESETS.includes(preset),context:sample.context,caption:captionFor(manual&&this.$('[name=lab-text]').value||asset.captions[captionIndex]||asset.captions[0],sample),detail:'Preview · Example caption and stats'};
 }
 stopSound(){if(this.testAudio){this.testAudio.pause();this.testAudio.removeAttribute('src');this.testAudio.load();this.testAudio=null;}this.$('[data-sound-test-status]').textContent='';}
 async testSound(){
  this.stopSound();const choice=this.$('[name=lab-sound]').value,asset=this.asset(),src=choice==='none'?null:choice||asset?.sound||(asset?.mediaType==='audio'?asset.src:null),status=this.$('[data-sound-test-status]');
  if(!src){status.textContent='Silence selected.';return;}
  // Explicit audition is independent of the in-game mute preference.
  const audio=new Audio(src);this.testAudio=audio;audio.volume=this.player.preferences.volume;
  audio.onended=()=>{if(this.testAudio===audio){this.stopSound();status.textContent='Sound finished.';}};
  audio.onerror=()=>{if(this.testAudio===audio){this.stopSound();status.textContent='Sound unavailable. Check the file and try another.';}};
  try{await audio.play();if(this.testAudio===audio)status.textContent='Playing sound. Stop sound ends the audition.';}catch{if(this.testAudio===audio){this.stopSound();status.textContent='Sound could not play. Check the file and try another.';}}
 }
}
