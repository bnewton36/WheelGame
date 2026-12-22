import {layoutWheel,paintGeometry,paintLabels,segmentAt,sectorPath} from './wheel-geometry.js';
import {paintMaterials} from './wheel-materials.js';
import {paintAura} from './wheel-aura.js';
import {WheelParticles} from './wheel-particles.js';
import {DEFAULT_FX,FX_QUALITY} from './wheel-fx-registry.js';
import {attachWheelVfx} from '../vfx/index.js';

export class WheelRenderer{
 constructor(canvas,auraCanvas,options,{category='origin',demo=false,rotation=0,settings={},onInspect=()=>{},vfx=false,vfxDebug=false,segments=null}={}){
  this.canvas=canvas;this.auraCanvas=auraCanvas;this.segments=segments??layoutWheel(options,{category,demo});this.spinning=false;this.vfx=null;this.vfxView={rotation,spinning:false};this.settings={...DEFAULT_FX,...settings};this.rotation=rotation;this.previousRotation=rotation;this.time=0;this.slow=false;this.active=true;this.visible=true;this.disposed=false;this.particles=new WheelParticles();this.frames=0;this.frameMs=0;this.fps=0;this.inspectId=null;this.onInspect=onInspect;
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.reduced=this.motion.matches;
  this.base=document.createElement('canvas');this.base.width=this.base.height=1000;const base=this.base.getContext('2d');base.translate(500,500);paintGeometry(base,this.segments);
  this.abort=new AbortController();const signal=this.abort.signal;
  this.canvas.addEventListener('pointermove',e=>this.inspectPointer(e),{signal});this.canvas.addEventListener('pointerleave',()=>this.inspect(null),{signal});this.canvas.addEventListener('click',e=>this.inspectPointer(e),{signal});
  document.addEventListener('visibilitychange',()=>this.schedule(),{signal});this.motion.addEventListener('change',()=>{this.reduced=this.motion.matches;this.particles.clear();this.schedule();},{signal});
  this.resizeObserver=new ResizeObserver(()=>{this.resize();this.schedule();});this.resizeObserver.observe(canvas);
  this.observer=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.schedule();});this.observer.observe(canvas);
  // WebGL2 Dimensional effects (feature-flagged). Null when unavailable: the Canvas 2D effects stay.
  if(vfx)this.vfx=attachWheelVfx(canvas.parentElement,()=>{const v=this.vfxView;v.rotation=this.rotation;v.spinning=this.spinning;return v;},{segments:this.segments,baseCanvas:this.base,quality:this.settings.quality,debug:vfxDebug,before:auraCanvas,onLost:()=>{this.vfx=null;this.schedule();}});
  this.resize();this.schedule();
 }
 /** Repaint the cached base wheel after a display-only colour change (preview page palettes). */
 repaintBase(){this.painted=false;const base=this.base.getContext('2d');base.setTransform(1,0,0,1,0,0);base.clearRect(0,0,1000,1000);base.translate(500,500);paintGeometry(base,this.segments);this.vfx?.setSegments(this.segments,this.base);this.schedule();}
 /** Landing emphasis for the effect layer. Presentation only. */
 burst(id){this.vfx?.burst(id);}
 /** Reference-style result emphasis: every losing segment dims (amount 0–1). Presentation only. */
 setSpotlight(id,amount=1){this.winner=id??null;this.spotlight=id?amount:0;this.schedule();}
 resize(){const size=Math.max(1,this.canvas.getBoundingClientRect().width),q=FX_QUALITY[this.settings.quality]??FX_QUALITY.high,pixels=Math.round(size*Math.min(devicePixelRatio||1,q.dpr));for(const canvas of [this.canvas,this.auraCanvas])if(canvas.width!==pixels){canvas.width=canvas.height=pixels;this.painted=false;}}
 configure(settings){Object.assign(this.settings,settings);if(!FX_QUALITY[this.settings.quality])this.settings.quality='high';const cap=FX_QUALITY[this.settings.quality].particles;this.particles.pool.length=Math.min(this.particles.pool.length,cap);this.vfx?.setQuality(this.settings.quality);this.resize();this.schedule();}
 setRotation(angle){this.rotation=angle;this.schedule();}
 setActive(active){this.active=active;this.schedule();}
 inspect(id){this.inspectId=id;this.onInspect(this.segments.find(s=>s.option.id===id)??null);this.schedule();}
 inspectPointer(event){const box=this.canvas.getBoundingClientRect(),x=(event.clientX-box.left)/box.width*1000-500,y=(event.clientY-box.top)/box.height*1000-500,r=Math.hypot(x,y);this.inspect(r>65&&r<390?segmentAt(this.segments,Math.atan2(y,x)-this.rotation)?.option.id:null);}
 schedule(){if(this.disposed)return;cancelAnimationFrame(this.raf);this.raf=null;if(document.hidden||!this.active||!this.visible){this.last=0;return;}this.raf=requestAnimationFrame(now=>this.frame(now));}
 frame(now){
  if(this.disposed||document.hidden||!this.active||!this.visible)return;
  const start=performance.now(),elapsed=this.last?(now-this.last)/1000:1/60,dt=Math.min(.05,elapsed);this.last=now;
  if(!this.reduced){this.time+=dt;if(this.slow)this.rotation+=dt*.16;}const speed=(this.rotation-this.previousRotation)/Math.max(dt,.001);this.previousRotation=this.rotation;
  const settings=this.settings,q=FX_QUALITY[settings.quality],time=this.reduced?1.2:this.time;
  // With the WebGL layer active, rare-tier materials, aura and particles come from src/vfx; labels move above it.
  const layered=!!this.vfx?.active;
  if(!this.reduced&&!layered)this.particles.update(dt,this.segments,this.rotation,speed,settings,q.particles);
  // Layered: the 2D canvases hold only the static base and labels, so repaint only when they change.
  const selectedId=(this.winner??this.inspectId)+'|'+(this.spotlight??0);
  if(layered&&this.painted&&this.paintedRotation===this.rotation&&this.paintedSelected===selectedId){this.frames++;this.frameMs*=.9;this.fps=this.fps*.9+Math.min(240,1/Math.max(elapsed,.001))*.1;if(!this.reduced)this.raf=requestAnimationFrame(t=>this.frame(t));else this.raf=null;return;}
  this.painted=layered;this.paintedRotation=this.rotation;this.paintedSelected=selectedId;
  for(const canvas of [this.canvas,this.auraCanvas]){const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.setTransform(canvas.width/1000,0,0,canvas.height/1000,canvas.width/2,canvas.height/2);}
  const c=this.canvas.getContext('2d'),a=this.auraCanvas.getContext('2d');c.save();c.rotate(this.rotation);c.drawImage(this.base,-500,-500);
  const top=layered?a:c;if(layered){c.restore();a.save();a.rotate(this.rotation);}else paintMaterials(c,this.segments,time,settings,this.base);
  paintLabels(top,this.segments,this.rotation);
  if(this.spotlight&&this.winner){top.fillStyle=`rgba(0,0,0,${.64*this.spotlight})`;for(const s of this.segments)if(s.option.id!==this.winner){sectorPath(top,s);top.fill();}}
  const selected=this.segments.find(s=>s.option.id===(this.winner??this.inspectId));if(selected){sectorPath(top,selected);top.strokeStyle='#fff';top.lineWidth=4;top.stroke();}top.restore();
  if(!layered){paintAura(a,this.segments,this.rotation,time,settings,q.detail);this.particles.draw(a,settings);}
  this.frames++;this.frameMs=this.frameMs*.9+(performance.now()-start)*.1;this.fps=this.fps*.9+Math.min(240,1/Math.max(elapsed,.001))*.1;
  if(!this.reduced)this.raf=requestAnimationFrame(t=>this.frame(t));else this.raf=null;
 }
 get stats(){return {fps:Math.round(this.fps),drawMs:Number(this.frameMs.toFixed(2)),particles:this.particles.count,cap:FX_QUALITY[this.settings.quality].particles,frames:this.frames,reduced:this.reduced,paused:document.hidden||!this.active||!this.visible,vfx:this.vfx?this.vfx.stats:null};}
 destroy(){this.disposed=true;this.vfx?.dispose();this.vfx=null;cancelAnimationFrame(this.raf);this.abort.abort();this.resizeObserver.disconnect();this.observer.disconnect();this.particles.clear();}
}
