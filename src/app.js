import {createCharacter,nextWheel,roll,seededRandom,random,rate,formatOdds,formStatus,explain,portraitPrompt,validateCatalog,activeForms,replayCharacter,applyChoice} from './engine.js';
import {readCollection,writeCollection,readActive,writeActive,upsert} from './storage.js';
import {completedDossier,activeForge,currentCharacter} from './forge-view.js';
import {paintWheel} from './wheel.js';
import {ReactionPlayer} from './reaction-player.js';
const reactions=new ReactionPlayer();
reactions.onSettingsOpen=()=>{auto=false;};
document.addEventListener('visibilitychange',()=>{if(document.hidden)auto=false;});
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalog,state=null,collection=[],collectionHealthy=true,tab='forge',busy=false,auto=false,rng=random,rotation=0,portraitBusy=false,portraitEnabled=false;
reactions.getBuild=()=>({catalog,state});
let selections={universe:'',race:'',seed:''},toastTimer,portraitError='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),6500);}
function safePortrait(url){return typeof url==='string'&&/^\/portraits\/[a-f0-9]{64}\.png$/.test(url)?url:'/public/rift-wanderer.png';}
function saveActive(){try{writeActive(state);}catch{toast('This browser cannot save progress. Export your character to keep a copy.');}}
function saveCharacter(){
 if(!state?.complete)return false;
 if(!collectionHealthy){toast('The stored collection could not be read. Export this character before changing browser storage.');return false;}
 const candidate=upsert(collection,structuredClone(state));
 try{writeCollection(candidate);collection=candidate;updateCount();return true;}catch{toast('Collection storage is full or unavailable. Export your character to keep it.');return false;}
}
function updateCount(){$('#collection-count').textContent=collection.length;}
function setTab(next){if(next!=='forge'){auto=false;reactions.stop();}tab=next;for(const e of document.querySelectorAll('.view'))e.hidden=e.id!==next;for(const e of document.querySelectorAll('[data-tab]')){e.classList.toggle('active',e.dataset.tab===next);if(e.dataset.tab===next)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current');}if(next==='collection')renderCollection();if(next==='codex')renderCodex();if(next==='paths')renderPaths();}
function intro(kicker,title,description,aside=''){return `<div class="intro"><div><h1>${title}</h1><p>${description}</p></div>${aside}</div>`;}
function announce(message){$('#forge-status').textContent=message;}
function restoreForgeFocus(id){if(id&&tab==='forge')document.getElementById(id)?.focus({preventScroll:true});}
function startOver(){
 if(busy)return;
 if(state&&!state.complete&&!confirm('Start a new character? This unfinished roll will be discarded.'))return;
 state=null;auto=false;portraitError='';saveActive();renderForge({focusId:'universe-select'});
}
function journalMarkup(){return `<section class="panel journal"><details ${state?.history.length&&!state.complete?'open':''}><summary><span class="journal-header"><span>Roll history</span><span>${state?.history.length??0} rolls recorded</span></span></summary><ol>${state?.history.map(h=>`<li><small>${esc(h.wheelName)}</small>${esc(h.name)}<span>${h.pinned?'Pinned choice · probability 1':`${(h.probability*100).toFixed(3)}% of this eligible pool`}</span></li>`).join('')??''}</ol></details></section>`;}
function renderForge({focusId=document.activeElement?.closest('#forge')?document.activeElement.id:null}={}){
 const wheel=state?nextWheel(catalog,state):null,complete=state?.complete;
 $('#forge').classList.toggle('forge-complete',!!complete);
 if(complete){
  $('#forge').innerHTML=`<div class="intro complete-intro"><div><h1>Your character</h1><p>${state.history.length} rolls complete. ${collection.some(c=>c.id===state.id)?'Saved to this browser’s collection.':'Export a copy to keep this character.'}</p></div><button id="spin" class="secondary">Forge another</button></div><article class="completed-dossier" id="dossier" aria-label="Completed character">${dossier()}</article>${journalMarkup()}`;
  $('#spin').onclick=startOver;bindDossier();restoreForgeFocus(focusId);return;
 }
 const previewWheel=wheel??nextWheel(catalog,createCharacter(catalog,selections));
 $('#forge').innerHTML=activeForge(catalog,state,{wheel,previewWheel,selections,busy,auto});
 $('#universe-select').onchange=e=>{selections.universe=e.target.value;selections.race='';renderForge();};
 $('#race-select').onchange=e=>{selections.race=e.target.value;if(selections.race)selections.universe=catalog.races.find(r=>r.id===selections.race).universe;renderForge();};
 $('#seed-input').oninput=e=>{selections.seed=e.target.value;};
 $('#spin').onclick=()=>spin();
 if($('#restart-run'))$('#restart-run').onclick=startOver;
 $('#auto').onclick=()=>{auto=!auto;if(auto&&!busy)spin();else if(busy)$('#auto').textContent=auto?'Pause after spin':'Auto forge';};
 bindDossier();drawWheel(previewWheel.options,rotation);restoreForgeFocus(focusId);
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
 if($('#prompt-button'))$('#prompt-button').onclick=async()=>{try{await navigator.clipboard.writeText(portraitPrompt(catalog,state));toast('Portrait prompt copied.');}catch{download('fatebound-portrait-prompt.txt',portraitPrompt(catalog,state));}};
 if($('#portrait-button'))$('#portrait-button').onclick=generatePortrait;
 document.querySelectorAll('#forge .portrait img').forEach(img=>{const failed=()=>{img.onerror=null;img.closest('.portrait').innerHTML='<p class="portrait-unavailable" role="status">The saved portrait could not be loaded. Your character is intact. You can copy its portrait prompt below.</p>';};img.onerror=failed;if(img.complete&&!img.naturalWidth)failed();});
}
function drawWheel(options,angle=0){paintWheel($('#wheel-canvas'),options,angle);}
function animate(wheel,option){
 const total=wheel.options.reduce((s,o)=>s+o.weight,0);let prior=0;for(const o of wheel.options){if(o.id===option.id)break;prior+=o.weight;}
 const midpoint=(prior+option.weight/2)/total*Math.PI*2;
 const initial=rotation,turn=Math.PI*2,target=initial+turn*4+((turn-midpoint-initial%turn)+turn)%turn;
 const duration=reduced?0:auto?850:2400;
 return new Promise(resolve=>{const start=performance.now();function frame(now){const t=duration?Math.min(1,(now-start)/duration):1;rotation=initial+(target-initial)*(1-(1-t)**4);drawWheel(wheel.options,rotation);if(t<1)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});
}
async function spin(){
 if(busy||state?.complete)return;
 if(!state){state=createCharacter(catalog,selections);rng=selections.seed?seededRandom(selections.seed):random;}
 busy=true;renderForge();announce('Spinning. '+nextWheel(catalog,state).name);
 try {
  const result=roll(catalog,state,rng);if(!result.wheel)return;
  await animate(result.wheel,result.option);if(!reduced)await new Promise(resolve=>setTimeout(resolve,auto?180:500));state=result.state;saveActive();
  if(state.complete){const saved=saveCharacter();auto=false;if(saved)toast('Character complete. Saved to your collection.');}
  const focusId=tab==='forge'&&['spin','auto'].includes(document.activeElement?.id)?state.complete?'character-heading':document.activeElement.id:undefined;
  if(tab==='forge')await reactions.react(catalog,state);
  busy=false;renderForge({focusId});announce(`${result.option.name}. ${state.complete?'Your character is complete.':`Next: ${nextWheel(catalog,state).name}.`}`);
  if(state.complete&&tab==='forge')$('#dossier').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  if(result.probability<=.08&&!result.wheel.pinned)($('.result-strip')??$('#dossier'))?.classList.add('rare');
  if(auto&&!state.complete)setTimeout(()=>{if(auto)spin();},reduced?30:350);
 } catch(error){busy=false;auto=false;toast(error.message);renderForge();}
}
async function generatePortrait(){
 if(portraitBusy||!portraitEnabled||!state?.complete)return;
 const character=structuredClone(state);portraitBusy=true;portraitError='';$('#dossier').innerHTML=dossier();bindDossier();
 try{
  const response=await fetch('/api/portrait',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(character)});
  let result;try{result=await response.json();}catch{throw new Error('AI portraits require the local Node server. Start it with npm start.');}
  if(!response.ok)throw new Error(result.error||'Portrait generation failed.');
  character.portrait=result.url;
  if(state?.id===character.id){state.portrait=result.url;saveActive();saveCharacter();}
  else{const candidate=upsert(collection,character);try{writeCollection(candidate);collection=candidate;}catch{toast('Portrait created, but browser storage is full.');}}
  toast('Your portrait is ready.');
 }catch(error){if(state?.id===character.id)portraitError=error.message;toast(error.message);}finally{portraitBusy=false;if(tab==='forge'){$('#dossier').innerHTML=dossier();bindDossier();}if(tab==='collection')renderCollection();}
}
function download(name,value){const blob=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:typeof value==='string'?'text/plain':'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function openCharacter(id){if(busy)return toast('Let the current spin finish first.');const c=collection.find(c=>c.id===id);if(!c)return;state=structuredClone(c);auto=false;portraitError='';selections={...state.selections};saveActive();renderForge();setTab('forge');window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});}
function renderCollection(){
 $('#collection').innerHTML=intro('YOUR PERSONAL CHRONICLE','Collection','Every completed character is saved in this browser. Take a backup before moving worlds.')+`<div class="tools-row"><input id="collection-search" aria-label="Search collection" placeholder="Search names and lineages"><select id="collection-sort" aria-label="Sort collection"><option value="new">Newest first</option><option value="combat">Combat effectiveness</option><option value="rarity">Roll-path rarity</option></select><button id="export-all" class="secondary">Export collection</button><button id="import-button" class="secondary">Import backup</button><input type="file" id="import-file" accept="application/json,.json" hidden></div><div id="saved-grid" class="collection-grid"></div>`;
 const update=()=>{
  const term=$('#collection-search').value.toLowerCase(),sort=$('#collection-sort').value;
  const list=collection.filter(c=>(c.name+' '+catalog.races.find(r=>r.id===c.raceId)?.name).toLowerCase().includes(term));
  if(sort==='combat')list.sort((a,b)=>rate(catalog,b).combat-rate(catalog,a).combat);if(sort==='rarity')list.sort((a,b)=>rate(catalog,b).rarityBits-rate(catalog,a).rarityBits);
  $('#saved-grid').innerHTML=list.length?list.map(c=>{const r=rate(catalog,c),race=catalog.races.find(race=>race.id===c.raceId);return `<article class="panel saved-card"><div class="saved-image"><img src="${safePortrait(c.portrait)}" alt="${c.portrait?'Generated character portrait':'Original guide artwork; portrait not generated'}" loading="lazy"><span class="badge">${c.portrait?'AI PORTRAIT':'GUIDE ART'} · ${r.tier}</span></div><div class="saved-details"><h2>${esc(c.name)}</h2><p>${esc(race?.name)}</p><div class="saved-rating"><span>Combat <b>${r.combat}</b></span><span>${r.rarityBits.toFixed(1)} rarity bits</span></div><div class="saved-actions"><button class="secondary" data-open="${esc(c.id)}" ${busy?'disabled':''}>View legend</button><button class="quiet" data-delete="${esc(c.id)}">Remove</button></div></div></article>`;}).join(''):`<div class="empty-state"><div class="mini-sigil">✧</div><h2>${collection.length?'No matching legends.':'Your chronicle is unwritten.'}</h2><p>${collection.length?'Try a different name or lineage.':'Complete your first character in the forge. Every finished destiny finds a home here.'}</p><button id="empty-forge" class="primary">Visit the forge</button></div>`;
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openCharacter(b.dataset.open));
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{const removed=collection.find(c=>c.id===b.dataset.delete);if(!confirm(`Remove ${removed?.name??'this character'} from your collection? Export a backup first if you want to keep it.`))return;try{const next=collection.filter(c=>c.id!==b.dataset.delete);writeCollection(next);collection=next;updateCount();update();}catch{toast('Unable to update collection.');}});
  if($('#empty-forge'))$('#empty-forge').onclick=()=>setTab('forge');
  document.querySelectorAll('.saved-image img').forEach(img=>img.onerror=()=>{img.onerror=null;img.src='/public/rift-wanderer.png';img.closest('.saved-image').querySelector('.badge').textContent='PORTRAIT UNAVAILABLE · GUIDE ART';});
 };
 $('#collection-search').oninput=update;$('#collection-sort').onchange=update;$('#export-all').onclick=()=>download('fatebound-collection.json',{version:1,characters:collection});
 $('#import-button').onclick=()=>$('#import-file').click();
 $('#import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{
  if(!collectionHealthy)throw new Error('Existing storage needs recovery before importing.');if(file.size>5_000_000)throw new Error('Backup is too large (5 MB maximum).');
  const data=JSON.parse(await file.text());if(data.version!==1||!Array.isArray(data.characters)||data.characters.length>500)throw new Error('Unsupported backup format.');
  let merged=[...collection];for(const input of data.characters){const checked=replayCharacter(catalog,input);checked.id=typeof input.id==='string'&&/^[a-z0-9-]{1,60}$/i.test(input.id)?input.id:checked.id;checked.name=typeof input.name==='string'?input.name.slice(0,60):'Unnamed wanderer';if(safePortrait(input.portrait)!=='/public/rift-wanderer.png')checked.portrait=input.portrait;merged=upsert(merged,checked);}
  writeCollection(merged);collection=merged;updateCount();update();toast(`Imported ${data.characters.length} validated characters.`);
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
 const response=await fetch('/data/catalog.json');if(!response.ok)throw new Error('The universe catalog could not be loaded.');catalog=await response.json();const errors=validateCatalog(catalog);if(errors.length)throw new Error(errors.join('; '));
 try{collection=readCollection().map(input=>{const verified=replayCharacter(catalog,input);verified.id=typeof input.id==='string'?input.id:verified.id;verified.name=typeof input.name==='string'?input.name.slice(0,60):'Unnamed wanderer';verified.createdAt=input.createdAt??verified.createdAt;if(safePortrait(input.portrait)!=='/public/rift-wanderer.png')verified.portrait=input.portrait;return verified;});}catch{collection=[];collectionHealthy=false;toast('Stored collection could not be read. It has been left untouched.');}
 try{const active=readActive();if(active){let checked=createCharacter(catalog,active.selections);for(const h of active.history){const w=nextWheel(catalog,checked);if(w?.id!==h.wheelId)throw new Error('Invalid saved spin');checked=applyChoice(catalog,checked,w,h.optionId);}state={...checked,id:active.id,name:active.name,portrait:safePortrait(active.portrait)==='/public/rift-wanderer.png'?undefined:active.portrait};selections={...state.selections};rng=selections.seed?seededRandom(selections.seed):random;if(selections.seed)for(let i=0;i<state.history.length;i++)rng();}}catch{toast('Saved spin could not be restored. Your collection is still available.');}
 try{const config=await fetch('/api/config');if(config.ok)portraitEnabled=(await config.json()).portraitsEnabled;}catch{}
 await reactions.load();
 $('#loading').hidden=true;renderForge();updateCount();setTab('forge');
 for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>setTab(b.dataset.tab);
 $('.brand').onclick=()=>setTab('forge');$('#rules-button').onclick=()=>$('#rules-dialog').showModal();$('#footer-rules').onclick=()=>$('#rules-dialog').showModal();$('#rules-dialog .close').onclick=()=>$('#rules-dialog').close();
}
init().catch(error=>{$('#loading').textContent=`The forge could not open: ${error.message} Start the local server with npm start, then reload.`;$('#loading').classList.add('error');});
