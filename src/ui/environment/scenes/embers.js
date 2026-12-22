// Ember wastes: a raymarched lava plain at night. Cracked basalt crust plates, molten channels and basalt spires
// lead to a distant stratovolcano. Baked once; every frame adds flowing lava, an ash plume from the crater,
// heat haze, glowing embers, lava bombs and falling ash.
const COMMON=`
const vec3 RO=vec3(0.,58.,0.);
const vec3 CRATER=vec3(2050.,1330.,5900.);
vec3 camBasis(out vec3 u,out vec3 v){vec3 w=normalize(vec3(0.,-.035,1.));u=normalize(cross(vec3(0,1,0),w));v=cross(w,u);return w;}
float widen(float aspect){return mix(1.,1.7,smoothstep(1.,.5,aspect));}
vec3 camRay(vec2 uv,float aspect){vec3 u,v,w=camBasis(u,v);vec2 p=(uv*2.-1.)*vec2(aspect,1.)*widen(aspect);return normalize(p.x*u+p.y*v+1.75*w);}
/** World point to master uv (same camera as the bake). */
vec2 project(vec3 x,float aspect){vec3 u,v,w=camBasis(u,v);vec3 q=x-RO;float z=dot(q,w);vec2 p=1.75*vec2(dot(q,u),dot(q,v))/z;return p/(vec2(aspect,1.)*widen(aspect))*.5+.5;}
`;

const BAKE=`
const vec4 SPIRES[5]=vec4[5](vec4(-260.,760.,70.,235.),vec4(-150.,1350.,95.,300.),vec4(-980.,2100.,120.,260.),vec4(420.,1800.,60.,170.),vec4(-560.,1150.,45.,120.));
float volcano(vec2 x,int oct){vec2 d=x-CRATER.xz;float r=length(d);if(r>3400.)return 0.;float a=atan(d.y,d.x);
 float cone=1600.*pow(max(0.,1.-r/3400.),1.3);
 cone+=170.*(ridged(vec2(a*4.,r*.003),oct)-.5)*smoothstep(3400.,500.,r);
 cone-=300.*smoothstep(330.,140.,r);return cone;}
float spires(vec2 x,int oct){float s=0.;for(int i=0;i<5;i++){vec4 S=SPIRES[i];vec2 d=x-S.xy;if(dot(d,d)>S.z*S.z*2.6)continue;float r=length(d)/S.z;
 float n=fbm(x*.03+float(i)*7.,oct);s=max(s,S.w*pow(max(0.,1.-r*(.7+.6*n)),.5));}return s;}
float channel(vec2 x){return abs(fbm(x*.0021+3.,4)-.5);}
float plainLo(vec2 x){return 3.*fbm(x*.012,3)-3.*smoothstep(.05,0.,channel(x));}
vec2 warp(vec2 x){return x*.03+(vec2(fbm(x*.008,3),fbm(x*.008+5.2,3))-.5)*2.2;}
float plain(vec2 x){vec4 w=worley(warp(x));float crack=smoothstep(0.,.2,w.y-w.x);float plate=hash12(w.zw);
 return crack*(1.+1.3*plate)+3.*fbm(x*.012,5)+.5*fbm(x*.15,3)-3.*smoothstep(.05,0.,channel(x));}
float Hlo(vec2 x){return plainLo(x)+volcano(x,3)+spires(x,3);}
float H(vec2 x){return plain(x)+volcano(x,6)+spires(x,6);}
vec2 lava(vec2 x){vec4 w=worley(warp(x));float crack=(1.-smoothstep(0.,.035+.05*noise(x*.05),w.y-w.x))*smoothstep(.42,.68,fbm(x*.017,3));
 float ch=smoothstep(.032,.0,channel(x));
 vec2 d=x-CRATER.xz;float r=length(d),a=atan(d.y,d.x);
 float streams=smoothstep(.82,.95,ridged(vec2(a*6.,r*.0016),3))*smoothstep(2400.,300.,r)*smoothstep(150.,320.,r);
 float crater=smoothstep(300.,160.,r);
 return vec2(clamp(max(crack*.8*smoothstep(1300.,150.,length(x-RO.xz)),ch),0.,1.),clamp(max(streams,crater),0.,1.));}
// Spire walls are nearly vertical, so rays take short steps inside a spire's footprint instead of stepping through it.
float spireZone(vec2 x){float z=0.;for(int i=0;i<5;i++){vec4 S=SPIRES[i];vec2 d=x-S.xy;z=max(z,step(dot(d,d),S.z*S.z*2.8));}return z;}
float march(vec3 ro,vec3 rd,float tmax){float t=2.;for(int i=0;i<360+RZ;i++){vec3 p=ro+rd*t;float h=p.y-Hlo(p.xz);if(abs(h)<.0015*t||t>tmax)break;t+=max(mix(.55,.1,spireZone(p.xz)*step(p.y,330.))*h,.001*t);}return t;}
vec3 sky(vec3 rd){float y=max(rd.y,0.);return mix(vec3(.3,.1,.05),vec3(.03,.022,.026),pow(y,.35));}
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 rd=camRay(uv,uAspect);float tmax=24000.;float t=march(RO,rd,tmax);
 vec3 c;float near=0.,glow=0.,sk=0.;
 if(t>tmax){c=sky(rd);sk=1.;}
 else{
  vec3 p=RO+rd*t;float e=.0015*t+.03;
  float hh[4];for(int k=0;k<4+RZ;k++){vec2 o=k==0?vec2(-e,0):k==1?vec2(e,0):k==2?vec2(0,-e):vec2(0,e);hh[k]=H(p.xz+o);}
  vec3 n=normalize(vec3(hh[0]-hh[1],2.*e,hh[2]-hh[3]));
  vec2 lvv=lava(p.xz);float lv=max(lvv.x*smoothstep(.8,.95,n.y)*smoothstep(28.,8.,p.y),lvv.y);
  vec4 w=worley(warp(p.xz));float edge=1.-smoothstep(0.,.3,w.y-w.x);
  float wide=smoothstep(.12,.0,channel(p.xz));
  vec3 alb=vec3(.05,.043,.041)*(.65+.7*fbm(p.xz*.09,4));
  vec3 hot=vec3(1.,.3,.05);
  vec3 lin=vec3(.13,.07,.065)*(.4+.6*n.y)+hot*(.3*edge*smoothstep(1400.,100.,t)+.6*wide*wide+.06)*(.55+.45*(1.-n.y));
  float spec=pow(max(dot(reflect(rd,n),normalize(vec3(-.3,.25,-1.))),0.),18.)*.5;
  c=alb*lin*2.4+vec3(.5,.35,.3)*spec*alb*4.;
  float heat=lv*(.7+.3*fbm(p.xz*.05,3));
  vec3 lavaCol=mix(vec3(.5,.06,.01),vec3(1.,.46,.11),heat*heat*heat)*(.6+.5*heat);
  float lm=smoothstep(.25,.75,lv);c=mix(c,lavaCol,lm);glow=lm*heat;
  float fog=1.-exp(-t*.0001);c=mix(c,vec3(.17,.07,.05),clamp(fog,0.,.9));
  c+=lavaCol*glow*fog*.3;
  near=pow(clamp(320./t,0.,1.),.7);
 }
 c=toDisplay(aces(toLinear(c)*1.5));
 col=vec4(c,1.);aux=vec4(near,glow,0.,sk);
}`;

const FRAME=`
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);float ma=uMasterRes.x/uMasterRes.y;
 vec4 blur=AL(uv,4.5);
 if(L(L_ATMOS)){float haze=blur.g*1.6*(1.-blur.a)+smoothstep(.35,0.,uv.y)*.25;
  uv+=(vec2(noise(uv*vec2(80.,40.)+vec2(0.,-uTime*1.5)),noise(uv*vec2(80.,40.)+vec2(9.,-uTime*1.3)))-.5)*.0024*min(haze,1.);}
 vec4 a=AL(uv,.5);vec3 col=C(uv);
 if(L(L_SURFACE)&&a.g>.02){
  float persp=.2+.8*a.r;vec2 S=vec2(50.,110.)/persp;
  float j=noise(uv*6.),tt=uTime/6.+j,p0=fract(tt),p1=fract(tt+.5);vec2 vel=vec2(.0006,-.0022)*persp;
  float f=mix(fbm((uv-vel*(p1-.5)*6.)*S+4.1,4),fbm((uv-vel*(p0-.5)*6.)*S,4),1.-abs(1.-2.*p0));
  col*=mix(1.,.3+1.05*smoothstep(.32,.72,f),a.g);
 }
 if(L(L_EFFECTS)){
  float pulse=.5+.5*sin(uTime*.55+fbm(uv*4.+uTime*.04,3)*6.);
  col+=vec3(1.,.32,.07)*blur.g*(.06+.08*pulse);
  vec2 cu=project(CRATER,ma);float cd=length((uv-cu)*vec2(ma,1.));
  col+=vec3(1.,.4,.1)*exp(-cd*28.)*(.18+.1*sin(uTime*1.7)+.06*sin(uTime*5.1));
 }
 if(L(L_ATMOS)){
  vec2 cu=project(CRATER,ma);vec2 d=(uv-cu)*vec2(ma,1.);float dy=d.y;
  if(dy>-.01){
   float bend=pow(max(dy,0.),1.4)*.55,w=.028+dy*.5;float x=(d.x-bend)/w;
   float dens=fbm(vec2(x*.9+uTime*.02,dy*5.-uTime*.11),5);
   float shape=smoothstep(1.,.15,abs(x))*smoothstep(-.01,.03,dy)*smoothstep(.75,.25,dy+abs(x)*.05);
   float plume=smoothstep(.32,.7,dens)*shape;
   vec3 smoke=mix(vec3(.15,.11,.1),vec3(.7,.26,.09),exp(-dy*10.)*.9)*(.65+.6*dens);
   col=mix(col,smoke,plume*.9);
  }
  float hy=max(suv.y-.4,0.);vec2 q=vec2((suv.x-.5)*uAspect/(hy+.2),1./(hy+.2))*.5+vec2(uTime*.02,0.);
  // Ash cloud deck seen from below: density difference toward the horizon gives lit undersides and dark tops,
  // lit orange by the lava field near the horizon and by the crater beneath it.
  float cw=fbm(q*.7,4),cd=fbm(q+cw*1.3,6),cd2=fbm(q+vec2(0.,.22)+cw*1.3,6);
  float cov=smoothstep(.36,.7,cd);float edge=clamp((cd-cd2)*3.5+.5,0.,1.);
  float crater=exp(-length((uv-cu)*vec2(ma,1.)*vec2(1.,1.6))*3.5);
  float under=exp(-hy*2.)*.6+.12+crater*.9;
  vec3 cc=vec3(.1,.065,.06)*(.5+1.1*smoothstep(.35,.9,cd))+vec3(.95,.34,.1)*under*(.25+.9*edge)*(.5+.5*cov);
  cc+=vec3(.06,.05,.055)*(1.-edge)*smoothstep(.55,.9,cd);
  col*=1.-.4*a.a*(1.-cov);col=mix(col,cc,cov*a.a*.95);
  col+=vec3(.5,.16,.05)*crater*a.a*.08*(1.-cov);
  float ash=softFog(vec2(suv.x*uAspect*1.4,suv.y*2.2)+vec2(uTime*.006,0.),.0);
  col=mix(col,vec3(.09,.05,.045)+vec3(.25,.07,.03)*(1.-suv.y),smoothstep(.45,.85,ash)*a.a*.55);
 }
 return col;
}`;

export default {
 id:'embers',name:'Ember wastes',common:COMMON,bake:BAKE,frame:FRAME,dim:.9,bloom:1.25,
 particles:[
  {count:260,blend:'add',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*.731),h2=hash11(i*3.17+1.),h3=hash11(i*9.13+5.);
 float life=fract(t*(.06+.09*h2)+h);vec2 start=vec2(h*1.2-.1,.0+.32*h3*h3);
 p.pos=start+vec2(sin(t*.9+h*20.)*.02+life*.06,life*(.25+.35*h2));
 float fl=.55+.45*sin(t*(8.+h*7.)+h*30.);
 p.size=(.8+2.4*h3*h3)*(1.+uQuality*.12);
 p.col=vec4(1.,.4+.3*h2,.08,smoothstep(0.,.08,life)*smoothstep(1.,.5,life)*fl);
 p.vel=vec2(.002,.012)*(.5+h2);p.depth=.4+.6*(1.-h3);p.rot=0.;p.kind=1.;return p;}`},
  // Lava bombs thrown from the crater.
  {count:40,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*2.31),h2=hash11(i*6.7+3.),cyc=floor(t*.22+h);
 float life=fract(t*.22+h);vec2 cu=project(CRATER,uMasterRes.x/uMasterRes.y);
 vec2 base=(cu-uCover.xy)/uCover.zw;float vx=(hash11(i+cyc*3.7)-.5)*.12,vy=.09+.08*hash11(i*5.+cyc);
 float tt=life*1.6;p.pos=base+vec2(vx*tt,vy*tt-.16*tt*tt);
 p.size=1.1+1.2*h2;p.col=vec4(1.,.55,.18,smoothstep(1.,.6,life)*step(.4,hash11(i*9.+cyc)));
 p.vel=vec2(vx,vy-.32*tt)*.05;p.depth=.05;p.rot=0.;p.kind=1.;return p;}`},
  {count:150,blend:'alpha',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*1.31),h2=hash11(i*5.71+2.),h3=hash11(i*2.9+4.);
 float y=fract(-t*(.014+.02*h2)+h);p.pos=vec2(fract(h3+sin(t*.2+h*9.)*.03+t*.008),y*1.1-.05);
 p.size=.7+1.4*h2;p.col=vec4(vec3(.13,.11,.11),.6*smoothstep(0.,.1,y)*smoothstep(1.,.9,y));
 p.vel=vec2(0);p.depth=h2;p.rot=0.;p.kind=0.;return p;}`}
 ]
};
