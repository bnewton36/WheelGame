import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SCENES,sceneId,readScene,saveScene} from '../../src/ui/environment/catalog.js';
import {ENVIRONMENTS} from '../../src/ui/environment/scenes/index.js';
import {QUALITY,LAYERS} from '../../src/ui/environment/engine.js';

const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};

test('every menu scene except Black has exactly one environment definition, in menu order',()=>{
 assert.deepEqual(ENVIRONMENTS.map(e=>e.id),SCENES.filter(s=>s.id!=='black').map(s=>s.id));
 for(const e of ENVIRONMENTS){
  assert.equal(e.name,SCENES.find(s=>s.id===e.id).name,e.id);
  assert.equal(typeof e.frame,'string',e.id);assert.match(e.frame,/vec3 shade\(vec2 suv\)/,e.id);
  if(e.photo)assert.match(e.analyze,/void bake\(vec2 uv,out vec4 col,out vec4 aux\)/,e.id);
  else assert.match(e.bake,/void bake\(vec2 uv,out vec4 col,out vec4 aux\)/,e.id);
  for(const p of e.particles??[])assert.match(p.code,/P particle\(float i,float t\)/,e.id);
 }
});

test('the saved scene falls back to Black when missing or unknown',()=>{
 const s=memory();assert.equal(readScene(s),'black');
 saveScene('shrine',s);assert.equal(readScene(s),'shrine');
 saveScene('nope',s);assert.equal(readScene(s),'black');
 assert.equal(sceneId('city'),'city');assert.equal(readScene(null),'black');
});

test('photo environments ship WebP variants no wider than their master, so nothing is upscaled',async()=>{
 const manifest=JSON.parse(await readFile('public/environments/manifest.json','utf8'));
 for(const e of ENVIRONMENTS.filter(x=>x.photo)){
  const entry=manifest.images[e.photo.image];assert.ok(entry,e.id);
  assert.ok(entry.variants.some(v=>v.format==='webp'&&v.width===entry.master[0]),`${e.id} has a full-size variant`);
  for(const v of entry.variants){assert.ok(v.width<=entry.master[0],v.src);await readFile('.'+v.src);}
 }
});

test('quality levels scale work monotonically and layers are distinct bits',()=>{
 const q=['low','medium','high','ultra'].map(k=>QUALITY[k]);
 for(let i=1;i<q.length;i++){assert.ok(q[i].master>=q[i-1].master);assert.ok(q[i].particles>=q[i-1].particles);assert.ok(q[i].scale>=q[i-1].scale);}
 assert.equal(QUALITY.ultra.master,3840);
 const bits=Object.values(LAYERS);assert.equal(new Set(bits).size,bits.length);for(const b of bits)assert.equal(b&(b-1),0);
});
