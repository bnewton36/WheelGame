import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {mediaTypeFor,validateReactions} from '../../src/reactions/reactions.js';
export async function configureReactions(manifest){
 const source=JSON.parse(await readFile('data/reaction-rules.json','utf8'));
 const scenarios=JSON.parse(await readFile('data/reaction-scenarios.json','utf8'));
 manifest.version=2;manifest.rules=[...source.rules,...scenarios.rules];
 for(const definition of source.categories){
  let category=manifest.categories.find(c=>c.id===definition.id);
  if(!category){category={...definition,assets:manifest.categories.find(c=>c.id===definition.seedCategory).assets.slice(0,3).map(a=>({...a,id:`${definition.id}-${a.id}`,captions:definition.seedCaptions,sound:definition.seedSound??`/public/reactions/${definition.id}.wav`}))};manifest.categories.push(category);}
  Object.assign(category,{label:definition.label,when:definition.when,priority:definition.priority,cooldown:definition.cooldown,...(definition.tones?{tones:definition.tones}:{})});
  for(const [i,a] of category.assets.entries()){
   Object.assign(a,{mediaType:mediaTypeFor(a.src),category:category.id,tags:a.tags??definition.assetTags??[],weight:a.weight??(a.id.startsWith('user-')?3:1),cooldown:a.cooldown??5,wheelCategories:a.wheelCategories??['*'],raceConditions:a.raceConditions??{},preset:a.preset??definition.presets[i%definition.presets.length]});
   if(category.id==='comeback'&&!a.conditions&&!a.captions.some(c=>c.includes('{callback}')))a.captions.push('Remember {callback}? Yeah. Delete the fucking slander.');
  }
 }
 return manifest;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const manifest=await configureReactions(JSON.parse(await readFile('public/reactions/manifest.json','utf8')));
 const errors=validateReactions(manifest);if(errors.length)throw new Error(errors.join('\n'));
 await writeFile('public/reactions/manifest.json',JSON.stringify(manifest,null,2)+'\n');
 console.log(`Configured ${manifest.categories.length} categories and ${manifest.categories.reduce((n,c)=>n+c.assets.length,0)} assets.`);
}
