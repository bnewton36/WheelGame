// Offline curation: supplied frames + cached, licensed photos. No image generation.
import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {gif} from './reaction-gif.mjs';
import {mergeUserReactions} from './merge-user-reactions.mjs';
// Frames lifted from TikTok videos that must not ship as reactions.
const excluded=new Set(['strength-disbelief']);
const root='public/reactions/memes';await mkdir(root,{recursive:true});
const supplied=JSON.parse(await readFile('design/reaction-packs/manifest.json','utf8'));
for(const asset of supplied.assets)if(!excluded.has(asset.id))await copyFile('design/reaction-packs/'+asset.referencePath,`${root}/${asset.id}.jpg`);
const rights=(name,source,author,url)=>({name,source,author,url});
const cc={
 'cat-stare':rights('Public domain','https://commons.wikimedia.org/wiki/File:Cat_with_staring_eyes.jpg','Rosendahl','https://creativecommons.org/publicdomain/mark/1.0/'),
 'dog-side-eye':rights('CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Poodle_eating_Blue_Bell_ice_cream.jpg','Lee Riley','https://creativecommons.org/licenses/by-sa/3.0/'),
 lebron:rights('CC BY-SA 2.0','https://commons.wikimedia.org/wiki/File:LeBron_James_(15849043985).jpg','Keith Allison','https://creativecommons.org/licenses/by-sa/2.0/')
};
for(const asset of supplied.assets)cc[asset.id]={name:'User-provided media; third-party rights unverified',source:`FATEBOUND-reaction-packs.zip/${asset.referencePath}`,author:asset.sourceVideo==='2:05'?'@wheel.of.luck':'@divinewheel99',referenceVideo:asset.sourceVideo,timestampSeconds:asset.timestampSeconds};
cc['aura-silhouette']={...cc['worst-race'],changes:'Isolated alpha matte; background and overlaid text removed. Original Canvas lightning and eye glow added during playback.'};
const sets={
 disbelief:[['strength-disbelief','raw'],['cat-stare','deadpan'],['durability-shock','fried']],
 lucky:[['lebron','agenda'],['strength-disbelief','fried'],['cat-stare','deadpan']],
 terrible:[['worst-race','raw'],['dog-side-eye','deadpan'],['cat-stare','fried']],
 comeback:[['lebron','agenda'],['strength-disbelief','raw'],['celebration','manga']],
 overpowered:[['strength-disbelief','raw'],['lebron','agenda'],['cosmic-character','cinematic']],
 contradiction:[['dog-side-eye','deadpan'],['cat-stare','manga'],['worst-race','fried']],
 embarrassing:[['worst-race','raw'],['dog-side-eye','fried'],['cat-stare','deadpan']],
 aura:[['cosmic-character','cinematic'],['silhouette','cinematic'],['lebron','agenda']],
 streak:[['repeat-shock','fried'],['strength-disbelief','raw'],['lebron','agenda']],
 broken:[['cosmic-character','cinematic'],['strength-disbelief','fried'],['durability-shock','manga']]
};
const captions={
 disbelief:['NAH WHAT THE FUCK IS {result}','{chance}. check his hard drive.','WHO LET BRO COOK'],
 lucky:['THE GLAZING IS NOW MANDATORY','{result}. the agenda survives.','rng has this man on payroll'],
 terrible:['GENERATIONAL FUMBLE','{result}. bro is fucking cooked.','negative aura. no refund.'],
 comeback:['WE ARE SO FUCKING BACK','I NEVER DOUBTED HIM. delete my last posts.','{result}. the apology form is open.'],
 overpowered:['WHO THE FUCK BALANCED THIS','combat {combat}. your goat is getting folded.','the power scalers are typing…'],
 contradiction:['{gap}-POINT GAP. ALL AURA, NO FUNDAMENTALS','built like a final boss. fights like a loading screen.','this build was assembled in a discord argument'],
 embarrassing:['DELETE THE VOD','{result}. hall of fame sell job.','bro trained for twelve episodes to do THAT'],
 aura:['THE ROOM WENT QUIET','AURA IS NOT A STAT. IT IS A WARNING.','NO SPEECH. NO SECOND PHASE.'],
 streak:['{streak} RARES. AGAIN, MOTHERFUCKER?','THE RNG ALLEGATIONS ARE NEVER GOING AWAY','the wheel is an unpaid glazer'],
 broken:['THIS IS NOT A BUILD. THIS IS A PATCH NOTE.','combat {combat}. power scaling has left the chat.','DOMAIN EXPANSION: UNEMPLOYED BALANCE TEAM']
};
const alt={'cat-stare':'A gray cat staring directly at the viewer','dog-side-eye':'A poodle gives a side-eye while eating ice cream',lebron:'LeBron James concentrating with a basketball','strength-disbelief':'User-supplied video frame of a shocked person beneath an anime silhouette','worst-race':'User-supplied frame of a man laughing at a terrible character roll','cosmic-character':'User-supplied power-scaling frame with a cosmic silhouette and absurd stats',silhouette:'User-supplied silhouette and laughing reaction frame','repeat-shock':'User-supplied wheel screenshot showing an outerversal endurance roll','durability-shock':'User-supplied wheel screenshot showing outerversal durability',celebration:'User-supplied wheel screenshot showing a godly weapon'};
const browser=await chromium.launch({channel:'msedge',headless:true});
const page=await browser.newPage();await page.setContent('<canvas width="270" height="360"></canvas>');
try{
 for(const [id,format] of [['worst-race','gif'],['dog-side-eye','gif'],['lebron','webm'],['cat-stare','webm']]){
  const source=await readFile(`${root}/${id}.jpg`);
  const output=await page.evaluate(async({data,format})=>{
   const img=new Image();img.src=data;await img.decode();const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
   const draw=t=>{ctx.fillStyle='#08090b';ctx.fillRect(0,0,270,360);const scale=Math.min(270/img.width,360/img.height)*(1+.06*Math.sin(t*Math.PI));const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(270-w)/2,(360-h)/2,w,h);};
   if(format==='gif'){const frames=[];for(let i=0;i<10;i++){draw(i/9);frames.push(Array.from(ctx.getImageData(0,0,270,360).data));}return frames;}
   draw(0);const stream=canvas.captureStream(24),record=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:600000}),chunks=[];record.ondataavailable=e=>chunks.push(e.data);const done=new Promise(r=>record.onstop=r);record.start();const start=performance.now();await new Promise(resolve=>{function frame(){const t=Math.min(1,(performance.now()-start)/1600);draw(t);if(t<1)requestAnimationFrame(frame);else resolve();}frame();});record.stop();await done;stream.getTracks().forEach(t=>t.stop());return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
  },{data:`data:image/jpeg;base64,${source.toString('base64')}`,format});
  await writeFile(`${root}/${id}.${format}`,format==='gif'?gif(output,270,360):Buffer.from(output));
 }
 const manifest=JSON.parse(await readFile('data/reaction-rules.json','utf8'));
 for(const category of manifest.categories){category.assets=(sets[category.id]??sets[category.seedCategory]).map(([id,style],i)=>{
  const ext=i===1&&['strength-disbelief','worst-race','dog-side-eye'].includes(id)?'gif':i===0&&['lebron','cat-stare'].includes(id)?'webm':'jpg';
  const lines=captions[category.id]??category.seedCaptions;
  return {id:`${category.id}-${id}`,family:id==='silhouette'?'worst-race':id,src:`/public/reactions/memes/${id}.${ext}`,poster:`/public/reactions/memes/${id}.jpg`,sound:`/public/reactions/${category.id}.wav`,durationMs:style==='cinematic'?8000:6000,motion:style==='deadpan'?'freeze':style==='cinematic'?'rise':'impact',style,alt:alt[id],captions:[lines[i%lines.length],...lines.filter((_,j)=>j!==i)],license:{...cc[id],changes:ext==='jpg'?'Unchanged image; separate contextual captions and CSS treatment':`Camera-motion ${ext} edit; source attribution retained; separate captions`,...(cc[id].url?{derivativeLicense:cc[id].url}:{})}};
 }).filter(asset=>!excluded.has(asset.family));}
 await mergeUserReactions(manifest);
 await writeFile('public/reactions/manifest.json',JSON.stringify(manifest,null,2)+'\n');
 await writeFile(`${root}/provenance.json`,JSON.stringify({sourceArchive:'FATEBOUND-reaction-packs.zip',authorization:'User explicitly requested using the supplied images; unverified rights remain unverified.',sources:cc,notes:'Misnamed cat/dog/basketball ZIP files show wheels. Animals and basketball sourced separately. No generated expression pack ships. GIF/WebM files are camera edits of stills, not recovered source clips. CSS manga treatment is not a licensed manga panel.'},null,2)+'\n');
 console.log(`Curated ${manifest.categories.reduce((sum,c)=>sum+c.assets.length,0)} reaction choices from supplied media and licensed photos.`);
}finally{await browser.close();}
await import('./extract-reaction-silhouette.mjs');
await import('./build-reaction-sounds.mjs');
