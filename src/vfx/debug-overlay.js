// Dev-only readout: FPS, CPU and GPU ms, particles, draw calls. Updates four times a second.
export class DebugOverlay{
 constructor(getStats){
  this.getStats=getStats;this.next=0;
  this.el=document.createElement('pre');this.el.className='vfx-debug';this.el.setAttribute('aria-hidden','true');
  this.el.style.cssText='position:fixed;right:8px;top:8px;z-index:9999;margin:0;padding:6px 9px;background:#000c;color:#cfe3ff;font:11px/1.45 ui-monospace,Consolas,monospace;border:1px solid #fff2;border-radius:6px;pointer-events:none;white-space:pre';
  document.body.append(this.el);
 }
 tick(now){if(now<this.next)return;this.next=now+250;const s=this.getStats();
  this.el.textContent=`VFX ${s.paused?'paused':s.fps.toFixed(0)+' fps'}\nCPU ${s.cpuMs.toFixed(2)} ms · GPU ${s.gpuMs==null?'n/a':s.gpuMs.toFixed(2)+' ms'}${s.syncMs==null?'':' · sync '+s.syncMs.toFixed(2)+' ms'}\nparticles ${s.particles} · bolts ${s.bolts}\ndraws ${s.drawCalls} · ${s.width}² @${s.renderScale.toFixed(2)}\n${s.hdr?'HDR half-float':'LDR 8-bit'}${s.reduced?' · calm':''}`;}
 dispose(){this.el.remove();}
}
