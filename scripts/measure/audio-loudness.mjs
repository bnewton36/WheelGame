// Measures the perceived loudness of every registry entry and stores it as `loudness` (LUFS,
// BS.1770-style K-weighted and gated). The engine then plays each sound at targetLoudness.
// Run after adding or changing sounds:  node scripts/measure/audio-loudness.mjs
import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from '../../server.mjs';
import {validateRegistry} from '../../src/audio/registry.js';

const path='public/audio/registry.json',registry=JSON.parse(await readFile(path,'utf8'));
const errors=validateRegistry(registry);if(errors.length)throw new Error(errors.join('\n'));
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:process.env.PW_CHANNEL??'msedge',headless:true});
try{
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}/public/audio/registry.json`);
 const results=await page.evaluate(async registry=>{
  const {SYNTHS}=await import('/src/audio/synth.js');const sr=48000,files={};
  const decode=async file=>files[file]??=await new OfflineAudioContext(2,1,sr).decodeAudioData(await (await fetch(file)).arrayBuffer());
  async function render(asset){
   const length=asset.loop||!asset.duration?4:asset.duration+.05,ctx=new OfflineAudioContext(2,Math.ceil(length*sr),sr);
   // K-weighting: high shelf +4 dB around 1.7 kHz, then a 38 Hz high-pass.
   const shelf=ctx.createBiquadFilter();shelf.type='highshelf';shelf.frequency.value=1681;shelf.gain.value=4;
   const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=38;hp.Q.value=.5;shelf.connect(hp).connect(ctx.destination);
   if(asset.synth)SYNTHS[asset.synth.recipe](ctx,shelf,0,{...asset.synth.params});
   else{
    const src=await decode(registry.sources[asset.source.id].file),{start,end}=asset.source,rate=asset.rate??1;
    let buffer=src,offset=start;
    if(asset.reverse){const a=Math.floor(start*sr),z=Math.ceil(end*sr);buffer=ctx.createBuffer(src.numberOfChannels,z-a,sr);for(let c=0;c<src.numberOfChannels;c++){const f=src.getChannelData(c),t=buffer.getChannelData(c);for(let i=0;i<z-a;i++)t[i]=f[z-1-i];}offset=0;}
    const count=asset.repeat?.count??1;
    for(let i=0;i<count;i++){const s=ctx.createBufferSource();s.buffer=buffer;s.playbackRate.value=rate*(asset.repeat?.rateStep??1)**i;s.connect(shelf);s.start(i*(asset.repeat?.gap??0),offset,end-start);}
   }
   const out=await ctx.startRendering(),block=Math.round(.4*sr),hop=Math.round(.1*sr),channels=[...Array(out.numberOfChannels)].map((_,c)=>out.getChannelData(c));
   const power=(a,z)=>channels.reduce((sum,d)=>{let s=0;for(let i=a;i<z;i++)s+=d[i]*d[i];return sum+s/(z-a);},0);
   const blocks=[];if(out.length<=block)blocks.push(power(0,out.length));else for(let a=0;a+block<=out.length;a+=hop)blocks.push(power(a,a+block));
   const lufs=p=>-.691+10*Math.log10(p+1e-20);
   const loud=blocks.filter(p=>lufs(p)>-70);if(!loud.length)return null;
   const mean=loud.reduce((n,p)=>n+p,0)/loud.length,gated=loud.filter(p=>lufs(p)>lufs(mean)-10);
   let peak=0;for(const d of channels)for(const v of d)peak=Math.max(peak,Math.abs(v));
   return {loudness:+lufs(gated.reduce((n,p)=>n+p,0)/gated.length).toFixed(1),peak:+(20*Math.log10(peak+1e-12)).toFixed(1)};
  }
  const out={};for(const a of registry.assets)out[a.id]=await render(a);return out;
 },registry);
 for(const a of registry.assets){const r=results[a.id];if(r)a.loudness=r.loudness;else delete a.loudness;}
 await writeFile(path,JSON.stringify(registry,null,2)+'\n');
 console.table(Object.fromEntries(registry.assets.map(a=>[a.id,{layer:a.layer,loudness:results[a.id]?.loudness??'silent',peak:results[a.id]?.peak,gainDb:results[a.id]?+(registry.targetLoudness-results[a.id].loudness).toFixed(1):'-'}])));
}finally{await browser.close();server.close();}
