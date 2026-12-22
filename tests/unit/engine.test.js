import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,generate,nextWheel,applyChoice,weightedPick,seededRandom,matches,formStatus,rate,activeForms,portraitPrompt,replayCharacter,validateCatalog} from '../../src/core/engine.js';
const c=JSON.parse(readFileSync(new URL('../../data/catalog.json',import.meta.url),'utf8'));
const choose=(s,id)=>applyChoice(c,s,nextWheel(c,s),id);
test('catalog is complete, unique, valid and topologically ordered',()=>{
 assert.deepEqual(validateCatalog(c),[]);assert.ok(c.races.length>=100);assert.equal(c.universes.length,12);
 for(const u of ['db','bleach','naruto','op','hxh','jjk','bc','ds'])assert.ok(c.races.some(r=>r.universe===u));
 for(const family of ['saiyan','shinigami','hollow','arrancar','quincy'])assert.ok(c.forms.filter(f=>f.family===family).length>=2);
 const broken=structuredClone(c);broken.forms[0].parents=['missing'];assert.ok(validateCatalog(broken).some(e=>e.includes('parent')));
});
test('weighted sampling has exact boundaries, probabilities, and rejects invalid pools',()=>{
 const options=[{id:'a',weight:3},{id:'b',weight:1}];
 assert.equal(weightedPick(options,()=>0).option.id,'a');assert.equal(weightedPick(options,()=>.74999).option.id,'a');
 assert.equal(weightedPick(options,()=>.75).option.id,'b');assert.equal(weightedPick(options,()=>.9999).probability,.25);
 assert.throws(()=>weightedPick([],()=>0));assert.throws(()=>weightedPick(options,()=>1));
 const rng=seededRandom('distribution');let b=0;for(let i=0;i<10000;i++)if(weightedPick(options,rng).option.id==='b')b++;
 assert.ok(b>2300&&b<2700,`${b} / 10000`);
});
test('identical seeds reproduce every outcome without sharing collection IDs',()=>{
 const a=generate(c,{seed:'silver-rift'}),b=generate(c,{seed:'silver-rift'});
 assert.deepEqual(a.history,b.history);assert.deepEqual(a.stats,b.stats);assert.notEqual(a.id,b.id);
});
test('pinned outcomes contribute probability one and constrain the identity pool',()=>{
 let s=createCharacter(c,{race:'db-saiyan'});s=choose(s,'db');assert.equal(s.history[0].probability,1);
 assert.equal(nextWheel(c,s).options.length,1);s=choose(s,'db-saiyan');assert.equal(s.history[1].probability,1);
 assert.equal(s.logProbability,0);assert.ok(s.tags.includes('saiyan'));assert.throws(()=>createCharacter(c,{universe:'op',race:'db-saiyan'}));
});
test('ancestry is not granted by foreign energy affinity',()=>{
 let s=createCharacter(c,{race:'fma-amestrian-human'});s=choose(s,'fma');s=choose(s,'fma-amestrian-human');
 const convergence=nextWheel(c,s);assert.equal(convergence.options.find(o=>o.id==='native').weight,92);
 assert.ok(!convergence.options.some(o=>o.id==='echo-alchemy'));
 s=choose(s,'echo-ki');assert.ok(s.tags.includes('ki'));assert.ok(!s.tags.includes('saiyan'));
 const ssj=c.forms.find(f=>f.id==='ssj');s.stats={power:100,will:100};assert.equal(formStatus(c,s,ssj),'locked');
});
test('parent gates and separate divine / GT branches cannot be bypassed',()=>{
 const s={tags:['saiyan','tail','full-moon','god-ki'],stats:{power:100,will:100,control:100},forms:[],history:[]};
 assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='ssj2')),'locked');
 assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='ssj-god')),'eligible');
 s.forms=['ssj','ssj-god'];assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='ssj-blue')),'eligible');
 assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='ssj4')),'locked');
 s.forms.push('great-ape','golden-ape');assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='ssj4')),'eligible');
});
test('conflicting Hollow / Quincy heritage suppresses Quincy until stabilization',()=>{
 const s={tags:['quincy','hollow','spirit-weapon','discipline'],stats:{control:100},forms:[],history:[]};
 const f=c.forms.find(f=>f.id==='vollstandig');assert.equal(formStatus(c,s,f),'locked');s.tags.push('stabilized');assert.equal(formStatus(c,s,f),'eligible');
});
test('anti-magic excludes Spirit Dive, and clan abilities retain bloodline gates',()=>{
 const s={tags:['mana','spirit-bond','elemental-magic','anti-magic'],stats:{control:100},forms:[],history:[]};
 assert.equal(formStatus(c,s,c.forms.find(f=>f.id==='spirit-dive')),'locked');
 const art=c.wheels.find(w=>w.id==='curse-art').options.find(o=>o.id==='limitless');
 assert.equal(matches(art.requires,{tags:['cursed-energy'],stats:{control:100}}),false);
 assert.equal(matches(art.requires,{tags:['gojo','cursed-energy'],stats:{control:100}}),true);
});
test('same-family transformations never stack, rarity never increases combat',()=>{
 const s=generate(c,{race:'db-saiyan',seed:'power'});s.forms=['ssj','ssj2','ssj3'];
 assert.equal(activeForms(c,s).length,1);const a=rate(c,s);s.forms=['ssj3'];assert.deepEqual(rate(c,s),a);
 s.logProbability-=100;const b=rate(c,s);assert.equal(a.combat,b.combat);assert.equal(a.raw,b.raw);assert.equal(a.potential,b.potential);assert.ok(b.rarityBits>a.rarityBits);
 for(const value of [b.combat,b.raw,b.potential])assert.ok(value>=0&&value<=100);
});
test('all 152 identities can finish; generated paths and odds replay exactly',()=>{
 for(const race of c.races){
  const s=generate(c,{race:race.id,seed:race.id});assert.ok(s.complete,race.id);assert.equal(s.raceId,race.id);
  assert.ok(s.history.length<100);assert.ok(Number.isFinite(s.logProbability));
  const p=s.history.reduce((n,h)=>n+Math.log10(h.probability),0);assert.equal(p,s.logProbability);
  const replay=replayCharacter(c,s);assert.deepEqual(replay.stats,s.stats);assert.deepEqual(replay.forms,s.forms);
  assert.ok(!s.abilities.some(a=>a.optionId==='anti-magic')||!s.forms.includes('spirit-dive'));
 }
});
test('every transformation predicate is satisfiable with its declared parents',()=>{
 for(const f of c.forms){
  // Solve positive tags from all ancestry/catalyst/ability sources, respecting explicit exclusions.
  const tags=new Set([...c.races.flatMap(r=>r.tags),...c.wheels.flatMap(w=>w.options.flatMap(o=>o.tags)),...c.forms.flatMap(f=>f.tags??[])]);
  function removeExcluded(r){if(r.not?.tags)for(const tag of r.not.tags)tags.delete(tag);for(const x of [...(r.all??[]),...(r.any??[])])removeExcluded(x);}
  removeExcluded(f.requires);
  const s={tags:[...tags],stats:{power:100,speed:100,durability:100,control:100,skill:100,will:100,potential:100},forms:[...f.parents],history:[]};
  assert.equal(formStatus(c,s,f),'eligible',f.id);
 }
});
test('every transformation has a legal full generation path from a selectable identity',()=>{
 for(const target of c.forms){
  const ancestors=new Set();
  function visit(f){ancestors.add(f.id);for(const p of f.parents)visit(c.forms.find(x=>x.id===p));}
  visit(target);
  const wanted=new Set();
  function collect(r){for(const t of r.tags??[])wanted.add(t);for(const part of [...(r.all??[]),...(r.any??[])])collect(part);}
  for(const id of ancestors)collect(c.forms.find(f=>f.id===id).requires);
  let found=false;
  for(const race of c.races){
   // Try each catalyst; all choices below are checked by the real eligible pool.
   for(const catalyst of c.wheels.find(w=>w.id==='catalyst').options){
    let s=createCharacter(c,{race:race.id});
    for(let i=0;i<100;i++){
     const w=nextWheel(c,s);if(!w)break;
     const fixed={universe:race.universe,identity:race.id,convergence:'native',aptitude:'singularity',training:'master',catalyst:catalyst.id};
     let option=w.options.find(o=>o.id===fixed[w.id]);
     if(w.form)option=w.options.find(o=>o.id===(ancestors.has(w.form.id)?w.form.id:`dormant-${w.form.id}`));
     if(!option)option=[...w.options].sort((a,b)=>{
      const score=o=>(o.tags??[]).filter(t=>wanted.has(t)).length*100+Object.values(o.bonus??{}).reduce((sum,n)=>sum+n,0);
      return score(b)-score(a);
     })[0];
     s=applyChoice(c,s,w,option.id);
     if(s.forms.includes(target.id)){found=true;break;}
    }
    if(found)break;
   }
   if(found)break;
  }
  assert.ok(found,`No legal witness for ${target.id}`);
 }
});
test('portraits use actual equipment and earned forms; tampered histories are rejected',()=>{
 const s=generate(c,{race:'rift-saiyan-shinigami',seed:'portrait'}),prompt=portraitPrompt(c,s);
 assert.match(prompt,/Saiyan–Shinigami/);assert.match(prompt,/Equipment and visible power details/);assert.match(prompt,/original adult/);
 for(const f of activeForms(c,s))assert.ok(prompt.includes(f.appearance));
 const bad=structuredClone(s);bad.history[1].optionId='db-angel-lineage';assert.throws(()=>replayCharacter(c,bad));
 assert.throws(()=>portraitPrompt(c,createCharacter(c)));
});
test('adding a universe, identity and conditional wheel needs only catalog data',()=>{
 const extended=structuredClone(c);
 extended.universes.push({id:'testworld',name:'Test World'});
 extended.races.push({...c.races[0],id:'test-origin',universe:'testworld',tags:['test-energy']});
 extended.wheels.push({id:'test-wheel',name:'Test Wheel',requires:{tags:['test-energy']},options:[{id:'test-power',name:'Test Power',weight:1,tags:[],requires:{},bonus:{skill:1}}]});
 assert.deepEqual(validateCatalog(extended),[]);
 const s=generate(extended,{race:'test-origin',seed:'extension'});assert.ok(s.history.some(h=>h.wheelId==='test-wheel'));assert.ok(s.complete);
});
