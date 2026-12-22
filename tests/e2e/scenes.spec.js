import {test,expect} from '@playwright/test';
const SCENES=['city','blackhole','lava','vault','solar','shrine','storm','embers'];
async function ready(page){await page.addInitScript(()=>localStorage.setItem('fatebound.opening.v1','off'));await page.goto('/');await expect(page.locator('#scene-select')).toBeVisible();}
const frames=page=>page.locator('#backdrop').evaluate(c=>+(c.dataset.frames??0));
/** Share of sampled backdrop pixels that are not black (the WebGL engine draws a frame and reads it back). */
const lit=page=>page.locator('#backdrop').evaluate(c=>{
 if(c.fateboundSample)return c.fateboundSample();
 const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,on=0;for(let i=0;i<d.length;i+=4*97){n++;if(d[i]+d[i+1]+d[i+2]>30)on++;}return on/n;});
/** Resolves once the environment engine is showing `id` with the transition finished. */
const showing=(page,id)=>page.waitForFunction(id=>{const e=document.querySelector('#backdrop').fateboundEngine;return !e||(e.cur?.def.id===id&&e.cur.ready&&e.mix>=1);},id,{timeout:20000});

test('black is the default; every environment draws, animates and is remembered',async({page})=>{
 test.setTimeout(120000);
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await expect(page.locator('html')).toHaveAttribute('data-scene','black');await expect(page.locator('#backdrop')).toBeHidden();
 const options=await page.locator('#scene-select option').evaluateAll(o=>o.map(x=>x.value));
 expect(options).toEqual(['black',...SCENES]);
 for(const id of SCENES){
  await page.selectOption('#scene-select',id);await expect(page.locator('html')).toHaveAttribute('data-scene',id);await expect(page.locator('#backdrop')).toBeVisible();
  await showing(page,id);
  const before=await frames(page);await expect.poll(()=>frames(page)).toBeGreaterThan(before+5);
  expect(await lit(page),id).toBeGreaterThan(id==='solar'||id==='embers'?.04:.15);
 }
 await page.reload();await expect(page.locator('#scene-select')).toHaveValue('embers');await expect(page.locator('html')).toHaveAttribute('data-scene','embers');
 await page.setViewportSize({width:390,height:844});await page.selectOption('#scene-select','vault');await showing(page,'vault');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.selectOption('#scene-select','black');await expect(page.locator('#backdrop')).toBeHidden();
});

test('reduced motion shows a still scene, and spinning still works on top of it',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('fatebound.scene.v1','vault'));await ready(page);
 await expect(page.locator('#backdrop')).toBeVisible();await showing(page,'vault');expect(await lit(page)).toBeGreaterThan(.15);
 const still=await frames(page);await page.waitForTimeout(600);expect(await frames(page)).toBe(still);
 await page.click('#spin');await expect(page.locator('#spin')).toHaveText('Spin the wheel',{timeout:15000});
});

test('environment lab compares environments, qualities and layers',async({page})=>{
 test.setTimeout(60000);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/public/labs/environment-lab.html?env=lava&q=medium');await page.waitForFunction(()=>globalThis.lab);
 await page.waitForFunction(()=>lab.engine.cur?.ready);
 const layers=page.locator('#layers input');await expect(layers).toHaveCount(8);
 await layers.first().uncheck();expect(await page.evaluate(()=>lab.engine.layers&1)).toBe(0);
 await page.click('#quality [data-id=ultra]');expect(await page.evaluate(()=>lab.engine.qualityName)).toBe('ultra');
 const result=await page.evaluate(()=>lab.bench({ids:['lava'],qualities:['low'],seconds:.5}));
 expect(result[0]).toMatchObject({env:'lava',quality:'low'});expect(result[0].fps).toBeGreaterThan(0);
 await page.click('#compare-scenes');await expect(page.locator('#grid figure')).toHaveCount(8);
 await page.click('#single');await expect(page.locator('#grid')).toBeHidden();
});
