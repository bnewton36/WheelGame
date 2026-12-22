import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {generate,seededRandom} from '../../src/core/engine.js';
import {reactionHistory} from '../../src/core/build-context.js';
import {validateCommentary,chooseCommentary,inspectCommentary,fillLine,commentaryContext} from '../../src/commentary/commentary.js';
import {sanitizeCommentary,recordCommentary,characterTimeline} from '../../src/core/character-record.js';
import {loadCommentaryPrefs,saveCommentaryPrefs} from '../../src/commentary/commentary-store.js';
const catalog=JSON.parse(await readFile(new URL('../../data/catalog.json',import.meta.url),'utf8'));
const library=JSON.parse(await readFile(new URL('../../public/commentary/lines.json',import.meta.url),'utf8'));

// Plays commentary over a whole character the way the game does: record, then decide the next roll.
function narrate(character,{frequency='often',recent=[]}={}){
 let commentary=[];const said=[];
 for(const snapshot of reactionHistory(catalog,character)){
  const line=chooseCommentary(snapshot,library,{commentary,recent,frequency,seed:character.id});
  said.push(line);if(line)commentary=[...commentary,{roll:snapshot.context.rolls,id:line.id,mood:line.mood,text:line.text}];
 }
 return {said,commentary};
}

test('the shipped library is valid and every mood maps to real reaction categories',async()=>{
 assert.deepEqual(validateCommentary(library),[]);
 const manifest=JSON.parse(await readFile(new URL('../../public/reactions/manifest.json',import.meta.url),'utf8')),ids=new Set(manifest.categories.map(c=>c.id));
 for(const list of Object.values(library.moods))for(const id of list)assert.ok(ids.has(id),id);
 assert.ok(library.lines.some(l=>l.text==='Bro should have been a warrior.'));
 assert.ok(library.lines.some(l=>l.text==='We might have accidentally created the final boss.'));
 assert.ok(validateCommentary({...library,lines:[...library.lines,{id:'bad',text:'{nope}',mood:'hype',priority:5,when:{metric:'rolls',op:'gte',value:1}}]}).some(e=>e.includes('Unknown template')));
 assert.ok(validateCommentary({...library,lines:[{...library.lines[0],when:{metric:'secret',op:'eq',value:1}}]}).some(e=>e.includes('Invalid rule')));
});

test('commentary speaks on roughly the reference share of rolls, never repeats a line in a run, and skips pinned origins',()=>{
 let rolls=0,spoken=0;
 for(let i=0;i<120;i++){
  const character=generate(catalog,{seed:`talk-${i}`},seededRandom(`talk-${i}`)),{said}=narrate(character);
  const ids=said.filter(l=>l&&!l.id.startsWith('generic-')).map(l=>l.id);assert.equal(new Set(ids).size,ids.length,'repeated line');
  for(const [k,entry] of character.history.entries()){if(entry.pinned){assert.equal(said[k],null);continue;}rolls++;spoken+=Number(!!said[k]);}
 }
 const share=spoken/rolls;assert.ok(share>.5&&share<.75,`spoke on ${(share*100).toFixed(1)}% of rolls`);
 const pinned=generate(catalog,{seed:'pin',universe:'db',race:catalog.races.find(r=>r.universe==='db').id},seededRandom('pin'));
 assert.equal(narrate(pinned).said[0],null);
});

test('frequency settings order the amount of commentary and "off" is silent',()=>{
 const count=frequency=>{let n=0;for(let i=0;i<60;i++)n+=narrate(generate(catalog,{seed:`f-${i}`},seededRandom(`f-${i}`)),{frequency}).said.filter(Boolean).length;return n;};
 const often=count('often'),sometimes=count('sometimes'),rarely=count('rarely');
 assert.ok(often>sometimes&&sometimes>rarely&&rarely>0,`${often} ${sometimes} ${rarely}`);assert.equal(count('off'),0);
});

test('decisions are deterministic and leave the gameplay random stream untouched',()=>{
 const a=generate(catalog,{seed:'same'},seededRandom('same'));
 assert.deepEqual(narrate(a).said,narrate(a).said);
 const b=generate(catalog,{seed:'same'},seededRandom('same'));assert.deepEqual(a.history,b.history);
});

test('major moments are always called out and runs of lines get a breather',()=>{
 const snapshot=reactionHistory(catalog,generate(catalog,{seed:'major'},seededRandom('major'))).find(s=>!s.entry.pinned);
 const forced=structuredClone(snapshot);forced.context={...forced.context,rarity:'mythic',probability:.0005,bad:0,verdict:2,pinned:0};
 for(let k=0;k<20;k++)assert.ok(inspectCommentary(forced,library,{seed:`m${k}`}).speak);
 const ordinary=structuredClone(snapshot);ordinary.context={...ordinary.context,rare:0,bad:0,rarity:'common',probability:.4,rolls:5};
 const run=[1,2,3,4].map(roll=>({roll,id:`x${roll}`,mood:'hype'}));
 const quiet=inspectCommentary(ordinary,library,{commentary:run,seed:'q'});
 if(quiet.rows.every(r=>r.line.priority<90||r.blocked)){assert.equal(quiet.speak,false);assert.match(quiet.reason,/Breather/);}
});

test('templates fill from the roll and context metrics are derived from stats',()=>{
 const snapshot=reactionHistory(catalog,generate(catalog,{seed:'fill'},seededRandom('fill'))).at(-1);
 const context=commentaryContext(snapshot,[{roll:1,id:'a',mood:'hype'}]);
 assert.ok(['power','speed','durability','control','skill','will','potential'].includes(context.topStat));assert.ok(context.topValue>=context.lowValue);
 assert.equal(fillLine('{result} at {chance}',{entry:snapshot.entry,context}),`${snapshot.entry.name} at ${+(snapshot.entry.probability*100).toPrecision(3)}%`);
});

test('character record keeps one clean line per real roll and builds a chronological timeline',()=>{
 const character=generate(catalog,{seed:'record'},seededRandom('record')),n=character.history.length;
 assert.deepEqual(sanitizeCommentary([{roll:0,text:'x'},{roll:n+1,text:'x'},{roll:1,text:'  hi\nthere '},{roll:1,text:'second',mood:'evil',source:'web'},{roll:2,text:''},null],n),[{roll:1,id:'line',text:'second',mood:'deadpan',source:'curated',cutaway:false}]);
 let state=recordCommentary(character,{roll:2,id:'a',text:'first',mood:'hype',source:'ai',cutaway:true});state=recordCommentary(state,{roll:2,id:'b',text:'replaced',mood:'roast'});
 assert.equal(state.commentary.length,1);assert.equal(state.commentary[0].text,'replaced');assert.equal(character.commentary,undefined);
 const timeline=characterTimeline(catalog,state);
 assert.equal(timeline.length,n);assert.deepEqual(timeline.map(e=>e.roll),Array.from({length:n},(_,i)=>i+1));
 assert.equal(timeline[1].commentary.text,'replaced');assert.equal(timeline[0].result,character.history[0].name);
 assert.ok(timeline.some(e=>Object.keys(e.statChanges).length),'stat changes recorded');
});

test('commentary preferences persist and tolerate bad storage',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 assert.deepEqual(loadCommentaryPrefs(storage),{frequency:'always',ai:false,recent:[]});
 saveCommentaryPrefs({frequency:'rarely',ai:true,recent:['a',3,'b']},storage);assert.deepEqual(loadCommentaryPrefs(storage),{frequency:'rarely',ai:true,recent:['a','b']});
 store.set('fatebound.commentary.v1','nope');assert.equal(loadCommentaryPrefs(storage).frequency,'always');
});

test('"Every roll" comments on every rolled choice, including ordinary ones',()=>{
 for(let i=0;i<40;i++){
  const c=generate(catalog,{seed:`e-${i}`},seededRandom(`e-${i}`)),said=narrate(c,{frequency:'always'}).said;
  const rolled=c.history.filter(h=>!h.pinned).length;
  assert.equal(said.filter(Boolean).length,rolled,`${c.id}: ${said.filter(Boolean).length}/${rolled}`);
 }
});
