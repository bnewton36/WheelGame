import {test,expect} from '@playwright/test';
// Reactions are off so no dialog interrupts; the audio system is inspected via its stats.
async function ready(page,{spinSound=true,seed}={}){
 await page.addInitScript(({spinSound})=>{if(!localStorage.getItem('fatebound.reactions.v1'))localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound}));},{spinSound});
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await expect(page.locator('#spin')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>!!window.fateboundAudio)).toBe(true);
}
const stats=page=>page.evaluate(()=>{const s=window.fateboundAudio.stats;return {ready:s.ready,played:s.played,last:s.last,log:s.log,dropped:s.dropped,bytes:s.bytes,buffers:s.buffers};});
test('nothing plays before a gesture; a spin plays ticks, wheel movement and a landing cue',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ready(page);expect((await stats(page)).ready).toBe(false);
 await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1,{timeout:10000});
 await page.waitForTimeout(400);const s=await stats(page);
 expect(s.ready).toBe(true);expect(s.played.pointer).toBeGreaterThan(8);expect(s.played.wheel).toBe(1);expect(s.played.impact).toBeGreaterThan(0);
 expect(s.last.profile).toBeTruthy();expect(errors).toEqual([]);
});
test('the wheel tick setting silences ticks and persists',async({page})=>{
 await ready(page);await page.click('#reaction-settings-open');await expect(page.locator('[name=spinSound]')).toBeChecked();
 await page.uncheck('[name=spinSound]');await page.click('#reaction-settings-close');
 await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1,{timeout:10000});
 expect((await stats(page)).played.pointer).toBe(0);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.reactions.v1')).spinSound)).toBe(false);
});
test('mute is instant from the header button and the M key, and persists',async({page})=>{
 await ready(page);await page.click('#audio-mute');await expect(page.locator('#audio-mute')).toHaveText('Sound off');
 await expect.poll(()=>page.evaluate(()=>window.fateboundAudio.engine.mixer.master.gain.value)).toBeLessThan(.05);// 5 ms ramp once the context resumes
 await page.keyboard.press('m');await expect(page.locator('#audio-mute')).toHaveText('Sound on');
 await page.keyboard.press('m');await page.reload();await expect(page.locator('#audio-mute')).toHaveText('Sound off');
});
test('layer volumes are separate, saved, and reach the mixer',async({page})=>{
 await ready(page);await page.click('#reaction-settings-open');
 await expect(page.locator('[data-audio-mixer] input[type=range]')).toHaveCount(8);
 await page.locator('[name=audio-layer-music]').fill('0');await page.locator('[name=audio-layer-impact]').fill('0.4');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.audio.v1')));
 expect(saved.layers.music).toBe(0);expect(saved.layers.impact).toBe(.4);expect(saved.layers.meme).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.fateboundAudio.engine.mixer.layers.impact.volume.gain.value)).toBeCloseTo(.4,1);
});
test('seeded outcomes are identical with sound muted and fully on',async({browser})=>{
 test.setTimeout(90000);const histories=[];
 for(const muted of [true,false]){
  const page=await browser.newPage({reducedMotion:'no-preference'});
  await page.addInitScript(muted=>{localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false}));localStorage.setItem('fatebound.audio.v1',JSON.stringify({muted,master:1}));},muted);
  await page.goto('/');await expect(page.locator('#spin')).toBeVisible();await page.locator('.origin-settings>summary').click();await page.fill('#seed-input','audio-parity');
  for(let i=1;i<=4;i++){await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(i,{timeout:15000});}
  histories.push(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.map(h=>[h.wheelId,h.optionId])));
  const expected=await page.evaluate(async()=>{const e=await import('/src/core/engine.js');const c=await(await fetch('/data/catalog.json')).json();return e.generate(c,{seed:'audio-parity'}).history.slice(0,4).map(h=>[h.wheelId,h.optionId]);});
  expect(histories.at(-1)).toEqual(expected);await page.close();
 }
 expect(histories[1]).toEqual(histories[0]);
});
test('common clips preload after the first gesture; uncommon ones load only when needed; hidden tabs suspend',async({page})=>{
 const requested=[];page.on('request',r=>{if(r.url().includes('/public/audio/source/'))requested.push(r.url().split('/').pop());});
 await ready(page);expect(requested).toEqual([]);
 await page.click('#audio-mute');await page.click('#audio-mute');
 await expect.poll(()=>requested.sort().join()).toBe('reference_01.mp3,reference_03.mp3');
 await page.evaluate(()=>window.fateboundAudio.engine.preview('clip-swell-a'));await expect.poll(()=>requested.includes('reference_02.mp3')).toBe(true);
 expect(requested.filter(f=>f==='reference_01.mp3')).toHaveLength(1);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect.poll(()=>page.evaluate(()=>window.fateboundAudio.engine.ctx.state)).toBe('suspended');
});
test('audio playground: dev-only page simulates rolls, previews sounds and filters the library',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/public/labs/audio-lab.html');await page.waitForFunction(()=>window.audioLab);
 await page.mouse.click(5,5);
 await page.click('[data-scenario="Rare but terrible"]');await expect(page.locator('#lab-status')).toContainText('cursed-rare',{timeout:10000});
 await page.click('[data-fail]');await page.click('[data-fail]').catch(()=>{});await expect(page.locator('#lab-status')).toContainText('Landed',{timeout:10000});
 await page.fill('[name=q]','swell');await expect(page.locator('[data-rows] tr')).toHaveCount(await page.evaluate(()=>window.audioLab.audio.engine.registry.assets.filter(a=>[a.id,a.label,a.notes,...a.events].join(' ').toLowerCase().includes('swell')).length));
 await page.selectOption('[name=f-kind]','egg');await page.fill('[name=q]','');await expect(page.locator('[data-rows] tr')).toHaveCount(4);
 await page.locator('[data-rows] [data-play]').first().click();await expect(page.locator('[data-editor]')).toBeVisible();
 await page.locator('[name=ov-volume]').fill('1.5');await page.click('[data-ov-copy]');await expect(page.locator('[data-ov-json]')).toHaveValue(/"volume": 1.5/);
 await page.click('[data-layered]');await expect.poll(()=>page.evaluate(()=>window.audioLab.audio.stats.played.anime)).toBeGreaterThan(0);
 await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'.impeccable/review/audio/audio-lab.png',fullPage:true});
 expect(errors).toEqual([]);
});
