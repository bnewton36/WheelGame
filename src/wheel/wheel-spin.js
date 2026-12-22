import {landingRotation,segmentAt} from './wheel-geometry.js';
import {spinProgress,spinSpeed,REFERENCE} from './spin-pacing.js';
// Animates to the engine-selected outcome; it never chooses one. Motion follows the curve measured
// from the reference video (src/wheel/spin-pacing.js), evaluated from elapsed time so any frame rate matches.
// onBoundary(speed 0–1) fires when the pointer enters a new segment; onSegment(segment) reports which
// segment is under the pointer (for the live readout). Both only observe the spin.
// `jitter` (0–1, cosmetic) moves the resting point inside the winning segment; it is drawn from
// Math.random by default, never from gameplay randomness, and stays well inside the segment.
export function spinTo(renderer,id,{duration=REFERENCE.spinMs,turns=5,onStart,onBoundary,onSegment,jitter=Math.random()}={}){
 const segment=renderer.segments.find(s=>s.option.id===id);if(!segment)return Promise.reject(new Error('Outcome is not on this wheel'));
 const initial=renderer.rotation,offset=(Math.min(1,Math.max(0,jitter))-.5)*segment.arc*.7;
 const target=landingRotation(renderer.segments,id,initial,turns)-offset;let start;
 // `spinning` is read by the effect layer only; it never feeds back into the outcome or timing.
 renderer.spinning=true;
 const under=r=>segmentAt(renderer.segments,-Math.PI/2-r);const watch=(onBoundary||onSegment)&&duration;let current=watch?under(initial):null;
 return new Promise(resolve=>{function frame(now){if(start===undefined){start=now;onStart?.();}const t=duration?Math.min(1,(now-start)/duration):1;renderer.setRotation(initial+(target-initial)*spinProgress(t));
  if(current){const next=under(renderer.rotation);if(next!==current){current=next;onBoundary?.(spinSpeed(t));onSegment?.(next);}}
  // setRotation queues the final paint. Resolve after that paint's callback, so landing
  // feedback follows the displayed winner even when a frame was delayed.
  if(t<1)requestAnimationFrame(frame);else{renderer.spinning=false;requestAnimationFrame(()=>resolve(target));}}requestAnimationFrame(frame);});
}
