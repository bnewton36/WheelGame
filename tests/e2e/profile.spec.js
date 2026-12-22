import {test,expect} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
import {generate} from '../../src/core/engine.js';
// Ruleset 2: the full character profile. ?spinScale speeds up the reference pacing for testing only.
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
async function ready(page,{depth}={}){
 await page.addInitScript(({depth})=>{if(sessionStorage.getItem('init'))return;sessionStorage.setItem('init','1');
  localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:false}));localStorage.setItem('fatebound.commentary.v1',JSON.stringify({frequency:'off'}));
  if(depth)localStorage.setItem('fatebound.depth.v1',String(depth));},{depth});
 await page.goto('/?spinScale=0.1');await expect(page.locator('#spin')).toBeVisible();await page.locator('.origin-settings>summary').click();
}
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
async function spins(page,n){for(let i=0;i<n;i++){const count=await page.locator('.journal li').count();await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(count+1);}}

test('a full-profile character completes with origin, identity, attributes, combat and limitations',async({page})=>{
 test.setTimeout(150000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ready(page);await expect(page.locator('#depth-select')).toHaveValue('10');
 await page.fill('#seed-input','profile-e2e');await page.click('#auto');
 await expect(page.locator('#spin')).toHaveText('Forge another',{timeout:140000});
 const character=await active(page);
 expect(character.selections.creation).toBe(10);expect(character.history.length).toBeGreaterThanOrEqual(30);
 expect(character.history.map(h=>`${h.wheelId}:${h.optionId}`)).toEqual(generate(catalog,{seed:'profile-e2e'}).history.map(h=>`${h.wheelId}:${h.optionId}`));
 const sheet=page.locator('.profile-sheet');await expect(sheet).toBeVisible();
 await expect(sheet.locator('.attribute-list li')).toHaveCount(12);
 for(const group of ['Origin','Identity','Combat','Limitations'])await expect(sheet.locator('.profile-group h4',{hasText:group})).toBeVisible();
 await expect(sheet).toContainText(`${character.profile.ageValue.toLocaleString("en-US")} years`);await expect(sheet).toContainText(' cm');
 await expect(page.locator('#collection-count')).toHaveText('1');
 await page.reload();await expect(page.locator('.profile-sheet')).toBeVisible();
 await mkdir('.impeccable/review/profile',{recursive:true});
 await page.locator('.profile-sheet').scrollIntoViewIfNeeded();await page.screenshot({path:'.impeccable/review/profile/desktop-sheet.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.locator('.profile-sheet').scrollIntoViewIfNeeded();
 await page.screenshot({path:'.impeccable/review/profile/mobile-sheet.png',fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});

test('seeded profile wheels match the engine and explain their equal odds',async({page})=>{
 test.setTimeout(90000);
 // A capital homeland used to favour noble houses; with equal odds the note must not claim that.
 const capitals=new Set(catalog.wheels.find(w=>w.id==='kingdom').options.filter(o=>o.tags.includes('capital-born')).map(o=>o.id));
 let seed='';for(let i=0;!seed;i++){const s=generate(catalog,{seed:`odds-${i}`});if(capitals.has(s.profile.kingdom))seed=`odds-${i}`;}
 await ready(page);await page.fill('#seed-input',seed);
 const expected=generate(catalog,{seed}).history,background=expected.findIndex(h=>h.wheelId==='backstory');
 await spins(page,background);
 await expect(page.locator('#wheel-title')).toHaveText('Background');
 await expect(page.locator('.eligibility-note')).toContainText('every background is equally likely');
 await expect(page.locator('.eligibility-note')).not.toContainText('as likely;');
 await expect(page.locator('.roll-phases [aria-current]')).toHaveText('Origin');
 await expect(page.locator('.live-profile li')).toHaveCount(4);
 expect((await active(page)).history.map(h=>h.optionId)).toEqual(expected.slice(0,background).map(h=>h.optionId));
 await page.locator('.odds-disclosure summary').click();
 const total=(await active(page)).history.length;expect(total).toBe(background);
 await mkdir('.impeccable/review/profile',{recursive:true});await page.screenshot({path:'.impeccable/review/profile/desktop-odds-shift.png',fullPage:true});
});

test('character depth is chosen before a run, persists and classic skips the profile',async({page})=>{
 await ready(page);
 await page.selectOption('#depth-select','1');await page.reload();await page.locator('.origin-settings>summary').click();
 await expect(page.locator('#depth-select')).toHaveValue('1');
 await spins(page,4);
 const character=await active(page);expect(character.selections.creation).toBeUndefined();
 expect(character.history.map(h=>h.wheelId)).toEqual(['universe','identity','convergence','aptitude']);
 await expect(page.locator('#depth-select')).toBeDisabled();
 await expect(page.locator('.roll-phases li')).toHaveText(['Origin','Training','Powers','Awakenings']);
 page.once('dialog',d=>d.accept());await page.click('#restart-run');
 await page.selectOption('#depth-select','10');await spins(page,4);
 expect((await active(page)).history.map(h=>h.wheelId)).toEqual(['universe','identity','convergence','subrace']);
 await expect(page.locator('.roll-phases li')).toHaveText(['Origin','Identity','Powers','Awakenings','Limits']);
});

test('a new wheel announces itself, keeps playing into the next spin, and stays still with reduced motion',async({page})=>{
 await ready(page);await expect(page.locator('.stage')).not.toHaveClass(/wheel-changed/);
 const running=()=>page.evaluate(()=>document.getAnimations().filter(a=>a.animationName?.startsWith('wheel-')).length);
 await spins(page,1);await expect(page.locator('#wheel-title')).toHaveText('Race & lineage');expect(await running()).toBe(0);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();await expect(page.locator('#spin')).toBeVisible();
 await expect(page.locator('.stage')).not.toHaveClass(/wheel-changed/);// restoring a run is not a change
 await page.click('#spin');await expect(page.locator('#wheel-title')).toHaveText('Affinity');
 await expect(page.locator('.stage')).toHaveClass(/wheel-changed/);expect(await running()).toBeGreaterThan(0);
 // Spinning straight away re-renders the forge: the entrance resumes part-way instead of restarting.
 await page.waitForTimeout(150);await page.click('#spin');
 expect(await page.locator('.stage').evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--change-delay')))).toBeLessThan(-100);
});
