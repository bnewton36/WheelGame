// Procedural sound recipes. Each renders into any BaseAudioContext (live or offline, so the
// loudness script can measure them) and returns {duration, hit, stop(t), set(name,value,t)}.
// `hit` is the moment (seconds from start) a recipe's impact lands, used to sync reveals.
const shared=new WeakMap();
function cache(ctx){let c=shared.get(ctx);if(!c){c={};shared.set(ctx,c);}return c;}
// One second of white noise per context, reused by every noisy recipe (looped where needed).
function noise(ctx){const c=cache(ctx);if(!c.noise){const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);let s=0x2545f491;for(let i=0;i<d.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;d[i]=(s>>>0)/2147483648-1;}c.noise=b;}return c.noise;}
function noiseSource(ctx,loop=true){const s=ctx.createBufferSource();s.buffer=noise(ctx);s.loop=loop;s.loopStart=Math.random()*.5;return s;}
function env(param,t,points){param.cancelScheduledValues(t);param.setValueAtTime(points[0][1],t+points[0][0]);for(const [dt,v,curve] of points.slice(1)){curve==='lin'?param.linearRampToValueAtTime(v,t+dt):param.exponentialRampToValueAtTime(Math.max(v,1e-4),t+dt);}}
const hz=midi=>440*2**((midi-69)/12);
function osc(ctx,type,freq,t){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);return o;}
const oneShot=(duration,hit=0,nodes=[])=>({duration,hit,nodes,stop(t){for(const n of nodes)try{n.stop(t);}catch{}},set(){}});

export const SYNTHS={
 // Peg striking the pointer: noise transient plus a damped knock. Speed 0–1 raises pitch slightly.
 tick(ctx,out,t,{speed=0}={}){
  const c=cache(ctx);
  if(!c.tick){const n=Math.round(ctx.sampleRate*.035),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++){const s=i/ctx.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-s*260)*.6+Math.sin(2*Math.PI*1350*s)*Math.exp(-s*140)*.55;}c.tick=b;}
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=c.tick;src.playbackRate.value=.92+speed*.22+Math.random()*.06;f.type='bandpass';f.frequency.value=2600;f.Q.value=1.4;
  src.connect(f).connect(out);src.start(t);return oneShot(.04,0,[src]);
 },
 // Continuous wheel movement: airy rotor noise whose pitch and level follow `speed`.
 whir(ctx,out,t,{speed=1}={}){
  const src=noiseSource(ctx),bp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),g=ctx.createGain(),hum=osc(ctx,'triangle',40+speed*60,t),hg=ctx.createGain();
  bp.type='bandpass';bp.Q.value=.9;lp.type='lowpass';lp.frequency.value=4200;g.gain.value=0;hg.gain.value=0;
  src.connect(bp).connect(lp).connect(g).connect(out);hum.connect(hg).connect(out);
  const apply=(v,at)=>{bp.frequency.setTargetAtTime(260+v*1500,at,.04);g.gain.setTargetAtTime(.06+.6*v**1.4,at,.05);hum.frequency.setTargetAtTime(38+v*70,at,.05);hg.gain.setTargetAtTime(.14*v,at,.05);};
  apply(speed,t);src.start(t);hum.start(t);
  return {duration:Infinity,hit:0,set(name,v,at){if(name==='speed')apply(Math.max(0,Math.min(1,v)),at);},stop(at){g.gain.setTargetAtTime(0,at,.06);hg.gain.setTargetAtTime(0,at,.06);src.stop(at+.5);hum.stop(at+.5);}};
 },
 // Rarity ambience: a held chord whose brightness and pulse grow with tier (0–9).
 drone(ctx,out,t,{tier=2}={}){
  const root=hz(38+[0,0,2,3,5,7,8,10,12,14][Math.min(9,Math.max(0,tier|0))]),lp=ctx.createBiquadFilter(),g=ctx.createGain(),trem=ctx.createGain(),lfo=osc(ctx,'sine',.6+tier*.35,t),lg=ctx.createGain();
  lp.type='lowpass';lp.frequency.value=380+tier*190;lp.Q.value=2;g.gain.value=0;trem.gain.value=.75;lg.gain.value=.25;
  const voices=[[1,'sawtooth',.0],[1.5,'sawtooth',7],[2,'triangle',-6],[.5,'sine',0]].map(([m,type,cents])=>{const o=osc(ctx,type,root*m,t);o.detune.value=cents;o.connect(lp);return o;});
  lfo.connect(lg).connect(trem.gain);lp.connect(trem).connect(g).connect(out);
  g.gain.setTargetAtTime(.32,t,.6);for(const o of [...voices,lfo])o.start(t);
  return {duration:Infinity,hit:0,set(name,v,at){if(name==='level')g.gain.setTargetAtTime(.32*v,at,.25);},stop(at){g.gain.setTargetAtTime(0,at,.35);for(const o of [...voices,lfo])o.stop(at+2);}};
 },
 // Tension riser that peaks at `length`: filtered noise sweep plus an upward saw glide.
 riser(ctx,out,t,{length=1.6}={}){
  const src=noiseSource(ctx),bp=ctx.createBiquadFilter(),g=ctx.createGain(),saw=osc(ctx,'sawtooth',110,t),sg=ctx.createGain(),lp=ctx.createBiquadFilter();
  bp.type='bandpass';bp.Q.value=3;env(bp.frequency,t,[[0,300],[length,7000]]);env(g.gain,t,[[0,.01],[length*.85,.55],[length,.7],[length+.06,.0001]]);
  lp.type='lowpass';env(lp.frequency,t,[[0,300],[length,5000]]);env(saw.frequency,t,[[0,110],[length,440]]);env(sg.gain,t,[[0,.001],[length,.22],[length+.05,.0001]]);
  src.connect(bp).connect(g).connect(out);saw.connect(lp).connect(sg).connect(out);src.start(t);saw.start(t);src.stop(t+length+.1);saw.stop(t+length+.1);
  return oneShot(length+.1,length,[src,saw]);
 },
 // Cinematic sub drop with a transient click on the hit.
 subdrop(ctx,out,t,{length=1.1}={}){
  const o=osc(ctx,'sine',130,t),g=ctx.createGain(),click=noiseSource(ctx,false),cg=ctx.createGain(),hp=ctx.createBiquadFilter();
  env(o.frequency,t,[[0,130],[length,32]]);env(g.gain,t,[[0,.95],[length,.0001]]);hp.type='highpass';hp.frequency.value=1800;env(cg.gain,t,[[0,.6],[.03,.0001]]);
  o.connect(g).connect(out);click.connect(hp).connect(cg).connect(out);o.start(t);click.start(t);o.stop(t+length);click.stop(t+.05);
  return oneShot(length,0,[o,click]);
 },
 // Bright ascending bell arpeggio for good, ordinary results.
 shimmer(ctx,out,t,{notes=[76,79,83,88],step=.07}={}){
  const nodes=[];notes.forEach((m,i)=>{for(const [mult,amp] of [[1,.32],[2.76,.08],[5.4,.03]]){const o=osc(ctx,'sine',hz(m)*mult,t),g=ctx.createGain(),at=t+i*step;env(g.gain,at,[[0,.0001],[.008,amp],[1.1,.0001]]);o.connect(g).connect(out);o.start(at);o.stop(at+1.15);nodes.push(o);}});
  return oneShot(notes.length*step+1.1,0,nodes);
 },
 // Short rising brass fanfare for good results that are not rare enough for a reveal.
 fanfare(ctx,out,t,{root=60}={}){
  const nodes=[];[[0,root,.11],[.13,root+4,.11],[.26,root+7,.11],[.39,root+12,.75]].forEach(([dt,m,d])=>{const at=t+dt,lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';env(lp.frequency,at,[[0,900],[.05,2800],[d,1400]]);env(g.gain,at,[[0,.0001],[.02,.26],[d*.8,.2],[d+.08,.0001]]);lp.connect(g).connect(out);
   for(const c of [-7,7]){const o=osc(ctx,'sawtooth',hz(m),at);o.detune.value=c;o.connect(lp);o.start(at);o.stop(at+d+.1);nodes.push(o);}});
  return oneShot(1.2,0,nodes);
 },
 // Descending four-note "wah-wah" for flops. `rate` slows it for escalating streaks.
 womp(ctx,out,t,{rate=1,root=62}={}){
  const notes=[[root,.34],[root-1,.34],[root-2,.34],[root-3,1.15]].map(([m,d])=>[m,d/rate]);let at=t;const nodes=[];
  for(const [i,[m,d]] of notes.entries()){
   const o=osc(ctx,'sawtooth',hz(m),at),o2=osc(ctx,'sawtooth',hz(m)*1.003,at),lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.Q.value=6;
   env(lp.frequency,at,[[0,500],[.08,1500],[d*.9,700]]);env(g.gain,at,[[0,.0001],[.03,.32],[d*.85,.25],[d,.0001]]);
   if(i===3){const lfo=osc(ctx,'sine',6,at),lg=ctx.createGain();lg.gain.value=18;lfo.connect(lg).connect(o.frequency);lfo.connect(lg).connect(o2.frequency);lfo.start(at+.15);lfo.stop(at+d);nodes.push(lfo);}
   o.connect(lp);o2.connect(lp);lp.connect(g).connect(out);o.start(at);o2.start(at);o.stop(at+d+.02);o2.stop(at+d+.02);nodes.push(o,o2);at+=d;
  }
  return oneShot(at-t,0,nodes);
 },
 // Awkward-silence crickets: chirps of three fast pulses.
 crickets(ctx,out,t,{length=2.2}={}){
  const o=osc(ctx,'sine',4550,t),g=ctx.createGain();g.gain.value=0;o.connect(g).connect(out);
  for(let c=0;c*.62<length-.3;c++)for(let p=0;p<3;p++){const at=t+.15+c*.62+p*.055+(c%2)*.02;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.18,at+.012);g.gain.linearRampToValueAtTime(0,at+.04);}
  o.start(t);o.stop(t+length);return oneShot(length,0,[o]);
 },
 // Three brassy stabs. Rare Easter egg.
 airhorn(ctx,out,t){
  const nodes=[];[[0,.12],[.16,.12],[.32,.62]].forEach(([dt,d])=>{const at=t+dt,lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.frequency.value=3200;env(g.gain,at,[[0,.0001],[.015,.3],[d,.26],[d+.05,.0001]]);lp.connect(g).connect(out);
   for(const [f,c] of [[466,0],[466,14],[554,-8],[698,6]]){const o=osc(ctx,'sawtooth',f,at);o.detune.value=c;env(o.frequency,at,[[0,f*.94],[.05,f]]);o.connect(lp);o.start(at);o.stop(at+d+.06);nodes.push(o);}});
  return oneShot(1.05,0,nodes);
 },
 // Anime power-up charge: an FM tone climbing to the hit with accelerating tremolo.
 charge(ctx,out,t,{length=1.4}={}){
  const car=osc(ctx,'sawtooth',90,t),mod=osc(ctx,'sine',45,t),mg=ctx.createGain(),lp=ctx.createBiquadFilter(),g=ctx.createGain(),trem=osc(ctx,'square',4,t),tg=ctx.createGain(),air=noiseSource(ctx),ag=ctx.createGain(),hp=ctx.createBiquadFilter();
  env(car.frequency,t,[[0,90],[length,360]]);env(mod.frequency,t,[[0,45],[length,180]]);env(mg.gain,t,[[0,20],[length,240]]);mod.connect(mg).connect(car.frequency);
  lp.type='lowpass';env(lp.frequency,t,[[0,400],[length,4500]]);env(g.gain,t,[[0,.02],[length,.42],[length+.04,.0001]]);env(trem.frequency,t,[[0,4],[length,22]]);tg.gain.value=.12;trem.connect(tg).connect(g.gain);
  hp.type='highpass';hp.frequency.value=2500;env(ag.gain,t,[[0,.001],[length,.25],[length+.04,.0001]]);
  car.connect(lp).connect(g).connect(out);air.connect(hp).connect(ag).connect(out);for(const n of [car,mod,trem,air]){n.start(t);n.stop(t+length+.06);}
  return oneShot(length+.06,length,[car,mod,trem,air]);
 },
 // Power release: noise blast, major chord swell and sub.
 release(ctx,out,t,{root=50}={}){
  const nodes=[],blast=noiseSource(ctx,false),lp=ctx.createBiquadFilter(),bg=ctx.createGain();lp.type='lowpass';env(lp.frequency,t,[[0,9000],[.9,400]]);env(bg.gain,t,[[0,.55],[.9,.0001]]);blast.connect(lp).connect(bg).connect(out);blast.start(t);blast.stop(t+1);nodes.push(blast);
  const cg=ctx.createGain(),clp=ctx.createBiquadFilter();clp.type='lowpass';clp.frequency.value=2600;env(cg.gain,t,[[0,.0001],[.05,.22],[2.2,.0001]]);clp.connect(cg).connect(out);
  for(const m of [root,root+7,root+12,root+16,root+19]){const o=osc(ctx,'sawtooth',hz(m),t);o.detune.value=(Math.random()-.5)*12;o.connect(clp);o.start(t);o.stop(t+2.3);nodes.push(o);}
  const sub=osc(ctx,'sine',hz(root-12),t),sg=ctx.createGain();env(sg.gain,t,[[0,.7],[1.4,.0001]]);sub.connect(sg).connect(out);sub.start(t);sub.stop(t+1.5);nodes.push(sub);
  return oneShot(2.3,0,nodes);
 },
 // Record scratch: the "hold on" before comedy.
 scratch(ctx,out,t){
  const src=noiseSource(ctx,false),bp=ctx.createBiquadFilter(),g=ctx.createGain();bp.type='bandpass';bp.Q.value=4;
  env(bp.frequency,t,[[0,800],[.07,3200,'lin'],[.16,500,'lin'],[.26,2600,'lin'],[.4,300,'lin']]);env(g.gain,t,[[0,.0001],[.01,.6],[.36,.4],[.42,.0001]]);
  src.connect(bp).connect(g).connect(out);src.start(t);src.stop(t+.45);return oneShot(.45,0,[src]);
 },
 // Suspense heartbeat: lub-dub thumps.
 heartbeat(ctx,out,t,{beats=2,bpm=70}={}){
  const nodes=[];for(let b=0;b<beats;b++)for(const [dt,a] of [[0,.9],[.22,.6]]){const at=t+b*60/bpm+dt,o=osc(ctx,'sine',60,at),g=ctx.createGain();env(o.frequency,at,[[0,75],[.12,42]]);env(g.gain,at,[[0,.0001],[.012,a],[.18,.0001]]);o.connect(g).connect(out);o.start(at);o.stop(at+.2);nodes.push(o);}
  return oneShot(beats*60/bpm+.3,0,nodes);
 },
 // Background music bed: a slow generative pad (i–VI–III–VII) with a soft pulse. `energy` 0–1
 // opens the filter during spins. Scheduled in short look-ahead chunks so it costs almost nothing.
 music(ctx,out,t,{bpm=72}={}){
  const lp=ctx.createBiquadFilter(),g=ctx.createGain(),chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],bar=4*60/bpm;
  lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.7;g.gain.value=0;lp.connect(g).connect(out);g.gain.setTargetAtTime(.42,t,1.5);
  let next=t,index=0,stopped=false;const live=new Set();
  const schedule=()=>{if(stopped)return;while(next<ctx.currentTime+bar*1.5){const at=next,chord=chords[index++%chords.length];
   for(const m of [...chord,chord[0]-12]){const o=osc(ctx,m<50?'sine':'triangle',hz(m),at),vg=ctx.createGain();o.detune.value=(Math.random()-.5)*8;env(vg.gain,at,[[0,.0001],[bar*.35,m<50?.22:.11,'lin'],[bar*.8,m<50?.18:.09,'lin'],[bar*1.15,.0001]]);o.connect(vg).connect(lp);o.start(at);o.stop(at+bar*1.2);live.add(o);o.onended=()=>live.delete(o);}
   for(let beat=0;beat<4;beat++){const at2=at+beat*60/bpm,o=osc(ctx,'sine',hz(chord[0]-24),at2),pg=ctx.createGain();env(pg.gain,at2,[[0,.0001],[.02,.12],[.5,.0001]]);o.connect(pg).connect(lp);o.start(at2);o.stop(at2+.55);live.add(o);o.onended=()=>live.delete(o);}
   next+=bar;}};
  schedule();const timer=ctx instanceof OfflineAudioContext?null:setInterval(schedule,500);
  return {duration:Infinity,hit:0,set(name,v,at){if(name==='energy')lp.frequency.setTargetAtTime(900+v*1800,at,.4);},stop(at){stopped=true;clearInterval(timer);g.gain.setTargetAtTime(0,at,.4);for(const o of live)try{o.stop(at+2);}catch{}}};
 }
};
export const SYNTH_IDS=Object.keys(SYNTHS);
