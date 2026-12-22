// Markup for the life journey: the live "life so far" panel and the final legacy card. No game logic.
import {lifeSummary} from './journey.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const signed=n=>n>0?`+${n}`:String(n);

/** The note under the wheel: why this wheel is spinning. */
export function journeyNote(catalog,life,wheel){
 const story=life.life.story;
 if(wheel.story){const n=(story?.id===wheel.story?story.events:0)+1;return `Storyline · event ${n}. Each event builds on what already happened${story?.names?.length?`: ${story.names.slice(-2).join(' → ')}`:''}.`;}
 if(wheel.id===catalog.journey.main)return `${life.stats.actions} deed${life.stats.actions===1?'':'s'} so far. ${wheel.note}`;
 return wheel.note||(life.life.deed?`Part of: ${life.life.deed}.`:'Your life begins.');
}

/** Compact panel beside the wheel while the journey runs. */
export function currentLife(catalog,life){
 const s=lifeSummary(catalog,life),race=catalog.races.find(r=>r.id===life.raceId);
 const recent=life.life.items.filter(i=>i.source==='journey').slice(-4).reverse();
 return `<details class="current-character current-life" open><summary>${esc(s.title??'Untitled')} <strong>${esc(race?.name)}</strong></summary>
  <div class="live-stats"><span>Combat <b>${s.rating.combat}</b></span><span>Wealth <b>${esc(s.wealth.tier)}</b></span><span>Renown <b>${esc(s.renown.tier)}</b></span></div>
  <p>${s.deeds} deed${s.deeds===1?'':'s'}${s.age?` · age ${years(s.age.now)}`:''} · ${s.powers.length} powers · ${s.weapons.length} weapon${s.weapons.length===1?'':'s'}</p>
  ${recent.length?`<ul class="live-profile" aria-label="Recent changes">${recent.map(i=>`<li><small>${esc(i.active?`Gained ${i.kind}`:`Lost ${i.kind}`)}</small>${esc(i.name)}</li>`).join('')}</ul>`:''}</details>`;
}

const row=(label,value,extra='')=>value?`<div><dt>${esc(label)}</dt><dd>${value}${extra}</dd></div>`:'';
const years=n=>Number(n).toLocaleString('en-US');
const list=items=>items.map(i=>esc(i.name)).join(', ');
const change=(now,start)=>now!==start?` <span class="legacy-change ${now>start?'up':'down'}">${signed(now-start)}</span>`:'';

/**
 * The final card: artwork beside the updated profile, like the end of the reference video, then the life's record.
 * Guide art is labeled as such; it is never presented as the player's character.
 */
export function legacyCard(catalog,state,life,{portraitUrl}){
 const s=lifeSummary(catalog,life),race=catalog.races.find(r=>r.id===life.raceId);
 // Current slots: the journey can replace a profile result (Study re-rolls IQ), so read the live profile, not the creation history.
 const value=slot=>catalog.wheels.find(w=>w.slot===slot)?.options.find(o=>o.id===life.profile?.[slot])?.name;
 const stat=k=>Math.round(s.rating.stats[k]??0),startStat=k=>Math.round(s.startRating.stats[k]??0);
 const ending=s.ended==='fallen'?`Fell after ${s.deeds} deed${s.deeds===1?'':'s'}`:`Retired after ${s.deeds} deed${s.deeds===1?'':'s'}`;
 const fighting=[value('skill'),value('fightingStyle'),value('mastery')].filter(Boolean).join(' · ');
 const art=state.portrait?`<img src="${esc(portraitUrl)}" alt="AI portrait of ${esc(state.name)}"><span class="legacy-art-label">Generated portrait</span>`
  :`<img src="/public/rift-wanderer.png" alt="Original guide artwork, not this character"><span class="legacy-art-label">Guide art · not this character. Generate a portrait below.</span>`;
 const items=(title,entries,format=i=>`<strong>${esc(i.name)}</strong>${i.detail?`<span>${esc(i.detail)}</span>`:''}`)=>entries.length?`<section><h3>${title} <span>${entries.length}</span></h3><ul class="earned-list">${entries.map(i=>`<li><div>${format(i)}</div></li>`).join('')}</ul></section>`:'';
 return `<section class="legacy" aria-labelledby="legacy-heading">
  <div class="legacy-card ${s.ended==='fallen'?'fallen':''}">
   <div class="legacy-art">${art}</div>
   <div class="legacy-panel">
    <p class="legacy-kicker">${esc(ending)}${s.age?` · age ${years(s.age.now)}`:''}</p>
    <h2 id="legacy-heading" tabindex="-1">${esc(state.name==='Unnamed wanderer'?race?.name:state.name)}</h2>
    <p class="legacy-title">${esc(s.title??'No title')}</p>
    <dl class="legacy-stats">
     ${row('Race',esc(race?.name))}${row('Kingdom',esc(value('kingdom')))}${row('Age',s.age?years(s.age.now):'',s.age&&s.age.now!==s.age.start?` <span class="legacy-change">was ${years(s.age.start)}</span>`:'')}
     ${row('Height',esc(value('height')?`${value('height')}${life.profile.heightValue?` · ${life.profile.heightValue} cm`:''}`:''))}
     ${row('Wealth',esc(s.wealth.tier),change(s.wealth.value,s.wealth.start))}${row('Renown',esc(s.renown.tier),change(s.renown.value,s.renown.start))}
     ${row('Strength',String(stat('power')),change(stat('power'),startStat('power')))}${row('Speed',String(stat('speed')),change(stat('speed'),startStat('speed')))}
     ${row('Durability',String(stat('durability')),change(stat('durability'),startStat('durability')))}
     ${row('Intelligence',esc(value('iq')),value('iq')?` · ${stat('iq')}${change(stat('iq'),startStat('iq'))}`:'')}
     ${row('Fighting skills',esc(fighting))}${row('Combat',`${s.rating.combat} · Grade ${esc(s.rating.tier)}`,change(s.rating.combat,s.startRating.combat))}
     ${row('Weapon',esc(s.weapons.at(-1)?.name??value('sidearm')??'None'))}${row('Power',esc(value('powerLevel')))}${row('Power mastery',esc(value('powerMastery')))}
     ${row('Abilities',esc(list(s.powers.slice(-3))||'None'))}
     ${row('Weakness',esc(list(s.weaknesses.slice(-2))||'None'))}${row('Title',esc(s.title??'None'))}
    </dl>
   </div>
  </div>
  <div class="legacy-record">
   ${s.accomplishments.length?`<section class="legacy-accomplishments"><h3>Accomplishments <span>${s.accomplishments.length}</span></h3><ol>${s.accomplishments.map(a=>`<li>${esc(a)}</li>`).join('')}</ol></section>`:''}
   <div class="character-details">
    ${items('Weapons',s.weapons)}${items('Powers & techniques',s.powers)}${items('Weaknesses',s.weaknesses)}
    ${items('Relationships',s.relationships)}${items('Allies',s.allies)}${items('Affiliations',[...s.affiliations,...life.life.items.filter(i=>i.active&&i.kind==='business')])}
    ${items('Possessions',[...s.possessions,...s.relics])}${items('Lost along the way',s.lost,i=>`<strong>${esc(i.name)}</strong><span>${esc(i.lost)}</span>`)}
    ${s.titles.length>1?`<section><h3>Titles held <span>${s.titles.length}</span></h3><ul class="earned-list">${s.titles.map(t=>`<li><div><strong>${esc(t)}</strong></div></li>`).join('')}</ul></section>`:''}
   </div>
  </div>
 </section>`;
}

/** Roll history entries for the journey, with commentary. `offset` is the number of creation rolls. */
export function journeyJournal(life,comments,offset){
 return life.life.history.map((h,i)=>{const said=comments.get(offset+i+1);return `<li class="${h.wheelId==='action'?'journal-deed':''}"><small>${esc(h.wheelName)}</small><strong>${esc(h.name)}</strong><span>${(h.probability*100).toFixed(3)}%</span>${said?`<q class="journal-comment">${esc(said.text)}</q>`:''}</li>`;}).join('');
}
