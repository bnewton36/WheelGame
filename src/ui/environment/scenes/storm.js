// Thunder peaks: a raymarched, eroded mountain range under a storm. Baked once (terrain, snow, soft shadows,
// aerial fog); every frame adds rolling clouds, branching lightning that lights the clouds and snow, rain and valley fog.
const COMMON=`
float terrain(vec2 x,int oct){
 vec2 p=x*.00028;float a=0.,b=1.;vec2 d=vec2(0);
 for(int i=0;i<oct+RZ;i++){vec3 n=noised(p);d+=n.yz;a+=b*n.x/(1.+dot(d,d));b*=.5;p=ROT2*p*2.;}
 return 3200.*a-1300.;
}
vec3 camPos(){vec3 ro=vec3(1650.,0.,-5200.);return ro;}
vec3 camRay(vec2 uv,float aspect,vec3 ro,vec3 ta){
 vec2 p=(uv*2.-1.)*vec2(aspect,1.);p*=mix(1.,1.7,smoothstep(1.,.5,aspect));
 vec3 w=normalize(ta-ro),u=normalize(cross(vec3(0,1,0),w)),v=cross(w,u);return normalize(p.x*u+p.y*v+1.9*w);
}
`;

const BAKE=`
const vec3 SUN=normalize(vec3(-.55,.32,.75));
float march(vec3 ro,vec3 rd,float tmax){
 float t=10.;for(int i=0;i<420;i++){vec3 p=ro+rd*t;float h=p.y-terrain(p.xz,7);if(abs(h)<.0009*t||t>tmax)break;t+=.42*h;}return t;
}
float shadow(vec3 ro,vec3 rd){float res=1.,t=20.;for(int i=0;i<70;i++){vec3 p=ro+rd*t;float h=p.y-terrain(p.xz,6);res=min(res,10.*h/t);t+=clamp(h,25.,500.);if(res<.001||p.y>2600.)break;}return clamp(res,0.,1.);}
vec3 normal(vec3 p,float t){float e=.0012*t;float h[4];for(int k=0;k<4+RZ;k++){vec2 o=k==0?vec2(-e,0):k==1?vec2(e,0):k==2?vec2(0,-e):vec2(0,e);h[k]=terrain(p.xz+o,13);}return normalize(vec3(h[0]-h[1],2.*e,h[2]-h[3]));}
vec3 skyCol(vec3 rd){
 float y=max(rd.y,0.);vec3 c=mix(vec3(.17,.18,.2),vec3(.035,.04,.052),pow(y,.45));
 c+=vec3(.26,.2,.17)*pow(max(dot(rd,SUN),0.),6.)*exp(-y*9.)*.35;return c;
}
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 ro=camPos();ro.y=terrain(ro.xz,6)+1250.;vec3 ta=ro+vec3(-90.,-55.,1000.);
 vec3 rd=camRay(uv,uAspect,ro,ta);float tmax=60000.;float t=march(ro,rd,tmax);
 vec3 c;float near=0.,snow=0.,sky=0.;
 if(t>tmax){c=skyCol(rd);sky=1.;}
 else{
  vec3 p=ro+rd*t,n=normal(p,t);
  float rough=fbm(p.xz*.004,4);
  vec3 rock=mix(vec3(.075,.078,.085),vec3(.15,.14,.13),rough);rock*=.85+.3*fbm(vec2(p.y*.02,p.x*.002),3);
  snow=smoothstep(.5,.74,n.y+.1*rough)*smoothstep(150.,650.,p.y+380.*fbm(p.xz*.0013,3));
  vec3 alb=mix(rock,vec3(.78,.82,.9),snow);
  float dif=max(dot(n,SUN),0.),sh=dif>0.?shadow(p+n*4.,SUN):0.;
  float occ=clamp(.35+.65*(p.y+900.)/3000.,0.,1.)*(.6+.4*n.y);
  vec3 lin=vec3(.36,.39,.46)*(.55+.45*n.y)*occ+vec3(.92,.84,.78)*dif*sh*.95+vec3(.14,.12,.12)*max(dot(n,normalize(-SUN*vec3(1,0,1))),0.)*occ;
  c=alb*lin*.75;
  float fog=1.-exp(-t*.000055)*(.55+.45*smoothstep(-500.,600.,p.y));
  c=mix(c,skyCol(normalize(vec3(rd.x,.02,rd.z)))*1.05,clamp(fog,0.,1.));
  near=clamp(1400./t,0.,1.);
 }
 c=toDisplay(aces(c*1.35));
 col=vec4(c,1.);aux=vec4(near,0.,snow,sky);
}`;

const FRAME=`
uniform vec4 uBolt;uniform float uFlash;
float jag(float y,float s){float x=0.,a=.5,f=5.;for(int i=0;i<6;i++){float q=y*f+s*13.7*float(i+1),i0=floor(q);x+=a*(mix(hash11(i0+s),hash11(i0+1.+s),q-i0)-.5);a*=.55;f*=2.2;}return x;}
float boltAt(vec2 suv,out float glow){
 glow=0.;float yb=uBolt.z;if(suv.y<yb-.02)return 0.;
 float k=clamp((1.05-suv.y)/(1.05-yb),0.,1.);
 float x=mix(uBolt.x,uBolt.y,k)+jag(suv.y,uBolt.w)*.11*(.25+k);
 float px=uRes.y;float d=abs(suv.x-x)*uAspect*px;
 float core=exp(-d*d*.35)+.35*exp(-d*.25);
 glow=exp(-d/(px*.03));
 for(int b=0;b<3;b++){
  float by=mix(1.,yb,.3+.2*float(b)),len=.12+.06*hash11(uBolt.w+float(b));
  if(suv.y<by&&suv.y>by-len){
   float kb=(by-suv.y)/len;float bx0=mix(uBolt.x,uBolt.y,(1.05-by)/(1.05-yb))+jag(by,uBolt.w)*.11*(.25+(1.05-by)/(1.05-yb));
   float dir=hash11(uBolt.w*3.1+float(b))>.5?1.:-1.;
   float bx=bx0+dir*kb*(.04+.05*hash11(uBolt.w+float(b)*7.))+jag(suv.y,uBolt.w+float(b)*5.)*.05*kb;
   float db=abs(suv.x-bx)*uAspect*px;core+=(exp(-db*db*.6)*.7+.2*exp(-db*.35))*(1.-kb*.8);
  }
 }
 return core*smoothstep(yb-.02,yb+.02,suv.y);
}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);vec4 a=AL(uv,0.);vec3 col=C(uv);float sky=a.a;
 float cloudLit=0.;
 if(L(L_ATMOS)){
  float hy=max(suv.y-.38,.0);vec2 q=vec2((suv.x-.5)*uAspect/(hy+.18),1./(hy+.18))*.42+vec2(uTime*.035,uTime*.004);
  float w=fbm(q*.6+vec2(0.,uTime*.01),4);float d=fbm(q+w*1.4,6);
  float cov=smoothstep(.36,.7,d)*smoothstep(.0,.1,hy+.02);
  vec3 cc=mix(vec3(.025,.028,.036),vec3(.24,.25,.29),smoothstep(.5,.9,d)*.75+.15*(1.-smoothstep(0.,.5,hy)));cc*=.75+.5*smoothstep(.3,.8,fbm(q*2.3-w,4));
  cc+=vec3(.16,.15,.17)*.2*exp(-hy*10.);
  float under=AL(uv,4.).a;
  col=mix(col,cc,cov*sky*.88);
  col=mix(col,cc*1.1,cov*(1.-sky)*smoothstep(.12,0.,a.r)*.35*under);
  cloudLit=cov;
 }
 if(L(L_EFFECTS)&&uFlash>0.){
  float glow;float b=boltAt(suv,glow);float behind=smoothstep(.16,.06,AL(uv,1.).r);
  vec2 top=vec2(uBolt.x,1.);float near=exp(-length((suv-top)*vec2(uAspect,1.))*2.4);
  col+=col*uFlash*(sky*(1.2+3.*near)*(.4+cloudLit)+(1.-sky)*(.55+a.b*1.4))*.9;
  col+=vec3(.55,.6,.8)*uFlash*(.05+.25*near*sky);
  col+=vec3(.85,.9,1.)*(b*behind*1.6+glow*.35*behind)*uFlash;
 }
 if(L(L_ATMOS)){
  float fogBand=smoothstep(.04,.12,a.r)*smoothstep(.45,.15,a.r);
  float f=softFog(vec2(suv.x*uAspect*2.,suv.y*7.),.012);
  col=mix(col,vec3(.16,.17,.2)*(1.+uFlash*.8),smoothstep(.45,.8,f)*fogBand*.45);
  vec3 amb=CL(m,7.)*(1.+uFlash*2.);
  float r=rainLayer(suv,170.,2.4,.18,.8,.4,1.)*.12+rainLayer(suv,90.,2.,.18,.7,.3,2.)*.18+rainLayer(suv,36.,1.6,.18,.55,.18,3.)*.26;
  col+=r*(amb*1.8+.05);
 }
 return col;
}`;

/** Lightning schedule: strikes every 5–11 s, double-peaked flash, landing away from the wheel. */
function update(rt,dt){
 const s=rt.s??={next:2.5,age:9};s.next-=dt;s.age+=dt;
 if(s.next<=0){s.next=5+rt.R()*6;s.age=0;const left=rt.R()<.5,x=left?.06+rt.R()*.24:.7+rt.R()*.24;
  rt.u.uBolt=[x+(rt.R()-.5)*.12,x,.42+rt.R()*.12,rt.R()*100];}
 const t=s.age;rt.u.uFlash=t<.05?1:t<.09?.3:t<.15?.9:t<.9?.9*Math.exp(-(t-.15)*5.5):0;
 rt.u.uFlash*=.85;rt.u.uBolt??=[.2,.2,.5,1];
}

export default {id:'storm',name:'Thunder peaks',common:COMMON,bake:BAKE,frame:FRAME,update,init:rt=>{rt.u.uBolt=[.2,.2,.5,1];rt.u.uFlash=0;},dim:.9,bloom:1};
