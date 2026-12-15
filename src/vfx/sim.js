// Particle and bolt simulation for the Dimensional effects (prototype `Fx` class, ap===2).
// Everything lives in pre-allocated typed arrays: update() and build() allocate nothing.
// Randomness is a private xorshift stream and never touches gameplay RNG.
import {R0,R1,TAU,MAX_SEGMENTS} from './geometry.js';
import {SHADER_TIER as T,DISCHARGE} from './presets.js';
import {MAX_PARTICLES} from './quality.js';

export const MAX_BOLTS=48;
export const BOLT_SEGS=192;          // depth-5 tree with branching never exceeds 162 segments
export const INST_FLOATS=12;         // per instance: a.xy b.xy | width rgb | kind local p ext
export const MAX_INSTANCES=MAX_PARTICLES+MAX_BOLTS*BOLT_SEGS*2;

/** Particle behaviours (prototype numbering). */
export const BEH=Object.freeze({CORONA:2,SPARK:3,DEBRIS:6,GLINT:7,MOTE:8});

/** Per-wheel segment description the simulation reads. Struct of arrays, sized once. */
export class SegmentTable{
 constructor(){const F=()=>new Float32Array(MAX_SEGMENTS);
  this.n=0;this.a0=F();this.w=F();this.tier=new Int8Array(MAX_SEGMENTS);this.energy=F();this.len=F();this.emit=F();this.density=F();this.rate=F();this.burst=F();this.time=F();}
}

export class VfxSim{
 constructor(seed=0x2545f491){
  const F=()=>new Float32Array(MAX_PARTICLES);
  this.x=F();this.y=F();this.vx=F();this.vy=F();this.age=F();this.life=F();this.sz=F();this.aux=F();this.hu=F();this.tr=F();this.beh=new Uint8Array(MAX_PARTICLES);
  this.n=0;this.cap=MAX_PARTICLES;
  this.bs=new Float32Array(MAX_BOLTS*BOLT_SEGS*8);this.bn=new Int32Array(MAX_BOLTS);this.bt=new Float32Array(MAX_BOLTS);this.bl=new Float32Array(MAX_BOLTS);this.nb=0;
  const S=()=>new Float32Array(MAX_SEGMENTS);
  this.acc=S();this.charge=S();this.rate=S();this.flash=S();
  this.inst=new Float32Array(MAX_INSTANCES*INST_FLOATS);this.count=0;
  this.bounds=new Float32Array(4);
  this.s=seed>>>0||1;
  // scratch for arc emission (avoids returning arrays)
  this.ax=0;this.ay=0;this.nx=0;this.ny=0;this.tx=0;this.ty=0;
 }
 rnd(){let x=this.s;x^=x<<13;x^=x>>>17;x^=x<<5;this.s=x>>>0;return this.s/4294967296;}
 reset(){this.n=0;this.nb=0;for(let i=0;i<MAX_SEGMENTS;i++){this.acc[i]=0;this.charge[i]=this.rnd();this.rate[i]=.6+this.rnd();this.flash[i]=0;}}
 spawn(beh,x,y,vx,vy,life,sz,aux,hu,tr=0){if(this.n>=this.cap)return;const i=this.n++;this.tr[i]=tr;
  this.x[i]=x;this.y[i]=y;this.vx[i]=vx;this.vy[i]=vy;this.age[i]=0;this.life[i]=life;this.sz[i]=sz;this.beh[i]=beh;this.aux[i]=aux;this.hu[i]=hu;}
 /** Pick a point on segment i's rim arc at radius rr; writes this.ax/ay/nx/ny/tx/ty. */
 arc(seg,i,rr,angle,omega){const c=seg.a0[i]+seg.w[i]/2,hw=seg.w[i]/2,la=c+(this.rnd()*2-1)*hw*Math.min(1.2,seg.emit[i]),wa=la+angle;
  this.nx=Math.cos(wa);this.ny=Math.sin(wa);this.ax=this.nx*rr;this.ay=this.ny*rr;this.tx=omega*-this.ay;this.ty=omega*this.ax;}

 /**
  * @param {number} dt seconds (already time-scaled)
  * @param {SegmentTable} seg
  * @param {Float32Array} excite
  * @param {number} angle  GL wheel angle (−rotation)
  * @param {number} omega  d(angle)/dt
  * @param {{budget:number,flashes:boolean}} opt
  */
 update(dt,seg,excite,angle,omega,opt){
  for(let i=0;i<seg.n;i++){const tier=seg.tier[i];if(tier<T.RARE)continue;
   const ex=excite[i],E=seg.energy[i]*(1+ex*.8),D=seg.density[i]*opt.budget;
   const c=seg.a0[i]+seg.w[i]/2;
   if(tier===T.LICHTENBERG){
    this.flash[i]=Math.max(0,this.flash[i]-dt*DISCHARGE.flashDecay);
    this.charge[i]+=dt*this.rate[i]*(1+ex*DISCHARGE.exciteGain);
    if(this.charge[i]>=1){this.charge[i]=0;this.rate[i]=DISCHARGE.rateMin+this.rnd()*DISCHARGE.rateSpread;
     if(opt.flashes){this.flash[i]=1;this.discharge(seg,i,angle,omega,D);}}
    continue;}
   this.acc[i]+=seg.rate[i]*dt*D*E;let k=0;
   while(this.acc[i]>=1&&k++<40){this.acc[i]-=1;
    if(tier===T.RARE){this.arc(seg,i,R1,angle,omega);const s=.12+this.rnd()*.2;this.spawn(BEH.GLINT,this.ax,this.ay,this.nx*s+this.tx,this.ny*s+this.ty,.35+this.rnd()*.3,.003,0,0);}
    else if(tier===T.EPIC){this.arc(seg,i,R1,angle,omega);const s=.05+this.rnd()*.08;this.spawn(BEH.MOTE,this.ax,this.ay,this.nx*s+this.tx*.8,this.ny*s+this.ty*.8,.9+this.rnd()*.6,.007+this.rnd()*.005,0,0);}
    else if(tier===T.SOLAR){this.arc(seg,i,R1+.005,angle,omega);const s=.12+this.rnd()*.22;this.spawn(BEH.CORONA,this.ax,this.ay,this.nx*s+this.tx*.5,this.ny*s+this.ty*.5,1.8+this.rnd()*1.4,.0035+this.rnd()*.003,0,0);}
    else if(tier===T.TEAR){const th=.085*seg.len[i],wa=c+angle,tx=Math.cos(wa)*(R1+th*.3),ty=Math.sin(wa)*(R1+th*.3),an=this.rnd()*TAU,rr=.1+this.rnd()*.22;
     this.spawn(BEH.DEBRIS,tx+Math.cos(an)*rr,ty+Math.sin(an)*rr,-Math.sin(an)*.05,Math.cos(an)*.05,2.5,.0022+this.rnd()*.0018,c,this.rnd(),R1+th*.3);}}
  }
  // integrate
  for(let i=0;i<this.n;i++){
   this.age[i]+=dt;let x=this.x[i],y=this.y[i],vx=this.vx[i],vy=this.vy[i];const b=this.beh[i];let dead=this.age[i]>=this.life[i];
   if(b===BEH.CORONA){const r=Math.hypot(x,y)||1;vx=vx*Math.exp(-.4*dt)-x/r*.32*dt;vy=vy*Math.exp(-.4*dt)-y/r*.32*dt;if(r<R1-.004)dead=true;}
   else if(b===BEH.SPARK){const dr=Math.exp(-5*dt);vx*=dr;vy=vy*dr-.25*dt;}
   else if(b===BEH.DEBRIS){const wa=this.aux[i]+angle,tr=this.tr[i],tx=Math.cos(wa)*tr-x,ty=Math.sin(wa)*tr-y,d=Math.hypot(tx,ty)||1;
    vx+=(tx/d*1.4-ty/d*.5)*dt;vy+=(ty/d*1.4+tx/d*.5)*dt;if(d<.02)dead=true;}
   else if(b===BEH.GLINT){const dr=Math.exp(-2*dt);vx*=dr;vy*=dr;}
   else if(b===BEH.MOTE){const dr=Math.exp(-1*dt);vx*=dr;vy=vy*dr+.02*dt;}
   if(dead){this.kill(i);i--;continue;}
   this.x[i]=x+vx*dt;this.y[i]=y+vy*dt;this.vx[i]=vx;this.vy[i]=vy;}
  // age bolts, compact in place
  for(let b=0;b<this.nb;b++){this.bt[b]+=dt;if(this.bt[b]>=this.bl[b]){this.killBolt(b);b--;}}
 }
 kill(i){const j=--this.n;if(i===j)return;
  this.x[i]=this.x[j];this.y[i]=this.y[j];this.vx[i]=this.vx[j];this.vy[i]=this.vy[j];this.age[i]=this.age[j];this.life[i]=this.life[j];this.sz[i]=this.sz[j];this.beh[i]=this.beh[j];this.aux[i]=this.aux[j];this.hu[i]=this.hu[j];this.tr[i]=this.tr[j];}
 killBolt(b){const j=--this.nb;if(b===j)return;const S=BOLT_SEGS*8;this.bs.copyWithin(b*S,j*S,j*S+this.bn[j]*8);this.bn[b]=this.bn[j];this.bt[b]=this.bt[j];this.bl[b]=this.bl[j];}
 /** Recursive midpoint displacement into the bolt's pre-sized slot (prototype boltPath). */
 boltPath(b,x0,y0,x1,y1,disp,depth,w,br,bp,o0,o1){
  if(depth<=0){const k=this.bn[b];if(k>=BOLT_SEGS)return;const o=(b*BOLT_SEGS+k)*8,s=this.bs;s[o]=x0;s[o+1]=y0;s[o+2]=x1;s[o+3]=y1;s[o+4]=w;s[o+5]=br;s[o+6]=o0;s[o+7]=o1;this.bn[b]=k+1;return;}
  const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1e-6,nx=-dy/L,ny=dx/L,off=(this.rnd()-.5)*disp*L;
  const px=(x0+x1)/2+nx*off,py=(y0+y1)/2+ny*off,om=(o0+o1)/2;
  this.boltPath(b,x0,y0,px,py,disp,depth-1,w,br,bp,o0,om);this.boltPath(b,px,py,x1,y1,disp,depth-1,w,br,bp,om,o1);
  if(depth<=4&&this.rnd()<bp){const an=Math.atan2(y1-py,x1-px)+(this.rnd()<.5?-1:1)*(.35+this.rnd()*.6),bl=L*(.35+this.rnd()*.5);
   this.boltPath(b,px,py,px+Math.cos(an)*bl,py+Math.sin(an)*bl,disp,depth-1,w*.6,br*.6,bp*.6,om,om+(o1-o0)*.8);}}
 /** Lichtenberg tree: grows from inside the segment outward past the rim, in wheel-local space. */
 addBolt(seg,i){if(this.nb>=MAX_BOLTS)return;const b=this.nb++;this.bn[b]=0;this.bt[b]=0;this.bl[b]=DISCHARGE.life;
  const c=seg.a0[i]+seg.w[i]/2,hw=seg.w[i]/2,la=c+(this.rnd()*2-1)*hw*Math.min(1,seg.emit[i])*.9;
  const r0=R0*(.5+this.rnd()*.35),L=(.2+this.rnd()*.12)*seg.len[i],an=la+(this.rnd()-.5)*.4,r1=r0+L+(R1-r0);
  this.boltPath(b,Math.cos(la)*r0,Math.sin(la)*r0,Math.cos(an)*r1,Math.sin(an)*r1,.62,5,.0034,1,.85,0,1);}
 discharge(seg,i,angle,omega,D){this.addBolt(seg,i);
  const c=seg.a0[i]+seg.w[i]/2,hw=seg.w[i]/2,n=DISCHARGE.sparks*D;
  for(let k=0;k<n;k++){const la=c+(this.rnd()*2-1)*hw,wa=la+angle,x=Math.cos(wa)*R1,y=Math.sin(wa)*R1,an=wa+(this.rnd()-.5)*1.6,s=.25+this.rnd()*.6;
   this.spawn(BEH.SPARK,x,y,Math.cos(an)*s+omega*-y,Math.sin(an)*s+omega*x,.2+this.rnd()*.3,.0025,0,0);}}
 /** Landing burst (prototype landBurst for ap 2; Boundless adds a debris burst). */
 landBurst(seg,i,angle,opt){const tier=seg.tier[i],c=seg.a0[i]+seg.w[i]/2;
  if(tier===T.LICHTENBERG){this.charge[i]=1;return;}
  const n=Math.round(seg.burst[i]*Math.max(.25,opt.budget));
  if(tier===T.SOLAR)for(let k=0;k<n;k++){const la=c+(this.rnd()*2-1)*seg.w[i]/2,wa=la+angle,x=Math.cos(wa)*R1,y=Math.sin(wa)*R1,s=.2+this.rnd()*.5;
   this.spawn(BEH.CORONA,x,y,Math.cos(wa)*s,Math.sin(wa)*s+.1,1+this.rnd(),.004,0,this.rnd());}
  else if(tier===T.TEAR)for(let k=0;k<n;k++){const th=.085*seg.len[i],wa=c+angle,tx=Math.cos(wa)*(R1+th*.3),ty=Math.sin(wa)*(R1+th*.3),an=this.rnd()*TAU,rr=.18+this.rnd()*.2;
   this.spawn(BEH.DEBRIS,tx+Math.cos(an)*rr,ty+Math.sin(an)*rr,-Math.sin(an)*.12,Math.cos(an)*.12,2.5,.0025+this.rnd()*.002,c,this.rnd(),R1+th*.3);}}

 put(n,ax,ay,bx,by,w,r,g,b,kind,local,p,ext){const o=n*INST_FLOATS,a=this.inst;a[o]=ax;a[o+1]=ay;a[o+2]=bx;a[o+3]=by;a[o+4]=w;a[o+5]=r;a[o+6]=g;a[o+7]=b;a[o+8]=kind;a[o+9]=local;a[o+10]=p;a[o+11]=ext;}
 /** Fill the instance buffer: particles and bolts (additive) and scorch marks (darkening). */
 build(){
  let n=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<this.n;i++){
   const b=this.beh[i],x=this.x[i],y=this.y[i],vx=this.vx[i],vy=this.vy[i],t=this.age[i]/this.life[i],sz=this.sz[i];
   const fin=Math.min(1,this.age[i]*12),fade=fin*(1-t)*(1-t);
   if(b===BEH.CORONA)this.put(n++,x,y,x,y,sz*(1+t),2.8*fade,1.2*fade,.35*fade,0,0,0,1.5);
   else if(b===BEH.SPARK)this.put(n++,x,y,x-vx*.03,y-vy*.03,sz,2.4*fade,2.8*fade,7*fade,1,0,0,1.6);
   else if(b===BEH.DEBRIS){const h=this.hu[i],k=Math.min(1,this.age[i]*1.5)*.9;
    this.put(n++,x,y,x-vx*.03,y-vy*.03,sz*.7,(.75+.25*(.5+.5*Math.cos(TAU*h)))*k,(.75+.25*(.5+.5*Math.cos(TAU*(h+.33))))*k,(.8+.2*(.5+.5*Math.cos(TAU*(h+.67))))*k,1,0,0,1.6);}
   else if(b===BEH.GLINT){const k=fade*2;this.put(n++,x,y,x-vx*.025,y-vy*.025,sz,1.2*k,1.7*k,3*k,1,0,0,1.6);}
   else if(b===BEH.MOTE)this.put(n++,x,y,x,y,sz,.9*fade*.6,.4*fade*.6,2*fade*.6,0,0,0,1.5);
   const pad=sz*4+Math.abs(vx)*.03+Math.abs(vy)*.03;
   if(x-pad<x0)x0=x-pad;if(y-pad<y0)y0=y-pad;if(x+pad>x1)x1=x+pad;if(y+pad>y1)y1=y+pad;}
  for(let b=0;b<this.nb;b++){
   const t=this.bt[b],g=t/DISCHARGE.growth,I=g<1?1.4:1.4*Math.exp(-(t-DISCHARGE.growth)/.22),base=b*BOLT_SEGS*8,s=this.bs,life=Math.max(0,1-(t-DISCHARGE.growth)/DISCHARGE.scorch),dark=.55*Math.min(1,life*1.4);
   for(let k=0;k<this.bn[b];k++){const o=base+k*8;if(s[o+6]>g)continue;
    this.put(n++,s[o],s[o+1],s[o+2],s[o+3],s[o+4]*1.6,0,0,0,6,1,dark,1.2);
    if(I<.01)continue;
    const ii=I*s[o+5]*(1+2.5*Math.exp(-Math.max(0,g-s[o+7])*10));
    this.put(n++,s[o],s[o+1],s[o+2],s[o+3],s[o+4],.5*ii,.85*ii,2.2*ii,3,1,0,4);}}
  this.count=n;const B=this.bounds;B[0]=x0;B[1]=y0;B[2]=x1;B[3]=y1;return n;}

 /** Fill uniform data: excite, charge, flash, seed per segment. */
 writeFx(out,seg,excite){for(let i=0;i<seg.n;i++){const o=i*4;out[o]=excite[i];out[o+1]=this.charge[i];out[o+2]=this.flash[i];out[o+3]=i*1.37;}}
}
