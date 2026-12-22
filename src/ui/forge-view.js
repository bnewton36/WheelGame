import {activeForms,rate,formatOdds,matches,profileSummary} from './engine.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=value=>value.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase());
export const forgeSigil='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 5v19l16 10M24 24 8 34" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

export function currentCharacter(catalog,state){
 const race=catalog.races.find(r=>r.id===state?.raceId);if(!race)return '';
 const rating=rate(catalog,state);
 const profile=profileSummary(catalog,state).filter(p=>p.group!=='attribute');
 return `<details class="current-character"><summary>Character so far <strong>${esc(race.name)}</strong></summary><div class="live-stats"><span>Physical <b>${rating.raw}</b></span><span>Combat <b>${rating.combat}</b></span><span>Potential <b>${rating.potential}</b></span></div><p>${state.abilities.length} disciplines & equipment · ${state.forms.length} transformations</p>${profile.length?`<ul class="live-profile" aria-label="Profile so far">${profile.slice(-6).map(p=>`<li><small>${esc(p.label)}</small>${esc(profileValue(p))}</li>`).join('')}</ul>`:''}</details>`;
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
 const labels=new Map([...catalog.affinities.map(a=>[a.id,a.name]),...Object.entries(catalog.rules.tagLabels??{})]);
 for(const w of catalog.wheels)for(const o of w.options)for(const tag of o.tags??[])if(!labels.has(tag))labels.set(tag,w.slot?o.name:title(tag));
 const stat=k=>catalog.rules.statLabels?.[k]??title(k);
 const describe=(rule={})=>[
  ...(rule.tags??[]).map(t=>labels.get(t)??title(t)),
  ...Object.entries(rule.min??{}).map(([k,v])=>`${stat(k)} ${state.stats[k]} ≥ ${v}`),
  ...Object.entries(rule.max??{}).map(([k,v])=>`${stat(k)} ${state.stats[k]} ≤ ${v}`),
  ...(rule.forms?[`${state.forms.length} transformation${state.forms.length===1?'':'s'} awakened`]:[]),
  ...(rule.all??[]).flatMap(describe),
  ...(rule.any?[rule.any.find(r=>matches(r,state))].filter(Boolean).flatMap(describe):[]),
  ...(rule.not?[`No ${describe(rule.not).join(' + ')}`]:[])
 ];
 if(wheel.since>1){
  if(wheel.gift)return wheel.note;
  const gates=describe(wheel.requires),shifts=wheel.options.flatMap(o=>(o.weightIf??[]).filter(x=>matches(x.when,state)).map(x=>`${describe(x.when).join(' + ')} makes ${o.name} ${x.times}× as likely`));
  const base=gates.length?`Available because: ${gates.join(' · ')}.`:wheel.note||'Every character rolls this.';
  return shifts.length?`${base} Your traits shift the odds: ${shifts.slice(0,3).join('; ')}${shifts.length>3?`; and ${shifts.length-3} more`:''}.`:base;
 }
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
 const profile=new Map(profileSummary(catalog,state).map(p=>[p.slot,p]));
 const abilityRows=list=>list.map(({wheel,option})=>`<li><div><strong>${esc(option.name)}</strong><span>${esc(wheel.name)}</span></div>${option.description?`<p>${esc(option.description)}</p>`:''}</li>`).join('');
 return `<div class="character-layout">

  <div class="character-sheet"><div class="character-introduction"><header class="character-identity"><div class="character-origin"><span>${esc(universe.name)}</span><span>${esc(race.kind)}</span>${profile.has('subrace')?`<span>${esc(profile.get('subrace').value)}</span>`:''}${profile.has('kingdom')?`<span>${esc(profile.get('kingdom').value)}</span>`:''}</div><h2 id="character-heading" tabindex="-1">${esc(race.name)}</h2><p>${esc(race.appearance)}.</p><div class="tags">${catalog.affinities.filter(a=>state.tags.includes(a.id)).map(a=>`<span class="tag">${esc(a.name)}</span>`).join('')}</div></header>
   <div class="character-naming"><label for="character-name">Name your character</label><input id="character-name" maxlength="60" value="${esc(state.name==='Unnamed wanderer'?'':state.name)}" placeholder="Unnamed wanderer" aria-describedby="name-status"><span id="name-status" role="status">${saved?'Saved in your collection in this browser.':'Browser save unavailable. Export a copy to keep this character.'}</span></div>
   </div><div class="ratings final-ratings"><div class="metric"><small>Physical might</small><strong>${rating.raw}<em> / 100</em></strong><span>Strength & durability</span></div><div class="metric"><small>Combat effectiveness</small><strong>${rating.combat}<em> / 100</em></strong><span class="grade">Grade ${rating.tier}</span></div><div class="metric"><small>Potential</small><strong>${rating.potential}<em> / 100</em></strong><span>Capacity to grow</span></div><div class="metric rarity"><small>Roll-path rarity</small><strong>${esc(formatOdds(rating.oddsLog10))}</strong><span>${rating.rarityBits.toFixed(1)} bits · exact roll sequence</span></div></div>
   <div class="rating-context"><p>Rarity describes your roll sequence; it does not increase combat strength.</p><button type="button" class="quiet" data-rules>How ratings work</button></div>
   <div class="character-actions"><button id="export-character" class="primary">Export character</button><button id="view-collection" class="secondary">View collection</button></div>
   <div class="character-details"><section><h3>Techniques & disciplines <span>${techniques.length}</span></h3><ul class="earned-list">${abilityRows(techniques)}</ul></section>
    <div><section><h3>Transformations <span>${forms.length}</span></h3>${forms.length?`<ul class="earned-list">${forms.map(f=>`<li><div><strong>${esc(f.name)}</strong><span>${active.has(f.id)?'Active for rating':'Unlocked'}</span></div><p>${esc(f.cost)}</p></li>`).join('')}</ul>`:'<p class="empty-awakening">No transformation awakened on this path. These ratings reflect your earned base abilities.</p>'}</section><section><h3>Equipment</h3><ul class="earned-list">${abilityRows(equipment)}</ul></section></div>
   </div>
   ${profile.size?profileSheet(catalog,state,profile,rating):''}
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

const PROFILE_GROUPS=[['Origin',['subrace','kingdom','age','height','background']],['Identity',['personality','alignment','status','occupation','motivation']],
 ['Combat',['fightingStyle','weapon','sidearm','mastery','experience']],['Abilities',['powerLevel','powerMastery','giftEligibility','giftCount','passive','ultimate']],['Limitations',['weakness','flaw','fear','curse','drawback','formLimit']]];
const ATTRIBUTE_GROUPS=[['Physical',['power','speed','durability','endurance','agility','reflexes','skill']],['Mental',['iq','battleIq','wisdom','resistance','potential']]];
export const profileValue=p=>p.number!==undefined?`${p.value} · ${p.number.toLocaleString('en-US')} ${p.unit??''}`.trim():p.value;
// The ruleset 2 profile: rolled traits by group, then attribute bars (final values, including transformations).
function profileSheet(catalog,state,profile,rating){
 const label=k=>catalog.rules.statLabels?.[k]??title(k);
 const rows=slots=>slots.filter(s=>profile.has(s)).map(s=>{const p=profile.get(s);return `<div><dt>${esc(p.label)}</dt><dd>${esc(profileValue(p))}${p.description?`<span>${esc(p.description)}</span>`:''}</dd></div>`;}).join('');
 const bar=k=>{const v=Math.round(rating.stats[k]??0),band=profile.get(k);return `<li><span class="attr-name">${esc(label(k))}</span><span class="attr-bar" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></span><b>${v}</b>${band?`<small>${esc(band.value)}</small>`:''}</li>`;};
 return `<section class="profile-sheet" aria-labelledby="profile-heading"><h3 id="profile-heading">Character profile</h3>
  <div class="attribute-groups">${ATTRIBUTE_GROUPS.map(([name,keys])=>`<div><h4>${name}</h4><ul class="attribute-list">${keys.map(bar).join('')}</ul></div>`).join('')}</div>
  <div class="profile-groups">${PROFILE_GROUPS.map(([name,slots])=>{const body=rows(slots);return body?`<div class="profile-group"><h4>${name}</h4><dl>${body}</dl></div>`:'';}).join('')}</div></section>`;
}
