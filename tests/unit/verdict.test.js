import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {generate} from '../../src/core/engine.js';
import {reactionHistory,auraChange} from '../../src/core/build-context.js';
import {rollVerdict,VERDICTS} from '../../src/core/roll-verdict.js';
import {matchesReaction,createReactionMemory,prepareMemory,chooseReaction,suitsVerdict} from '../../src/reactions/reactions.js';
import {chooseCommentary} from '../../src/commentary/commentary.js';
const read=async f=>JSON.parse(await readFile(f,'utf8'));
const catalog=await read('data/catalog.json'),manifest=await read('public/reactions/manifest.json'),library=await read('public/commentary/lines.json');
const wheel=id=>catalog.wheels.find(w=>w.id===id),verdict=(id,option)=>rollVerdict(wheel(id),wheel(id).options.find(o=>o.id===option));

test('every authored verdict names a real wheel and option',()=>{
 for(const [id,options] of Object.entries(VERDICTS)){
  if(['universe','identity','convergence'].includes(id))continue;
  assert.ok(wheel(id),id);for(const o of Object.keys(options))if(o!=='*')assert.ok(wheel(id).options.some(x=>x.id===o),id+'/'+o);
 }
});

test('verdicts follow what a result means, never how rare it is',()=>{
 assert.equal(verdict('every-height','ft-3-11'),-2);assert.equal(verdict('every-height','ft-5-2'),-1);assert.equal(verdict('every-height','ft-5-9'),0);assert.equal(verdict('every-height','ft-6-5'),1);
 assert.equal(verdict('power-level','nonexistent'),-2);assert.equal(verdict('power-level','boundless'),2);assert.equal(verdict('intellect','rock'),-2);assert.equal(verdict('velocity','slow'),-2);
 assert.equal(verdict('might','weak'),-2);assert.equal(verdict('might','ordinary'),-1);assert.equal(verdict('might','above-average'),0);assert.equal(verdict('might','city'),1);assert.equal(verdict('might','boundless'),2);
 assert.equal(verdict('weakness','glass-jaw'),-2);assert.equal(verdict('power-drawback','no-drawback'),2);assert.equal(verdict('kingdom','sunforge'),0);
 for(const id of ['weapon','power-level','aptitude'])for(const o of wheel(id).options){
  const heavy={...wheel(id),options:wheel(id).options.map(x=>({...x,weight:x===o?1e6:1}))},light={...wheel(id),options:wheel(id).options.map(x=>({...x,weight:x===o?1e-6:1}))};
  assert.equal(rollVerdict(heavy,o),rollVerdict(light,o));
 }
});

test('a rare result is only lucky when it helps, and earns aura only then',()=>{
 const lucky=manifest.categories.find(c=>c.id==='lucky').when,rare={rare:1,bad:0};
 assert.equal(matchesReaction(lucky,{...rare,verdict:0}),false);assert.equal(matchesReaction(lucky,{...rare,verdict:-2}),false);assert.equal(matchesReaction(lucky,{...rare,verdict:1}),true);
 const base={pinned:0,bad:false,miss:false,awakened:false,probability:.0005,combatGain:0,recovery:false};
 assert.equal(auraChange({...base,verdict:0}),0);assert.equal(auraChange({...base,verdict:1}),10000);assert.ok(auraChange({...base,bad:true,verdict:-2})<0);
});

test('bad rolls are roasted, awful ones always, without repeating an insult across characters',()=>{
 let recent=[],bad=0;
 for(let i=0;i<25;i++){
  let commentary=[],memory=createReactionMemory();
  for(const s of reactionHistory(catalog,generate(catalog,{seed:'roast-'+i}))){
   const c=s.context,line=chooseCommentary(s,library,{commentary,recent,frequency:'always',seed:'r'+i});
   memory=prepareMemory(memory,'r'+i,c.rolls);const event=chooseReaction(s,manifest,memory,'r'+i);
   if(event&&c.verdict===-2)assert.ok(suitsVerdict(manifest.categories.find(x=>x.id===event.category),c),event.ruleId+' for '+s.entry.name);
   if(c.verdict<0){bad++;assert.ok(!['hype','wholesome','aura','comeback'].includes(line.mood),s.entry.name+': '+line.text);assert.ok(!recent.includes(line.id),line.id);}
   if(c.verdict===-2)assert.ok(chooseCommentary(s,library,{commentary:[],seed:'s'+i+c.rolls,frequency:'rarely'}),'silent on '+s.entry.name);
   if(!line)continue;recent=[...recent.filter(x=>x!==line.id),line.id].slice(-120);commentary=[...commentary,{roll:c.rolls,id:line.id,mood:line.mood,text:line.text}];
  }
 }
 assert.ok(bad>120);
});

test('3′11″ gets a different insult every time until the bank runs dry',()=>{
 const option=wheel('every-height').options[0];
 const real=reactionHistory(catalog,generate(catalog,{seed:'short'})).find(s=>s.entry.wheelId==='every-height');
 const snapshot={entry:{...real.entry,optionId:option.id,name:option.name,value:option.range[0]},context:{...real.context,bad:1,verdict:-2,badStreak:1,rare:0,combat:30,setback:'',topValue:0}};
 const heard=[];for(let i=0;i<10;i++){const line=chooseCommentary(snapshot,library,{recent:heard,frequency:'always',seed:'t'+i});assert.ok(!heard.includes(line.id));assert.equal(line.mood,'roast');heard.push(line.id);}
 assert.ok(library.lines.some(l=>l.text==='Damn bro, really… you\'re {result}? You\'re cooked.'));
});

test('imported pack media are stills that keep their source and one sound each',()=>{
 const clips=manifest.categories.flatMap(c=>c.assets).filter(a=>a.id.startsWith('mega-'));assert.ok(new Set(clips.map(a=>a.family)).size>=100);
 for(const a of clips){assert.ok(a.sound&&!a.clip&&!a.nativeAudio,a.id);assert.match(a.src,/\.jpg$/);assert.ok(a.gain>0&&a.gain<=1);assert.match(a.license.source,/^https:/);assert.match(a.license.name,/unverified/);}
});
