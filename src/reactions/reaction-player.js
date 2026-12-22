import {validateReactions,reactionHistory,createReactionMemory,prepareMemory,chooseReaction,CINEMATIC_PRESETS,assetEligibility,suitsVerdict,reactionRandom,weightedReaction} from './reactions.js';
import {ReactionStudio} from './reaction-studio.js';
import {ReactionAura} from './reaction-aura.js';
import {readCustomReactions,saveCustomReaction,removeCustomReaction,materializeReaction,releaseCustomReaction} from './reaction-library.js';
const key='fatebound.reactions.v1';
export class ReactionPlayer{
 constructor(){
  this.preferences={enabled:true,sound:false,spinSound:true,volume:.5,motion:'system'};
  try{const saved=JSON.parse(localStorage.getItem(key));if(saved){for(const name of ['enabled','sound','spinSound'])if(typeof saved[name]==='boolean')this.preferences[name]=saved[name];if(Number.isFinite(saved.volume))this.preferences.volume=Math.min(1,Math.max(0,saved.volume));if(['system','reduced'].includes(saved.motion))this.preferences.motion=saved.motion;}}catch{}
  this.mediaQuery=matchMedia('(prefers-reduced-motion: reduce)');
  this.dialog=document.querySelector('#reaction-dialog');this.settings=document.querySelector('#reaction-settings');this.audio=new Audio();this.audio.preload='none';
  this.aura=new ReactionAura(this.dialog.querySelector('canvas'));
  this.memory=createReactionMemory();
  try{const memory=JSON.parse(localStorage.getItem('fatebound.reaction-history.v2'));if(memory&&Number.isFinite(memory.turn)&&Number.isFinite(memory.lastRoll)&&Number.isFinite(memory.lastGlobal)&&memory.lastCategory&&typeof memory.lastCategory==='object'&&Array.isArray(memory.recent)&&memory.recent.length<=64&&memory.recent.every(r=>typeof r.id==='string'&&typeof r.caption==='string'&&Number.isFinite(r.turn)))this.memory=memory;}catch{}
  this.studio=new ReactionStudio(this);
  this.settings.querySelector('#reaction-import').onsubmit=e=>{e.preventDefault();this.importAsset();};
  document.querySelector('#reaction-settings-open').onclick=()=>{this.onSettingsOpen?.();this.settings.showModal();};
  document.querySelector('#reaction-settings-close').onclick=()=>this.settings.close();
  this.dialog.querySelector('[data-skip]').onclick=()=>this.stop();
  this.dialog.addEventListener('cancel',event=>{event.preventDefault();this.stop();});
  this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.stop();});
  this.dialog.querySelector('[data-sound]').onclick=()=>{this.preferences.sound=!this.preferences.sound;this.save();this.syncSound();};
  this.settings.querySelector('[name=enabled]').onchange=e=>{this.preferences.enabled=e.target.checked;this.save();if(!e.target.checked)this.stop();};
  this.settings.querySelector('[name=sound]').onchange=e=>{this.preferences.sound=e.target.checked;this.save();this.syncSound();};
  this.settings.querySelector('[name=spinSound]').onchange=e=>{this.preferences.spinSound=e.target.checked;this.save();};
  this.settings.querySelector('[name=volume]').oninput=e=>{this.preferences.volume=Number(e.target.value);this.save();this.applyVolume();};
  this.settings.querySelector('[name=motion]').onchange=e=>{this.preferences.motion=e.target.value;this.save();this.stop();};
  this.settings.querySelector('[data-preview]').onclick=()=>this.preview();
  this.mediaQuery.addEventListener('change',()=>this.stop());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stop();});
  this.sync();
 }
 get reduced(){return this.preferences.motion==='reduced'||this.mediaQuery.matches;}
 sync(){
  for(const name of ['enabled','sound','spinSound'])this.settings.querySelector(`[name=${name}]`).checked=this.preferences[name];
  this.settings.querySelector('[name=volume]').value=this.preferences.volume;
  this.settings.querySelector('[name=motion]').value=this.preferences.motion;
  this.dialog.querySelector('[data-sound]').textContent=this.preferences.sound?'Mute sound':'Enable sound';
  this.dialog.querySelector('[data-sound]').setAttribute('aria-pressed',String(this.preferences.sound));
  document.querySelector('#reaction-settings-open').textContent=this.preferences.enabled?'Reactions on':'Reactions off';
 }
 save(){try{localStorage.setItem(key,JSON.stringify(this.preferences));}catch{}this.sync();}
 async load(){
  try{
   const response=await fetch('/public/reactions/manifest.json',{signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error('Missing manifest');
   const manifest=await response.json(),errors=validateReactions(manifest);if(errors.length)throw new Error(errors.join('; '));this.manifest=manifest;
   const select=this.settings.querySelector('[name=category]');
   for(const category of manifest.categories){const option=document.createElement('option');option.value=category.id;option.textContent=category.label;select.append(option);}
   this.settings.querySelector('[name=import-category]').replaceChildren(...Array.from(select.options,option=>option.cloneNode(true)));
   this.settings.querySelector('[data-import-submit]').disabled=false;
   try{for(const record of await readCustomReactions())this.addCustom(record);}catch{this.settings.querySelector('[data-import-status]').textContent='Browser media storage is unavailable. Local manifest assets still work.';}
   this.settings.querySelector('[data-preview]').disabled=false;
   this.settings.querySelector('[data-library-status]').textContent=`${manifest.categories.length} categories · ${manifest.categories.reduce((sum,c)=>sum+c.assets.length,0)} local reactions`;
   this.studio.load();
  }catch(error){this.settings.querySelector('[data-library-status]').textContent='Reaction library unavailable. Check public/reactions/manifest.json, then reload. The forge still works.';console.warn('Reaction library:',error.message);}
 }
 addCustom(record){
  const category=this.manifest.categories.find(c=>c.id===record.category);if(!category)return;
  const asset=materializeReaction(record);category.assets.push(asset);
  const row=document.createElement('li'),name=document.createElement('span'),remove=document.createElement('button');name.textContent=`${record.name} · ${category.label}`;remove.type='button';remove.textContent='Remove';remove.className='quiet';remove.setAttribute('aria-label',`Remove ${record.name}`);
  remove.onclick=async()=>{try{await removeCustomReaction(record.id);category.assets=category.assets.filter(a=>a.id!==record.id);releaseCustomReaction(asset);row.remove();this.libraryCount();}catch{this.settings.querySelector('[data-import-status]').textContent='Could not remove this media. Try again.';}};
  row.append(name,remove);this.settings.querySelector('[data-imports]').append(row);
 }
 libraryCount(){this.settings.querySelector('[data-library-status]').textContent=`${this.manifest.categories.length} categories · ${this.manifest.categories.reduce((sum,c)=>sum+c.assets.length,0)} local reactions`;this.studio.refresh();}
 async importAsset(){
  const form=this.settings.querySelector('#reaction-import'),button=form.querySelector('[data-import-submit]'),status=form.querySelector('[data-import-status]');button.disabled=true;
  try{
   const field=name=>form.elements.namedItem(name);
   const record=await saveCustomReaction({media:field('media').files[0],poster:field('poster').files[0],sound:field('audio').files[0],category:field('import-category').value,caption:field('caption').value,style:field('style').value,rights:field('rights').value,credit:field('credit').value});
   this.addCustom(record);this.libraryCount();this.studio.selectImported(record);
   this.previewCounts??=new Map();this.previewCounts.set(record.category,this.manifest.categories.find(c=>c.id===record.category).assets.length-1);
   status.textContent='Added to this browser. Play preview to see it.';form.reset();
  }catch(error){status.textContent=error.message;}finally{button.disabled=false;}
 }
 /** Decide (and record) the reaction for the latest roll without playing it; null when none fits. */
 choose(catalog,state){
  if(!this.preferences.enabled||!this.manifest||document.hidden||this.settings.open||this.previewing)return null;
  if(this.memory.runId===state.id&&this.memory.lastRoll>=state.history.length)return null;
  try{return this.chooseFor(reactionHistory(catalog,state).at(-1),state.id,state.selections.seed||state.id);}
  catch(error){console.warn('Reaction skipped:',error.message);return null;}
 }
 /** Decide (and record) the reaction for an already-built snapshot, e.g. a life-journey roll. */
 chooseFor(snapshot,runId,seed){
  if(!snapshot||!this.preferences.enabled||!this.manifest||document.hidden||this.settings.open||this.previewing)return null;
  if(this.memory.runId===runId&&this.memory.lastRoll>=snapshot.context.rolls)return null;
  try{
   this.memory=prepareMemory(this.memory,runId,snapshot.context.rolls);
   const event=chooseReaction(snapshot,this.manifest,this.memory,seed);
   try{localStorage.setItem('fatebound.reaction-history.v2',JSON.stringify(this.memory));}catch{}
   return event??null;
  }catch(error){console.warn('Reaction skipped:',error.message);return null;}
 }
 /**
  * A cutaway for a commentary line: media from the line's mood categories, captioned with the line.
  * Prefers assets that fit the roll and are not cinematic; skips media families shown recently.
  */
 commentaryEvent(snapshot,line){
  if(!this.preferences.enabled||!this.manifest||document.hidden||this.settings.open||this.previewing||!snapshot)return null;
  const context=snapshot.context,memory=this.memory;memory.lastAsset??={};
  const fresh=a=>{const last=memory.lastAsset[a.family??a.src];return !last||memory.turn-last.turn>Math.max(3,a.cooldown);};
  // The mood suggests categories, but the footage must match the result: no celebration over a bad roll, whatever its odds.
  const byTone=context.verdict<0?['terrible','embarrassing']:context.verdict>0?['solid','lucky']:['mid','contradiction'];
  for(const id of new Set([...(line.categories??[]),...byTone])){
   const category=this.manifest.categories.find(c=>c.id===id);if(!category||!suitsVerdict(category,context))continue;
   const usable=category.assets.filter(a=>a.enabled!==false&&fresh(a)),calm=list=>list.filter(a=>!CINEMATIC_PRESETS.includes(a.preset));
   const fitting=usable.filter(a=>!assetEligibility(a,context)),loose=usable.filter(a=>!assetEligibility({...a,tags:[]},context));
   const pool=[calm(fitting),calm(loose),fitting,loose].find(p=>p.length);if(!pool)continue;
   const asset=weightedReaction(pool,reactionRandom(`commentary:${line.id}:${context.rolls}:${memory.turn}`));if(!asset)continue;
   memory.lastAsset[asset.family??asset.src]={turn:memory.turn,cooldown:asset.cooldown};
   memory.recent.push({id:asset.id,family:asset.family??asset.src,category:id,turn:memory.turn,cooldown:asset.cooldown,template:line.id,caption:line.text,result:snapshot.entry.name,runId:memory.runId});memory.recent=memory.recent.slice(-64);
   try{localStorage.setItem('fatebound.reaction-history.v2',JSON.stringify(memory));}catch{}
   return {category:id,label:category.label,ruleId:`commentary:${line.id}`,priority:line.priority,asset,preset:asset.preset,rarity:context.rarity,cinematic:CINEMATIC_PRESETS.includes(asset.preset),caption:line.text,context,
    detail:`${snapshot.entry.name} · ${(snapshot.entry.probability*100).toFixed(2)}% chance · Roll ${context.rolls}`};
  }
  return null;
 }
 async react(catalog,state){const event=this.choose(catalog,state);if(!event)return;try{await this.play(event);}catch(error){console.warn('Reaction skipped:',error.message);this.stop();}}
 async preview(manual=false){
  const category=this.manifest?.categories.find(c=>c.id===this.settings.querySelector('[name=category]').value);if(!category)return;
  this.previewCounts??=new Map();const count=this.previewCounts.get(category.id)??0;this.previewCounts.set(category.id,count+1);
  const asset=manual&&category.assets.find(a=>a.id===this.settings.querySelector('[name=lab-asset]').value)||category.assets[count%category.assets.length];
  await this.previewEvent(this.studio.editEvent(asset,category,manual));
 }
 async previewEvent(event){
  if(this.previewing)return;
  this.previewing=true;this.settings.close();
  try{await this.play(event);if(!document.hidden)this.settings.showModal();}finally{this.previewing=false;}
 }
 syncSound(){
  this.audio.pause();this.sync();this.applyVolume();if(!this.preferences.sound||!this.finish)return;
  if(this.activeVideo){if(!this.audio.muted)this.onSound?.(this.activeVideo.src);return;}
  if(!this.activeSound)return;
  if(this.activePreset==='bass-impact'||this.audioContext){
   try{
    if(!this.audioContext){this.audioContext=new AudioContext();this.bass=this.audioContext.createBiquadFilter();this.bass.type='lowshelf';this.bass.frequency.value=160;const limiter=this.audioContext.createDynamicsCompressor();limiter.threshold.value=-12;this.audioContext.createMediaElementSource(this.audio).connect(this.bass).connect(limiter).connect(this.audioContext.destination);}
    this.bass.gain.value=this.activePreset==='bass-impact'?10:0;this.audioContext.resume().catch(()=>{});
   }catch{}
  }
  this.onSound?.(this.activeSound);
  this.audio.play().catch(()=>{if(this.finish)this.dialog.querySelector('[data-playback-status]').textContent='Sound could not play. You can continue or skip.';});
 }
 /** Clips and borrowed sounds carry a gain, measured at import, that evens out their loudness. */
 applyVolume(){
  this.audio.volume=this.preferences.volume*(this.activeGain??1);
  if(this.activeVideo){this.activeVideo.volume=this.preferences.volume*(this.activeGain??1);this.activeVideo.muted=!this.preferences.sound||this.audio.muted;}
 }
 stop(){this.finish?.();}
 play(event){
  this.stop();const token=Symbol();this.token=token;const {asset}=event,dialog=this.dialog,media=dialog.querySelector('[data-media]'),status=dialog.querySelector('[data-playback-status]');
  const focusBefore=document.activeElement;
  const preset=event.preset??asset.preset;this.activePreset=preset;
  dialog.dataset.rarity=event.rarity;dialog.dataset.motion=this.reduced?'reduced':'preset';dialog.dataset.preset=preset;dialog.dataset.category=event.category;
  const cinematic=event.cinematic??CINEMATIC_PRESETS.includes(preset);dialog.dataset.style=cinematic?'cinematic':asset.style==='cinematic'?'raw':asset.style??'raw';dialog.dataset.phase='meme';
  dialog.querySelector('#reaction-caption').textContent=event.caption;
  dialog.querySelector('[data-detail]').textContent=event.detail;
  dialog.querySelector('[data-category]').textContent=`${event.label} · ${event.rarity}`;
  dialog.querySelector('[data-credit]').textContent=`${asset.license.author??'Local media'} · ${asset.license.name}`;
  status.textContent='';media.replaceChildren();
  // Built-in stills stay still: no camera-motion GIF/WebM, filters or zoom. Real footage (clip) plays, equally unfiltered. Imported reactions keep their own media.
  const plain=!asset.custom,clip=!!asset.clip&&!this.reduced;dialog.toggleAttribute('data-plain',plain);
  const staticMedia=!clip&&(plain||this.reduced||preset==='freeze-frame'||preset==='awkward-silence'||asset.mediaType==='audio');
  const src=staticMedia?asset.poster:asset.src,isVideo=!staticMedia&&(asset.mediaType==='video'||/\.(mp4|webm)$/i.test(src)),element=document.createElement(isVideo?'video':'img');
  if(isVideo){element.muted=true;element.playsInline=true;element.preload='auto';element.poster=asset.poster;element.loop=clip&&!asset.nativeAudio;element.setAttribute('aria-label',asset.alt);}
  else element.alt=asset.alt;
  let started=false,timer,watchdog,phaseTimer;let fallback=false;
  return new Promise(resolve=>{
   this.finish=()=>{
    if(!this.finish||this.token!==token)return;this.finish=null;clearTimeout(timer);clearTimeout(watchdog);clearTimeout(phaseTimer);this.aura.stop();this.audio.pause();this.audio.removeAttribute('src');this.audio.load();this.activeSound=null;this.activeVideo=null;this.activeGain=1;
    if(isVideo){element.pause();element.removeAttribute('src');element.load();}
    element.onload=element.onerror=element.onloadeddata=element.onloadedmetadata=null;media.replaceChildren();
    document.body.classList.remove('reaction-playing');this.audioContext?.suspend().catch(()=>{});if(dialog.open)dialog.close();
    if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});resolve();
   };
   // Built-in stills follow the reference cutaway length (src/wheel/spin-pacing.js) when the game sets cutawayMs.
   const paced=!cinematic&&plain&&this.cutawayMs>0,duration=cinematic?Math.max(8000,asset.durationMs):paced?(clip?Math.max(this.cutawayMs,Math.min(asset.durationMs,this.cutawayMs*1.5)):this.cutawayMs):asset.durationMs;
   dialog.toggleAttribute('data-paced',paced&&!this.reduced);dialog.style.setProperty('--cutaway-ms',`${duration}ms`);
   const start=()=>{if(started||!this.finish||this.token!==token)return;started=true;timer=setTimeout(()=>this.stop(),duration);this.syncSound();if(cinematic&&!this.reduced)phaseTimer=setTimeout(()=>{if(this.token!==token||!this.finish)return;dialog.dataset.phase='aura';if(!event.preserveCaption)dialog.querySelector('#reaction-caption').textContent=event.category==='broken'?'BEYOND THE SCALE.':'THE ROOM WENT QUIET.';this.aura.start(event.rarity,preset).catch(()=>{if(this.token===token&&this.finish){dialog.dataset.phase='meme';dialog.querySelector('#reaction-caption').textContent=event.caption;}});},2000);};
   const recover=()=>{
    if(!this.finish||this.token!==token)return;
    if(!fallback){fallback=true;const poster=new Image();poster.alt=asset.alt;poster.onload=start;poster.onerror=()=>{status.textContent='Reaction image unavailable. Returning to the forge.';this.stop();};poster.src=asset.poster;media.replaceChildren(poster);status.textContent='Playing the still version.';}
    else this.stop();
   };
   element.onerror=recover;if(isVideo&&clip&&asset.startMs)element.onloadedmetadata=()=>{element.currentTime=asset.startMs/1000;};// before any frame is shown
   if(isVideo)element.onloadeddata=()=>{
    element.onloadeddata=null;
    // Browsers may refuse sound: play the clip muted rather than dropping it.
    start();element.play().catch(()=>{if(!this.finish||this.token!==token)return;element.muted=true;element.play().catch(recover);});
   };else element.onload=start;
   this.activeGain=asset.gain??1;this.activeVideo=clip&&isVideo&&asset.nativeAudio&&!event.silent?element:null;
   this.activeSound=this.activeVideo||preset==='awkward-silence'||event.silent?null:asset.sound??(asset.mediaType==='audio'?asset.src:null);if(this.activeSound)this.audio.src=this.activeSound;
   this.audio.onerror=()=>{if(this.finish)status.textContent='Sound unavailable. The reaction will continue.';};
   this.sync();media.append(element);element.src=src;
   document.body.classList.add('reaction-playing');dialog.showModal();dialog.querySelector('[data-skip]').focus();
   watchdog=setTimeout(()=>this.stop(),duration+2000);
  });
 }
}
