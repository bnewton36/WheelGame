import {test,expect} from '@playwright/test';

async function ready(page,motion='no-preference'){
 await page.addInitScript(()=>{
  localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:false,spinSound:true}));
  localStorage.setItem('fatebound.opening.v1','off');
 });
 await page.emulateMedia({reducedMotion:motion});await page.goto('/?spinScale=0.35');
 await expect(page.locator('#spin')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>!!window.fateboundAudio)).toBe(true);
 await page.evaluate(()=>{
  const d=window.fateboundAudio.director,original=d.spinStart.bind(d);
  d.spinStart=options=>original({...options,forceProfile:'default'});
 });
}

for(const motion of ['no-preference','reduce'])test(`the impact follows the displayed landing (${motion})`,async({page})=>{
 await ready(page,motion);
 const result=await page.evaluate(async stall=>{
  const audio=window.fateboundAudio,engine=audio.engine,events=[];
  const play=engine.play.bind(engine);engine.play=(asset,options={})=>{
   if(options.event?.startsWith('impact.'))events.push({event:options.event,now:engine.now,landedAt:audio.director.last?.landedAt,angle:window.fateboundPacing.wheel()?.rotation});
   return play(asset,options);
  };
  document.querySelector('#spin').click();
  await new Promise(resolve=>{
   let blocked=false;
   function sample(){
    const plan=audio.director.last;
    if(stall&&plan&&!blocked&&plan.landedAt===null&&plan.estimatedLandingAt-engine.now<.06){
     blocked=true;const until=performance.now()+220;while(performance.now()<until){}
    }
    if(plan?.landedAt!==null&&plan?.landedAt!==undefined)resolve();else requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
  });
  await new Promise(r=>setTimeout(r,30));
  return {events,plan:{estimated:audio.director.last.estimatedLandingAt,actual:audio.director.last.landedAt},rotation:window.fateboundPacing.wheel().rotation};
 },motion==='no-preference');
 expect(result.events).toHaveLength(1);const impact=result.events[0];
 expect(impact.landedAt).not.toBeNull();expect(impact.now-impact.landedAt).toBeGreaterThanOrEqual(0);expect(impact.now-impact.landedAt).toBeLessThan(.04);
 expect(impact.angle).toBe(result.rotation);
 if(motion==='no-preference')expect(result.plan.actual-result.plan.estimated).toBeGreaterThan(.12);
});

test('a real no-powers roll keeps its tailored image caption and saves the same result',async({page})=>{
 await page.goto('/');await expect(page.locator('#spin')).toBeVisible();
 const expected=await page.evaluate(async()=>{
  const e=await import('/src/core/engine.js'),catalog=await(await fetch('/data/catalog.json')).json();
  for(let i=0;i<40;i++){
   const selections={creation:7,seed:`reaction-no-powers-${i}`},full=e.generate(catalog,selections),index=full.history.findIndex(h=>h.wheelId==='gift-eligibility'&&h.optionId==='no');
   if(index<0)continue;
   let state=e.createCharacter(catalog,selections);for(const h of full.history.slice(0,index))state=e.applyChoice(catalog,state,e.nextWheel(catalog,state),h.optionId);
   localStorage.setItem('fatebound.active.v1',JSON.stringify(state));localStorage.setItem('fatebound.opening.v1','off');
   localStorage.setItem('fatebound.reactions.v1',JSON.stringify({enabled:true,sound:false}));
   localStorage.setItem('fatebound.commentary.v1',JSON.stringify({frequency:'every'}));
   localStorage.removeItem('fatebound.reaction-history.v2');return full.history[index];
  }throw new Error('No no-powers fixture found');
 });
 await page.reload();await expect(page.locator('#wheel-title')).toHaveText('Powers (additional)?');await page.click('#spin');
 await expect(page.locator('#reaction-dialog')).toBeVisible();
 await expect(page.locator('[data-media] img')).toHaveAttribute('src','/public/reactions/user/tiny-violin.png');
 await expect(page.locator('#reaction-caption')).toHaveText(/NO EXTRA POWERS|ABILITY SLOT/);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('fatebound.active.v1')).history.at(-1));expect(saved).toEqual(expected);
 await page.keyboard.press('Escape');await expect(page.locator('#reaction-dialog')).not.toBeVisible();
});
