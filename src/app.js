import {createCharacter,nextWheel,roll,random,streamsFor,CREATION,rate,formatOdds,formStatus,explain,portraitPrompt,validateCatalog,activeForms,replayCharacter,applyChoice} from './core/engine.js';
import {abilityBrief,ensureAbilityText,awaitingAi,applyAiText,sanitizeAbilityText,signatureOf} from './abilities/abilities.js';
import {abilitySheet} from './abilities/ability-view.js';
import {readCollection,writeCollection,readActive,writeActive,upsert} from './core/storage.js';
import {completedDossier,currentCharacter} from './ui/forge-view.js';
import {activeForge} from './ui/spinner-view.js';
import {playOpening,loadOpening,saveOpening} from './ui/opening.js';
import {WheelRenderer} from './wheel/wheel-renderer.js';
import {phaseForWheel} from './wheel/wheel-geometry.js';
import {readFXSettings,RARITY_FX} from './wheel/wheel-fx-registry.js';
import {Environment,readScene,saveScene} from './ui/environment/index.js';
import {spinTo} from './wheel/wheel-spin.js';
import {loadPacing,savePacing,pacingTimeline,PACING_PRESETS} from './wheel/spin-pacing.js';
import {createAudioSystem} from './audio/index.js';
import {mountAudioSettings} from './audio/settings-ui.js';
import {reactionHistory} from './core/build-context.js';
import {vfxFlags} from './vfx/index.js';
import {ReactionPlayer} from './reactions/reaction-player.js';
import {chooseCommentary,FREQUENCIES} from './commentary/commentary.js';
import {loadCommentaryPrefs,saveCommentaryPrefs,loadCommentaryLibrary,requestAiLine} from './commentary/commentary-store.js';
import {recordCommentary,sanitizeCommentary,rollCount} from './core/character-record.js';
import {JOURNEY_VERSION,nextJourneyWheel,rollJourney,replayLife,journeyRecord,journeyStream,sanitizeJourney,validateJourney,lifePortraitDetails} from './journey/journey.js';
import {creationTraits,lifeSnapshot} from './core/life-context.js';
import {legacyCard,journeyJournal} from './journey/journey-view.js';
const reactions=new ReactionPlayer();
const backdrop=new Environment(document.querySelector('#backdrop'),{reduced:()=>reactions.reduced,quality:readFXSettings().quality});backdrop.setScene(readScene());
reactions.mediaQuery.addEventListener?.('change',()=>backdrop.refresh());reactions.settings?.querySelector('[name=motion]')?.addEventListener('change',()=>backdrop.refresh());
// Audio listens to the game only. It never sees or touches the RNG and cannot change outcomes.
let audio=null;
createAudioSystem().then(system=>{
 audio=system;if(!audio){document.querySelector('#audio-mute').hidden=true;return;}
 mountAudioSettings(audio,{panel:document.querySelector('[data-audio-mixer]'),muteButton:document.querySelector('#audio-mute')});
 const syncReactionMute=s=>{reactions.audio.muted=s.muted;};syncReactionMute(audio.settings);audio.onChange(syncReactionMute);
 reactions.onSound=()=>audio.duck(['music','meme','anime','energy'],{to:.25,attack:.05,hold:2.5,release:.8});
 if(['localhost','127.0.0.1'].includes(location.hostname))window.fateboundAudio=audio;
});
reactions.onSettingsOpen=()=>{auto=false;};
document.addEventListener('visibilitychange',()=>{if(document.hidden)auto=false;});
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalog,state=null,collection=[],collectionHealthy=true,tab='forge',busy=false,auto=false,rng=random,rotation=0,portraitBusy=false,portraitEnabled=false;
reactions.getBuild=()=>({catalog,state});
// Character depth: 5 = full profile (default), 1 = classic. Stored per character as selections.creation.
const DEPTH_KEY='fatebound.depth.v1',loadDepth=()=>{try{return localStorage.getItem(DEPTH_KEY)==='1'?1:CREATION;}catch{return CREATION;}};
let selections={universe:'',race:'',seed:'',creation:loadDepth()},toastTimer,portraitError='';
// Life journey (src/journey/journey.js): `state.journey` holds its rolls; `life` is the state derived from them.
const JOURNEY_KEY='fatebound.journey.v1',loadJourneyPref=()=>{try{return localStorage.getItem(JOURNEY_KEY)!=='off';}catch{return true;}};
let journeyOn=loadJourneyPref(),life=null,lifeRng=random,lifeTraits=null;
function setLife(){
 life=null;lifeTraits=null;
 if(!state?.complete||!state.journey)return;
 life=replayLife(catalog,state,state.journey);lifeRng=journeyStream(state.selections.seed,life.life.history.length);lifeTraits=creationTraits(catalog,state);
}
const journeyRunning=()=>!!(life&&!life.life.ended);
function beginJourney(){if(!state?.complete||state.journey)return;state.journey={version:JOURNEY_VERSION,history:[]};setLife();saveActive();saveCharacter();}
/** Restores an untrusted stored or imported character's journey and commentary (creation already replayed). */
function restoreLifeRecord(verified,input){
 if(input.journey&&verified.complete){const journey=sanitizeJourney(catalog,verified,input.journey);if(journey)verified.journey=journey;}
 verified.commentary=sanitizeCommentary(input.commentary,rollCount(verified));
 if(input.abilityText)verified.abilityText=sanitizeAbilityText(input.abilityText);return verified;
}
const fullPrompt=()=>portraitPrompt(catalog,state)+lifePortraitDetails(catalog,life);
let abilitiesEnabled=false,writingAbilities=false;const askedAbilities=new Set();
/** Gives every additional ability a description now, then asks the AI writer (if any) to improve it. */
function syncAbilities(){
 if(!state?.complete)return;
 const brief=abilityBrief(catalog,state,life);if(!brief.abilities.length)return;
 const {text,changed}=ensureAbilityText(state.selections.seed||state.id,brief,state.abilityText);state.abilityText=text;
 if(changed){saveActive();saveCharacter();}
 const waiting=awaitingAi(brief,text);
 const request=`${state.id}|${signatureOf(brief.facts)}|${waiting.map(a=>a.key).join()}`;
 if(!abilitiesEnabled||writingAbilities||!waiting.length||askedAbilities.has(request))return;
 askedAbilities.add(request);writingAbilities=true;
 const character=structuredClone(state),body=JSON.stringify({selections:character.selections,history:character.history,journey:character.journey,abilityText:character.abilityText,keys:waiting.map(a=>a.key)});
 fetch('/api/abilities',{method:'POST',headers:{'Content-Type':'application/json'},body}).then(r=>r.ok?r.json():null).then(result=>{
  if(!result)return;
  const target=state?.id===character.id?state:collection.find(c=>c.id===character.id);if(!target)return;
  const merged=applyAiText(target.abilityText,result.entries,result.signature);if(!merged.changed)return;
  target.abilityText=merged.text;
  if(target===state){saveActive();saveCharacter();const sheet=document.querySelector('.ability-sheet');if(sheet)sheet.outerHTML=abilitySheet(catalog,state,life);}
  else{writeCollection(collection);}
 }).catch(error=>console.warn('AI abilities unavailable:',error.message)).finally(()=>{writingAbilities=false;syncAbilities();});
}
let wheelRenderer=null,commentaryLibrary=null,commentaryPrefs=loadCommentaryPrefs(),aiCommentaryAvailable=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vfx=vfxFlags();// Dimensional WebGL2 effects: off unless ?vfx=1 (remembered); ?vfxdebug=1 shows timings
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),6500);}
function safePortrait(url){return typeof url==='string'&&/^\/portraits\/[a-f0-9]{64}\.png$/.test(url)?url:'/public/images/rift-wanderer.png';}
function saveActive(){try{writeActive(state);}catch{toast('This browser cannot save progress. Export your character to keep a copy.');}}
function saveCharacter(){
 if(!state?.complete)return false;
 if(!collectionHealthy){toast('The stored collection could not be read. Export this character before changing browser storage.');return false;}
 const candidate=upsert(collection,structuredClone(state));
 try{writeCollection(candidate);collection=candidate;updateCount();return true;}catch{toast('Collection storage is full or unavailable. Export your character to keep it.');return false;}
}
function updateCount(){$('#collection-count').textContent=collection.length;}
function setTab(next){wheelRenderer?.setActive(next==='forge');if(next!=='forge'){auto=false;reactions.stop();}tab=next;for(const e of document.querySelectorAll('.view'))e.hidden=e.id!==next;for(const e of document.querySelectorAll('[data-tab]')){e.classList.toggle('active',e.dataset.tab===next);if(e.dataset.tab===next)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current');}if(next==='collection')renderCollection();if(next==='codex')renderCodex();if(next==='paths')renderPaths();}
function intro(kicker,title,description,aside=''){return `<div class="intro"><div><h1>${title}</h1><p>${description}</p></div>${aside}</div>`;}
function announce(message){$('#forge-status').textContent=message;}
function restoreForgeFocus(id){if(id&&tab==='forge')document.getElementById(id)?.focus({preventScroll:true});}
function startOver(){
 if(busy)return;
 if(state&&!state.complete&&!confirm('Start a new character? This unfinished roll will be discarded.'))return;
 state=null;life=null;auto=false;portraitError='';saveActive();renderForge({focusId:'universe-select'});
}
function journalMarkup(){const comments=new Map((state?.commentary??[]).map(c=>[c.roll,c]));return `<section class="panel journal"><details ${state?.history.length&&!state.complete?'open':''}><summary><span class="journal-header"><span>Roll history</span><span>${rollCount(state)} rolls recorded</span></span></summary><ol>${state?.history.map((h,i)=>{const said=comments.get(i+1);return `<li><small>${esc(h.wheelName)}</small>${esc(h.name)}<span>${h.pinned?'Pinned choice · probability 1':`${(h.probability*100).toFixed(3)}% of this eligible pool`}</span>${said?`<q class="journal-comment">${esc(said.text)}</q>`:''}</li>`;}).join('')??''}${life?journeyJournal(life,comments,state.history.length):''}</ol></details></section>`;}
// A new wheel announces itself (public/styles/spinner.css, .wheel-changed). It overlaps the pre-spin and the blur of the
// first turns, so the measured pacing does not change.
const WHEEL_CHANGE_MS=1000;let shownWheel=null,wheelChangedAt=-Infinity;
function wheelChange(wheel){
 const key=wheel?`${state.id}:${rollCount(state)}`:null;
 if(key!==shownWheel){wheelChangedAt=key&&shownWheel?performance.now():-Infinity;shownWheel=key;}
 const elapsed=performance.now()-wheelChangedAt;return elapsed<WHEEL_CHANGE_MS?elapsed:null;
}
function renderForge({focusId=document.activeElement?.closest('#forge')?document.activeElement.id:null}={}){
 const settingsOpen=$('.origin-settings')?.open,oddsOpen=$('.odds-disclosure')?.open;
 wheelRenderer?.destroy();wheelRenderer=null;
 syncAbilities();
 const living=journeyRunning(),wheel=state?(living?nextJourneyWheel(catalog,life):nextWheel(catalog,state)):null,complete=state?.complete&&!living;
 $('#forge').classList.toggle('forge-complete',!!complete);
 if(complete){
  const ended=!!life?.life.ended,saved=collection.some(c=>c.id===state.id)?'Saved to this browser’s collection.':'Export a copy to keep this character.';
  const intro=ended?`<h1>Their legend</h1><p>${rollCount(state)} rolls: creation and a life of ${life.stats.actions} deeds. ${saved}</p>`:`<h1>Your character</h1><p>${state.history.length} rolls complete. ${saved}</p>`;
  $('#forge').innerHTML=`<div class="intro complete-intro"><div>${intro}</div><div class="complete-actions">${state.journey?'':'<button id="begin-journey" class="primary">Live their life</button>'}<button id="spin" class="secondary">Forge another</button></div></div>${ended?legacyCard(catalog,state,life,{portraitUrl:safePortrait(state.portrait)}):''}${abilitySheet(catalog,state,life)}<article class="completed-dossier" id="dossier" aria-label="Completed character">${dossier()}</article>${journalMarkup()}`;
  $('#spin').onclick=startOver;if($('#begin-journey'))$('#begin-journey').onclick=()=>{if(busy)return;beginJourney();renderForge({focusId:'spin'});};
  bindDossier();restoreForgeFocus(focusId);return;
 }
 const previewWheel=wheel??nextWheel(catalog,createCharacter(catalog,selections));
 $('#forge').innerHTML=activeForge(catalog,state,{wheel,previewWheel,selections,busy,auto,life:living?life:null,journeyOn,changeElapsed:wheelChange(wheel)});
 if(living&&abilityBrief(catalog,state,life).abilities.length)$('#forge').insertAdjacentHTML('beforeend',`<details class="living-abilities"><summary>Abilities so far</summary>${abilitySheet(catalog,state,life)}</details>`);
 $('#journey-select').onchange=e=>{journeyOn=e.target.value!=='off';try{localStorage.setItem(JOURNEY_KEY,journeyOn?'on':'off');}catch{}};
 $('#universe-select').onchange=e=>{selections.universe=e.target.value;selections.race='';renderForge();};
 $('#race-select').onchange=e=>{selections.race=e.target.value;if(selections.race)selections.universe=catalog.races.find(r=>r.id===selections.race).universe;renderForge();};
 $('#seed-input').oninput=e=>{selections.seed=e.target.value;};
 $('#depth-select').onchange=e=>{selections.creation=Number(e.target.value)===1?1:CREATION;try{localStorage.setItem(DEPTH_KEY,String(selections.creation));}catch{}renderForge();};
 $('#spin').onclick=()=>spin();
 if($('#restart-run'))$('#restart-run').onclick=startOver;
 $('#auto').onclick=()=>{auto=!auto;if(auto&&!busy)spin();else if(busy)$('#auto').textContent=auto?'Pause after spin':'Auto forge';};
 if(settingsOpen||['universe-select','race-select','depth-select','journey-select','seed-input'].includes(focusId))$('.origin-settings').open=true;
 if(oddsOpen)$('.odds-disclosure').open=true;
 const fxSettings=readFXSettings();$('#wheel-quality').value=fxSettings.quality;
 wheelRenderer=new WheelRenderer($('#wheel-canvas'),$('#wheel-aura'),previewWheel.options,{category:phaseForWheel(previewWheel),rotation,settings:fxSettings,vfx:vfx.enabled,vfxDebug:vfx.debug,onInspect:segment=>{const output=$('#wheel-inspection');if(!output)return;output.hidden=!segment;if(segment)output.textContent=`${segment.option.name} · ${Number((segment.probability*100).toPrecision(5))}% · ${RARITY_FX[segment.rarity].label}`;}});
 $('#scene-select').value=backdrop.id;$('#scene-select').onchange=e=>{backdrop.setScene(e.target.value);saveScene(backdrop.id);};
 $('#wheel-quality').onchange=e=>{wheelRenderer.configure({quality:e.target.value});backdrop.setQuality(e.target.value);try{localStorage.setItem('fatebound.wheel-fx.v1',JSON.stringify({quality:e.target.value}));}catch{}};
 for(const button of document.querySelectorAll('[data-outcome]'))button.onclick=()=>{wheelRenderer.inspect(button.dataset.outcome);$('[data-inspection-note]').textContent=$('#wheel-inspection').textContent;};
 bindDossier();restoreForgeFocus(focusId);
}
function dossier(){
 if(state?.complete)return completedDossier(catalog,state,{portraitUrl:safePortrait(state.portrait),portraitEnabled,portraitBusy,portraitError,saved:collection.some(c=>c.id===state.id)});
 return currentCharacter(catalog,state);
}
function bindDossier(){
 if($('#character-name'))$('#character-name').oninput=e=>{state.name=e.target.value.trim()||'Unnamed wanderer';saveActive();const saved=saveCharacter();$('#name-status').textContent=saved?'Name saved in your collection.':'Browser save unavailable. Export a copy to keep this character.';};
 if($('#view-collection'))$('#view-collection').onclick=()=>{setTab('collection');$('#collection-search').focus();};
 document.querySelectorAll('#forge [data-rules]').forEach(button=>button.onclick=()=>$('#rules-dialog').showModal());
 if($('#export-character'))$('#export-character').onclick=()=>download('fatebound-character.json',{version:1,characters:[state]});
 if($('#prompt-button'))$('#prompt-button').onclick=async()=>{try{await navigator.clipboard.writeText(fullPrompt());toast('Portrait prompt copied.');}catch{download('fatebound-portrait-prompt.txt',fullPrompt());}};
 if($('#portrait-button'))$('#portrait-button').onclick=generatePortrait;
 document.querySelectorAll('#forge .portrait img').forEach(img=>{const failed=()=>{img.onerror=null;img.closest('.portrait').innerHTML='<p class="portrait-unavailable" role="status">The saved portrait could not be loaded. Your character is intact. You can copy its portrait prompt below.</p>';};img.onerror=failed;if(img.complete&&!img.naturalWidth)failed();});
}
let pacing=loadPacing();
{const select=$('#pacing-select');if(select){select.innerHTML=Object.entries(PACING_PRESETS).map(([id,p])=>`<option value="${id}">${p.label}${id==='reference'?' (2.9 s)':` (${(2.87*p.scale).toFixed(1)} s)`}</option>`).join('');select.value=pacing.preset;select.onchange=()=>{savePacing(select.value);pacing=loadPacing();};}}
if(['localhost','127.0.0.1'].includes(location.hostname))window.fateboundPacing={get:()=>({...pacing,timeline:pacingTimeline({scale:pacing.scale,reduced})}),set:scale=>{pacing={...pacing,scale:Number(scale)};},wheel:()=>wheelRenderer&&{rotation:wheelRenderer.rotation,spotlight:wheelRenderer.spotlight??0,winner:wheelRenderer.winner??null,segments:wheelRenderer.segments.map(s=>({id:s.option.id,start:s.start,end:s.end}))}};
const wait=ms=>ms>0?new Promise(resolve=>setTimeout(resolve,ms)):Promise.resolve();
// Reference choreography (docs/systems/PACING.md): "???" → spin with live readout → standstill → spotlight.
// `entry` is the decided result; `getContext` gives its reaction context, so sound can react to it.
async function animate(wheel,option,entry,getContext,plan){
 const duration=plan.spinMs,strip=$('.result-strip'),readout=strip?.querySelector('strong'),odds=strip?.querySelector('.result-odds');
 if(strip){strip.setAttribute('aria-live','off');strip.classList.remove('has-result','rare');strip.classList.add('rolling');readout.textContent='???';odds.textContent='Spinning…';}
 await wait(plan.preSpinMs);
 const startAudio=()=>{if(audio){
  audio.unlock();
  let context={};try{context=getContext()??{};}catch{}
  audio.spinStart({segments:wheelRenderer.segments,optionId:option.id,duration,context});
 }};
 const ticking=audio&&reactions.preferences.spinSound;
 rotation=await spinTo(wheelRenderer,option.id,{duration,turns:plan.turns,onStart:startAudio,onBoundary:ticking?speed=>audio.boundary(speed):undefined,onSegment:duration&&readout?segment=>{readout.textContent=segment.option.name;}:undefined});audio?.landed();wheelRenderer.burst(option.id);
 if(strip){readout.textContent=option.name;odds.textContent=entry?.pinned?'Chosen origin':`${((entry?.probability??0)*100).toFixed(2)}% chance`;strip.classList.remove('rolling');strip.classList.add('has-result');strip.setAttribute('aria-live','polite');}
 await wait(plan.spotlightDelayMs);wheelRenderer.setSpotlight(option.id,1);}
{const toggle=$('#opening-toggle');toggle.checked=loadOpening();toggle.onchange=()=>saveOpening(toggle.checked);}
/** "Let's see your life": before the first roll of a new character, so its timing never touches the spin's pacing. */
async function opening(){
 const canvas=$('#wheel-canvas');if(!loadOpening()||!canvas||tab!=='forge')return;
 let cues=[];const cue=(ms,event,options)=>cues.push(setTimeout(()=>audio?.engine.trigger(event,{anyRarity:true,...options}),ms));
 await playOpening({wheel:{box:canvas.getBoundingClientRect(),segments:wheelRenderer.segments,rotation},scale:pacing.scale,reduced:reduced||reactions.reduced,
  onStart:t=>{audio?.unlock();if(!t.hit)return;const lead=t.hit*.8;cue(t.hit-lead,'energy.riser',{forceId:'syn-riser',params:{length:lead/1000}});cue(t.hit,'impact.big',{forceId:'syn-subdrop'});},
  onSkip:()=>{cues.forEach(clearTimeout);audio?.engine.stopAll();}});
}
async function spin(){
 if(busy)return;
 if(state?.complete){if(journeyRunning())spinJourney();return;}
 const fresh=!state;if(fresh){state=createCharacter(catalog,selections);rng=streamsFor(catalog,selections);}
 busy=true;renderForge();announce('Spinning. '+nextWheel(catalog,state).name);
 try {
  if(fresh)await opening();
  const result=roll(catalog,state,rng);if(!result.wheel)return;
  const plan=pacingTimeline({scale:pacing.scale,reduced});
  // The result is already decided, so commentary (and an optional AI rewrite) can be prepared during the spin.
  const snapshot=commentaryLibrary?reactionHistory(catalog,result.state).at(-1):null;
  const line=snapshot?chooseCommentary(snapshot,commentaryLibrary,{commentary:result.state.commentary??[],recent:commentaryPrefs.recent,frequency:commentaryPrefs.frequency,seed:result.state.id}):null;
  const aiLine=line&&commentaryPrefs.ai&&aiCommentaryAvailable?requestAiLine(result.state,line,{timeoutMs:Math.max(1500,plan.spinMs+plan.spotlightDelayMs+plan.preSpinMs)}):null;
  await animate(result.wheel,result.option,result.state.history.at(-1),()=>(snapshot??reactionHistory(catalog,result.state).at(-1))?.context,plan);state=result.state;
  const event=await commentate(snapshot,line,aiLine);saveActive();
  // Creation complete: the character is saved, then (unless turned off) their life begins on the next spin.
  if(state.complete){if(journeyOn)beginJourney();const saved=saveCharacter();if(!journeyOn)auto=false;if(saved)toast(journeyOn?'Character complete and saved. Now: what do they do with their life?':'Character complete. Saved to your collection.');}
  const sheet=state.complete&&!journeyRunning();
  const focusId=tab==='forge'&&['spin','auto'].includes(document.activeElement?.id)?sheet?'character-heading':document.activeElement.id:undefined;
  await reveal(event,plan);
  busy=false;renderForge({focusId});announce(`${result.option.name}. ${sheet?'Your character is complete.':`Next: ${(journeyRunning()?nextJourneyWheel(catalog,life):nextWheel(catalog,state)).name}.`}`);
  if(sheet&&tab==='forge')$('#dossier').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  if((result.option.odds??result.probability)<=.08&&!result.wheel.pinned)($('.result-strip')??$('#dossier'))?.classList.add('rare');
  if(auto&&!sheet)setTimeout(()=>{if(auto)spin();},reduced?30:0);
 } catch(error){busy=false;auto=false;toast(error.message);renderForge();}
}
/** One life-journey roll: the same choreography, commentary and reactions as creation, on the journey's own stream. */
async function spinJourney(){
 busy=true;renderForge();announce('Spinning. '+nextJourneyWheel(catalog,life).name);
 try {
  const before=life,result=rollJourney(catalog,life,lifeRng);if(!result.wheel){busy=false;return;}
  const plan=pacingTimeline({scale:pacing.scale,reduced}),snapshot=lifeSnapshot(catalog,before,result.state,lifeTraits),roll=rollCount(state)+1;
  const line=commentaryLibrary?chooseCommentary(snapshot,commentaryLibrary,{commentary:state.commentary??[],recent:commentaryPrefs.recent,frequency:commentaryPrefs.frequency,seed:state.id}):null;
  await animate(result.wheel,result.option,snapshot.entry,()=>snapshot.context,plan);
  life=result.state;state.journey=journeyRecord(life);
  const event=await commentate(snapshot,line,null,{roll,journey:true});saveActive();saveCharacter();
  const ended=!!life.life.ended;
  if(ended){auto=false;toast(life.life.ended==='fallen'?'Their story ends here. The legend is saved to your collection.':'Retired. The legend is saved to your collection.');}
  const focusId=tab==='forge'&&['spin','auto'].includes(document.activeElement?.id)?ended?'legacy-heading':document.activeElement.id:undefined;
  await reveal(event,plan);
  busy=false;renderForge({focusId});announce(`${result.option.name}. ${ended?'The journey is over.':`Next: ${nextJourneyWheel(catalog,life).name}.`}`);
  if(ended&&tab==='forge')$('.legacy')?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  if(result.probability<=.08)$('.result-strip')?.classList.add('rare');
  if(auto&&!ended)setTimeout(()=>{if(auto)spin();},reduced?30:0);
 } catch(error){busy=false;auto=false;toast(error.message);renderForge();}
}
// A cutaway holds the spotlight for 1.0 s then fades the wheel; otherwise the next wheel follows after the direct hold.
async function reveal(event,plan){
 if(!event)showCommentary();
 await wait(event?plan.holdMs:plan.directHoldMs);
 if(event){reactions.cutawayMs=plan.fadeMs*2+plan.cutawayHoldMs;$('.wheel-wrap')?.classList.add('cutaway');await wait(plan.fadeMs);try{await reactions.play(event);}catch(error){console.warn('Reaction skipped:',error.message);reactions.stop();}finally{reactions.cutawayMs=null;}}
}
/**
 * Combines the rule-driven reaction (if any) with this roll's commentary line and records what was said.
 * Returns the cutaway event to play, or null (the line, if any, is then shown inline under the result).
 * Journey rolls pass their snapshot and roll number; creation rolls use the character's own history.
 */
async function commentate(snapshot,line,aiLine,{roll=state.history.length,journey=false}={}){
 let event=tab==='forge'?(journey?reactions.chooseFor(snapshot,state.id,state.selections.seed||state.id):reactions.choose(catalog,state)):null,text=line?.text??null,source='curated';
 if(aiLine){const written=await Promise.race([aiLine,wait(600).then(()=>null)]);if(written){text=written;source='ai';}}
 if(line){if(event&&(source==='ai'||(line.priority>=80||line.priority>=40&&!event.asset.conditions)))event={...event,caption:text};else if(!event&&tab==='forge')event=reactions.commentaryEvent(snapshot,{...line,text});}
 const said=event?.caption??text;
 if(said&&snapshot){
  state=recordCommentary(state,{roll,id:line&&said===text?line.id:`reaction-${event.category}`,text:said,mood:line?.mood??moodFor(event.category),source:line&&said===text?source:'reaction',cutaway:!!event});
  if(line){commentaryPrefs.recent=[...commentaryPrefs.recent.filter(id=>id!==line.id),line.id].slice(-120);saveCommentaryPrefs(commentaryPrefs);}
 }
 return event;
}
const moodFor=category=>Object.entries(commentaryLibrary?.moods??{}).find(([,list])=>list[0]===category)?.[0]??'deadpan';
function showCommentary(){
 const said=state?.commentary?.find(c=>c.roll===rollCount(state));if(!said)return;
 const strip=$('.result-strip');if(!strip)return;
 let el=strip.querySelector('.commentary-line');if(!el){el=document.createElement('p');el.className='commentary-line';strip.append(el);}
 el.textContent=said.text;el.dataset.mood=said.mood;
}
function mountCommentarySettings(){
 const select=$('#commentary-select'),ai=$('#commentary-ai'),note=$('#commentary-ai-note');if(!select)return;
 select.innerHTML=FREQUENCIES.map(id=>`<option value="${id}">${id==='off'?'Off':esc(commentaryLibrary?.frequency?.[id]?.label??id)}</option>`).join('');select.value=commentaryPrefs.frequency;select.disabled=!commentaryLibrary;
 select.onchange=()=>{commentaryPrefs.frequency=select.value;saveCommentaryPrefs(commentaryPrefs);};
 $('#commentary-ai-option').hidden=note.hidden=!aiCommentaryAvailable;
 ai.checked=commentaryPrefs.ai&&aiCommentaryAvailable;ai.disabled=!aiCommentaryAvailable||!commentaryLibrary;
 note.textContent=aiCommentaryAvailable?'Sends this character’s rolls (no personal data) through your local server. Curated lines are used if it is slow.':'';
 ai.onchange=()=>{commentaryPrefs.ai=ai.checked;saveCommentaryPrefs(commentaryPrefs);};
}
async function generatePortrait(){
 if(portraitBusy||!portraitEnabled||!state?.complete)return;
 const character=structuredClone(state);portraitBusy=true;portraitError='';$('#dossier').innerHTML=dossier();bindDossier();
 try{
  const response=await fetch('/api/portrait',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(character)});
  let result;try{result=await response.json();}catch{throw new Error('Portraits require the local Node server. Start it with npm start.');}
  if(!response.ok)throw new Error(result.error||'Portrait generation failed.');
  character.portrait=result.url;
  if(state?.id===character.id){state.portrait=result.url;saveActive();saveCharacter();}
  else{const candidate=upsert(collection,character);try{writeCollection(candidate);collection=candidate;}catch{toast('Portrait created, but browser storage is full.');}}
  toast('Your portrait is ready.');
 }catch(error){if(state?.id===character.id)portraitError=error.message;toast(error.message);}finally{portraitBusy=false;if(tab==='forge'){if(life?.life.ended)renderForge();else{$('#dossier').innerHTML=dossier();bindDossier();}}if(tab==='collection')renderCollection();}
}
function download(name,value){const blob=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:typeof value==='string'?'text/plain':'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function openCharacter(id){if(busy)return toast('Let the current spin finish first.');const c=collection.find(c=>c.id===id);if(!c)return;state=structuredClone(c);setLife();auto=false;portraitError='';selections={...state.selections,creation:loadDepth()};saveActive();renderForge();setTab('forge');window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});}
function renderCollection(){
 $('#collection').innerHTML=intro('YOUR PERSONAL CHRONICLE','Collection','Every completed character is saved in this browser. Take a backup before moving worlds.')+`<div class="tools-row"><input id="collection-search" aria-label="Search collection" placeholder="Search names and lineages"><select id="collection-sort" aria-label="Sort collection"><option value="new">Newest first</option><option value="combat">Combat effectiveness</option><option value="rarity">Roll-path rarity</option></select><button id="export-all" class="secondary">Export collection</button><button id="import-button" class="secondary">Import backup</button><input type="file" id="import-file" accept="application/json,.json" hidden></div><div id="saved-grid" class="collection-grid"></div>`;
 const update=()=>{
  const term=$('#collection-search').value.toLowerCase(),sort=$('#collection-sort').value;
  const list=collection.filter(c=>(c.name+' '+catalog.races.find(r=>r.id===c.raceId)?.name).toLowerCase().includes(term));
  if(sort==='combat')list.sort((a,b)=>rate(catalog,b).combat-rate(catalog,a).combat);if(sort==='rarity')list.sort((a,b)=>rate(catalog,b).rarityBits-rate(catalog,a).rarityBits);
  $('#saved-grid').innerHTML=list.length?list.map(c=>{const r=rate(catalog,c),race=catalog.races.find(race=>race.id===c.raceId);return `<article class="panel saved-card"><div class="saved-image"><img src="${safePortrait(c.portrait)}" alt="${c.portrait?'Character portrait':'Original guide artwork; no portrait yet'}" loading="lazy"><span class="badge">${c.portrait?'PORTRAIT':'GUIDE ART'} · ${r.tier}</span></div><div class="saved-details"><h2>${esc(c.name)}</h2><p>${esc(race?.name)}</p><div class="saved-rating"><span>Combat <b>${r.combat}</b></span><span>${r.rarityBits.toFixed(1)} rarity bits</span></div><div class="saved-actions"><button class="secondary" data-open="${esc(c.id)}" ${busy?'disabled':''}>View legend</button><button class="quiet" data-delete="${esc(c.id)}">Remove</button></div></div></article>`;}).join(''):`<div class="empty-state"><div class="mini-sigil">✧</div><h2>${collection.length?'No matching legends.':'Your chronicle is unwritten.'}</h2><p>${collection.length?'Try a different name or lineage.':'Complete your first character in the forge. Every finished destiny finds a home here.'}</p><button id="empty-forge" class="primary">Visit the forge</button></div>`;
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openCharacter(b.dataset.open));
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{const removed=collection.find(c=>c.id===b.dataset.delete);if(!confirm(`Remove ${removed?.name??'this character'} from your collection? Export a backup first if you want to keep it.`))return;try{const next=collection.filter(c=>c.id!==b.dataset.delete);writeCollection(next);collection=next;updateCount();update();}catch{toast('Unable to update collection.');}});
  if($('#empty-forge'))$('#empty-forge').onclick=()=>setTab('forge');
  document.querySelectorAll('.saved-image img').forEach(img=>img.onerror=()=>{img.onerror=null;img.src='/public/images/rift-wanderer.png';img.closest('.saved-image').querySelector('.badge').textContent='PORTRAIT UNAVAILABLE · GUIDE ART';});
 };
 $('#collection-search').oninput=update;$('#collection-sort').onchange=update;$('#export-all').onclick=()=>download('fatebound-collection.json',{version:1,characters:collection});
 $('#import-button').onclick=()=>$('#import-file').click();
 $('#import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{
  if(!collectionHealthy)throw new Error('Existing storage needs recovery before importing.');if(file.size>5_000_000)throw new Error('Backup is too large (5 MB maximum).');
  const data=JSON.parse(await file.text());if(data.version!==1||!Array.isArray(data.characters)||data.characters.length>500)throw new Error('Unsupported backup format.');
  let merged=[...collection];const existing=new Set(collection.map(c=>c.id));let updated=0;for(const input of data.characters){const checked=replayCharacter(catalog,input);checked.id=typeof input.id==='string'&&/^[a-z0-9-]{1,60}$/i.test(input.id)?input.id:checked.id;checked.name=typeof input.name==='string'?input.name.slice(0,60):'Unnamed wanderer';if(safePortrait(input.portrait)!=='/public/images/rift-wanderer.png')checked.portrait=input.portrait;restoreLifeRecord(checked,input);if(existing.has(checked.id))updated++;existing.add(checked.id);merged=upsert(merged,checked);}
  const total=data.characters.length;writeCollection(merged);collection=merged;updateCount();update();toast(`Imported ${total} validated character${total===1?'':'s'}${updated?` (${updated} already saved, updated)`:''}.`);
 }catch(error){toast(`Import failed: ${error.message}`);}};update();
}
function renderCodex(){
 $('#codex').innerHTML=intro('TWELVE WORLDS. ONE MULTIVERSE.','Origins',`${catalog.races.length} species, ancestries, clans, and curated hybrids. Each opens a different path.`)+`<div class="tools-row"><input id="codex-search" placeholder="Search a race, clan, or affinity" aria-label="Search origins"><select id="codex-universe" aria-label="Filter universe"><option value="">All universes</option>${catalog.universes.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></div><p class="content-note">Franchise-inspired names meet original character designs. All probability weights and access rules are FATEBOUND balancing choices. Riftborn hybrids and Mythic Realms are original settings.</p><div id="codex-grid" class="catalog-grid"></div>`;
 const update=()=>{const query=$('#codex-search').value.toLowerCase(),universe=$('#codex-universe').value;
  const list=catalog.races.filter(r=>(!universe||r.universe===universe)&&(r.name+' '+r.tags.join(' ')).toLowerCase().includes(query));
  $('#codex-grid').innerHTML=list.map(r=>{const u=catalog.universes.find(u=>u.id===r.universe),pool=catalog.races.filter(x=>x.universe===r.universe).reduce((s,x)=>s+x.weight,0);return `<article class="panel identity-card"><span class="universe">${esc(u.name)}</span><span class="badge">${r.kind.toUpperCase()}</span><h2>${esc(r.name)}</h2><p>${esc(r.appearance)}.</p><div class="tags">${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><p class="hint">${(r.weight/pool*100).toFixed(2)}% within ${esc(u.name)} · ${r.base.potential} base potential</p><button class="secondary" data-origin="${r.id}" ${busy?'disabled':''}>Forge this origin</button></article>`;}).join('')||'<p class="content-note">No matching origins. Try a broader search.</p>';
  document.querySelectorAll('[data-origin]').forEach(b=>b.onclick=()=>{if(busy)return toast('Let the current spin finish first.');selections.race=b.dataset.origin;selections.universe=catalog.races.find(r=>r.id===selections.race).universe;state=null;auto=false;saveActive();renderForge();setTab('forge');window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});});
 };$('#codex-search').oninput=update;$('#codex-universe').onchange=update;update();
}
function renderPaths(){
 $('#paths').innerHTML=intro('POWER MUST BE EARNED','Transformations',`${catalog.forms.length} transformations. Every gate, every parent, every cost laid bare.`)+`<div class="tools-row"><input id="path-search" aria-label="Search transformations" placeholder="Search a transformation or prerequisite"><select id="path-filter" aria-label="Filter transformation paths"><option value="all">All transformation paths</option><option value="character" ${state?.raceId?'':'disabled'}>My character’s bloodlines</option><option value="unlocked" ${state?.raceId?'':'disabled'}>My unlocked forms</option></select></div><p class="content-note">${state?.raceId?`Your current character: ${esc(catalog.races.find(r=>r.id===state.raceId).name)}. `:''}All parent forms must be unlocked. Thresholds use trained base stats. “Dormant” means an eligible awakening was rolled and missed. Forms from the same family do not stack.</p><div id="path-grid" class="path-grid"></div>`;
 const update=()=>{const term=$('#path-search').value.toLowerCase(),filter=$('#path-filter').value;
  // For ancestry view, inspect root gates using max stats and every non-ancestry access tag.
  const list=catalog.forms.filter(f=>(f.name+' '+f.family+' '+explain(f.requires)).toLowerCase().includes(term)).filter(f=>filter==='all'||(filter==='unlocked'?state?.forms.includes(f.id):relatedForm(f)));
  $('#path-grid').innerHTML=list.map(f=>{const status=state?.raceId?formStatus(catalog,state,f):'catalog';return `<article class="panel path ${status==='unlocked'?'unlocked':''}"><div class="path-meta"><span>${esc(f.family.toUpperCase())}</span><span>${status.toUpperCase()} · ${f.chance}%</span></div><h2>${esc(f.name)}</h2><p class="prereq">${esc(explain(f.requires))}</p><div class="parent">${f.parents.length?'Requires: '+f.parents.map(id=>esc(catalog.forms.find(p=>p.id===id)?.name)).join(' + '):'Root awakening'}</div><p>${esc(f.cost)}</p><p class="hint">Bonuses: ${Object.entries(f.bonus).map(([k,v])=>`${esc(k)} ${v>0?'+':''}${v}`).join(' · ')}</p></article>`;}).join('')||'<p class="content-note">No matching awakenings.</p>';
 };$('#path-search').oninput=update;$('#path-filter').onchange=update;update();
}
function relatedForm(f){
 if(!state?.raceId)return false;
 const inherited=new Set(catalog.races.flatMap(r=>r.tags));
 const possible=rule=>!rule.tags||rule.tags.every(t=>!inherited.has(t)||state.tags.includes(t));
 const check=rule=>possible(rule)&&(!rule.all||rule.all.every(check))&&(!rule.any||rule.any.some(check));
 return check(f.requires)&&f.parents.every(id=>relatedForm(catalog.forms.find(p=>p.id===id)));
}
async function init(){
 const response=await fetch('/data/catalog.json');if(!response.ok)throw new Error('The universe catalog could not be loaded.');catalog=await response.json();const errors=[...validateCatalog(catalog),...validateJourney(catalog)];if(errors.length)throw new Error(errors.join('; '));
 try{collection=readCollection().map(input=>{const verified=replayCharacter(catalog,input);verified.id=typeof input.id==='string'?input.id:verified.id;verified.name=typeof input.name==='string'?input.name.slice(0,60):'Unnamed wanderer';verified.createdAt=input.createdAt??verified.createdAt;if(safePortrait(input.portrait)!=='/public/images/rift-wanderer.png')verified.portrait=input.portrait;return restoreLifeRecord(verified,input);});}catch{collection=[];collectionHealthy=false;toast('Stored collection could not be read. It has been left untouched.');}
 try{const active=readActive();if(active){let checked=createCharacter(catalog,active.selections);for(const h of active.history){const w=nextWheel(catalog,checked);if(w?.id!==h.wheelId)throw new Error('Invalid saved spin');checked=applyChoice(catalog,checked,w,h.optionId);}state=restoreLifeRecord({...checked,id:active.id,name:active.name,portrait:safePortrait(active.portrait)==='/public/images/rift-wanderer.png'?undefined:active.portrait},active);setLife();selections={...state.selections,creation:loadDepth()};rng=streamsFor(catalog,state.selections,state.history);}}catch{toast('Saved spin could not be restored. Your collection is still available.');}
 try{const config=await fetch('/api/config');if(config.ok){const data=await config.json();portraitEnabled=data.portraitsEnabled;aiCommentaryAvailable=!!data.commentaryEnabled;abilitiesEnabled=!!data.abilitiesEnabled;}}catch{}
 try{commentaryLibrary=await loadCommentaryLibrary();}catch(error){console.warn('Commentary unavailable:',error.message);}
 mountCommentarySettings();
 await reactions.load();
 $('#loading').hidden=true;renderForge();updateCount();setTab('forge');
 for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>setTab(b.dataset.tab);
 $('.brand').onclick=()=>setTab('forge');$('#rules-button').onclick=()=>$('#rules-dialog').showModal();$('#footer-rules').onclick=()=>$('#rules-dialog').showModal();$('#rules-dialog .close').onclick=()=>$('#rules-dialog').close();
}
init().catch(error=>{$('#loading').textContent=`The forge could not open: ${error.message} Start the local server with npm start, then reload.`;$('#loading').classList.add('error');});
