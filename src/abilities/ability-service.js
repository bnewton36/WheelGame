// AI side of ability writing, for the Node server and the cloud worker. Never loaded by the browser.
// A provider is {name, model, call(messages) => Promise<string>}. Most hosts speak the OpenAI chat format.
import {replayCharacter} from '../core/engine.js';
import {replayLife} from '../journey/journey.js';
import {abilityBrief,abilityMessages,validateAbilityResponse,sanitizeAbilityText,signatureOf} from './abilities.js';

// Default model ids change over time; each can be overridden with <NAME>_MODEL (or AI_MODEL).
const PRESETS={
 gemini:{base:'https://generativelanguage.googleapis.com/v1beta/openai',key:'GEMINI_API_KEY',model:'gemini-flash-latest'},
 groq:{base:'https://api.groq.com/openai/v1',key:'GROQ_API_KEY',model:'openai/gpt-oss-20b'},
 openrouter:{base:'https://openrouter.ai/api/v1',key:'OPENROUTER_API_KEY',model:'openrouter/free'},
 cloudflare:{base:env=>env.CLOUDFLARE_ACCOUNT_ID&&`https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`,key:'CLOUDFLARE_API_TOKEN',model:'@cf/meta/llama-3.1-8b-instruct'},
 openai:{base:'https://api.openai.com/v1',key:'OPENAI_API_KEY',model:'gpt-5-mini',modelVar:'OPENAI_TEXT_MODEL'},
 custom:{base:env=>env.AI_BASE_URL,key:'AI_API_KEY',model:''}
};

function openAiProvider(name,{base,key,model},fetchImpl,timeoutMs){
 return {name,model,async call(messages){
  const post=body=>fetchImpl(`${base.replace(/\/$/,'')}/chat/completions`,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:`Bearer ${key}`}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(timeoutMs)});
  let response=await post({model,messages,response_format:{type:'json_object'}});
  if(response.status===400)response=await post({model,messages});// some hosts have no JSON mode
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  return (await response.json())?.choices?.[0]?.message?.content;
 }};
}

/** Providers from environment variables, in AI_PROVIDER order (comma separated), else every configured free one. */
export function providersFromEnv(env,{fetchImpl=fetch,timeoutMs=30000}={}){
 const names=(env.AI_PROVIDER?env.AI_PROVIDER.split(','):['gemini','groq','openrouter','cloudflare','custom','openai']).map(n=>n.trim().toLowerCase());
 return names.flatMap(name=>{
  const preset=PRESETS[name];if(!preset)return [];
  const base=typeof preset.base==='function'?preset.base(env):preset.base,key=env[preset.key];
  const model=env[`${name.toUpperCase()}_MODEL`]||env[preset.modelVar]||env.AI_MODEL||preset.model;
  // A custom endpoint may need no key (a self-hosted model).
  if(!base||!model||(!key&&name!=='custom'))return [];
  return [openAiProvider(name,{base,key,model},fetchImpl,timeoutMs)];
 });
}

export function parseJson(text){
 if(typeof text!=='string')return null;
 const start=text.indexOf('{'),end=text.lastIndexOf('}');
 if(start<0||end<start||text.length>60000)return null;
 try{return JSON.parse(text.slice(start,end+1));}catch{return null;}
}

/** Replays an untrusted record into the brief. Stored ability text contributes names only. */
export function briefFromRecord(catalog,input){
 const character=replayCharacter(catalog,input),life=input.journey?replayLife(catalog,character,input.journey):null;
 const brief=abilityBrief(catalog,character,life),previous={};
 for(const [key,entry] of Object.entries(sanitizeAbilityText(input.abilityText).entries))previous[key]={name:entry.name};
 return {brief,previous};
}

const BATCH=6;
/**
 * Asks providers for the requested abilities, falling through on errors or invalid output. `cache` is
 * {get(key), set(key,value)}; identical requests are answered from it. Returns {entries, signature, cached}.
 */
export async function writeAbilities(catalog,input,{providers,cache,digest}){
 const {brief,previous}=briefFromRecord(catalog,input),signature=signatureOf(brief.facts);
 const wanted=Array.isArray(input.keys)?brief.abilities.filter(a=>input.keys.includes(a.key)):brief.abilities;
 const entries={};let cached=true;
 for(let at=0;at<wanted.length&&at<BATCH*4;at+=BATCH){
  const batch=wanted.slice(at,at+BATCH),messages=abilityMessages(brief.facts,batch,previous),key=await digest(JSON.stringify(messages));
  let accepted=await cache?.get(key);
  if(!accepted){
   cached=false;accepted={};
   for(const provider of providers){
    try{
     const got=validateAbilityResponse(parseJson(await provider.call(messages)),brief.facts,batch.filter(a=>!accepted[a.key]),previous);
     Object.assign(accepted,got);
    }catch(error){console.warn(`Ability writer ${provider.name} failed: ${error.message}`);}
    if(batch.every(a=>accepted[a.key]))break;
   }
   // Only complete answers are cached, so a partial failure can be retried.
   if(batch.every(a=>accepted[a.key]))await cache?.set(key,accepted);
  }
  Object.assign(entries,accepted);
 }
 return {entries,signature,cached};
}
