import {test,expect} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {generate} from '../../src/core/engine.js';
import {simulateLife,journeyRecord} from '../../src/journey/journey.js';
// The life journey after creation: the title, the recurring "What do you do now?" wheel, the legacy card.
// The other specs switch the journey off (playwright.config.js); this one starts with empty storage, so it is on.
const catalog=JSON.parse(await readFile(new URL('../../data/catalog.json',import.meta.url),'utf8'));
test.use({storageState:{cookies:[],origins:[]}});
async function ready(page){
 await page.addInitScript(()=>{if(sessionStorage.getItem('init'))return;sessionStorage.setItem('init','1');
  localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:false,sound:false}));localStorage.setItem('fatebound.depth.v1','1');});
 await page.goto('/');await expect(page.locator('#spin')).toBeVisible();await page.locator('.origin-settings>summary').click();
}
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
async function spinTo(page,until,limit=40){
 for(let i=0;i<limit;i++){if(await until())return;await page.click('#spin');await expect(page.locator('#spin')).not.toHaveText('Spinning…',{timeout:15000});}
 throw new Error('Did not reach the expected wheel');
}

test('creation flows into the title and the recurring action wheel, and resumes after a reload',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ready(page);await expect(page.locator('#journey-select')).toHaveValue('on');
 await page.fill('#seed-input','journey-browser');
 await spinTo(page,async()=>(await page.locator('#wheel-title').textContent())==='What’s your title?');
 const created=await active(page);expect(created.complete).toBe(true);expect(created.journey.history).toEqual([]);
 await page.click('#spin');await expect(page.locator('#wheel-title')).toHaveText('What do you do now?',{timeout:15000});
 await expect(page.locator('.wheel-pool')).toContainText('Find a Treasure');await expect(page.locator('.eligibility-note')).toContainText('Retiring ends the journey');
 // A few deeds, then reload: the journey continues where it was, on the same wheel.
 for(let i=0;i<3;i++){await page.click('#spin');await expect(page.locator('#spin')).not.toHaveText('Spinning…',{timeout:15000});}
 const before=await active(page),wheel=await page.locator('#wheel-title').textContent();
 await page.reload();await expect(page.locator('#wheel-title')).toHaveText(wheel);
 expect((await active(page)).journey).toEqual(before.journey);
 // The journey uses its own seeded stream: the browser life so far matches the reference simulation.
 const expected=journeyRecord(simulateLife(catalog,generate(catalog,{seed:'journey-browser',creation:1}))).history;
 expect(before.journey.history.map(h=>h.optionId)).toEqual(expected.slice(0,before.journey.history.length).map(h=>h.optionId));
 expect(errors).toEqual([]);
});

test('auto plays a whole life to the legacy card, saved with its journey',async({page})=>{
 test.setTimeout(180000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ready(page);await page.fill('#seed-input','journey-legacy');await page.click('#auto');
 await expect(page.locator('#legacy-heading')).toBeVisible({timeout:170000});
 await expect(page.locator('.complete-intro h1')).toHaveText('Their legend');
 await expect(page.locator('.legacy-title')).not.toHaveText('No title');
 await expect(page.locator('.legacy-stats')).toContainText('Race');
 await expect(page.locator('#begin-journey')).toHaveCount(0);
 const saved=await active(page),expected=journeyRecord(simulateLife(catalog,generate(catalog,{seed:'journey-legacy',creation:1})));
 expect(saved.journey.history.map(h=>h.optionId)).toEqual(expected.history.map(h=>h.optionId));
 expect(saved.journey.history.at(-1).wheelId).toMatch(/^(action|war|rivalry)$/);
 const collection=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.collection.v1')));
 expect(collection.characters[0].journey.history.length).toBe(saved.journey.history.length);
 await mkdir('.runtime/qa',{recursive:true});await page.screenshot({path:'.runtime/qa/legacy.png',fullPage:true});
 expect(errors).toEqual([]);
});

test('switched off, creation stops at the sheet and "Live their life" starts the journey later',async({page})=>{
 await ready(page);await page.selectOption('#journey-select','off');await page.fill('#seed-input','journey-later');
 await page.click('#auto');await expect(page.locator('#begin-journey')).toBeVisible({timeout:30000});
 expect((await active(page)).journey).toBeUndefined();
 await page.click('#begin-journey');await expect(page.locator('#wheel-title')).toHaveText('What’s your title?');
 await page.reload();await expect(page.locator('#wheel-title')).toHaveText('What’s your title?');
});

test('imported journeys are replayed: valid ones open as a legend, tampered ones are dropped',async({page},testInfo)=>{
 const good=generate(catalog,{seed:'journey-import-good',creation:1}),bad=generate(catalog,{seed:'journey-import-bad',creation:1});
 good.name='Imported Legend';good.journey=journeyRecord(simulateLife(catalog,good));
 bad.name='Tampered Life';const forged=journeyRecord(simulateLife(catalog,bad));forged.history[1]={...forged.history[1],optionId:'retire',name:'Retire'};bad.journey=forged;
 const file=testInfo.outputPath('journey-backup.json');await writeFile(file,JSON.stringify({version:1,characters:[good,bad]}));
 await ready(page);await page.click('[data-tab="collection"]');await page.setInputFiles('#import-file',file);
 await expect(page.locator('#toast')).toContainText('Imported 2 validated characters');
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.collection.v1')).characters);
 expect(stored.find(c=>c.name==='Imported Legend').journey.history.length).toBe(good.journey.history.length);
 expect(stored.find(c=>c.name==='Tampered Life').journey).toBeUndefined();
 await page.locator('.saved-card',{hasText:'Imported Legend'}).locator('[data-open]').click();
 await expect(page.locator('#legacy-heading')).toBeVisible();await expect(page.locator('.complete-intro h1')).toHaveText('Their legend');
});
