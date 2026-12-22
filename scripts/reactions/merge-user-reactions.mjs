import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {validateReactions} from '../../src/reactions/reactions.js';
import {configureReactions} from './configure-reactions.mjs';

export async function mergeUserReactions(manifest){
 const pack=JSON.parse(await readFile('data/user-reactions.json','utf8'));
 const provenance={source:pack.source,notes:'Six unique standalone uploads plus five extracted contact-sheet panels. The identical crying-face upload and repeated stare panel are not counted twice. Images retained as provided; third-party rights unverified.',assets:[]};
 for(const item of pack.assets){
  const src=`/public/reactions/user/${item.id}.png`,bytes=await readFile('.'+src);
  const license={name:'User-provided media; third-party rights unverified',author:'User-supplied meme',source:item.crop?'User-uploaded reference-collage.png':`User-uploaded ${item.id} image`,changes:item.crop?'Contact-sheet panel extracted without retouching':'Original uploaded image bytes preserved'};
  provenance.assets.push({id:item.id,file:src,sha256:createHash('sha256').update(bytes).digest('hex'),...(item.crop?{crop:item.crop,original:'design/reaction-packs/user/reference-collage.png'}:{}),license});
  for(const [categoryId,captions] of Object.entries(item.categories)){
   const category=manifest.categories.find(c=>c.id===categoryId);if(!category)throw new Error(`Unknown category ${categoryId}`);
   const asset={id:`user-${categoryId}-${item.id}`,family:`user-${item.id}`,src,poster:src,sound:`/public/reactions/${categoryId}.wav`,durationMs:6000,motion:item.style==='deadpan'?'freeze':'impact',style:item.style,alt:item.alt,captions,license};
   const index=category.assets.findIndex(a=>a.id===asset.id);if(index<0)category.assets.push(asset);else category.assets[index]={...category.assets[index],...asset};
  }
 }
 // New scenarios reuse the original images and the same family identity; adding
 // captions must not provide a loophole around image repetition cooldowns.
 const scenarios=JSON.parse(await readFile('data/reaction-scenarios.json','utf8'));
 for(const scenario of scenarios.reactions){
  const item=pack.assets.find(a=>a.id===scenario.image),category=manifest.categories.find(c=>c.id===scenario.category);
  if(!item||!category)throw new Error(`Unknown reaction image/category: ${scenario.id}`);
  const original=manifest.categories.flatMap(c=>c.assets).find(a=>a.family===`user-${item.id}`);
  const asset={...original,id:`scenario-${scenario.id}`,category:category.id,captions:scenario.captions,tags:[],conditions:scenario.when,
   priority:scenario.priority??20,weight:3,cooldown:5,wheelCategories:['*'],raceConditions:{},preset:scenario.preset??'meme-cutaway',sound:`/public/reactions/${category.id}.wav`};
  const index=category.assets.findIndex(a=>a.id===asset.id);if(index<0)category.assets.push(asset);else category.assets[index]=asset;
 }
 await configureReactions(manifest);
 const errors=validateReactions(manifest);if(errors.length)throw new Error(errors.join('\n'));
 await writeFile('public/reactions/user/provenance.json',JSON.stringify(provenance,null,2)+'\n');
 return manifest;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const manifest=await mergeUserReactions(JSON.parse(await readFile('public/reactions/manifest.json','utf8')));
 await writeFile('public/reactions/manifest.json',JSON.stringify(manifest,null,2)+'\n');
 console.log(`${manifest.categories.reduce((sum,c)=>sum+c.assets.length,0)} reaction choices registered.`);
}
