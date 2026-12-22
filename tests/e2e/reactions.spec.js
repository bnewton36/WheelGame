import {test,expect} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
import {generate} from '../../src/core/engine.js';
import {reactionHistory,selectReaction} from '../../src/reactions/reactions.js';
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const manifest=JSON.parse(await readFile('public/reactions/manifest.json','utf8'));
const reactionCount=manifest.categories.reduce((sum,category)=>sum+category.assets.length,0);
async function ready(page){await page.goto('/');await expect(page.locator('#spin')).toBeVisible();}
async function studio(page){await page.click('#reaction-settings-open');await expect(page.locator('[data-library-status]')).toContainText(`${reactionCount} local reactions`);}
async function preview(page,id){await page.selectOption('[name=category]',id);await page.click('[data-preview]');await expect(page.locator('#reaction-dialog')).toBeVisible();}
test('all built-in stills load real media; sound, skip and automatic dismissal work',async({page})=>{
 test.setTimeout(60000);await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await studio(page);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 for(const category of manifest.categories){
  for(let i=0;i<category.assets.length;i++){
   const asset=category.assets[i];if(asset.clip)break;// imported footage: tests/e2e/reaction-clips.spec.js
   await preview(page,category.id);
   // Built-in reactions show their plain still, never the camera-motion edit or a filter.
   await expect(page.locator('[data-media] video')).toHaveCount(0);await expect(page.locator('[data-media] img')).toHaveAttribute('src',asset.poster);await expect(page.locator('#reaction-dialog')).toHaveAttribute('data-plain','');
   await expect.poll(()=>page.locator('[data-media] img').evaluate(img=>getComputedStyle(img.parentElement).filter+getComputedStyle(img.parentElement).animationName)).toBe('nonenone');
   await expect.poll(()=>page.locator('[data-media] img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
   if(asset.id==='user-disbelief-headset-disbelief'||asset.id==='user-terrible-tiny-violin'){
    const mobile=asset.id.includes('tiny-violin');await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:900});await mkdir('.impeccable/review/reactions',{recursive:true});await page.screenshot({path:`.impeccable/review/reactions/user-${mobile?'mobile':'desktop'}.png`,fullPage:true});
   }
   await page.keyboard.press('Escape');await expect(page.locator('#reaction-settings')).toBeVisible();await page.setViewportSize({width:1440,height:1100});
  }
 }
 await preview(page,'lucky');await page.click('[data-sound]');await expect(page.locator('[data-sound]')).toHaveText('Mute sound');
 await expect(page.locator('#reaction-dialog')).not.toBeVisible({timeout:10000});await expect(page.locator('#reaction-settings')).toBeVisible();expect(errors).toEqual([]);
});
test('reduced motion uses posters, preferences persist, mobile and desktop previews fit',async({page})=>{
 await ready(page);await studio(page);await page.check('[name=sound]');await page.selectOption('[name=motion]','reduced');await page.click('#reaction-settings-close');await page.reload();await studio(page);await expect(page.locator('[name=sound]')).toBeChecked();
 await page.uncheck('[name=sound]');await mkdir('.impeccable/review/reactions',{recursive:true});
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  await page.setViewportSize(viewport);await preview(page,'broken');await expect(page.locator('#reaction-dialog')).toHaveAttribute('data-motion','reduced');await expect(page.locator('[data-media] img')).toHaveAttribute('src',/\.jpg$/);await expect(page.locator('[data-media] video')).toHaveCount(0);
  await expect.poll(()=>page.locator('[data-media] img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  const bounds=await page.locator('#reaction-dialog').boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(viewport.width);expect(bounds.y+bounds.height).toBeLessThanOrEqual(viewport.height);
  await page.screenshot({path:`.impeccable/review/reactions/${name}.png`,fullPage:true});
  await page.keyboard.press('Tab');expect(await page.evaluate(()=>!!document.activeElement.closest('#reaction-dialog'))).toBe(true);
  await page.click('[data-skip]');await expect(page.locator('#reaction-settings')).toBeVisible();
 }
 await page.click('#reaction-settings-close');await page.screenshot({path:'.impeccable/review/reactions/mobile-forge.png',fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('auto-forge waits for reactions, saving the spin first; skips preserve the seeded outcome',async({page})=>{
 test.setTimeout(45000);const expected=generate(catalog,{seed:'reaction-browser'}),trace=reactionHistory(catalog,expected);const index=trace.findIndex(s=>selectReaction(catalog,s.state,manifest));expect(index).toBeGreaterThan(0);
 const saved=trace[index-1].state;await page.addInitScript(saved=>localStorage.setItem('fatebound.active.v1',JSON.stringify(saved)),saved);await ready(page);await page.click('#auto');await expect(page.locator('#reaction-dialog')).toBeVisible();
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history);expect(history.length).toBe(index+1);
 await page.waitForTimeout(250);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.length)).toBe(index+1);
 await page.evaluate(()=>{window.skipTimer=setInterval(()=>{const d=document.querySelector('#reaction-dialog');if(d.open)d.querySelector('[data-skip]').click();},40);});
 await expect(page.locator('#spin')).toHaveText('Forge another',{timeout:20000});await page.evaluate(()=>clearInterval(window.skipTimer));
 const actual=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));expect(actual.history).toEqual(expected.history);await expect(page.locator('#character-heading')).toBeFocused();
});
test('built-in reactions skip the video edit; missing visual media releases the player',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await studio(page);
 const videos=[];page.on('request',request=>{if(/\/public\/reactions\/memes\/.*\.(webm|gif)$/.test(request.url()))videos.push(request.url());});
 await preview(page,'lucky');await expect(page.locator('[data-media] img')).toHaveAttribute('src','/public/reactions/memes/lebron.jpg');await expect(page.locator('[data-media] video')).toHaveCount(0);expect(videos).toEqual([]);await page.click('[data-skip]');
 await page.route('**/public/reactions/memes/dog-side-eye*',route=>route.fulfill({status:404,body:'Missing'}));await page.selectOption('[name=category]','terrible');await page.click('[data-preview]');await expect(page.locator('#reaction-settings')).toBeVisible({timeout:6000});await expect(page.locator('#reaction-dialog')).not.toBeVisible();
});
test('a bad manifest does not block gameplay and off means no reaction requests',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('fatebound.depth.v1','1'));// completes a run; classic depth keeps it short
 await page.route('**/public/reactions/manifest.json',route=>route.fulfill({json:{version:1,categories:[]}}));await ready(page);await page.click('#reaction-settings-open');await expect(page.locator('[data-library-status]')).toContainText('unavailable');await expect(page.locator('[data-preview]')).toBeDisabled();await page.click('#reaction-settings-close');await page.click('#spin');await expect(page.locator('.journal li')).toHaveCount(1);
 await page.unroute('**/public/reactions/manifest.json');await page.reload();await studio(page);await page.uncheck('[name=enabled]');await page.click('#reaction-settings-close');
 const requested=[];page.on('request',request=>{if(/\/public\/reactions\/.*\.(jpg|webp|png|gif|webm|wav)$/.test(request.url()))requested.push(request.url());});
 await page.click('#auto');await expect(page.locator('#spin')).toHaveText('Forge another');expect(requested).toEqual([]);
});
test('rare preview transitions from supplied media to lightning; skip tears down its canvas loop',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await studio(page);
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  await page.setViewportSize(viewport);await preview(page,'aura');await expect(page.locator('#reaction-dialog')).toHaveAttribute('data-phase','aura');await expect(page.locator('.reaction-energy')).toBeVisible();await expect(page.locator('#reaction-caption')).toHaveText('THE ROOM WENT QUIET.');
  await page.waitForTimeout(600);await page.screenshot({path:`.impeccable/review/reactions/${name}-aura.png`,fullPage:true});await page.click('[data-skip]');await expect(page.locator('.reaction-energy')).not.toBeVisible();
  await preview(page,'contradiction');await expect.poll(()=>page.locator('[data-media] img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);await page.waitForTimeout(400);await page.screenshot({path:`.impeccable/review/reactions/${name}-meme.png`,fullPage:true});await page.click('[data-skip]');
 }
});
test('a local meme import persists across reload, previews safely and can be removed',async({page})=>{
 await ready(page);await studio(page);await page.locator('.reaction-import-details summary').click();
 await page.setInputFiles('[name=media]','public/reactions/memes/cat-stare.jpg');await page.selectOption('[name=import-category]','terrible');await page.fill('[name=caption]','what the fuck is {result} <img src=x>');await page.fill('[name=credit]','My supplied test photo');await page.click('[data-import-submit]');
 await expect(page.locator('[data-import-status]')).toContainText('Added to this browser');await expect(page.locator('[data-library-status]')).toContainText(`${reactionCount+1} local reactions`);
 await page.click('[data-preview]');await expect(page.locator('#reaction-caption')).toHaveText('what the fuck is Preview roll <img src=x>');await expect(page.locator('#reaction-caption img')).toHaveCount(0);await expect(page.locator('[data-media] img')).toHaveAttribute('src',/^blob:/);await expect.poll(()=>page.locator('[data-media] img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);await page.click('[data-skip]');await page.click('#reaction-settings-close');await page.reload();await page.click('#reaction-settings-open');await expect(page.locator('[data-library-status]')).toContainText(`${reactionCount+1} local reactions`);
 await page.locator('.reaction-import-details summary').click();await page.getByRole('button',{name:'Remove cat-stare.jpg'}).click();await expect(page.locator('[data-library-status]')).toContainText(`${reactionCount} local reactions`);
});
test('opening the studio during auto-forge pauses the run and never stacks reaction dialogs',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await page.click('#auto');await studio(page);await expect.poll(()=>page.evaluate(()=>localStorage.getItem('fatebound.active.v1')),{timeout:10000}).not.toBeNull();await page.waitForTimeout(1800);await expect(page.locator('#reaction-settings')).toBeVisible();await expect(page.locator('#reaction-dialog')).not.toBeVisible();const length=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.length);await page.waitForTimeout(250);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.length)).toBe(length);await page.click('#reaction-settings-close');await expect(page.locator('#auto')).toHaveText('Auto forge');
});
test('imported GIF requires a still poster and imported video plays through the local media policy',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await studio(page);await page.locator('.reaction-import-details summary').click();await page.setInputFiles('[name=media]','tests/fixtures/media/dog-side-eye.gif');await page.fill('[name=caption]','custom clip {result}');await page.click('[data-import-submit]');await expect(page.locator('[data-import-status]')).toContainText('still poster');
 await page.setInputFiles('[name=media]','tests/fixtures/media/lebron.webm');await page.setInputFiles('[name=poster]','public/reactions/memes/lebron.jpg');await page.setInputFiles('[name=audio]','public/reactions/lucky.wav');await page.click('[data-import-submit]');await expect(page.locator('[data-import-status]')).toContainText('Added');await page.click('[data-preview]');await expect(page.locator('[data-media] video')).toHaveJSProperty('readyState',4);await expect.poll(()=>page.locator('[data-media] video').evaluate(v=>v.currentTime)).toBeGreaterThan(0);await page.click('[data-skip]');
});
