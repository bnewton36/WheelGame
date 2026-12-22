// The game's background: the WebGL2 environment engine, or a Canvas 2D fallback where WebGL2 is unavailable
// (the older hand-drawn scenes, and a slow pan over the photo environments).
import {SCENES,sceneId,readScene,saveScene} from './catalog.js';
import {ENVIRONMENTS} from './scenes/index.js';
import {EnvironmentEngine,QUALITY,LAYERS,ALL_LAYERS} from './engine.js';
import {Backdrop} from '../backdrop.js';

export {SCENES,sceneId,readScene,saveScene,ENVIRONMENTS,EnvironmentEngine,QUALITY,LAYERS,ALL_LAYERS};

/** Same API the game used for the old backdrop: setScene, setQuality, refresh, start, stop, id. */
export class Environment{
 constructor(canvas,{reduced=()=>false,quality='high'}={}){
  this.canvas=canvas;this.reduced=reduced;this.quality=quality;this.id='black';
  const mark=id=>{document.documentElement.dataset.scene=id;};
  if(EnvironmentEngine.supported()){
   try{this.engine=new EnvironmentEngine(canvas,{scenes:ENVIRONMENTS,quality,reduced,onScene:mark});this.mode='webgl';}
   catch(err){console.warn('[environment] WebGL2 engine unavailable, using the 2D fallback:',err);}
  }
  if(!this.engine){this.mode='canvas';this.fallback=new PhotoFallback(canvas,{reduced,quality});}
  mark('black');
 }
 setScene(id){
  this.id=sceneId(id);
  if(this.engine)return this.engine.setScene(this.id);
  document.documentElement.dataset.scene=this.id;this.fallback.show(this.id);
 }
 setQuality(name){this.quality=name;if(this.engine)this.engine.setQuality(name);else this.fallback.setQuality(name);}
 refresh(){this.engine?this.engine.refresh():this.fallback.refresh();}
 start(){this.engine?.kick(true);this.fallback?.start();}
 stop(){this.fallback?.stop();}
}

/** Canvas 2D fallback: the hand-drawn scenes from backdrop.js, and a slow pan over the photos. */
class PhotoFallback{
 constructor(canvas,{reduced,quality}){this.canvas=canvas;this.reduced=reduced;this.backdrop=new Backdrop(canvas,{reduced,quality});this.photo=null;}
 async show(id){
  this.id=id;const def=SCENES.find(s=>s.id===id);cancelAnimationFrame(this.raf);
  if(def?.kind!=='photo'){this.photo=null;this.backdrop.id=['vault','solar','shrine','storm','embers'].includes(id)?id:'black';this.backdrop.rebuild();return;}
  this.backdrop.id='black';this.backdrop.rebuild();
  const manifest=await (await fetch('/public/environments/manifest.json')).json();
  const v=manifest.images[ENVIRONMENTS.find(e=>e.id===id).photo.image].variants.filter(x=>x.format==='webp').sort((a,b)=>a.width-b.width);
  const pick=v.find(x=>x.width>=innerWidth*(devicePixelRatio||1))??v.at(-1);
  const img=new Image();img.src=pick.src;await img.decode();if(this.id!==id)return;
  this.photo=img;this.t0=performance.now();this.loop();
 }
 loop=()=>{
  const c=this.canvas,img=this.photo;if(!img)return;const dpr=Math.min(devicePixelRatio||1,1.5),w=innerWidth,h=innerHeight;
  if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
  const g=c.getContext('2d'),t=this.reduced()?0:(performance.now()-this.t0)/1000,z=1.06+.02*Math.sin(t*.05);
  const s=Math.max(c.width/img.width,c.height/img.height)*z,dw=img.width*s,dh=img.height*s;
  g.drawImage(img,(c.width-dw)/2+Math.sin(t*.07)*c.width*.01,(c.height-dh)/2,dw,dh);
  g.fillStyle=w<760?'rgba(0,0,0,.38)':'rgba(0,0,0,.25)';g.fillRect(0,0,c.width,c.height);
  this.frames=(this.frames??0)+1;c.dataset.frames=this.frames;
  if(!this.reduced())this.raf=requestAnimationFrame(this.loop);
 };
 setQuality(name){this.backdrop.setQuality(name);}
 refresh(){if(this.photo){cancelAnimationFrame(this.raf);this.loop();}else this.backdrop.refresh();}
 start(){this.photo?this.loop():this.backdrop.start();}
 stop(){cancelAnimationFrame(this.raf);this.backdrop.stop();}
}
