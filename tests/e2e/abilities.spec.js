import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
// Additional abilities: the ability wheel, offline text, and the AI upgrade (the provider is stubbed).
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));

test('rolled abilities get offline text at once and keep the AI text that replaces it',async({page})=>{
 test.setTimeout(150000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:false}));localStorage.setItem('fatebound.commentary.v1',JSON.stringify({frequency:'off'}));});
 let release;const gate=new Promise(r=>release=r);
 await page.route('**/api/config',route=>route.fulfill({json:{portraitsEnabled:false,abilitiesEnabled:true}}));
 await page.route('**/api/abilities',async route=>{
  const input=route.request().postDataJSON();await gate;
  const entry=key=>({name:`Tested ${key}`,description:'Written by the stub.',visual:'A glow.',combat:'Helps in a fight.',limitations:'Tires them.',mastery:'Steady.',synergies:'Pairs well.'});
  const stored=Object.values(input.abilityText.entries)[0];
  await route.fulfill({json:{signature:stored.signature,entries:Object.fromEntries(input.keys.map(k=>[k,entry(k)]))}});
 });
 await page.goto('/?spinScale=0.1');await page.locator('.origin-settings>summary').click();await page.fill('#seed-input','ab7');
 await mkdir('.impeccable/review/abilities',{recursive:true});
 let shot=false;await page.click('#auto');
 await expect(async()=>{
  if(!shot&&(await page.locator('#wheel-title').textContent())==='What’s your power?'){shot=true;await page.screenshot({path:'.impeccable/review/abilities/wheel.png'});}
  await expect(page.locator('#spin')).toHaveText('Forge another',{timeout:50});
 }).toPass({timeout:130000,intervals:[50]});
 const sheet=page.locator('.ability-sheet');
 const held=Object.keys((await active(page)).abilityText.entries).length;expect(held).toBeGreaterThanOrEqual(2);
 await expect(sheet.locator('.ability-card')).toHaveCount(held);
 await mkdir('.impeccable/review/abilities',{recursive:true});await sheet.screenshot({path:'.impeccable/review/abilities/offline.png'});await expect(sheet.locator('.racial-ability')).toBeVisible();
 release();
 await expect(sheet.locator('.ability-card').first()).toContainText('Written by AI');
 await sheet.scrollIntoViewIfNeeded();await sheet.screenshot({path:'.impeccable/review/abilities/sheet.png'});
 expect(Object.values((await active(page)).abilityText.entries).every(e=>e.source==='ai')).toBe(true);
 await page.reload();await expect(page.locator('.ability-sheet')).toContainText('Written by AI');
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
