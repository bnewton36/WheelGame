// Encodes the master environment pictures in artwork/environments into the delivery files the game loads.
// Run: node scripts/assets/encode-environments.mjs
// Needs Microsoft Edge (Playwright's msedge channel). The browser's own encoder writes WebP at each delivery
// width (never wider than the master, so nothing is upscaled). AVIF is written too where the browser can encode it.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';

export const ENVIRONMENT_ART=[
 {id:'city',file:'neon-city.png'},
 {id:'blackhole',file:'event-horizon.png'},
 {id:'lava',file:'lava-fields.png'}
];
const WIDTHS=[1280,1920,2560,3840];
const QUALITY={webp:.9,avif:.7};

await mkdir('public/environments',{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const page=await browser.newPage();
await page.setContent('<!doctype html><title>encode</title>');
const manifest={generated:'scripts/assets/encode-environments.mjs',images:{}};
for(const art of ENVIRONMENT_ART){
 const data=(await readFile(`artwork/environments/${art.file}`)).toString('base64');
 const out=await page.evaluate(async({data,widths,quality})=>{
  const blob=await (await fetch(`data:image/png;base64,${data}`)).blob();
  const master=await createImageBitmap(blob);const results=[];
  const sizes=[...new Set([...widths.filter(w=>w<master.width),master.width])];
  for(const width of sizes){
   const height=Math.round(master.height*width/master.width);
   const bitmap=width===master.width?master:await createImageBitmap(master,{resizeWidth:width,resizeHeight:height,resizeQuality:'high'});
   const canvas=new OffscreenCanvas(width,height);canvas.getContext('2d').drawImage(bitmap,0,0);
   for(const [type,q] of [['image/webp',quality.webp],['image/avif',quality.avif]]){
    const encoded=await canvas.convertToBlob({type,quality:q});
    if(encoded.type!==type)continue;
    const bytes=new Uint8Array(await encoded.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    results.push({width,height,format:type.split('/')[1],base64:btoa(s)});
   }
  }
  return {master:[master.width,master.height],results};
 },{data,widths:WIDTHS,quality:QUALITY});
 manifest.images[art.id]={master:out.master,variants:[]};
 for(const r of out.results){
  const name=`${art.id}-${r.width}.${r.format}`;const buffer=Buffer.from(r.base64,'base64');
  await writeFile(`public/environments/${name}`,buffer);
  manifest.images[art.id].variants.push({src:`/public/environments/${name}`,width:r.width,height:r.height,format:r.format,bytes:buffer.length});
  console.log(name,`${r.width}x${r.height}`,`${(buffer.length/1024).toFixed(0)} KiB`);
 }
}
await writeFile('public/environments/manifest.json',JSON.stringify(manifest,null,1)+'\n');
await browser.close();
