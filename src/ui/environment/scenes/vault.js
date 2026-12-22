// Dragon's vault: a raymarched cavern. Gold hoards made of individually tilted, shaded coins, fluted pillars,
// braziers, a sword and a crown, lit by two fires and a shaft of daylight from a hole in the roof.
// Baked once with soft shadows; every frame adds flickering firelight and flames, the volumetric light beam
// with drifting dust, glinting coins, a dragon's eyes opening in the dark, and coins falling onto the hoard.
const COMMON=`
const vec3 RO=vec3(0.,2.7,-8.6);
const vec3 FIRE_L=vec3(-4.1,2.3,.4),FIRE_R=vec3(4.1,2.3,.4);
const vec3 OPEN=vec3(1.6,10.2,9.5),SPOT=vec3(.9,1.2,7.2);
const vec3 EYE_L=vec3(-8.6,4.25,14.4),EYE_R=vec3(-7.95,4.3,14.5);
vec3 camBasis(out vec3 u,out vec3 v){vec3 w=normalize(vec3(0.,2.05,4.)-RO);u=normalize(cross(vec3(0,1,0),w));v=cross(w,u);return w;}
float widen(float aspect){return mix(1.,1.7,smoothstep(1.,.5,aspect));}
vec3 camRay(vec2 uv,float aspect){vec3 u,v,w=camBasis(u,v);vec2 p=(uv*2.-1.)*vec2(aspect,1.)*widen(aspect);return normalize(p.x*u+p.y*v+1.7*w);}
vec2 project(vec3 x,float aspect){vec3 u,v,w=camBasis(u,v);vec3 q=x-RO;float z=dot(q,w);vec2 p=1.7*vec2(dot(q,u),dot(q,v))/z;return p/(vec2(aspect,1.)*widen(aspect))*.5+.5;}
float projScale(vec3 x,float aspect){vec3 u,v,w=camBasis(u,v);return 1.7/dot(x-RO,w)/widen(aspect)*.5;}
`;

const BAKE=`
float mound(vec2 x,vec2 c,float h,float r){vec2 d=x-c;return h*exp(-dot(d,d)/(r*r)*1.5);}
float hoard(vec2 x){
 float h=mound(x,vec2(-5.3,3.),2.5,4.1)+mound(x,vec2(5.5,2.5),2.8,4.3)+mound(x,vec2(.3,10.),2.3,6.5)+mound(x,vec2(-2.,6.2),.9,2.4)+mound(x,vec2(2.6,6.5),.7,2.);
 return h+.18*fbm(x*.6,3)+.05*fbm(x*3.,2);
}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdCyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
float sdRoundBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// Scene SDF (everything but the hoard). m: 1 rock, 2 pillar stone, 3 bronze, 4 steel, 5 gold prop.
float map(vec3 p,out float m){
 float cave=-sdRoundBox(p-vec3(0.,4.8,5.),vec3(13.,6.,16.),3.5)+.9*fbm3(p*.32,4)+.25*fbm3(p*1.3,3);
 m=1.;float d=cave;
 vec3 q=p;q.x=abs(q.x)-3.7;q.z-=6.6;float a=atan(q.z,q.x);
 float pil=sdCyl(q-vec3(0.,5.,0.),.52+.03*cos(a*16.),5.);pil=min(pil,sdBox(q-vec3(0.,.25,0.),vec3(.75,.25,.75)));pil=min(pil,sdBox(q-vec3(0.,7.6,0.),vec3(.72,.22,.72)));
 if(pil<d){d=pil;m=2.;}
 vec3 b=p;b.x=abs(b.x)-4.1;b.z-=.4;
 float ped=min(sdCyl(b-vec3(0.,.8,0.),.2,.8),sdCyl(b-vec3(0.,.08,0.),.42,.08));
 float bowl=max(sdTorus(b-vec3(0.,1.78,0.),vec2(.36,.12)),-(b.y-1.92));bowl=min(bowl,sdCyl(b-vec3(0.,1.7,0.),.34,.06));
 if(min(ped,bowl)<d){d=min(ped,bowl);m=3.;}
 vec3 s=p-vec3(4.9,2.55,2.6);s.xy=rot(.32)*s.xy;s.yz=rot(-.15)*s.yz;
 float blade=sdBox(s-vec3(0.,.55,0.),vec3(.065,.95,.018))-.004;float guard=sdBox(s-vec3(0.,1.52,0.),vec3(.32,.045,.05));
 float grip=sdCyl(s-vec3(0.,1.82,0.),.035,.26);float pommel=length(s-vec3(0.,2.12,0.))-.07;
 if(min(blade,guard)<d){d=min(blade,guard);m=4.;}
 if(min(grip,pommel)<d){d=min(grip,pommel);m=5.;}
 vec3 c=p-vec3(-4.6,2.42,3.4);c.xy=rot(-.25)*c.xy;float ca=atan(c.z,c.x);float spike=c.y-.18-.16*pow(abs(cos(ca*3.5)),8.);
 float crown=max(abs(length(c.xz)-.3)-.035,max(-c.y-.02,spike));
 if(crown<d){d=crown;m=5.;}
 return d;
}
float scene(vec3 p,out float m){float d=map(p,m);float h=(p.y-hoard(p.xz))*.6;if(h<d){m=0.;return h;}return d;}
float shadow(vec3 ro,vec3 rd,float maxt){float res=1.,t=.05,m;for(int i=0;i<40+RZ;i++){float h=scene(ro+rd*t,m);res=min(res,9.*h/t);t+=clamp(h,.03,.6);if(res<.002||t>maxt)break;}return clamp(res,0.,1.);}
float occl(vec3 p,vec3 n){float o=0.,w=1.,m;for(int i=0;i<5+RZ;i++){float h=.06+.2*float(i);o+=(h-scene(p+n*h,m))*w;w*=.65;}return clamp(1.-1.4*o,0.,1.);}
// What a polished surface sees: the dim cave, broad lobes of firelight, and the gold of the hoard below.
vec3 envRefl(vec3 r,vec3 p){
 vec3 e=vec3(.05,.035,.022)*(.5+.5*smoothstep(-.2,.7,r.y))+vec3(.32,.19,.07)*smoothstep(.15,-.5,r.y);
 for(int k=0;k<2+RZ;k++){vec3 l=(k==0?FIRE_L:FIRE_R)-p;float d=length(l);l/=d;e+=vec3(1.,.55,.22)*pow(max(dot(r,l),0.),5.)*1.6/(1.+d*d*.05);}
 return e;
}
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 rd=camRay(uv,uAspect);float t=.1,m=1.;bool hit=false;
 for(int i=0;i<200+RZ;i++){float d=scene(RO+rd*t,m);if(d<.0015*t){hit=true;break;}t+=d;if(t>60.)break;}
 vec3 c=vec3(0);float near=0.,emit=0.,fire=0.,glint=0.;
 if(hit){
  vec3 p=RO+rd*t;float e=.002*t;vec3 n=vec3(0);float mm;
  for(int k=0;k<4+RZ;k++){vec3 o=k==0?vec3(1,-1,-1):k==1?vec3(-1,-1,1):k==2?vec3(-1,1,-1):vec3(1,1,1);n+=o*scene(p+o*e,mm);}n=normalize(n);
  vec3 alb;float rough=.5,metal=0.;
  if(m<.5){ // coins: each Worley cell is a coin with its own tilt
   vec2 cp=p.xz*6.5+(vec2(noise(p.xz*1.3),noise(p.xz*1.3+7.))-.5)*1.5;vec4 w=worley(cp);vec3 hc=hash32(w.zw);
   float coin=smoothstep(.5,.43,w.x)*smoothstep(.0,.06,w.y-w.x);vec3 hb=hash32(w.zw+17.);
   // Between the top coins sit coins further down the pile: same metal, other tilts, in shadow.
   vec3 tilt=mix(vec3(hb.x-.5,0.,hb.y-.5)*1.3,vec3(hc.x-.5,0.,hc.y-.5)*.9,coin);
   n=normalize(n+tilt);
   alb=mix(vec3(.62,.42,.15)*(.55+.2*hb.z),vec3(1.,.76,.36)*(.85+.25*hc.z),coin);
   float gem=step(.994,hash12(w.zw+3.1));vec3 gc=hc.z<.33?vec3(.8,.05,.1):hc.z<.66?vec3(.05,.6,.25):vec3(.1,.25,.9);
   alb=mix(alb,gc,gem*coin);metal=1.-gem;rough=.22+.25*hc.y+.2*(1.-coin);
  }else if(m<1.5){float s=fbm3(p*1.6,5);alb=vec3(.16,.13,.11)*(.45+1.1*s*s)+vec3(.03,.025,.02)*ridged(p.xy*.9+p.z*.3,3);}
  else if(m<2.5){float j=abs(fract(p.y/1.15)-.5);alb=vec3(.3,.29,.28)*(.65+.45*fbm3(p*vec3(3.,1.2,3.),4))*mix(.45,1.,smoothstep(.495,.465,j));rough=.85;}
  else if(m<3.5){alb=vec3(.35,.2,.09);metal=.7;rough=.45;}
  else if(m<4.5){alb=vec3(.75,.78,.82);metal=1.;rough=.15;}
  else{alb=vec3(1.,.72,.3);metal=1.;rough=.2;}
  vec3 V=-rd;vec3 F0=mix(vec3(.04),alb,metal);vec3 dc=alb*(1.-metal);float shin=mix(260.,8.,rough);
  vec3 lit=vec3(0),fireLit=vec3(0);
  for(int k=0;k<2+RZ;k++){vec3 lp=k==0?FIRE_L:FIRE_R;vec3 l=lp-p;float dist=length(l);l/=dist;
   float att=1./(1.+dist*dist*.055);float sh=shadow(p+n*.02,l,dist-.3);float ndl=max(dot(n,l),0.);
   vec3 h=normalize(l+V);vec3 spec=F0*pow(max(dot(n,h),0.),shin)*(shin+8.)/24.;
   fireLit+=vec3(1.,.55,.22)*4.6*att*sh*(dc*ndl+spec*ndl);}
  vec3 bl=normalize(OPEN-SPOT);vec3 axis=normalize(SPOT-OPEN);vec3 op=p-OPEN;float along=dot(op,axis);float across=length(op-axis*along);
  float cone=smoothstep(1.55,.9,across/max(along,.1)*7.)*step(0.,along);
  if(cone>0.){float sh=shadow(p+n*.02,bl,9.);float ndl=max(dot(n,bl),0.);vec3 h=normalize(bl+V);
   lit+=vec3(.85,.9,1.)*2.2*cone*sh*(dc*ndl+F0*pow(max(dot(n,h),0.),shin)*(shin+8.)/24.*ndl);}
  float ao=occl(p,n);vec3 r=reflect(rd,n);
  float hoardNear=smoothstep(13.,3.,length(p.xz-vec2(0.,4.)));
  vec3 amb=(vec3(.035,.03,.035)*(.5+.5*n.y)+vec3(.3,.17,.06)*hoardNear*(.4+.6*smoothstep(.3,-.5,n.y)))*dc*ao;
  vec3 refl=F0*envRefl(r,p)*ao*(1.-rough*.5);
  c=fireLit*(.55+.45*ao)+lit+amb+refl;
  fire=luma(fireLit)/max(luma(c),1e-4);
  glint=smoothstep(.55,1.4,luma(c))*metal;
  if(m>2.5&&m<3.5&&p.y>1.7){emit=smoothstep(1.92,1.75,p.y)*.9;c+=vec3(1.,.4,.1)*emit*.6;}
  c=mix(c,vec3(.035,.022,.014),1.-exp(-max(t-14.,0.)*.08));
  near=clamp(5.5/t,0.,1.);
 }
 c=toDisplay(aces(c*1.55));
 col=vec4(c,1.);aux=vec4(near,emit,fire,glint);
}`;

const FRAME=`
float flicker(float s){return .82+.1*sin(uTime*8.3+s)+.06*sin(uTime*13.1+s*2.)+.08*(noise(vec2(uTime*5.,s))-.5);}
vec3 flame(vec2 uv,vec2 base,float size,float seed){
 vec2 q=(uv-base)/size;q.x*=1.1;if(q.y<-.25||q.y>2.4||abs(q.x)>1.)return vec3(0);
 float t=uTime*2.2+seed;float turb=fbm(vec2(q.x*2.2,q.y*1.6-t*1.4)+seed,4);
 q.x+=(turb-.5)*.55*q.y;float w=.55*(1.-smoothstep(0.,2.1,q.y))*(.75+.45*turb);
 float d=abs(q.x)/max(w,.001);float body=smoothstep(1.,.35,d)*smoothstep(-.25,.15,q.y)*smoothstep(2.3,.9,q.y+turb*.5);
 float core=smoothstep(.6,.05,d)*smoothstep(1.1,.1,q.y);
 return vec3(1.,.38,.08)*body*1.4+vec3(1.,.85,.5)*core*body*1.2;
}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);float ma=uMasterRes.x/uMasterRes.y;
 vec3 col=C(uv);vec4 a=AL(uv,0.);
 if(L(L_EFFECTS)){
  float fl=mix(flicker(1.3),flicker(7.9),smoothstep(.4,.6,uv.x));col*=mix(1.,fl,a.b);
  float g=a.a;if(g>.01){vec2 cell=floor(uv*uMasterRes/4.);float h=hash12(cell);float tw=pow(max(sin(uTime*(1.2+h*2.5)+h*60.),0.),24.);
   vec2 f=fract(uv*uMasterRes/4.)-.5;float star=exp(-dot(f,f)*30.)+.4*exp(-abs(f.x)*14.)*exp(-abs(f.y)*3.)+.4*exp(-abs(f.y)*14.)*exp(-abs(f.x)*3.);
   col+=vec3(1.,.9,.6)*g*tw*star*1.4*step(.8,h);}
  for(int k=0;k<2+RZ;k++){vec3 fp=k==0?FIRE_L:FIRE_R;vec2 b=project(fp-vec3(0.,.42,0.),ma);float sz=projScale(fp,ma)*.55;col+=flame(uv,b,sz,float(k)*5.1)*(.9+.2*flicker(float(k)));}
  // Dragon's eyes: slit pupils that open, blink and close again in a slow cycle.
  float cyc=mod(uTime,26.),open=smoothstep(4.,6.,cyc)*smoothstep(18.,16.,cyc);float blink=1.-step(.85,fract(uTime*.23))*step(fract(uTime*.23),.9);
  for(int k=0;k<2+RZ;k++){vec3 ep=k==0?EYE_L:EYE_R;vec2 e=project(ep,ma);float s=projScale(ep,ma)*.11;vec2 d=(uv-e)*vec2(ma,1.)/s;
   float lid=open*blink;float eye=smoothstep(1.,.75,length(d*vec2(.75,1./max(lid,.02))));float pupil=smoothstep(.2,.1,abs(d.x))*eye;
   col+=(vec3(1.,.55,.1)*eye*(1.-pupil*.9)+vec3(1.,.35,.05)*exp(-length(d)*.55)*.25*lid)*lid;}
 }
 if(L(L_ATMOS)){
  vec2 o=project(OPEN,ma),s=project(SPOT,ma);vec2 ax=s-o;float len=length(ax*vec2(ma,1.));vec2 dir=normalize(ax*vec2(ma,1.));vec2 pv=(uv-o)*vec2(ma,1.);
  float along=dot(pv,dir)/len,across=dot(pv,vec2(-dir.y,dir.x));float w=.03+along*.16;
  float beam=smoothstep(w,w*.2,abs(across))*smoothstep(0.,.08,along)*smoothstep(1.15,.7,along);
  float dust=fbm(vec2(across*30.,along*6.-uTime*.08),4);
  col+=vec3(.75,.82,1.)*beam*(.06+.1*dust)*(1.-a.r*.3);
  float haze=softFog(vec2(suv.x*uAspect*1.5,suv.y*2.),.01);col+=vec3(.25,.14,.06)*haze*.035;
 }
 return col;
}`;

export default {
 id:'vault',name:'Dragon’s vault',common:COMMON,bake:BAKE,frame:FRAME,dim:.9,bloom:1.2,
 particles:[
  // Dust motes turning in the shaft of light.
  {count:120,blend:'add',code:`
P particle(float i,float t){P p;float ma=uMasterRes.x/uMasterRes.y;float h=hash11(i*.77),h2=hash11(i*4.3+1.),h3=hash11(i*9.1+3.);
 float k=fract(h+t*.008*(.5+h2));vec3 w=mix(OPEN,SPOT,.15+.8*k)+vec3((h2-.5)*1.4*k,0.,(h3-.5)*1.2*k)+vec3(sin(t*.3+h*20.)*.1,0.,cos(t*.25+h*13.)*.1);
 vec2 m=project(w,ma);p.pos=(m-uCover.xy)/uCover.zw;p.size=.8+1.4*h3;
 p.col=vec4(vec3(.9,.93,1.),(.25+.5*h2)*smoothstep(0.,.1,k)*smoothstep(1.,.85,k));p.vel=vec2(0);p.depth=.4;p.rot=0.;p.kind=0.;return p;}`},
  // Coins falling onto the hoards, spinning, with a glint as they land.
  {count:26,blend:'alpha',code:`
P particle(float i,float t){P p;float h=hash11(i*1.93),h2=hash11(i*5.1+2.),cyc=floor(t*.16+h);
 float life=fract(t*.16+h);float side=hash11(i+cyc*3.3)<.5?-1.:1.;float x=.5+side*(.2+.25*hash11(i*7.+cyc));
 float land=.3+.1*exp(-pow((abs(x-.5)-.36)/.1,2.));float y=mix(1.1,land,min(life*1.7,1.));
 p.pos=vec2(x,y);p.size=3.5+2.5*h2;float vis=step(life*1.7,1.);
 p.col=vec4(1.,.78,.35,vis*.95);p.vel=vec2(0);p.depth=.5;p.rot=t*(5.+4.*h)+h*6.;p.kind=3.;return p;}`},
  {count:26,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*1.93),cyc=floor(t*.16+h);
 float life=fract(t*.16+h);float side=hash11(i+cyc*3.3)<.5?-1.:1.;float x=.5+side*(.2+.25*hash11(i*7.+cyc));
 float land=.3+.1*exp(-pow((abs(x-.5)-.36)/.1,2.));float k=(life*1.7-1.)/.12;
 p.pos=vec2(x,land);p.size=9.;p.col=vec4(1.,.85,.5,step(0.,k)*smoothstep(1.,0.,k)*.9);p.vel=vec2(0);p.depth=.5;p.rot=0.;p.kind=4.;return p;}`}
 ]
};
