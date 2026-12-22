// Sakura shrine: a mountain lake at dusk. A vermilion torii stands in the water, misty ranges fade toward a
// sunset glow, the moon rises, and cherry branches frame the corner. Baked once (raymarched mountains and
// torii with true mirrored reflections); every frame adds rippling water, moon glitter, drifting mist,
// floating lanterns, falling petals and fireflies.
const COMMON=`
const vec3 RO=vec3(0.,6.5,0.);
const vec3 TORII=vec3(-33.,0.,82.);
const vec2 MOON=vec2(.77,.87);
vec3 camBasis(out vec3 u,out vec3 v){vec3 w=normalize(vec3(0.,.075,1.));u=normalize(cross(vec3(0,1,0),w));v=cross(w,u);return w;}
float widen(float aspect){return mix(1.,1.75,smoothstep(1.,.5,aspect));}
vec3 camRay(vec2 uv,float aspect){vec3 u,v,w=camBasis(u,v);vec2 p=(uv*2.-1.)*vec2(aspect,1.)*widen(aspect);return normalize(p.x*u+p.y*v+1.85*w);}
vec2 project(vec3 x,float aspect){vec3 u,v,w=camBasis(u,v);vec3 q=x-RO;float z=dot(q,w);vec2 p=1.85*vec2(dot(q,u),dot(q,v))/z;return p/(vec2(aspect,1.)*widen(aspect))*.5+.5;}
/** Screen-space moon position in master uv, kept clear of the centre on narrow screens. */
vec2 moonAt(float aspect){return vec2(mix(.62,MOON.x,smoothstep(.6,1.4,aspect)),MOON.y);}
`;

const BAKE=`
float mtn(vec2 x,int oct){
 vec2 p=x*.00055;float a=0.,b=1.;vec2 d=vec2(0);
 for(int i=0;i<oct+RZ;i++){vec3 n=noised(p+vec2(3.7,1.3));d+=n.yz;a+=b*n.x/(1.+dot(d,d));b*=.5;p=ROT2*p*2.;}
 return (1250.*a-300.)*smoothstep(700.,2600.,x.y)-40.;
}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdCyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float torii(vec3 p,out float black){
 p-=TORII;float c=cos(.22),s=sin(.22);p.xz=mat2(c,-s,s,c)*p.xz;
 vec3 q=p;q.x=abs(q.x)-6.+q.y*.035;float pil=sdCyl(q-vec3(0.,7.5,0.),.72-q.y*.012,7.5);
 float base=sdCyl(q-vec3(0.,.6,0.),.95,.9);
 float nuki=sdBox(p-vec3(0.,11.9,0.),vec3(8.3,.42,.34));
 vec3 k=p;k.y-=14.75+.011*k.x*k.x;float kas=sdBox(k,vec3(10.2,.5,.78))-.05;
 vec3 sh=p;sh.y-=13.9+.006*sh.x*sh.x;float shi=sdBox(sh,vec3(9.2,.42,.55));
 float gak=sdBox(p-vec3(0.,12.9,0.),vec3(.45,.6,.22));
 float d=min(min(pil,nuki),min(shi,gak));float top=min(kas,base);
 black=step(top,d);return min(d,top);
}
vec3 skyCol(vec3 rd,vec2 uv){
 float y=rd.y;float sunset=exp(-max(y,0.)*7.)*(.55+.45*smoothstep(.6,-.4,rd.x));
 vec3 c=mix(vec3(.05,.055,.13),vec3(.27,.2,.38),exp(-max(y,0.)*4.));
 c=mix(c,vec3(1.,.55,.36),sunset*.85);c+=vec3(1.,.4,.25)*pow(max(dot(rd,normalize(vec3(-.85,.02,.5))),0.),24.)*.5;
 return c;
}
vec3 starsAndMoon(vec3 rd,vec2 uv,float aspect,out float emit){
 emit=0.;vec2 p=uv*vec2(aspect,1.)*420.;vec2 id=floor(p),f=fract(p)-.5;float h=hash12(id);
 vec3 c=vec3(0);float s=step(.985,h)*smoothstep(.1,.0,length(f-(hash22(id)-.5)*.7))*smoothstep(.55,.95,uv.y);
 c+=vec3(.9,.92,1.)*s*(.4+.6*hash12(id+3.));
 vec2 mu=moonAt(aspect);vec2 dm=(uv-mu)*vec2(aspect,1.);float r=length(dm),R=.048;
 float disc=smoothstep(R,R-.0025,r);vec3 mn=vec3(1.,.97,.9)*(.82+.18*fbm(dm*60.,5))*(1.-.25*smoothstep(R*.5,R,r));
 c=mix(c,mn*1.1,disc);emit=disc;
 c+=vec3(.9,.85,1.)*exp(-r*14.)*.22+vec3(.7,.7,.9)*exp(-r*4.)*.08;
 return c;
}
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 rd=camRay(uv,uAspect);float tw=rd.y<0.?-RO.y/rd.y:1e9;
 vec3 ro=RO;float near=0.,water=0.,sky=0.,emit=0.;vec3 c;
 float atten=1.;
 for(int pass=0;pass<2+RZ;pass++){
  float t=.5,id=0.,black=0.;float tmax=min(tw,22000.);
  for(int i=0;i<300;i++){vec3 p=ro+rd*t;float dt=torii(p,black);float dm=p.y-mtn(p.xz,4);float d=min(dt,dm*.6);
   if(dt<.004*t){id=2.;break;}if(dm<.0012*t){id=1.;break;}if(t>tmax)break;t+=max(d,.01);}
  if(id>0.){
   vec3 p=ro+rd*t;vec3 n;
   vec3 sun=normalize(vec3(-.85,.18,.5)),moon=normalize(vec3(.5,.55,.65));
   if(id==2.){float e=.01;float b2;n=vec3(0);for(int k=0;k<4+RZ;k++){vec3 o=k==0?vec3(1,-1,-1):k==1?vec3(-1,-1,1):k==2?vec3(-1,1,-1):vec3(1,1,1);n+=o*torii(p+o*e,b2);}n=normalize(n);
    vec3 alb=black>.5?vec3(.03,.025,.025):vec3(.62,.1,.045);
    c=alb*(vec3(.2,.17,.3)*(.5+.5*n.y)+vec3(1.,.55,.35)*max(dot(n,sun),0.)*.9+vec3(.5,.55,.8)*max(dot(n,moon),0.)*.35);
    c+=vec3(1.,.5,.3)*pow(1.-max(dot(n,-rd),0.),4.)*.12;
    if(pass==0)near=clamp(24./t,0.,1.);
   }else{
    float e=.0015*t;float hh[4];for(int k=0;k<4+RZ;k++){vec2 o=k==0?vec2(-e,0):k==1?vec2(e,0):k==2?vec2(0,-e):vec2(0,e);hh[k]=mtn(p.xz+o,11);}n=normalize(vec3(hh[0]-hh[1],2.*e,hh[2]-hh[3]));
    vec3 alb=mix(vec3(.045,.05,.065),vec3(.07,.075,.07),fbm(p.xz*.003,4));
    alb=mix(alb,vec3(.55,.55,.62),smoothstep(.72,.9,n.y)*smoothstep(380.,620.,p.y));
    c=alb*(vec3(.2,.2,.34)*(.45+.55*n.y)+vec3(1.,.55,.38)*pow(max(dot(n,sun),0.),1.5)*.45);
    float fog=1.-exp(-t*.00042);c=mix(c,mix(skyCol(normalize(vec3(rd.x,.01,rd.z)),uv),vec3(.3,.27,.42),.55),fog);
    float mist=exp(-max(p.y+40.,0.)*.012)*.75;c=mix(c,vec3(.6,.45,.55),mist*smoothstep(800.,2500.,t));
    if(pass==0)near=clamp(30./t,0.,1.)*.4;
   }
  }else if(pass==0&&tw<1e8){/* water: reflect below */}
  else{float e2;c=skyCol(rd,uv);if(pass==0){c+=starsAndMoon(rd,uv,uAspect,e2);emit=e2;sky=1.;}else{float hz=project(RO+vec3(0.,0.,1e5),uAspect).y;c+=starsAndMoon(rd,vec2(uv.x,2.*hz-uv.y),uAspect,e2)*.7;}}
  if(pass==0){
   if(id==0.&&tw<1e8){water=1.;ro=RO+rd*tw;rd=reflect(rd,vec3(0,1,0));near=clamp(18./tw,0.,1.);tw=1e9;continue;}
   break;
  }
  if(pass==1){
   float F=.04+.96*pow(1.-max(-reflect(rd,vec3(0,1,0)).y,0.),5.);
   vec3 deep=vec3(.03,.035,.07);c=mix(deep,c,.55+.4*F);
   float mist=exp(-length(ro.xz)*.0016);c=mix(c,vec3(.45,.34,.45),(1.-mist)*.35);
  }
 }
 col=vec4(toDisplay(aces(toLinear(c)*1.25)),1.);aux=vec4(near,emit,water,sky);
}`;

// Cherry branches framing the top-right corner, painted as a second bake layer in screen space.
const BRANCH=`
float segD(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
vec2 bez(vec2 a,vec2 b,vec2 c,float t){return mix(mix(a,b,t),mix(b,c,t),t);}
`;

const BAKE_WITH_BRANCH=BAKE.replace('void bake(vec2 uv,out vec4 col,out vec4 aux){','void bakeScene(vec2 uv,out vec4 col,out vec4 aux){')+BRANCH+`
void bake(vec2 uv,out vec4 col,out vec4 aux){
 bakeScene(uv,col,aux);
 float ar=uAspect;vec2 p=vec2((uv.x-1.)*ar+1.,uv.y);
 if(p.x<.5||p.y<.58)return;
 // Branches: dark wood. Each is a curve from off-screen into the frame.
 const vec2 B[12]=vec2[12](vec2(1.08,.99),vec2(.9,.93),vec2(.66,.84), vec2(.93,.94),vec2(.86,.8),vec2(.8,.72), vec2(.78,.88),vec2(.7,.92),vec2(.58,.95), vec2(1.06,.82),vec2(.99,.76),vec2(.94,.66));
 const float W[4]=float[4](.011,.0065,.005,.007);
 float wood=1e3,bloom=-1.;vec2 mn=vec2(0);
 for(int b=0;b<4+RZ;b++){vec2 a=B[b*3],m=B[b*3+1],c=B[b*3+2];vec2 prev=a;
  for(int k=1;k<=14+RZ;k++){float t=float(k)/14.;vec2 q=bez(a,m,c,t);float d=segD(p,prev,q)-W[b]*(1.-t*.65)*(1.+.25*noise(p*80.));wood=min(wood,d);prev=q;
   vec2 jitter=(hash22(vec2(float(b),float(k)))-.5)*.05;float r=(.013+.016*hash12(vec2(float(k),float(b)+9.)))*(1.-t*.3);
   float cl=1.-length(p-q-jitter-vec2(0.,-.012))/r;if(cl>bloom){bloom=cl;mn=q+jitter;}}}
 float edge=fbm(p*55.,4);bloom=bloom+.35*(edge-.5)*step(-.3,bloom);
 float bm=smoothstep(.0,.06,bloom);float wm=smoothstep(.0015,-.0005,wood);
 vec4 wc=worley(p*230.);float petal=smoothstep(.6,.1,wc.x);float gap=smoothstep(.0,.12,wc.y-wc.x);
 vec3 pink=mix(vec3(.42,.2,.3),vec3(.98,.74,.82),.35+.65*smoothstep(-.02,.1,bloom)*(.6+.4*petal));
 vec2 lightDir=normalize(vec2(-.6,.8));float lit=dot(normalize(p-mn+1e-4),lightDir)*.5+.5;
 pink*=(.55+.6*lit)*(.7+.3*gap);pink+=vec3(1.,.55,.4)*.12*smoothstep(.4,1.,1.-lit);
 vec3 c=col.rgb;c=mix(c,vec3(.035,.025,.03),wm);c=mix(c,toDisplay(toLinear(pink)*.8),bm);
 col=vec4(c,1.);aux=mix(aux,vec4(1.,0.,0.,0.),max(bm,wm));
}`;

const FRAME=`
vec2 waveN(vec2 w){vec2 e=vec2(.6,0.);float t=uTime;
 float h0=fbm(w+vec2(t*.35,t*.12),4),hx=fbm(w+e+vec2(t*.35,t*.12),4),hy=fbm(w+e.yx+vec2(t*.35,t*.12),4);
 return vec2(hx-h0,hy-h0);}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);float ma=uMasterRes.x/uMasterRes.y;
 vec4 a=AL(uv,0.);float water=AL(uv,1.).b*(1.-step(.5,a.r)*step(.99,a.r));
 float horizon=project(RO+vec3(0.,0.,1e5),ma).y;
 if(L(L_SURFACE)&&water>.01){
  float depth=max(horizon-uv.y,.002);vec2 w=vec2((uv.x-.5)*ma/depth,1./depth)*vec2(.9,.55);
  vec2 n=waveN(w*1.2);uv+=vec2(n.x*.6,n.y)*.022*depth*water;
 }
 vec3 col=C(uv);a=AL(uv,0.);
 if(L(L_EFFECTS)){
  vec2 mu=moonAt(ma);
  if(water>.01){
   float depth=max(horizon-uv.y,.002);float path=exp(-pow((uv.x-mu.x)*ma/(.03+depth*.9),2.));
   vec2 g=vec2(uv.x*ma*90.,uv.y*1600./(depth*8.+.3));vec2 id=floor(g);float h=hash12(id);vec2 fg=fract(g)-.5;
   float tw=smoothstep(.8,1.,sin(uTime*(2.+h*5.)+h*40.))*step(.9,h)*smoothstep(.5,0.,abs(fg.y))*smoothstep(.5,.1,abs(fg.x));
   col+=vec3(.9,.9,1.)*path*tw*.55*water+vec3(.6,.6,.8)*path*.05*water;
  }
  if(a.a>.5&&uv.y>.55){float star=smoothstep(.06,.2,luma(col)-luma(CL(uv,3.)))*(1.-a.g);float h=hash12(floor(uv*uMasterRes/3.));col*=1.+star*.45*sin(uTime*(1.5+h*3.)+h*30.);}
 }
 if(L(L_ATMOS)){
  float band=smoothstep(.08,0.,abs(uv.y-horizon+.015));
  float mist=softFog(vec2(suv.x*uAspect*1.6,suv.y*9.),.01);
  col=mix(col,vec3(.62,.48,.58),smoothstep(.4,.8,mist)*band*.4);
  float low=softFog(vec2(suv.x*uAspect*2.4,suv.y*5.)+vec2(uTime*.01,0.),.006)*smoothstep(.3,0.,suv.y)*water;
  col=mix(col,vec3(.36,.3,.42),low*.22);
 }
 return col;
}`;

export default {
 id:'shrine',name:'Sakura shrine',common:COMMON,bake:BAKE_WITH_BRANCH,frame:FRAME,dim:.95,bloom:1.1,
 particles:[
  // Floating lanterns on the lake, drifting slowly, with their reflections.
  {count:18,blend:'add',code:`
P particle(float i,float t){P p;float ma=uMasterRes.x/uMasterRes.y;
 float h=hash11(i*3.71),h2=hash11(i*8.13+2.);float side=h<.5?-1.:1.;
 vec3 x=vec3(side*(14.+70.*hash11(i*1.9))+sin(t*.03+h*9.)*3.+t*.25*(h2-.5),.35,40.+260.*h2);
 vec2 m=project(x,ma);p.pos=(m-uCover.xy)/uCover.zw;float z=x.z;
 float fl=.85+.15*sin(t*(3.+h*4.)+h*20.);
 p.size=max(1.2,260./z)*(1.+mod(i,2.)*0.);p.col=vec4(1.,.62,.3,.95*fl);p.vel=vec2(0);p.depth=clamp(20./z,0.,1.);p.rot=0.;p.kind=0.;return p;}`},
  {count:18,blend:'add',code:`
P particle(float i,float t){P p;float ma=uMasterRes.x/uMasterRes.y;
 float h=hash11(i*3.71),h2=hash11(i*8.13+2.);float side=h<.5?-1.:1.;
 vec3 x=vec3(side*(14.+70.*hash11(i*1.9))+sin(t*.03+h*9.)*3.+t*.25*(h2-.5),.35,40.+260.*h2);
 vec2 m=project(x-vec3(0.,1.4,0.),ma);p.pos=(m-uCover.xy)/uCover.zw;float z=x.z;
 p.size=max(1.,170./z);p.col=vec4(1.,.55,.28,.35*(.8+.2*sin(t*2.3+h*11.)));p.vel=vec2(0.,-max(.004,1.1/z))*.6;p.depth=clamp(20./z,0.,1.);p.rot=0.;p.kind=1.;return p;}`},
  // Cherry petals drifting down on the breeze.
  {count:70,blend:'alpha',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*.913),h2=hash11(i*5.3+1.),h3=hash11(i*7.7+4.);
 float y=fract(-t*(.025+.02*h2)+h);float x=fract(h3+t*(.012+.01*h)+sin(t*.6+h*12.)*.025-.2*(1.-y));
 p.pos=vec2(x*1.2-.1,y*1.15-.05);p.size=(2.2+2.8*h2)*(1.+uQuality*.1);
 p.col=vec4(mix(vec3(.98,.72,.8),vec3(1.,.86,.9),h),.85*smoothstep(0.,.06,y)*smoothstep(1.,.92,y));
 p.vel=vec2(0);p.depth=.5+.5*h2;p.rot=t*(1.+2.*h)+h*6.;p.kind=2.;return p;}`},
  {count:26,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*4.31),h2=hash11(i*2.7+7.);
 p.pos=vec2(fract(h+sin(t*.13+h*20.)*.04),.04+.22*h2+sin(t*.4+h*15.)*.02);
 float bl=smoothstep(.2,1.,sin(t*(.8+h)+h*40.));p.size=1.6+1.4*h2;p.col=vec4(.85,1.,.55,bl*.8);
 p.vel=vec2(0);p.depth=.85;p.rot=0.;p.kind=0.;return p;}`}
 ]
};
