// Public API of the Dimensional rarity VFX module.
//
//   const vfx = attachWheelVfx(wheelWrap, () => ({rotation, spinning}), {segments, baseCanvas});
//   vfx?.setSegments(segments, baseCanvas); vfx?.setQuality('medium'); vfx?.burst(optionId); vfx?.dispose();
//
// Returns null when WebGL2 is unavailable: the caller keeps its Canvas 2D effects.
// The module only reads wheel state. It never writes rotation, outcomes or game RNG.
import {getSharedGL} from './renderer.js';
import {VfxSim,SegmentTable} from './sim.js';
import {presetFor,SHADER_TIER as T,ANTICIPATION as AN,DEFAULT_TUNING} from './presets.js';
import {qualityFor,MAX_PARTICLES,ADAPTIVE,CALM} from './quality.js';
import {R0,R1,OVERLAY_MARGIN,POINTER_ANGLE,MAX_SEGMENTS,glStart,wrapPi} from './geometry.js';
import {RIM_RADIUS} from '../wheel/wheel-geometry.js';
import {DebugOverlay} from './debug-overlay.js';

export {VFX_PRESETS} from './presets.js';
export {VFX_QUALITY} from './quality.js';

const FLAG_KEY='fatebound.vfx.v1';
/**
 * Feature flag. `?vfx=1` / `?vfx=0` sets it and remembers the choice; the default is off.
 * `?vfxdebug=1` shows the debug overlay.
 */
export function vfxFlags(){
 let enabled=false,debug=false;
 try{const q=new URLSearchParams(location.search);
  if(q.has('vfx')){enabled=q.get('vfx')!=='0';localStorage.setItem(FLAG_KEY,enabled?'1':'0');}
  else enabled=localStorage.getItem(FLAG_KEY)==='1';
  debug=q.get('vfxdebug')==='1';}catch{}
 return {enabled,debug};
}

let current=null;

/**
 * @typedef {object} WheelState
 * @property {number} rotation  Canvas-space wheel rotation in radians (what the app's renderer uses).
 * @property {boolean} [spinning]
 *
 * @typedef {object} VfxHandle
 * @property {(segments:object[],baseCanvas?:CanvasImageSource)=>void} setSegments
 * @property {(name:string)=>void} setQuality
 * @property {(partial:Partial<typeof DEFAULT_TUNING>)=>void} setTuning
 * @property {(optionId:string)=>void} burst
 * @property {(on:boolean)=>void} setDebug
 * @property {()=>void} dispose
 * @property {boolean} active  True while at least one segment is Rare or above.
 * @property {object} stats
 */

/**
 * @param {HTMLElement} host       The positioned wheel container (`.wheel-wrap`).
 * @param {()=>WheelState} getWheelState
 * @param {{segments?:object[],baseCanvas?:CanvasImageSource,quality?:string,debug?:boolean,before?:Element|null,onLost?:()=>void}} [options]
 * @returns {VfxHandle|null}
 */
export function attachWheelVfx(host,getWheelState,options={}){
 const gl=getSharedGL();if(!gl||gl.lost)return null;
 current?.dispose();
 const attachment=new Attachment(gl,host,getWheelState,options);current=attachment;
 return attachment.api;
}

/** @typedef {object} FrameData Pre-allocated per-frame data handed to the renderer. */

class Attachment{
 constructor(gl,host,getWheelState,options){
  this.gl=gl;this.host=host;this.getState=getWheelState;this.onLost=options.onLost;
  this.quality=qualityFor(options.quality);this.tuning={...DEFAULT_TUNING};
  this.table=new SegmentTable();this.ids=new Array(MAX_SEGMENTS).fill(null);this.presets=new Array(MAX_SEGMENTS).fill(null);
  this.excite=new Float32Array(MAX_SEGMENTS);this.sim=new VfxSim();
  this.frame={cw:1,ch:1,tw:1,th:1,s:1,angle:0,time:0,octaves:5,glowLevels:5,bloom:1,
   segU:new Float32Array(MAX_SEGMENTS*4),fxU:new Float32Array(MAX_SEGMENTS*4),aU:new Float32Array(MAX_SEGMENTS*4),bU:new Float32Array(MAX_SEGMENTS*4),
   rects:new Float32Array(MAX_SEGMENTS*5),rectCount:0,inst:this.sim.inst,instCount:0,rect:new Float32Array(4)};
  this.box=new Float32Array(4);this.simOpts={budget:1,flashes:true};
  this.clock=0;this.ft=0;this.prevAngle=NaN;this.omega=0;this.landIdx=-1;this.landT=-99;
  this.last=0;this.lastRender=0;this.raf=0;this.visible=true;this.disposed=false;this.active=false;
  this.scale=this.quality.renderScale;this.lowT=0;this.highT=0;this.cssSize=0;
  this.stats={fps:0,cpuMs:0,gpuMs:null,syncMs:null,particles:0,bolts:0,instances:0,drawCalls:0,width:0,height:0,renderScale:1,hdr:gl.hdr,active:false,paused:false,frames:0,reduced:false};
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.reduced=this.motion.matches;
  this.debug=options.debug?new DebugOverlay(()=>this.stats):null;
  // canvas placement: below labels (#wheel-aura), above the base wheel
  const c=gl.canvas,m=OVERLAY_MARGIN*100;
  c.style.cssText=`position:absolute;left:${-m}%;top:${-m}%;width:${100+2*m}%;height:${100+2*m}%;pointer-events:none;z-index:1;display:none`;
  host.insertBefore(c,options.before??null);
  gl.onLost=()=>{this.stop();this.onLost?.();};
  this.abort=new AbortController();const signal=this.abort.signal;
  document.addEventListener('visibilitychange',()=>this.schedule(),{signal});
  this.motion.addEventListener('change',()=>{this.reduced=this.motion.matches;this.sim.reset();this.schedule();},{signal});
  this.resizeObserver=new ResizeObserver(()=>{this.resize();this.schedule();});this.resizeObserver.observe(host);
  this.intersection=new IntersectionObserver(entries=>{this.visible=entries.at(-1).isIntersecting;this.schedule();},{rootMargin:'25%'});this.intersection.observe(host);
  this.api=this.makeApi();
  this.resize();
  if(options.segments)this.setSegments(options.segments,options.baseCanvas);
 }
 makeApi(){const a=this;return {
  setSegments:(s,b)=>a.setSegments(s,b),setQuality:n=>a.setQuality(n),setTuning:t=>a.setTuning(t),burst:id=>a.burst(id),
  setDebug:on=>{if(on&&!a.debug)a.debug=new DebugOverlay(()=>a.stats);if(!on&&a.debug){a.debug.dispose();a.debug=null;}},
  dispose:()=>a.dispose(),get active(){return a.active;},get stats(){return a.stats;},get hdr(){return a.gl.hdr;}};}

 /** Map the app's segments (canvas angles) into the effect table. Uncommon and above only. */
 setSegments(segments,baseCanvas){
  const t=this.table;const list=segments.map(s=>({s,p:presetFor(s.rarity)})).filter(x=>x.p.shaderTier>=T.SHEEN);
  // more than MAX_SEGMENTS: keep the rarest
  if(list.length>MAX_SEGMENTS)list.sort((a,b)=>b.p.shaderTier-a.p.shaderTier).length=MAX_SEGMENTS;
  t.n=list.length;this.active=false;
  list.forEach(({s,p},i)=>{t.a0[i]=glStart(s);t.w[i]=s.arc;t.tier[i]=p.shaderTier;t.time[i]=0;this.ids[i]=s.option?.id??s.id;this.presets[i]=p;if(p.shaderTier>=T.RARE)this.active=true;});
  this.applyTuning();
  if(baseCanvas)this.gl.uploadBase(baseCanvas);
  this.sim.reset();this.landIdx=-1;this.prevAngle=NaN;
  this.gl.canvas.style.display=this.active?'block':'none';
  this.schedule();
 }
 applyTuning(){
  const t=this.table,u=this.tuning,f=this.frame;
  for(let i=0;i<t.n;i++){const p=this.presets[i],o=i*4;
   t.energy[i]=p.external*p.intensity*u.external*u.intensity;t.len[i]=p.length*u.length;t.emit[i]=p.emit*u.emit;t.density[i]=p.density*u.density;t.rate[i]=p.emitRate;t.burst[i]=p.landBurst;
   f.aU[o]=p.intensity*u.intensity;f.aU[o+1]=p.internal*u.internal;f.aU[o+2]=p.external*u.external;f.aU[o+3]=t.len[i];
   f.bU[o]=t.emit[i];f.bU[o+1]=p.turbulence*u.turbulence;f.bU[o+2]=p.distortion*u.distortion;f.bU[o+3]=p.reach;}
  f.bloom=u.bloom;
 }
 setQuality(name){this.quality=qualityFor(name);this.scale=this.tuning.renderScale||this.quality.renderScale;this.resize();this.schedule();}
 setTuning(partial){Object.assign(this.tuning,partial);if('renderScale' in partial)this.scale=this.tuning.renderScale||this.quality.renderScale;this.applyTuning();this.resize();this.schedule();}
 burst(id){const i=this.ids.indexOf(id);if(i<0||i>=this.table.n)return;this.landIdx=i;this.landT=this.clock;
  if(this.table.tier[i]>=T.SOLAR&&!this.reduced)this.sim.landBurst(this.table,i,this.frame.angle,{budget:this.budget()});
  this.schedule();}
 budget(){return this.reduced?CALM.particleBudget:this.quality.particleBudget;}

 resize(){
  const css=this.host.clientWidth;if(!css)return;this.cssSize=css;
  const dpr=Math.min(globalThis.devicePixelRatio||1,this.quality.dprCap),f=this.frame;
  const cw=Math.max(16,Math.round(css*(1+2*OVERLAY_MARGIN)*dpr));
  if(this.gl.canvas.width!==cw){this.gl.canvas.width=cw;this.gl.canvas.height=cw;}
  f.cw=f.ch=cw;f.s=css*dpr*(RIM_RADIUS/1000)/R1;
  f.tw=f.th=Math.max(16,Math.round(cw*this.scale));
 }
 paused(){return this.disposed||!this.active||document.hidden||!this.visible||this.gl.lost;}
 schedule(){
  if(this.disposed)return;
  this.stats.paused=this.paused();
  if(this.stats.paused){this.stop();return;}
  if(!this.raf)this.raf=requestAnimationFrame(this.tick);
 }
 stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.last=0;}
 tick=now=>{
  this.raf=0;if(this.paused()){this.stats.paused=true;return;}
  this.raf=requestAnimationFrame(this.tick);
  const state=this.getState(),spinning=!!state.spinning;
  // throttle: calm mode and idle wheels may run below display rate
  const cap=this.reduced?CALM.maxFps:spinning?0:(this.tuning.idleFps||this.quality.idleFps);
  if(cap&&cap<60&&this.lastRender&&now-this.lastRender<1000/cap-1)return;
  const t0=performance.now(),elapsed=this.last?(now-this.last)/1000:1/60,dt=Math.min(.05,elapsed);this.last=now;this.lastRender=now;
  const timeScale=(this.reduced?CALM.timeScale:1)*this.tuning.speed,edt=dt*timeScale;
  this.clock+=dt;this.ft+=edt;
  const f=this.frame,t=this.table,angle=-state.rotation;
  this.omega=Number.isNaN(this.prevAngle)?0:(angle-this.prevAngle)/Math.max(dt,1e-3);this.prevAngle=angle;f.angle=angle;f.time=this.ft;
  // anticipation (prototype frame())
  const boost=Math.max(0,1-(this.clock-this.landT)/AN.landDecay),speed=Math.abs(this.omega);
  const gain=spinning?Math.min(AN.spinMax,Math.max(AN.spinMin,AN.spinBase-speed*AN.spinPerRad)):AN.idle;
  for(let i=0;i<t.n;i++){const cw=t.a0[i]+t.w[i]/2+angle,d=Math.max(0,Math.abs(wrapPi(cw-POINTER_ANGLE))-t.w[i]/2),near=Math.max(0,1-d/AN.reach);
   this.excite[i]=near*near*gain+(i===this.landIdx?boost*AN.landBoost:0);
   t.time[i]+=edt*this.presets[i].speed;}
  // simulation
  const budget=this.budget(),so=this.simOpts;so.budget=budget;so.flashes=!this.reduced;
  this.sim.cap=Math.min(MAX_PARTICLES,Math.floor(MAX_PARTICLES*Math.max(.15,this.tuning.density*budget)/1.4));
  this.sim.update(edt,t,this.excite,angle,this.omega,so);
  f.instCount=this.sim.build();
  this.sim.writeFx(f.fxU,t,this.excite);
  for(let i=0;i<t.n;i++){const o=i*4;f.segU[o]=t.a0[i];f.segU[o+1]=t.w[i];f.segU[o+2]=t.tier[i];f.segU[o+3]=t.time[i];}
  f.octaves=this.tuning.octaves||this.quality.octaves;f.glowLevels=this.quality.glowLevels;
  this.layoutRects();
  this.gl.render(f);
  // tuning.syncTiming (measurement only): CPU-observed time until the GPU has finished this frame
  if(this.tuning.syncTiming){const g0=performance.now();this.gl.sync();const ms=performance.now()-g0;this.stats.syncMs=this.stats.syncMs==null?ms:this.stats.syncMs+(ms-this.stats.syncMs)*.1;}
  // stats and adaptive resolution
  const st=this.stats;st.frames++;st.cpuMs+=(performance.now()-t0-st.cpuMs)*.05;st.fps+=(Math.min(240,1/Math.max(elapsed,1e-3))-st.fps)*.05;
  st.gpuMs=this.gl.gpuMs;st.particles=this.sim.n;st.bolts=this.sim.nb;st.instances=f.instCount;st.drawCalls=this.gl.draws;st.width=f.tw;st.height=f.th;st.renderScale=this.scale;st.active=this.active;st.reduced=this.reduced;st.paused=false;
  // adaptive resolution ignores deliberately throttled frames (calm mode, idle caps)
  if(this.tuning.adaptive&&!this.reduced&&!(cap&&cap<60)){
   if(st.fps<ADAPTIVE.lowFps){this.lowT+=dt;this.highT=0;}else if(st.fps>ADAPTIVE.highFps){this.highT+=dt;this.lowT=0;}
   const top=this.tuning.renderScale||this.quality.renderScale;
   if(this.lowT>ADAPTIVE.downAfter&&this.scale>ADAPTIVE.minScale){this.scale=Math.max(ADAPTIVE.minScale,Math.round((this.scale-ADAPTIVE.downStep)*20)/20);this.lowT=0;this.resize();}
   if(this.highT>ADAPTIVE.upAfter&&this.scale<top){this.scale=Math.min(top,Math.round((this.scale+ADAPTIVE.upStep)*20)/20);this.highT=0;this.resize();}}
  this.debug?.tick(now);
 };
 /** One quad per segment covering its reach, and the union rectangle (canvas px) for scissoring. */
 layoutRects(){
  const t=this.table,f=this.frame,R=f.rects,B=this.box;let n=0,ux0=1e9,uy0=1e9,ux1=-1e9,uy1=-1e9;
  for(let i=0;i<t.n;i++){
   const p=this.presets[i],cA=t.a0[i]+t.w[i]/2+f.angle,rare=t.tier[i]>=T.RARE;
   const half=rare?t.w[i]/2+(p.reach*1.3+.08)/R1:t.w[i]/2,rOut=rare?R1+p.reach*Math.max(t.len[i],1)+.05:R0;
   sectorBox(cA,half,rOut,B);
   const o=n*5;R[o]=B[0];R[o+1]=B[1];R[o+2]=B[2];R[o+3]=B[3];R[o+4]=i;n++;
   if(B[0]<ux0)ux0=B[0];if(B[1]<uy0)uy0=B[1];if(B[2]>ux1)ux1=B[2];if(B[3]>uy1)uy1=B[3];}
  f.rectCount=n;
  if(this.sim.n){const b=this.sim.bounds;if(b[0]<ux0)ux0=b[0];if(b[1]<uy0)uy0=b[1];if(b[2]>ux1)ux1=b[2];if(b[3]>uy1)uy1=b[3];}
  // to canvas px, padded for glow spread, clamped to the canvas
  const pad=f.glowLevels?(4<<f.glowLevels)/Math.max(this.scale,.1):2,cx=f.cw/2,cy=f.ch/2,r=f.rect;
  r[0]=Math.max(0,Math.floor(cx+ux0*f.s-pad));r[1]=Math.max(0,Math.floor(cy+uy0*f.s-pad));
  r[2]=Math.min(f.cw,Math.ceil(cx+ux1*f.s+pad));r[3]=Math.min(f.ch,Math.ceil(cy+uy1*f.s+pad));
  if(r[2]<=r[0]||r[3]<=r[1]){r[0]=r[1]=0;r[2]=r[3]=1;}
 }
 dispose(){
  if(this.disposed)return;this.disposed=true;this.stop();this.abort.abort();this.resizeObserver.disconnect();this.intersection.disconnect();this.debug?.dispose();
  if(this.gl.onLost)this.gl.onLost=null;
  if(!this.gl.lost){this.gl.clear();this.gl.releaseTargets();}
  this.gl.canvas.style.display='none';this.gl.canvas.remove();
  if(current===this)current=null;
 }
}

/** Axis-aligned bounds (p units) of an annular sector from the centre to rOut spanning cA±half. */
function sectorBox(cA,half,rOut,out){
 if(half>=Math.PI){out[0]=out[1]=-rOut;out[2]=out[3]=rOut;return;}
 out[0]=out[1]=out[2]=out[3]=0;// includes the centre
 grow(out,cA-half,rOut);grow(out,cA+half,rOut);
 for(let k=0;k<4;k++){const ax=k*Math.PI/2;if(Math.abs(wrapPi(ax-cA))<=half)grow(out,ax,rOut);}
}
function grow(out,a,r){const x=Math.cos(a)*r,y=Math.sin(a)*r;if(x<out[0])out[0]=x;if(y<out[1])out[1]=y;if(x>out[2])out[2]=x;if(y>out[3])out[3]=y;}
