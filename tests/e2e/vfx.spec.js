import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const review='.impeccable/review/vfx';
const hasWebGL2=page=>page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'));
const noReactions=page=>page.addInitScript(()=>localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false})));
const frames=page=>page.evaluate(()=>window.vfxLab.stats.vfx?.frames??0);

test('preview page renders every Dimensional tier through the real module without errors',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/public/labs/vfx-lab.html');
 test.skip(!await hasWebGL2(page),'WebGL2 unavailable in this browser');
 await expect.poll(()=>page.evaluate(()=>window.vfxLab?.active)).toBe(true);await mkdir(review,{recursive:true});
 for(const [layout,palette] of [['mixed','obsidian'],['show','vivid'],['hair','ivory'],['game','obsidian']]){
  await page.selectOption('[name=layout]',layout);await page.selectOption('[name=palette]',palette);await page.waitForTimeout(900);
  expect(await page.evaluate(()=>window.vfxLab.stats.vfx.drawCalls)).toBeGreaterThan(0);await page.screenshot({path:`${review}/lab-${layout}-${palette}.png`});}
 for(const rarity of ['rare','epic','legendary','mythic','outerversal','boundless']){await page.selectOption('[name=solo]',rarity);await page.waitForTimeout(250);expect(await page.evaluate(()=>window.vfxLab.active)).toBe(true);}
 await page.click('[data-rot=fast]');await page.waitForTimeout(600);const s=await page.evaluate(()=>window.vfxLab.stats.vfx);expect(s.particles).toBeGreaterThan(0);expect(s.instances).toBeGreaterThanOrEqual(s.particles);
 expect(errors).toEqual([]);
});

test('reduced motion runs the calm preset: slow, throttled, no discharges',async({page})=>{
 await page.goto('/public/labs/vfx-lab.html');test.skip(!await hasWebGL2(page),'WebGL2 unavailable');
 await page.selectOption('[name=solo]','outerversal');await page.waitForTimeout(1500);
 const a=await page.evaluate(()=>window.vfxLab.stats.vfx);expect(a.reduced).toBe(true);expect(a.bolts).toBe(0);
 const f0=a.frames;await page.waitForTimeout(1000);const f1=await frames(page);expect(f1-f0).toBeLessThanOrEqual(33);expect(f1).toBeGreaterThan(f0);
});

test('rendering pauses when the tab is hidden or the wheel is off-screen',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/public/labs/vfx-lab.html');test.skip(!await hasWebGL2(page),'WebGL2 unavailable');
 await expect.poll(()=>frames(page)).toBeGreaterThan(5);
 await page.evaluate(()=>{document.querySelector('#wheel-host').style.transform='translateY(6000px)';});await page.waitForTimeout(300);
 let paused=await frames(page);await page.waitForTimeout(300);expect(await frames(page)).toBe(paused);expect(await page.evaluate(()=>window.vfxLab.stats.vfx.paused)).toBe(true);
 await page.evaluate(()=>{document.querySelector('#wheel-host').style.transform='';});await expect.poll(()=>frames(page)).toBeGreaterThan(paused);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
 paused=await frames(page);await page.waitForTimeout(300);expect(await frames(page)).toBe(paused);
});

test('without WebGL2 the flagged game keeps the Canvas 2D wheel and spins normally',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await noReactions(page);
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return type==='webgl2'?null:get.call(this,type,...rest);};});
 await page.goto('/?vfx=1');await expect(page.locator('#spin')).toBeVisible();
 await expect(page.locator('.vfx-layer')).toHaveCount(0);
 await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1);expect(errors).toEqual([]);
});

test('seeded outcomes are identical with effects on and off',async({browser})=>{
 test.setTimeout(90000);const histories=[];
 for(const flag of ['0','1']){const page=await browser.newPage({reducedMotion:'no-preference'});await noReactions(page);
  await page.goto(`/?vfx=${flag}`);await expect(page.locator('#spin')).toBeVisible();await page.locator('.origin-settings>summary').click();await page.fill('#seed-input','dimensional-parity');
  for(let i=1;i<=4;i++){await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(i,{timeout:15000});}
  histories.push(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.map(h=>[h.wheelId,h.optionId])));
  const expected=await page.evaluate(async()=>{const e=await import('/src/core/engine.js');const c=await(await fetch('/data/catalog.json')).json();return e.generate(c,{seed:'dimensional-parity'}).history.slice(0,4).map(h=>[h.wheelId,h.optionId]);});
  expect(histories.at(-1)).toEqual(expected);await page.close();}
 expect(histories[1]).toEqual(histories[0]);
});

test('flagged game: effect layer attaches, never widens the page and sits below labels',async({page})=>{
 await noReactions(page);await page.emulateMedia({reducedMotion:'no-preference'});
 for(const [w,h] of [[1440,900],[390,844]]){await page.setViewportSize({width:w,height:h});await page.goto('/?vfx=1');await expect(page.locator('#spin')).toBeVisible();await page.waitForTimeout(600);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  if(await hasWebGL2(page)){const z=await page.evaluate(()=>{const l=document.querySelector('.vfx-layer'),a=document.querySelector('#wheel-aura');return l&&{pe:getComputedStyle(l).pointerEvents,before:!!(l.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING)};});
   if(z){expect(z.pe).toBe('none');expect(z.before).toBe(true);}}
  await mkdir(review,{recursive:true});await page.screenshot({path:`${review}/game-${w}.png`});}
});
