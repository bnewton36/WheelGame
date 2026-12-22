import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
// These tests cover the sheet, storage and portraits, so they use the 9-roll classic depth. tests/e2e/profile.spec.js covers the full profile.
async function ready(page){await page.addInitScript(()=>{localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false}));if(!localStorage.getItem('fatebound.depth.v1'))localStorage.setItem('fatebound.depth.v1','1');});await page.goto('/');await expect(page.locator('#spin')).toBeVisible();await page.locator('.origin-settings>summary').click();}
async function forge(page,race='rift-saiyan-shinigami'){
 await ready(page);await page.selectOption('#race-select',race);await page.fill('#seed-input','browser-proof');await page.click('#auto');await expect(page.locator('#spin')).toHaveText('Forge another');
}
test('desktop interface exposes the wheel and matching outcome key without script errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await expect(page.locator('#forge img')).toHaveCount(0);
 await expect(page.locator('#race-select option')).toHaveCount(153);await expect(page.locator('.catalog-summary')).toContainText('152');
 await expect(page.locator('.wheel-pool li')).toHaveCount(12);
 expect((await page.locator('#wheel-canvas').boundingBox()).width).toBeGreaterThanOrEqual(500);
 await page.click('#rules-button');await expect(page.locator('#rules-dialog')).toBeVisible();await page.keyboard.press('Escape');
 await mkdir('.runtime/qa',{recursive:true});await page.screenshot({path:'.runtime/qa/desktop.png',fullPage:true});expect(errors).toEqual([]);
});
test('forge completes into a character sheet, names persist, and unavailable portraits cannot be requested',async({page})=>{
 let portraitRequests=0;page.on('request',request=>{if(request.url().endsWith('/api/portrait'))portraitRequests++;});
 await forge(page);await expect(page.locator('#collection-count')).toHaveText('1');
 await expect(page.locator('#wheel-canvas')).toHaveCount(0);await expect(page.locator('.character-details')).toBeVisible();
 await page.fill('#character-name','Ash of the Crossing');await page.locator('#character-name').blur();
 await page.click('[data-tab="collection"]');await expect(page.locator('#saved-grid')).toContainText('Ash of the Crossing');
 await page.reload();await expect(page.locator('#character-name')).toHaveValue('Ash of the Crossing');
 await expect(page.locator('#portrait-button')).toBeDisabled();await expect(page.locator('#portrait-service')).toContainText('not connected');
 await expect(page.locator('#prompt-button')).toBeEnabled();expect(portraitRequests).toBe(0);
 await expect(page.locator('#collection-count')).toHaveText('1');
 await page.screenshot({path:'.runtime/qa/completed.png',fullPage:true});
});
test('desktop manual spins retain focus and announce results in a stable live region',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await ready(page);
 const live=await page.locator('#forge-status').elementHandle();
 await page.locator('#spin').focus();await page.keyboard.press('Enter');await expect(page.locator('.journal li')).toHaveCount(1);
 await expect(page.locator('#spin')).toBeFocused();await expect(page.locator('#forge-status')).toContainText('Next:');
 await page.keyboard.press('Enter');await expect(page.locator('.journal li')).toHaveCount(2);await expect(page.locator('#spin')).toBeFocused();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
 await expect(page.locator('#universe-select')).toHaveValue(saved.universeId);await expect(page.locator('#race-select')).toHaveValue(saved.raceId);
 expect(await live.evaluate(el=>el===document.getElementById('forge-status'))).toBe(true);
 const result=await page.locator('.result-strip').boundingBox();expect(result.y+result.height).toBeLessThanOrEqual(900);
 await page.screenshot({path:'.runtime/qa/desktop-active.png',fullPage:true});
});
test('active origin is fixed and restart can be cancelled or confirmed without touching saved characters',async({page})=>{
 await ready(page);await page.selectOption('#race-select','naruto-uchiha-clan');await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1);
 await expect(page.locator('#universe-select')).toBeDisabled();await expect(page.locator('#race-select')).toBeDisabled();await expect(page.locator('#seed-input')).toBeDisabled();
 await expect(page.locator('.run-settings')).toContainText('fixed for this run');
 page.once('dialog',dialog=>dialog.dismiss());await page.click('#restart-run');await expect(page.locator('.journal li')).toHaveCount(1);
 page.once('dialog',dialog=>dialog.accept());await page.click('#restart-run');await expect(page.locator('.journal li')).toHaveCount(0);await expect(page.locator('#universe-select')).toBeEnabled();await expect(page.locator('#universe-select')).toBeFocused();
});
test('conditional wheel explains its actual lineage gate',async({page})=>{
 await ready(page);await page.selectOption('#race-select','bleach-shinigami');
 for(let i=0;i<12;i++){
  if((await page.locator('#wheel-title').textContent()).includes('Zanpakuto'))break;
  await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(i+1);
 }
 await expect(page.locator('#wheel-title')).toContainText('Zanpakuto');await expect(page.locator('.eligibility-note')).toContainText('Available because: Shinigami');
});
test('configured portrait errors stay beside the action without losing character edits',async({page})=>{
 await page.route('**/api/config',route=>route.fulfill({json:{portraitsEnabled:true}}));
 await page.route('**/api/portrait',route=>route.fulfill({status:502,json:{error:'The image service is unavailable. Retry shortly; your character is saved.'}}));
 await forge(page);await page.fill('#character-name','A long original name 星 ✨');await expect(page.locator('#name-status')).toContainText('Name saved');
 await page.click('#portrait-button');await expect(page.locator('#portrait-error')).toContainText('Retry shortly');await expect(page.locator('#portrait-button')).toBeEnabled();
 await expect(page.locator('#character-name')).toHaveValue('A long original name 星 ✨');await expect(page.locator('#collection-count')).toHaveText('1');
});

test('a missing saved portrait shows an honest empty state without guide artwork',async({page})=>{
 await forge(page);
 await page.evaluate(()=>{const key='fatebound.active.v1',character=JSON.parse(localStorage.getItem(key));character.portrait='/portraits/'+'a'.repeat(64)+'.png';localStorage.setItem(key,JSON.stringify(character));});
 await page.route('**/portraits/*.png',route=>route.fulfill({status:404,body:'Not found'}));
 await page.reload();await expect(page.locator('.portrait-unavailable')).toContainText('Your character is intact');
 await expect(page.locator('#forge img')).toHaveCount(0);await expect(page.locator('#prompt-button')).toBeEnabled();
 await expect(page.locator('#character-heading')).toHaveText('Saiyan–Shinigami');
});
test('completed desktop sheet exposes earned abilities, naming, and export before another roll',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await forge(page);
 await expect(page.locator('#character-heading')).toBeFocused();await expect(page.locator('.earned-list').first()).toBeVisible();
 const actions=await page.locator('#export-character').boundingBox();expect(actions.y+actions.height).toBeLessThanOrEqual(900);
 await page.fill('#character-name','W'.repeat(60));await page.reload();await expect(page.locator('#character-name')).toHaveValue('W'.repeat(60));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
 const downloadEvent=page.waitForEvent('download');await page.click('#export-character');const download=await downloadEvent;expect(download.suggestedFilename()).toBe('fatebound-character.json');
 await page.screenshot({path:'.runtime/qa/desktop-character-sheet.png',fullPage:true});
});
test('backup export/import validates and deduplicates characters',async({page})=>{
 await forge(page,'naruto-uchiha-clan');await page.click('[data-tab="collection"]');
 const downloaded=page.waitForEvent('download');await page.click('#export-all');const download=await downloaded;
 await page.setInputFiles('#import-file',await download.path());await expect(page.locator('#toast')).toContainText('Imported 1 validated character (1 already saved, updated)');await expect(page.locator('#collection-count')).toHaveText('1');
 await page.setInputFiles('#import-file',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"characters":[{}]}')});
 await expect(page.locator('#toast')).toContainText('Import failed');await expect(page.locator('#collection-count')).toHaveText('1');
});
test('codex filters origins and opens a pinned forge; paths expose prerequisites',async({page})=>{
 await ready(page);await page.click('[data-tab="codex"]');await page.fill('#codex-search','Lunarian');
 await expect(page.locator('.identity-card')).toHaveCount(1);await page.click('[data-origin="op-lunarian"]');
 await expect(page.locator('#universe-select')).toHaveValue('op');await expect(page.locator('#race-select')).toHaveValue('op-lunarian');
 await page.click('[data-tab="paths"]');await page.fill('#path-search','Super Saiyan Blue');await expect(page.locator('.path')).toHaveCount(2);
 await expect(page.locator('#path-grid')).toContainText('Requires: Super Saiyan + Super Saiyan God');
});
test('unfinished seeded progress resumes without changing its next outcome',async({page})=>{
 await ready(page);await page.fill('#seed-input','resumable');await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1);
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
 await page.reload();await expect(page.locator('.journal li')).toHaveCount(1);await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(2);
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
 const expected=await page.evaluate(async selections=>{const e=await import('/src/core/engine.js');const c=await(await fetch('/data/catalog.json')).json();return e.generate(c,selections).history.slice(0,2);},before.selections);
 expect(after.history).toEqual(expected);
});
test('mobile forge, catalog and collection fit the viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.click('#footer-rules');await expect(page.locator('#rules-dialog')).toBeVisible();await page.keyboard.press('Escape');
 await page.screenshot({path:'.runtime/qa/mobile.png',fullPage:true});
 await page.click('[data-tab="codex"]');await expect(page.locator('.identity-card')).toHaveCount(152);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.click('[data-tab="collection"]');await expect(page.locator('#empty-forge')).toBeVisible();
});
test('animated spin prevents double rolls and exposes exact eligible odds',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await page.click('#spin');
 await expect(page.locator('#spin')).toBeDisabled();await expect(page.locator('.wheel-pool')).toContainText('Dragon Ball');
 await expect(page.locator('#spin')).toBeEnabled({timeout:6000});await expect(page.locator('.journal li')).toHaveCount(1);await expect(page.locator('#spin')).toBeFocused();
});
