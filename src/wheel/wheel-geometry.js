import {rarityForProbability,RARITY_FX} from './wheel-fx-registry.js';
export const TAU=Math.PI*2,WHEEL_RADIUS=370,RIM_RADIUS=387;
export const wheelColors=['#ec3938','#f0b51d','#29b749','#2465df','#a339d4','#ef5b21','#09a9b8','#d52d85','#6bb82a','#7848d8','#e29b18','#2283ce'];
const palettes={limits:['#8f2236','#4b3f8f','#b5473a','#2f5d7c','#7d2a68','#a8692b'],training:['#e83b24','#f5a019','#c92346','#ec651c','#a32335','#d9ac16'],powers:['#146fe3','#06a4c6','#5432d9','#1641a5','#107c9e','#7e39dc'],awakenings:['#9f19dc','#e122a7','#5821af','#be25dc','#7b18ca','#d82272']};
export const categoryPalette=id=>palettes[id]??wheelColors;
// Journey wheels use the full multicolor palette (no entry); ongoing storylines are blue, as in the reference video.
const GROUP_PHASE={origin:'origin',identity:'origin',attribute:'training',combat:'powers',ability:'powers',limitation:'limits',journey:'journey',story:'powers'};
export const phaseForWheel=wheel=>wheel.form||wheel.id==='ultimate'?'awakenings':GROUP_PHASE[wheel.group]??(['universe','identity','convergence'].includes(wheel.id)?'origin':['aptitude','training','catalyst'].includes(wheel.id)?'training':'powers');
/** Progress stage shown above the wheel. Ruleset 2 adds Identity and Limits. */
export const STAGES={1:[['origin','Origin'],['training','Training'],['powers','Powers'],['awakenings','Awakenings']],
 2:[['origin','Origin'],['identity','Identity'],['powers','Powers'],['awakenings','Awakenings'],['limits','Limits']]};
STAGES[3]=STAGES[4]=STAGES[5]=STAGES[6]=STAGES[7]=STAGES[8]=STAGES[9]=STAGES[10]=STAGES[2];
export function stageForWheel(wheel,creation=1){
 if(creation<2)return phaseForWheel(wheel);
 if(wheel.form||wheel.id==='ultimate'||(wheel.since>=3&&wheel.late))return 'awakenings';
 if(wheel.group==='limitation')return 'limits';
 if(['universe','identity','convergence'].includes(wheel.id)||wheel.group==='origin')return 'origin';
 if(['aptitude','training','catalyst'].includes(wheel.id)||['attribute','identity'].includes(wheel.group))return 'identity';
 return 'powers';
}
// A display-only permutation: never mutate the engine pool or consume its RNG.
export function distributeOptions(options){
 const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
 const total=options.reduce((sum,o)=>sum+o.weight,0),regular=options.filter(o=>o.weight/total>.08),special=options.filter(o=>o.weight/total<=.08).sort((a,b)=>a.weight-b.weight||byId(a,b));
 if(!regular.length)return [...options].sort((a,b)=>b.weight-a.weight||byId(a,b)).reduce((out,o,i)=>{i%2?out.unshift(o):out.push(o);return out;},[]);
 const gaps=regular.map(()=>[]),loads=regular.map(o=>o.weight/2);
 for(const option of special){let best=0;for(let i=1;i<gaps.length;i++)if(loads[i]>loads[best])best=i;gaps[best].push(option);loads[best]/=2;}
 return regular.flatMap((o,i)=>[o,...gaps[i]]);
}
export function layoutWheel(options,{category='origin',demo=false}={}){
 const ordered=distributeOptions(options),total=ordered.reduce((n,o)=>n+o.weight,0),palette=categoryPalette(category);let start=-Math.PI/2;
 return ordered.map((option,index)=>{const probability=option.weight/total,arc=probability*TAU,rarity=demo&&RARITY_FX[option.fx]?option.fx:rarityForProbability(option.odds??probability);let color=demo?RARITY_FX[rarity].color:palette[index%palette.length];if(rarity==='uncommon'&&!demo)color='#'+color.slice(1).match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*1.07)).toString(16).padStart(2,'0')).join('');const segment={option,index,probability,start,end:start+arc,mid:start+arc/2,arc,rarity,color};start+=arc;return segment;});
}
export function segmentAt(segments,angle){const a=((angle+Math.PI/2)%TAU+TAU)%TAU-Math.PI/2;return segments.find(s=>a>=s.start&&a<s.end)??segments.at(-1);}
export function landingRotation(segments,id,initial=0,turns=4){const segment=segments.find(s=>s.option.id===id);if(!segment)throw new Error('Outcome is not on this wheel');const target=-Math.PI/2-segment.mid;return initial+turns*TAU+((target-initial)%TAU+TAU)%TAU;}
export function sectorPath(ctx,s,radius=WHEEL_RADIUS){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,s.start,s.end);ctx.closePath();}
export function paintGeometry(ctx,segments){ctx.fillStyle='#242426';ctx.beginPath();ctx.arc(0,0,RIM_RADIUS,0,TAU);ctx.fill();for(const s of segments){sectorPath(ctx,s);ctx.fillStyle=s.color;ctx.fill();ctx.strokeStyle='#141416';ctx.lineWidth=1.4;ctx.stroke();}ctx.beginPath();ctx.arc(0,0,374,0,TAU);ctx.strokeStyle='#424245';ctx.lineWidth=2;ctx.stroke();}
export function paintLabels(ctx,segments,rotation){
 for(const s of segments){
  // Very large wheels, like the reference's power wheel: tiny radial names instead of blank slices.
  if(s.arc<.07){if(segments.length>100&&s.arc>=.012){ctx.save();ctx.rotate(s.mid);ctx.translate(WHEEL_RADIUS-12,0);const size=Math.min(11,s.arc*330);ctx.font=`600 ${size}px "Segoe UI", sans-serif`;ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(s.option.name,0,0,200);ctx.restore();}continue;}ctx.save();ctx.rotate(s.mid);ctx.translate(252,0);if(Math.cos(s.mid+rotation)<0)ctx.rotate(Math.PI);
  const font=s.arc>.25?25:s.arc>.12?20:15;ctx.font=`700 ${font}px "Segoe UI", sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  const words=s.option.name.split(' '),lines=[];let line='';for(const word of words){if(line&&ctx.measureText(line+' '+word).width>190){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);
  const count=s.arc>.19?Math.min(3,lines.length):1,visible=lines.slice(0,count);if(lines.length>count)visible[count-1]=visible[count-1].slice(0,17)+'…';
  ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#0009';ctx.fillStyle='#fff';visible.forEach((text,i)=>{const y=(i-(count-1)/2)*font*1.12;ctx.strokeText(text,0,y,196);ctx.fillText(text,0,y,196);});ctx.restore();
 }
}
