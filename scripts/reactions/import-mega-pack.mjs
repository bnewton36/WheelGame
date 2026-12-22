// Imports the user-supplied FATEBOUND Reaction Mega Pack.
//   node scripts/reactions/import-mega-pack.mjs --media   copy files, draw stills, measure loudness, then keep only stills and sounds (needs the pack and Edge)
//   node scripts/reactions/import-mega-pack.mjs           rebuild the manifest entries from data/mega-reactions.json
// Reactions are photos only: clips and GIFs are shown as a still frame with a sound effect, and no animated file is kept.
// Existing reactions are never removed. Sources and rights status come from the pack's own manifest.
import {readFile,writeFile,mkdir,copyFile,stat,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import {mediaTypeFor,validateReactions} from '../../src/reactions/reactions.js';
import {configureReactions} from './configure-reactions.mjs';

const PACK=process.env.MEGA_PACK??'FATEBOUND-Reaction-Mega-Pack',OUT='public/reactions/mega',PROVENANCE=`${OUT}/provenance.json`;
const plan=JSON.parse(await readFile('data/mega-reactions.json','utf8'));

async function prepareMedia(){
 const pack=JSON.parse(await readFile(`${PACK}/manifest.json`,'utf8')),seen=new Set(),records=[];
 await mkdir(`${OUT}/sounds`,{recursive:true});
 for(const a of pack.assets){
  if(plan.skipped[a.id])continue;
  const bytes=await readFile(`${PACK}/${a.asset}`),sha256=createHash('sha256').update(bytes).digest('hex');
  if(sha256!==a.sha256)throw new Error(`File does not match its record: ${a.id}`);
  if(seen.has(sha256))continue;seen.add(sha256);
  if(a.kind!=='audio'&&!plan.clips[a.id])throw new Error(`No placement for ${a.id}`);
  const file=a.kind==='audio'?`sounds/${a.id}${path.extname(a.asset)}`:a.id+path.extname(a.asset);
  await copyFile(`${PACK}/${a.asset}`,`${OUT}/${file}`);
  records.push({id:a.id,label:a.label,kind:a.kind,file,hasAudio:a.hasAudio,sha256,sourceUrl:a.sourceUrl,sourceTitle:a.sourceTitle,rightsStatus:a.rightsStatus});
 }
 const {chromium}=await import('@playwright/test');
 const types={'.mp4':'video/mp4','.gif':'image/gif','.mp3':'audio/mpeg'};
 const server=http.createServer(async(req,res)=>{
  if(req.url==='/')return res.setHeader('Content-Type','text/html'),res.end('<canvas></canvas>');
  try{
   const file=path.join(OUT,decodeURIComponent(req.url)),data=await readFile(file),type=types[path.extname(file)],range=/bytes=(\d+)-(\d*)/.exec(req.headers.range??'');
   if(!range)return res.writeHead(200,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':data.length}),res.end(data);
   const from=+range[1],to=range[2]?+range[2]:data.length-1;res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':`bytes ${from}-${to}/${data.length}`,'Content-Length':to-from+1});res.end(data.subarray(from,to+1));
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,r));
 const browser=await chromium.launch({channel:'msedge'}),queue=[...records],failed=[];
 await Promise.all(Array.from({length:4},async()=>{
  const page=await browser.newPage();await page.goto(`http://localhost:${server.address().port}/`);
  for(let r;r=queue.shift();){
   const start=plan.clips[r.id]?.start??0;
   try{
    const out=await page.evaluate(async({file,kind,hasAudio,start})=>{
     const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]),out={};
     if(kind!=='audio'){
      let el,w,h;
      if(file.endsWith('.gif')){el=new Image();el.src='/'+file;await el.decode();w=el.naturalWidth;h=el.naturalHeight;}
      else{el=document.createElement('video');el.muted=true;el.preload='auto';el.src='/'+file;await within(new Promise((y,n)=>{el.onloadeddata=y;el.onerror=()=>n(new Error(el.error?.message));}),15000);
       out.lengthMs=Math.floor(el.duration*1000);const at=Math.min(start/1000+.25,Math.max(0,el.duration-.1));
       await within(new Promise(y=>{el.onseeked=y;el.currentTime=at;}),8000);w=el.videoWidth;h=el.videoHeight;}
      const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(el,0,0);out.width=w;out.height=h;out.poster=c.toDataURL('image/jpeg',.86).split(',')[1];
     }
     if(hasAudio){
      // Loud parts of the played section, so quiet and screaming clips end up at a similar level.
      const ctx=new OfflineAudioContext(1,1,44100),audio=await ctx.decodeAudioData(await(await fetch('/'+file)).arrayBuffer()),d=audio.getChannelData(0),step=Math.floor(audio.sampleRate*.2),levels=[];
      for(let i=Math.floor(start/1000*audio.sampleRate);i+step<=Math.min(d.length,(start/1000+4)*audio.sampleRate);i+=step){let sum=0;for(let k=i;k<i+step;k++)sum+=d[k]*d[k];levels.push(Math.sqrt(sum/step));}
      levels.sort((a,b)=>b-a);const loud=levels.length?levels[Math.floor(levels.length*.1)]:Math.sqrt(d.reduce((s,x)=>s+x*x,0)/d.length);
      out.lengthMs??=Math.floor(audio.duration*1000);out.loudness=+loud.toFixed(4);out.gain=+Math.max(.15,Math.min(1,.12/Math.max(loud,1e-4))).toFixed(2);
     }
     return out;
    },{file:r.file,kind:r.kind,hasAudio:r.hasAudio,start});
    if(out.poster){await writeFile(`${OUT}/${r.id}.jpg`,Buffer.from(out.poster,'base64'));delete out.poster;}
    Object.assign(r,out);
   }catch(error){failed.push(`${r.id}: ${error.message}`);r.failed=true;}
  }
 }));
 await browser.close();server.close();
 // Only the stills and sounds are shipped.
 for(const r of records)if(r.kind!=='audio')await rm(`${OUT}/${r.file}`,{force:true});
 const used=records.filter(r=>!r.failed);
 await writeFile(PROVENANCE,JSON.stringify({source:plan.source,rights:'Third-party media. Rights are unverified; not cleared for redistribution.',skipped:plan.skipped,failed,assets:used},null,2)+'\n');
 console.log(`${used.length} files ready (${used.filter(r=>r.kind==='audio').length} sounds).`,failed.length?`Failed: ${failed.join('; ')}`:'');
}

export async function mergeMegaPack(manifest){
 const media=JSON.parse(await readFile(PROVENANCE,'utf8')).assets,byId=new Map(media.map(m=>[m.id,m])),turn={};
 for(const category of manifest.categories){
  category.assets=category.assets.filter(a=>!a.id.startsWith('mega-'));
  // Older animated entries (camera-motion GIFs and videos) become their still poster.
  for(const a of category.assets)if(a.poster&&a.src!==a.poster&&!/\.(png|jpe?g|webp)$/i.test(a.src)){a.src=a.poster;for(const k of ['clip','startMs','nativeAudio'])delete a[k];}
 }
 await configureReactions(manifest);
 for(const [id,clip] of Object.entries(plan.clips)){
  const m=byId.get(id);if(!m)continue;
  const src=`/${OUT}/${id}.jpg`;
  for(const [rank,categoryId] of clip.in.entries()){
   const category=manifest.categories.find(c=>c.id===categoryId);if(!category)throw new Error(`Unknown category ${categoryId} for ${id}`);
   const n=turn[categoryId]=(turn[categoryId]??-1)+1,bank=plan.captions[categoryId],pool=plan.sounds[categoryId],sound=byId.get(pool[n%pool.length]);
   const captions=clip.captions??Array.from({length:Math.min(4,bank.length)},(_,i)=>bank[(n*3+i)%bank.length]);
   category.assets.push({id:`mega-${categoryId}-${id}`,family:`mega-${id}`,src,mediaType:mediaTypeFor(src),poster:src,sound:`/${OUT}/${sound.file}`,gain:sound.gain,durationMs:2800,style:'raw',alt:m.label,captions:[...new Set(captions)],category:categoryId,tags:[],weight:rank===0?3:2,cooldown:12,wheelCategories:['*'],raceConditions:{},preset:'meme-cutaway',
    license:{name:'Third-party media; rights unverified',author:new URL(m.sourceUrl).hostname.replace(/^www\./,''),source:m.sourceUrl}});
  }
 }
 // Variants reuse a clip for one specific situation, sharing its cooldown.
 for(const v of plan.variants??[]){
  const category=manifest.categories.find(c=>c.id===v.in),base=manifest.categories.flatMap(c=>c.assets).find(a=>a.family===`mega-${v.clip}`),sound=byId.get(v.sound);
  category.assets.push({...base,id:`mega-variant-${v.id}`,category:category.id,conditions:v.when,priority:20,captions:v.captions,sound:`/${OUT}/${sound.file}`,gain:sound.gain});
 }
 const errors=validateReactions(manifest);if(errors.length)throw new Error(errors.join('\n'));
 for(const a of manifest.categories.flatMap(c=>c.assets))for(const f of [a.src,a.poster,a.sound].filter(Boolean))await stat('.'+f);
 return manifest;
}
if(process.argv.includes('--media'))await prepareMedia();
const file='public/reactions/manifest.json',manifest=await mergeMegaPack(JSON.parse(await readFile(file,'utf8')));
await writeFile(file,JSON.stringify(manifest,null,2)+'\n');
console.log(manifest.categories.map(c=>`${c.id} ${c.assets.length}`).join(' · '));
