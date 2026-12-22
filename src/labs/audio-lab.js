// Developer-only audio playground. Uses the game's own audio engine, director, wheel renderer and
// spin; outcomes are synthetic and nothing touches characters, collections or the game RNG.
import {createAudioSystem,LAYERS,RARITIES,EVENTS} from '../audio/index.js';
import {mountAudioSettings} from '../audio/settings-ui.js';
import {rarityIndex} from '../audio/registry.js';
import {WheelRenderer} from '../wheel/wheel-renderer.js';
import {TAU} from '../wheel/wheel-geometry.js';
import {RARITY_FX} from '../wheel/wheel-fx-registry.js';
import {spinTo} from '../wheel/wheel-spin.js';

const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sim=$('#sim');

// A wheel holding every rarity, laid out from the pointer like the game's wheels.
const LAYOUT=[['common',56],['uncommon',34],['rare',22],['common',44],['epic',16],['legendary',12],['common',40],['mythic',8],['divine',6],['common',38],['multiversal',5],['outerversal',4],['uncommon',28],['boundless',3],['common',48]];
function buildSegments(){
 const total=LAYOUT.reduce((n,[,d])=>n+d,0);let start=-Math.PI/2;
 return LAYOUT.map(([rarity,deg],index)=>{const arc=deg/total*TAU,s={option:{id:`seg-${index}`,name:`${RARITY_FX[rarity].label} ${index}`},index,probability:deg/total,start,end:start+arc,mid:start+arc/2,arc,rarity,color:rarity==='common'?['#3a3d48','#2e3039','#444754'][index%3]:RARITY_FX[rarity].color};start+=arc;return s;});
}
const segments=buildSegments();
const first=r=>segments.find(s=>s.rarity===r).option.id;
// Common segment whose neighbour on the approach side is far rarer: a near miss.
const nearMissSeg=()=>segments.find((s,i)=>s.rarity==='common'&&rarityIndex(segments[(i+1)%segments.length].rarity)>=4)?.option.id??first('common');

const BASE={rolls:6,pinned:0,rare:0,bad:0,badStreak:0,rareStreak:0,combatGain:2,recovery:0,newContradiction:0,awakened:0,probability:.2,combat:52};
let streak=0;
const SCENARIOS={
 'Good roll':()=>({segment:first('uncommon'),context:{...BASE,combatGain:4}}),
 'Big upgrade':()=>({segment:first('common'),context:{...BASE,combatGain:12}}),
 'Comeback':()=>({segment:first('uncommon'),context:{...BASE,recovery:1,combatGain:9}}),
 'Bad roll':()=>({segment:first('common'),context:{...BASE,bad:1,badStreak:1,combatGain:-3}}),
 'Rare but terrible':()=>({segment:first('epic'),context:{...BASE,rare:1,bad:1,badStreak:1,probability:.03}}),
 'Near miss':()=>({segment:nearMissSeg(),context:{...BASE}}),
 'Contradiction':()=>({segment:first('common'),context:{...BASE,newContradiction:1}}),
 'Rare':()=>({segment:first('rare'),context:{...BASE,rare:1,rareStreak:1,probability:.05}}),
 'Legendary':()=>({segment:first('legendary'),context:{...BASE,rare:1,probability:.015}}),
 'Mythic':()=>({segment:first('mythic'),context:{...BASE,rare:1,probability:.008}}),
 'Outerversal':()=>({segment:first('outerversal'),context:{...BASE,rare:1,probability:.0008}}),
 'Boundless':()=>({segment:first('boundless'),context:{...BASE,rare:1,probability:.0001}})
};

let audio=null,renderer=null,busy=false,selected=null;
function rebuild(){const rotation=renderer?.rotation??0;renderer?.destroy();const fx=sim.elements.effects.value;
 renderer=new WheelRenderer($('#wheel-canvas'),$('#wheel-aura'),[],{segments,rotation,settings:{quality:'high',internal:fx!=='none',external:fx!=='none'},vfx:fx==='webgl'});}

function setScenario(name){const s=SCENARIOS[name]();sim.elements.segment.value=s.segment;sim.elements.context.value=JSON.stringify(s.context,null,1);
 for(const b of document.querySelectorAll('[data-scenario]'))b.setAttribute('aria-pressed',String(b.dataset.scenario===name));}

async function spin(){
 if(busy||!audio)return;audio.unlock();let context;
 try{context=JSON.parse(sim.elements.context.value);}catch{$('#lab-status').textContent='Context JSON is invalid.';return;}
 busy=true;const id=sim.elements.segment.value,duration=Number(sim.elements.duration.value),eggs=sim.elements.eggs.checked;
 audio.engine.random=eggs?()=>0:Math.random;audio.director.random=eggs?()=>0:Math.random;
 let plan;
 try{
  await spinTo(renderer,id,{duration,onStart:()=>{plan=audio.spinStart({segments:renderer.segments,optionId:id,duration,context,forceProfile:sim.elements.profile.value||undefined});$('#lab-status').textContent=plan?`Spinning · ${plan.profile??'no profile'}`:'Audio is not enabled yet. Click once anywhere, then spin.';},onBoundary:sim.elements.ticks.checked?speed=>audio.boundary(speed):undefined});
  const landedAt=audio.engine.now;audio.landed();renderer.burst(id);
  const s=renderer.segments.find(s=>s.option.id===id);
  $('#lab-status').textContent=`Landed · ${RARITY_FX[s.rarity].label} · profile ${plan?.profile??'none'}`;
  if(plan){$('[data-sync]').textContent=`Impact triggered at the rendered stop. The stop was ${((landedAt-plan.estimatedLandingAt)*1000).toFixed(1)} ms after the estimate; follow-up cues use the actual landing.`;showPlan(plan);}
 }finally{busy=false;}
}
function showPlan(plan){
 const render=()=>{$('[data-steps]').innerHTML=plan.steps.map(s=>`<li><b>${s.time>=0?'+':''}${s.time.toFixed(2)} s</b> ${s.event?esc(s.event)+(s.sync?' (hit-synced)':''):s.duck?`duck ${esc(s.duck.layers.join(', '))} to ${s.duck.to}`:`silence ${s.silence.hold}s`} ${s.asset?`→ <code>${esc(s.asset)}</code>`:s.skipped?`<em>${esc(s.skipped)}</em>`:s.event?'<em>pending</em>':''}</li>`).join('');
  $('[data-trace]').innerHTML=plan.trace.map(t=>`<li>${t.reason?'':'<b>✓</b> '}<code>${esc(t.id)}</code> (${t.priority}) ${t.reason?`· ${esc(t.reason)}`:'· chosen'}</li>`).join('')||'<li>Profile forced.</li>';};
 render();setTimeout(render,600);setTimeout(render,4200);
}

function libraryRows(){
 const q=$('[name=q]').value.trim().toLowerCase(),layer=$('[name=f-layer]').value,event=$('[name=f-event]').value,sentiment=$('[name=f-sentiment]').value,kind=$('[name=f-kind]').value;
 const rows=audio.engine.registry.assets.filter(a=>(!layer||a.layer===layer)&&(!event||a.events.includes(event))&&(!sentiment||a.sentiment===sentiment)&&(!kind||kind==='egg'&&a.easterEgg||kind==='clip'&&a.source||kind==='synth'&&a.synth)&&(!q||[a.id,a.label,a.notes,...a.events].join(' ').toLowerCase().includes(q)));
 $('[data-count]').textContent=`${rows.length} of ${audio.engine.registry.assets.length} sounds`;
 $('[data-rows]').innerHTML=rows.map(a=>`<tr data-id="${a.id}" aria-selected="${a.id===selected}"><td><button type="button" class="quiet" data-play="${a.id}" aria-label="Play ${esc(a.label)}">▶</button></td><td><b>${esc(a.label)}</b><br><code>${a.id}</code>${a.easterEgg?` <span class="audio-egg">egg ${(a.easterEgg.chance*100).toFixed(1)}%</span>`:''}${a.when?' <span class="audio-egg">rule</span>':''}</td><td>${a.layer}</td><td>${a.events.join('<br>')}</td><td>${a.sentiment}</td><td>${a.rarity[0]}–${a.rarity[1]}</td><td>${Number.isFinite(a.loudness)?`${a.loudness} LUFS`:'—'}</td><td>${a.weight}</td><td>${a.cooldown}s</td><td>${a.priority}</td><td>${a.loop?'loop':a.duration.toFixed(2)+'s'}</td><td>${esc(a.license?.name)}</td></tr>`).join('');
}
function select(id){selected=id;const a=audio.engine.assets.get(id),o=audio.engine.overrides.get(id)??{};$('[data-editor]').hidden=false;$('[data-editor-title]').textContent=`${a.label} · ${a.id}`;
 for(const k of ['volume','delay','rate']){const v=o[k]??(k==='rate'?1:a[k]);$(`[name=ov-${k}]`).value=v;$(`[data-out=ov-${k}]`).textContent=k==='delay'?`${v}s`:`×${v}`;}
 for(const tr of document.querySelectorAll('[data-rows] tr'))tr.setAttribute('aria-selected',String(tr.dataset.id===id));}

const statsText=()=>{const s=audio.stats;return `ready     ${s.ready}\nvoices    ${s.voices}\nplayed    ${LAYERS.map(l=>`${l} ${s.played[l]}`).join(' · ')}\ndropped   ${s.dropped} (voice limit) · stolen ${s.stolen} · no eligible ${s.cooldown}\nbuffers   ${s.buffers.map(b=>`${b.file.split('/').pop()} ${b.loaded?(b.bytes/1048576).toFixed(1)+' MB':'loading'}${b.pinned?' (preloaded)':''}`).join(', ')||'none'}\nresident  ${(s.bytes/1048576).toFixed(1)} MB\n\nrecent\n${s.log.slice(-10).reverse().map(l=>`${l.at.toFixed(2).padStart(7)}  ${l.layer.padEnd(8)} ${l.id}${l.skip?` (from +${l.skip}s)`:''}`).join('\n')}`;};

async function init(){
 audio=await createAudioSystem();if(!audio){$('#lab-status').textContent='Audio is unavailable: no Web Audio, or the registry failed validation (see the console).';return;}
 window.audioLab={audio,get renderer(){return renderer;},segments,spin,setScenario};
 mountAudioSettings(audio,{panel:$('[data-audio-mixer]')});
 rebuild();
 sim.elements.segment.append(...segments.map(s=>new Option(`${s.option.name} · ${(s.arc*180/Math.PI).toFixed(1)}°`,s.option.id)));
 sim.elements.profile.append(...[...audio.engine.director.profiles].sort((a,b)=>b.priority-a.priority).map(p=>new Option(`${p.label} (${p.id})`,p.id)));
 $('.audio-scenarios').innerHTML=Object.keys(SCENARIOS).map(n=>`<button type="button" class="secondary" data-scenario="${n}" aria-pressed="false">${n}</button>`).join('');
 for(const b of document.querySelectorAll('[data-scenario]'))b.onclick=()=>{setScenario(b.dataset.scenario);spin();};
 setScenario('Good roll');
 $('[data-fail]').onclick=()=>{streak++;$('[data-fail-count]').textContent=`(streak ${streak})`;sim.elements.segment.value=first('common');sim.elements.context.value=JSON.stringify({...BASE,bad:1,badStreak:streak,badCount:streak,combatGain:-2},null,1);spin();};
 $('[data-reset-streak]').onclick=()=>{streak=0;$('[data-fail-count]').textContent='(streak 0)';};
 $('[data-spin]').onclick=spin;$('[data-stop]').onclick=()=>{audio.cancel();audio.engine.stopAll();};
 const out=()=>{$('[data-out=duration]').textContent=`${sim.elements.duration.value} ms`;};out();sim.elements.duration.oninput=out;
 sim.elements.effects.onchange=rebuild;sim.addEventListener('submit',e=>e.preventDefault());
 // Layered combinations
 const events=[...new Set([...EVENTS,...audio.engine.registry.assets.flatMap(a=>a.events)])].filter(e=>!['wheel.spin','energy.ambience','music.bed'].includes(e));
 $('[data-events]').innerHTML=events.map(e=>`<label class="audio-check"><input type="checkbox" value="${e}" ${['impact.big','anime.release','meme.hype'].includes(e)?'checked':''}> ${e}</label>`).join('');
 $('[name=layer-rarity]').append(...RARITIES.map(r=>new Option(RARITY_FX[r].label,r)));$('[name=layer-rarity]').value='legendary';
 $('[data-layered]').onclick=()=>{audio.unlock();const rarity=rarityIndex($('[name=layer-rarity]').value),stagger=$('[name=stagger]').checked,now=audio.engine.now;
  [...document.querySelectorAll('[data-events] input:checked')].forEach((c,i)=>audio.engine.trigger(c.value,{rarity,when:now+.05+(stagger?i*.15:0),context:{bad:0}}));};
 // Easter eggs
 const eggs=audio.engine.registry.assets.filter(a=>a.easterEgg),eggProfiles=audio.engine.director.profiles.filter(p=>p.easterEgg);
 $('[data-eggs]').innerHTML=eggs.map(a=>`<button type="button" class="secondary" data-play="${a.id}">${esc(a.label)} <span class="audio-note">${(a.easterEgg.chance*100).toFixed(1)}%</span></button>`).join('')+eggProfiles.map(p=>`<button type="button" class="secondary" data-egg-profile="${p.id}">${esc(p.label.replace('Easter egg: ',''))} <span class="audio-note">${(p.chance*100).toFixed(1)}%</span></button>`).join('');
 for(const b of document.querySelectorAll('[data-egg-profile]'))b.onclick=()=>{setScenario('Good roll');sim.elements.segment.value=first('common');sim.elements.profile.value=b.dataset.eggProfile;spin().finally(()=>{sim.elements.profile.value='';});};
 // Library
 for(const [name,values] of [['f-layer',LAYERS],['f-event',[...new Set(audio.engine.registry.assets.flatMap(a=>a.events))].sort()],['f-sentiment',['positive','negative','neutral','comedic']]])$(`[name=${name}]`).append(...values.map(v=>new Option(v,v)));
 for(const el of document.querySelectorAll('.audio-filters input,.audio-filters select'))el.oninput=libraryRows;
 libraryRows();
 document.addEventListener('click',e=>{const play=e.target.closest('[data-play]');if(play){audio.unlock();audio.engine.preview(play.dataset.play);if(play.closest('[data-rows]'))select(play.dataset.play);return;}
  const row=e.target.closest('[data-rows] tr');if(row)select(row.dataset.id);});
 for(const k of ['volume','delay','rate'])$(`[name=ov-${k}]`).oninput=e=>{const v=Number(e.target.value),o={...audio.engine.overrides.get(selected),[k]:v};audio.engine.overrides.set(selected,o);$(`[data-out=ov-${k}]`).textContent=k==='delay'?`${v}s`:`×${v}`;};
 $('[data-ov-play]').onclick=()=>{audio.unlock();audio.engine.preview(selected,{when:audio.engine.now});};
 $('[data-ov-reset]').onclick=()=>{audio.engine.overrides.delete(selected);select(selected);};
 $('[data-ov-copy]').onclick=async()=>{const json=JSON.stringify(Object.fromEntries(audio.engine.overrides),null,1),box=$('[data-ov-json]');box.hidden=false;box.value=json;try{await navigator.clipboard.writeText(json);}catch{}};
 setInterval(()=>{$('[data-stats]').textContent=statsText();},300);
 document.addEventListener('pointerdown',()=>{if(audio.engine.ready&&$('#lab-status').textContent.startsWith('Click'))$('#lab-status').textContent='Audio enabled. Pick a scenario.';},{once:false});
}
init();
