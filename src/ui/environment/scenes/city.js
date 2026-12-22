// Neon city: the supplied rainy street picture, brought to life with flickering signs, holographic billboards,
// swimming hologram fish, rain-ripple reflections on the wet street, three depths of rain and low street mist.
const RECTS=`
const vec4 GEISHA=vec4(.21,.06,.35,.40);   // x0, top0, x1, top1 (measured from the top-left of the picture)
const vec4 TIGER=vec4(.715,.04,.878,.47);
const vec4 FISH1=vec4(.412,.28,.5,.39);
const vec4 FISH2=vec4(.468,.41,.558,.512);
float rectMask(vec2 uv,vec4 r,float soft){vec2 t=vec2(uv.x,1.-uv.y);
 return smoothstep(r.x-soft,r.x+soft,t.x)*smoothstep(r.z+soft,r.z-soft,t.x)*smoothstep(r.y-soft,r.y+soft,t.y)*smoothstep(r.w+soft,r.w-soft,t.y);}
`;

export default {
 id:'city',name:'Neon city',photo:{image:'city',focus:[.56,.5]},dim:1,bloom:1.1,
 common:RECTS,
 analyze:`
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec3 c=textureLod(uC,uv,1.).rgb;
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/(mx+1e-3);
 float neon=max(smoothstep(.5,.85,mx)*smoothstep(.3,.65,sat),smoothstep(.86,.98,mx));
 vec2 vp=TOP(.575,.61);
 float near=smoothstep(.04,.8,length((uv-vp)*vec2(1.5,1.)));
 near=max(near,smoothstep(.4,0.,uv.y));
 float person=rectMask(uv,vec4(.72,.5,.93,1.),.02)*smoothstep(.35,.12,luma(textureLod(uC,uv,3.).rgb));
 near=max(near,person);
 float street=smoothstep(.33,.25,uv.y)*(1.-person);
 col=vec4(c,1.);aux=vec4(near,neon,street,person);
}`,
 frame:`
vec2 ripple(vec2 uv){
 vec2 q=vec2(uv.x*uMasterRes.x/uMasterRes.y,uv.y)*vec2(34.,95.);
 vec2 id=floor(q),f=fract(q)-.5+(hash22(id)-.5)*.5;float h=hash12(id);
 float t=fract(uTime*.55+h);float r=length(f*vec2(1.,1.));
 float ring=exp(-pow((r-t*.42)*26.,2.))*(1.-t)*step(.35,h);
 return f/max(r,1e-3)*ring;
}
float flick(vec2 c){float h=hash12(c);if(h<.9)return 1.;float ph=uTime*(.35+h*.4)+h*61.;
 return 1.-step(.9,fract(ph))*(.35+.4*step(.5,fract(ph*23.)));}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);vec4 a=AL(uv,1.);
 if(L(L_SURFACE)){
  float f1=rectMask(uv,FISH1,.01),f2=rectMask(uv,FISH2,.01);
  uv.y+=sin(uv.x*140.-uTime*3.1)*.0011*f1+sin(uv.x*140.-uTime*2.6+1.)*.0011*f2;
  uv.x+=sin(uTime*.6)*.0015*f1+sin(uTime*.5+2.)*.0015*f2;
  float st=AL(uv,2.).b;
  if(st>.01){vec2 rp=ripple(uv);uv+=rp*.0035*st+vec2(sin(uv.y*420.+uTime*1.7)*.0007+sin(uv.y*170.-uTime*1.1)*.0006,0.)*st;}
 }
 vec3 col=C(uv);a=AL(uv,1.);
 if(L(L_EFFECTS)){
  // Sign flicker: per-cell stutters, blended bilinearly between cells so no hard rectangles appear.
  vec2 g=uv*vec2(46.,28.)-.5,gi=floor(g),gf=smoothstep(0.,1.,fract(g));
  float f=mix(mix(flick(gi),flick(gi+vec2(1,0)),gf.x),mix(flick(gi+vec2(0,1)),flick(gi+vec2(1,1)),gf.x),gf.y);
  float breathe=.95+.05*sin(uTime*1.1+hash12(gi)*6.3);
  col*=mix(1.,f*breathe,a.g);
  float bb=max(rectMask(uv,GEISHA,.01),rectMask(uv,TIGER,.01));
  if(bb>0.){
   float scan=.93+.07*sin(uv.y*uMasterRes.y*1.1-uTime*9.);
   float band=step(.97,hash12(vec2(floor(uv.y*70.),floor(uTime*6.))))*step(.6,hash11(floor(uTime*1.3)));
   col*=mix(1.,scan,bb);col+=bb*band*.12*vec3(.5,.7,1.);
   col+=bb*.05*(.5+.5*sin(uTime*.8))*col;
  }
 }
 if(L(L_ATMOS)){
  vec3 amb=CL(m,6.5);
  float r=rainLayer(suv,150.,1.7,.13,.75,.55,1.)*.32+rainLayer(suv,80.,1.35,.13,.6,.45,2.)*.45+rainLayer(suv,34.,1.05,.13,.5,.3,3.)*.6;
  col+=r*(amb*2.4+.035);
  float mist=softFog(suv*vec2(uAspect,1.)*2.2,.012)*smoothstep(.55,.12,suv.y);
  col=mix(col,CL(m,7.)*1.5+.01,mist*.22);
 }
 return col;
}`,
 particles:[
  // Raindrops splashing on the street: tiny bright flecks lit by the signs.
  {count:260,blend:'add',scaleWithArea:true,code:`
P particle(float i,float t){P p;float h=hash11(i*.913),h2=hash11(i*5.17+2.),h3=hash11(i*11.3+7.);
 float life=fract(t*(1.3+h2)+h3);vec2 pos=vec2(h,.02+.26*h2*h2);
 vec2 m=uCover.xy+pos*uCover.zw;vec3 amb=textureLod(uA,m,0.).bbb;
 p.pos=pos+vec2(0.,life*.006);p.size=.8+1.2*h3;
 p.col=vec4(vec3(.75,.8,1.),(1.-life)*.5*step(.15,amb.x));p.vel=vec2(0);p.depth=.9;p.rot=0.;p.kind=0.;return p;}`}
 ]
};
