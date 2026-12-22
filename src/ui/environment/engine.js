// FATEBOUND environment renderer (WebGL2).
// Each environment has a MASTER: a colour texture plus an aux texture (r = nearness for parallax, g = emissive,
// b/a = scene masks). Photo environments load a delivery picture and derive aux with an analysis shader;
// procedural environments raymarch their master once on the GPU, in strips so no single frame stalls.
// Every frame then layers motion on top of the master: parallax, surface motion (flow, water, lava), effects,
// GPU particles and atmosphere, followed by one post pass (bloom, grade, transitions, the wheel's calm centre).
// Purely decorative: no gameplay randomness, paused while the tab is hidden, a still frame under reduced motion.
import {createContext,createProgram,createTexture,createTarget,GpuTimer,whenCompiled} from './gl.js';
import {FULLSCREEN_VS,POST_FS,sceneFragment,bakeFragment,particleVertex,particleFragment} from './glsl.js';

/** Graphics quality. scale: render resolution vs the canvas; master: longest side of the baked/loaded master. */
export const QUALITY=Object.freeze({
 low:{scale:.6,dpr:1,master:1280,particles:.35,fps:30,bloom:0},
 medium:{scale:.8,dpr:1.25,master:1920,particles:.65,fps:30,bloom:.75},
 high:{scale:1,dpr:1.5,master:2560,particles:1,fps:60,bloom:1},
 ultra:{scale:1,dpr:2,master:3840,particles:1.35,fps:60,bloom:1}
});
/** Independently switchable layers (used by the inspection lab). */
export const LAYERS=Object.freeze({parallax:1,surface:2,effects:4,particles:8,atmosphere:16,bloom:32,grade:64,dim:128});
export const ALL_LAYERS=255;
const TRANSITION_S=1.4,OVERSCAN=1.08,STRIP_PIXELS=160000;

function generator(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
let manifestPromise=null;
const loadManifest=()=>manifestPromise??=fetch('/public/environments/manifest.json').then(r=>r.json());

/** One environment on the GPU: its programs, master textures and per-frame uniforms. */
class SceneRuntime{
 constructor(engine,def){
  this.engine=engine;this.def=def;this.u={};this.R=generator(9001+def.id.length*131+def.id.charCodeAt(0));
  this.ready=false;this.failed=null;this.job=null;this.master=null;this.aux=null;this.bakeMs=0;
  def.init?.(this);
 }
 get gl(){return this.engine.gl;}
 /** Compiles every program for this environment without blocking the page (see whenCompiled). */
 compile(){
  if(this.compiling)return this.compiling;const gl=this.gl,d=this.def,t0=performance.now();
  this.frameProgram=createProgram(gl,FULLSCREEN_VS,sceneFragment(d.common??'',d.frame),`${d.id} frame`);
  this.particlePrograms=(d.particles??[]).map((p,i)=>({spec:p,program:createProgram(gl,particleVertex(d.common??'',p.code),particleFragment,`${d.id} particles ${i}`)}));
  if(d.photo)this.analyzeProgram=createProgram(gl,FULLSCREEN_VS,bakeFragment(d.common??'',d.analyze),`${d.id} analyze`);
  else this.bakeProgram=createProgram(gl,FULLSCREEN_VS,bakeFragment(d.common??'',d.bake),`${d.id} bake`);
  return this.compiling=whenCompiled([this.frameProgram,...this.particlePrograms.map(p=>p.program),this.analyzeProgram??this.bakeProgram]).then(()=>{this.compileMs=performance.now()-t0;});
 }
 /** Starts building the master for the current canvas; resolves once it is ready to draw. */
 async prepare(){
  await this.compile();if(this.gl.isContextLost())return;
  if(this.def.photo)return this.preparePhoto();
  return new Promise(resolve=>{this.startBake();this.onReady=resolve;this.engine.kick();});
 }
 async preparePhoto(){
  const gl=this.gl,e=this.engine,q=e.quality,manifest=await loadManifest(),entry=manifest.images[this.def.photo.image];
  const want=Math.min(q.master,Math.max(e.cssW,e.cssH)*e.dpr*OVERSCAN);
  const variants=entry.variants.filter(v=>v.format==='webp').sort((a,b)=>a.width-b.width);
  const pick=variants.find(v=>v.width>=want)??variants.at(-1);
  if(this.master?.w===pick.width&&this.ready)return;
  const t0=performance.now();
  const blob=await (await fetch(pick.src)).blob();
  const bitmap=await createImageBitmap(blob,{imageOrientation:'flipY'});
  if(gl.isContextLost())return;
  const master=createTexture(gl,bitmap.width,bitmap.height,{source:bitmap});bitmap.close?.();
  // Analysis pass: derive nearness and masks from the picture at half resolution.
  const target=createTarget(gl,Math.ceil(master.w/2),Math.ceil(master.h/2),2);
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo);gl.viewport(0,0,target.w,target.h);gl.disable(gl.BLEND);
  this.analyzeProgram.use().set('uMasterRes',[target.w,target.h]).set('uAspect',master.w/master.h).set('uQuality',e.qualityIndex).set('uC',0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,master.tex);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);target.mip();
  this.release();
  this.master=master;this.auxTarget=target;this.aux=target.textures[0];this.bakeMs=performance.now()-t0;this.ready=true;
 }
 startBake(){
  const gl=this.gl,e=this.engine,long=Math.min(e.quality.master,Math.max(e.cssW,e.cssH)*e.dpr*OVERSCAN);
  const aspect=e.cssW/e.cssH,w=Math.round(aspect>=1?long:long*aspect),h=Math.round(aspect>=1?long/aspect:long);
  this.job?.target.dispose();
  this.job={target:createTarget(gl,w,h,2),row:0,rows:Math.max(16,Math.floor(STRIP_PIXELS/w)),t0:performance.now(),aspect};
 }
 /** Renders one strip of a pending bake. Returns true while more work remains. */
 pump(){
  const j=this.job;if(!j)return false;const gl=this.gl,t=j.target;
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);gl.viewport(0,0,t.w,t.h);gl.disable(gl.BLEND);
  gl.enable(gl.SCISSOR_TEST);gl.scissor(0,j.row,t.w,Math.min(j.rows,t.h-j.row));
  this.bakeProgram.use().set('uMasterRes',[t.w,t.h]).set('uAspect',t.w/t.h).set('uQuality',this.engine.qualityIndex);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  j.row+=j.rows;if(j.row<t.h)return true;
  t.mip();this.release();
  this.bakeTarget=t;this.master=t.textures[0];this.aux=t.textures[1];this.bakeMs=performance.now()-j.t0;this.job=null;this.ready=true;
  this.onReady?.();this.onReady=null;return false;
 }
 /** True when the master no longer suits the canvas (aspect or resolution changed). */
 stale(){
  const e=this.engine;if(!this.master)return true;
  if(this.def.photo)return false;
  const aspect=e.cssW/e.cssH,long=Math.min(e.quality.master,Math.max(e.cssW,e.cssH)*e.dpr*OVERSCAN);
  return Math.abs(aspect-this.master.w/this.master.h)/aspect>.03||Math.abs(Math.max(this.master.w,this.master.h)-long)/long>.15;
 }
 /** Maps screen uv to master uv (cover fit around the scene's focus, leaving overscan for parallax). */
 cover(){
  const e=this.engine,sa=e.cssW/e.cssH,ma=this.master.w/this.master.h,o=this.def.photo?1.06:OVERSCAN/1.0;
  let w=1/o,h=1/o;if(ma>sa)w=(sa/ma)/o;else h=(ma/sa)/o;
  const f=this.def.photo?.focus??[.5,.5];
  return [Math.min(Math.max(f[0]-w/2,0),1-w),Math.min(Math.max(f[1]-h/2,0),1-h),w,h];
 }
 release(){this.bakeTarget?.dispose();this.auxTarget?.dispose();if(this.def.photo&&this.master)this.gl.deleteTexture(this.master.tex);this.bakeTarget=this.auxTarget=null;this.master=this.aux=null;}
 dispose(){this.job?.target.dispose();this.job=null;this.release();this.frameProgram?.dispose();this.analyzeProgram?.dispose();this.bakeProgram?.dispose();for(const p of this.particlePrograms??[])p.program.dispose();this.frameProgram=null;this.compiling=null;this.ready=false;}
}

export class EnvironmentEngine{
 static supported(){try{const c=document.createElement('canvas');return !!c.getContext('webgl2');}catch{return false;}}
 /**
  * @param {HTMLCanvasElement} canvas
  * @param {{scenes:object[],quality?:string,reduced?:()=>boolean,onScene?:(id:string)=>void,autoScale?:boolean,interactive?:boolean,size?:()=>[number,number],pixelRatio?:()=>number}} options
  *   size and pixelRatio override the window size and device pixel ratio (the lab uses them for exact 1080p/1440p/4K frames).
  */
 constructor(canvas,{scenes,quality='high',reduced=()=>false,onScene=()=>{},autoScale=true,interactive=true,size=null,pixelRatio=null}){
  this.canvas=canvas;this.defs=new Map(scenes.map(s=>[s.id,s]));this.reduced=reduced;this.onScene=onScene;this.autoScale=autoScale;this.sizeFn=size;this.pixelRatio=pixelRatio;
  this.gl=createContext(canvas);if(!this.gl)throw new Error('WebGL2 unavailable');
  this.layers=ALL_LAYERS;this.timeScale=1;this.time=11;this.frames=0;this.cam=[0,0];this.pointer=[0,0];this.pointerTarget=[0,0];
  this.id='black';this.cur=null;this.prev=null;this.mix=1;this.token=0;this.runtimes=new Map();this.intervals=[];
  this.setQuality(quality,{rebuild:false});
  this.frame=this.frame.bind(this);this.raf=0;
  this.onResize=()=>{clearTimeout(this.resizeTimer);this.resizeTimer=setTimeout(()=>this.resize(),200);};
  this.onVisibility=()=>{if(!document.hidden)this.kick();};
  this.onPointer=e=>{if(e.pointerType==='touch')return;this.pointerTarget=[(e.clientX/innerWidth)*2-1,(e.clientY/innerHeight)*2-1];};
  addEventListener('resize',this.onResize);document.addEventListener('visibilitychange',this.onVisibility);
  if(interactive)addEventListener('pointermove',this.onPointer,{passive:true});
  canvas.addEventListener('webglcontextlost',this.onLost=e=>{e.preventDefault();this.lost=true;cancelAnimationFrame(this.raf);this.raf=0;});
  canvas.addEventListener('webglcontextrestored',this.onRestored=()=>{this.lost=false;this.runtimes.clear();this.cur=this.prev=null;this.initGL();const id=this.id;this.id='black';this.setScene(id);});
  canvas.fateboundSample=()=>this.sampleLit();
  canvas.fateboundEngine=this;
  this.initGL();this.resize();
 }
 initGL(){
  const gl=this.gl;this.post=createProgram(gl,FULLSCREEN_VS,POST_FS,'post');this.timer=new GpuTimer(gl);
  this.black=createTexture(gl,1,1,{mips:false});gl.bindTexture(gl.TEXTURE_2D,this.black.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.targets=null;
 }
 get qualityIndex(){return ['low','medium','high','ultra'].indexOf(this.qualityName);}
 setQuality(name,{rebuild=true}={}){
  this.qualityName=QUALITY[name]?name:'high';this.quality=QUALITY[this.qualityName];this.scale=this.quality.scale;
  if(!rebuild)return;this.resize(true);
 }
 setLayers(mask){this.layers=mask;this.kick(true);}
 /** Sizes the canvas and render targets; rebakes masters that no longer fit. */
 resize(force=false){
  const [w,h]=this.sizeFn?this.sizeFn():[innerWidth,innerHeight];
  this.cssW=Math.max(1,w);this.cssH=Math.max(1,h);this.dpr=this.pixelRatio?this.pixelRatio():Math.min(globalThis.devicePixelRatio||1,this.quality.dpr);
  const cw=Math.round(this.cssW*this.dpr),ch=Math.round(this.cssH*this.dpr);
  if(this.canvas.width!==cw||this.canvas.height!==ch){this.canvas.width=cw;this.canvas.height=ch;}
  this.disposeTargets();
  for(const rt of [this.cur,this.prev])if(rt&&(force||rt.stale()))this.rebuildMaster(rt);
  this.kick(true);
 }
 rebuildMaster(rt){if(rt.def.photo){rt.preparePhoto().then(()=>this.kick(true)).catch(err=>this.fail(rt,err));}else rt.startBake();}
 disposeTargets(){if(this.targets){this.targets.cur.dispose();this.targets.prev.dispose();this.targets=null;}}
 ensureTargets(){
  const w=Math.max(16,Math.round(this.canvas.width*this.scale)),h=Math.max(16,Math.round(this.canvas.height*this.scale));
  if(this.targets?.cur.w===w&&this.targets.cur.h===h)return this.targets;
  this.disposeTargets();this.targets={cur:createTarget(this.gl,w,h),prev:createTarget(this.gl,w,h)};return this.targets;
 }
 runtime(id){
  if(!this.runtimes.has(id))this.runtimes.set(id,new SceneRuntime(this,this.defs.get(id)));
  return this.runtimes.get(id);
 }
 fail(rt,err){rt.failed=err;console.error(`[environment] ${rt.def.id}:`,err);}
 /** Switches environment with a dissolve. Resolves once the new scene is showing. */
 async setScene(id){
  id=this.defs.has(id)?id:'black';if(id===this.id&&(id==='black'||this.cur?.def.id===id))return;
  const token=++this.token;this.id=id;
  if(id==='black'){this.begin(null);return;}
  this.onScene(id);
  const rt=this.runtime(id);
  try{if(!rt.ready||rt.stale()){const p=rt.prepare();this.kick(true);await p;}}
  catch(err){this.fail(rt,err);if(token===this.token)this.begin(null);return;}
  if(token!==this.token||this.lost){if(rt!==this.cur&&rt!==this.prev&&this.id!==rt.def.id)this.retire(rt);return;}
  this.begin(rt);
 }
 begin(rt){
  const instant=this.reduced()||document.hidden;
  if(this.prev&&this.prev!==rt&&this.prev!==this.cur)this.retire(this.prev);
  const old=this.cur;this.prev=instant?null:old;
  this.cur=rt;this.mix=instant?1:0;this.seed=Math.random()*50;
  if(instant&&old&&old!==rt)this.retire(old);
  if(!rt&&instant)this.onScene('black');
  this.kick(true);
 }
 retire(rt){if(rt&&rt!==this.cur){rt.dispose();this.runtimes.delete(rt.def.id);}}
 /** Requests frames: continuously while animating, transitioning or baking; once when only a redraw is needed. */
 kick(redraw=false){if(redraw)this.dirty=true;if(!this.raf&&!this.lost&&!document.hidden)this.raf=requestAnimationFrame(this.frame);}
 get animating(){return !this.reduced()&&(!!this.cur||this.mix<1);}
 pumpBakes(){
  let busy=false;
  for(const rt of [this.cur,this.prev,...this.runtimes.values()])if(rt?.job){
   const wasReady=rt.ready;const more=rt.pump();busy||=more;if(!more&&wasReady)this.dirty=true;
   if(more)break;
  }
  return busy;
 }
 frame(now){
  this.raf=0;if(this.lost)return;
  const baking=this.pumpBakes();
  const animating=this.animating;
  if(animating||baking)this.kick();
  if(!animating&&!this.dirty)return;
  const minGap=1000/this.quality.fps-1.5;
  if(animating&&this.last&&now-this.last<minGap&&!this.dirty)return;
  const dt=Math.min(.1,this.last?(now-this.last)/1000:1/60);this.intervals.push(now-(this.last??now));if(this.intervals.length>90)this.intervals.shift();this.last=now;
  this.step(this.reduced()?0:dt);this.draw();this.dirty=false;
 }
 step(dt){
  this.time+=dt*this.timeScale;
  if(this.mix<1){this.mix=Math.min(1,this.mix+dt/TRANSITION_S);if(this.mix>=1){const old=this.prev;this.prev=null;this.retire(old);if(!this.cur)this.onScene('black');}}
  const t=this.time,k=Math.min(1,dt*1.5);
  this.pointer=this.pointer.map((p,i)=>p+(this.pointerTarget[i]-p)*k);
  const still=this.reduced();
  this.cam=still?[0,0]:[(Math.sin(t*.071)*.6+Math.sin(t*.031+2)*.4)*.011-this.pointer[0]*.009,(Math.sin(t*.053+1)*.6+Math.sin(t*.023)*.4)*.007+this.pointer[1]*.006];
  for(const rt of [this.cur,this.prev])if(rt?.ready)rt.def.update?.(rt,dt*this.timeScale,t);
 }
 renderScene(rt,target){
  const gl=this.gl,cover=rt.cover();
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo);gl.viewport(0,0,target.w,target.h);gl.disable(gl.BLEND);
  const p=rt.frameProgram.use();
  p.set('uTime',this.time).set('uRes',[target.w,target.h]).set('uAspect',this.cssW/this.cssH).set('uLayers',this.layers).set('uQuality',this.qualityIndex)
   .set('uC',0).set('uA',1).set('uMasterRes',[rt.master.w,rt.master.h]).set('uCover',cover)
   .set('uCamM',[this.cam[0]*cover[2],this.cam[1]*cover[3]]).set('uCamS',this.cam);
  for(const [k,v] of Object.entries(rt.u))p.set(k,v);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rt.master.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rt.aux.tex);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(this.layers&LAYERS.particles&&rt.particlePrograms.length){
   gl.enable(gl.BLEND);
   for(const {spec,program} of rt.particlePrograms){
    const n=Math.round(spec.count*this.quality.particles*(spec.scaleWithArea?Math.min(1.6,Math.max(.5,this.cssW*this.cssH/(1440*900))):1));if(n<1)continue;
    if(spec.blend==='alpha')gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE);
    program.use().set('uTime',this.time).set('uRes',[target.w,target.h]).set('uAspect',this.cssW/this.cssH).set('uLayers',this.layers).set('uQuality',this.qualityIndex).set('uCamS',this.cam).set('uCount',n).set('uA',1).set('uCover',cover).set('uMasterRes',[rt.master.w,rt.master.h]);
    for(const [k,v] of Object.entries(rt.u))program.set(k,v);
    gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);
   }
   gl.disable(gl.BLEND);
  }
  target.mip();
 }
 draw(){
  const gl=this.gl;if(gl.isContextLost())return;
  const t=this.ensureTargets();this.timer.poll();this.timer.begin();
  const curOk=this.cur?.ready&&this.cur.master,prevOk=this.mix<1&&this.prev?.ready&&this.prev.master;
  if(curOk)this.renderScene(this.cur,t.cur);
  if(prevOk)this.renderScene(this.prev,t.prev);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.disable(gl.BLEND);
  const phone=this.cssW<760;
  this.post.use().set('uCur',0).set('uPrev',1).set('uMix',this.mix).set('uTime',this.time).set('uRes',[this.canvas.width,this.canvas.height]).set('uLayers',this.layers)
   .set('uDim',curOk?(this.cur.def.dim??1):1).set('uPhone',phone?1:0).set('uBloom',curOk?this.quality.bloom*(this.cur.def.bloom??1):0).set('uPrevBloom',prevOk?this.quality.bloom*(this.prev.def.bloom??1):0).set('uSeed',this.seed??0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,curOk?t.cur.textures[0].tex:this.black.tex);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,prevOk?t.prev.textures[0].tex:this.black.tex);
  gl.drawArrays(gl.TRIANGLES,0,3);
  this.timer.end();this.frames++;this.canvas.dataset.frames=this.frames;
  if(this.autoScale)this.adapt();
 }
 /** Dynamic resolution: lowers the render scale when the GPU cannot keep up, and raises it back when it can. */
 adapt(){
  const ms=this.timer.ms;if(ms===null)return;const budget=1000/this.quality.fps*.6;
  this.slow=(ms>budget?(this.slow??0)+1:0);this.fast=(ms<budget*.35?(this.fast??0)+1:0);
  if(this.slow>20&&this.scale>.45){this.scale=Math.max(.45,this.scale*.88);this.slow=0;this.timer.reset();}
  else if(this.fast>180&&this.scale<this.quality.scale){this.scale=Math.min(this.quality.scale,this.scale/.9);this.fast=0;this.timer.reset();}
 }
 /** Share of sampled canvas pixels that are not black (used by tests). Draws a frame first. */
 sampleLit(){
  this.draw();const gl=this.gl,w=this.canvas.width,h=this.canvas.height,d=new Uint8Array(w*h*4);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);let n=0,on=0;
  for(let i=0;i<d.length;i+=4*97){n++;if(d[i]+d[i+1]+d[i+2]>30)on++;}return on/n;
 }
 stats(){
  const iv=this.intervals.filter(x=>x>0),avg=iv.length?iv.reduce((a,b)=>a+b,0)/iv.length:0;
  const rt=this.cur;
  return {scene:this.id,quality:this.qualityName,fps:avg?1000/avg:0,frameMs:avg,gpuMs:this.timer.ms,scale:this.scale,
   canvas:[this.canvas.width,this.canvas.height],render:this.targets?[this.targets.cur.w,this.targets.cur.h]:null,
   master:rt?.master?[rt.master.w,rt.master.h]:null,bakeMs:rt?.bakeMs??null,compileMs:rt?.compileMs??null,ready:!!rt?.ready,transition:this.mix<1,frames:this.frames};
 }
 /** Call when the motion preference changes. */
 refresh(){this.kick(true);}
 destroy(){
  cancelAnimationFrame(this.raf);removeEventListener('resize',this.onResize);document.removeEventListener('visibilitychange',this.onVisibility);removeEventListener('pointermove',this.onPointer);
  for(const rt of this.runtimes.values())rt.dispose();this.runtimes.clear();this.disposeTargets();
  this.gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
}
