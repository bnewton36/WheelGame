// Solar system: a baked deep-space backdrop (nebula with dust lanes, galactic band, coloured stars with
// diffraction spikes), and per-frame planets rendered as true lit spheres: rotating surfaces, atmospheres,
// terminators facing the sun, an Earth with clouds and city lights, a banded ringed giant with ring shadows
// and orbiting moons, plus an animated solar corona, an asteroid belt and a passing comet.
const COMMON=`
const vec2 SUN=vec2(-.06,.6);   // screen uv; the sun sits just off the left edge
`;

const BAKE=`
vec3 starCol(float h){return mix(mix(vec3(1.,.72,.5),vec3(1.,.95,.9),smoothstep(0.,.5,h)),vec3(.7,.82,1.),smoothstep(.5,1.,h));}
void bake(vec2 uv,out vec4 col,out vec4 aux){
 vec2 p=(uv-.5)*vec2(uAspect,1.);
 vec2 q=p*1.5;float w=fbm(q*1.3+2.,5);vec2 wq=q*2.+vec2(w,fbm(q*1.3+7.,5))*1.6;
 float n=fbm(wq,7);
 float band=exp(-pow((p.y+p.x*.42-.02)/.34,2.));
 float dens=smoothstep(.42,.86,n)*(.25+.75*band);
 vec3 teal=vec3(.04,.26,.36),mag=vec3(.34,.09,.26),gold=vec3(.5,.3,.14);
 float m1=fbm(q*.8+11.,4),m2=fbm(q*.6+3.,4);
 vec3 neb=mix(mix(teal,mag,smoothstep(.35,.65,m1)),gold,smoothstep(.55,.8,m2)*.6);
 float dust=smoothstep(.5,.72,fbm(wq*1.8+5.,6))*band;
 vec3 c=vec3(.003,.004,.009)+neb*dens*.42*(1.-dust*.85);
 c+=vec3(.55,.5,.6)*band*.035*(1.-dust);
 // Stars in three layers; a few bright ones with diffraction spikes.
 float near=0.;
 for(int l=0;l<3;l++){float s=float(l);float sc=180.+s*380.;vec2 g=uv*vec2(uAspect,1.)*sc;vec2 id=floor(g),f=fract(g);
  float h=hash12(id+s*17.);if(h<.982+s*.006)continue;
  vec2 o=hash22(id+s*5.)*.6+.2;float d=length(f-o);float b=pow(hash12(id+s*3.),5.)*(1.6-s*.4)+.06;
  float px=sc/uMasterRes.y;float core=exp(-d*d/(px*px*1.2));
  c+=starCol(hash12(id+9.))*core*b*(1.+band*.8);near=max(near,core*.25);
  if(l==0&&b>.5){vec2 dd=(f-o)/px;c+=starCol(hash12(id+9.))*b*.25*(exp(-abs(dd.x)*.35)*exp(-abs(dd.y)*6.)+exp(-abs(dd.y)*.35)*exp(-abs(dd.x)*6.))*.5;}
 }
 col=vec4(toDisplay(c*1.15),1.);aux=vec4(near,0.,band,dens);
}`;

const FRAME=`
// x,y: screen uv; z: radius (in screen heights); w: depth for parallax.
uniform vec4 uPlanets[6];uniform vec4 uComet;
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
vec3 surface(int k,vec3 n,vec3 L,out vec3 atm,out float spec,out float night){
 atm=vec3(0);spec=0.;night=0.;
 if(k==0){ // cratered rock
  float c=fbm3(n*4.,6);float cr=1.-smoothstep(.0,.08,abs(fbm3(n*7.+3.,3)-.5));
  return vec3(.32,.3,.28)*(.6+.6*c)*(1.-.25*cr);}
 if(k==1){ // Earth
  vec3 q=n*2.2;float land=fbm3(q+fbm3(q*1.7,3)*.6,7);float lat=abs(n.y);
  float isLand=smoothstep(.5,.53,land);vec3 ocean=mix(vec3(.01,.05,.16),vec3(.03,.16,.3),smoothstep(.3,.5,land));
  vec3 ground=mix(vec3(.12,.2,.07),vec3(.36,.3,.18),smoothstep(.55,.75,land));ground=mix(ground,vec3(.9),smoothstep(.75,.85,lat));
  vec3 c=mix(ocean,ground,isLand);spec=(1.-isLand)*.6;
  float cl=smoothstep(.5,.75,fbm3(rotY(uTime*.012)*n*3.+9.,6));c=mix(c,vec3(.95),cl*.85);spec*=1.-cl;
  night=isLand*(1.-cl)*step(.7,hash13(floor(n*160.)))*smoothstep(.5,.6,land);
  atm=vec3(.3,.55,1.);return c;}
 if(k==2){ // banded giant
  float y=n.y+.07*(fbm3(n*4.,5)-.5);float b=fbm3(vec3(y*16.,n.x*1.5,n.z*1.5),5);
  vec3 c=mix(vec3(.78,.66,.5),vec3(.6,.45,.31),smoothstep(.2,.8,sin(y*22.+b*5.)*.5+.5)*.8);
  c=mix(c,vec3(.9,.82,.68),smoothstep(.6,.9,b)*.5);
  float spot=exp(-pow(length((n.xy-vec2(.25,-.25))*vec2(1.,1.8))/.12,2.));c=mix(c,vec3(.7,.35,.2),spot*.7);
  atm=vec3(.9,.75,.55)*.5;return c;}
 if(k==3){ // ice giant
  float y=n.y+.03*fbm3(n*4.,3);vec3 c=mix(vec3(.38,.72,.8),vec3(.5,.82,.88),sin(y*18.)*.5+.5);atm=vec3(.5,.85,1.)*.7;return c;}
 if(k==4){ // Mars
  float c=fbm3(n*3.,6);vec3 col=mix(vec3(.5,.2,.09),vec3(.75,.42,.22),c);col=mix(col,vec3(.25,.12,.08),smoothstep(.55,.7,fbm3(n*2.+4.,4))*.6);
  col=mix(col,vec3(.95),smoothstep(.86,.92,abs(n.y)));atm=vec3(.9,.6,.4)*.35;return col;}
 float c=fbm3(n*5.,5);return vec3(.45,.43,.4)*(.6+.5*c); // moon
}
float ringDensity(float r){if(r<1.32||r>2.25)return 0.;float b=.55+.45*noise(vec2(r*60.,1.))*noise(vec2(r*13.,3.));float gap=smoothstep(.0,.03,abs(r-1.82))*smoothstep(.0,.015,abs(r-1.55));
 return (.35+.65*b)*gap*smoothstep(1.32,1.4,r)*smoothstep(2.25,2.1,r);}
vec4 planet(vec2 suv,int k,vec4 P,float spin,float tilt){
 vec2 pos=P.xy+(L(L_PARALLAX)?uCamS*(P.w-.25):vec2(0));
 vec2 d=(suv-pos)*vec2(uAspect,1.)/P.z;float r2=dot(d,d);if(r2>5.2||P.z<=0.)return vec4(0);
 vec3 L3=normalize(vec3((SUN-pos)*vec2(uAspect,1.),.45));
 vec4 outc=vec4(0);
 // Rings (k==2): one layer with the same opacity all round, composited behind the planet on its far half
 // and in front on its near half. The planet's shadow falls across the ring with a soft edge.
 float ringA=0.,front=0.;vec3 ringC=vec3(0);
 if(k==2){float ca=cos(.35),sa=sin(.35);vec2 rd=mat2(ca,-sa,sa,ca)*d;float rr=length(vec2(rd.x,rd.y/.28));float dens=ringDensity(rr);
  if(dens>0.){vec2 toSun=normalize(L3.xy);float along=dot(d,-toSun);float off=length(d+toSun*along);
   float shadow=mix(1.,.22,smoothstep(-.05,.1,along)*smoothstep(1.03,.95,off));
   ringC=vec3(.86,.78,.64)*(.55+.45*dens)*shadow*.9;ringA=min(dens*1.25,.96);front=smoothstep(.02,-.02,rd.y);}}
 outc=vec4(ringC,ringA);
 if(r2<1.){
  vec3 n=vec3(d,sqrt(1.-r2));vec3 sn=rotY(uTime*spin)*rotZ(tilt)*n;
  vec3 atm;float spec,night;vec3 alb=surface(k,sn,L3,atm,spec,night);
  float ndl=dot(n,L3);float dif=smoothstep(-.12,.6,ndl);
  vec3 c=alb*dif*1.25+alb*.015;
  vec3 h=normalize(L3+vec3(0,0,1));c+=vec3(1.,.95,.85)*pow(max(dot(n,h),0.),40.)*spec*dif;
  c+=vec3(1.,.75,.4)*night*smoothstep(.05,-.15,ndl)*.9;
  float rim=pow(1.-n.z,3.);c+=atm*rim*smoothstep(-.3,.5,ndl)*.9;
  c*=1.-.25*pow(1.-n.z,2.);
  if(k==2&&L(L_EFFECTS)){ // ring shadow band across the planet
   float ca=cos(.35),sa=sin(.35);vec2 sp=mat2(ca,-sa,sa,ca)*(d-L3.xy*.35);float rr=length(vec2(sp.x,sp.y/.28));c*=1.-ringDensity(rr)*.5*smoothstep(.03,-.03,sp.y);}
  float a=smoothstep(1.,.985,r2);
  vec4 pc=vec4(c,a);
  vec4 under=vec4(mix(ringC,pc.rgb,pc.a),max(ringA,pc.a));      // planet over the far ring
  vec4 over=vec4(mix(pc.rgb,ringC,ringA*pc.a+ringA*(1.-pc.a)),max(ringA,pc.a)); // near ring over the planet
  outc=mix(under,over,front);
 }
 // Atmosphere halo just outside the limb.
 if(r2>=1.&&r2<1.7&&k!=0&&k!=5){float rr=sqrt(r2);vec3 atm;float s2,n2;surface(k,vec3(0,0,1),L3,atm,s2,n2);
  float lit=smoothstep(-.4,.6,dot(normalize(vec3(d,0.)),L3));float halo=exp(-(rr-1.)*28.)*lit*.55;
  outc.rgb=outc.rgb+atm*halo*(1.-outc.a);outc.a=max(outc.a,halo*.6);}
 return outc;
}
vec3 shade(vec2 suv){
 vec2 m=mUV(suv),uv=parUV(m);vec3 col=C(uv);
 if(L(L_SURFACE)){vec2 q=uv*3.;col=mix(col,flowC(uv,(vec2(fbm(q,3),fbm(q+4.,3))-.5)*.0008,10.,noise(uv*3.)),.8);}
 if(L(L_EFFECTS)){float s=smoothstep(.12,.3,luma(col)-luma(CL(uv,3.)));float h=hash12(floor(uv*uMasterRes/3.));col+=col*s*.5*sin(uTime*(1.5+h*3.)+h*30.);}
 // The sun: limb-darkened disc with granulation, a corona and streamers.
 vec2 sp=SUN+(L(L_PARALLAX)?uCamS*(.6-.25):vec2(0));vec2 sd=(suv-sp)*vec2(uAspect,1.);float sr=length(sd),R=.2;
 float ang=atan(sd.y,sd.x);
 float corona=exp(-(sr-R)*7.)*(.55+.45*fbm(vec2(ang*3.,sr*4.-uTime*.05),4));
 float streamers=pow(fbm(vec2(ang*7.,uTime*.03),3),3.)*exp(-(sr-R)*3.5)*1.6;
 col+=vec3(1.,.6,.3)*(corona*.38+streamers*.3)*step(R,sr)+vec3(1.,.65,.4)*exp(-sr*3.)*.12;
 if(sr<R){float mu=sqrt(1.-sr*sr/(R*R));float gran=fbm(sd*90.+uTime*.15,4);
  vec3 disc=vec3(1.,.8,.55)*(.5+.5*mu)*(.82+.3*gran);col=mix(col,disc*1.05,smoothstep(R,R-.003,sr));}
 // Planets, far to near.
 vec4 p;
 p=planet(suv,3,uPlanets[3],.06,.2);col=mix(col,p.rgb,p.a);
 p=planet(suv,0,uPlanets[0],.03,0.);col=mix(col,p.rgb,p.a);
 p=planet(suv,4,uPlanets[4],.05,.4);col=mix(col,p.rgb,p.a);
 p=planet(suv,1,uPlanets[1],.035,.41);col=mix(col,p.rgb,p.a);
 p=planet(suv,5,uPlanets[5],.02,0.);col=mix(col,p.rgb,p.a);
 p=planet(suv,2,uPlanets[2],.025,.12);col=mix(col,p.rgb,p.a);
 // Comet: a bright head with ion and dust tails pointing away from the sun.
 if(L(L_EFFECTS)&&uComet.w>0.){vec2 cp=uComet.xy;vec2 away=normalize((cp-SUN)*vec2(uAspect,1.));vec2 cd=(suv-cp)*vec2(uAspect,1.);
  float along=dot(cd,away),across=dot(cd,vec2(-away.y,away.x));
  float tail=step(0.,along)*exp(-along*5.)*exp(-pow(across/(.004+along*.08),2.));
  float dust=step(0.,along)*exp(-along*3.5)*exp(-pow((across-along*along*.6)/(.01+along*.16),2.));
  float head=exp(-dot(cd,cd)*9000.);
  col+=(vec3(.6,.8,1.)*tail*.6+vec3(1.,.9,.75)*dust*.25+vec3(1.)*head)*uComet.w;}
 return col;
}`;

/** Planet layout (screen uv, radius in screen heights, depth), moons orbiting the giant, and the comet's pass. */
function update(rt,dt,t){
 const aspect=rt.engine.cssW/rt.engine.cssH,narrow=aspect<1;
 const sx=x=>narrow?.5+(x-.5)*.9:x;
 const giant=[sx(.83),narrow?.2:.6,narrow?.1:.15,.75];
 const moonA=[giant[0]+Math.cos(t*.11)*giant[2]*2.6/aspect,giant[1]+Math.sin(t*.11)*giant[2]*.55,.018,Math.sin(t*.11)>0?.6:.85];
 rt.u.uPlanets=[
  [sx(.2),narrow?.86:.33,.03,.45],            // rocky
  [sx(.14),narrow?.12:.8,narrow?.06:.075,.6], // Earth
  giant,
  [sx(.93),narrow?.9:.18,.045,.4],            // ice giant
  [sx(.66),narrow?.94:.9,.026,.5],            // Mars
  moonA
 ].flat();
 const c=rt.comet??={start:6,dur:26};const k=(t-c.start)/c.dur;
 if(k>1){c.start=t+18+rt.R()*20;}
 rt.u.uComet=k>0&&k<1?[.55-k*.7,1.05-k*.25,0,Math.sin(Math.PI*k)*.9]:[0,0,0,0];
}

export default {
 id:'solar',name:'Solar system',common:COMMON,bake:BAKE,frame:FRAME,update,dim:.9,bloom:1.15,
 init:rt=>{rt.u.uPlanets=new Array(24).fill(0);rt.u.uComet=[0,0,0,0];},
 particles:[
  // Asteroid belt: small tumbling rocks along an arc behind the giant.
  {count:180,blend:'add',code:`
P particle(float i,float t){P p;float h=hash11(i*.71),h2=hash11(i*3.9+1.),h3=hash11(i*8.3+4.);
 float a=h*TAU+t*(.004+.004*h2);float r=.72+.08*(h2-.5);vec2 c=vec2(.5,.52);
 p.pos=c+vec2(cos(a)*r*1.05,sin(a)*r*.22+(h3-.5)*.04);
 float front=step(0.,-sin(a));p.size=.7+1.1*h3*h3;p.col=vec4(vec3(.75,.68,.6)*(.4+.6*h2),(.25+.35*front)*step(.2,abs(cos(a))));
 p.vel=vec2(0);p.depth=.35+.2*front;p.rot=0.;p.kind=0.;return p;}`}
 ]
};
