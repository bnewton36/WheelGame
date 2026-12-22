import {writeFile,mkdir} from 'node:fs/promises';
import {universes,races,wheels as baseWheels,forms,affinities,rules as baseRules} from '../../data/authoring/base-authoring.mjs';
import {profileWheels,combatWheels,magnitudeWheels,derivedStats,combatV2,STAT_LABELS,TAG_LABELS} from '../../data/authoring/profile-authoring.mjs';
import {giftWheels} from '../../data/authoring/ability-authoring.mjs';
import {racialAbilities} from '../../data/authoring/racial-authoring.mjs';
import {journey} from '../../data/authoring/journey-authoring.mjs';
// Ruleset 2 profile wheels slot in after a named wheel ('convergence' = first discipline position) or at the end.
const wheels=[...baseWheels];
for(const {after,...wheel} of profileWheels){
 const at=after==='convergence'?0:after?wheels.findIndex(w=>w.id===after)+1:wheels.length;
 if(after&&after!=='convergence'&&at===0)throw new Error(`Unknown anchor ${after} for ${wheel.id}`);
 wheels.splice(at,0,wheel);
}
wheels.splice(wheels.findIndex(w=>w.late),0,...combatWheels,...giftWheels,...magnitudeWheels);
// Ruleset 7 onwards: character features roll with equal odds among the options a character is eligible for.
const EVEN=new Set(['age-span','height','stature','every-height','background','backstory','intellect','velocity','endurance','agility','reflexes','iq','battle-iq','wisdom','mental-resistance','personality','alignment','social-status','occupation','motivation','fighting-style','weapon','weapon-mastery','combat-experience','strength','might','speed','fighting-skill','unarmed-weapon','power-level','power-mastery']);
for(const w of wheels)if(EVEN.has(w.id)&&(w.until??7)>=7)w.even=true;
for(const id of EVEN)if(!wheels.some(w=>w.id===id))throw new Error('Unknown even wheel '+id);
for(const r of races){if(!racialAbilities[r.id])throw new Error(`No racial ability for ${r.id}`);r.racial=racialAbilities[r.id];}
const rules={...baseRules,creation:5,derivedStats,statLabels:STAT_LABELS,tagLabels:TAG_LABELS,rating:{...baseRules.rating,combatV2}};
// The life journey (data/authoring/journey-authoring.mjs) is read only after creation; creation ignores it.
const catalog={schemaVersion:1,universes,races,wheels,forms,affinities,rules,journey};
await mkdir('docs',{recursive:true});
await writeFile('data/catalog.json',JSON.stringify(catalog,null,2)+'\n');
const req=r=>{
 const out=[];
 if(r.tags)out.push(r.tags.join(' + '));
 if(r.min)out.push(...Object.entries(r.min).map(([k,v])=>`${k} ≥ ${v}`));
 if(r.max)out.push(...Object.entries(r.max).map(([k,v])=>`${k} ≤ ${v}`));
 if(r.forms)out.push(`${r.forms}+ transformation${r.forms>1?'s':''}`);
 if(r.all)out.push(...r.all.map(req));
 if(r.any)out.push('('+r.any.map(req).join(' OR ')+')');
 if(r.not)out.push('NOT ('+req(r.not)+')');
 return out.join('; ')||'Always';
};
const sections=universes.map(u=>`## ${u.name}\n\n${u.description}. Core system: ${u.system}.\n\n| Outcome | Type | Weight | Inherited tags | Visual traits |\n|---|---|---:|---|---|\n`+races.filter(r=>r.universe===u.id).map(r=>`| ${r.name} | ${r.kind} | ${r.weight} | ${r.tags.join(', ')} | ${r.appearance} |`).join('\n'));
await writeFile('docs/reference/UNIVERSE_CATALOG.md',`# FATEBOUND universe catalog\n\nCatalog authored before the game engine. ${races.length} distinct selectable identity outcomes in ${universes.length} universes. Clans, ancestries and hybrids are explicitly typed rather than mislabeled as biological species.\n\n${rules.policy}\n\nScope: a complete catalog for this release, not an exhaustive encyclopedia of each franchise. Character-specific lineages are optional fan-generator archetypes, never guarantees of the named character’s unique powers. Mythic Realms and Riftborn are original FATEBOUND settings. Dragon Ball GT forms are an alternate-continuity branch.\n\n${sections.join('\n\n')}\n`);
await writeFile('docs/reference/CONDITIONAL_MAP.md',`# Conditional wheels and transformation prerequisites\n\nAuthored before implementation. This document is generated from the exact runtime catalog. All listed thresholds are FATEBOUND balancing choices.\n\n## Roll order\n\n1. Origin: universe weighted 10 each; Riftborn weighted 2. Then identity weighted within the universe. A pinned universe/identity is a deliberate choice with probability 1, never falsely counted as a lucky roll.\n2. Convergence: 92% native affinity; 8% divided equally among absent foreign affinities. All systems use the same energy interface but retain their own rules.\n3. Aptitude, training and catalyst.\n4. Eligible discipline wheels in catalog order. Tags from one wheel may open later wheels.\n5. Equipment.\n6. Transformation nodes in topological order: prerequisites filter the wheel; success versus dormant uses the listed probability. A missed parent locks descendants. Stats used for prerequisites are the base trained stats; transformations do not bootstrap their own gates.\n7. Final normalized ratings, portrait and collection.\n\nRace and ancestry tags are merged for curated hybrids. Foreign affinity never grants biological ancestry. Reiryoku affinity alone does not grant a Shinigami sword or Quincy bloodline. Hollow/Quincy conflict suppresses Quincy-specific wheels/forms unless stabilized; native curated mixed lineages carry stabilization. Anti-Magic prevents Spirit Dive. No fusion of two arbitrary races is implied.\n\n## Discipline wheels\n\n${wheels.filter(w=>!w.gift).map(w=>`### ${w.name} [${w.id}]\n\nTrigger: ${req(w.requires)}.${w.since?` Ruleset ${w.since}${w.late?", rolled after transformations":""}. ${w.note}`:""}\n\n| Outcome | Weight | Additional gate | Grants | Effect / limitation |\n|---|---:|---|---|---|\n${w.options.map(o=>`| ${o.name}${o.range?` (${o.range[0]}–${o.range[1]}${w.unit?" "+w.unit:""})`:""} | ${o.weight}${o.weightIf?"<br>"+o.weightIf.map(x=>`×${x.times} if ${req(x.when)}`).join("<br>"):""} | ${req(o.requires)} | ${o.tags.join(', ')||'—'} | ${o.description||JSON.stringify(o.bonus)} |`).join('\n')}`).join('\n\n')}\n\n### What’s your power? [gift-1 to gift-5]\n\nOne wheel per additional ability; see [the ability catalog](../systems/ABILITIES.md).\n\n## Transformation graph\n\nAll parents are required. A family contributes only its strongest unlocked form to ratings. At most three families contribute concurrently; ancestry abilities still remain in the character record. Costs are descriptive encounter constraints and the rating applies a convergence control penalty; no battle simulator is claimed.\n\n| Form | Family | Required parents | Additional prerequisites | Awakening chance | Cost / constraint |\n|---|---|---|---|---:|---|\n${forms.map(f=>`| ${f.name} | ${f.family} | ${f.parents.join(' + ')||'Root'} | ${req(f.requires)} | ${f.chance}% | ${f.cost} |`).join('\n')}\n`);
console.log(`Catalog and maps written: ${races.length} identities, ${universes.length} universes, ${wheels.length} discipline wheels, ${forms.length} transformations.`);
