// Developer lab for the background environments: compare every environment, graphics quality and animation layer,
// inspect true 1080p / 1440p / 4K frames, test transitions and benchmark GPU time. Uses the game's real engine.
import {SCENES,ENVIRONMENTS,EnvironmentEngine,QUALITY,LAYERS,ALL_LAYERS} from '../ui/environment/index.js';

const $=s=>document.querySelector(s),form=$('#controls'),params=new URLSearchParams(location.search);
const SIZES={window:null,'1080p':[1920,1080],'1440p':[2560,1440],'4k':[3840,2160],phone:[390,844]};
const LAYER_LABELS={parallax:'Parallax',surface:'Surface motion',effects:'Effects',particles:'Particles',atmosphere:'Atmosphere',bloom:'Bloom',grade:'Grain & vignette',dim:'Wheel dimming'};
const envs=SCENES.filter(s=>s.id!=='black');
const state={
 env:params.get('env')??'city',quality:QUALITY[params.get('q')]?params.get('q'):'high',size:SIZES[params.get('size')]!==undefined?params.get('size'):'window',
 layers:params.has('layers')?+params.get('layers'):ALL_LAYERS,reduced:false,paused:false,speed:+(params.get('speed')??1)
};
if(params.get('ui')==='0')document.body.classList.add('ui-off');
if(params.get('wheel')==='0')form.wheel.checked=false;
const stage=$('#stage'),frame=$('#frame'),canvas=$('#env-canvas');form.onsubmit=e=>e.preventDefault();

function stageSize(){const r=stage.getBoundingClientRect();return [Math.max(1,Math.floor(r.width)),Math.max(1,Math.floor(r.height))];}
const engine=new EnvironmentEngine(canvas,{
 scenes:ENVIRONMENTS,quality:state.quality,reduced:()=>state.reduced,autoScale:form.auto.checked,interactive:true,
 size:()=>SIZES[state.size]??stageSize(),pixelRatio:()=>SIZES[state.size]?1:Math.min(devicePixelRatio||1,QUALITY[state.quality].dpr)
});
engine.layers=state.layers;engine.timeScale=state.speed;
if(params.has('t'))engine.time=+params.get('t');

/** Fits the canvas into the stage (or shows it 1:1 when inspecting native pixels). */
function layout(){
 const [w,h]=SIZES[state.size]??stageSize(),[sw,sh]=stageSize(),native=form.native.checked&&SIZES[state.size];
 stage.classList.toggle('native',!!native);
 const k=native?1/(devicePixelRatio||1):Math.min(sw/w,sh/h,SIZES[state.size]?1:1);
 frame.style.width=`${Math.round(w*k)}px`;frame.style.height=`${Math.round(h*k)}px`;
 $('#wheel-guide').hidden=!form.wheel.checked;
}
function seg(host,items,current,onPick){
 host.innerHTML=items.map(([id,label])=>`<button type="button" data-id="${id}" aria-pressed="${id===current}">${label}</button>`).join('');
 host.onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of host.children)x.setAttribute('aria-pressed',x===b);onPick(b.dataset.id);};
}
seg($('#scenes'),SCENES.map(s=>[s.id,s.name]),state.env,id=>{state.env=id;engine.setScene(id);});
seg($('#quality'),Object.keys(QUALITY).map(q=>[q,q[0].toUpperCase()+q.slice(1)]),state.quality,q=>{state.quality=q;engine.setQuality(q);});
seg($('#size'),Object.keys(SIZES).map(s=>[s,s==='window'?'Window':s==='phone'?'Phone':s.toUpperCase()]),state.size,s=>{state.size=s;layout();engine.resize(true);});
$('#layers').innerHTML=Object.entries(LAYERS).map(([k,bit])=>`<label class="env-check"><input type="checkbox" data-bit="${bit}" ${state.layers&bit?'checked':''}> ${LAYER_LABELS[k]}</label>`).join('');
$('#layers').onchange=()=>{state.layers=[...$('#layers').querySelectorAll('input:checked')].reduce((m,i)=>m|+i.dataset.bit,0);engine.setLayers(state.layers);};
form.auto.onchange=()=>{engine.autoScale=form.auto.checked;if(!engine.autoScale)engine.scale=engine.quality.scale;};
form.reduced.onchange=()=>{state.reduced=form.reduced.checked;engine.refresh();};
form.speed.oninput=()=>{state.speed=+form.speed.value;$('#speed-out').textContent=`${state.speed}×`;if(!state.paused)engine.timeScale=state.speed;};
$('#play').onclick=()=>{state.paused=!state.paused;engine.timeScale=state.paused?0:state.speed;$('#play').textContent=state.paused?'Play':'Pause';};
$('#skip').onclick=()=>{engine.time+=5;engine.kick(true);};
form.native.onchange=layout;form.wheel.onchange=layout;
addEventListener('resize',()=>{layout();});

// Stats overlay.
const f=(n,d=1)=>n==null?'–':n.toFixed(d);
setInterval(()=>{const s=engine.stats();$('#stats').textContent=
 `${s.scene} · ${s.quality}${s.transition?' · transition':''}${s.ready?'':' · preparing'}\n`+
 `fps ${f(s.fps)} · frame ${f(s.frameMs,2)} ms · GPU ${f(s.gpuMs,2)} ms\n`+
 `canvas ${s.canvas.join('×')} · render ${s.render?.join('×')??'–'} (scale ${f(s.scale,2)})\n`+
 `master ${s.master?.join("×")??"–"} · shaders ${f(s.compileMs,0)} ms · master built in ${f(s.bakeMs,0)} ms`;},250);

// Compare grids: one engine per tile.
let tiles=[];
function closeGrid(){for(const t of tiles){clearInterval(t.timer);t.engine.destroy();}tiles=[];$('#grid').hidden=true;$('#grid').innerHTML='';frame.hidden=false;$('#single').hidden=true;engine.kick(true);}
function openGrid(items,cls){
 closeGrid();frame.hidden=true;const grid=$('#grid');grid.hidden=false;grid.className=`env-grid ${cls}`;$('#single').hidden=false;
 tiles=items.map(({env,quality,label})=>{
  const fig=document.createElement('figure'),c=document.createElement('canvas'),cap=document.createElement('figcaption');cap.textContent=label;fig.append(c,cap);grid.append(fig);
  const e=new EnvironmentEngine(c,{scenes:ENVIRONMENTS,quality,interactive:false,autoScale:false,reduced:()=>state.reduced,size:()=>{const r=fig.getBoundingClientRect();return [Math.max(1,r.width),Math.max(1,r.height)];}});
  e.layers=state.layers;e.timeScale=state.speed;e.time=engine.time;requestAnimationFrame(()=>{e.resize(true);e.setScene(env);});
  const timer=setInterval(()=>{const s=e.stats();cap.textContent=`${label} · GPU ${f(s.gpuMs,2)} ms · ${s.render?.join('×')??''}`;},500);
  return {engine:e,timer};
 });
}
$('#compare-scenes').onclick=()=>openGrid(envs.map(s=>({env:s.id,quality:state.quality,label:s.name})),'');
$('#compare-quality').onclick=()=>openGrid(Object.keys(QUALITY).map(q=>({env:state.env==='black'?'city':state.env,quality:q,label:q})),'q4');
$('#single').onclick=closeGrid;
let cycling=0;
$('#cycle').onclick=()=>{if(cycling){clearInterval(cycling);cycling=0;$('#cycle').textContent='Cycle transitions';return;}
 let i=Math.max(0,envs.findIndex(s=>s.id===state.env));$('#cycle').textContent='Stop cycling';
 cycling=setInterval(()=>{i=(i+1)%envs.length;state.env=envs[i].id;engine.setScene(state.env);for(const b of $('#scenes').children)b.setAttribute('aria-pressed',b.dataset.id===state.env);},4000);};

$('#png').onclick=()=>{engine.draw();canvas.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`fatebound-${state.env}-${state.quality}-${canvas.width}x${canvas.height}.png`;a.click();},'image/png');};

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function settle(id){await engine.setScene(id);for(let i=0;i<400&&(engine.cur?.def.id!==id||engine.mix<1||!engine.cur.ready);i++)await wait(25);}
/** Measures GPU time and frame rate for environments × qualities at the current preview size. */
async function bench({ids=[state.env],qualities=Object.keys(QUALITY),seconds=2}={}){
 const out=[],auto=engine.autoScale;engine.autoScale=false;
 for(const id of ids)for(const q of qualities){
  engine.setQuality(q);engine.scale=QUALITY[q].scale;await settle(id);await wait(400);
  engine.timer.reset();engine.intervals.length=0;await wait(seconds*1000);
  const s=engine.stats();out.push({env:id,quality:q,gpuMs:s.gpuMs,fps:s.fps,render:s.render,master:s.master,compileMs:s.compileMs,masterMs:s.bakeMs});
  $('#bench-out').textContent=out.map(r=>`${r.env.padEnd(9)} ${r.quality.padEnd(6)} GPU ${f(r.gpuMs,2).padStart(6)} ms  ${f(r.fps,0)} fps  ${r.render.join('×')}`).join('\n');
 }
 engine.autoScale=auto;engine.setQuality(state.quality);
 return out;
}
$('#bench').onclick=async()=>{$('#bench').disabled=true;await bench({ids:form['bench-all'].checked?envs.map(s=>s.id):[state.env==='black'?'city':state.env]});$('#bench').disabled=false;};

layout();engine.resize(true);engine.setScene(state.env);
globalThis.lab={engine,bench,settle,state,layout,setSize:s=>{state.size=s;layout();engine.resize(true);}};
