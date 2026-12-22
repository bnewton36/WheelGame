import {test,expect} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
import {PRESETS,CINEMATIC_PRESETS} from '../../src/reactions/reactions.js';
const manifest=JSON.parse(await readFile('public/reactions/manifest.json','utf8'));
async function open(page){
 await page.goto('/');await expect(page.locator('#spin')).toBeVisible();await page.click('#reaction-settings-open');await expect(page.locator('[data-preview]')).toBeEnabled();await page.locator('.reaction-lab>summary').click();
}
test('developer lab triggers every preset and caption, preserves game state, and fits both viewports',async({page})=>{
 test.setTimeout(60000);await page.emulateMedia({reducedMotion:'no-preference'});await open(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.selectOption('[name=category]','disbelief');await page.selectOption('[name=lab-asset]','user-disbelief-headset-disbelief');
 const asset=manifest.categories[0].assets.find(a=>a.id==='user-disbelief-headset-disbelief');
 for(const [index,caption] of asset.captions.entries()){
  await page.selectOption('[name=lab-caption]',String(index));await page.click('[data-lab-play]');await expect(page.locator('[data-media] img')).toHaveAttribute('src',asset.src);await expect(page.locator('#reaction-caption')).toHaveText(caption.replace('{result}','Preview roll').replace('{chance}','2.50%'));await page.click('[data-skip]');
 }
 await page.fill('[name=lab-text]','{race}. WHAT THE FUCK IS THIS BUILD');
 for(const preset of PRESETS){
  await page.selectOption('[name=lab-preset]',preset);await page.click('[data-lab-play]');await expect(page.locator('#reaction-dialog')).toHaveAttribute('data-preset',preset);
  if(CINEMATIC_PRESETS.includes(preset)){await expect(page.locator('.reaction-energy')).toBeVisible();await expect(page.locator('#reaction-dialog')).toHaveAttribute('data-phase','aura');}
  else await expect(page.locator('.reaction-energy')).not.toBeVisible();
  await expect(page.locator('#reaction-caption')).toHaveText('Saiyan. WHAT THE FUCK IS THIS BUILD');await page.keyboard.press('Escape');await expect(page.locator('#reaction-settings')).toBeVisible();
 }
 expect(await page.evaluate(()=>localStorage.getItem('fatebound.active.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('fatebound.reaction-history.v2'))).toBeNull();
 await mkdir('.impeccable/review/reactions',{recursive:true});
 for(const [size,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  await page.setViewportSize(viewport);await page.locator('.reaction-lab>summary').scrollIntoViewIfNeeded();await page.screenshot({path:`.impeccable/review/reactions/${size}-studio.png`,fullPage:true});
  await page.locator('[data-lab-play]').scrollIntoViewIfNeeded();await expect(page.locator('#reaction-settings-close')).toBeInViewport();await page.screenshot({path:`.impeccable/review/reactions/${size}-studio-controls.png`,fullPage:true});
  await page.selectOption('[name=lab-preset]','cosmic-explosion');await page.click('[data-lab-play]');await expect(page.locator('.reaction-energy')).toBeVisible();await page.waitForTimeout(350);await page.screenshot({path:`.impeccable/review/reactions/${size}-cosmic.png`,fullPage:true});
  const box=await page.locator('#reaction-dialog').boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(viewport.width);expect(box.y+box.height).toBeLessThanOrEqual(viewport.height);
  await page.click('[data-skip]');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
 }
 expect(errors).toEqual([]);
});
test('rule inspector explains priority and blocked assets, handles malformed contexts and previews without recording',async({page})=>{
 await open(page);await page.click('[data-evaluate]');await expect(page.locator('[data-rule-status]')).toContainText('Completely broken builds');await expect(page.locator('[data-rule-trace]>li[data-winner=true]')).toContainText('100 · broken');
 await page.locator('[data-rule-trace]>li[data-winner=true] summary').click();await expect(page.locator('[data-rule-trace]>li[data-winner=true]')).toContainText('weight');
 await page.click('[data-play-match]');await expect(page.locator('#reaction-dialog')).toBeVisible();await page.click('[data-skip]');
 const sample=JSON.parse(await page.inputValue('[name=lab-context]'));sample.context.pinned=1;await page.fill('[name=lab-context]',JSON.stringify(sample));await page.click('[data-evaluate]');await expect(page.locator('[data-rule-status]')).toContainText('No eligible reaction');
 await page.fill('[name=lab-context]','{bad json');await page.click('[data-evaluate]');await expect(page.locator('[data-rule-status]')).toContainText('Cannot evaluate');
 await page.click('[data-use-build]');await expect(page.locator('[data-rule-status]')).toContainText('No rolls yet');
 await page.click('[data-reset-context]');await page.click('[data-evaluate]');await expect(page.locator('[data-rule-status]')).toContainText('Selected:');
 expect(await page.evaluate(()=>localStorage.getItem('fatebound.reaction-history.v2'))).toBeNull();
 await page.click('#reaction-settings-close');await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1,{timeout:20000});await page.click('#reaction-settings-open');await page.click('[data-use-build]');expect(JSON.parse(await page.inputValue('[name=lab-context]')).context.rolls).toBe(1);
});
test('all sounds can be auditioned while gameplay is muted and are cleaned up on close',async({page})=>{
 await page.addInitScript(()=>{window.auditions=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.auditions.push(this);return play.call(this);};});await open(page);await expect(page.locator('[name=sound]')).not.toBeChecked();
 const sources=await page.locator('[name=lab-sound] option').evaluateAll(options=>options.map(o=>o.value).filter(v=>v&&v!=='none'));
 for(const source of sources){await page.selectOption('[name=lab-sound]',source);await page.click('[data-test-sound]');await expect(page.locator('[data-sound-test-status]')).toContainText('Playing sound');await page.click('[data-stop-sound]');expect(await page.evaluate(()=>window.auditions.every(a=>a.paused))).toBe(true);}
 await page.click('[data-test-sound]');await page.click('#reaction-settings-close');expect(await page.evaluate(()=>window.auditions.every(a=>a.paused))).toBe(true);
 await page.click('#reaction-settings-open');await page.route('**/public/reactions/overconfidence.wav',r=>r.fulfill({status:404,body:'Missing'}));await page.selectOption('[name=lab-sound]','/public/reactions/overconfidence.wav');await page.click('[data-test-sound]');await expect(page.locator('[data-sound-test-status]')).toContainText(/unavailable|could not play/);
});
test('audio-only imports require posters, honor silence, and persist as eligible media',async({page})=>{
 await page.addInitScript(()=>{window.plays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.plays.push(this.src);return play.call(this);};});await open(page);await page.locator('.reaction-import-details summary').click();
 await page.setInputFiles('[name=media]','public/reactions/terrible.wav');await page.fill('[name=caption]','audio-only test');await page.click('[data-import-submit]');await expect(page.locator('[data-import-status]')).toContainText('still poster');
 await page.setInputFiles('[name=poster]','public/reactions/user/tiny-violin.png');await page.click('[data-import-submit]');await expect(page.locator('[data-import-status]')).toContainText('Added');
 const imported=await page.locator('[name=lab-asset] option').evaluateAll(os=>os.find(o=>o.textContent.includes('audio'))?.value);expect(imported).toBeTruthy();await page.selectOption('[name=lab-asset]',imported);await page.check('[name=sound]');await page.selectOption('[name=lab-sound]','none');await page.click('[data-lab-play]');await expect(page.locator('[data-media] img')).toHaveAttribute('src',/^blob:/);expect(await page.evaluate(()=>window.plays.length)).toBe(0);await page.click('[data-skip]');
 await page.selectOption('[name=lab-sound]','');await page.selectOption('[name=lab-preset]','bass-impact');await page.click('[data-lab-play]');await expect.poll(()=>page.evaluate(()=>window.plays.length)).toBeGreaterThan(0);await page.click('[data-skip]');await page.click('#reaction-settings-close');await page.reload();await page.click('#reaction-settings-open');await expect(page.locator('[data-library-status]')).toContainText(`${manifest.categories.reduce((n,c)=>n+c.assets.length,0)+1} local reactions`);
});
test('cross-category imports select the imported asset and its caption in the lab immediately',async({page})=>{
 await open(page);await page.selectOption('[name=category]','disbelief');await page.selectOption('[name=lab-asset]','user-disbelief-headset-disbelief');await page.selectOption('[name=lab-caption]','1');await page.fill('[name=lab-text]','Old override');await page.selectOption('[name=lab-preset]','cosmic-explosion');
 await page.locator('.reaction-import-details summary').click();await page.setInputFiles('[name=media]','public/reactions/user/tiny-violin.png');await page.selectOption('[name=import-category]','terrible');await page.fill('[name=caption]','new fumble: {result}');await page.click('[data-import-submit]');await expect(page.locator('[data-import-status]')).toContainText('Added');
 await expect(page.locator('[name=category]')).toHaveValue('terrible');await expect(page.locator('[name=lab-asset] option:checked')).toContainText('image');await expect(page.locator('[name=lab-asset]')).not.toHaveValue('');await expect(page.locator('[name=lab-caption] option')).toHaveText(['Asset default','new fumble: {result}']);await expect(page.locator('[name=lab-text]')).toHaveValue('');await expect(page.locator('[name=lab-preset]')).toHaveValue('');await expect(page.locator('[data-asset-info]')).toContainText('new fumble: {result}');
 for(const [size,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  await page.setViewportSize(viewport);await page.locator('[name=lab-asset]').evaluate(el=>{const dialog=el.closest('dialog');dialog.scrollTop+=el.closest('label').getBoundingClientRect().top-dialog.getBoundingClientRect().top-90;});await page.waitForTimeout(150);await page.screenshot({path:`.impeccable/review/reactions/${size}-import-lab.png`,fullPage:true});await page.click('[data-lab-play]');await expect(page.locator('#reaction-caption')).toHaveText('new fumble: Preview roll');await expect(page.locator('[data-media] img')).toHaveAttribute('src',/^blob:/);await expect.poll(()=>page.locator('[data-media] img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);await page.click('[data-skip]');
 }
});
