// Animated page backgrounds ("scenes") drawn behind the whole game on one fixed Canvas.
// Art direction: painted anime-film backgrounds. Layered depth with atmospheric haze, soft noise-painted
// clouds, smoke and nebulae, one consistent light per scene (rim light, glow, cast shading) and a fine grain.
// Purely decorative: no image files, no gameplay randomness (each scene has its own small seeded generator),
// paused while the tab is hidden, a single still frame under reduced motion, and work scaled by the FX setting.
// The centre of the screen is dimmed so the wheel and text stay readable on every scene.

export const SCENES=[
 {id:'black',name:'Black'},
 {id:'vault',name:'Dragon’s vault'},
 {id:'solar',name:'Solar system'},
 {id:'shrine',name:'Sakura shrine'},
 {id:'storm',name:'Thunder peaks'},
 {id:'embers',name:'Ember wastes'}
];
const KEY='fatebound.scene.v1';
export const sceneId=id=>SCENES.some(s=>s.id===id)?id:'black';
export function readScene(storage=globalThis.localStorage){try{return sceneId(storage?.getItem(KEY));}catch{return 'black';}}
export function saveScene(id,storage=globalThis.localStorage){try{storage?.setItem(KEY,sceneId(id));}catch{}}

// Frame rate, particle amount, pixel density and painting resolution (screen pixels per texel) for each FX quality.
const QUALITY={low:{fps:20,budget:.4,dpr:1,res:5},medium:{fps:30,budget:.7,dpr:1.25,res:4},high:{fps:30,budget:1,dpr:1.5,res:3},ultra:{fps:60,budget:1.3,dpr:2,res:2.5}};

// ── Painting tools ───────────────────────────────────────────────────────────────────────────────────────────
function generator(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const mix=(c1,c2,t)=>{t=clamp(t);return [lerp(c1[0],c2[0],t),lerp(c1[1],c2[1],t),lerp(c1[2],c2[2],t)];};
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const set=(o,c,a=1)=>{o[0]=c[0];o[1]=c[1];o[2]=c[2];o[3]=a;};
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;}
/** A transparent layer the size of the screen, drawn in CSS pixels. */
function surface(s){const c=canvas(s.w*s.dpr,s.h*s.dpr),g=c.getContext('2d');g.setTransform(s.dpr,0,0,s.dpr,0,0);return {c,g};}
const gradient=(g,x0,y0,x1,y1,stops)=>{const s=g.createLinearGradient(x0,y0,x1,y1);for(const [at,c] of stops)s.addColorStop(at,c);return s;};
const glow=(g,x,y,r,color,alpha=1)=>{if(r<=0)return;const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,color);s.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=alpha;g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;};
const add=(g,fn)=>{g.save();g.globalCompositeOperation='lighter';fn();g.restore();};
const poly=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
const line=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};

/** Smooth value noise and fractal noise from the scene's own generator. Output is roughly 0–1. */
function noise(R){
 const p=new Uint8Array(512),v=new Float32Array(256);
 for(let i=0;i<256;i++){p[i]=i;v[i]=R();}
 for(let i=255;i>0;i--){const j=R()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]];}
 for(let i=0;i<256;i++)p[i+256]=p[i];
 const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255,u=xf*xf*(3-2*xf),w=yf*yf*(3-2*yf),
  a=v[p[p[X]+Y]],b=v[p[p[X+1]+Y]],c=v[p[p[X]+Y+1]],d=v[p[p[X+1]+Y+1]];return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;};
 const fbm=(x,y,oct=5)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<oct;i++){s+=a*n(x*f+i*17.3,y*f-i*9.1);t+=a;a*=.5;f*=2.03;}return s/t;};
 const ridged=(x,y,oct=5)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<oct;i++){s+=a*(1-Math.abs(n(x*f+i*31.7,y*f)*2-1))**2;t+=a;a*=.5;f*=2.1;}return s/t;};
 return {n,fbm,ridged};
}
/** Paints a soft field at low resolution, one or more layers at once; `fn(x,y,...outs)` sets [r,g,b,alpha]. */
function paint(w,h,res,fn,layers=1){
 const cw=Math.ceil(w/res)+1,ch=Math.ceil(h/res)+1;
 const out=Array.from({length:layers},()=>{const c=canvas(cw,ch),x=c.getContext('2d');return {c,x,img:x.createImageData(cw,ch)};});
 const o=out.map(()=>[0,0,0,0]);
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
  for(const v of o)v[3]=0;fn(i*res,j*res,...o);const k=(j*cw+i)*4;
  for(let l=0;l<layers;l++){const d=out[l].img.data,v=o[l];d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=v[3]*255;}
 }
 for(const l of out)l.x.putImageData(l.img,0,0);
 const result=out.map(l=>Object.assign(l.c,{cell:res}));return layers===1?result[0]:result;
}
const blit=(g,c,x=0,y=0)=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,x,y,c.width*c.cell,c.height*c.cell);};
/** A horizon line from fractal noise; `ridged` (0–1) sharpens it into alpine crests. */
function skyline(N,w,{base,amp,freq,seed,ridged=0,oct=6}){
 const pts=[];for(let x=-12;x<=w+12;x+=3){const u=x*freq;const v=lerp(N.fbm(u,seed,oct),N.ridged(u,seed+40,oct),ridged);pts.push([x,base-amp*(v-.3)*1.8]);}
 pts.at=x=>{const i=clamp((x+12)/3,0,pts.length-1.001),a=Math.floor(i);return lerp(pts[a][1],pts[a+1][1],i-a);};return pts;
}
function landPath(g,pts,h){g.beginPath();g.moveTo(pts[0][0],h+4);for(const [x,y] of pts)g.lineTo(x,y);g.lineTo(pts[pts.length-1][0],h+4);g.closePath();}
/** Vignette and fine film grain, painted once into the still layer. */
function finish(s,g,{vignette=.55,grain=.035}={}){
 const {w,h,R}=s,v=g.createRadialGradient(w/2,h*.48,Math.min(w,h)*.3,w/2,h*.48,Math.hypot(w,h)*.62);
 v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${vignette})`);g.fillStyle=v;g.fillRect(0,0,w,h);
 const t=canvas(160,160),x=t.getContext('2d'),img=x.createImageData(160,160);
 for(let i=0;i<img.data.length;i+=4){img.data[i]=img.data[i+1]=img.data[i+2]=R()*255;img.data[i+3]=255;}
 x.putImageData(img,0,0);g.save();g.globalAlpha=grain;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,w,h);g.restore();
}
function sparkle(g,x,y,size,alpha,color='255,244,214'){
 if(alpha<=0)return;g.save();g.globalCompositeOperation='lighter';glow(g,x,y,size*1.6,`rgba(${color},${.45*alpha})`);
 g.globalAlpha=alpha;g.fillStyle=`rgb(${color})`;g.beginPath();
 g.moveTo(x,y-size);g.quadraticCurveTo(x,y,x+size,y);g.quadraticCurveTo(x,y,x,y+size);g.quadraticCurveTo(x,y,x-size,y);g.quadraticCurveTo(x,y,x,y-size);g.fill();g.restore();
}

// ── Dragon's vault: gold rains from a cavern ceiling onto a dragon's hoard ──────────────────────────────────────
const GOLD_DARK=[46,24,5],GOLD_MID=[198,138,34],GOLD_LIGHT=[255,234,160];
const goldAt=L=>L<.6?mix(GOLD_DARK,GOLD_MID,L/.6):mix(GOLD_MID,GOLD_LIGHT,(L-.6)/.4);
/** A coin lying in the pile, seen from above at an angle, lit by `L` (0 dark – 1 bright). */
function lyingCoin(g,x,y,r,L,rot=0,upright=false){
 const rx=upright?r*.38:r,ry=upright?r:r*.46,face=goldAt(L),edge=goldAt(L*.5),hi=goldAt(Math.min(1,L+.32));
 g.fillStyle=rgb(edge);g.beginPath();g.ellipse(x+(upright?r*.14:0),y+(upright?0:r*.17),rx,ry,rot,0,TAU);g.fill();
 const f=g.createLinearGradient(x-rx,y-ry,x+rx*.6,y+ry);f.addColorStop(0,rgb(hi));f.addColorStop(.55,rgb(face));f.addColorStop(1,rgb(edge));
 g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill();
 if(r>3){g.strokeStyle=rgb(edge,.65);g.lineWidth=Math.max(.6,r*.09);g.beginPath();g.ellipse(x,y,rx*.7,ry*.7,rot,0,TAU);g.stroke();}
 if(L>.55){g.fillStyle=`rgba(255,250,228,${Math.min(.85,(L-.55)*1.6)})`;g.beginPath();g.ellipse(x-rx*.33,y-ry*.35,rx*.3,ry*.22,rot,0,TAU);g.fill();}
}
function gem(g,x,y,r,c){
 const P=[[0,-1],[.72,-.42],[.72,.38],[0,1],[-.72,.38],[-.72,-.42]].map(([a,b])=>[x+a*r,y+b*r*.82]),C=[x,y-r*.1];
 add(g,()=>glow(g,x,y,r*3,rgb(c,.28)));
 g.fillStyle=rgb(mix(c,[0,0,0],.55));poly(g,P);
 g.fillStyle=rgb(mix(c,[0,0,0],.25));poly(g,[P[1],P[2],P[3],C]);
 g.fillStyle=rgb(c);poly(g,[P[5],P[0],P[1],C]);
 g.fillStyle=rgb(mix(c,[255,255,255],.45));poly(g,[P[0],P[1],C]);
 g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-r*.25,y-r*.45,r*.18,r*.1,-.5,0,TAU);g.fill();
}
function sword(g,x,y,len,ang){
 g.save();g.translate(x,y);g.rotate(ang);const bw=len*.045;
 g.fillStyle=gradient(g,-bw,0,bw,0,[[0,'#4a525d'],[.42,'#eef3f8'],[.56,'#a9b3bf'],[1,'#3d444d']]);
 poly(g,[[-bw,-len*.1],[bw,-len*.1],[bw,len*.55],[0,len*.64],[-bw,len*.55]]);
 g.fillStyle='rgba(40,46,56,.45)';g.fillRect(-bw*.14,-len*.1,bw*.28,len*.6);
 const gold=gradient(g,0,-len*.15,0,-len*.08,[[0,'#fff0b8'],[.5,'#d9a23a'],[1,'#6e440a']]);
 g.fillStyle=gold;g.beginPath();g.roundRect(-len*.14,-len*.14,len*.28,len*.045,len*.022);g.fill();
 g.fillStyle=gradient(g,-bw,0,bw,0,[[0,'#2a160d'],[.5,'#5b3220'],[1,'#20110a']]);g.fillRect(-bw*.75,-len*.34,bw*1.5,len*.2);
 g.fillStyle='rgba(0,0,0,.4)';for(let i=1;i<7;i++)g.fillRect(-bw*.75,-len*.34+i*len*.028,bw*1.5,len*.007);
 g.fillStyle=gold;g.beginPath();g.arc(0,-len*.36,bw*1.25,0,TAU);g.fill();
 g.fillStyle='#c22a3c';g.beginPath();g.arc(0,-len*.36,bw*.55,0,TAU);g.fill();
 g.restore();
}
function crown(g,x,y,s,ang){
 g.save();g.translate(x,y);g.rotate(ang);
 const gold=gradient(g,-s,-s,s,s*.4,[[0,'#fff3c0'],[.38,'#e9b43c'],[1,'#6e430a']]);
 g.fillStyle=gold;g.beginPath();g.moveTo(-s,0);g.lineTo(-s*1.02,-s*.58);g.lineTo(-s*.62,-s*.24);g.lineTo(-s*.32,-s*.8);g.lineTo(0,-s*.3);g.lineTo(s*.32,-s*.8);g.lineTo(s*.62,-s*.24);g.lineTo(s*1.02,-s*.58);g.lineTo(s,0);g.quadraticCurveTo(0,s*.28,-s,0);g.fill();
 g.fillStyle='rgba(90,52,6,.55)';g.fillRect(-s,-s*.14,s*2,s*.07);
 for(const [px,py] of [[-1.02,-.58],[-.32,-.8],[.32,-.8],[1.02,-.58]]){g.fillStyle='#ffe9a8';g.beginPath();g.arc(px*s,py*s,s*.085,0,TAU);g.fill();}
 for(const [px,c] of [[-.55,'#2f7de0'],[0,'#d62f4a'],[.55,'#2fbf71']]){g.fillStyle=c;g.beginPath();g.ellipse(px*s,-s*.06,s*.1,s*.075,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(px*s-s*.03,-s*.08,s*.025,0,TAU);g.fill();}
 g.restore();
}
function goblet(g,x,y,s){
 const gold=gradient(g,x-s*.6,0,x+s*.6,0,[[0,'#6a400a'],[.3,'#ffe7a0'],[.55,'#d8a238'],[1,'#5a3608']]);g.fillStyle=gold;
 g.beginPath();g.moveTo(x-s*.55,y-s*1.6);g.quadraticCurveTo(x-s*.55,y-s*.9,x-s*.1,y-s*.75);g.lineTo(x-s*.08,y-s*.2);g.quadraticCurveTo(x-s*.45,y-s*.1,x-s*.45,y);g.lineTo(x+s*.45,y);g.quadraticCurveTo(x+s*.45,y-s*.1,x+s*.08,y-s*.2);g.lineTo(x+s*.1,y-s*.75);g.quadraticCurveTo(x+s*.55,y-s*.9,x+s*.55,y-s*1.6);g.closePath();g.fill();
 g.fillStyle='#4a2a06';g.beginPath();g.ellipse(x,y-s*1.6,s*.55,s*.12,0,0,TAU);g.fill();
 gem(g,x,y-s*1.15,s*.16,[220,40,70]);
}
/** A sleeping dragon curled on the hoard, facing left. Returns where its eye is. */
function dragon(g,x0,y0,u){
 const P=(x,y)=>[x0+x*u,y0+y*u],M=(x,y)=>g.moveTo(...P(x,y)),L=(x,y)=>g.lineTo(...P(x,y)),
  C=(a,b,c,d,e,f)=>g.bezierCurveTo(...P(a,b),...P(c,d),...P(e,f)),Q=(a,b,c,d)=>g.quadraticCurveTo(...P(a,b),...P(c,d));
 const skin=gradient(g,0,y0-u,0,y0+u*.1,[[0,'#2a1a14'],[.6,'#140c09'],[1,'#0a0605']]);
 // Folded wing behind the body.
 g.beginPath();M(-.02,-.44);Q(.0,-.82,.2,-.92);Q(.45,-.9,.7,-.7);Q(.6,-.62,.55,-.44);Q(.46,-.54,.36,-.45);Q(.27,-.55,.16,-.45);Q(.08,-.5,-.02,-.44);g.closePath();
 g.fillStyle=gradient(g,0,y0-u*.95,0,y0-u*.4,[[0,'#4a2c1e'],[.5,'#24150f'],[1,'#120a08']]);g.fill();
 g.strokeStyle='#0c0706';g.lineCap='round';g.lineWidth=u*.02;for(const [x,y,cx,cy] of [[.55,-.44,.42,-.72],[.36,-.45,.3,-.7],[.16,-.45,.18,-.7]]){g.beginPath();M(.2,-.92);Q(cx,cy,x,y);g.stroke();}
 g.lineWidth=u*.04;g.beginPath();M(-.02,-.44);Q(.0,-.82,.2,-.92);Q(.45,-.9,.7,-.7);g.stroke();
 g.strokeStyle='rgba(255,190,120,.35)';g.lineWidth=u*.008;g.beginPath();M(.0,-.6);Q(.03,-.84,.2,-.935);Q(.45,-.92,.7,-.715);g.stroke();
 g.fillStyle='#0c0706';g.beginPath();M(.2,-.92);L(.24,-1.0);L(.25,-.92);g.closePath();g.fill();
 const body=()=>{g.beginPath();M(1.12,.12);C(.95,-.1,.72,-.3,.45,-.4);C(.25,-.5,0,-.5,-.15,-.42);C(-.3,-.36,-.38,-.57,-.52,-.5);C(-.6,-.46,-.63,-.39,-.66,-.35);
  L(-.86,-.25);Q(-.92,-.2,-.86,-.16);L(-.66,-.15);C(-.55,-.14,-.46,-.24,-.36,-.19);C(-.28,-.14,-.3,-.04,-.25,.12);g.closePath();};
 // Rim light from the shaft of light above, then the body.
 g.save();g.translate(0,-u*.016);body();g.fillStyle='rgba(255,196,120,.55)';g.fill();g.restore();
 body();g.fillStyle=skin;g.fill();
 // Back spines and horns.
 g.fillStyle='#1d120d';
 for(const [x,y,s] of [[.95,-.13,.035],[.82,-.24,.045],[.68,-.32,.055],[.53,-.38,.06],[.38,-.44,.065],[.22,-.48,.065],[.06,-.48,.06],[-.08,-.45,.05],[-.32,-.5,.045],[-.44,-.54,.045]]){
  g.beginPath();M(x-s*.6,y+s*.2);L(x+s*.5,y-s*1.5);L(x+s*.7,y+s*.25);g.closePath();g.fill();}
 g.beginPath();M(-.6,-.41);Q(-.52,-.55,-.4,-.62);Q(-.5,-.5,-.55,-.38);g.closePath();g.fill();
 g.beginPath();M(-.66,-.37);Q(-.62,-.5,-.52,-.58);Q(-.6,-.47,-.62,-.35);g.closePath();g.fill();
 // Scale texture: faint arcs along the flank.
 g.strokeStyle='rgba(255,190,120,.05)';g.lineWidth=1;
 for(let i=0;i<40;i++){const t=i/40,[x,y]=P(.9-t*1.05,-.2-Math.sin(t*Math.PI)*.22);g.beginPath();g.arc(x,y,u*.03,0,Math.PI);g.stroke();}
 return P(-.7,-.28);
}
function flame(g,x,y,size,t,seed){
 const flick=Math.sin(t*11+seed)*.5+Math.sin(t*17.3+seed*2)*.3+Math.sin(t*4.1+seed)*.2;
 add(g,()=>{
  glow(g,x,y-size*.8,size*7,'rgba(255,128,40,.16)',.85+.15*flick);glow(g,x,y-size*.6,size*2.4,'rgba(255,190,90,.45)',.85+.15*flick);
  for(const [sc,col] of [[1,'rgba(255,84,20,.7)'],[.7,'rgba(255,160,48,.85)'],[.4,'rgba(255,240,200,.95)']]){
   const fh=size*2.4*sc*(1+.14*flick),fw=size*.72*sc,lean=Math.sin(t*5.3+seed)*size*.3*sc;
   g.fillStyle=col;g.beginPath();g.moveTo(x-fw,y);g.bezierCurveTo(x-fw,y-fh*.45,x+lean-fw*.25,y-fh*.68,x+lean,y-fh);g.bezierCurveTo(x+lean+fw*.25,y-fh*.68,x+fw,y-fh*.45,x+fw,y);g.quadraticCurveTo(x,y+fw*.45,x-fw,y);g.fill();
  }
 });
}
const vault={
 build(s){
  const {g,w,h,R,N}=s,narrow=w<760;
  const k=narrow?.55:1,peaks=[[.17,.27*k,.17],[.84,.24*k,.15],[.5,.08*k,.22],[.33,.12*k,.1],[.67,.12*k,.1]];
  const surf=s.surface=x=>h*.99-peaks.reduce((n,[c,top,wide])=>n+h*top*Math.exp(-(((x/w-c)/wide)**2)),0)-N.n(x*.035,7.7)*h*.018;
  const pw=narrow?Math.max(24,w*.07):Math.max(46,w*.052);
  const lamps=s.lamps=(narrow?[pw*.55,w-pw*.55]:[w*.065,w*.935]).map(x=>[x,h*(narrow?.3:.36)]);
  const B=s.beam=narrow?{x0:w*.62,x1:w*.74,top:w*.1,bottom:w*.34}:{x0:w*.26,x1:w*.19,top:w*.045,bottom:w*.17};
  const warm=(x,y)=>{let L=0;for(const [lx,ly] of lamps){const d=Math.hypot(x-lx,(y-ly)*1.15)/Math.max(w,h);L+=.6*Math.max(0,1-d*3.4)**2;}
   const above=surf(x)-y;if(above>0)L+=.85*Math.max(0,1-above/(h*.42))**2.2;return L;};
  // Cavern rock: layered strata and fissures, warmed by the hoard and the braziers, cool in the shadows.
  blit(g,paint(w,h,s.res,(x,y,o)=>{
   const st=N.fbm(x*.0032+y*.0011,y*.013,5),cr=1-Math.abs(N.fbm(x*.008+11,y*.008+3,4)*2-1),v=.25+st*.75-cr**14*.7,L=warm(x,y),dark=1-.55*Math.max(0,1-y/(h*.55));
   set(o,[(10+v*26+L*175)*dark,(10+v*18+L*104)*dark,(15+v*14+L*34)*dark]);
  }));
  // Stalactites hanging from the ceiling, lit at the tips.
  for(let i=0,n=narrow?8:16;i<n;i++){const x=(i+R()*.8)/n*w,len=h*(.05+R()**2*.17),bw=len*(.22+R()*.18),tx=x+(R()-.5)*bw*.3;
   g.fillStyle=gradient(g,0,0,0,len,[[0,'#070505'],[.75,'#21150e'],[1,'#3f2817']]);g.beginPath();g.moveTo(x-bw,-2);g.quadraticCurveTo(x-bw*.25,len*.6,tx,len);g.quadraticCurveTo(x+bw*.3,len*.55,x+bw,-2);g.closePath();g.fill();}
  g.fillStyle=gradient(g,0,0,0,h*.14,[[0,'rgba(3,2,2,.95)'],[1,'rgba(3,2,2,0)']]);g.fillRect(0,0,w,h*.14);
  // A shaft of daylight through a crack in the ceiling, soft at the edges.
  add(g,()=>{for(const [spread,a] of [[1.5,.035],[1.15,.05],[.8,.07]]){
   g.fillStyle=gradient(g,0,0,0,h,[[0,`rgba(255,228,176,${a*1.6})`],[.75,`rgba(255,204,130,${a*.6})`],[1,'rgba(255,200,120,0)']]);
   poly(g,[[B.x0-B.top*spread/2,0],[B.x0+B.top*spread/2,0],[B.x1+B.bottom*spread/2,h],[B.x1-B.bottom*spread/2,h]]);}});
  // Carved pillars with braziers, lit on the side that faces the hoard.
  lamps.forEach(([x,ly],i)=>{
   const inner=i===0?1:-1,stops=inner>0?[[0,'#050303'],[.5,'#24180f'],[.86,'#6b4826'],[1,'#3a2716']]:[[0,'#3a2716'],[.14,'#6b4826'],[.5,'#24180f'],[1,'#050303']];
   g.fillStyle=gradient(g,x-pw/2,0,x+pw/2,0,stops);g.fillRect(x-pw/2,h*.1,pw,h*.9);
   for(let f=1;f<5;f++){const fx=x-pw/2+pw*f/5;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(fx-1.2,h*.14,2.4,h);g.fillStyle='rgba(255,196,130,.06)';g.fillRect(fx+1.2,h*.14,1.2,h);}
   g.fillStyle=gradient(g,x-pw*.8,0,x+pw*.8,0,stops);g.fillRect(x-pw*.8,h*.075,pw*1.6,h*.035);g.fillRect(x-pw*.64,h*.11,pw*1.28,h*.016);
   g.fillStyle=gradient(g,0,h*.1,0,h*.5,[[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']]);g.fillRect(x-pw*.8,h*.075,pw*1.6,h*.43);
   const by=ly+pw*.3;g.fillStyle=gradient(g,x-pw*.6,0,x+pw*.6,0,[[0,'#0d0806'],[.5,'#3a2516'],[1,'#0d0806']]);
   g.beginPath();g.moveTo(x-pw*.62,by-pw*.32);g.quadraticCurveTo(x,by+pw*.3,x+pw*.62,by-pw*.32);g.closePath();g.fill();
   g.fillStyle='#6b4a28';g.fillRect(x-pw*.66,by-pw*.36,pw*1.32,pw*.07);g.fillStyle='#1a110b';g.fillRect(x-pw*.08,by,pw*.16,pw*.5);
   lamps[i][1]=by-pw*.34;
  });
  add(g,()=>{for(const [x,y] of lamps)glow(g,x,y,h*.35,'rgba(255,140,50,.16)');});
  // The dragon sleeping on the far hoard (wide screens; phones only see its eyes in the dark).
  s.eye=narrow?null:dragon(g,w*.835,h*.71,Math.min(w*.17,h*.3));
  // The hoard: a shaded mass, then thousands of lit coins back to front, treasures and gems.
  g.fillStyle=gradient(g,0,h*.55,0,h,[[0,'#8c5c12'],[.5,'#4e3008'],[1,'#1c1003']]);g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4)g.lineTo(x,surf(x)+3);g.lineTo(w,h);g.closePath();g.fill();
  s.light=(x,y)=>{const depth=clamp((y-surf(x))/(h*.2)),bx=lerp(B.x0,B.x1,y/h),bw=lerp(B.top,B.bottom,y/h)*.7;let L=.95-depth*.78;
   L+=.22*Math.max(0,1-Math.abs(x-bx)/bw);for(const [lx,ly] of lamps)L+=.22*Math.max(0,1-Math.hypot(x-lx,y-ly)/(w*.28));return clamp(L+(N.n(x*.08,y*.08)-.5)*.32);};
  if(!narrow)sword(g,w*.235,surf(w*.235)+h*.01,h*.24,.22);else sword(g,w*.2,surf(w*.2)+h*.01,h*.14,.2);
  const coins=[];for(let i=0,n=Math.round(w*h/430*Math.min(1.2,s.budget+.25));i<n;i++){const x=R()*w,top=surf(x);if(top>=h)continue;const y=top+(h-top)*R()**2.3;
   coins.push([x,y,(2.8+R()*3)*(.7+.75*y/h)*(narrow?.85:1),(R()-.5)*.7,R()<.035]);}
  coins.sort((a,b)=>a[1]-b[1]);for(const [x,y,r,rot,up] of coins)lyingCoin(g,x,y,r,s.light(x,y),rot,up);
  const gx=narrow?[.12,.3,.7,.88]:[.08,.14,.22,.3,.38,.62,.72,.79,.9,.95];
  gx.forEach((p,i)=>{const x=p*w+(R()-.5)*20,y=surf(x)+h*(.01+R()*.06);gem(g,x,y,(narrow?4:6)+R()*4,[[220,40,70],[40,190,110],[60,120,240],[170,80,240]][i%4]);});
  crown(g,w*.1,surf(w*.1)+h*.012,narrow?14:Math.min(28,w*.02),-.18);
  if(!narrow)goblet(g,w*.72,surf(w*.72)+h*.012,Math.min(26,w*.018));
  // Warm bounce light glowing off the top of the hoard.
  add(g,()=>{for(const [px,a] of narrow?[[.15,.2],[.85,.18]]:[[.17,.22],[.84,.18],[.5,.08]])glow(g,px*w,surf(px*w)+h*.04,w*(narrow?.5:.24),`rgba(255,190,70,${a})`);});
  finish(s,g,{vignette:.6});
  s.falling=[];s.glints=[];s.spawn=0;s.eyes={wait:4+R()*6,t:0,x:0,y:0};
  s.motes=Array.from({length:Math.round(50*s.budget)},()=>({t:R(),off:R()-.5,speed:.012+R()*.02,p:R()*TAU,size:.6+R()*1.4}));
 },
 step(s,dt){
  const {w,h,R,budget}=s;s.spawn+=dt*6*budget;
  while(s.spawn>=1){s.spawn--;s.falling.push({x:R()*w,y:-14,vx:(R()-.5)*30,vy:60+R()*80,r:5+R()*3.5,phase:R()*TAU,spin:5+R()*8,bounced:false});}
  const gravity=h*.9;
  for(const c of s.falling){c.vy=Math.min(c.vy+gravity*dt,h*1.1);c.x+=c.vx*dt;c.y+=c.vy*dt;c.phase+=c.spin*dt;
   const floor=s.surface(c.x)+3;
   if(c.y>=floor){
    if(!c.bounced&&c.vy>h*.3){c.bounced=true;c.vy*=-.25;c.y=floor;c.spin*=.4;s.glints.push({x:c.x,y:floor,t:0});}
    else{const y=floor+R()*3;lyingCoin(s.g,c.x,y,c.r*.85,s.light(c.x,y),(R()-.5)*.6);c.done=true;}
   }}
  s.falling=s.falling.filter(c=>!c.done);
  if(R()<dt*3.5*budget){const x=R()*w;s.glints.push({x,y:s.surface(x)+6+R()*30,t:0});}
  for(const gl of s.glints)gl.t+=dt*1.8;s.glints=s.glints.filter(gl=>gl.t<1);
  for(const m of s.motes){m.t+=m.speed*dt;if(m.t>1)m.t-=1;}
  const e=s.eyes;
  if(e.wait>0){e.wait-=dt;if(e.wait<=0){e.t=0;if(!s.eye){const left=R()<.5;e.x=w*(left?.05+R()*.15:.8+R()*.15);e.y=h*(.12+R()*.2);}}}
  else{e.t+=dt;if(e.t>8)e.wait=12+R()*12;}
 },
 draw(s,g,t){
  const {w,h}=s,B=s.beam;
  s.lamps.forEach(([x,y],i)=>flame(g,x,y,Math.max(7,w*.007),t,i*3.1));
  add(g,()=>{for(const m of s.motes){const y=m.t*h,x=lerp(B.x0,B.x1,m.t)+m.off*lerp(B.top,B.bottom,m.t)+Math.sin(t*.6+m.p)*10,a=.25+.35*Math.sin(t*1.3+m.p*3);
   g.fillStyle=`rgba(255,230,180,${Math.max(0,a)})`;g.beginPath();g.arc(x,y,m.size,0,TAU);g.fill();}});
  for(const c of s.falling){
   const cs=Math.cos(c.phase),wx=Math.max(1,c.r*Math.abs(cs)),edge=c.r*.25*Math.abs(Math.sin(c.phase));
   if(c.vy>0){g.fillStyle=gradient(g,0,c.y-c.vy*.07,0,c.y,[[0,'rgba(255,210,120,0)'],[1,'rgba(255,210,120,.18)']]);g.fillRect(c.x-wx*.5,c.y-c.vy*.07,wx,c.vy*.07);}
   g.fillStyle='#6a4208';g.beginPath();g.ellipse(c.x+edge*(cs>=0?1:-1),c.y,wx,c.r,0,0,TAU);g.fill();
   g.fillStyle=gradient(g,c.x-wx,c.y-c.r,c.x+wx,c.y+c.r,[[0,'#fff3c4'],[.4,cs>0?'#f4c44c':'#d39a28'],[1,'#7e520c']]);g.beginPath();g.ellipse(c.x,c.y,wx,c.r,0,0,TAU);g.fill();
   if(wx>c.r*.5){g.strokeStyle='rgba(120,72,10,.55)';g.lineWidth=1;g.beginPath();g.ellipse(c.x,c.y,wx*.7,c.r*.7,0,0,TAU);g.stroke();}
  }
  for(const gl of s.glints)sparkle(g,gl.x,gl.y,10*(1-gl.t)+2,Math.sin(gl.t*Math.PI));
  const e=s.eyes;if(e.wait<=0){
   const fade=Math.max(0,Math.min(1,e.t/1.5,(8-e.t)/1.5)),open=Math.abs(e.t-4)<.1?.08:1,[ex,ey]=s.eye??[e.x,e.y],pair=s.eye?[0]:[-17,17],sz=s.eye?Math.min(w*.17,h*.3)*.045:9;
   for(const dx of pair){add(g,()=>{glow(g,ex+dx,ey,sz*3.4,'rgba(255,150,20,.55)',fade);});
    g.globalAlpha=fade;g.fillStyle=gradient(g,ex+dx-sz,ey,ex+dx+sz,ey,[[0,'#ff8a0a'],[.5,'#ffe27a'],[1,'#ff8a0a']]);g.beginPath();g.ellipse(ex+dx,ey,sz,sz*.5*open,-.12,0,TAU);g.fill();
    g.fillStyle='#160700';g.beginPath();g.ellipse(ex+dx,ey,sz*.16,sz*.45*open,0,0,TAU);g.fill();g.globalAlpha=1;}
  }
 }
};

// ── Solar system: painted planets circle a burning sun beneath a nebula ────────────────────────────────────────
const PLANETS=[
 {a:.16,r:6,period:24,kind:'rock'},
 {a:.25,r:8,period:38,kind:'venus',air:[255,220,160,.5]},
 {a:.35,r:8.5,period:52,kind:'earth',air:[120,180,255,.75]},
 {a:.46,r:6.5,period:70,kind:'mars',air:[255,160,120,.35]},
 {a:.62,r:19,period:105,kind:'giant',ring:true},
 {a:.8,r:13,period:140,kind:'ice',air:[150,230,255,.55]}
];
function planetColor(N,kind,lon,lat){
 const u=lon*1.6,v=lat*1.6;
 switch(kind){
  case 'rock':{const n=N.fbm(u*2+4,v*2,5),cr=N.ridged(u*3+9,v*3,3);return mix([62,58,56],[196,186,172],n*1.15-cr**4*.4);}
  case 'venus':{const n=N.fbm(u*1.2+N.fbm(u,v*4,3)*2,v*5,5);return mix([160,112,58],[248,222,168],n*1.2-.1);}
  case 'earth':{const n=N.fbm(u*1.3+20,v*1.3,6),cl=N.fbm(u*2.2+40+v,v*3.2,5);
   let c=n>.53?mix([58,108,48],[168,140,90],(n-.53)*5):mix([8,34,92],[28,96,176],n*1.5);if(Math.abs(lat)>1.22)c=[232,240,250];return mix(c,[246,248,255],smooth(.5,.7,cl)*.9);}
  case 'mars':{const n=N.fbm(u*1.8+60,v*1.8,5);let c=mix([112,40,22],[222,126,74],n*1.2-.05);if(Math.abs(lat)>1.32)c=[242,232,226];return c;}
  case 'giant':{const turb=N.fbm(u*1.5+80,v*6,4),b=Math.sin(lat*15+turb*4)*.5+.5;return mix(mix([150,108,64],[244,222,178],b),[200,150,100],N.fbm(u*4,v*12,3)*.3);}
  default:{const b=Math.sin(lat*8+N.fbm(u+90,v*5,3)*2)*.5+.5;return mix([70,150,190],[176,228,238],b*.6+.2);}
 }
}
function planetSprite(N,kind,r,dpr){
 const S=Math.max(8,Math.ceil(r*2*dpr)),c=canvas(S,S),x=c.getContext('2d'),img=x.createImageData(S,S),d=img.data,R0=S/2;
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const nx=(i+.5-R0)/R0,ny=(j+.5-R0)/R0,q=nx*nx+ny*ny;if(q>=1)continue;
  const col=planetColor(N,kind,Math.atan2(nx,Math.sqrt(1-q)),Math.asin(ny)),k=(j*S+i)*4;
  d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=255*clamp((1-Math.sqrt(q))*R0*1.5);
 }
 x.putImageData(img,0,0);return c;
}
const solar={
 build(s){
  const {g,w,h,R,N}=s,narrow=w<760;
  const [cx,cy]=s.sun=narrow?[w*.5,h*1.04]:[w*.12,h*.55];const k=s.scale=Math.max(w,h)*(narrow?1.15:1);
  // Deep space with a nebula of warped dust: violet and teal clouds, dark dust lanes, a band of the galaxy.
  blit(g,paint(w,h,s.res,(x,y,o)=>{
   const u=x/w*3.2,v=y/h*3.2,qx=N.fbm(u+1.7,v+9.2,4),qy=N.fbm(u+8.3,v+2.8,4),n=N.fbm(u+qx*2,v+qy*2,6),hue=N.fbm(u*.5+3,v*.5,3);
   const band=Math.exp(-(((y/h-(.18+x/w*.55))/.2)**2)),lane=smooth(.5,.7,N.fbm(u*2+30,v*2,5))*band;
   const dens=Math.max(0,n-.38)*2.6*(.35+band*.95)*(1-lane*.75),sunWarm=Math.max(0,1-Math.hypot(x-cx,y-cy)/(k*.5))**2;
   const neb=mix([150,52,140],[38,128,176],smooth(.35,.65,hue)),c=mix([3,4,12],neb,dens*.75);
   set(o,[c[0]+band*14+sunWarm*90,c[1]+band*12+sunWarm*50,c[2]+band*20+sunWarm*14]);
  }));
  // Stars, denser in the galactic band; the brightest have a soft halo and a four-point flare.
  for(let i=0,n=w*h/900;i<n;i++){const x=R()*w,y=R()*h,band=Math.exp(-(((y/h-(.18+x/w*.55))/.2)**2));if(R()>.35+band*.65)continue;
   const big=R(),c=R()<.2?'200,220,255':R()<.15?'255,220,190':'255,255,255';g.fillStyle=`rgba(${c},${.25+R()*.7})`;const r=big<.96?.5+R()*.5:1.2;g.fillRect(x,y,r,r);
   if(big>.993)sparkle(g,x,y,5+R()*5,.8,c);}
  g.strokeStyle='rgba(170,190,255,.07)';g.lineWidth=1;for(const {a} of PLANETS){g.beginPath();g.ellipse(cx,cy,a*k,a*k*.38,0,0,TAU);g.stroke();}
  // The sun: wide corona, then a limb-darkened, granulated disc.
  const sr=k*.042;
  add(g,()=>{glow(g,cx,cy,k*.42,'rgba(255,120,40,.16)');glow(g,cx,cy,k*.2,'rgba(255,170,70,.32)');glow(g,cx,cy,sr*2.2,'rgba(255,230,170,.8)');});
  const disc=g.createRadialGradient(cx-sr*.2,cy-sr*.2,0,cx,cy,sr);disc.addColorStop(0,'#fffef2');disc.addColorStop(.55,'#ffe9a8');disc.addColorStop(.88,'#ffb24e');disc.addColorStop(1,'#ff8a2a');
  g.fillStyle=disc;g.beginPath();g.arc(cx,cy,sr,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(cx,cy,sr,0,TAU);g.clip();g.globalAlpha=.18;g.globalCompositeOperation='multiply';
  blit(g,paint(sr*2,sr*2,Math.max(1.5,s.res*.6),(x,y,o)=>{const n=N.fbm(x*.12,y*.12,3);set(o,[255,200+n*55,150+n*105]);}),cx-sr,cy-sr);g.restore();
  finish(s,g,{vignette:.5,grain:.06});
  s.sprites=PLANETS.map(p=>planetSprite(N,p.kind,p.r*(k/560)*1.3,s.dpr));
  s.ringBands=Array.from({length:18},(_,i)=>(.15+N.n(i*.7,3)*.6)*(i===11?.15:1));
  s.belt=Array.from({length:Math.round(260*Math.min(1.2,s.budget+.2))},()=>({a:.53+R()*.055,th:R()*TAU,size:.6+R()**3*2,c:R()<.5?'180,170,160':'150,130,110',al:.35+R()*.5}));
  s.twinkle=Array.from({length:50},()=>({x:R()*w,y:R()*h,f:.7+R()*2.5,p:R()*TAU}));s.comet={wait:6+R()*8};
 },
 step(s,dt){const c=s.comet,{w,h,R}=s;if(c.wait>0){c.wait-=dt;if(c.wait<=0){c.t=0;c.from=[w*(.35+R()*.6),-30];c.to=[c.from[0]+(R()<.5?-1:1)*w*(.3+R()*.3),h*(.55+R()*.4)];}}else{c.t+=dt/6;if(c.t>=1)c.wait=16+R()*18;}},
 draw(s,g,t){
  const [cx,cy]=s.sun,k=s.scale,sr=k*.042;
  for(const st of s.twinkle){g.globalAlpha=.15+.75*Math.abs(Math.sin(t*st.f+st.p));g.fillStyle='#fff';g.fillRect(st.x,st.y,1.5,1.5);}g.globalAlpha=1;
  // Slowly turning rays and a breathing corona.
  add(g,()=>{g.translate(cx,cy);g.rotate(t*.015);for(let i=0;i<9;i++){const len=k*(.09+.04*Math.sin(i*2.7+t*.25));g.rotate(TAU/9+Math.sin(i)*.2);
    g.fillStyle=gradient(g,0,0,len,0,[[0,'rgba(255,214,150,.07)'],[1,'rgba(255,200,120,0)']]);g.beginPath();g.moveTo(sr*.6,-sr*.45);g.quadraticCurveTo(len*.5,-sr*.12,len,0);g.quadraticCurveTo(len*.5,sr*.12,sr*.6,sr*.45);g.fill();}});
  add(g,()=>glow(g,cx,cy,sr*3.2,'rgba(255,200,110,.3)',.75+.25*Math.sin(t*.7)));
  for(const b of s.belt){const th=b.th+t*.018/b.a;g.fillStyle=`rgba(${b.c},${b.al})`;g.fillRect(cx+Math.cos(th)*b.a*k,cy+Math.sin(th)*b.a*k*.38,b.size,b.size);}
  const bodies=PLANETS.map((p,i)=>{const th=i*1.7+t*TAU/p.period,depth=Math.sin(th);return {...p,i,x:cx+Math.cos(th)*p.a*k,y:cy+depth*p.a*k*.38,r:p.r*(k/560)*1.25*(.86+.14*depth)};}).sort((a,b)=>a.y-b.y);
  const ring=(p,front)=>{g.save();g.translate(p.x,p.y);g.rotate(-.35);s.ringBands.forEach((a,i)=>{const rr=p.r*(1.4+i*.055);g.strokeStyle=`rgba(226,204,160,${a})`;g.lineWidth=p.r*.06;g.beginPath();g.ellipse(0,0,rr,rr*.27,0,front?0:Math.PI,front?Math.PI:TAU);g.stroke();});g.restore();};
  for(const p of bodies){
   const dx=cx-p.x,dy=cy-p.y,d=Math.hypot(dx,dy)||1,lx=dx/d,ly=dy/d;
   if(p.ring)ring(p,false);
   g.drawImage(s.sprites[p.i],p.x-p.r,p.y-p.r,p.r*2,p.r*2);
   g.save();g.beginPath();g.arc(p.x,p.y,p.r+.5,0,TAU);g.clip();
   g.fillStyle=gradient(g,p.x+lx*p.r,p.y+ly*p.r,p.x-lx*p.r,p.y-ly*p.r,[[0,'rgba(255,236,200,.18)'],[.4,'rgba(0,0,0,0)'],[.6,'rgba(1,2,8,.8)'],[1,'rgba(1,2,8,.97)']]);g.fillRect(p.x-p.r-1,p.y-p.r-1,p.r*2+2,p.r*2+2);g.restore();
   if(p.air)add(g,()=>{const a=Math.atan2(ly,lx),[r0,g0,b0,al]=p.air;g.strokeStyle=`rgba(${r0},${g0},${b0},${al})`;g.lineWidth=Math.max(1,p.r*.12);g.beginPath();g.arc(p.x,p.y,p.r*.97,a-1.25,a+1.25);g.stroke();glow(g,p.x+lx*p.r*.6,p.y+ly*p.r*.6,p.r*1.4,`rgba(${r0},${g0},${b0},.12)`);});
   if(p.ring)ring(p,true);
  }
  const c=s.comet;if(c.wait<=0){
   const x=lerp(c.from[0],c.to[0],c.t),y=lerp(c.from[1],c.to[1],c.t),fade=Math.sin(c.t*Math.PI),dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,len=k*.14;
   add(g,()=>{
    g.fillStyle=gradient(g,x,y,x+ux*len,y+uy*len,[[0,`rgba(170,210,255,${.5*fade})`],[1,'rgba(170,210,255,0)']]);poly(g,[[x-uy*3,y+ux*3],[x+ux*len,y+uy*len],[x+uy*3,y-ux*3]]);
    const bx=x+ux*len*.7-uy*len*.15,by=y+uy*len*.7+ux*len*.15;g.fillStyle=gradient(g,x,y,bx,by,[[0,`rgba(255,236,200,${.35*fade})`],[1,'rgba(255,236,200,0)']]);
    g.beginPath();g.moveTo(x-uy*4,y+ux*4);g.quadraticCurveTo(x+ux*len*.4,y+uy*len*.4,bx-uy*10,by+ux*10);g.lineTo(bx+uy*6,by-ux*6);g.quadraticCurveTo(x+ux*len*.3,y+uy*len*.3,x+uy*4,y-ux*4);g.fill();
    glow(g,x,y,14,`rgba(220,240,255,${.8*fade})`);});
  }
 }
};

// ── Sakura shrine: a torii gate and a cherry tree at moonrise, petals on the wind ──────────────────────────────
const PETAL=[[255,196,214],[246,166,196],[255,222,232],[236,150,186]];
function torii(g,x,base,tw){
 const th=tw*1.12,pw=tw*.078,top=base-th,lacquer=px=>gradient(g,px-pw/2,0,px+pw/2,0,[[0,'#4c0d12'],[.35,'#9c2620'],[.72,'#d44a30'],[1,'#6a1616']]);
 for(const px of [x-tw*.33,x+tw*.33]){g.fillStyle=lacquer(px);poly(g,[[px-pw*.5,top+th*.06],[px+pw*.5,top+th*.06],[px+pw*.62,base],[px-pw*.62,base]]);
  g.fillStyle='#120b0e';g.fillRect(px-pw*.72,base-tw*.07,pw*1.44,tw*.07);}
 g.fillStyle=gradient(g,0,base-th*.72,0,base-th*.66,[[0,'#d24a30'],[1,'#6a1616']]);g.fillRect(x-tw*.47,base-th*.72,tw*.94,th*.055);
 g.fillStyle='#1a0f12';g.fillRect(x-pw*.8,base-th*.9,pw*1.6,th*.18);g.strokeStyle='#c99a3c';g.lineWidth=1.2;g.strokeRect(x-pw*.8,base-th*.9,pw*1.6,th*.18);
 g.fillStyle=gradient(g,0,base-th*.94,0,base-th*.88,[[0,'#d84c32'],[1,'#741818']]);g.beginPath();g.moveTo(x-tw*.54,base-th*.88);g.quadraticCurveTo(x,base-th*.9,x+tw*.54,base-th*.88);g.lineTo(x+tw*.55,base-th*.945);g.quadraticCurveTo(x,base-th*.965,x-tw*.55,base-th*.945);g.closePath();g.fill();
 g.fillStyle=gradient(g,0,base-th*1.04,0,base-th*.95,[[0,'#3a2a2c'],[.35,'#1a1012'],[1,'#070405']]);
 g.beginPath();g.moveTo(x-tw*.68,base-th*1.06);g.quadraticCurveTo(x-tw*.4,base-th*.96,x,base-th*.965);g.quadraticCurveTo(x+tw*.4,base-th*.96,x+tw*.68,base-th*1.06);g.lineTo(x+tw*.64,base-th*.99);g.quadraticCurveTo(x+tw*.4,base-th*.935,x,base-th*.94);g.quadraticCurveTo(x-tw*.4,base-th*.935,x-tw*.64,base-th*.99);g.closePath();g.fill();
}
function stoneLantern(g,x,base,sz){
 g.fillStyle=gradient(g,x-sz*.5,0,x+sz*.5,0,[[0,'#1f1a26'],[.6,'#4a4256'],[1,'#25202c']]);
 g.fillRect(x-sz*.42,base-sz*.12,sz*.84,sz*.12);g.fillRect(x-sz*.12,base-sz*.62,sz*.24,sz*.5);g.fillRect(x-sz*.36,base-sz*.72,sz*.72,sz*.1);
 g.fillRect(x-sz*.28,base-sz*1.02,sz*.56,sz*.3);
 g.beginPath();g.moveTo(x-sz*.56,base-sz*1.02);g.quadraticCurveTo(x,base-sz*1.12,x+sz*.56,base-sz*1.02);g.lineTo(x+sz*.2,base-sz*1.26);g.lineTo(x-sz*.2,base-sz*1.26);g.closePath();g.fill();
 g.beginPath();g.arc(x,base-sz*1.3,sz*.07,0,TAU);g.fill();
 g.fillStyle='#ffcf8a';g.fillRect(x-sz*.13,base-sz*.96,sz*.26,sz*.18);return [x,base-sz*.87];
}
function pagoda(g,x,base,sz,color){
 g.fillStyle=color;let y=base,wd=sz;
 for(let i=0;i<5;i++){const bh=sz*.2,rw=wd*1.35;g.fillRect(x-wd*.35,y-bh,wd*.7,bh);y-=bh;
  g.beginPath();g.moveTo(x-rw*.5,y+sz*.02);g.quadraticCurveTo(x-rw*.3,y-sz*.02,x-wd*.3,y-sz*.1);g.lineTo(x+wd*.3,y-sz*.1);g.quadraticCurveTo(x+rw*.3,y-sz*.02,x+rw*.5,y+sz*.02);g.closePath();g.fill();y-=sz*.1;wd*=.84;}
 g.fillRect(x-1,y-sz*.45,2,sz*.45);
}
const shrine={
 build(s){
  const {g,w,h,R,N}=s,narrow=w<760,hor=h*.7;
  const mx=narrow?w*.76:w*.79,my=narrow?h*.12:h*.19,mr=Math.min(w,h)*(narrow?.07:.072);
  g.fillStyle=gradient(g,0,0,0,h,[[0,'#060a24'],[.28,'#141a4a'],[.5,'#382a68'],[.62,'#6e4680'],[.7,'#b46a8c'],[.76,'#ec9e8e'],[1,'#ec9e8e']]);g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){const y=R()**1.6*h*.55;g.fillStyle=`rgba(255,255,255,${(.2+R()*.7)*(1-y/(h*.55))})`;const r=R()<.95?.8:1.5;g.fillRect(R()*w,y,r,r);}
  // Moon with halo, maria and limb shading.
  add(g,()=>{glow(g,mx,my,mr*7,'rgba(170,170,255,.1)');glow(g,mx,my,mr*2.6,'rgba(255,236,220,.22)');});
  blit(g,paint(mr*2,mr*2,Math.max(1,s.res*.5),(x,y,o)=>{const nx=x/mr-1,ny=y/mr-1,q=nx*nx+ny*ny;if(q>1)return;const n=N.fbm(x*.05+50,y*.05,5),limb=Math.sqrt(1-q);
   set(o,mix([168,160,168],[252,246,232],(.55+smooth(.45,.6,n)*.45-(1-limb)*.3)),clamp((1-Math.sqrt(q))*mr*.6));}),mx-mr,my-mr);
  // Painted clouds: thin edges glow with moonlight near the moon and with the sunset lower down.
  blit(g,paint(w,h*.72,s.res,(x,y,o)=>{
   const v=y/h,warp=N.fbm(x*.0012,y*.004,3),n=N.fbm(x*.0021+warp*1.4,y*.0085,6),band=smooth(.06,.2,v)*(1-smooth(.5,.68,v)),a=smooth(.47,.72,n)*band;if(a<=0)return;
   const edge=1-smooth(.5,.8,n),moonLit=Math.max(0,1-Math.hypot(x-mx,(y-my)*1.5)/(w*.45))**2,low=smooth(.3,.6,v);
   let c=mix([34,30,74],[128,70,118],low);c=mix(c,[255,176,162],edge*low*.75);c=mix(c,[232,228,255],edge*moonLit*.85);set(o,c,a*.92);
  }));
  // Mountain ranges fading into the haze, with mist between them and a pagoda on the middle ridge.
  const far=skyline(N,w,{base:hor-h*.02,amp:h*.13,freq:.0035,seed:3}),mid=skyline(N,w,{base:hor+h*.05,amp:h*.1,freq:.005,seed:9}),near=skyline(N,w,{base:hor+h*.13,amp:h*.06,freq:.007,seed:15});
  for(const [pts,top,bottom,mist] of [[far,'#9a6a92','#c88a96',.32],[mid,'#5a3b70','#7c4f7e',.26],[near,'#2b1d42','#3a2650',.18]]){
   landPath(g,pts,h);g.fillStyle=gradient(g,0,Math.min(...pts.map(p=>p[1])),0,h,[[0,top],[.5,bottom],[1,bottom]]);g.fill();
   g.strokeStyle='rgba(255,210,220,.16)';g.lineWidth=1.2;line(g,pts);
   const my2=Math.max(...pts.map(p=>p[1]))-h*.02;g.fillStyle=gradient(g,0,my2-h*.06,0,my2+h*.04,[[0,'rgba(240,170,180,0)'],[.6,`rgba(240,170,180,${mist})`],[1,'rgba(240,170,180,0)']]);g.fillRect(0,my2-h*.06,w,h*.1);
   if(pts===mid){const px=w*(narrow?.18:.3);pagoda(g,px,mid.at(px)+4,Math.min(w,h)*(narrow?.06:.05),'#4a3062');}
  }
  // Foreground ground and the stone path to the gate.
  const ground=h*.9;g.fillStyle=gradient(g,0,ground-h*.03,0,h,[[0,'#1b1228'],[1,'#07040c']]);g.beginPath();g.moveTo(0,h);g.lineTo(0,ground);g.quadraticCurveTo(w*.5,ground-h*.03,w,ground+h*.005);g.lineTo(w,h);g.closePath();g.fill();
  const tx=narrow?w*.8:w*.84,tw=narrow?w*.34:Math.min(w*.17,300),base=h*.94;
  g.fillStyle='rgba(120,100,130,.25)';for(let i=0;i<9;i++){const t=i/9,yy=base+h*.06*t,ww=tw*(.25+t*.5);g.beginPath();g.ellipse(tx,yy,ww*.5,h*.006+t*h*.004,0,0,TAU);g.fill();}
  torii(g,tx,base,tw);
  s.lamps=[stoneLantern(g,tx-tw*.78,base,tw*.32),...(narrow?[]:[stoneLantern(g,tx+tw*.74,base,tw*.32)])];
  add(g,()=>{for(const [x,y] of s.lamps)glow(g,x,y,tw*.7,'rgba(255,170,90,.28)');glow(g,tx,base-tw*.5,tw*.9,'rgba(255,120,80,.08)');});
  // The cherry tree: curved tapered limbs, then blossom clusters shaded in three passes (shadow, body, moonlit tops).
  const tips=[];g.lineCap='round';
  const limb=(x,y,a,len,width,depth)=>{if(depth===0||len<6){tips.push([x,y,width]);return;}
   const bend=(R()-.5)*.5,x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len,cxp=x+Math.cos(a+bend)*len*.5,cyp=y+Math.sin(a+bend)*len*.5;
   g.strokeStyle=gradient(g,x,y,x2,y2,[[0,'#1a0f16'],[1,'#2e1c26']]);g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cxp,cyp,x2,y2);g.stroke();
   if(depth<4)tips.push([x2,y2,width]);
   limb(x2,y2,a-.28-R()*.42,len*(.68+R()*.1),width*.66,depth-1);limb(x2,y2,a+.22+R()*.42,len*(.66+R()*.1),width*.66,depth-1);if(R()<.3)limb(x2,y2,a+(R()-.5)*.3,len*.6,width*.55,depth-1);};
  const ts=Math.min(w,h)*(narrow?.2:.26),rootX=narrow?w*.04:w*.07;
  limb(rootX,ground+h*.01,-1.38,ts*.9,ts*.15,7);
  // Blossom clouds: shadowed underside, pink body, and small moonlit highlights on top only.
  const blooms=[];for(const [x,y,wd] of tips){const n=wd<3?4:2;for(let i=0;i<n;i++)blooms.push([x+(R()-.5)*ts*.2,y+(R()-.5)*ts*.13,ts*(.022+R()*.028),R()]);}
  for(const [color,dx,dy,sc,al,share] of [[[96,40,84],.3,.38,1.1,.55,1],[[214,120,162],.08,.1,.95,.5,1],[[242,166,198],0,-.1,.75,.55,.8],[[255,222,234],-.15,-.4,.38,.6,.35]]){
   for(const [x,y,r,pick] of blooms){if(pick>share)continue;g.fillStyle=rgb(color,al);g.beginPath();g.arc(x+r*dx,y+r*dy,r*sc,0,TAU);g.fill();}}
  for(let i=0;i<180;i++){const x=rootX+(R()-.3)*ts*1.6,y=ground+R()*h*.08;g.fillStyle=rgb(PETAL[i%4],.35+R()*.4);g.beginPath();g.ellipse(x,y,1.5+R()*2,1+R(),R()*3,0,TAU);g.fill();}
  s.tree=[rootX,ground-ts*2.2,ts*1.6];
  finish(s,g,{vignette:.5});
  s.petals=[];s.spawn=0;
  s.flies=Array.from({length:Math.round(24*s.budget)},()=>({x:R()*w,y:h*(.74+R()*.22),p:R()*TAU,f:.4+R()*.8,r:20+R()*40}));
 },
 step(s,dt){const {w,h,R,budget}=s;s.spawn+=dt*10*budget;
  while(s.spawn>=1){s.spawn--;const fromTree=R()<.55,[tx,ty,ts]=s.tree;s.petals.push({x:fromTree?tx+R()*ts:R()*w*1.15-w*.15,y:fromTree?ty+R()*ts*.6:-10,vy:24+R()*30,sway:14+R()*24,f:.6+R()*1.2,p:R()*TAU,rot:R()*TAU,spin:(R()-.5)*2.5,flip:R()*TAU,fs:2+R()*3,size:3+R()*3,c:PETAL[R()*4|0]});}
  for(const p of s.petals){p.y+=p.vy*dt;p.x+=(Math.sin(p.p+p.y*.02*p.f)*p.sway+22)*dt;p.rot+=p.spin*dt;p.flip+=p.fs*dt;}s.petals=s.petals.filter(p=>p.y<h+10&&p.x<w+20);},
 draw(s,g,t){
  for(const [x,y] of s.lamps)add(g,()=>glow(g,x,y,36,'rgba(255,190,110,.4)',.75+.25*Math.sin(t*7+x)*Math.sin(t*3.1)));
  for(const f of s.flies){const x=f.x+Math.sin(t*f.f+f.p)*f.r,y=f.y+Math.cos(t*f.f*.8+f.p)*f.r*.4,a=Math.max(0,Math.sin(t*1.7+f.p*3));add(g,()=>glow(g,x,y,9,`rgba(255,230,150,${.55*a})`));}
  for(const p of s.petals){const sx=Math.cos(p.flip);g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.scale(Math.max(.15,Math.abs(sx)),1);
   const z=p.size;g.fillStyle=rgb(sx>0?p.c:mix(p.c,[150,80,120],.35),.92);g.beginPath();g.moveTo(0,z);g.bezierCurveTo(z*1.1,z*.4,z*.75,-z*.9,z*.18,-z*.78);g.lineTo(0,-z*.5);g.lineTo(-z*.18,-z*.78);g.bezierCurveTo(-z*.75,-z*.9,-z*1.1,z*.4,0,z);g.fill();g.restore();}
 }
};

// ── Thunder peaks: storm clouds roll over snow-capped ranges; lightning lights the sky ─────────────────────────
// Lightning stays slow and soft (one strike every 5–11 s, a gentle sky glow), well under any flash-safety limit.
function boltPath(R,x0,y0,x1,y1,disp,depth){
 let pts=[[x0,y0],[x1,y1]];
 for(let d=0;d<depth;d++){const next=[pts[0]];for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i];next.push([(ax+bx)/2+(R()-.5)*disp,(ay+by)/2+(R()-.5)*disp*.25],[bx,by]);}pts=next;disp*=.56;}
 return pts;
}
const storm={
 build(s){
  const {g,w,h,R,N}=s;
  g.fillStyle=gradient(g,0,0,0,h,[[0,'#06080f'],[.4,'#141c2c'],[.62,'#2c3850'],[.75,'#3c4860'],[1,'#1a2030']]);g.fillRect(0,0,w,h);
  add(g,()=>glow(g,w*.7,h*.66,w*.5,'rgba(120,140,190,.12)'));
  // Two versions of the same clouds: dark storm, and lit by lightning. They drift slowly as one layer.
  [s.clouds,s.litClouds]=paint(w*1.25,h*.68,s.res,(x,y,dark,lit)=>{
   const q=N.fbm(x*.0016,y*.0042,4),n=N.fbm(x*.0015+q*1.8,y*.0044+q*.8,6),v=y/(h*.68),dens=smooth(.34,.66,n)*(1-smooth(.62,1,v));if(dens<=0)return;
   const sh=N.fbm((x+7)*.0015+q*1.8,(y-12)*.0044+q*.8,6),light=clamp((n-sh)*7+.45),under=smooth(.3,.9,v);
   set(dark,mix(mix([16,20,30],[78,92,118],light*.8),[64,74,96],under*.35),dens);
   set(lit,mix([110,124,168],[226,234,255],light),dens*(.55+light*.45));
  },2);
  // Ranges: far and middle are ridged and snow-capped, the near one dark; mist pools at their feet.
  const front=surface(s),f=front.g;s.front=front.c;
  const far=skyline(N,w,{base:h*.6,amp:h*.2,freq:.0032,seed:21,ridged:.75}),mid=skyline(N,w,{base:h*.72,amp:h*.17,freq:.0045,seed:27,ridged:.8}),near=skyline(N,w,{base:h*.87,amp:h*.06,freq:.006,seed:33,ridged:.3});
  s.ridge=mid;
  for(const [pts,rock,snow,haze] of [[far,'#2c3a52','#9fb0cc',.45],[mid,'#18212f','#7c8ca8',.2],[near,'#080b11',null,0]]){
   const peak=Math.min(...pts.map(p=>p[1])),low=Math.max(...pts.map(p=>p[1]));
   landPath(f,pts,h);f.fillStyle=gradient(f,0,peak,0,h,[[0,rock],[1,'#05070b']]);f.fill();
   if(snow){f.save();landPath(f,pts,h);f.clip();
    // Rock faces: slopes that face the upper left catch the light, broken up by strata and fading with depth.
    // Shading is sampled along spurs that run diagonally down and away from each crest, then cut by gullies.
    blit(f,paint(w,h,s.res,(x,y,o)=>{const top=pts.at(x);if(y<top-4)return;const dy=y-top,s0=pts.at(x+6)-pts.at(x-6),xs=x+dy*.9*Math.sign(s0),
      slope=(pts.at(xs+12)-pts.at(xs-12))/24,d=dy/(h*.18),gully=N.ridged((x+dy*.7)*.012,y*.006,4),n=N.fbm(x*.01,y*.02,4);
     const lit=.5+(clamp(.5-slope*1.3+(gully-.5)*.6+(n-.5)*.5)-.5)*(1-smooth(0,1,d));set(o,lit>.5?[190,205,235]:[0,0,8],Math.abs(lit-.5)*.55);}));
    f.beginPath();f.moveTo(pts[0][0],pts[0][1]);for(const [x,y] of pts)f.lineTo(x,y);for(let i=pts.length-1;i>=0;i--){const [x,y]=pts[i];f.lineTo(x,y+h*(.02+.05*N.fbm(x*.02,7,3)));}f.closePath();
    f.fillStyle=gradient(f,0,peak,0,lerp(peak,low,.55),[[0,snow],[1,'rgba(120,140,170,0)']]);f.fill();f.restore();
    f.strokeStyle='rgba(200,215,240,.28)';f.lineWidth=1.2;line(f,pts);}
   if(haze){f.fillStyle=gradient(f,0,low-h*.1,0,low+h*.03,[[0,'rgba(80,95,125,0)'],[.7,`rgba(80,95,125,${haze})`],[1,'rgba(80,95,125,0)']]);f.fillRect(0,low-h*.1,w,h*.13);}
  }
  const fog=paint(w,h*.25,s.res,(x,y,o)=>{const n=N.fbm(x*.003,y*.02,5);set(o,[70,82,108],smooth(.4,.75,n)*.5*Math.sin(Math.PI*clamp(y/(h*.25))));});
  f.globalAlpha=.9;blit(f,fog,0,h*.7);f.globalAlpha=1;
  finish(s,f,{vignette:.45,grain:.06});
  const layer=(n,len,speed,alpha,width)=>Object.assign(Array.from({length:Math.round(n*s.budget)},()=>({x:R()*w*1.4,y:R()*h,len:len*(.8+R()*.4),v:speed*(.85+R()*.3)})),{alpha,width});
  s.rain=[layer(150,9,650,.13,1),layer(120,16,950,.2,1),layer(45,30,1350,.28,1.6)];
  s.strike={wait:1.5+R()*2};
 },
 step(s,dt){
  const {w,h,R}=s;for(const L of s.rain)for(const d of L){d.y+=d.v*dt;d.x-=d.v*.2*dt;if(d.y>h){d.y=-d.len;d.x=R()*w*1.4;}}
  const k=s.strike;
  if(k.wait>0){k.wait-=dt;if(k.wait<=0){k.t=0;const x=w*(R()<.5?.06+R()*.24:.7+R()*.24),y1=s.ridge.at(x);
   k.path=boltPath(R,x+(R()-.5)*40,h*.12,x+(R()-.5)*30,y1,h*.16,6);k.branches=[1,2].map(()=>{const i=4+(R()*(k.path.length-20)|0),[bx,by]=k.path[i];return boltPath(R,bx,by,bx+(R()-.5)*h*.25,by+h*(.08+R()*.12),h*.07,5);});}}
  else{k.t+=dt;if(k.t>.9)k.wait=5+R()*6;}
 },
 draw(s,g,t){
  const {w,h}=s,k=s.strike,drift=-w*.125+Math.sin(t*.025)*w*.1;
  blit(g,s.clouds,drift,0);
  let a=0;if(k.wait<=0){const x=k.t;a=x<.05?1:x<.09?.3:x<.15?.9:Math.max(0,1-(x-.15)/.7);}
  if(a>0){g.globalAlpha=a*.6;blit(g,s.litClouds,drift,0);g.globalAlpha=1;
   add(g,()=>{glow(g,k.path[0][0],k.path[0][1],h*.35,'rgba(150,180,255,.35)',a);g.lineCap='round';g.lineJoin='round';
    for(const [path,width] of [[k.path,2.4],...k.branches.map(b=>[b,1.1])]){
     g.strokeStyle=`rgba(140,170,255,${.35*a})`;g.lineWidth=width*5;line(g,path);
     g.strokeStyle=`rgba(235,242,255,${a})`;g.lineWidth=width;line(g,path);}});}
  g.drawImage(s.front,0,0,w,h);
  if(a>0)add(g,()=>{g.globalAlpha=a*.22;g.drawImage(s.front,0,0,w,h);g.globalAlpha=1;g.fillStyle=`rgba(170,190,255,${.05*a})`;g.fillRect(0,0,w,h);});
  for(const L of s.rain){g.strokeStyle=`rgba(180,198,230,${L.alpha})`;g.lineWidth=L.width;g.beginPath();for(const d of L){g.moveTo(d.x,d.y);g.lineTo(d.x+d.len*.2,d.y-d.len);}g.stroke();}
 }
};

// ── Ember wastes: a volcano breathes smoke and lava under a burning sky ───────────────────────────────────────
const embers={
 build(s){
  const {g,w,h,R,N}=s,narrow=w<760,vx=w*(narrow?.5:.22),vy=h*.44,ground=h*.86;s.crater=[vx,vy];
  g.fillStyle=gradient(g,0,0,0,h,[[0,'#050202'],[.35,'#1a0605'],[.62,'#4a1208'],[.78,'#7a2a0c'],[1,'#2a0a04']]);g.fillRect(0,0,w,h);
  // Ash plume: warped smoke rising from the crater and leaning with the wind, lit orange from below.
  s.plume=paint(w,vy+h*.02,s.res,(x,y,o)=>{
   const rise=vy-y,cx=vx+rise*.38+Math.sin(rise*.012)*24,wd=34+Math.max(0,rise)*.6,mask=Math.exp(-(((x-cx)/wd)**2))*smooth(-h*.02,h*.05,rise),haze=.3*smooth(.55,0,y/h);
   const q=N.fbm(x*.004,y*.004,4),n=N.fbm(x*.0035+q*1.6,y*.005+q,6),dens=clamp((n-.3)*2.6)*(mask*1.25+haze);if(dens<=0)return;
   const sh=N.fbm((x-6)*.0035+q*1.6,(y+9)*.005+q,6),under=clamp((sh-n)*6+.5),heat=Math.max(0,1-Math.max(0,rise)/(h*.42))**1.4;
   set(o,mix(mix([30,21,20],[104,78,70],1-under),[240,104,34],heat*(.45+under*.55)),clamp(dens));
  });
  // Distant ranges, rimmed by the fire glow.
  for(const [base,amp,seed,col] of [[h*.66,h*.12,41,'#2a0c08'],[h*.73,h*.08,47,'#170605']]){const pts=skyline(N,w,{base,amp,freq:.005,seed,ridged:.5});landPath(g,pts,h);g.fillStyle=col;g.fill();g.strokeStyle='rgba(255,110,40,.22)';g.lineWidth=1.2;line(g,pts);}
  // The volcano: a stratovolcano profile (steep near the top, spreading at the foot) with a notched crater.
  const spread=w*(narrow?.6:.36),cw=w*(narrow?.06:.035),H=ground-vy;
  const cone=x=>{const d=Math.abs(x-vx);return d<cw?vy+h*.012*(1-(d/cw)**2):vy+H*((d-cw)/spread)**.62+(N.fbm(x*.02,5,4)-.5)*h*.018;};
  const half=y=>cw+spread*clamp((y-vy)/H)**(1/.62);
  g.save();g.beginPath();g.moveTo(vx-cw-spread*1.1,h);for(let x=vx-cw-spread*1.1;x<=vx+cw+spread*1.1;x+=3)g.lineTo(x,cone(x));g.lineTo(vx+cw+spread*1.1,h);g.closePath();g.clip();
  blit(g,paint(w,h,s.res,(x,y,o)=>{if(y<vy-6)return;const gully=N.ridged((x-vx)/(y-vy+40)*5,y*.003,4),n=N.fbm(x*.012,y*.012,4),heat=Math.max(0,1-Math.hypot(x-vx,(y-vy)*.8)/(h*.45))**2,side=(x-vx)/half(y);
   const c=mix([14,7,6],[84,44,32],n*.6+gully*.45+side*.12);set(o,[c[0]+heat*130,c[1]+heat*40,c[2]+heat*6]);}));
  g.restore();
  g.strokeStyle='rgba(255,120,50,.3)';g.lineWidth=1.4;g.beginPath();for(let x=vx-cw-spread*.5;x<=vx+cw+spread*.5;x+=3){const y=cone(x);x===vx-cw-spread*.5?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();
  s.rivers=[-.72,-.4,-.08,.3,.62].map(f=>{const pts=[];let wob=0;for(let y=vy+h*.01;y<ground-h*.005;y+=5){wob+=(R()-.5)*.05;pts.push([vx+(f+wob*.4)*half(y),y]);}return pts;});
  add(g,()=>{g.lineCap='round';g.lineJoin='round';for(const p of s.rivers){g.strokeStyle='rgba(255,70,10,.16)';g.lineWidth=11;line(g,p);g.strokeStyle='rgba(255,110,30,.5)';g.lineWidth=3;line(g,p);}
   glow(g,vx,vy,h*.2,'rgba(255,100,20,.45)');glow(g,vx,vy+4,cw*1.6,'rgba(255,200,120,.6)');});
  // Foreground basalt plates split by thin glowing cracks.
  const fg=skyline(N,w,{base:ground+h*.04,amp:h*.03,freq:.006,seed:55,ridged:.2});landPath(g,fg,h);g.fillStyle=gradient(g,0,ground,0,h,[[0,'#1e0b06'],[1,'#070302']]);g.fill();
  const pts=[];for(let i=0,n=Math.round(w/80);i<n;i++){const x=(i+R())/n*w,top=fg.at(x);pts.push([x,top+h*.03+R()*(h-top)*.8]);}
  s.cracks=[];for(const p of pts){const near=pts.filter(q=>q!==p).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1])).slice(0,2);
   for(const q of near){if(q[0]<p[0])continue;const c=[p];for(let i=1;i<6;i++)c.push([lerp(p[0],q[0],i/6)+(R()-.5)*8,lerp(p[1],q[1],i/6)+(R()-.5)*5]);c.push(q);s.cracks.push(c);}}
  add(g,()=>{g.lineCap='round';g.lineJoin='round';for(const c of s.cracks){g.strokeStyle='rgba(255,80,10,.1)';g.lineWidth=6;line(g,c);g.strokeStyle='rgba(255,140,40,.35)';g.lineWidth=1.1;line(g,c);}glow(g,w*.5,h,w*.6,'rgba(255,70,10,.16)');});
  finish(s,g,{vignette:.5});
  s.sparks=[];s.ash=Array.from({length:Math.round(70*s.budget)},()=>({x:R()*w,y:R()*h,v:12+R()*20,p:R()*TAU,size:.8+R()*1.4}));s.spawn=0;
 },
 step(s,dt){const {w,h,R,budget}=s;s.spawn+=dt*24*budget;
  while(s.spawn>=1){s.spawn--;const fromCrater=R()<.35;s.sparks.push({x:fromCrater?s.crater[0]+(R()-.5)*30:R()*w,y:fromCrater?s.crater[1]:h*(.86+R()*.14),vy:-(40+R()*(fromCrater?140:80)),vx:fromCrater?(R()-.3)*50:0,f:1+R()*2,p:R()*TAU,size:1+R()*1.8,life:0,max:3+R()*5});}
  for(const p of s.sparks){p.life+=dt;p.vy+=dt*8;p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(p.p+p.life*p.f)*22+14)*dt;}s.sparks=s.sparks.filter(p=>p.life<p.max&&p.y>-10);
  for(const a of s.ash){a.y+=a.v*dt;a.x+=(Math.sin(a.p+a.y*.01)*10+8)*dt;if(a.y>h){a.y=-4;a.x=R()*w;}}},
 draw(s,g,t){
  const [vx,vy]=s.crater,{h}=s;
  g.save();g.translate(Math.sin(t*.05)*12,0);g.globalAlpha=.95;blit(g,s.plume);g.restore();
  add(g,()=>{glow(g,vx,vy,h*.12,'rgba(255,110,30,.4)',.7+.3*Math.sin(t*1.6)*Math.sin(t*.9));
   g.lineCap='round';g.setLineDash([10,26]);g.lineDashOffset=-t*26;g.strokeStyle='rgba(255,210,120,.55)';g.lineWidth=2;for(const p of s.rivers)line(g,p);g.setLineDash([]);
   s.cracks.forEach((c,i)=>{const a=.12+.12*Math.sin(t*1.2+i*.7);g.strokeStyle=`rgba(255,${150+(i%5)*12},60,${a})`;g.lineWidth=1.4;line(g,c);});
   for(const p of s.sparks){const a=Math.max(0,Math.min(1,p.life*2,(p.max-p.life)/1.5)*(.6+.4*Math.sin(t*9+p.p))),hot=p.size>2?'255,236,170':'255,170,70';
    g.strokeStyle=`rgba(${hot},${a*.45})`;g.lineWidth=p.size*.8;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-(p.vx+14)*.05,p.y-p.vy*.05);g.stroke();
    g.fillStyle=`rgba(${hot},${a})`;g.beginPath();g.arc(p.x,p.y,p.size*.7,0,TAU);g.fill();}});
  g.fillStyle='rgba(90,80,80,.5)';for(const a of s.ash)g.fillRect(a.x,a.y,a.size,a.size*.7);
 }
};

const DRAW={vault,solar,shrine,storm,embers};

/** Runs one scene on a fixed, full-window canvas. `reduced()` says whether motion should stop. */
export class Backdrop{
 constructor(canvas,{reduced=()=>false,quality='high',seed=7}={}){
  this.canvas=canvas;this.reduced=reduced;this.seed=seed;this.quality=QUALITY[quality]??QUALITY.high;this.id='black';this.frames=0;this.running=false;
  this.frame=this.frame.bind(this);
  this.onResize=()=>{clearTimeout(this.resizeTimer);this.resizeTimer=setTimeout(()=>this.rebuild(),150);};
  this.onVisibility=()=>document.hidden?this.stop():this.start();
  addEventListener('resize',this.onResize);document.addEventListener('visibilitychange',this.onVisibility);
 }
 setScene(id){this.id=sceneId(id);document.documentElement.dataset.scene=this.id;this.rebuild();}
 setQuality(name){this.quality=QUALITY[name]??QUALITY.high;this.rebuild();}
 /** Paints the still layer and sets up particles for the current size, then draws or animates. */
 rebuild(){
  this.stop();const scene=DRAW[this.id];
  if(!scene){this.canvas.width=this.canvas.height=1;this.state=null;return;}
  const w=innerWidth,h=innerHeight,dpr=Math.min(globalThis.devicePixelRatio||1,this.quality.dpr),R=generator(this.seed+this.id.length*977);
  this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
  const state={w,h,dpr,R,N:noise(R),budget:this.quality.budget,res:this.quality.res,t:0},{c,g}=surface(state);
  Object.assign(state,{layer:c,g});this.state=state;scene.build(state);
  this.ctx=this.canvas.getContext('2d');this.ctx.setTransform(dpr,0,0,dpr,0,0);this.render();this.start();
 }
 start(){if(this.running||!this.state||document.hidden||this.reduced())return;this.running=true;this.last=performance.now();this.raf=requestAnimationFrame(this.frame);}
 stop(){this.running=false;cancelAnimationFrame(this.raf);}
 /** Call when the motion preference changes. */
 refresh(){if(this.reduced()){this.stop();this.rebuild();}else this.start();}
 frame(now){
  if(!this.running)return;this.raf=requestAnimationFrame(this.frame);
  if(now-this.last<1000/this.quality.fps-2)return;
  const dt=Math.min(.05,(now-this.last)/1000);this.last=now;this.state.t+=dt;DRAW[this.id].step(this.state,dt);this.render();
 }
 render(){
  const s=this.state,g=this.ctx;if(!s)return;
  g.drawImage(s.layer,0,0,s.w,s.h);g.save();DRAW[this.id].draw(s,g,s.t);g.restore();
  // Keep the middle calm so the wheel, results and text stay readable.
  g.fillStyle=s.w<760?gradient(g,0,0,0,s.h,[[0,'rgba(0,0,0,.3)'],[.6,'rgba(0,0,0,.36)'],[1,'rgba(0,0,0,.55)']]):gradient(g,0,0,s.w,0,[[0,'rgba(0,0,0,0)'],[.26,'rgba(0,0,0,.24)'],[.5,'rgba(0,0,0,.42)'],[.74,'rgba(0,0,0,.24)'],[1,'rgba(0,0,0,0)']]);
  g.fillRect(0,0,s.w,s.h);
  this.frames++;this.canvas.dataset.frames=this.frames;
 }
}
