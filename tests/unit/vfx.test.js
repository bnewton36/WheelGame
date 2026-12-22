import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {RARITY_FX} from '../../src/wheel/wheel-fx-registry.js';
import {layoutWheel,landingRotation,segmentAt,TAU} from '../../src/wheel/wheel-geometry.js';
import {VFX_PRESETS,SHADER_TIER,presetFor} from '../../src/vfx/presets.js';
import {VFX_QUALITY,particleCap,MAX_PARTICLES} from '../../src/vfx/quality.js';
import {VfxSim,SegmentTable,MAX_BOLTS} from '../../src/vfx/sim.js';
import {glStart,R1,wrapPi} from '../../src/vfx/geometry.js';
import {segFS,compFS,quadFS} from '../../src/vfx/shaders.js';
import {generate} from '../../src/core/engine.js';

function tableFor(segments){
 const t=new SegmentTable();let n=0;
 for(const s of segments){const p=presetFor(s.rarity);if(p.shaderTier<SHADER_TIER.SHEEN)continue;
  t.a0[n]=glStart(s);t.w[n]=s.arc;t.tier[n]=p.shaderTier;t.energy[n]=p.external*p.intensity;t.len[n]=p.length;t.emit[n]=p.emit;t.density[n]=p.density;t.rate[n]=p.emitRate;t.burst[n]=p.landBurst;n++;}
 t.n=n;return t;
}
const allTiers=()=>layoutWheel(Object.keys(RARITY_FX).map(id=>({id,name:id,weight:1,fx:id})),{demo:true});

test('every rarity in the game has a VFX preset; only Dimensional tiers have their own look',()=>{
 for(const id of Object.keys(RARITY_FX))assert.ok(VFX_PRESETS[id],`missing preset for ${id}`);
 assert.equal(VFX_PRESETS.legendary.shaderTier,SHADER_TIER.SOLAR);
 assert.equal(VFX_PRESETS.outerversal.shaderTier,SHADER_TIER.LICHTENBERG);
 assert.equal(VFX_PRESETS.boundless.shaderTier,SHADER_TIER.TEAR);
 for(const id of ['mythic','divine','multiversal']){assert.equal(VFX_PRESETS[id].shaderTier,SHADER_TIER.EPIC);assert.equal(VFX_PRESETS[id].todo,'awaiting design');}
 for(const p of Object.values(VFX_PRESETS))for(const k of ['intensity','internal','external','length','emit','turbulence','distortion','density','speed'])assert.equal(typeof p[k],'number');
});

test('quality presets cover octaves 3–6 and monotonic budgets',()=>{
 assert.deepEqual(Object.values(VFX_QUALITY).map(q=>q.octaves),[3,4,5,6]);
 const caps=Object.values(VFX_QUALITY).map(q=>particleCap(q));for(let i=1;i<caps.length;i++)assert.ok(caps[i]>caps[i-1]);
 assert.ok(caps.at(-1)<=MAX_PARTICLES);
});

test('only approach C is ported',()=>{
 for(const src of [segFS(true),segFS(false),compFS(true),quadFS(true)]){assert.doesNotMatch(src,/uAp/);assert.match(src,/^#version 300 es/);}
});

test('segment angles map to GL space with the pointer at the top',()=>{
 const segments=layoutWheel([{id:'a',weight:3},{id:'b',weight:1},{id:'c',weight:.02}]);
 for(let k=0;k<400;k++){const rotation=(k*.731)%40-20,local=-Math.PI/2-rotation;
  if(segments.some(s=>Math.abs(wrapPi(local-s.start))<1e-6))continue;// exact boundaries are ties
  const under=segmentAt(segments,-Math.PI/2-rotation),gl=Math.PI/2,angle=-rotation;// pointer (GL) and wheel angle
  const hit=segments.find(s=>{const u=((gl-angle-glStart(s))%TAU+TAU)%TAU;return u<s.arc;});
  assert.equal(hit.option.id,under.option.id);}
});

test('simulation stays inside its pre-allocated pools and never grows them',()=>{
 const segs=tableFor(allTiers()),sim=new VfxSim(7),excite=new Float32Array(24).fill(1.5),opt={budget:1.4,flashes:true};
 sim.reset();sim.cap=particleCap(VFX_QUALITY.ultra);
 const arrays=[sim.x,sim.inst,sim.bs],lengths=arrays.map(a=>a.length);
 let angle=0,peak=0;
 for(let i=0;i<1800;i++){const omega=i<600?40:2;angle+=omega/60;sim.update(1/60,segs,excite,angle,omega,opt);sim.build();peak=Math.max(peak,sim.n);
  if(i%97===0)for(let k=0;k<segs.n;k++)sim.landBurst(segs,k,angle,opt);}
 assert.deepEqual([sim.x,sim.inst,sim.bs].map(a=>a.length),lengths);
 assert.ok(arrays.every((a,i)=>a===[sim.x,sim.inst,sim.bs][i]),'typed arrays are reused');
 assert.ok(peak>0&&peak<=sim.cap);assert.ok(sim.nb<=MAX_BOLTS);
 for(let i=0;i<sim.n;i++)assert.ok(Number.isFinite(sim.x[i])&&Number.isFinite(sim.y[i]));
});

test('detached particles inherit the rim\u2019s tangential velocity during a fast spin',()=>{
 const segs=tableFor(layoutWheel([{id:'c',weight:30},{id:'r',weight:2}])),sim=new VfxSim(3),excite=new Float32Array(24),opt={budget:1,flashes:true};
 sim.reset();const omega=20;let fresh=0,tangential=0;
 for(let i=0;i<600&&fresh<5;i++){sim.update(1/120,segs,excite,0,omega,opt);
  for(let k=0;k<sim.n;k++)if(sim.age[k]<=1/120+1e-9){const r=Math.hypot(sim.x[k],sim.y[k]);tangential+=(-sim.y[k]*sim.vx[k]+sim.x[k]*sim.vy[k])/r;fresh++;}}
 assert.ok(fresh>0);
 assert.ok(tangential/fresh>omega*R1*.8,'new particles carry the rim speed in the spin direction');
});

test('Lichtenberg bolts stay in wheel-local space and grow from inside the segment outward',()=>{
 const segs=tableFor(layoutWheel([{id:'c',weight:2000},{id:'o',weight:1}])),sim=new VfxSim(11),i=0;sim.reset();
 assert.equal(segs.tier[i],SHADER_TIER.LICHTENBERG);
 sim.addBolt(segs,i);const s=sim.bs,mid=segs.a0[i]+segs.w[i]/2;
 const r0=Math.hypot(s[0],s[1]);assert.ok(r0<R1,'starts inside the segment');
 let far=0;for(let k=0;k<sim.bn[0];k++){const o=k*8;far=Math.max(far,Math.hypot(s[o+2],s[o+3]));}
 assert.ok(far>R1,'escapes past the rim');
 assert.ok(Math.abs(wrapPi(Math.atan2(s[1],s[0])-mid))<segs.w[i],'anchored in its own segment, independent of rotation');
});

test('effects never change a seeded character or the landing angle',async()=>{
 const catalog=JSON.parse(await readFile('data/catalog.json','utf8')),selection={seed:'dimensional-vfx'},before=generate(catalog,selection).history;
 const segments=allTiers(),landing=segments.map(s=>landingRotation(segments,s.option.id,.7));
 const sim=new VfxSim(),segs=tableFor(segments),excite=new Float32Array(24).fill(1);sim.reset();
 for(let i=0;i<600;i++){sim.update(1/60,segs,excite,i*.05,3,{budget:1,flashes:true});sim.build();}
 assert.deepEqual(generate(catalog,selection).history,before);
 assert.deepEqual(segments.map(s=>landingRotation(segments,s.option.id,.7)),landing);
});
