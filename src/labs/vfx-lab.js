// Dev-only preview for the Dimensional effects. It renders the real WheelRenderer with the real
// src/vfx module attached, using the prototype's scene controls. No game state, storage or RNG is imported.
import {WheelRenderer} from '../wheel/wheel-renderer.js';
import {layoutWheel,TAU} from '../wheel/wheel-geometry.js';
import {spinTo} from '../wheel/wheel-spin.js';
import {VFX_PRESETS} from '../vfx/presets.js';

const $=s=>document.querySelector(s),form=$('#vfx-controls');
const TIERS=['common','uncommon','rare','epic','legendary','outerversal','boundless'];
const LAYOUTS={ // prototype layouts: [tier, degrees]
 mixed:[[0,40],[2,22],[0,36],[4,14],[1,30],[0,38],[5,8],[1,28],[3,18],[0,40],[6,4],[1,26],[0,34],[2,22]],
 show:[[0,30],[4,50],[0,30],[1,40],[5,50],[0,30],[1,30],[6,50],[0,50]],
 hair:[[0,60],[4,3],[0,57],[1,60],[5,3],[0,57],[1,57],[6,3],[0,60]],
 solo:t=>[[0,50],[1,47],[0,47],[t,28],[0,47],[1,47],[0,47],[2,47]]};
const PALS={
 obsidian:['#2b2e37','#24272f','#31343e','#282b34','#2c3a37','#2b2f45','#3a2a26','#2a2533'],
 vivid:['#c8323f','#2b67c9','#d9a823','#239c6f','#7d49c4','#2a8fb8','#c55a24','#1b1b26'],
 ivory:['#d8d1c1','#cbc3b1','#e3ddcf','#c4bba8','#aebfb3','#b9b3d6','#d9b9a4','#c9c3d3']};
// A realistic pool: real probability tiers, real display ordering, real category palette.
const GAME_POOL=[...Array.from({length:6},(_,i)=>({id:`path-${i}`,name:`Common path ${i+1}`,weight:120})),{id:'rare',name:'Rare art',weight:50},{id:'epic',name:'Epic art',weight:25},{id:'legendary',name:'Legendary art',weight:12},{id:'mythic',name:'Mythic art',weight:7},{id:'outerversal',name:'Outerversal art',weight:.6},{id:'boundless',name:'Boundless art',weight:.15}];
const SLIDERS=[['Look',[['intensity','Effect intensity',0,2,.01],['internal','Internal energy',0,1.5,.01],['external','External energy',0,2,.01],['bloom','Glow',0,2,.01]]],
 ['Shape',[['energyLength','Energy length',.3,2,.01],['emit','Emission width',.2,2,.01],['turbulence','Turbulence',0,2,.01],['distortion','Distortion strength',0,2,.01]]],
 ['Motion & detail',[['speed','Animation speed',0,2,.01],['density','Particle density',0,2,.01],['octaves','Texture detail (octaves, 0 = quality)',0,6,1]]],
 ['Rendering',[['renderScale','Render resolution (0 = quality)',0,1,.05]]]];
const ROT={idle:.12,slow:.55,fast:7.5};

for(const id of Object.keys(VFX_PRESETS)){const o=document.createElement('option');o.value=id;o.textContent=VFX_PRESETS[id].label+(VFX_PRESETS[id].todo?' (Epic placeholder)':'');form.elements.solo.append(o);}
form.elements.solo.value='legendary';
$('#sliders').innerHTML=SLIDERS.map(([g,items])=>`<h3>${g}</h3>`+items.map(([k,l,mn,mx,st])=>`<label class="vfx-row">${l}<output id="o-${k}"></output><input type="range" name="${k}" min="${mn}" max="${mx}" step="${st}" value="${k==='octaves'||k==='renderScale'?0:1}"></label>`).join('')).join('');

let renderer=null,mode='idle',busy=false;
const W={omega:0,spinning:false};

function segmentsFor(layout,palette){
 if(layout==='game')return layoutWheel(GAME_POOL,{category:'powers'});
 const L=layout==='solo'?LAYOUTS.solo(form.elements.solo.value):LAYOUTS[layout],total=L.reduce((n,x)=>n+x[1],0),pal=PALS[palette];
 // Same angles as the prototype: its GL angle a (counter-clockwise) is canvas angle −a.
 let a=0,ci=0;
 return L.map(([tier,deg],index)=>{const rarity=typeof tier==='string'?tier:TIERS[tier],t=typeof tier==='number'?tier:VFX_PRESETS[rarity].shaderTier;
  const color=pal[t===0?(ci++%4):t===1?4:t>=6?7:t>=4?6:5],arc=deg/total*TAU,start=-(a+arc),seg={option:{id:`seg-${index}`,name:VFX_PRESETS[rarity].label.split(' ·')[0]},index,probability:deg/total,start,end:start+arc,mid:start+arc/2,arc,rarity,color};a+=arc;return seg;});
}
function tuning(){const t={adaptive:form.elements.adaptive.checked,syncTiming:false};for(const [,items] of SLIDERS)for(const [k,,,,st] of items){const v=Number(form.elements[k].value);t[k==='energyLength'?'length':k]=v;$('#o-'+k).value=st>=1?v:v.toFixed(2);}return t;}
function rebuild(){
 const rotation=renderer?.rotation??-.35;renderer?.destroy();
 const segments=segmentsFor(form.elements.layout.value,form.elements.palette.value);
 const fx=form.elements.effects.value;
 renderer=new WheelRenderer($('#wheel-canvas'),$('#wheel-aura'),[],{segments,rotation,settings:{quality:form.elements.quality.value,internal:fx!=='none',external:fx!=='none'},vfx:fx==='webgl',vfxDebug:true});
 renderer.vfx?.setTuning(tuning());
 $('#vfx-fallback').hidden=fx!=='webgl'||!!renderer.vfx;
 form.elements.outcome.replaceChildren(...segments.filter(s=>s.rarity!=='common').map(s=>{const o=document.createElement('option');o.value=s.option.id;o.textContent=`${s.option.name} · ${(s.arc*180/Math.PI).toFixed(2)}°`;return o;}));
 const best=[...segments].sort((a,b)=>(VFX_PRESETS[b.rarity].shaderTier-VFX_PRESETS[a.rarity].shaderTier))[0];if(best)form.elements.outcome.value=best.option.id;
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',e=>{const n=e.target.name;
 if(['layout','palette','effects'].includes(n)||(n==='solo')){if(n==='solo')form.elements.layout.value='solo';rebuild();return;}
 if(n==='quality'){renderer.configure({quality:e.target.value});renderer.vfx?.setTuning(tuning());return;}
 renderer.vfx?.setTuning(tuning());});
function setMode(m){mode=m;W.spinning=false;document.querySelectorAll('[data-rot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rot===m)));}
document.querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>setMode(b.dataset.rot));
function spin(){if(busy)return;W.spinning=true;W.omega=10+Math.random()*6;mode=null;document.querySelectorAll('[data-rot]').forEach(b=>b.setAttribute('aria-pressed','false'));$('#lab-status').textContent='Spinning…';}
$('#spin').onclick=spin;
addEventListener('keydown',e=>{if(e.code==='Space'&&!['INPUT','SELECT','BUTTON'].includes(e.target.tagName)){e.preventDefault();spin();}});
$('#game-spin').onclick=async()=>{if(busy)return;busy=true;W.spinning=false;W.omega=0;mode=null;const id=form.elements.outcome.value;
 try{await spinTo(renderer,id,{duration:2400});renderer.burst(id);const s=renderer.segments.find(s=>s.option.id===id);$('#lab-status').textContent=`Landed · ${VFX_PRESETS[s.rarity].label} (game timing)`;}finally{busy=false;setMode('idle');}};
function land(){const at=-Math.PI/2-renderer.rotation,s=renderer.segments.find(s=>((at-s.start)%TAU+TAU)%TAU<s.arc)??renderer.segments[0];renderer.burst(s.option.id);$('#lab-status').textContent=`Landed · ${VFX_PRESETS[s.rarity].label}`;}
// Prototype rotation physics, driving the renderer's rotation (rotation = −GL angle)
let last=performance.now();
function drive(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!busy&&renderer){
  if(W.spinning){W.omega-=(.9+W.omega*.3)*dt;if(W.omega<=0){W.omega=0;W.spinning=false;land();setMode('idle');}}
  else if(mode)W.omega+=(ROT[mode]-W.omega)*Math.min(1,dt*2.5);
  renderer.spinning=W.spinning;renderer.rotation+=W.omega*dt;if(renderer.reduced)renderer.schedule();}
 requestAnimationFrame(drive);}
requestAnimationFrame(drive);
rebuild();
// Read-only diagnostics for browser verification.
Object.defineProperty(window,'vfxLab',{get:()=>({renderer,gameSpin:()=>$('#game-spin').click(),stats:renderer.stats,rotation:renderer.rotation,spinning:renderer.spinning,segments:renderer.segments.map(s=>({id:s.option.id,rarity:s.rarity,mid:s.mid,arc:s.arc})),vfx:!!renderer.vfx,active:!!renderer.vfx?.active,spin,setMode,rebuild,form})});
addEventListener('pagehide',()=>renderer?.destroy());
