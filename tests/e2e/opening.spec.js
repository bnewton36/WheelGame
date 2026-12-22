import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {generate} from '../../src/core/engine.js';
// The opening before a new character's first spin. The shared config switches it off; these tests switch it on.
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
async function ready(page,{motion='no-preference'}={}){
 await page.addInitScript(()=>{if(sessionStorage.getItem('init'))return;sessionStorage.setItem('init','1');localStorage.setItem('fatebound.opening.v1','on');
  localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:false}));localStorage.setItem('fatebound.commentary.v1',JSON.stringify({frequency:'off'}));});
 await page.emulateMedia({reducedMotion:motion});await page.goto('/?spinScale=0.1');await expect(page.locator('#spin')).toBeVisible();
}
const rolls=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')??'null')?.history.map(h=>h.optionId)??[]);

test('the first spin opens with the title, lands on the real wheel, then rolls the seeded result; later spins skip it',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await page.locator('.origin-settings>summary').click();await page.fill('#seed-input','opening');await page.click('#spin');
 await expect(page.locator('.opening h2')).toHaveText(/let’s see your life/i);expect(await rolls(page)).toEqual([]);
 // Last frame: the giant wheel covers the real one (rim radius 387 of the 500-unit canvas half-width).
 const fit=await page.evaluate(()=>{for(const a of document.querySelector('.opening-wheel').getAnimations()){a.pause();a.currentTime=a.effect.getTiming().duration;}
  const d=document.querySelector('.opening-wheel'),b=d.getBoundingClientRect(),c=document.querySelector('#wheel-canvas').getBoundingClientRect();return {dx:b.x+b.width/2-c.x-c.width/2,dy:b.y+b.height/2-c.y-c.height/2,size:d.offsetWidth/c.width};});
 expect(Math.abs(fit.dx)).toBeLessThan(1);expect(Math.abs(fit.dy)).toBeLessThan(1);expect(fit.size).toBeCloseTo(.774,2);
 await expect(page.locator('.opening')).toHaveCount(0);await expect(page.locator('.journal li')).toHaveCount(1);
 await page.click('#spin');await expect(page.locator('.opening')).toHaveCount(0);await expect(page.locator('.journal li')).toHaveCount(2);
 expect(await rolls(page)).toEqual(generate(catalog,{seed:'opening'}).history.slice(0,2).map(h=>h.optionId));expect(errors).toEqual([]);
});
test('Escape, a click and the Skip button each end it early and the spin still happens',async({page})=>{
 await ready(page);
 for(const skip of [()=>page.keyboard.press('Escape'),()=>page.mouse.click(40,300),()=>page.click('.opening-skip')]){
  await page.click('#spin');await expect(page.locator('.opening')).toBeVisible();await skip();
  await expect(page.locator('.opening')).toHaveCount(0,{timeout:900});await expect(page.locator('.journal li')).toHaveCount(1);
  await expect(page.locator('#spin')).toHaveText('Spin the wheel');page.once('dialog',d=>d.accept());await page.evaluate(()=>document.querySelector('#restart-run').click());
 }
});
test('reduced motion shows a still title; the setting turns the opening off and persists',async({page})=>{
 await ready(page,{motion:'reduce'});await page.click('#spin');await expect(page.locator('.opening h2')).toBeVisible();
 expect(await page.evaluate(()=>document.querySelector('.opening').getAnimations({subtree:true}).length)).toBe(0);
 await expect(page.locator('.journal li')).toHaveCount(1);
 await page.click('#reaction-settings-open');await page.uncheck('#opening-toggle');await page.click('#reaction-settings-close');await page.reload();await expect(page.locator('#opening-toggle')).not.toBeChecked();
 await page.locator('.origin-settings>summary').click();page.once('dialog',d=>d.accept());await page.click('#restart-run');await page.click('#spin');
 await expect(page.locator('.opening')).toHaveCount(0);await expect(page.locator('.journal li')).toHaveCount(1);
});
