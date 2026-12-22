// Event horizon: the supplied black-hole picture. The accretion disk turns with Keplerian differential rotation
// (inner gas faster), the photon ring shimmers, nebula gas drifts, stars twinkle in front of the gas and
// sparks spiral inward along the disk plane.
const DISK=`
const vec2 BH=TOP(.505,.489);
const float TILT=-.2,FLAT=.47;
vec2 toDisk(vec2 uv){float ma=uMasterRes.x/uMasterRes.y;vec2 p=(uv-BH)*vec2(ma,1.);float c=cos(TILT),s=sin(TILT);p=mat2(c,s,-s,c)*p;return vec2(p.x,p.y/FLAT);}
vec2 fromDisk(vec2 p){float ma=uMasterRes.x/uMasterRes.y;p.y*=FLAT;float c=cos(TILT),s=sin(TILT);p=mat2(c,-s,s,c)*p;return BH+p/vec2(ma,1.);}
`;

export default {
 id:'blackhole',name:'Event horizon',photo:{image:'blackhole',focus:[.5,.49]},dim:1,bloom:1.15,
 common:DISK,
 analyze:`
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 c=textureLod(uC,uv,0.).rgb,b=textureLod(uC,uv,3.).rgb;
 float star=smoothstep(.16,.38,luma(c)-luma(b))*smoothstep(.5,.8,luma(c));
 float ma=uAspect;vec2 p=(uv-BH)*vec2(ma,1.);float cs=cos(TILT),sn=sin(TILT);p=mat2(cs,sn,-sn,cs)*p;p.y/=FLAT;
 float disk=smoothstep(.62,.18,length(p));
 float near=.12+.35*star+.3*disk*smoothstep(.02,.08,length(p));
 col=vec4(c,1.);aux=vec4(near,star,disk,luma(b));
}`,
 frame:`
vec3 rotSample(vec2 p,float ang){float c=cos(ang),s=sin(ang);return texture(uC,fromDisk(mat2(c,-s,s,c)*p)).rgb;}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);
 vec3 col=C(uv);
 if(L(L_SURFACE)){
  vec2 p=toDisk(uv);float r=length(p);
  float w=smoothstep(.6,.22,r)*smoothstep(.018,.045,r);
  // Nebula: a slow, curling drift everywhere outside the disk.
  vec2 q=uv*3.;vec2 vel=(vec2(fbm(q+3.1,3),fbm(q+8.7,3))-.5)*.0016;
  vec3 neb=flowC(uv,vel,9.,noise(uv*4.));
  col=mix(col,neb,1.-w);
  if(w>0.){
   float om=min(.55,.022/pow(max(r,.03),1.5));float T=6.,t=uTime/T+r*1.7;float p0=fract(t),p1=fract(t+.5);
   vec3 d=mix(rotSample(p,om*(p1-.5)*T),rotSample(p,om*(p0-.5)*T),1.-abs(1.-2.*p0));
   col=mix(col,d,w);
  }
 }
 if(L(L_EFFECTS)){
  vec2 p=toDisk(uv);float r=length(p),ang=atan(p.y,p.x);
  float ring=exp(-pow((r-.05)*38.,2.));
  col*=1.+ring*.28*sin(ang*3.-uTime*1.4)+ring*.12;
  float s=AL(uv,0.).g;
  if(s>.01){float h=hash12(floor(uv*uMasterRes/5.));col+=col*s*(.45*sin(uTime*(2.+h*4.)+h*40.)+.1);}
  col+=vec3(1.,.55,.25)*.05*exp(-r*7.)*(.8+.2*sin(uTime*.9));
 }
 return col;
}`,
 particles:[
  // Sparks falling inward along the disk plane.
  {count:220,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*1.731),h2=hash11(i*7.13+3.),h3=hash11(i*3.3+9.);
 float life=fract(t*(.035+.04*h2)+h);float r=mix(.5,.045,pow(life,1.4));
 float ang=h3*TAU-1.6/sqrt(r)*life*2.;vec2 d=vec2(cos(ang),sin(ang))*r;
 vec2 m=fromDisk(d);p.pos=(m-uCover.xy)/uCover.zw;
 float fade=smoothstep(0.,.15,life)*smoothstep(1.,.8,life);
 p.size=.9+1.6*h2;p.col=vec4(mix(vec3(1.,.55,.25),vec3(1.,.9,.75),life),fade*.75);
 vec2 tang=fromDisk(vec2(cos(ang-.05),sin(ang-.05))*r)-m;p.vel=tang/uCover.zw*.6;
 p.depth=.45;p.rot=0.;p.kind=1.;return p;}`},
  // Occasional bright star glints.
  {count:14,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*4.1),h2=hash11(i*9.7+1.),cyc=floor(t*.12+h2);
 vec2 pos=vec2(hash11(i+cyc*13.1),hash11(i*2.+cyc*7.7));float life=fract(t*.12+h2);
 p.pos=pos;p.size=6.+10.*h;p.col=vec4(vec3(.85,.9,1.),sin(life*PI)*.55*step(.25,abs(pos.x-.5)));
 p.vel=vec2(0);p.depth=.3;p.rot=0.;p.kind=4.;return p;}`}
 ]
};
