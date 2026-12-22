import {test,expect} from '@playwright/test';
// Records the real game's wheel each animation frame and compares it with the reference video
// measurements in docs/systems/PACING.md. Reactions are off so the direct (no cutaway) timeline runs.
async function ready(page){
 await page.addInitScript(()=>{localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:false}));});
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await expect(page.locator('#spin')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>!!window.fateboundPacing)).toBe(true);
}
const record=page=>page.evaluate(()=>new Promise(resolve=>{const out=[],t0=performance.now();let readouts=new Set(),last='',landing=null;
 const tick=now=>{const w=window.fateboundPacing.wheel();if(w){out.push({t:now-t0,r:w.rotation,spot:w.spotlight,winner:w.winner});if(w.spotlight&&!landing)landing=w;}const text=document.querySelector('.result-strip strong')?.textContent;if(text){readouts.add(text);last=text;}
  if(now-t0<5200)requestAnimationFrame(tick);else resolve({frames:out,readouts:[...readouts],last,landing});};
 document.querySelector('#spin').click();requestAnimationFrame(tick);}));

test('a spin follows the reference curve, readout and spotlight timing',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 const {frames,readouts,last,landing}=await record(page);
 const moving=frames.filter((f,i)=>i&&f.r!==frames[i-1].r);
 const start=moving[0].t,stop=moving.at(-1).t;
 // Wheel waits ~0.2 s on "???", then moves for ~2.87 s.
 expect(start).toBeGreaterThan(120);expect(start).toBeLessThan(450);
 expect(stop-start).toBeGreaterThan(2600);expect(stop-start).toBeLessThan(3050);
 expect(readouts[0]).toBe('???');expect(readouts.length).toBeGreaterThan(3);
 // Peak angular speed in the first 120 ms; half the rotation done within ~0.35 s.
 const total=moving.at(-1).r-frames[0].r,halfAt=moving.find(f=>f.r-frames[0].r>=total/2).t-start;
 expect(total/(2*Math.PI)).toBeGreaterThan(4.9);expect(total/(2*Math.PI)).toBeLessThan(6.1);
 expect(halfAt).toBeLessThan(380);
 // Spotlight ~0.4 s after standstill, on the saved outcome.
 const lit=frames.find(f=>f.spot>0);expect(lit).toBeTruthy();
 expect(lit.t-stop).toBeGreaterThan(280);expect(lit.t-stop).toBeLessThan(650);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.at(-1));
 expect(lit.winner).toBe(saved.optionId);expect(last).toBe(saved.name);
 // The resting angle sits inside the winning segment (cosmetic jitter never changes the result).
 const inside=(w=>{const TAU=Math.PI*2,a=((-Math.PI/2-w.rotation+Math.PI/2)%TAU+TAU)%TAU-Math.PI/2,s=w.segments.find(s=>s.id===w.winner);return a>=s.start&&a<s.end;})(landing);
 expect(inside).toBe(true);
 await page.screenshot({path:'.impeccable/review/spinner/pacing-spotlight.png'});
 expect(errors).toEqual([]);
});

test('the pacing setting persists and quick pacing shortens the spin',async({page})=>{
 await ready(page);await page.click('#reaction-settings-open');await page.selectOption('#pacing-select','quick');await page.click('#reaction-settings-close');
 await page.reload();await expect(page.locator('#spin')).toBeVisible();await expect.poll(()=>page.evaluate(()=>window.fateboundPacing?.get().preset)).toBe('quick');
 const {frames}=await record(page);const moving=frames.filter((f,i)=>i&&f.r!==frames[i-1].r);
 expect(moving.at(-1).t-moving[0].t).toBeLessThan(1200);
});
