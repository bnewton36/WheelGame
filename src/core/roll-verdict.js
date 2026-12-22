// What a result means for the character: -2 awful, -1 bad, 0 neutral, 1 good, 2 great.
// Rarity is deliberately not an input. A 1% roll can be useless and a common one can be great; rarity only
// makes a reaction louder once the verdict is known. Read-only: reactions, commentary and sound use it, rolls never do.

export const TONE_NAMES={'-2':'awful','-1':'bad',0:'neutral',1:'good',2:'great'};
export const toneOf=verdict=>verdict<0?'bad':verdict>0?'good':'neutral';

const list=(value,...ids)=>Object.fromEntries(ids.map(id=>[id,value]));
const BAND={abysmal:-2,low:-1,average:0,high:1,peak:2,beyond:2};
const ALL_BAD=(awful=[],good={})=>({'*':-1,...list(-2,...awful),...good});
/** wheel id → option id → verdict. '*' covers the rest of that wheel; anything unlisted is neutral. */
export const VERDICTS={
 'subrace':{...list(1,'throwback'),...list(2,'primordial'),...list(-1,'diluted')},
 'kingdom':{},'age':{},'age-span':{},
 'height':{short:-1,average:0,tall:1,towering:1,colossal:2},
 'background':{...list(1,'scholar','noble','prophecy'),...list(-1,'curse-born','orphan','street')},
 'backstory':{...list(1,'scholar','noble','prophecy','secret-heir','prodigy','reincarnated'),...list(2,'forgotten-god'),...list(-1,'street','orphan','curse-born','fallen-noble','prison'),...list(-2,'failed-hero')},
 'aptitude':{steady:-1,gifted:0,prodigy:1,singularity:2},
 'training':{wanderer:-1,disciple:0,veteran:1,master:2},
 'catalyst':{},'equipment':{'rift-crown':1},
 'endurance':BAND,'agility':BAND,'reflexes':BAND,'iq':BAND,'battle-iq':BAND,'wisdom':BAND,'mental-resistance':BAND,'strength':BAND,'speed':BAND,'fighting-skill':BAND,
 'intellect':{rock:-2,abysmal:-2,low:-1,average:0,high:1,'*':2},
 'might':{weak:-2,ordinary:-1,'above-average':0,moon:2,planetary:2,star:2,'solar-system':2,galaxy:2,multiversal:2,hyperversal:2,boundless:2,'*':1},
 'velocity':{slow:-2,normal:-1,athletic:0,subsonic:1,transonic:1,supersonic:1,'*':2},
 'personality':{'lazy-genius':0},'alignment':{},
 'social-status':{outcast:-2,fugitive:-1,commoner:0,merchant:0,gentry:1,royal:2,'temple-ward':0},
 'occupation':{unemployed:-2,ruler:2,knight:1},
 'motivation':{'no-idea':-1},
 'fighting-style':{},'weapon':{rusty:-2,godly:2},
 'unarmed-weapon':{improvised:-1,'whole-body':1},
 'weapon-mastery':{novice:-1,trained:0,expert:1,master:2,'one-with-blade':2},
 'combat-experience':{none:-2,street:-1,skirmish:0,war:1,massacre:1,legend:2},
 'passive':{'iron-stomach':0,'night-vision':0,'immortal-body':2,'*':1},
 'gift-eligibility':{yes:1,no:-1},
 'gift-count':{one:0,two:1,three:1,four:2,five:2},
 'power-level':{nonexistent:-2,faint:-2,human:-1,building:0,city:0,island:1,country:1,continent:1,'*':2},
 'power-mastery':{none:-2,unstable:-1,shaky:-1,competent:0,precise:1,masterful:2,perfect:2},
 'ultimate':{fizzle:-2,'world-ender':2,'domain-will':2,'*':1},
 'weakness':ALL_BAD(['glass-jaw','brittle','effort'],{'soft-spot':0,challenge:0}),
 'fatal-flaw':ALL_BAD(['cowardice']),
 'fear':{nothing:1,reflection:-1,spiders:-1,'*':0},
 'curse':ALL_BAD(['short-life','unlucky'],{undying:1}),
 'power-drawback':ALL_BAD(['life-force'],{'no-drawback':2}),
 'transformation-limit':ALL_BAD(['lifespan'],{mastered:2}),
 'fruit':{fruitless:-1,'mythical-zoan':2,'*':1},
 'grimoire':{'four-leaf':1,'five-leaf':2},
 'magic-attribute':{'anti-magic':1},'convergence':{native:0,'*':1},'universe':{},'identity':{}
};
const GIFT_TIERS={common:0,uncommon:1,rare:1,epic:2,mythic:2};
/** Exact heights (inches): under 4′7″ is a disaster, under 5′4″ hurts, six feet is respectable, ten is a giant. */
const heightVerdict=cm=>{const inches=Math.round(cm/2.54);return inches<55?-2:inches<64?-1:inches<72?0:inches<120?1:2;};

/**
 * @param wheel the wheel that was rolled, with its eligible options
 * @param option the result
 * @param score optional function: an option's combat value, used only for wheels without authored verdicts
 */
export function rollVerdict(wheel,option,{score=()=>0}={}){
 if(wheel.pinned)return 0;
 // Transformations: succeeding is great, failing hurts, and failing a likely one hurts more.
 if(wheel.form){
  if(option.id===wheel.form.id)return 2;
  return (wheel.form.chance??0)>=50?-2:-1;
 }
 if(wheel.gift)return GIFT_TIERS[option.tier]??1;
 if(['stature','every-height'].includes(wheel.id)&&option.range)return heightVerdict(option.range[0]);
 const authored=VERDICTS[wheel.id];if(authored)return authored[option.id]??authored['*']??0;
 // Everything else (disciplines, new content): the weakest pick is only bad when it gives next to nothing.
 const scores=wheel.options.map(score),best=Math.max(...scores),worst=Math.min(...scores),own=score(option);
 if(own<0)return -1;
 if(best-worst<3)return 0;
 return own===worst&&own<=best*.35?-1:own===best?1:0;
}
