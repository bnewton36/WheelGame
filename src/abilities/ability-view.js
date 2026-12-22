// The written abilities of a finished character: racial ability first, then each additional ability.
import {abilityBrief} from './abilities.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROWS=[['visual','Manifests'],['combat','In combat'],['limitations','Limits'],['mastery','Control'],['synergies','Synergy']];
export function abilitySheet(catalog,state,life){
 const race=catalog.races.find(r=>r.id===state.raceId),{abilities,facts}=abilityBrief(catalog,state,life);
 const cards=abilities.map(a=>{const e=state.abilityText?.entries?.[a.key];if(!e)return '';
  return `<li class="ability-card"><div><strong>${esc(e.name)}</strong><span>${esc(a.discipline?a.category:a.type)} · ${esc(a.rarity)}${a.discipline?'':''}${e.source==='ai'?' · Written by AI':''}</span></div><p>${esc(e.description)}</p><dl>${ROWS.map(([k,label])=>`<div><dt>${label}</dt><dd>${esc(e[k])}</dd></div>`).join('')}</dl></li>`;}).join('');
 const rated=facts.powerRank===null?'':`<p class="ability-rating">Power: ${esc(facts.power)} · Mastery: ${esc(facts.powerMastery)}</p>`;
 return `<section class="ability-sheet" aria-labelledby="ability-heading"><h3 id="ability-heading">Abilities</h3>${rated}
  ${race?.racial?`<p class="racial-ability"><strong>${esc(race.racial.name)}</strong> <span>Racial</span> ${esc(race.racial.description)}</p>`:''}
  ${cards?`<ul class="earned-list">${cards}</ul>`:'<p>No trained or additional abilities.</p>'}</section>`;
}
