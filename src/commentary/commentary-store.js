// Browser side of commentary: preferences, the cross-run "recently said" list, library loading and
// the optional AI request. The decision logic lives in commentary.js.
import {FREQUENCIES,validateCommentary} from './commentary.js';

const KEY='fatebound.commentary.v1';
export function loadCommentaryPrefs(storage=globalThis.localStorage){
 let saved={};try{saved=JSON.parse(storage?.getItem(KEY)??'{}')??{};}catch{}
 // Before v2 the stored default was 'often'; those saves move to the new every-roll default.
 const frequency=saved.v===2&&FREQUENCIES.includes(saved.frequency)?saved.frequency:saved.frequency==='often'||!FREQUENCIES.includes(saved.frequency)?'always':saved.frequency;
 return {frequency,ai:saved.ai===true,recent:Array.isArray(saved.recent)?saved.recent.filter(id=>typeof id==='string').slice(-120):[]};
}
export function saveCommentaryPrefs(prefs,storage=globalThis.localStorage){
 try{storage?.setItem(KEY,JSON.stringify({v:2,frequency:prefs.frequency,ai:!!prefs.ai,recent:prefs.recent.slice(-120)}));}catch{}
}
export async function loadCommentaryLibrary(fetchImpl=fetch){
 const response=await fetchImpl('/public/commentary/lines.json');if(!response.ok)throw new Error('Commentary library unavailable');
 const library=await response.json(),errors=validateCommentary(library);if(errors.length)throw new Error(errors[0]);
 return library;
}
/**
 * Ask the local server for an AI-written variant of a curated line. Resolves to text or null; never
 * rejects. The server validates the character by replaying its rolls and only sends game data.
 */
export async function requestAiLine(state,line,{timeoutMs=3000,fetchImpl=fetch}={}){
 try{
  const response=await fetchImpl('/api/commentary',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(timeoutMs),
   body:JSON.stringify({character:{selections:state.selections,history:state.history},line:{text:line.text,mood:line.mood}})});
  if(!response.ok)return null;const data=await response.json();
  return typeof data.text==='string'&&data.text.trim()?data.text.trim().slice(0,140):null;
 }catch{return null;}
}
