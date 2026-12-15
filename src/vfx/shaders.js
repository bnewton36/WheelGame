// GLSL for the Dimensional rarity effects, ported from docs/vfx/fatebound-vfx-lab.html
// (the `uAp==2` branches). Shape constants are the prototype's tuned values.
//
// Production differences from the prototype:
//  * No full-screen FX pass. Each Rare+ segment draws one instanced quad covering its own
//    reach (SEG_*); every fragment evaluates only that segment.
//  * Results land in three render targets and are summed with additive blending:
//      T0 = emission.rgb, interior coverage   T1 = occluder colour (premultiplied), occlusion
//      T2 = distortion offset.xy, chroma split, desaturation
//  * The base wheel is the app's own cached Canvas 2D wheel, sampled as a texture.
//  * Per-segment tuning (presets) arrives in uniform arrays and is copied to g* globals.
import {R0,R1,HUB,MAX_SEGMENTS} from './geometry.js';
import {BACKDROP_LEVEL} from './quality.js';

const num=n=>n.toFixed(7);

const header=hdr=>`#version 300 es
precision highp float;precision highp int;
#define PI 3.14159265
#define TAU 6.28318531
#define HDR ${hdr?1:0}
const float R0=${num(R0)};const float R1=${num(R1)};const float HUB=${num(HUB)};
`;

const NOISE=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
vec3 g3(vec3 i){return h33(i)*2.-1.;}
float gn(vec3 x){vec3 i=floor(x),f=fract(x);vec3 u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(dot(g3(i),f),dot(g3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
 mix(dot(g3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(g3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
 mix(mix(dot(g3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(g3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
 mix(dot(g3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(g3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
float wrapPi(float a){return a-TAU*floor((a+PI)/TAU);}
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
vec3 hue(float x){return .5+.5*cos(TAU*(x+vec3(0.,.33,.67)));}
`;

/** Base wheel sampling. uAngle is the GL wheel angle (−rotation); the texture is the 1000² wheel canvas. */
const BASE_SAMPLE=`
uniform sampler2D uBase;uniform float uUvPerUnit;
vec4 baseAt(vec2 p){vec2 l=rot(p,-uAngle);return texture(uBase,.5+vec2(l.x,-l.y)*uUvPerUnit);}
vec3 toLin(vec3 c){return pow(max(c,0.),vec3(2.2));}
`;

/* ---------------- per-segment pass: interior material + rim + escaping energy ---------------- */

export const SEG_VS=`#version 300 es
layout(location=0) in vec2 aC;layout(location=1) in vec4 iRect;layout(location=2) in float iIdx;
uniform vec4 uView;uniform vec2 uRes;flat out int vI;
void main(){vec2 p=mix(iRect.xy,iRect.zw,aC*.5+.5);vI=int(iIdx+.5);gl_Position=vec4((uView.xy+p*uView.z)/uRes*2.-1.,0.,1.);}`;

export const segFS=hdr=>header(hdr)+`
uniform vec4 uView;uniform vec2 uRes;uniform float uAngle;uniform int uOct;
uniform vec4 uSeg[${MAX_SEGMENTS}];   // a0, width, shader tier, segment time
uniform vec4 uSegFx[${MAX_SEGMENTS}]; // excite, charge, flash, seed
uniform vec4 uSegA[${MAX_SEGMENTS}];  // intensity, internal, external, length
uniform vec4 uSegB[${MAX_SEGMENTS}];  // emit, turbulence, distortion, reach
flat in int vI;
layout(location=0) out vec4 oEm;layout(location=1) out vec4 oOcc;layout(location=2) out vec4 oAux;
float gIntensity,gInternal,gExternal,gLen,gEmit,gTurb,gDist,gT;
`+NOISE+`
float fbmN(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*gn(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fbm(vec3 p){return fbmN(p,uOct);}
vec3 voro(vec2 x,float t,out vec2 cid){
 vec2 n=floor(x),f=fract(x),mg=vec2(0),mr=vec2(0);float md=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 oo=h22(n+g);oo=.5+.45*sin(t+TAU*oo);vec2 r=g+oo-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 float ed=8.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j));vec2 oo=h22(n+g);oo=.5+.45*sin(t+TAU*oo);vec2 r=g+oo-f;vec2 dd=r-mr;if(dot(dd,dd)>1e-5)ed=min(ed,dot(.5*(mr+r),normalize(dd)));}
 cid=n+mg;return vec3(sqrt(md),ed,h12(n+mg));}
// Screen-space nebula: deliberately ignores wheel rotation.
vec3 otherReality(vec2 p){
 vec2 q=p*1.6+vec2(gT*.015,-gT*.009);
 float n=fbmN(vec3(q*1.4,gT*.02),4)*.5+.5;
 float n2=fbmN(vec3(q*3.1+4.,gT*.03),4)*.5+.5;
 vec3 c=vec3(.004,.002,.012);
 c+=vec3(.07,.012,.14)*smoothstep(.45,.8,n)*1.6+vec3(0.,.07,.09)*smoothstep(.5,.85,n2);
 c+=vec3(.9,.4,1.2)*pow(smoothstep(.5,.9,n*n2*1.8),3.)*.7;
 for(int k=0;k<2;k++){float fk=float(k);vec2 sp=q*(60.+fk*70.);vec2 g=floor(sp);vec2 hh=h22(g+fk*17.);
  float d=length(fract(sp)-.5-(hh-.5)*.7);c+=step(.9,hh.x)*smoothstep(.1,0.,d)*mix(vec3(.8,.9,1.3),vec3(1.5,1.,.8),hh.y)*3.;}
 return c;}
`+BASE_SAMPLE+`
vec3 interior(int tier,vec3 col,vec2 p,float r,float s,float v,float uc,float wd,vec4 fx){
 float t=gT;float I=clamp(gInternal*gIntensity,0.,2.);float seed=fx.w;
 if(tier==1){col*=1.+.08*gn(vec3(s*6.,r*6.,t*.15+seed));col+=.025*smoothstep(.7,1.,v);return col;}
 if(tier==2){float m=gn(vec3(s*7.,r*7.-t*.08,t*.25+seed));
  col=mix(col,col*1.3+vec3(.02,.05,.1)*(m+.5),.6*min(I,1.));
  float g=pow(max(0.,gn(vec3(s*55.,r*55.,t*.9+seed))),6.)*smoothstep(.75,1.,v);
  return col+vec3(.6,.85,1.4)*g*30.*I;}
 if(tier==3){float pulse=.55+.45*sin(t*2.6+seed*6.);
  float n=fbm(vec3(s*9.,r*9.-t*.35,t*.2+seed))*.5+.5;vec3 ec=vec3(.55,.18,1.05);
  col=mix(col,col*.55+ec*.12,.6*min(I,1.));
  return col+ec*pow(max(n,0.),3.)*smoothstep(.35,1.,v)*pulse*2.*I;}
 if(tier==4){ // Solar Surface: granulation, supergranulation, sunspots, hot limb
  vec2 q=vec2(s,r)*44.;vec2 cid;vec3 vo=voro(q,t*.5,cid);
  float cell=1.-smoothstep(0.,.7,vo.x);float lane=smoothstep(.02,.15,vo.y);
  float sup=gn(vec3(vec2(s,r)*9.,t*.1+seed))*.5+.5;float cb=h12(cid);
  float lum=(.2+.8*cell*(.55+.45*cb))*lane*(.4+.75*sup);float heat=smoothstep(.1,1.,v);
  vec3 sun=mix(vec3(.2,.025,.004),vec3(2.,.72,.14),lum*(.35+.65*heat))+vec3(3.2,1.6,.45)*lum*lum*lum*heat*heat+vec3(1.4,.6,.15)*smoothstep(.94,1.,v);
  float spot=smoothstep(.22,.42,gn(vec3(vec2(s,r)*5.,t*.04+seed)));
  sun*=1.-.92*spot*smoothstep(.3,.6,v)*(1.-smoothstep(.85,.98,v));
  return mix(col,sun*max(I,1.),min(I,1.));}
 if(tier==5){ // Lichtenberg: scorched dielectric, burned branches, charge shimmer
  float ch=fx.y,fl=fx.z;vec3 c=vec3(.05,.055,.065);
  float rn=1.-abs(fbmN(vec3(s*6.,r*6.,seed),5));c*=1.-.65*smoothstep(.86,.97,rn);
  float sh=gn(vec3(s*30.,r*30.,t*3.))*.5+.5;
  c+=vec3(.2,.5,.9)*pow(max(sh,0.),8.)*ch*.8*v*I+vec3(.4,.6,1.2)*fl*.35*v;
  return mix(col,c,min(I,1.));}
 if(tier==6){ // Reality Tear: a window into another reality with prismatic edges
  vec3 c=otherReality(p);
  float e=smoothstep(0.,.02,min(uc+wd*.5,wd*.5-uc)*r);
  c+=(hue(r*8.-t*.3)*.7+vec3(1.))*1.4*(1.-e);return mix(col,c,min(I,1.));}
 return col;}

struct F{vec2 off;vec3 em;float occ;vec3 oc;float ch;float de;};
F f;
void addOcc(float a,vec3 c){a=clamp(a,0.,1.);f.oc=f.oc*(1.-a)+c*a;f.occ=1.-(1.-f.occ)*(1.-a);}
float Eof(vec4 fx){return gExternal*gIntensity*(1.+fx.x*.7);}
void fxRare(float s,float d,float hs,vec4 fx){float E=Eof(fx);float t=gT;
 float msR=1.-smoothstep(hs-.002,hs+.003,abs(s));
 float g=pow(max(0.,gn(vec3(s*80.,t*1.2,fx.w))),5.)*40.;
 f.em+=vec3(.5,.8,1.5)*exp(-abs(d)/.0035)*msR*(.2+g)*E*.8;}
void fxEpic(float s,float d,float hs,vec4 fx){float E=Eof(fx);float t=gT;
 float H=.055*gLen;float foot=hs*gEmit*.85+max(d,0.)*.2+.004;
 float ms=1.-smoothstep(foot*.15,foot,abs(s));
 float fade=exp(-max(d,0.)/H);fade*=fade*smoothstep(-.012,0.,d);
 float n=1.-abs(fbm(vec3(s*26.,d*9.-t*1.3,t*.4+fx.w))*1.6);
 vec3 ec=vec3(.75,.3,1.5);
 f.em+=ec*pow(max(n,0.),9.)*fade*ms*2.2*E;
 float pulse=.6+.4*sin(t*2.6+fx.w*6.);float msR=1.-smoothstep(hs-.002,hs+.003,abs(s));
 f.em+=ec*exp(-abs(d)/.004)*msR*pulse*1.1*E;}
void fxLeg(vec2 p,float cA,float hs,vec4 fx){ // corona streamers, holes, plasma loops, granulated limb
 float t=gT;float ex=fx.x;float E=Eof(fx);float r=length(p);float d=r-R1;
 float sR=wrapPi(atan(p.y,p.x)-uAngle-cA)*R1;
 float msR=1.-smoothstep(hs-.002,hs+.004,abs(sR));
 float H=.24*gLen*(1.+.4*ex);
 float foot=hs*gEmit+max(d,0.)*.7+.012;float ms=1.-smoothstep(foot*.3,foot,abs(sR));
 float str=fbm(vec3(sR*16./(1.+max(d,0.)*5.),d*2.5-t*.12,fx.w+t*.04))*.5+.5;
 float hole=smoothstep(.35,.6,gn(vec3(sR*4.,t*.05,fx.w*2.))*.5+.5);
 float cor=exp(-max(d,0.)/(H*.42))*(.35+.9*str*str)*ms*smoothstep(-.004,.003,d)*(.45+.55*hole);
 f.em+=vec3(1.5,.62,.2)*cor*.55*E;
 for(int k=0;k<3;k++){float fk=float(k);
  float per=3.2+h11(fx.w*7.+fk)*2.6;float ph=t/per+h11(fk*3.1+fx.w);
  float cy=floor(ph),lt=fract(ph);
  float sp=max(hs,.012)*gEmit;float sC=(h11(cy*1.7+fk*13.+fx.w)-.5)*sp*1.2;
  float w=(.012+.035*h11(cy+fk*5.3))*(.6+.6*gEmit);
  float hh=H*(.3+.7*h11(cy*3.3+fk))*(.4+.6*smoothstep(0.,.6,lt))*(1.+lt*.5);
  vec2 lp=vec2((sR-sC)/w,d/hh);
  lp+=vec2(gn(vec3(lp*1.7,t*.35+fk*3.)),gn(vec3(lp*1.7+4.,t*.35+fk*3.)))*.22*gTurb;
  float e=abs(length(lp)-1.)*min(w,hh);
  float th=.0015+.0032*pow(max(gn(vec3(lp*3.,t*1.2+fk))*.5+.5,0.),2.);
  float up=smoothstep(0.,.004,d);
  float fil=smoothstep(th,0.,e)*up;
  float al=smoothstep(0.,.12,lt)*(1.-smoothstep(.6,1.,lt));
  float tw=.5+.5*sin(atan(lp.y,lp.x)*9.+t*3.+fk);
  addOcc(smoothstep(th*3.5,th,e)*al*.35*up,vec3(.035,.008,0.));
  f.em+=vec3(3.2,1.25,.35)*(fil*(.6+.6*tw)+smoothstep(th*9.,0.,e)*.12*up)*al*E;}
 float gran=gn(vec3(sR*90.,t*.8,fx.w))*.5+.5;
 f.em+=vec3(3.5,1.7,.5)*exp(-abs(d)/.003)*msR*(.5+gran)*E*.8;
 f.off+=vec2(gn(vec3(p*20.,t)),gn(vec3(p*20.+5.,t)))*.004*gDist*cor;}
void fxOut(vec2 p,float cA,float hs,vec4 fx){ // charge-lit rim band, field distortion, flash halo
 float t=gT;float E=Eof(fx);float r=length(p);float d=r-R1;
 float sR=wrapPi(atan(p.y,p.x)-uAngle-cA)*R1;float ch=fx.y,fl=fx.z;
 float H=.13*gLen;float foot=hs*gEmit+max(d,0.)*.6+.01;float ms=1.-smoothstep(foot*.4,foot,abs(sR));
 float msR=1.-smoothstep(hs-.002,hs+.004,abs(sR));
 float fade=exp(-max(d,0.)/H)*smoothstep(-.01,0.,d);
 float n=gn(vec3(p*9.,t*.9+fx.w));
 f.off+=normalize(p)*n*.006*gDist*fade*ms*(.3+ch);
 f.em+=vec3(.25,.55,1.1)*exp(-abs(d)/.004)*msR*(.1+ch*.8)*E;
 f.em+=vec3(.3,.5,1.)*fade*ms*fl*.25*E;}
void fxBound(vec2 p,float cA,float hs,vec4 fx){ // jagged time-skipping tear into the other reality
 float t=gT;float ex=fx.x;float E=Eof(fx);float r=length(p);float d=r-R1;
 float sR=wrapPi(atan(p.y,p.x)-uAngle-cA)*R1;
 float wa=cA+uAngle;vec2 dirC=vec2(cos(wa),sin(wa));
 float tj=t+.45*floor(t*1.1+fx.w);
 float tw=max(hs*1.15,.03)*(.6+.6*gEmit)*(1.+ex*.25);float th=.085*gLen*(1.+ex*.3);
 vec2 tq=vec2(sR/tw,(d-th*.3)/th);
 float en=fbm(vec3(tq*2.6,tj*.35+fx.w))*.45+gn(vec3(tq*9.,tj*1.3))*.08;
 float sh=length(tq);float bnd=1.+en;
 float inside=1.-smoothstep(bnd-.03,bnd,sh);
 addOcc(inside,otherReality(p));
 float ed=abs(sh-bnd);
 vec3 pr=hue(sh*1.6+en*4.+t*.25);
 f.em+=(pr*.9+vec3(2.))*exp(-ed/.01)*E*1.2+pr*exp(-ed/.05)*.2*E;
 vec2 tc=dirC*(R1+th*.3);vec2 tv=p-tc;
 float pull=exp(-max(sh-bnd,0.)*1.6)*(1.-inside);
 f.off+=normalize(tv)*.035*gDist*pull*(.6+.4*sin(t*.7));
 f.ch+=pull*.6*gDist;
 f.de=max(f.de,exp(-max(sh-bnd,0.)*.9)*.9*(1.-inside));}

void main(){
 vec2 p=(gl_FragCoord.xy-uView.xy)/uView.z;float px=uView.w;float r=length(p),ang=atan(p.y,p.x);
 vec4 sd=uSeg[vI];int tier=int(sd.z+.5);vec4 fx=uSegFx[vI];
 vec4 A=uSegA[vI],B=uSegB[vI];gIntensity=A.x;gInternal=A.y;gExternal=A.z;gLen=A.w;gEmit=B.x;gTurb=B.y;gDist=B.z;gT=sd.w;
 f=F(vec2(0.),vec3(0.),0.,vec3(0.),0.,0.);
 vec3 ic=vec3(0.);float cov=0.;
 if(r<R0&&r>HUB){
  float la=mod(ang-uAngle,TAU);float u=mod(la-sd.x,TAU);float wd=sd.y;
  if(u<wd){
   float uc=u-wd*.5;float v=r/R0;
   vec3 col=toLin(baseAt(p).rgb);
   ic=interior(tier,col,p,r,uc*r,v,uc,wd,fx);
   float ed=min(u,wd-u)*r;
   cov=smoothstep(px*.6,px*1.8,ed)*(1.-smoothstep(R0-px*2.,R0-px*.5,r));}}
 if(tier>=2){
  float cA=sd.x+sd.y*.5;float hs=sd.y*.5*R1;
  float s=wrapPi(ang-uAngle-cA)*R1;float d=r-R1;float reach=B.w;
  float lim=reach*max(gLen,1.)+.05,slim=hs+reach*1.3+.08;
  if(d<=lim&&abs(s)<=slim){
   if(tier==2)fxRare(s,d,hs,fx);else if(tier==3)fxEpic(s,d,hs,fx);
   else if(tier==4)fxLeg(p,cA,hs,fx);else if(tier==5)fxOut(p,cA,hs,fx);else fxBound(p,cA,hs,fx);
   // The prototype's cull edge was hidden by its grey backdrop; on the game's black stage it must fade.
   float k=(1.-smoothstep(lim*.6,lim,d))*(1.-smoothstep(slim*.75,slim,abs(s)));
   f.em*=k;f.off*=k;f.ch*=k;f.de*=k;f.occ*=k;f.oc*=k;}}
 vec3 em=f.em;vec3 oc=f.oc+ic*cov;
#if HDR==0
 em*=.125;oc*=.25;
#endif
 oEm=vec4(em,cov);oOcc=vec4(oc,f.occ+cov);oAux=vec4(HDR==1?f.off:vec2(0.),f.ch,f.de);}
`;

/* ---------------- instanced quads: particles, bolts, scorch ---------------- */

export const QUAD_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aC;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=3) in vec4 iC;
uniform vec4 uView;uniform vec2 uRes;uniform float uAngle;
out vec2 vL;out vec3 vCol;flat out int vK;out float vLen;out float vW;out float vP;out float vE;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 a=iA.xy,b=iA.zw;if(iC.y>.5){a=rot(a,uAngle);b=rot(b,uAngle);}
 vec2 d=b-a;float L=length(d);vec2 dir=L>1e-7?d/L:vec2(1.,0.);vec2 nr=vec2(-dir.y,dir.x);
 float w=max(iB.x,uView.w*.75);vE=iB.x/w;float m=w*iC.w;float u=aC.x*.5+.5;
 vec2 pos=a+dir*(u*L+aC.x*m)+nr*aC.y*m;
 vL=vec2(u*L+aC.x*m,aC.y*m);vLen=L;vW=w;vCol=iB.yzw;vK=int(iC.x+.5);vP=iC.z;
 gl_Position=vec4((uView.xy+pos*uView.z)/uRes*2.-1.,0.,1.);}`;

export const quadFS=hdr=>`#version 300 es
precision highp float;
#define HDR ${hdr?1:0}
in vec2 vL;in vec3 vCol;flat in int vK;in float vLen;in float vW;in float vP;in float vE;
layout(location=0) out vec4 oEm;layout(location=1) out vec4 oOcc;layout(location=2) out vec4 oAux;
void main(){float x=vL.x,y=vL.y;float dx=max(max(-x,x-vLen),0.);float dist=length(vec2(dx,y));float w=vW;vec3 c=vCol*vE;float lc=length(c);
 vec3 e=vec3(0.);oOcc=vec4(0.);oAux=vec4(0.);
 if(vK==0)e=c*exp(-dist*dist/(w*w)*2.5);
 else if(vK==1){float al=clamp(x/max(vLen,1e-5),0.,1.);float core=1.-smoothstep(w*.25,w,dist);float g=exp(-dist/w*2.)*.25;e=c*(core+g)*(1.-al*.85);}
 else if(vK==3){float core=1.-smoothstep(w*.2,w*.55,dist);float g=exp(-dist/(w*.9))*.55+exp(-dist/(w*3.5))*.12;e=vec3(core)*lc*1.2+c*g;}
 else{float core=1.-smoothstep(w*.3,w*1.1,dist);oOcc=vec4(0.,0.,0.,core*vP);} // kind 6: scorch (darkening)
#if HDR==0
 e*=.125;
#endif
 oEm=vec4(e,0.);}`;

/* ---------------- glow (bloom) and composite ---------------- */

export const FS_VS=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;

export const preFS=hdr=>`#version 300 es
precision highp float;
#define HDR ${hdr?1:0}
uniform sampler2D uEm,uOcc;uniform vec2 uTexel,uDst;out vec4 o;
vec3 src(vec2 uv){vec3 e=texture(uEm,uv).rgb,c=texture(uOcc,uv).rgb;
#if HDR==0
 e*=8.;c*=4.;
#endif
 return e+c;}
void main(){vec2 uv=gl_FragCoord.xy/uDst;vec2 h=uTexel;
 vec3 c=(src(uv+h*vec2(-1,-1))+src(uv+h*vec2(1,-1))+src(uv+h*vec2(-1,1))+src(uv+h*vec2(1,1)))*.25;
 float br=max(c.r,max(c.g,c.b));float th=1.,kn=.5;float rq=clamp(br-th+kn,0.,2.*kn);rq=rq*rq/(4.*kn+1e-4);
 o=vec4(c*max(rq,br-th)/max(br,1e-4),1.);}`;

export const DOWN_FS=`#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uTexel,uDst;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uDst;vec2 h=uTexel;
 vec3 s=texture(uT,uv).rgb*4.+texture(uT,uv-h).rgb+texture(uT,uv+h).rgb+texture(uT,uv+vec2(h.x,-h.y)).rgb+texture(uT,uv-vec2(h.x,-h.y)).rgb;o=vec4(s/8.,1.);}`;

export const UP_FS=`#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uTexel,uDst;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uDst;vec2 h=uTexel;
 vec3 s=texture(uT,uv+vec2(-h.x*2.,0.)).rgb+texture(uT,uv+vec2(-h.x,h.y)).rgb*2.+texture(uT,uv+vec2(0.,h.y*2.)).rgb+texture(uT,uv+vec2(h.x,h.y)).rgb*2.
 +texture(uT,uv+vec2(h.x*2.,0.)).rgb+texture(uT,uv+vec2(h.x,-h.y)).rgb*2.+texture(uT,uv+vec2(0.,-h.y*2.)).rgb+texture(uT,uv+vec2(-h.x,-h.y)).rgb*2.;o=vec4(s/12.,1.);}`;

// Composite: rebuilds the wheel pixels under the effect (displaced, colour-split, desaturated,
// occluded), adds the HDR light and glow, then tone-maps with ACES.
// Outside a rare segment's interior, ACES is applied to the *added light only*:
// out = L + aces(L+E) − aces(L), so wheel pixels with no effect match the 2D canvas exactly.
// Pixels with no contribution are discarded so the Canvas 2D wheel shows through untouched.
export const compFS=hdr=>header(hdr)+`#define BACKDROP ${num(BACKDROP_LEVEL)}
uniform vec4 uView;uniform float uAngle,uBloomS,uFrame;uniform vec2 uDst;uniform int uHasBloom;
uniform sampler2D uEm,uOcc,uAux,uBloom;
out vec4 o;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`+BASE_SAMPLE+`
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 g(vec3 x){return pow(max(x,0.),vec3(1./2.2));}
void main(){vec2 uv=gl_FragCoord.xy/uDst;
 vec4 E=texture(uEm,uv),O=texture(uOcc,uv),X=texture(uAux,uv);
#if HDR==0
 E.rgb*=8.;O.rgb*=4.;
#endif
 vec3 glow=uHasBloom==1?texture(uBloom,uv).rgb*uBloomS*.22:vec3(0.);
 float sig=max(max(E.r,max(E.g,E.b)),max(O.a,max(abs(X.x)+abs(X.y),max(X.z,X.w))))+max(glow.r,max(glow.g,glow.b));
 if(sig<.0015)discard;
 vec2 p=(gl_FragCoord.xy-uView.xy)/uView.z;
 vec2 off=X.xy;float ch=X.z,de=X.w,mat=clamp(E.a,0.,1.);
 vec4 b0=baseAt(p+off);vec3 b=b0.rgb;
 if(ch>.002){vec2 cd=normalize(p+1e-5)*.006*min(ch,2.);b.r=baseAt(p+off+cd).r;b.b=baseAt(p+off-cd).b;}
 vec3 bl=toLin(b)*b0.a;
 float l=dot(bl,vec3(.2126,.7152,.0722));if(de>0.)bl=mix(bl,vec3(l)*.7,clamp(de,0.,1.));
 float occ=clamp(O.a,0.,1.);vec3 oc=O.rgb/max(O.a,1.);
 vec3 Lb=bl*(1.-occ);float A=b0.a*(1.-occ)+occ;
 vec3 c=Lb+oc+E.rgb+glow;
 // Effect light (emission, glow and occluder colour such as the tear's other reality) is
 // tone-mapped over a virtual backdrop (the prototype's stage level), and the backdrop is
 // subtracted again in display space. Faint tails fade as they did in the prototype instead of
 // reading as haze on the game's pure black, and untouched wheel pixels stay exactly Lb.
 vec3 Bk=vec3(BACKDROP)*(1.-b0.a);
 vec3 outer=g(aces((c+Bk)*.9))-g(aces((Lb+Bk)*.9))+g(Lb);
 vec3 inner=g(aces(c*.9));
 vec3 col=clamp(mix(outer,inner,mat),0.,1.);
 col+=(h12(gl_FragCoord.xy+fract(uFrame)*91.)-.5)/255.;
 float a=clamp(max(A,max(col.r,max(col.g,col.b))),0.,1.);
 o=vec4(min(max(col,0.),vec3(a)),a);}
`;
