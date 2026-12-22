// Measures wheel rotation per frame in a reference video (docs/systems/PACING.md).
// Usage: node scripts/measure/pacing-measure.mjs <video.mp4> [cx cy radius [seconds]] > motion.csv
// Decodes with Edge through Playwright (no ffmpeg needed). Samples three rings around the hub in
// 720 angular bins and finds the circular shift between consecutive frames (SSD over RGB).
// Shifts above 180°/frame alias, so the first 2–3 frames of a spin need manual correction.
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';import {writeFile,mkdtemp} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
const [video,cx=256,cy=535,radius=235,seconds=Infinity]=process.argv.slice(2);
if(!video){console.error('Usage: node scripts/measure/pacing-measure.mjs <video> [cx cy radius]');process.exit(1);}
const dir=await mkdtemp(join(tmpdir(),'pacing-'));const blank=join(dir,'blank.html');await writeFile(blank,'<!doctype html>');
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--allow-file-access-from-files']});
const page=await browser.newPage();await page.goto(pathToFileURL(blank).href);
const rows=await page.evaluate(async ({src,cx,cy,rr,seconds})=>{const v=document.createElement('video');v.muted=true;v.src=src;await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(new Error('Video could not be decoded'));});
 const W=v.videoWidth,H=v.videoHeight,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
 const N=720,radii=[.55,.7,.85].map(f=>f*rr),frames=Math.floor(Math.min(v.duration,seconds)*30),rows=[];let prev=null;
 for(let i=0;i<frames;i++){await new Promise(ok=>{v.onseeked=ok;v.currentTime=(i+.5)/30;});x.drawImage(v,0,0);const img=x.getImageData(0,0,W,H).data,ring=new Float32Array(N*3);let mean=0;
  for(let a=0;a<N;a++){const th=a/N*2*Math.PI;let r=0,g=0,b=0;for(const R of radii){const k=(Math.round(cy-R*Math.cos(th))*W+Math.round(cx+R*Math.sin(th)))*4;r+=img[k];g+=img[k+1];b+=img[k+2];}ring.set([r/3,g/3,b/3],a*3);mean+=(r+g+b)/9;}
  let shift='',diff='';
  if(prev){let d=0;for(let k=0;k<ring.length;k++)d+=Math.abs(ring[k]-prev[k]);diff=(d/ring.length).toFixed(2);let best=0,bestErr=Infinity;
   for(let s=0;s<N;s++){let e=0;for(let a=0;a<N;a+=2){const p=a*3,q=((a+s)%N)*3;e+=(ring[q]-prev[p])**2+(ring[q+1]-prev[p+1])**2+(ring[q+2]-prev[p+2])**2;}if(e<bestErr){bestErr=e;best=s;}}
   shift=((best>N/2?best-N:best)*360/N).toFixed(1);}
  rows.push([((i+.5)/30).toFixed(3),(mean/N).toFixed(1),diff,shift].join(','));prev=ring;}
 return rows;},{src:pathToFileURL(resolve(video)).href,cx:+cx,cy:+cy,rr:+radius,seconds:+seconds});
await browser.close();process.stdout.write('t,mean,diff,shiftDeg\n'+rows.join('\n')+'\n');
