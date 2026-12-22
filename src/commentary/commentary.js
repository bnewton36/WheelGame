// Live commentary engine. Decides whether a roll gets a line, and which one, from a curated,
// data-driven library (public/commentary/lines.json). Pure: no DOM, no storage, no gameplay RNG.
// Its own cosmetic random stream is seeded from the character id and roll, so replays are stable.
import {METRICS,matchesReaction,validRule} from '../reactions/reactions.js';
import {MOODS} from '../core/character-record.js';

export const FREQUENCIES=['always','often','sometimes','rarely','off'];
// Commentary-only metrics, derived from the reaction context below.
const EXTRA=['optionId','topStat','lowStat','topValue','lowValue','statSpread','sinceComment','commentRun','wheelName','firstRoll','speed','will'];
const METRIC_SET=new Set([...METRICS,...EXTRA]);
const STATS=['power','speed','durability','control','skill','will','potential'];
const LABELS={power:'strength',speed:'speed',durability:'durability',control:'control',skill:'skill',will:'willpower',potential:'potential',
 endurance:'endurance',agility:'agility',reflexes:'reflexes',iq:'IQ',battleIq:'battle IQ',wisdom:'wisdom',resistance:'mental resistance',mastery:'weapon mastery'};

function validCommentRule(rule,depth=0){
 if(!rule||typeof rule!=='object'||depth>12)return false;
 if(rule.all||rule.any){const parts=rule.all??rule.any;return Array.isArray(parts)&&parts.length>0&&parts.every(r=>validCommentRule(r,depth+1));}
 if(rule.not)return validCommentRule(rule.not,depth+1);
 if(!METRIC_SET.has(rule.metric))return false;
 // Reuse the reaction rule checks for operators and values by validating against a known metric.
 return validRule({...rule,metric:'rolls'})||validRule({...rule,metric:'tags'});
}
export function validateCommentary(library){
 const errors=[],ids=new Set();
 if(library?.version!==1||!Array.isArray(library.lines)||!library.lines.length)return ['Expected a version 1 commentary library with lines.'];
 for(const f of FREQUENCIES.filter(f=>f!=='off')){const s=library.frequency?.[f];if(!s||!(s.base>=0&&s.base<=1)||!(s.ramp>=0)||!Number.isInteger(s.maxRun)||s.maxRun<1)errors.push(`Invalid frequency settings: ${f}`);}
 for(const mood of MOODS)if(!Array.isArray(library.moods?.[mood])||!library.moods[mood].length)errors.push(`Mood needs reaction categories: ${mood}`);
 for(const line of library.lines){
  if(typeof line.id!=='string'||!/^[a-z0-9-]+$/.test(line.id)||ids.has(line.id))errors.push(`Invalid or repeated line id: ${line.id}`);ids.add(line.id);
  if(typeof line.text!=='string'||!line.text.trim()||line.text.length>140)errors.push(`Line text must be 1–140 characters: ${line.id}`);
  if(!MOODS.includes(line.mood))errors.push(`Unknown mood: ${line.id}`);
  if(!Number.isFinite(line.priority)||line.priority<0||line.priority>100)errors.push(`Priority must be 0–100: ${line.id}`);
  if(line.weight!==undefined&&!(line.weight>0))errors.push(`Weight must be positive: ${line.id}`);
  if(!validCommentRule(line.when))errors.push(`Invalid rule: ${line.id}`);
  for(const key of line.text.match(/\{(\w+)\}/g)??[])if(!TEMPLATE_KEYS.has(key.slice(1,-1)))errors.push(`Unknown template ${key}: ${line.id}`);
 }
 return errors;
}

/** Adds commentary-only metrics to a reaction context. `history` is the character's commentary so far. */
export function commentaryContext(snapshot,commentary=[]){
 const c=snapshot.context,keys=c.stats?Object.keys(c.stats).filter(k=>LABELS[k]):STATS,values=keys.map(k=>[k,c.stats?.[k]??c[k]??0]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const roll=c.rolls,spoken=commentary.filter(x=>x.roll<roll).map(x=>x.roll);
 let run=0;for(let r=roll-1;spoken.includes(r);r--)run++;
 return {...c,topStat:values[0][0],topValue:values[0][1],lowStat:values.at(-1)[0],lowValue:values.at(-1)[1],statSpread:values[0][1]-values.at(-1)[1],
  sinceComment:roll-1-(spoken.at(-1)??0),commentRun:run,optionId:snapshot.entry.optionId,wheelName:snapshot.entry.wheelName,firstRoll:Number(roll===1)};
}

// Journey templates: {partner} {rival} {org} {quest} {place} {spell} {side} {biz} {focus} come from the journey's captured
// results; {story} is the previous event in the current storyline; {deed} the current action.
const LIFE_VARS=['partner','rival','org','quest','place','spell','side','biz','reason'];
const TEMPLATE_KEYS=new Set(['result','race','wheel','chance','combat','previous','topStat','lowStat','streak','badStreak','callback','rolls','title','story','deed','years','wealthTier','renownTier',...LIFE_VARS]);
export function fillLine(text,{entry,context}){
 const values={result:entry.name,race:context.race,wheel:context.wheelName??entry.wheelName,chance:`${+(entry.probability*100).toPrecision(3)}%`,combat:context.combat,previous:context.previousResult||'that',
  topStat:LABELS[context.topStat]??context.topStat,lowStat:LABELS[context.lowStat]??context.lowStat,streak:context.rareStreak,badStreak:context.badStreak,callback:context.setback||context.previousResult||'that',rolls:context.rolls,
  title:context.title||'the nameless',story:context.storyPrevious||'that',deed:context.deed,years:context.years,wealthTier:context.wealthTier,renownTier:context.renownTier,
  ...Object.fromEntries(LIFE_VARS.map(k=>[k,context.lifeVars?.[k]]).filter(([,x])=>x).map(([k,x])=>[k,x.replace(/^(A|An|The) /,m=>m.toLowerCase())]))};
 return text.replace(/\{(\w+)\}/g,(whole,key)=>values[key]??whole);
}

function hash(value){let n=2166136261;for(const ch of value)n=Math.imul(n^ch.charCodeAt(0),16777619);return n>>>0;}
export function commentaryRandom(seed){let n=hash(`fatebound-commentary-v1:${seed}`);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}

/**
 * Explains the decision for one roll: every line with why it was or wasn't eligible, the speak
 * probability and the winner. `recent` is a cross-run list of recently used line ids (oldest first).
 */
export function inspectCommentary(snapshot,library,{commentary=[],recent=[],frequency='often',seed='',random}={}){
 const context=commentaryContext(snapshot,commentary),used=new Set(commentary.map(c=>c.id)),lastMood=commentary.filter(c=>c.roll<context.rolls).at(-1)?.mood;
 const rows=library.lines.map(line=>{
  const matched=matchesReaction(line.when,context);
  const blocked=!matched?'Rule did not match':!line.generic&&used.has(line.id)?'Already said this run':/\{\w+\}/.test(fillLine(line.text,{entry:snapshot.entry,context}))?'Missing a template value':null;
  return {line,matched,blocked};
 });
 const pool=rows.filter(r=>!r.blocked).map(r=>r.line);
 const settings=library.frequency?.[frequency],top=pool.reduce((m,l)=>Math.max(m,l.priority),-1);
 let chance=0,reason='';
 if(frequency==='off'||!settings){reason='Commentary is off';}
 else if(context.pinned){reason='Chosen origin: nothing to react to';}
 else if(!pool.length){reason='No line fits this roll';}
 else if(frequency==='always'){chance=1;reason='Every roll is commented';}
 else if(top>=90){chance=1;reason='Major moment: always commented';}
 else if(context.verdict===-2){chance=1;reason='Awful result: always called out';}
 else if(context.commentRun>=settings.maxRun){reason=`Breather after ${context.commentRun} lines in a row`;}
 else if(top>=70){chance=Math.min(1,settings.base+.35);reason='Notable roll';}
 else {chance=Math.min(.95,settings.base+settings.ramp*context.sinceComment);reason='Ordinary roll';}
 const rng=random??commentaryRandom(`${seed}:${context.rolls}:${snapshot.entry.optionId}`);
 const roll=rng(),speak=roll<chance;
 let winner=null;
 if(speak){
  // Choose among the most specific lines: anything within 15 priority points of the best.
  // Lines heard recently, in this or earlier characters, only come back when nothing close is fresh.
  const recentSet=new Set(recent),isFresh=l=>!recentSet.has(l.id),near=pool.filter(l=>l.priority>=top-15);
  const tier=[near.filter(isFresh),pool.filter(l=>isFresh(l)&&l.priority>=top-35&&!l.generic),near].find(p=>p.length);
  const weights=tier.map(l=>(l.weight??1)*Math.max(.25,1+(l.priority-(top-15))/15)*(l.mood===lastMood?.4:1)*(recentSet.has(l.id)?.2:1)*(l.generic?.25:1));
  let cursor=rng()*weights.reduce((a,b)=>a+b,0);winner=tier.find((l,i)=>(cursor-=weights[i])<0)??tier.at(-1);
 }
 return {context,rows,chance,reason,speak,winner,text:winner?fillLine(winner.text,{entry:snapshot.entry,context}):null};
}

/** The line to show for this roll, or null for silence: {id, text, mood, priority, categories}. */
export function chooseCommentary(snapshot,library,options={}){
 const {winner,text}=inspectCommentary(snapshot,library,options);if(!winner)return null;
 return {id:winner.id,text,mood:winner.mood,priority:winner.priority,categories:library.moods[winner.mood]};
}
