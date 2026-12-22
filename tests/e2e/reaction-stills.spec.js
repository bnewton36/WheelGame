import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {existsSync,readdirSync} from 'node:fs';
const manifest=JSON.parse(await readFile('public/reactions/manifest.json','utf8'));
const assets=manifest.categories.flatMap(c=>c.assets);
test.use({reducedMotion:'no-preference'});
async function ready(page,sound=false){await page.addInitScript(sound=>localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:true,sound,volume:.5})),sound);await page.goto('/');await expect(page.locator('#spin')).toBeVisible();}
/** Plays an asset through the real player and reports what it showed and played. */
const play=(page,asset)=>page.evaluate(async asset=>{
 const {ReactionPlayer}=await import('/src/reactions/reaction-player.js');window.testPlayer??=new ReactionPlayer();const p=window.testPlayer;
 const done=p.play({asset,preset:asset.preset,rarity:'common',category:asset.category,label:'Test',caption:'Test',detail:'Test'});
 const el=document.querySelector('[data-media]').firstElementChild;
 for(let i=0;i<100&&!(el.complete&&el.naturalWidth);i++)await new Promise(r=>setTimeout(r,25));
 const out={tag:el.tagName,src:el.getAttribute('src'),width:el.naturalWidth,videos:document.querySelectorAll('#reaction-dialog video').length,effect:p.audio.getAttribute('src'),effectVolume:p.audio.volume};
 p.stop();await done;return out;
},asset);
test('every reaction is a photo: no GIFs, videos or clips anywhere in the library',async({page})=>{
 for(const a of assets){
  expect(a.src,a.id).toMatch(/\.(png|jpe?g|webp)$/i);expect(a.mediaType,a.id).toBe('image');expect(a.clip,a.id).toBeUndefined();expect(a.nativeAudio,a.id).toBeUndefined();
  expect(existsSync('.'+a.src),a.id).toBe(true);
 }
 expect(readdirSync('public/reactions',{recursive:true}).filter(f=>/\.(gif|webm|mp4)$/i.test(f))).toEqual([]);
 test.setTimeout(60000);await ready(page);
 for(const a of [...new Map(assets.map(a=>[a.family,a])).values()].filter((_,i)=>i%6===0)){const r=await play(page,a);expect(r.tag,a.id).toBe('IMG');expect(r.src).toBe(a.src);expect(r.width,a.id).toBeGreaterThan(0);expect(r.videos).toBe(0);}
});
test('with sound on, a photo plays its sound effect at its own level',async({page})=>{
 await ready(page,true);await page.click('body');
 const a=assets.find(a=>a.id.startsWith('mega-')&&a.gain<1),r=await play(page,a);expect(r.effect).toBe(a.sound);expect(r.effectVolume).toBeCloseTo(.5*a.gain,2);
});
test('rolling 3′11″ gets an insult and footage meant for bad rolls',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('fatebound.opening.v1','off'));await ready(page);
 await page.evaluate(async()=>{
  const e=await import('/src/core/engine.js'),c=await(await fetch('/data/catalog.json')).json();
  // Find a seed whose own height roll is under 4′7″, and stop just before it.
  for(let i=0;i<500;i++){
   const selections={creation:9,seed:'tiny-'+i},full=e.generate(c,selections),at=full.history.findIndex(h=>h.wheelId==='every-height');
   if(full.history[at].value>=139)continue;
   let s=e.createCharacter(c,selections);for(const h of full.history.slice(0,at))s=e.applyChoice(c,s,e.nextWheel(c,s),h.optionId);
   localStorage.setItem('fatebound.active.v1',JSON.stringify(s));return;
  }throw new Error('no short seed');
 });
 await page.reload();await expect(page.locator('#wheel-title')).toHaveText('Height');await page.click('#spin');
 await expect(page.locator('#reaction-dialog')).toBeVisible({timeout:15000});
 expect(['terrible','embarrassing','flaw','contradiction']).toContain(await page.locator('#reaction-dialog').getAttribute('data-category'));
 const said=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).commentary?.at(-1));
 const caption=await page.locator('#reaction-caption').textContent();
 await page.screenshot({path:'test-results/tiny.png'});
 await page.keyboard.press('Escape');await expect(page.locator('#reaction-dialog')).not.toBeVisible();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).commentary.at(-1));
 expect(after.id).toMatch(/^roast-(tiny|awful)/);expect(after.text).toBe(caption);
});
