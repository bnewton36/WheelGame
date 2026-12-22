// The opening that plays when a new character's first spin starts. Presentation only: it runs before the roll,
// never reads or draws gameplay randomness, and always resolves (finished, skipped or hidden tab).
import {TAU,RIM_RADIUS} from '../wheel/wheel-geometry.js';

const KEY='fatebound.opening.v1';
export const loadOpening=(storage=globalThis.localStorage)=>{try{return storage.getItem(KEY)!=='off';}catch{return true;}};
export const saveOpening=(on,storage=globalThis.localStorage)=>{try{storage.setItem(KEY,on?'on':'off');}catch{}};

/** Milliseconds: title slam, wheel starting to fly home, end. Faster spin pacing shortens it, to half at most. */
export function openingTimeline({scale=1,reduced=false}={}){
 if(reduced)return {hit:0,home:0,end:1400};
 const k=Math.max(.5,Math.min(1,scale)),s=ms=>Math.round(ms*k);
 return {hit:s(1100),home:s(2450),end:s(3300)};
}
/** The real wheel's slices as a CSS gradient. Slices start at the top, which is also where conic gradients start. */
export function wheelGradient(segments){
 const deg=a=>`${((a+Math.PI/2)/TAU*360).toFixed(3)}deg`;
 return `conic-gradient(${segments.map(s=>`${s.color} ${deg(s.start)} ${deg(s.end)}`).join(',')})`;
}

/**
 * wheel: {box: the wheel canvas's DOMRect, segments, rotation}. The giant wheel lands exactly on it.
 * onStart receives the timeline as soon as it opens (for sound); onSkip fires when it is cut short.
 */
export function playOpening({wheel,scale=1,reduced=false,onStart,onSkip}={}){
 const t=openingTimeline({scale,reduced}),dialog=document.createElement('dialog');
 dialog.className='opening';dialog.dataset.motion=reduced?'reduced':'full';dialog.setAttribute('aria-labelledby','opening-title');
 dialog.innerHTML='<div class="opening-wheel" aria-hidden="true"></div><div class="opening-scrim" aria-hidden="true"></div><h2 id="opening-title"><span>Let’s see</span> <strong>your life</strong></h2><button type="button" class="quiet opening-skip">Skip</button>';
 document.body.append(dialog);dialog.showModal();
 const disc=dialog.querySelector('.opening-wheel'),[line,slam]=dialog.querySelectorAll('h2>*'),scrim=dialog.querySelector('.opening-scrim');
 if(!reduced){
  const box=wheel.box,size=box.width*RIM_RADIUS/500,x=box.left+box.width/2,y=box.top+box.height/2,spin=wheel.rotation*360/TAU;
  Object.assign(disc.style,{width:`${size}px`,height:`${size}px`,left:`${x-size/2}px`,top:`${y-size/2}px`});disc.style.setProperty('--slices',wheelGradient(wheel.segments));
  const cover=Math.hypot(innerWidth,innerHeight)/size*1.35,dx=innerWidth/2-x,dy=innerHeight/2-y,far=(turn,zoom)=>`translate(${dx}px,${dy}px) scale(${cover*zoom}) rotate(${spin+turn}deg)`;
  const at=ms=>ms/t.end,play=(el,frames)=>el.animate(frames,{duration:t.end,fill:'both'});
  play(disc,[{transform:far(-250,1.25),opacity:0},{offset:at(t.hit*.5),opacity:1},{offset:at(t.hit),transform:far(-170,1.1),easing:'linear'},{offset:at(t.home),transform:far(-95,1),easing:'cubic-bezier(.65,0,.2,1)'},{offset:.95,transform:`rotate(${spin}deg)`},{transform:`rotate(${spin}deg)`,opacity:1}]);
  play(scrim,[{opacity:1},{offset:at(t.home),opacity:1,easing:'ease-in'},{offset:.93,opacity:0},{opacity:0}]);
  play(line,[{opacity:0,letterSpacing:'.7em'},{offset:at(t.hit*.25),opacity:0,letterSpacing:'.7em',easing:'cubic-bezier(.16,1,.3,1)'},{offset:at(t.hit),opacity:1,letterSpacing:'.3em'},{offset:at(t.home),opacity:1,letterSpacing:'.34em'},{offset:at(t.home+(t.end-t.home)*.35),opacity:0,letterSpacing:'.5em'},{opacity:0}]);
  play(slam,[{opacity:0,transform:'scale(3.4)'},{offset:at(t.hit*.86),opacity:0,transform:'scale(3.4)',easing:'cubic-bezier(.5,0,1,1)'},{offset:at(t.hit),opacity:1,transform:'scale(1)',easing:'cubic-bezier(.16,1,.3,1)'},{offset:at(t.hit+(t.home-t.hit)*.2),transform:'scale(1.05)',easing:'linear'},{offset:at(t.home),opacity:1,transform:'scale(1.12)',easing:'cubic-bezier(.6,0,1,.6)'},{offset:at(t.home+(t.end-t.home)*.6),opacity:0,transform:'scale(5)'},{opacity:0,transform:'scale(5)'}]);
 }
 onStart?.(t);
 return new Promise(resolve=>{
  let done=false;
  const finish=skipped=>{
   if(done)return;done=true;clearTimeout(timer);if(skipped)onSkip?.();
   // The page behind already shows the same wheel, so a short fade hands over to it.
   const close=()=>{dialog.close();dialog.remove();resolve({skipped});};
   if(reduced)close();else{dialog.animate([{opacity:1},{opacity:0}],{duration:skipped?120:220,fill:'forwards'});setTimeout(close,skipped?120:220);}
  };
  const timer=setTimeout(()=>finish(false),t.end);
  dialog.addEventListener('click',()=>finish(true));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(true);});
  // Holding Enter on "Spin the wheel" must not skip the opening it just started.
  dialog.addEventListener('keydown',event=>{if(event.repeat)event.preventDefault();});
 });
}
