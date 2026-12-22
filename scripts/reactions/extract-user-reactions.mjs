// Exact rectangular panel extraction from the user-supplied contact sheet.
// Originals are preserved; no generated replacements or creative retouching.
import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
const crops=[
 ['anything-possible',147,88,250,252],
 ['cap-disbelief',405,88,251,252],
 ['comeback-cheer',664,88,251,252],
 // The lower-left panel repeats unblinking-stare.png; use its full-size upload.
 ['headset-baffled',405,369,251,251],
 ['court-shot',664,369,251,251]
];
const source=await readFile('design/reaction-packs/user/reference-collage.png');
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage();await page.setContent('<canvas></canvas>');
 await page.evaluate(async data=>{window.sourceImage=new Image();sourceImage.src=data;await sourceImage.decode();},`data:image/png;base64,${source.toString('base64')}`);
 for(const [id,x,y,width,height] of crops){
  const encoded=await page.evaluate(({x,y,width,height})=>{const canvas=document.querySelector('canvas');canvas.width=width;canvas.height=height;canvas.getContext('2d').drawImage(sourceImage,x,y,width,height,0,0,width,height);return canvas.toDataURL('image/png').split(',')[1];},{x,y,width,height});
  await writeFile(`public/reactions/user/${id}.png`,Buffer.from(encoded,'base64'));
 }
}finally{await browser.close();}
