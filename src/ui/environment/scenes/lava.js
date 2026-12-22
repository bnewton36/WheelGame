// Lava fields: the supplied lava-plain picture. Molten rivers creep toward the viewer with cooling crust,
// the lava fall pours, the steam vent billows upward, storm clouds drift, heat haze shimmers over hot ground,
// and embers rise while ash falls.
const REGIONS=`
float rectMask(vec2 uv,vec4 r,float soft){vec2 t=vec2(uv.x,1.-uv.y);
 return smoothstep(r.x-soft,r.x+soft,t.x)*smoothstep(r.z+soft,r.z-soft,t.x)*smoothstep(r.y-soft,r.y+soft,t.y)*smoothstep(r.w+soft,r.w-soft,t.y);}
const vec4 STEAM=vec4(.35,.17,.62,.47);
const vec4 FALL=vec4(.815,.31,.875,.47);
const float HORIZON=.535; // uv.y of the far edge of the plain
`;

export default {
 id:'lava',name:'Lava fields',photo:{image:'lava',focus:[.5,.5]},dim:.95,bloom:1.2,
 common:REGIONS,
 analyze:`
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 c=textureLod(uC,uv,.5).rgb;
 float lava=clamp((c.r-.28)*2.4,0.,1.)*clamp((c.r-c.b-.22)*3.,0.,1.)*clamp((c.g-c.b+.02)*6.,0.,1.);
 float lum=luma(textureLod(uC,uv,2.).rgb);
 float above=smoothstep(HORIZON-.02,HORIZON+.02,uv.y);
 float rock=above*smoothstep(.13,.07,lum)*step(uv.y,.97);
 float ground=1.-above;
 float near=ground*(.1+.9*smoothstep(HORIZON,0.,uv.y))+rock*.09+above*(1.-rock)*.05;
 float steam=rectMask(uv,STEAM,.04)*smoothstep(.16,.32,lum)*(1.-rock);
 float rockN=rock;for(int k=-4;k<=4;k++){vec2 o=uv+vec2(float(k)*.006,0.);rockN=max(rockN,smoothstep(.13,.07,luma(textureLod(uC,o,2.).rgb))*smoothstep(HORIZON-.02,HORIZON+.02,o.y));}
 float cloud=smoothstep(.6,.75,uv.y)*(1.-rockN)*smoothstep(.04,.12,lum)*(1.-steam);
 col=vec4(c,1.);aux=vec4(near,lava,steam,cloud);
}`,
 frame:`
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);
 vec4 blur=AL(uv,4.5);
 if(L(L_ATMOS)){
  float haze=blur.g*1.8*smoothstep(HORIZON+.08,HORIZON-.1,uv.y)+rectMask(uv,STEAM,.06)*.4;
  uv+=(vec2(noise(uv*vec2(70.,35.)+vec2(0.,-uTime*1.4)),noise(uv*vec2(70.,35.)+vec2(5.,-uTime*1.2)))-.5)*.0028*min(haze,1.);
 }
 vec4 a=AL(uv,1.);vec3 col=C(uv);
 if(L(L_SURFACE)){
  float lv=smoothstep(.05,.5,AL(uv,2.).g);
  if(lv>0.){
   float persp=.25+.75*a.r;
   vec2 vel=vec2((fbm(uv*vec2(6.,9.),3)-.5)*1.4,-1.)*.0035*persp;
   float j=noise(uv*7.)*.8;vec3 f=flowC(uv,vel,5.,j);
   float tt=uTime/5.+j,p0=fract(tt),p1=fract(tt+.5);vec2 S=vec2(34.,70.)/persp;
   float crust=mix(fbm((uv-vel*(p1-.5)*5.)*S+3.7,4),fbm((uv-vel*(p0-.5)*5.)*S,4),1.-abs(1.-2.*p0));
   f*=.86+.34*smoothstep(.35,.75,crust);
   col=mix(col,f,lv);
  }
  float fall=rectMask(uv,FALL,.01)*smoothstep(.05,.4,a.g);
  if(fall>0.)col=mix(col,flowC(uv,vec2(0.,-.02),1.6,uv.x*30.),fall);
  if(a.b>.01){vec2 v=vec2((noise(uv*9.+uTime*.1)-.5)*.004,.007);col=mix(col,flowC(uv,v,5.,noise(uv*5.)),a.b);}
  // Drifting cloud: a flowed sample only replaces pixels of similar brightness, so the spires never smear into the sky.
  if(a.a>.01){vec3 f=flowC(uv,vec2(.0016,.0003),12.,noise(uv*3.)*.5);col=mix(col,f,a.a*smoothstep(.06,.015,abs(luma(f)-luma(col))));}
 }
 if(L(L_EFFECTS)){
  float pulse=.5+.5*sin(uTime*.6+fbm(uv*5.+uTime*.05,3)*6.);
  col+=vec3(1.,.36,.08)*blur.g*(.05+.07*pulse);
  col+=vec3(1.,.5,.15)*a.g*.08*pulse;
 }
 if(L(L_ATMOS)){
  vec2 sp=(uv-vec2(.485,.64))*vec2(1.8,1.);
  float plume=softFog(vec2(uv.x*7.,uv.y*4.-uTime*.09),.0)*smoothstep(.2,.0,abs(sp.x+sp.y*.25))*smoothstep(-.1,.1,sp.y)*smoothstep(.34,.05,sp.y);
  col=mix(col,vec3(.62,.55,.56)*(.65+.35*luma(CL(uv,5.))),plume*.28);
  float smog=softFog(suv*vec2(uAspect,1.)*1.6+vec2(0.,-uTime*.01),.008);
  col+=vec3(.5,.14,.04)*smog*.06*smoothstep(.6,.3,suv.y);
 }
 return col;
}`,
 particles:[
  {count:240,blend:'add',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*.731),h2=hash11(i*3.17+1.),h3=hash11(i*9.13+5.);
 float life=fract(t*(.07+.09*h2)+h);vec2 start=vec2(h*1.1-.05,.02+.42*h3*h3);
 p.pos=start+vec2(sin(t*.8+h*20.)*.015+life*.04,life*(.22+.3*h2));
 float fl=.6+.4*sin(t*(9.+h*7.)+h*30.);
 p.size=(.8+2.2*h3*h3)*(1.+uQuality*.12);
 p.col=vec4(1.,.42+.32*h2,.1,smoothstep(0.,.1,life)*smoothstep(1.,.55,life)*fl*.9);
 p.vel=vec2(.002,.012)*(.5+h2);p.depth=.3+.6*h3;p.rot=0.;p.kind=1.;return p;}`},
  {count:160,blend:'alpha',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*1.31),h2=hash11(i*5.71+2.),h3=hash11(i*2.9+4.);
 float y=fract(-t*(.015+.02*h2)+h);p.pos=vec2(fract(h3+sin(t*.2+h*9.)*.03+t*.006),y*1.1-.05);
 p.size=.7+1.3*h2;p.col=vec4(vec3(.16,.14,.14),.55*smoothstep(0.,.1,y)*smoothstep(1.,.9,y));
 p.vel=vec2(0);p.depth=h2;p.rot=0.;p.kind=0.;return p;}`}
 ]
};
