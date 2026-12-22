// Cloud host for the whole game plus AI ability writing, so it works while no personal computer is on.
// Static files come from dist/ (npm run build). See docs/systems/ABILITIES.md for deployment.
import catalog from '../data/catalog.json';
import {providersFromEnv,writeAbilities} from '../src/abilities/ability-service.js';

const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');

/** Older Workers AI models answer in `response`, newer ones in the chat-completions shape. */
const replyText=out=>{const reply=out?.response??out?.choices?.[0]?.message?.content??null;return typeof reply==='string'?reply:JSON.stringify(reply);};

/** Workers AI needs no key: it is bound to the worker. External providers are used too when secrets are set. */
function providers(env){
 const list=providersFromEnv(env);
 if(env.AI){
  const model=env.WORKERS_AI_MODEL||'@cf/google/gemma-4-26b-a4b-it';
  // Thinking is off: it is slow and can use up the whole reply before any answer is written.
  list.push({name:'workers-ai',model,async call(messages){const out=await env.AI.run(model,{messages,max_tokens:2000,chat_template_kwargs:{enable_thinking:false}});return replyText(out);}});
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
