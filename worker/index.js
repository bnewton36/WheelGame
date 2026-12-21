// Cloud host for the whole game plus AI ability writing, so it works while no personal computer is on.
// Static files come from dist/ (npm run build). See docs/ABILITIES.md for deployment.
import catalog from '../data/catalog.json';
import {providersFromEnv,writeAbilities} from '../src/ability-service.js';

const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');

/** Workers AI needs no key: it is bound to the worker. External providers are used too when secrets are set. */
function providers(env){
 const list=providersFromEnv(env);
 if(env.AI){
  const model=env.WORKERS_AI_MODEL||'@cf/meta/llama-3.1-8b-instruct';
  list.push({name:'workers-ai',model,async call(messages){const out=await env.AI.run(model,{messages,max_tokens:2000});return typeof out?.response==='string'?out.response:JSON.stringify(out?.response??null);}});
 }
 return list;
}
const edgeCache={
 url:key=>`https://fatebound.cache/abilities/${key}`,
 async get(key){const hit=await caches.default.match(this.url(key));return hit?hit.json():null;},
 async set(key,value){await caches.default.put(this.url(key),new Response(JSON.stringify(value),{headers:{'Cache-Control':'max-age=31536000'}}));}
};

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/config')return json(200,{portraitsEnabled:false,commentaryEnabled:false,abilitiesEnabled:providers(env).length>0});
  if(url.pathname==='/api/abilities'){
   if(request.method!=='POST')return json(405,{error:'Method not allowed'});
   if(request.headers.get('origin')!==url.origin)return json(403,{error:'Origin is not allowed.'});
   if(env.LIMITER&&!(await env.LIMITER.limit({key:request.headers.get('cf-connecting-ip')??'anonymous'})).success)return json(429,{error:'Too many requests.'});
   const body=await request.text();
   if(body.length>65536)return json(413,{error:'Request is too large.'});
   try{return json(200,await writeAbilities(catalog,JSON.parse(body),{providers:providers(env),cache:edgeCache,digest}));}
   catch{return json(400,{error:'Invalid character record.'});}
  }
  return env.ASSETS.fetch(request);
 }
};
