import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCharacter,generate,nextWheel,applyChoice,roll,replayCharacter,validateCatalog,rate,effectiveWeight,rangeValue,
 streamsFor,profileSummary,matches,portraitPrompt,CREATION} from '../../src/core/engine.js';
import {beginLife,nextJourneyWheel,applyJourneyChoice} from '../../src/journey/journey.js';
import {eligibilityNote} from '../../src/ui/forge-view.js';
import {stageForWheel} from '../../src/wheel/wheel-geometry.js';
import {reactionHistory} from '../../src/core/build-context.js';
import {chooseCommentary,validateCommentary} from '../../src/commentary/commentary.js';

const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const library=JSON.parse(await readFile('public/commentary/lines.json','utf8'));
const profileIds=new Set(catalog.wheels.filter(w=>w.since>1).map(w=>w.id));
const ORIGINAL_STATS=['power','speed','durability','control','skill','will','potential'];
const originalPath=history=>history.filter(h=>!profileIds.has(h.wheelId)).map(h=>`${h.wheelId}:${h.optionId}`);

function ruleTags(rule={},out=new Set()){
 for(const t of rule.tags??[])out.add(t);
 for(const part of [...(rule.all??[]),...(rule.any??[]),...(rule.not?[rule.not]:[])])ruleTags(part,out);
 return out;
}

test('the catalog validates and every new wheel is a ruleset 2 profile wheel with its own random stream',()=>{
 assert.deepEqual(validateCatalog(catalog),[]);
 assert.ok(profileIds.size>=25);
 for(const w of catalog.wheels.filter(w=>w.since>1)){assert.equal(w.stream,['velocity','might'].includes(w.id)?'extra':({3:'extra',4:'magnitude',5:'gifts'})[w.since]??'profile',w.id);assert.ok(w.slot||w.gift,w.id);assert.ok(w.note,w.id);}
 assert.equal(CREATION,10);
});

test('profile wheels before transformations cannot change any original gate or stat',()=>{
 const gates=new Set();
 for(const w of catalog.wheels.filter(w=>!w.since)){ruleTags(w.requires,gates);for(const o of w.options)ruleTags(o.requires,gates);}
 for(const f of catalog.forms)ruleTags(f.requires,gates);
 for(const i of catalog.rules.incompatibilities){i.tags.forEach(t=>gates.add(t));gates.add(i.unless);}
 const raceTags=new Set(catalog.races.flatMap(r=>r.tags));
 for(const w of catalog.wheels.filter(w=>w.since>1))for(const o of w.options){
  for(const tag of o.tags)assert.ok(!gates.has(tag)&&!raceTags.has(tag),`${w.id}/${o.id} grants original tag ${tag}`);
  if(!w.late)for(const stat of Object.keys(o.bonus))assert.ok(!ORIGINAL_STATS.includes(stat),`${w.id}/${o.id} changes ${stat} before transformations`);
 }
});

test('a seed gives the same original-wheel results in both rulesets (seed parity)',()=>{
 for(let i=0;i<600;i++){
  const seed=`parity-${i}`,classic=generate(catalog,{seed,creation:1}),full=generate(catalog,{seed,creation:5});
  assert.deepEqual(originalPath(full.history),originalPath(classic.history),seed);
  assert.deepEqual(full.forms,classic.forms,seed);
  for(const stat of ORIGINAL_STATS.filter(s=>s!=='potential'))assert.ok(full.stats[stat]<=classic.stats[stat]+55,seed);
 }
});

test('records without a ruleset replay on the original sequence; full profiles replay exactly',()=>{
 const classic=generate(catalog,{seed:'legacy',creation:1});
 assert.equal(classic.selections.creation,undefined);assert.equal(classic.profile,undefined);
 assert.ok(classic.history.every(h=>!profileIds.has(h.wheelId)));
 assert.deepEqual(replayCharacter(catalog,classic).history,classic.history);
 const full=generate(catalog,{seed:'modern'});
 assert.equal(full.selections.creation,10);
 const again=replayCharacter(catalog,JSON.parse(JSON.stringify(full)));
 assert.deepEqual(again.profile,full.profile);assert.deepEqual(again.stats,full.stats);
 // A full-profile history cannot be replayed as a classic record, and vice versa.
 assert.throws(()=>replayCharacter(catalog,{...full,selections:{...full.selections,creation:undefined}}));
 assert.throws(()=>replayCharacter(catalog,{...classic,selections:{...classic.selections,creation:2}}));
});

test('weightIf shifts odds only while its rule holds, and the recorded probability uses the shifted pool',()=>{
 const noble=catalog.wheels.find(w=>w.id==='background').options.find(o=>o.id==='noble');
 assert.equal(effectiveWeight(noble,{tags:[],stats:{}}),10);
 assert.equal(effectiveWeight(noble,{tags:['capital-born'],stats:{}}),20);
 assert.equal(effectiveWeight(noble,{tags:['capital-born','royal'],stats:{}}),60);
 // Walk a real run to the background wheel and check the pool it offers.
 let state=createCharacter(catalog,{creation:2,race:'db-earthling'});
 while(nextWheel(catalog,state).id!=='background'){const w=nextWheel(catalog,state);state=applyChoice(catalog,state,w,w.id==='kingdom'?'ninefold':w.options[0].id);}
 const wheel=nextWheel(catalog,state),pool=Object.fromEntries(wheel.options.map(o=>[o.id,o.weight]));
 assert.equal(pool.noble,20);assert.equal(pool.street,15*1.3);assert.equal(pool.scholar,12);
 const total=wheel.options.reduce((n,o)=>n+o.weight,0);
 assert.equal(applyChoice(catalog,state,wheel,'noble').history.at(-1).probability,20/total);
});

test('conditional wheels and options follow the established character',()=>{
 let armed=0,unarmed=0,limits=0;
 for(let i=0;i<400;i++){
  const s=generate(catalog,{seed:`cond-${i}`}),ids=new Set(s.history.map(h=>h.wheelId));
  if(s.tags.includes('armed')){armed++;assert.ok(ids.has('weapon')&&ids.has('weapon-mastery'));}
  else {unarmed++;assert.ok(!ids.has('weapon')&&!ids.has('weapon-mastery'));}
  assert.equal(ids.has('transformation-limit'),s.forms.length>0);
  if(ids.has('transformation-limit'))limits++;
  if(s.profile.occupation==='ruler')assert.ok(s.tags.includes('royal-blood'));
  if(s.profile.occupation==='knight')assert.ok(['gentry','royal-blood','highborn','military-family'].some(t=>s.tags.includes(t)));
  if(s.profile.weapon==='katana')assert.ok(s.tags.includes('blade-style'));
  if(['venerable','centuries','ancient','primeval','mountains','world','sun','galaxy'].includes(s.profile.age))assert.ok(!s.tags.includes('human'));
  // Late wheels come after every transformation wheel.
  const lastForm=s.history.findLastIndex(h=>h.wheelId.startsWith('form:')),firstLate=s.history.findIndex(h=>catalog.wheels.find(w=>w.id===h.wheelId)?.late);
  if(lastForm>=0&&firstLate>=0)assert.ok(lastForm<firstLate);
 }
 assert.ok(armed>50&&unarmed>50&&limits>10,`${armed}/${unarmed}/${limits}`);
});

test('sequences differ between characters',()=>{
 const sequences=new Set();
 for(let i=0;i<200;i++)sequences.add(generate(catalog,{seed:`variety-${i}`}).history.map(h=>h.wheelId).join());
 assert.ok(sequences.size>150,`${sequences.size} distinct wheel orders`);
});

test('age and height values are deterministic, inside their band and use no gameplay randomness',()=>{
 const a=generate(catalog,{seed:'ages'}),b=generate(catalog,{seed:'ages'});
 assert.equal(a.profile.ageValue,b.profile.ageValue);
 for(let i=0;i<200;i++){
  const s=generate(catalog,{seed:`range-${i}`});
  for(const slot of ['age','height']){
   const option=catalog.wheels.filter(w=>w.slot===slot&&!w.until).flatMap(w=>w.options).find(o=>o.id===s.profile[slot]);
   const value=s.profile[`${slot}Value`];assert.ok(value>=option.range[0]&&value<=option.range[1],`${slot} ${value}`);
  }
 }
 const state={selections:{seed:'x'},id:'y'};assert.equal(rangeValue(state,'age',[18,24]),rangeValue(state,'age',[18,24]));
});

test('seeded runs resume on the right stream after a reload',()=>{
 const seed='resume',whole=generate(catalog,{seed});
 let state=createCharacter(catalog,{seed,creation:CREATION});
 for(let step=0;!state.complete;step++){
  const rng=streamsFor(catalog,state.selections,state.history);// as if the page reloaded before every roll
  state=roll(catalog,state,rng).state;
 }
 assert.deepEqual(state.history,whole.history);
});

test('ratings: classic records keep the original combat formula; full profiles count the new stats',()=>{
 const classic=generate(catalog,{seed:'rating',creation:1}),full=generate(catalog,{seed:'rating'});
 const r=rate(catalog,classic),w=catalog.rules.rating.combat;
 assert.equal(r.combat,Math.round(Object.entries(w).reduce((n,[k,v])=>n+(r.stats[k]??0)*v,0)));
 const f=rate(catalog,full),w2=catalog.rules.rating.combatV2;
 assert.ok(Math.abs(Object.values(w2).reduce((a,b)=>a+b,0)-1)<1e-9);
 assert.equal(f.combat,Math.round(Object.entries(w2).reduce((n,[k,v])=>n+(f.stats[k]??0)*v,0)));
 for(const stat of ['endurance','agility','reflexes','iq','battleIq','wisdom','resistance','mastery'])assert.ok(Number.isFinite(f.stats[stat]),stat);
});

test('profile summary, portrait prompt and commentary see the profile',()=>{
 const s=generate(catalog,{seed:'summary'}),summary=profileSummary(catalog,s);
 assert.equal(summary.length,s.history.filter(h=>catalog.wheels.find(w=>w.id===h.wheelId)?.slot).length);
 assert.ok(summary.find(p=>p.slot==='age').number>=18);
 assert.match(portraitPrompt(catalog,s),/Apparent age \d+/);
 assert.deepEqual(validateCommentary(library),[]);
 const context=reactionHistory(catalog,s).at(-1).context;
 for(const key of ['iq','battleIq','wisdom','wheelGroup'])assert.ok(key in context,key);
 // The brief's "zero battle IQ" moment: find a run that rolls it with real strength and check the line fires.
 for(let i=0;i<3000;i++){
  const c=generate(catalog,{seed:`biq-${i}`}),trace=reactionHistory(catalog,c),at=trace.find(t=>t.entry.wheelId==='battle-iq'&&t.entry.optionId==='abysmal'&&t.context.power>=50);
  if(!at)continue;
  const line=chooseCommentary(at,library,{seed:c.id,frequency:'often'});
  assert.equal(line?.id,'zero-battle-iq-power');return;
 }
 assert.fail('no zero battle IQ run found');
});

test('matches supports max and transformation-count gates',()=>{
 const state={tags:[],stats:{durability:30},forms:['a']};
 assert.ok(matches({max:{durability:40}},state));assert.ok(!matches({max:{durability:20}},state));
 assert.ok(matches({forms:1},state));assert.ok(!matches({forms:2},state));
 assert.ok(validateCatalog({...catalog,wheels:[{id:'x',options:[{id:'a',weight:1,requires:{forms:0}}]}]}).some(e=>/transformation count/.test(e)));
});

test('ruleset 3 gives everyone strength, speed, fighting skill and a weapon answer without moving ruleset 2 results',()=>{
 const added=new Set(catalog.wheels.filter(w=>w.since===3).map(w=>w.id)),late=new Set(catalog.wheels.filter(w=>w.late).map(w=>w.id));
 for(let i=0;i<300;i++){
  const seed=`three-${i}`,two=generate(catalog,{seed,creation:2}),three=generate(catalog,{seed,creation:3});
  for(const slot of ['age','height','background','personality','iq','power','speed','skill'])assert.ok(slot in three.profile,`${seed} ${slot}`);
  assert.equal(Number('weapon' in three.profile)+Number('sidearm' in three.profile),1,seed);
  assert.ok(!two.history.some(h=>added.has(h.wheelId)));
  const early=s=>s.history.filter(h=>!late.has(h.wheelId)).map(h=>`${h.wheelId}:${h.optionId}`);
  assert.deepEqual(early(three),early(two),seed);
  assert.deepEqual(replayCharacter(catalog,two).history,two.history);
 }
});

test('ruleset 4 adds Power and Power mastery independently and keeps every ruleset 3 result',()=>{
 const wheels=catalog.wheels.filter(w=>w.since===4);
 assert.deepEqual(wheels.map(w=>w.slot),['powerLevel','powerMastery']);
 for(const o of wheels.flatMap(w=>w.options)){assert.deepEqual(o.bonus,{});assert.equal(o.weightIf,undefined);}
 const combos=new Set();
 for(let i=0;i<600;i++){
  const seed=`four-${i}`,three=generate(catalog,{seed,creation:3}),four=generate(catalog,{seed,creation:4});
  const rolled=new Map(four.history.map(h=>[h.wheelId,h.optionId]));
  for(const h of three.history)assert.equal(rolled.get(h.wheelId),h.optionId,`${seed} ${h.wheelId}`);
  assert.deepEqual(four.stats,three.stats);
  combos.add(`${four.profile.powerLevel}/${four.profile.powerMastery}`);
 }
 assert.ok(combos.size>40,`${combos.size} combinations`);
 assert.match(portraitPrompt(catalog,generate(catalog,{seed:'scale'})),/Supernatural power: /);
});

test('ruleset 6 age spans young adult to older than the galaxy and leaves the other wheels in place',()=>{
 const age=catalog.wheels.find(w=>w.id==='age-span');
 assert.equal(age.options.length,12);assert.equal(age.options.at(-1).name,'Older than the galaxy');
 for(let i=1;i<age.options.length;i++)assert.equal(age.options[i].range[0]>age.options[i-1].range[1],true);
 const seen=new Set();
 for(let i=0;i<1500;i++){
  const seed='six-'+i,five=generate(catalog,{seed,creation:5}),six=generate(catalog,{seed});
  seen.add(six.profile.age);
  assert.ok(six.profile.ageValue>=18);
  assert.equal(six.history.some(h=>h.wheelId==='age'),false);assert.equal(five.history.some(h=>h.wheelId==='age-span'),false);
  assert.deepEqual(six.history.slice(0,5).map(h=>h.optionId),five.history.slice(0,5).map(h=>h.optionId),seed);// up to Homeland nothing moves
  assert.deepEqual(replayCharacter(catalog,five).history,five.history);
 }
 assert.ok(seen.size>=9,[...seen].join());
 let galaxy=0;for(let i=0;i<4000;i++){const s=generate(catalog,{seed:'dragon-'+i,race:'ft-dragon'});if(s.profile.age==='galaxy'){galaxy++;assert.ok(s.profile.ageValue>=13.6e9);}}
 assert.ok(galaxy>0);
});

test('ruleset 7 gives every eligible option of a feature wheel the same chance; ruleset 6 keeps its odds',()=>{
 const features=catalog.wheels.filter(w=>w.even);
 assert.ok(features.length>=24);
 for(const seed of ['e7-a','e7-b','e7-c']){
  let state=createCharacter(catalog,{seed,creation:7});
  for(let i=0;i<80&&!state.complete;i++){
   const wheel=nextWheel(catalog,state);if(!wheel)break;
   const source=catalog.wheels.find(w=>w.id===wheel.id);
   if(source?.even)assert.ok(wheel.options.every(o=>o.weight===1),`${wheel.id} is not even`);
   state=applyChoice(catalog,state,wheel,wheel.options[0].id);
  }
 }
 // The same wheel at ruleset 6 still carries its original, uneven weights.
 let s6=createCharacter(catalog,{seed:'e6',creation:6}),seen=false;
 for(let i=0;i<80&&!s6.complete;i++){const wheel=nextWheel(catalog,s6);if(!wheel)break;if(wheel.id==='iq'){seen=true;assert.ok(new Set(wheel.options.map(o=>o.weight)).size>1);}s6=applyChoice(catalog,s6,wheel,wheel.options[0].id);}
 assert.ok(seen);
});

test('ruleset 8 offers the longer height, background, IQ and speed wheels, and only replaces those four',()=>{
 const names=id=>catalog.wheels.find(w=>w.id===id).options.map(o=>o.name);
 const height=catalog.wheels.find(w=>w.id==='stature').options;
 assert.equal(height[0].name,'3′11″');assert.equal(height.at(-1).name,'20′0″');
 for(const o of height){const [ft,inch]=o.name.match(/\d+/g).map(Number);assert.equal(o.range[0],Math.round((ft*12+inch)*2.54));assert.equal(o.range[1],o.range[0]);}
 assert.equal(names('intellect')[0],'Dumb as a rock');assert.deepEqual(names('intellect').slice(-2),['Outerversal IQ','Omniscient']);
 assert.deepEqual(names('velocity'),['Slow','Normal','Athletic human','Subsonic','Transonic','Supersonic','Relativistic','Light speed','FTL','Infinite speed','Immeasurable','Omnipresent','Boundless']);
 assert.ok(names('backstory').length>=2*names('background').length);
 for(const id of ['intellect','velocity']){const d=catalog.wheels.find(w=>w.id===id).options.map(o=>Object.values(o.bonus)[0]??0);assert.deepEqual(d,[...d].sort((a,b)=>a-b));}
 const swap={stature:'height',backstory:'background',intellect:'iq',velocity:'speed'},seen=new Set();
 for(let i=0;i<400;i++){
  const seed='eight-'+i,eight=generate(catalog,{seed,creation:8}),seven=generate(catalog,{seed,creation:7});
  for(const h of eight.history)seen.add(h.wheelId+':'+h.optionId);
  for(const old of Object.values(swap)){assert.ok(!eight.history.some(h=>h.wheelId===old));assert.equal(seven.history.filter(h=>h.wheelId===old).length,1);}
  // Same wheel order up to the first wheel whose gate can depend on the new results.
  const order=s=>s.history.slice(0,8).map(h=>swap[h.wheelId]??h.wheelId);assert.deepEqual(order(eight),order(seven),seed);
  if(eight.tags.includes('human'))assert.ok(eight.profile.heightValue<=274,seed);
  assert.deepEqual(replayCharacter(catalog,JSON.parse(JSON.stringify(eight))).stats,eight.stats);
 }
 for(const id of Object.keys(swap))for(const o of catalog.wheels.find(w=>w.id===id).options)assert.ok(seen.has(id+':'+o.id),id+':'+o.id+' never rolled');
 assert.equal(stageForWheel(catalog.wheels.find(w=>w.id==='intellect'),8),'identity');
});

test('ruleset 9 offers every inch from 3′11″ to 20′0″ to every character, and changes only the height wheel',()=>{
 const wheel=catalog.wheels.find(w=>w.id==='every-height');
 assert.deepEqual(wheel.options.map(o=>o.name),Array.from({length:194},(_,i)=>`${Math.floor((47+i)/12)}′${(47+i)%12}″`));
 assert.equal(new Set(wheel.options.map(o=>o.range[0])).size,194);
 for(const race of catalog.races){
  let s=createCharacter(catalog,{race:race.id,creation:9});
  while(nextWheel(catalog,s).id!=='every-height'){const w=nextWheel(catalog,s);s=applyChoice(catalog,s,w,w.options[0].id);}
  const {options}=nextWheel(catalog,s);assert.equal(options.length,194,race.id);assert.ok(options.every(o=>o.weight===1));
 }
 for(let i=0;i<150;i++){
  const seed='nine-'+i,nine=generate(catalog,{seed,creation:9}),eight=generate(catalog,{seed,creation:8});
  assert.equal(nine.history.filter(h=>h.wheelId==='every-height').length,1);assert.ok(!nine.history.some(h=>['height','stature'].includes(h.wheelId)));
  const same=s=>s.history.slice(0,8).filter(h=>!['stature','every-height'].includes(h.wheelId)).map(h=>h.wheelId+':'+h.optionId);
  assert.deepEqual(same(nine),same(eight),seed);
  assert.deepEqual(replayCharacter(catalog,JSON.parse(JSON.stringify(nine))).stats,nine.stats);
 }
});

test('ruleset 10 runs strength from Weak to Boundless, evenly, and changes only that wheel',()=>{
 const wheel=catalog.wheels.find(w=>w.id==='might'),seen=new Set();
 assert.deepEqual(wheel.options.map(o=>o.name),['Weak','Average','Above average','Street level','Wall level','Building level','City level','Mountain level','Island level','Country level','Continent level',
  'Moon level','Planetary','Star level','Solar system level','Galaxy level','Multiversal','Hyperversal','Boundless']);
 const deltas=wheel.options.map(o=>o.bonus.power??0);assert.ok(deltas.every((d,i)=>!i||d>deltas[i-1]));assert.ok(wheel.options.every(o=>o.weight===1)&&wheel.even);
 for(let i=0;i<400;i++){
  const seed='ten-'+i,ten=generate(catalog,{seed}),nine=generate(catalog,{seed,creation:9}),rolls=s=>s.history.filter(h=>!['strength','might'].includes(h.wheelId)).map(h=>h.wheelId+':'+h.optionId);
  assert.deepEqual(rolls(ten),rolls(nine),seed);assert.equal(ten.history.filter(h=>h.wheelId==='might').length,1);assert.ok(!ten.history.some(h=>h.wheelId==='strength'));
  assert.equal(nine.history.filter(h=>h.wheelId==='strength').length,1);seen.add(ten.profile.power);
  assert.deepEqual(replayCharacter(catalog,JSON.parse(JSON.stringify(ten))).stats,ten.stats);
 }
 assert.equal(seen.size,19);
});

test('studying on the journey reopens the IQ wheel of the character’s own ruleset',()=>{
 for(const [creation,last] of [[7,'beyond'],[8,'omniscient']]){
  const life=beginLife(catalog,generate(catalog,{seed:'study',creation}));life.life.queue=['study'];
  const wheel=nextJourneyWheel(catalog,life);assert.equal(wheel.options.at(-1).id,last);
  assert.equal(applyJourneyChoice(catalog,life,wheel,last).profile.iq,last);
 }
});

test('the odds note never claims shifted odds on an equal-odds wheel',()=>{
 for(const creation of [6,7]){
  let s=createCharacter(catalog,{creation,race:'db-earthling'});
  while(nextWheel(catalog,s).id!=='background'){const w=nextWheel(catalog,s);s=applyChoice(catalog,s,w,w.id==='kingdom'?'ninefold':w.options[0].id);}
  assert.equal(eligibilityNote(catalog,s,nextWheel(catalog,s)).includes('makes Noble house 2× as likely'),creation===6);
 }
});
