// Shared GLSL for every environment: noise, flow-map sampling, rain, the full-screen vertex shader,
// the scene-pass wrapper, particles and the final post pass (bloom, grain, vignette, wheel dimming, transitions).
// Coordinates: uv has y pointing UP (GL convention). TOP(x,y) converts a point measured from the top-left.

export const HEADER=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
#define PI 3.14159265359
#define TAU 6.28318530718
#define TOP(x,y) vec2(x,1.-(y))
#define RZ int(min(uQuality,0.))
`;

export const NOISE=`
float hash11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 hash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
vec3 hash32(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yxz+33.33);return fract((p3.xxy+p3.yzz)*p3.zyx);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x),u.y);}
/** Value noise in [0,1] with its analytic derivatives in .yz. */
vec3 noised(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 float a=hash12(i),b=hash12(i+vec2(1,0)),c=hash12(i+vec2(0,1)),d=hash12(i+vec2(1,1));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
const mat2 ROT2=mat2(.8,-.6,.6,.8);
float fbm(vec2 p,int oct){float a=0.,b=.5,s=0.;for(int i=0;i<oct+RZ;i++){a+=b*noise(p);s+=b;b*=.5;p=ROT2*p*2.02+17.1;}return a/s;}
float ridged(vec2 p,int oct){float a=0.,b=.5,s=0.,w=1.;for(int i=0;i<oct+RZ;i++){float n=1.-abs(noise(p)*2.-1.);n*=n*w;w=clamp(n*1.6,0.,1.);a+=b*n;s+=b;b*=.5;p=ROT2*p*2.03+9.7;}return a/s;}
/** Distances to the nearest and second-nearest cell points (Worley), and the nearest cell id. */
vec4 worley(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=hash22(i+g),r=g+o-f;float d=dot(r,r);
  if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
 return vec4(sqrt(d1),sqrt(d2),id);}
float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),u.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),u.x),u.y),
  mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),u.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),u.x),u.y),u.z);}
float fbm3(vec3 p,int oct){float a=0.,b=.5,s=0.;for(int i=0;i<oct+RZ;i++){a+=b*noise3(p);s+=b;b*=.5;p=p*2.03+vec3(11.7,3.1,7.3);}return a/s;}
vec3 toLinear(vec3 c){return c*c;}
vec3 toDisplay(vec3 c){return sqrt(max(c,0.));}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
`;

export const FULLSCREEN_VS=`${HEADER}
out vec2 vUv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}
`;

// Uniforms every scene shader can read.
const SCENE_UNIFORMS=`
uniform float uTime;uniform vec2 uRes;uniform float uAspect;uniform int uLayers;uniform float uQuality;
uniform sampler2D uC;uniform sampler2D uA;uniform vec2 uMasterRes;uniform vec4 uCover;uniform vec2 uCamM;uniform vec2 uCamS;
bool L(int b){return (uLayers&b)!=0;}
#define L_PARALLAX 1
#define L_SURFACE 2
#define L_EFFECTS 4
#define L_PARTICLES 8
#define L_ATMOS 16
`;

/** Helpers for shading a frame from the baked master (colour in uC, aux in uA: r=nearness, g=emissive, b/a=scene masks). */
const FRAME_HELPERS=`
vec2 mUV(vec2 suv){return uCover.xy+suv*uCover.zw;}
/** Shifts a master uv by the camera, more for near pixels (aux.r), giving 2.5D parallax. */
vec2 parUV(vec2 muv){if(!L(L_PARALLAX))return muv;float n=textureLod(uA,muv,3.).r;return muv-uCamM*(n-.25);}
vec3 C(vec2 uv){return texture(uC,uv).rgb;}
vec3 CL(vec2 uv,float lod){return textureLod(uC,uv,lod).rgb;}
vec4 A(vec2 uv){return texture(uA,uv);}
vec4 AL(vec2 uv,float lod){return textureLod(uA,uv,lod);}
/** Flow-map sampling: two phases offset by half a period cross-fade so motion never smears for long. */
vec3 flowC(vec2 uv,vec2 vel,float period,float jitter){
 float t=uTime/period+jitter,p0=fract(t),p1=fract(t+.5);
 vec3 a=texture(uC,uv-vel*(p0-.5)*period).rgb,b=texture(uC,uv-vel*(p1-.5)*period).rgb;
 return mix(b,a,1.-abs(1.-2.*p0));
}
/** One layer of rain streaks in screen space. Returns streak brightness 0..1. */
float rainLayer(vec2 suv,float columns,float speed,float slant,float len,float density,float seed){
 vec2 p=vec2(suv.x*uAspect+suv.y*slant,suv.y)*vec2(columns,columns*.11);
 p.y+=uTime*speed*columns*.11;
 vec2 id=floor(p),f=fract(p);float h=hash12(id+seed);
 if(h>density)return 0.;
 float cellPx=uRes.x/(columns*uAspect);float x=.2+.6*hash12(id+seed+3.1);
 float w=max(.9/cellPx,.004);float d=abs(f.x-x);
 float y=fract(f.y+hash12(id+seed+7.3));
 return smoothstep(w*1.6,0.,d)*smoothstep(0.,len*.25,y)*smoothstep(len,len*.4,y)*(.5+.5*hash12(id+seed+1.7));
}
float softFog(vec2 p,float drift){return fbm(p+vec2(uTime*drift,uTime*drift*.23),5);}
`;

/** Wraps a scene's frame GLSL (which defines vec3 shade(vec2 suv)) into a complete fragment shader. */
export const sceneFragment=(common,body)=>`${HEADER}${SCENE_UNIFORMS}${NOISE}${FRAME_HELPERS}
${common}
${body}
in vec2 vUv;out vec4 outColor;
void main(){outColor=vec4(max(shade(vUv),0.),1.);}
`;

/** Wraps a scene's bake GLSL (void bake(vec2 uv,out vec4 col,out vec4 aux)) for the one-off master render. */
export const bakeFragment=(common,body)=>`${HEADER}
uniform vec2 uMasterRes;uniform float uAspect;uniform float uQuality;uniform sampler2D uC;
${NOISE}
${common}
${body}
layout(location=0) out vec4 outC;layout(location=1) out vec4 outA;
void main(){vec2 uv=gl_FragCoord.xy/uMasterRes;vec4 c,a;bake(uv,c,a);outC=vec4(clamp(c.rgb,0.,1.),1.);outA=clamp(a,0.,1.);}
`;

/** Particle systems: instanced quads whose position is a pure function of (index, time); no CPU simulation. */
export const particleVertex=(common,body)=>`${HEADER}${SCENE_UNIFORMS}${NOISE}
${common}
// pos: screen uv (y up). size: half-width in px. vel: streak vector in uv (0 for round sprites).
// depth: 0 far .. 1 near (parallax). kind: 0 glow, 1 streak, 2 petal, 3 coin, 4 star glint.
struct P{vec2 pos;float size;vec4 col;vec2 vel;float depth;float rot;float kind;};
${body}
out vec2 vQ;out vec4 vCol;out float vRot;out float vKind;out float vLen;
void main(){
 int c=gl_VertexID%6;vec2 q=vec2(c==1||c==2||c==4?1.:-1.,c==2||c==4||c==5?1.:-1.);
 P p=particle(float(gl_InstanceID),uTime);
 vec2 pos=p.pos+(L(L_PARALLAX)?uCamS*(p.depth-.25):vec2(0));
 float speed=length(p.vel*uRes);float len=max(1.,speed/max(p.size,1.));
 vec2 dir=speed>.001?normalize(p.vel*uRes):vec2(0,1);vec2 side=vec2(-dir.y,dir.x);
 vec2 offPx=(side*q.x+dir*q.y*len)*p.size;
 vQ=q;vCol=p.col;vRot=p.rot;vKind=p.kind;vLen=len;
 if(p.col.a<=.001)offPx=vec2(0);
 gl_Position=vec4((pos+offPx/uRes)*2.-1.,0.,1.);
}
`;

export const particleFragment=`${HEADER}
in vec2 vQ;in vec4 vCol;in float vRot;in float vKind;in float vLen;out vec4 outColor;
void main(){
 vec2 q=vQ;float a;
 if(vKind<.5){a=exp(-dot(q,q)*3.5);}                                   // soft glow dot
 else if(vKind<1.5){a=smoothstep(1.,0.,abs(q.x))*smoothstep(1.,-.6,q.y)*smoothstep(-1.,-.7,q.y);} // streak, bright head
 else if(vKind<2.5){float c=cos(vRot),s=sin(vRot);vec2 r=mat2(c,-s,s,c)*q;r.x*=1.7;           // petal
  float d=length(r)-.62+.18*smoothstep(.0,.6,r.y)*smoothstep(.25,0.,abs(r.x));a=smoothstep(.12,-.05,d);}
 else if(vKind<3.5){float e=abs(cos(vRot));vec2 r=vec2(q.x/max(e,.12),q.y);float d=length(r);  // spinning coin
  a=smoothstep(1.,.86,d);float rim=smoothstep(.7,.9,d);float shade=.55+.45*sin(vRot*2.+q.x*2.);
  outColor=vec4(vCol.rgb*(.55+.6*shade)*(1.+rim*.5)*a,a*vCol.a);return;}
 else{float d=length(q);a=exp(-d*d*9.)+.55*exp(-abs(q.x)*22.)*exp(-abs(q.y)*2.5)+.55*exp(-abs(q.y)*22.)*exp(-abs(q.x)*2.5);} // star glint
 outColor=vec4(vCol.rgb*a*vCol.a,a*vCol.a);
}
`;

/** Final pass: transitions between the previous and current scene, bloom from the mip chain, grain, vignette and the wheel's calm centre. */
export const POST_FS=`${HEADER}uniform float uQuality;${NOISE}
uniform sampler2D uCur;uniform sampler2D uPrev;uniform float uMix;uniform float uTime;uniform vec2 uRes;uniform int uLayers;
uniform float uDim;uniform float uPhone;uniform float uBloom;uniform float uPrevBloom;uniform float uSeed;
in vec2 vUv;out vec4 outColor;
bool L(int b){return (uLayers&b)!=0;}
vec3 bloomed(sampler2D t,vec2 uv,float k){
 vec3 c=texture(t,uv).rgb;if(!L(32)||k<=0.)return c;
 vec3 b=textureLod(t,uv,3.).rgb*.45+textureLod(t,uv,4.5).rgb*.35+textureLod(t,uv,6.).rgb*.2;
 b=max(b-.32,0.);return c+b*b*1.9*k;
}
void main(){
 vec2 uv=vUv;vec3 col;
 if(uMix>=1.)col=bloomed(uCur,uv,uBloom);
 else{
  float n=fbm(uv*vec2(uRes.x/uRes.y,1.)*2.3+uSeed,5);float e=uMix*1.5-.25;float m=smoothstep(n-.22,n+.22,e);
  vec2 zoom=(uv-.5)*(1.-.035*(1.-uMix))+.5;
  vec3 a=bloomed(uPrev,uv,uPrevBloom),b=bloomed(uCur,zoom,uBloom);
  col=mix(a,b,m);
 }
 if(L(128)){float d=uPhone>.5?mix(mix(.3,.36,smoothstep(0.,.4,1.-uv.y)),.55,smoothstep(.4,1.,1.-uv.y)):.42*exp(-pow((uv.x-.5)/.2,2.));col*=1.-d*uDim;}
 if(L(64)){vec2 v=(uv-.5)*vec2(uRes.x/uRes.y,1.);col*=1.-.38*smoothstep(.35,1.25,length(v));
  float g=hash12(floor(uv*uRes)+fract(uTime*7.31)*vec2(91.7,47.3))-.5;col+=g*.028*(.35+.65*(1.-luma(col)));}
 col=col+max(col-.82,0.)*-.45;
 outColor=vec4(clamp(col,0.,1.),1.);
}
`;
