// Measure the Dimensional VFX on this machine: `node scripts/measure/vfx-measure.mjs [--quick]`.
// Drives /public/labs/vfx-lab.html in Edge with the real GPU and writes
// .impeccable/review/vfx/measurements.json plus a Markdown table on stdout.
// Headless rAF is not vsync-capped, so FPS here is throughput headroom, not a 60 Hz cap.
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from '../../server.mjs';

const quick=process.argv.includes('--quick'),SAMPLE=quick?1500:3000,WARM=quick?700:1500;
const server=createServer({developerTools:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://localhost:${server.address().port}`;
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});

async function open(dpr){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:dpr,reducedMotion:'no-preference'});
 const page=await ctx.newPage();await page.goto(base+'/public/labs/vfx-lab.html');await page.waitForFunction(()=>window.vfxLab);
 const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');
 const gpu=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),d=g?.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g?'webgl2':'none';});
 return {ctx,page,cdp,gpu};
}
async function configure(page,{layout,effects,quality='high',rot='idle',idleFps=0,sync=false}){
 await page.evaluate(({layout,effects,quality,rot,idleFps,sync})=>{const f=vfxLab.form;f.elements.layout.value=layout;f.elements.effects.value=effects;f.elements.quality.value=quality;vfxLab.rebuild();vfxLab.setMode(rot);vfxLab.renderer.vfx?.setTuning({idleFps,syncTiming:!!sync,adaptive:false});},{layout,effects,quality,rot,idleFps,sync});
}
const task=async cdp=>(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
async function measure({page,cdp},scenario){
 await configure(page,scenario);await page.waitForTimeout(WARM);
 if(scenario.gameSpin)await page.evaluate(()=>vfxLab.gameSpin());
 const t0=await task(cdp);
 const r=await page.evaluate(async ms=>{
  const out={iv:[],vcpu:[],gpu:[],sync:[],peak:0,draws:0,frames:0,vf0:vfxLab.renderer.stats.vfx?.frames??0};let last=performance.now();const start=last;
  await new Promise(res=>{const f=now=>{out.iv.push(now-last);last=now;out.frames++;const s=vfxLab.renderer.stats.vfx;
   if(s){out.vcpu.push(s.cpuMs);if(s.gpuMs!=null)out.gpu.push(s.gpuMs);if(s.syncMs!=null)out.sync.push(s.syncMs);out.peak=Math.max(out.peak,s.particles);out.draws=s.drawCalls;}
   if(now-start<ms)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
  const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,iv=out.iv.slice(1).sort((a,b)=>a-b);
  const vf=(vfxLab.renderer.stats.vfx?.frames??0)-out.vf0;
  return {vfxFps:vf/(ms/1000),sync:mean(out.sync),fps:out.frames/(ms/1000),p95:iv[Math.floor(iv.length*.95)],vfxCpu:mean(out.vcpu),gpu:mean(out.gpu),gpuMax:out.gpu.length?Math.max(...out.gpu):null,particles:out.peak,draws:out.draws,frames:out.frames,s:vfxLab.renderer.stats.vfx};
 },SAMPLE);
 const busy=(await task(cdp)-t0)*1000;// main-thread ms over the window
 return {...scenario,...r,mainMsPerFrame:busy/r.frames,mainMsPerSec:busy/(SAMPLE/1000)};
}
/** WebGL scenes run twice: unsynced for FPS/CPU/timer-query, then synced for time-to-GPU-done. */
async function measureBoth(env,scenario){const a=await measure(env,scenario);if(scenario.effects!=='webgl')return a;const b=await measure(env,{...scenario,sync:true});return {...a,sync:b.sync,gpuSynced:b.gpu,vfxFpsSynced:b.vfxFps};}

const SCENES=[
 {name:'Idle',layout:'mixed'},
 {name:'Fast spin (7.5 rad/s)',layout:'mixed',rot:'fast'},
 {name:'Game-timed spin (peak ≈45 rad/s)',layout:'mixed',gameSpin:true},
 {name:'Hairline 3° rares',layout:'hair'},
 {name:'Largest rares (showcase)',layout:'show'},
 {name:'Real game wheel (the only wheel on screen)',layout:'game'},
];
const results=[];let gpuName='';
for(const dpr of quick?[1]:[1,2]){
 const env=await open(dpr);gpuName=env.gpu;
 for(const scene of SCENES)for(const effects of ['none','canvas','webgl'])results.push({dpr,...await measureBoth(env,{...scene,effects})});
 if(dpr===(quick?1:2)){
  for(const quality of ['low','medium','high','ultra'])results.push({dpr,sweep:'quality',...await measureBoth(env,{name:`Largest rares · ${quality}`,layout:'show',effects:'webgl',quality})});
  for(const idleFps of [60,30])results.push({dpr,sweep:'idle',...await measureBoth(env,{name:`Idle · cap ${idleFps} fps`,layout:'mixed',effects:'webgl',idleFps})});
 }
 await env.ctx.close();
}
await browser.close();server.close();
await mkdir('.impeccable/review/vfx',{recursive:true});
await writeFile('.impeccable/review/vfx/measurements.json',JSON.stringify({gpu:gpuName,date:new Date().toISOString(),sampleMs:SAMPLE,results},null,1));
const f=(v,d=2)=>v==null?'n/a':Number(v).toFixed(d);
console.log(`GPU: ${gpuName}\n\n| DPR | Scene | Effects | FPS (uncapped) | p95 frame ms | Main-thread ms/frame | VFX CPU ms | VFX GPU ms (timer query, synced) | VFX ms to GPU done (synced) | VFX frames/s | GPU ms per second | Peak particles | Draw calls |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
for(const r of results)console.log(`| ${r.dpr} | ${r.name} | ${r.effects} | ${f(r.fps,0)} | ${f(r.p95)} | ${f(r.mainMsPerFrame)} | ${f(r.vfxCpu)} | ${r.effects==='webgl'?f(r.gpuSynced):'n/a'} | ${r.effects==='webgl'?f(r.sync):'n/a'} | ${r.effects==='webgl'?f(r.vfxFps,0):'–'} | ${r.effects==='webgl'?f(r.gpuSynced*r.vfxFps,0):'–'} | ${r.effects==='webgl'?r.particles:'–'} | ${r.effects==='webgl'?r.draws:'–'} |`);
