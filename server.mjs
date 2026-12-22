import http from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {portraitPrompt,replayCharacter,validateCatalog,createCharacter,nextWheel,applyChoice,profileSummary} from './src/core/engine.js';
import {reactionHistory} from './src/core/build-context.js';
import {providersFromEnv,writeAbilities} from './src/abilities/ability-service.js';
import {replayLife,lifePortraitDetails,validateJourney} from './src/journey/journey.js';
const root=path.dirname(fileURLToPath(import.meta.url));
const catalog=JSON.parse(await readFile(path.join(root,'data/catalog.json'),'utf8'));
const errors=[...validateCatalog(catalog),...validateJourney(catalog)];if(errors.length)throw new Error(errors.join('\n'));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.mp4':'video/mp4','.webm':'video/webm','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4','.aac':'audio/aac','.flac':'audio/flac','.md':'text/plain; charset=utf-8'};
Object.assign(types,{'.jpg':'image/jpeg','.jpeg':'image/jpeg'});
// Commentary prompt for the optional AI lines. Only game data is sent: rolls, results and stats.
export function commentaryPrompt(catalog,input,line){
 if(!input||!Array.isArray(input.history)||!input.history.length||input.history.length>250)throw new Error('Invalid character record');
 let state=createCharacter(catalog,input.selections??{});
 for(const h of input.history){const wheel=nextWheel(catalog,state);if(!wheel||wheel.id!==h?.wheelId)throw new Error('Invalid character history');state=applyChoice(catalog,state,wheel,h.optionId);}
 const {context,entry}=reactionHistory(catalog,state).at(-1),universe=catalog.universes.find(u=>u.id===state.universeId)?.name??'unknown';
 const mood=['hype','shock','roast','contradiction','comeback','aura','smug','deadpan','ominous','wholesome'].includes(line?.mood)?line.mood:'deadpan';
 const example=typeof line?.text==='string'?line.text.replace(/[\u0000-\u001f]/g,' ').slice(0,140):'';
 const facts={universe,race:context.race,latestWheel:entry.wheelName,latestResult:entry.name,chance:`${+(entry.probability*100).toPrecision(3)}%`,rarity:context.rarity,badRoll:!!context.bad,
  combat:context.combat,combatChange:context.combatGain,stats:context.stats,profile:Object.fromEntries(profileSummary(catalog,state).map(p=>[p.label,p.number!==undefined?`${p.value} (${p.number} ${p.unit??''})`.trim():p.value])),earlierResults:state.history.slice(-7,-1).map(h=>`${h.wheelName}: ${h.name}`),badStreak:context.badStreak,rareStreak:context.rareStreak};
 return [{role:'system',content:'You write one-line live commentary for a character-creation spinning-wheel video, in the voice of an excited Gen Z internet commentator. Reply with the line only: at most 90 characters, no hashtags, no emojis, no quotation marks, no slurs, no sexual content, no profanity stronger than "damn". React to the latest result in the context of the build so far. Refer to the character as "bro" or "they".'},
  {role:'user',content:`Mood: ${mood}. Curated example line (rewrite with a fresh angle, do not copy): ${example}\nCharacter so far: ${JSON.stringify(facts)}`}];
}
export function cleanAiLine(text){
 if(typeof text!=='string')return null;
 const line=text.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/^["'“”\s]+|["'“”\s]+$/g,'').replace(/\s+/g,' ').trim();
 if(!line||line.length>140||/https?:|www\.|[<>]/i.test(line))return null;
 return line;
}
export function createServer({apiKey=process.env.OPENAI_API_KEY,model=process.env.OPENAI_IMAGE_MODEL||'gpt-image-2',textModel=process.env.OPENAI_TEXT_MODEL||'gpt-5-mini',fetchImpl=fetch,portraitDir=path.join(root,'.runtime/portraits'),developerTools=process.env.NODE_ENV!=='production',abilityProviders=providersFromEnv(process.env,{fetchImpl}),abilityDir=path.join(root,'.runtime/abilities')}={}) {
 let busy=false,lastGeneration=0,lastCommentary=0,writing=false;
 const abilityCache={
  async get(key){try{return JSON.parse(await readFile(path.join(abilityDir,key+'.json'),'utf8'));}catch{return null;}},
  async set(key,value){await mkdir(abilityDir,{recursive:true});await writeFile(path.join(abilityDir,key+'.json'),JSON.stringify(value));}
 };
 return http.createServer(async(req,res)=>{
  const json=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  try {
   const url=new URL(req.url,'http://localhost');
   if(url.pathname==='/api/config'&&req.method==='GET')return json(200,{portraitsEnabled:!!apiKey,commentaryEnabled:!!apiKey,abilitiesEnabled:abilityProviders.length>0});
   if(url.pathname==='/api/abilities'&&req.method==='POST'){
    const host=req.headers.host;
    if(!host||!/^((localhost|127\.0\.0\.1)(:\d+)?)$/.test(host))return json(403,{error:'AI abilities are available on the local server only.'});
    if(req.headers.origin&&req.headers.origin!==`http://${host}`)return json(403,{error:'Origin is not allowed.'});
    if(!String(req.headers['content-type']).startsWith('application/json'))return json(415,{error:'JSON body required.'});
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>65536)return json(413,{error:'Character record is too large.'});}
    if(writing)return json(429,{error:'Abilities are already being written.'});
    writing=true;
    try{return json(200,await writeAbilities(catalog,JSON.parse(body),{providers:abilityProviders,cache:abilityCache,digest:text=>createHash('sha256').update(text).digest('hex')}));}
    catch{return json(400,{error:'Invalid character record.'});}
    finally{writing=false;}
   }
   if(url.pathname==='/api/commentary'&&req.method==='POST'){
    const host=req.headers.host;
    if(!host||!/^((localhost|127\.0\.0\.1)(:\d+)?)$/.test(host))return json(403,{error:'AI commentary is available on the local server only.'});
    if(req.headers.origin&&req.headers.origin!==`http://${host}`)return json(403,{error:'Origin is not allowed.'});
    if(!String(req.headers['content-type']).startsWith('application/json'))return json(415,{error:'JSON body required.'});
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>65536)return json(413,{error:'Request is too large.'});}
    let messages;try{const input=JSON.parse(body);messages=commentaryPrompt(catalog,input.character,input.line);}catch{return json(400,{error:'Invalid character record.'});}
    if(!apiKey)return json(503,{error:'AI commentary is not configured.'});
    if(Date.now()-lastCommentary<1000)return json(429,{error:'Commentary is cooling down.'});
    lastCommentary=Date.now();
    const reasoning=/^(gpt-5|o\d)/.test(textModel)?{reasoning_effort:'minimal'}:{};
    const response=await fetchImpl('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${apiKey}`},body:JSON.stringify({model:textModel,messages,max_completion_tokens:300,...reasoning}),signal:AbortSignal.timeout(8000)}).catch(()=>null);
    if(!response?.ok)return json(502,{error:'Commentary service unavailable.'});
    const text=cleanAiLine((await response.json().catch(()=>null))?.choices?.[0]?.message?.content);
    return text?json(200,{text}):json(502,{error:'Commentary service returned no usable line.'});
   }
   if(url.pathname==='/api/portrait'&&req.method==='POST'){
    const host=req.headers.host;
    if(!host||!/^((localhost|127\.0\.0\.1)(:\d+)?)$/.test(host))return json(403,{error:'Portrait generation is available on the local server only.'});
    if(req.headers.origin&&req.headers.origin!==`http://${host}`)return json(403,{error:'Origin is not allowed.'});
    if(!String(req.headers['content-type']).startsWith('application/json'))return json(415,{error:'JSON body required.'});
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>65536)return json(413,{error:'Character record is too large.'});}
    // The life journey, when present, is replayed too: the portrait shows the character as they ended up.
    let character,life=null;try{const input=JSON.parse(body);character=replayCharacter(catalog,input);if(input.journey)life=replayLife(catalog,character,input.journey);}catch{return json(400,{error:'Invalid or incomplete character record.'});}
    const prompt=portraitPrompt(catalog,character)+lifePortraitDetails(catalog,life),hash=createHash('sha256').update(model+'\n'+prompt).digest('hex');
    const file=path.join(portraitDir,hash+'.png');
    try{await readFile(file);return json(200,{url:`/portraits/${hash}.png`,cached:true});}catch{}
    if(!apiKey)return json(503,{error:'AI portraits are not configured. Set OPENAI_API_KEY on the local server, then restart it. Your character is already saved.'});
    if(busy||Date.now()-lastGeneration<30000)return json(429,{error:'Another portrait is generating or cooling down. Please retry shortly.'});
    busy=true;lastGeneration=Date.now();
    try {
     const response=await fetchImpl('https://api.openai.com/v1/images/generations',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${apiKey}`},body:JSON.stringify({model,prompt,n:1,size:'1024x1536',quality:'medium',output_format:'png'}),signal:AbortSignal.timeout(180000)});
     if(!response.ok)return json(502,{error:`Image service could not complete the portrait (HTTP ${response.status}). Your character is safe; try again later.`});
     const output=await response.json(),encoded=output.data?.[0]?.b64_json;
     if(typeof encoded!=='string')return json(502,{error:'Image service returned no portrait.'});
     const bytes=Buffer.from(encoded,'base64');
     if(bytes.length>20_000_000||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')return json(502,{error:'Image service returned an invalid PNG.'});
     await mkdir(portraitDir,{recursive:true});await writeFile(file,bytes);
     return json(200,{url:`/portraits/${hash}.png`,cached:false});
    } finally {busy=false;}
   }
   if(!['GET','HEAD'].includes(req.method))return json(405,{error:'Method not allowed'});
   let relative=decodeURIComponent(url.pathname);
   let file;
   if(relative==='/')file=path.join(root,'index.html');
   else if(/^\/portraits\/[a-f0-9]{64}\.png$/.test(relative))file=path.join(portraitDir,path.basename(relative));
   else {
    if(!/^\/(public|src|data|docs)\/[a-zA-Z0-9_./-]+$/.test(relative)||relative.split('/').includes('..'))return json(404,{error:'Not found'});
    if(relative.startsWith('/data/')&&relative!=='/data/catalog.json')return json(404,{error:'Not found'});
    if(!developerTools&&['/public/labs/fx-lab.html','/public/labs/fx-lab.css','/src/labs/fx-lab.js','/src/wheel/wheel-reveal.js','/public/labs/vfx-lab.html','/public/labs/vfx-lab.css','/src/labs/vfx-lab.js','/public/labs/audio-lab.html','/public/labs/audio-lab.css','/src/labs/audio-lab.js','/docs/vfx/fatebound-vfx-lab.html'].includes(relative))return json(404,{error:'Not found'});
    file=path.resolve(root,'.'+relative);if(!file.startsWith(root+path.sep))return json(404,{error:'Not found'});
   }
   const data=await readFile(file),headers={'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
   const range=req.headers.range;
   if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);let start,end;
    if(match&&(match[1]||match[2])){start=match[1]?Number(match[1]):Math.max(0,data.length-Number(match[2]));end=match[1]?(match[2]?Math.min(Number(match[2]),data.length-1):data.length-1):data.length-1;}
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=data.length){res.writeHead(416,{...headers,'Content-Range':`bytes */${data.length}`});return res.end();}
    res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});return res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));
   }
   res.writeHead(200,{...headers,'Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data);
  } catch(error){if(error.code==='ENOENT')return json(404,{error:'Not found'});return json(500,{error:'The request could not be completed. Please retry.'});}
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const server=createServer(),port=Number(process.env.PORT||4173);
 server.listen(port,'127.0.0.1',()=>console.log(`FATEBOUND ready at http://localhost:${port}`));
}
