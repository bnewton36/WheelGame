// Isolate the silhouette from the supplied screenshot for the aura renderer.
// The source frame remains intact, with adjacent creator credit at playback.
import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage();await page.setContent('<canvas width="220" height="280"></canvas>');
 const source=await readFile('public/reactions/memes/worst-race.jpg');
 const png=await page.evaluate(async data=>{
  const img=new Image();img.src=data;await img.decode();const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.drawImage(img,145,65,220,280,0,0,220,280);
  const pixels=ctx.getImageData(0,0,220,280);
  for(let y=0;y<280;y++)for(let x=0;x<220;x++){
   const i=(y*220+x)*4,r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2];
   const interior=(y<20?x>80&&x<135:y<50?x>60&&x<155:y<190?x>23&&x<195:y<235?x>26&&x<190:x>15&&x<200);
   const dark=Math.max(r,g,b)<76;
   const textBand=y>101&&y<153&&x>52&&x<159;
   const question=x>87&&x<124&&y>70&&y<119;
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=2;pixels.data[i+3]=interior&&(dark||textBand||question)?255:0;
  }
  // Keep only the connected character, removing loose background and typography fragments.
  const visited=new Uint8Array(220*280),queue=[110+65*220];visited[queue[0]]=1;
  for(let i=0;i<queue.length;i++){const p=queue[i],x=p%220,y=Math.floor(p/220);for(const q of [x>0?p-1:-1,x<219?p+1:-1,y>0?p-220:-1,y<279?p+220:-1])if(q>=0&&!visited[q]&&pixels.data[q*4+3]){visited[q]=1;queue.push(q);}}
  for(let p=0;p<visited.length;p++)if(!visited[p])pixels.data[p*4+3]=0;
  ctx.putImageData(pixels,0,0);return canvas.toDataURL('image/png').split(',')[1];
 },`data:image/jpeg;base64,${source.toString('base64')}`);
 await writeFile('public/reactions/memes/aura-silhouette.png',Buffer.from(png,'base64'));
}finally{await browser.close();}
