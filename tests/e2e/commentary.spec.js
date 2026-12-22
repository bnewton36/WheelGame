import {test,expect} from '@playwright/test';
// Commentary in the real game. ?spinScale speeds the reference pacing up for testing only.
async function ready(page,{reactions=false,commentary}={}){
 await page.addInitScript(({reactions,commentary})=>{if(!sessionStorage.getItem('init')){sessionStorage.setItem('init','1');localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:reactions,spinSound:false,sound:false}));localStorage.setItem('fatebound.depth.v1','1');if(commentary)localStorage.setItem('fatebound.commentary.v1',JSON.stringify({frequency:commentary}));}},{reactions,commentary});
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/?spinScale=0.15');await expect(page.locator('#spin')).toBeVisible();
 await page.locator('.origin-settings summary').click();await page.fill('#seed-input','commentary-e2e');
}
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')));
test('lines appear inline when reactions are off, are recorded per roll and survive a reload',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await page.click('#auto');await expect(page.locator('#dossier .completed-dossier, .completed-dossier')).toBeVisible({timeout:60000});
 const character=await active(page);const said=character.commentary;
 expect(said.length).toBeGreaterThan(2);// Default is Every roll: each rolled (not chosen) result is commented on; only generic lines may repeat.
 expect(said.length).toBe(character.history.filter(h=>!h.pinned).length);
 const named=said.filter(c=>!c.id.startsWith('generic-'));expect(new Set(named.map(c=>c.id)).size).toBe(named.length);
 for(const c of said){expect(c.roll).toBeGreaterThan(0);expect(c.roll).toBeLessThanOrEqual(character.history.length);expect(c.cutaway).toBe(false);expect(c.text).not.toMatch(/\{\w+\}/);}
 await page.locator('.journal summary').click();await expect(page.locator('.journal-comment')).toHaveCount(said.length);
 await page.reload();await page.locator('.journal summary').click();await expect(page.locator('.journal-comment')).toHaveCount(said.length);
 const collection=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.collection.v1')).characters[0]);expect(collection.commentary).toEqual(said);
 await page.screenshot({path:'.impeccable/review/spinner/commentary-journal.png',fullPage:true});
 expect(errors).toEqual([]);
});
test('with reactions on, cutaway captions are the recorded commentary',async({page})=>{
 await ready(page,{reactions:true});const captions=[];
 await page.exposeFunction('caption',text=>captions.push(text));
 await page.evaluate(()=>new MutationObserver(()=>{const d=document.querySelector('#reaction-dialog');if(d.open)window.caption(document.querySelector('#reaction-caption').textContent);}).observe(document.querySelector('#reaction-dialog'),{attributes:true,attributeFilter:['open']}));
 await page.click('#auto');await expect(page.locator('.completed-dossier')).toBeVisible({timeout:90000});
 const said=(await active(page)).commentary.filter(c=>c.cutaway);
 expect(said.length).toBeGreaterThan(0);expect(captions.length).toBe(said.length);
 for(const c of said)expect(captions).toContain(c.text);
});
test('commentary frequency setting persists and "Off" keeps the run silent',async({page})=>{
 await ready(page,{commentary:'off'});await page.click('#reaction-settings-open');await expect(page.locator('#commentary-select')).toHaveValue('off');
 await expect(page.locator('#commentary-ai')).toBeDisabled();await expect(page.locator('#commentary-ai-option')).toBeHidden();await page.click('#reaction-settings-close');
 await page.click('#auto');await expect(page.locator('.completed-dossier')).toBeVisible({timeout:60000});
 expect((await active(page)).commentary??[]).toEqual([]);
 await page.click('#reaction-settings-open');await page.selectOption('#commentary-select','sometimes');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.commentary.v1')).frequency)).toBe('sometimes');
});
