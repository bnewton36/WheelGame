import {activeForms,rate,formatOdds,matches} from './engine.js';
import {wheelColors} from './wheel.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=value=>value.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase());
export const forgeSigil='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 5v19l16 10M24 24 8 34" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

export function currentCharacter(catalog,state){
 const race=catalog.races.find(r=>r.id===state?.raceId);if(!race)return '';
 const rating=rate(catalog,state);
 return `<details class="current-character"><summary>Character so far <strong>${esc(race.name)}</strong></summary><div class="live-stats"><span>Power <b>${rating.raw}</b></span><span>Combat <b>${rating.combat}</b></span><span>Potential <b>${rating.potential}</b></span></div><p>${state.abilities.length} disciplines & equipment · ${state.forms.length} transformations</p></details>`;
}

export function activeForge(catalog,state,{wheel,previewWheel,selections,busy,auto}){
 const pool=wheel??previewWheel,options=pool.options,total=options.reduce((n,o)=>n+o.weight,0);
 const displayedUniverse=state?.universeId??selections.universe,displayedRace=state?.raceId??selections.race;
 const universes=catalog.universes.map(u=>`<option value="${u.id}" ${displayedUniverse===u.id?'selected':''}>${esc(u.name)}</option>`).join('');
 const races=catalog.races.filter(r=>!displayedUniverse||r.universe===displayedUniverse).map(r=>`<option value="${r.id}" ${displayedRace===r.id?'selected':''}>${esc(r.name)}</option>`).join('');
 const phase=pool.form?3:['universe','identity','convergence'].includes(pool.id)?0:['aptitude','training','catalyst'].includes(pool.id)?1:2;
 const labels=['Origin','Training','Powers','Awakenings'];
 const heading=pool.id==='universe'?'Roll your universe':pool.id==='identity'?'Roll your origin':pool.id==='convergence'?'Roll your affinity':pool.name;
 const last=state?.history.at(-1);
 return `<div class="forge-toolbar"><div class="forge-heading"><h1>Character generator</h1><span class="catalog-summary">${catalog.races.length} origins · ${catalog.universes.length} worlds</span></div><button type="button" class="quiet" data-rules>How it works</button></div>
 <div class="settings"><div class="setting-field"><label for="universe-select">Universe</label><select id="universe-select" ${state?'disabled':''}><option value="">Random universe</option>${universes}</select></div><div class="setting-field"><label for="race-select">Race or lineage</label><select id="race-select" ${state?'disabled':''}><option value="">Random origin</option>${races}</select></div><div class="setting-field seed-field"><label for="seed-input">Seed <span>optional</span></label><input id="seed-input" maxlength="80" placeholder="Replay the same rolls" value="${esc(selections.seed)}" ${state?'disabled':''}></div>${state?`<div class="run-settings"><p>Origin settings are fixed for this run.</p><button id="restart-run" class="quiet" ${busy?'disabled':''}>Start over</button></div>`:'<p class="settings-note">Leave these random, or choose your starting point. Chosen origins don’t add rarity.</p>'}</div>
 <div class="play-layout"><section class="stage" aria-label="Character wheel" aria-busy="${busy}"><ol class="roll-phases" aria-label="Generation stages">${labels.map((label,index)=>`<li ${phase===index?'aria-current="step"':''} class="${phase>index?'finished':''}">${label}</li>`).join('')}</ol><div class="wheel-heading"><h2 id="wheel-title">${esc(heading)}</h2><span>${options.length} ${options.length===1?'outcome':'outcomes'}</span></div>
 <div class="wheel-wrap"><div class="wheel-pointer" aria-hidden="true"></div><canvas id="wheel-canvas" width="800" height="800" aria-label="Weighted wheel; all outcomes and exact chances are listed alongside" role="img"></canvas><div class="wheel-center">${forgeSigil}<span>${esc(labels[phase])}</span></div></div>
 <div class="stage-actions"><button id="spin" class="primary" aria-disabled="${busy}">${busy?'Spinning…':'Spin the wheel'}</button><button id="auto" class="secondary">${auto?'Pause after spin':'Auto forge'}</button></div><p class="spin-note">${busy?'Drawing from the eligible outcomes.':state?`${state.history.length} rolls recorded. Your progress is saved automatically.`:'Spin one step at a time, or generate the whole character.'}</p></section>
 <aside class="wheel-info"><div class="result-strip ${last?'has-result':''}" aria-live="polite"><div>${last?'<small>Last roll</small>':''}<strong>${esc(last?.name??'Your character starts here.')}</strong></div>${last?`<span class="result-odds">${last.pinned?'Chosen':`${(last.probability*100).toFixed(2)}% chance`}</span>`:'<p>The wheel chooses your world first, then your origin and powers.</p>'}</div>
 <section class="wheel-pool" aria-label="Eligible outcomes"><div class="pool-heading"><h3>On this wheel</h3><span>Chance</span></div><ul>${options.map((o,index)=>`<li><span class="outcome-name"><span class="outcome-color" style="background:${wheelColors[index%wheelColors.length]}" aria-hidden="true"></span>${esc(o.name)}</span><span>${(100*o.weight/total).toFixed(2)}%</span></li>`).join('')}</ul></section>
 <p class="eligibility-note">${esc(eligibilityNote(catalog,state,wheel))}</p><div id="dossier">${currentCharacter(catalog,state)}</div></aside></div>${state?.history.length?`<section class="journal"><details><summary>Roll history <span>${state.history.length} rolls</span></summary><ol>${state.history.map(h=>`<li><small>${esc(h.wheelName)}</small><strong>${esc(h.name)}</strong><span>${h.pinned?'Chosen':`${(h.probability*100).toFixed(3)}%`}</span></li>`).join('')}</ol></details></section>`:'<section class="journal" hidden><ol></ol></section>'}`;
}

// Explain the actual satisfied branch, rather than exposing internal tag identifiers.
export function eligibilityNote(catalog,state,wheel){
 if(!wheel)return 'Choose an origin or leave it to fate. Every completed character is saved to your collection.';
 const u=catalog.universes.find(u=>u.id===state.universeId);
 if(wheel.id==='universe')return wheel.pinned?'Your chosen universe is fixed. Pinned choices do not increase rarity.':'Your first roll chooses the world your character comes from.';
 if(wheel.id==='identity')return wheel.pinned?'Your chosen lineage is fixed. Its ancestry will determine the paths ahead.':`Available because your universe is ${u.name}. This pool contains its species and lineages.`;
 if(wheel.id==='convergence')return 'Every origin can cross worlds: an 8% chance adds a foreign affinity without changing your ancestry.';
 if(['aptitude','training','catalyst'].includes(wheel.id))return 'Every character rolls these foundations. Your results determine which powers and awakenings become possible.';
 if(wheel.id==='equipment')return 'Every character carries one relic from their crossing.';
 const labels=new Map(catalog.affinities.map(a=>[a.id,a.name]));
 for(const w of catalog.wheels)for(const o of w.options)for(const tag of o.tags??[])if(!labels.has(tag))labels.set(tag,title(tag));
 const describe=(rule={})=>[
  ...(rule.tags??[]).map(t=>labels.get(t)??title(t)),
  ...Object.entries(rule.min??{}).map(([k,v])=>`${title(k)} ${state.stats[k]} ≥ ${v}`),
  ...(rule.all??[]).flatMap(describe),
  ...(rule.any?[rule.any.find(r=>matches(r,state))].filter(Boolean).flatMap(describe):[]),
  ...(rule.not?[`No ${describe(rule.not).join(' + ')}`]:[])
 ];
 const gates=describe(wheel.form?.requires??wheel.requires);
 if(wheel.form)gates.unshift(...wheel.form.parents.map(id=>`${catalog.forms.find(f=>f.id===id).name} unlocked`));
 return gates.length?`Available because: ${gates.join(' · ')}.`:'This discipline is available to every character.';
}

export function completedDossier(catalog,state,{portraitUrl,portraitEnabled,portraitBusy,portraitError,saved}){
 const race=catalog.races.find(r=>r.id===state.raceId),universe=catalog.universes.find(u=>u.id===race.universe);
 const rating=rate(catalog,state),active=new Set(activeForms(catalog,state).map(f=>f.id));
 const abilities=state.abilities.map(a=>({wheel:catalog.wheels.find(w=>w.id===a.wheelId),...a})).map(a=>({...a,option:a.wheel.options.find(o=>o.id===a.optionId)}));
 const techniques=abilities.filter(a=>a.wheelId!=='equipment'),equipment=abilities.filter(a=>a.wheelId==='equipment');
 const forms=catalog.forms.filter(f=>state.forms.includes(f.id));
 const abilityRows=list=>list.map(({wheel,option})=>`<li><div><strong>${esc(option.name)}</strong><span>${esc(wheel.name)}</span></div>${option.description?`<p>${esc(option.description)}</p>`:''}</li>`).join('');
 return `<div class="character-layout">

  <div class="character-sheet"><div class="character-introduction"><header class="character-identity"><div class="character-origin"><span>${esc(universe.name)}</span><span>${esc(race.kind)}</span></div><h2 id="character-heading" tabindex="-1">${esc(race.name)}</h2><p>${esc(race.appearance)}.</p><div class="tags">${catalog.affinities.filter(a=>state.tags.includes(a.id)).map(a=>`<span class="tag">${esc(a.name)}</span>`).join('')}</div></header>
   <div class="character-naming"><label for="character-name">Name your character</label><input id="character-name" maxlength="60" value="${esc(state.name==='Unnamed wanderer'?'':state.name)}" placeholder="Unnamed wanderer" aria-describedby="name-status"><span id="name-status" role="status">${saved?'Saved in your collection in this browser.':'Browser save unavailable. Export a copy to keep this character.'}</span></div>
   </div><div class="ratings final-ratings"><div class="metric"><small>Raw power</small><strong>${rating.raw}<em> / 100</em></strong><span>Output & durability</span></div><div class="metric"><small>Combat effectiveness</small><strong>${rating.combat}<em> / 100</em></strong><span class="grade">Grade ${rating.tier}</span></div><div class="metric"><small>Potential</small><strong>${rating.potential}<em> / 100</em></strong><span>Capacity to grow</span></div><div class="metric rarity"><small>Roll-path rarity</small><strong>${esc(formatOdds(rating.oddsLog10))}</strong><span>${rating.rarityBits.toFixed(1)} bits · exact roll sequence</span></div></div>
   <div class="rating-context"><p>Rarity describes your roll sequence; it does not increase combat strength.</p><button type="button" class="quiet" data-rules>How ratings work</button></div>
   <div class="character-actions"><button id="export-character" class="primary">Export character</button><button id="view-collection" class="secondary">View collection</button></div>
   <div class="character-details"><section><h3>Techniques & disciplines <span>${techniques.length}</span></h3><ul class="earned-list">${abilityRows(techniques)}</ul></section>
    <div><section><h3>Transformations <span>${forms.length}</span></h3>${forms.length?`<ul class="earned-list">${forms.map(f=>`<li><div><strong>${esc(f.name)}</strong><span>${active.has(f.id)?'Active for rating':'Unlocked'}</span></div><p>${esc(f.cost)}</p></li>`).join('')}</ul>`:'<p class="empty-awakening">No transformation awakened on this path. These ratings reflect your earned base abilities.</p>'}</section><section><h3>Equipment</h3><ul class="earned-list">${abilityRows(equipment)}</ul></section></div>
   </div>
  </div>
  <aside class="character-art">${state.portrait?`<div class="portrait"><img src="${esc(portraitUrl)}" alt="AI portrait of this rolled character"><span class="portrait-label">Generated character portrait</span></div>`:''}
   <div class="portrait-workspace"><h3>Character portrait</h3><p>${state.portrait?'Generated from this character’s anatomy, powers and equipment.':'Create an original portrait from this character’s rolled traits and equipment.'}</p>
    <div class="dossier-buttons"><button id="portrait-button" class="${portraitEnabled?'primary':'secondary'}" ${!portraitEnabled||portraitBusy?'disabled':''} aria-describedby="portrait-service">${portraitBusy?'Generating portrait…':!portraitEnabled?'AI portraits unavailable':state.portrait?'Load generated portrait':'Generate AI portrait'}</button><button id="prompt-button" class="secondary">Copy portrait prompt</button></div>
    <p id="portrait-service">${portraitEnabled?'Uses the configured image service; API charges may apply.':'An image service is not connected. You can still copy the complete character prompt.'}</p>
    ${!portraitEnabled?'<details class="portrait-setup"><summary>How to enable portraits</summary><p>Set OPENAI_API_KEY in the local server environment and restart the server. Your saved characters will stay available.</p></details>':''}
    <p id="portrait-error" class="error" role="alert" ${portraitError?'':'hidden'}>${esc(portraitError)}</p>
   </div>
  </aside>
 </div>`;
}
