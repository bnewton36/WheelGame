// Authoring source for public/commentary/lines.json. Run: node scripts/content/author-commentary.mjs
// Priority: 90+ always spoken · 70–89 notable · 40–69 specific · under 40 filler.
import {writeFile} from 'node:fs/promises';
import * as bank from './roast-lines.mjs';
import {VERDICTS} from '../../src/core/roll-verdict.js';
const m=(metric,op,value)=>({metric,op,value}),all=(...r)=>({all:r}),any=(...r)=>({any:r}),not=r=>({not:r});
const wheel=id=>m('wheelId','eq',id),cat=id=>m('wheelCategory','eq',id),opt=id=>m('optionId','eq',id),tag=t=>m('tags','includes',t);
// Wheels replaced in rulesets 8 to 10: a line about the old wheel also fires on the new ones.
const NEWER={height:['stature','every-height'],background:['backstory'],iq:['intellect'],speed:['velocity'],strength:['might']};
// Option ids for every inch between two heights, given in inches.
const inches=(from,to)=>Array.from({length:to-from+1},(_,i)=>`ft-${Math.floor((from+i)/12)}-${(from+i)%12}`);
const grp=id=>m('wheelGroup','eq',id),inWheel=(id,...opts)=>all(NEWER[id]?m('wheelId','in',[id,...NEWER[id]]):wheel(id),m('optionId','in',opts));
// Whether a result is worth having (src/core/roll-verdict.js). Rarity alone is never praise or blame.
const helps=m('verdict','gte',1),plainResult=m('verdict','eq',0);
const notBad=m('bad','eq',0),common=m('rarity','eq','common'),ordinary=all(common,notBad);
const L=(id,mood,priority,text,when,weight)=>({id,text,mood,priority,when,...(weight?{weight}:{})});
const lines=[
 // Universe
 L('universe-peak','hype',25,'Peak. We are in {result}.',wheel('universe')),
 L('universe-okay','deadpan',15,'{result}. Okay, I can work with this.',wheel('universe')),
 L('universe-db','hype',45,'Dragon Ball? Bro is about to scream for three episodes.',all(wheel('universe'),opt('db'))),
 L('universe-op','wholesome',45,'One Piece. Pack snacks, this journey is gonna be long.',all(wheel('universe'),opt('op'))),
 L('universe-ds','hype',45,'Demon Slayer. Breathing exercises start now.',all(wheel('universe'),opt('ds'))),
 L('universe-jjk','ominous',45,'Jujutsu Kaisen. Life expectancy just dropped.',all(wheel('universe'),opt('jjk'))),
 L('universe-hxh','deadpan',45,'Hunter × Hunter. Hope we finish before the hiatus.',all(wheel('universe'),opt('hxh'))),
 L('universe-naruto','hype',45,'Naruto. Somebody is about to talk their enemy into being friends.',all(wheel('universe'),opt('naruto'))),
 L('universe-bleach','smug',45,'Bleach. Drip check passed before the fight even starts.',all(wheel('universe'),opt('bleach'))),
 L('universe-fantasy','wholesome',45,'Mythic Realms. Somebody is getting a tavern quest.',all(wheel('universe'),opt('fantasy'))),
 L('universe-rift','shock',60,'Riftborn?? The wheel said "make up your own anime".',all(wheel('universe'),opt('rift'))),
 // Race and lineage
 L('race-human','deadpan',22,'Human. Lil guy, don\'t get stepped on.',all(wheel('identity'),tag('human'),common)),
 L('race-rare','shock',72,'{result} at {chance}?! Perfect race, no notes.',all(wheel('identity'),m('probability','lte',.03))),
 L('race-uncommon','smug',40,'{result}. Not your everyday origin.',all(wheel('identity'),m('rare','eq',1),m('probability','gt',.03))),
 L('race-legendary','shock',92,'{result}. The wheel is glazing us right now.',all(wheel('identity'),m('rarity','in',['legendary','mythic']))),
 L('race-strong-start','hype',62,'Starting as {result}? That is a head start and a half.',all(wheel('identity'),m('powerfulOrigin','eq',1))),
 L('race-saiyan','hype',58,'Saiyan blood. Nap time is now training time.',all(wheel('identity'),tag('saiyan'))),
 L('race-hollow','ominous',58,'A hollow. Mask on, morals optional.',all(wheel('identity'),any(tag('hollow'),tag('arrancar')))),
 L('race-uchiha','ominous',58,'Uchiha. Trauma arc loading…',all(wheel('identity'),tag('uchiha'))),
 L('race-elf','smug',55,'An elf. They are going to outlive the entire cast.',all(wheel('identity'),any(tag('elf'),tag('wood-elf'),tag('dark-elf')))),
 L('race-slime','smug',58,'{result}. Don\'t laugh, slimes always end up broken.',all(wheel('identity'),tag('slime'))),
 L('race-giant','deadpan',55,'A giant. Doorways are about to be a recurring problem.',all(wheel('identity'),any(tag('giant'),tag('ancient-giant')))),
 L('race-goblin','deadpan',55,'{result}. Humble beginnings. Very humble.',all(wheel('identity'),any(tag('goblin'),tag('halfling')))),
 L('race-vampire','ominous',58,'Vampire. The sun is officially the final boss.',all(wheel('identity'),tag('vampire'))),
 L('race-demon','ominous',58,'{result}. HR is going to have questions.',all(wheel('identity'),any(tag('demon'),tag('devil'),tag('etherious')))),
 L('race-dragon','hype',58,'Dragon blood? Ayo, we are cooking.',all(wheel('identity'),any(tag('dragonborn'),tag('dragon'),tag('dragon-slayer')))),
 L('race-generic','deadpan',18,'{result}. Interesting starting point.',wheel('identity')),
 // Crossovers
 L('crossover','shock',89,'A crossover?! Two power systems, zero instruction manual.',all(wheel('convergence'),tag('crossover'))),
 L('native','deadpan',15,'Staying in our own universe. Respectable.',all(wheel('convergence'),not(tag('crossover')))),
 // Aptitude
 L('apt-singularity','shock',95,'SINGULARITY?? Bro was born with the cheat codes.',opt('singularity')),
 L('apt-prodigy','hype',72,'Prodigy. Everyone else at the academy is cooked.',opt('prodigy')),
 L('apt-gifted','hype',35,'Gifted. Eyyy, nice.',opt('gifted')),
 L('apt-steady','wholesome',30,'Steady spirit. The "hard work beats talent" arc begins.',opt('steady')),
 // Training
 L('train-master','hype',72,'Trained by an otherworld master. SEE, I told y\'all.',opt('master')),
 L('train-veteran','hype',45,'Battlefield veteran. Ayo, they are actually tough.',opt('veteran')),
 L('train-disciple','wholesome',35,'Temple disciple. Meditation arc, but make it useful.',opt('disciple')),
 L('train-wanderer','deadpan',35,'Wandering apprentice. Learned everything from a guy on the road.',opt('wanderer')),
 L('train-wasted','contradiction',82,'Singularity talent… trained by a random guy on the road. Tragic.',all(opt('wanderer'),m('previousResults','includes','singularity'))),
 L('should-be-warrior','contradiction',76,'Bro should have been a warrior.',all(m('skill','gte',75),m('power','lt',50),m('wheelCategory','in',['training','aptitude','catalyst','equipment']))),
 // Catalysts
 L('cat-devil','ominous',66,'A devil pact. Did we read the fine print? No? Cool.',opt('devil-pact')),
 L('cat-beast','shock',76,'Tailed-beast seal. Bro has a roommate now.',opt('beast-seal')),
 L('cat-resolve','wholesome',25,'Unbroken resolve. Main character energy.',opt('resolve')),
 L('cat-moon','smug',40,'Moonlit awakening. Aesthetic AND useful.',opt('moon')),
 L('cat-ritual','wholesome',45,'Divine mentorship. Someone upstairs is invested in this character.',opt('ritual')),
 L('cat-soul','wholesome',45,'Soul reconciliation. Therapy, but with magic.',opt('soul-trial')),
 L('cat-sage','deadpan',45,'Sage training. Sitting very still, very aggressively.',opt('sage-mentor')),
 L('cat-spirit','smug',45,'A spirit contract. Signing deals with ghosts, as you do.',opt('spirit-bond')),
 // Abilities
 L('ability-rare','hype',70,'{result}?! Hollup, that is actually great.',all(cat('ability'),m('rare','eq',1),helps)),
 L('ability-solid','deadpan',15,'{result}. Not flashy, but solid.',all(cat('ability'),ordinary)),
 L('ability-moveset','hype',15,'{result}. The moveset is coming together.',all(cat('ability'),ordinary)),
 L('ability-kaioken','contradiction',55,'Kaioken. More power, less durability. Classic trade.',opt('kaioken')),
 L('ability-teleport','smug',55,'Instant Transmission. Bro can teleport, lmao.',opt('instant-transmission')),
 L('ability-specialist','shock',72,'Specialization. The rarest Nen type. How?!',opt('specialization')),
 L('ability-bad','roast',50,'{result}. That is… a choice the wheel made.',all(cat('ability'),m('bad','eq',1))),
 L('ability-three-systems','contradiction',70,'Three power systems in one body. Somebody stop this build.',all(m('systems','gte',3),cat('ability'))),
 // Equipment
 L('gear-crown','shock',82,'The Crown of the Rift. The fit is giving royalty.',opt('rift-crown')),
 L('gear-generic','deadpan',20,'{result}. Every legend needs gear.',all(wheel('equipment'),common)),
 L('gear-blade','smug',30,'A wayfarer blade. Simple. Sharp. Effective.',opt('wanderer-blade')),
 // Awakenings
 L('awaken','hype',86,'{result} UNLOCKED. You are already at cosmic level, man.',m('awakened','eq',1)),
 L('awaken-rare','shock',95,'{result} at {chance}?! That is too broken.',all(m('awakened','eq',1),m('probability','lte',.01))),
 L('awaken-miss','roast',40,'Dormant. The transformation said "maybe next season".',m('miss','eq',1)),
 L('awaken-miss-again','roast',80,'Another dormant roll. Are y\'all cooked?',all(m('miss','eq',1),m('priorMisses','gte',2))),
 // Profile (ruleset 2): origin details
 L('subrace-primordial','shock',85,'Primordial strain?! The original model, no patches.',inWheel('subrace','primordial')),
 L('subrace-mutated','smug',50,'Mutated strain. Something went sideways in the bloodline, and it works.',inWheel('subrace','mutated')),
 L('kingdom-hidden','shock',74,'A hidden realm. Not even the map knows where they are from.',inWheel('kingdom','hidden-realm')),
 L('kingdom-exile','ominous',50,'A fallen kingdom. Revenge arc pre-installed.',inWheel('kingdom','exile')),
 L('kingdom-generic','wholesome',18,'{result}. Home sweet home.',wheel('kingdom')),
 L('age-ancient','shock',72,'{result}? Bro has watched empires rise and fall.',inWheel('age','ancient')),
 L('age-elder','smug',40,'An elder. Retired-master energy.',inWheel('age','elder')),
 L('age-young','deadpan',22,'Young adult. Plot armour still under warranty.',inWheel('age','young')),
 L('height-colossal','shock',70,'Colossal. Doorways were never an option.',inWheel('height','colossal')),
 L('height-short','smug',30,'Short. Underestimated, which is the whole point.',inWheel('height','short')),
 L('bg-prophecy','shock',80,'Child of prophecy. The script was written before they were born.',inWheel('background','prophecy')),
 L('bg-experiment','ominous',60,'Escaped experiment. Lab coats are going to be a recurring trauma.',inWheel('background','experiment')),
 L('bg-orphan','deadpan',48,'Orphaned young. Of course. Every protagonist is.',inWheel('background','orphan')),
 L('bg-noble','smug',40,'Noble house. Silver spoon, golden sword.',inWheel('background','noble')),
 L('bg-curse','ominous',66,'Born under a curse. The wheel chose violence on day one.',inWheel('background','curse-born')),
 // Attributes
 L('attr-beyond','shock',82,'{result}?! That is off the charts.',all(grp('attribute'),opt('beyond'))),
 L('attr-peak','hype',52,'{result}. Okay, that is elite.',all(grp('attribute'),opt('peak'))),
 L('attr-abysmal','roast',46,'{result}. That stat is cooked.',all(grp('attribute'),opt('abysmal'))),
 L('attr-average','deadpan',12,'{result}. Perfectly, aggressively average.',all(grp('attribute'),opt('average'))),
 L('zero-battle-iq-power','contradiction',94,'All that power just to have zero battle IQ.',all(inWheel('battle-iq','abysmal'),m('power','gte',50)),40),
 L('zero-battle-iq','roast',72,'Zero battle IQ. Bro is going to fight a wall and lose.',inWheel('battle-iq','abysmal')),
 L('battle-genius','hype',78,'Sees ten moves ahead. The enemy already lost and does not know it.',inWheel('battle-iq','beyond')),
 L('generational-both','contradiction',90,'Generational talent with generational stupidity.',all(inWheel('iq','abysmal'),m('potential','gte',65))),
 L('scholar-dim','roast',84,'Raised by scholars and still rolled {result}. The family is devastated.',all(inWheel('iq','abysmal'),tag('scholarly'))),
 L('iq-room','roast',60,'Room temperature IQ. The lights are on, nobody is home.',inWheel('iq','abysmal')),
 L('iq-genius','hype',60,'{result}. Bro is doing calculus mid-fight.',inWheel('iq','peak','beyond')),
 L('mind-unbreakable','aura',74,'Unbreakable mind. Mind games will not work on this one.',inWheel('mental-resistance','beyond')),
 L('wisdom-ancient','aura',74,'Ancient wisdom. Speaks only in proverbs now.',inWheel('wisdom','beyond')),
 L('agility-untouchable','hype',74,'Untouchable. Good luck landing a single hit.',inWheel('agility','beyond')),
 // Ruleset 8 spectrums
 L('height-tiny','smug',58,'{result}. Fun-sized. The ankles of the enemy are in danger.',inWheel('height',...inches(47,54))),
 L('height-short-exact','smug',30,'{result}. Underestimated, which is the whole point.',inWheel('height',...inches(55,63))),
 L('height-511','roast',60,'5′11″. The wheel could not give them one more inch.',inWheel('height','ft-5-11')),
 L('height-hoop','hype',45,'{result}. Somebody get this one a basketball.',inWheel('height',...inches(81,108))),
 L('height-giant','shock',72,'{result}?! Doorways were never an option.',inWheel('height',...inches(109,239))),
 L('height-20ft','shock',90,'TWENTY FEET TALL?! That is not a character, that is a building.',inWheel('height','ft-20-0')),
 L('bg-reincarnated','smug',62,'Reincarnated. Truck-kun strikes again.',inWheel('background','reincarnated')),
 L('bg-failed-hero','roast',62,'A failed chosen one. The prophecy issued a correction.',inWheel('background','failed-hero')),
 L('bg-beasts','deadpan',52,'Raised by beasts. Zero manners, elite instincts.',inWheel('background','beasts')),
 L('bg-amnesia','ominous',56,'No memory at all. The plot twist is already loading.',inWheel('background','amnesia')),
 L('bg-forgotten-god','shock',70,'Raised by a forgotten god. Parent-teacher night was wild.',inWheel('background','forgotten-god')),
 L('bg-villain','ominous',58,'Child of a villain. Redemption arc or sequel, pick one.',inWheel('background','villain-child')),
 L('iq-rock','roast',88,'Dumb as a rock. The rock has asked not to be compared.',inWheel('iq','rock')),
 L('iq-planetary','hype',70,'{result}. Chess against the whole planet, and winning.',inWheel('iq','superhuman','planetary','universal')),
 L('iq-outerversal','shock',88,'OUTERVERSAL IQ?! Bro is reading the script we are in.',inWheel('iq','outerversal')),
 L('iq-omniscient','shock',94,'OMNISCIENT. They already know what the next wheel lands on.',inWheel('iq','omniscient')),
 L('might-human','deadpan',34,'{result} strength. Can open most jars.',inWheel('strength','above-average')),
 L('might-street','hype',44,'{result}. The whole block just got quiet.',inWheel('strength','street','wall')),
 L('might-building','hype',52,'{result}. The insurance company has left the chat.',inWheel('strength','building','city')),
 L('might-land','hype',62,'{result}. Somebody has to redraw the map now.',inWheel('strength','mountain','island','country','continent')),
 L('might-moon','hype',74,'{result}. The tides are about to get weird.',inWheel('strength','moon')),
 L('might-planet','shock',78,'{result}?! Please do not sneeze near the planet.',inWheel('strength','planetary','star')),
 L('might-cosmic','shock',84,'{result}. Astronomers are filing complaints.',inWheel('strength','solar-system','galaxy')),
 L('might-versal','shock',90,'{result}. One punch, every timeline felt it.',inWheel('strength','multiversal','hyperversal')),
 L('might-boundless','shock',94,'BOUNDLESS STRENGTH. There is nothing left to lift.',inWheel('strength','boundless')),
 L('speed-slow','roast',64,'Slow. The final boss will be waiting a while.',inWheel('speed','slow')),
 L('speed-normal','deadpan',34,'Normal speed. Running late like the rest of us.',inWheel('speed','normal')),
 L('speed-sonic','hype',48,'{result}. You hear them after they leave.',inWheel('speed','transonic','supersonic')),
 L('speed-light','hype',72,'{result}?! Physics would like a word.',inWheel('speed','relativistic','light','ftl')),
 L('speed-infinite','shock',86,'{result}. The race ended before it started.',inWheel('speed','infinite','immeasurable')),
 L('speed-omnipresent','shock',90,'Omnipresent. They are behind you. And in front of you.',inWheel('speed','omnipresent')),
 L('speed-boundless','shock',94,'BOUNDLESS SPEED. Distance has been cancelled.',inWheel('speed','boundless')),
 // Identity
 L('pers-hothead','roast',40,'Hot-headed. Thinks first, never.',inWheel('personality','hothead')),
 L('pers-lazy','smug',55,'Lazy genius. Could solve it, will not.',inWheel('personality','lazy-genius')),
 L('pers-unhinged','ominous',60,'Unhinged. Ah. So that is the vibe.',inWheel('personality','unhinged')),
 L('pers-kind','wholesome',40,'Kind-hearted. Protect them at all costs.',inWheel('personality','kind')),
 L('pers-arrogant','smug',40,'Arrogant. Main villain of their own friend group.',inWheel('personality','arrogant')),
 L('align-contradiction','contradiction',84,'{previous} AND {result}? Make it make sense.',all(wheel('alignment'),tag('align-evil'),m('tags','intersects',['kind-hearted','cheerful']))),
 L('align-chaotic-evil','ominous',62,'Chaotic evil. We are not the good guys, are we?',inWheel('alignment','chaotic-evil')),
 L('align-lawful-good','wholesome',26,'Lawful good. Hero licence approved.',inWheel('alignment','lawful-good')),
 L('status-royal','shock',72,'Royal blood. The crown is literally theirs.',inWheel('social-status','royal')),
 L('status-fugitive','ominous',50,'Wanted fugitive. There is a bounty with their face on it.',inWheel('social-status','fugitive')),
 L('job-ruler','shock',78,'A ruler. They run a whole kingdom now.',inWheel('occupation','ruler')),
 L('job-unemployed','roast',62,'Unemployed. All that destiny, no job.',inWheel('occupation','unemployed')),
 L('job-assassin','ominous',55,'An assassin. Sleep with one eye open.',inWheel('occupation','assassin')),
 L('motive-none','roast',62,'Motivation: honestly, no idea. Same, bro.',inWheel('motivation','no-idea')),
 L('motive-domination','ominous',60,'Rule the world. Normal Tuesday ambitions.',inWheel('motivation','domination')),
 L('motive-revenge-orphan','ominous',70,'An orphan who wants revenge. We know exactly how this goes.',all(inWheel('motivation','revenge'),tag('orphan'))),
 // Combat and abilities
 L('style-berserker','hype',48,'A berserker. Subtlety has left the chat.',inWheel('fighting-style','berserker')),
 L('style-improviser','smug',62,'Fights with whatever is nearby. A chair is a weapon now.',inWheel('fighting-style','improviser')),
 L('weapon-godly','shock',92,'A godly weapon?! The wheel just handed them a cheat code.',inWheel('weapon','godly')),
 L('weapon-rusty','roast',62,'A rusty hand-me-down. Held together by hope and tetanus.',inWheel('weapon','rusty')),
 L('mastery-godly-novice','contradiction',88,'Godly weapon, novice skills. Tragic.',all(inWheel('weapon-mastery','novice'),m('previousResults','includes','godly'))),
 L('mastery-one','aura',80,'One with the weapon. It is basically a limb now.',inWheel('weapon-mastery','one-with-blade')),
 L('exp-legend','aura',80,'A hundred-battle legend. The résumé speaks for itself.',inWheel('combat-experience','legend')),
 L('exp-none','roast',45,'Never been in a real fight. First day on the job.',inWheel('combat-experience','none')),
 L('passive-fool','contradiction',86,'Room temperature IQ and luck of the fool. The universe protects its own.',all(inWheel('passive','fool-luck'),tag('dim'))),
 L('becoming-problem','ominous',78,'This character is actually becoming a problem.',all(m('combat','gte',62),m('wheelGroup','in',['combat','ability']),notBad)),
 L('ultimate-fizzle','roast',72,'The ultimate move… fizzles out. Peak comedy.',inWheel('ultimate','fizzle')),
 L('ultimate-world','shock',92,'A world-ending technique. Somebody call the authorities.',inWheel('ultimate','world-ender')),
 // Limitations
 L('cooking-weakness','contradiction',80,'Bro was cooking until that weakness.',all(wheel('weakness'),m('combat','gte',55),m('combatGain','lt',0))),
 L('weakness-directions','roast',62,'Terrible sense of direction. The journey is going to take three times as long.',inWheel('weakness','directions')),
 L('weakness-generic','deadpan',20,'{result}. Every legend needs one.',wheel('weakness')),
 L('downfall','roast',86,'The downfall needs to be studied.',all(grp('limitation'),m('badStreak','gte',2))),
 L('flaw-pride-arrogant','smug',70,'Arrogant with a fatal flaw of pride. Character arc writes itself.',all(inWheel('fatal-flaw','pride'),tag('arrogant'))),
 L('flaw-generic','ominous',22,'Fatal flaw: {result}. That will come back to haunt them.',wheel('fatal-flaw')),
 L('fear-nothing','aura',62,'Fears absolutely nothing. Built different.',inWheel('fear','nothing')),
 L('fear-spiders','deadpan',40,'Afraid of spiders. Valid, honestly.',inWheel('fear','spiders')),
 L('fear-reflection','ominous',56,'Afraid of their own reflection. That is deep.',inWheel('fear','reflection')),
 L('curse-undying','ominous',86,'Curse of the undying. Forever is a long time.',inWheel('curse','undying')),
 L('curse-generic','ominous',34,'Cursed. Of course they are cursed.',wheel('curse')),
 L('drawback-none','shock',76,'No drawback, somehow. That should be illegal.',inWheel('power-drawback','no-drawback')),
 L('form-mastered','aura',76,'Fully mastered transformation. No limits, no excuses.',inWheel('transformation-limit','mastered')),
 L('fraudulent','roast',91,'This might be the most fraudulent character we have created.',all(m('complete','eq',1),m('rareCount','gte',5),m('combat','lt',50))),
 // Whole-build moments
 L('final-boss','ominous',88,'We might have accidentally created the final boss.',all(m('combat','gte',80),m('tags','intersects',['demon','devil','hollow','arrancar','curse','cursed-energy','devil-pact','demon-art','vampire','lich','etherious','homunculus','disaster']))),
 L('raid-boss','shock',92,'Combat {combat}. This is not a protagonist anymore, it is a raid boss.',m('crossed90','eq',1)),
 L('strong-character','hype',80,'Combat {combat}. Ngl, this {race} is a strong character.',m('crossed80','eq',1)),
 L('glass-cannon','contradiction',75,'All {topStat}, no durability. Glass cannon speedrun.',m('glassCannon','eq',1)),
 L('power-no-control','contradiction',78,'Power through the roof, control in the basement. This will not end well.',m('newContradiction','eq',1)),
 L('strategist','smug',70,'High skill, high control. Now I know why they are the strategist.',m('strategic','eq',1)),
 L('comeback','comeback',82,'From {callback} to this? Comeback arc confirmed.',m('recovery','eq',1)),
 L('rare-streak','shock',80,'{streak} rare rolls in a row. The wheel is rigged… in our favour.',m('rareStreak','eq',2)),
 L('rare-streak-3','shock',93,'{streak} rare rolls straight. Somebody check the wheel for hacks.',m('rareStreak','gte',3)),
 L('bad-one','roast',40,'{result}. Oof. Bottom of the wheel.',all(m('bad','eq',1),m('badStreak','eq',1))),
 L('bad-two','roast',70,'Two bad rolls in a row. Character development, surely.',m('badStreak','eq',2)),
 L('bad-three','roast',88,'{badStreak} bad rolls straight. The wheel has a personal grudge.',m('badStreak','gte',3)),
 L('legendary','shock',85,'{chance} odds. The wheel actually blessed us.',all(m('rarity','eq','legendary'),helps)),
 L('mythic','shock',96,'{result}: {chance}. Nobody is going to believe this clip.',all(m('rarity','eq','mythic'),helps)),
 L('synergy','smug',72,'Hold up, these powers actually combo. Big brain build.',m('newSynergy','eq',1)),
 L('aura','aura',70,'Willpower maxed. The aura is aura-ing.',m('newAura','eq',1)),
 L('low-stat','roast',45,'{lowStat} is still at rock bottom. Let us not talk about it.',all(m('lowValue','lte',15),m('rolls','gte',6))),
 L('top-stat','hype',35,'{topStat} is already absurd. Leave some for the rest of us.',all(m('topValue','gte',85),notBad)),
 L('rare-generic','hype',55,'{result} at {chance}. Now that is what I am talking about.',all(m('rare','eq',1),helps)),
 L('rare-but-bad','contradiction',74,'Rolled a {chance} outcome and it is… worse. Incredible.',all(m('rare','eq',1),m('bad','eq',1))),
 // Filler for ordinary rolls
 ...[['nice','hype','Eyyy, nice.'],['i-see-it','smug','Okay, okay. I see it.'],['next','deadpan','No complaints. Next wheel.'],['building','wholesome','The build is building.'],['allow-it','deadpan','Hmm. We will allow it.'],
  ['tracks','deadpan','That tracks.'],['respectable','wholesome','Respectable roll.'],['could-be-worse','deadpan','Could be worse. Could be way better.'],['lowkey','hype','Lowkey fire.'],['noted','smug','Writing that one down.'],
  ['take-it','wholesome','I\'ll take it.'],['vibes','deadpan','Not peak, not mid. Just vibes.'],['cooking','hype','The wheel is cooking something.'],['fine','deadpan','{result}. Fine. Totally fine.'],['plot','smug','{result}. That is going to matter later, trust.'],
  ['chat','hype','Chat, we are so back.'],['main-character','wholesome','Small step for the main character.'],['canon','smug','{result}? Canon now. No take-backs.']]
  .map(([id,mood,text])=>L('filler-'+id,mood,12,text,all(['nice','lowkey','chat','cooking','respectable','take-it'].includes(id)?helps:['could-be-worse','vibes','tracks','next','allow-it','fine'].includes(id)?plainResult:notBad,m('pinned','eq',0))))
];
// ── Life journey (docs/systems/JOURNEY.md). Rules read the journey context from src/core/life-context.js. ─────────
// Journey lines outrank the generic fillers (priority 12), so creation-style filler only fills gaps.
const jw=id=>m('journeyWheel','eq',id),jo=(id,...opts)=>all(jw(id),m('optionId','in',opts)),path=id=>m('storyPath','includes',id);
const deed=id=>jo('action',id),early=m('actions','lte',3),lots=m('actions','gte',10);
const good=m('tone','eq','good'),badTone=m('tone','eq','bad'),chaos=m('tone','eq','chaos');
lines.push(
 // Title
 L('title-any','hype',30,'{result}. Hollup, that actually fits.',jw('title')),
 L('title-again','smug',40,'New title just dropped: {result}.',all(jw('title'),m('actions','gte',1))),
 L('title-rare','shock',85,'{result} at {chance}?! The wheel is down bad for this character.',all(jw('title'),m('probability','lte',.02))),
 L('title-loser','roast',70,'Professional Loser. The wheel said what it said.',jo('title','professional-loser')),
 L('title-bread','contradiction',70,'Knight of Bread. Respectfully, what.',jo('title','bread-knight')),
 L('title-lucky-idiot','roast',72,'The Lucky Idiot. With that IQ? Accurate.',all(jo('title','lucky-idiot'),m('iq','lte',35))),
 // The main wheel
 L('deed-study','deadpan',35,'Back to the books.',deed('study')),
 L('deed-train','hype',30,'Training arc. Let\'s go.',deed('train')),
 L('deed-power','hype',35,'Learn a power? Say less.',deed('learn-power')),
 L('deed-spell','smug',35,'Inventing a spell. Absolutely nothing can go wrong.',deed('invent-spell')),
 L('deed-relationship','wholesome',40,'Romance arc?? Okay, I see you.',deed('relationship')),
 L('deed-allies','wholesome',30,'Squad up.',deed('allies')),
 L('deed-treasure','hype',35,'Treasure hunting. Please be a godly weapon.',deed('treasure')),
 L('deed-war','ominous',40,'War. With {title} on the front lines.',deed('war')),
 L('deed-prison','roast',45,'Go to prison?? Straight up, no context?',deed('prison')),
 L('deed-prison-again','roast',70,'Prison AGAIN. Bro has a loyalty card.',all(deed('prison'),m('previousResults','includes','prison'))),
 L('deed-org','smug',35,'Starting an organization. Founder era.',deed('organization')),
 L('deed-quest','hype',30,'Side quest time.',deed('quest')),
 L('deed-business','smug',35,'Entrepreneur arc. Shark Tank who?',deed('business')),
 L('deed-rank','hype',30,'Climbing the ladder.',deed('rank')),
 L('deed-explore','wholesome',30,'Touching grass, professionally.',deed('explore')),
 L('deed-buy','smug',30,'Shopping spree with {wealthTier} money.',deed('buy')),
 L('deed-teacher','deadpan',30,'Hiring a teacher. Hope they\'re real.',deed('teacher')),
 L('deed-rival','ominous',40,'A rival appears.',deed('rival')),
 L('deed-weapon','hype',30,'Weapon upgrade time.',any(deed('weapon-enhance'),deed('weapon-get'))),
 L('retire-early','shock',92,'RETIRE?? After {years} years?? Bro just got here.',all(deed('retire'),early)),
 L('retire-normal','wholesome',90,'Retiring as {title}. Respect.',all(deed('retire'),m('actions','gt',3))),
 L('retire-legend','aura',94,'Retiring a {renownTier} legend with {wealthTier} money. Peak life.',all(deed('retire'),lots,m('renown','gte',60))),
 L('retire-broke','roast',93,'Retired with {wealthTier} money. The pension plan was vibes.',all(deed('retire'),m('wealth','lte',15))),
 // Study / training (IQ lines from creation also apply: the IQ wheel is reopened)
 L('study-dumber','roast',75,'Studied so hard they got dumber. Incredible.',all(jw('study'),badTone)),
 L('study-smarter','hype',60,'{result}. The books paid off.',all(jw('study'),good)),
 L('study-same','deadpan',45,'All that studying for the same brain.',all(jw('study'),m('tone','eq','neutral'))),
 L('train-break','hype',70,'BREAKTHROUGH. {result}!',jo('train-gains','breakthrough')),
 L('train-solid','wholesome',40,'Solid gains. Consistency wins.',jo('train-gains','solid')),
 L('train-plateau','deadpan',45,'Plateau. Gym rats know the pain.',jo('train-gains','plateau')),
 L('train-injury','roast',60,'Injured in training. Skipped warmups, I guarantee it.',jo('train-gains','injury')),
 L('train-nap','roast',75,'Skipped training for a nap. Honestly relatable.',jo('train-focus','slack')),
 L('life-awaken','aura',95,'{result}?! THEY AWAKENED.',all(m('awakened','eq',1))),
 L('master','hype',60,'A master noticed them. Training montage incoming.',jo('train-gains','master-appears')),
 // Powers and spells
 L('power-any','hype',40,'{result}. Bro can do even more now.',jw('learn-power')),
 L('power-rare','shock',85,'{result} at {chance}?? That\'s too broken.',all(jw('learn-power'),m('probability','lte',.08))),
 L('spell-any','smug',40,'{result}. Patent pending.',jw('invent-spell')),
 L('spell-backfire','roast',75,'It backfired. {spell} was a mistake.',jo('spell-test','backfire')),
 L('spell-forbidden','ominous',70,'Forbidden magic. Now the council has notes.',jo('spell-test','forbidden')),
 L('spell-signature','hype',65,'{spell} is the signature move now. Iconic.',jo('spell-test','signature')),
 // Weapons
 L('weapon-godly-path','shock',90,'A godly weapon?! AYOO BET.',any(jo('treasure','godly'),jo('weapon-forge','awakened'),all(jw('weapon-acquire'),m('optionId','eq','godly')))),
 L('godly-weapon','shock',95,'{result}. Shi, that\'s too broken.',jw('godly-weapon')),
 L('godly-null','shock',98,'NULLBRAND. Erases abilities. Game over for everyone else.',jo('godly-weapon','nullbrand')),
 L('weapon-shattered','roast',70,'Shattered. That weapon had a family.',jo('weapon-forge','shattered')),
 L('weapon-stolen','contradiction',70,'Someone STOLE it. Now it\'s personal.',jo('weapon-forge','stolen')),
 L('weapon-cursed','ominous',70,'A cursed upgrade. It\'s hungry now.',jo('weapon-forge','cursed')),
 L('life-weapon-rusty','roast',70,'A rusty weapon. Tetanus build.',all(jw('weapon-acquire'),m('optionId','eq','rusty'))),
 // Relationships: the arc builds on itself
 L('partner-race','wholesome',45,'{result}? Perfect race (no bias).',jw('partner-race')),
 L('partner-race-rare','shock',80,'Dating a {result}?! At {chance}??',all(jw('partner-race'),m('probability','lte',.005))),
 L('rel-secret','smug',55,'A secret relationship. This can only go well.',jo('relationship','secret')),
 L('rel-love','wholesome',55,'True love. Somebody is cutting onions.',jo('relationship','true-love')),
 L('rel-disapproval','roast',55,'The family said absolutely not.',jo('relationship','disapproval')),
 L('rel-investigation','ominous',70,'Someone\'s investigating them. Oh no.',all(jo('relationship','investigation'),path('secret'))),
 L('rel-neighbor','ominous',60,'The neighbor is SUSPICIOUS. Close the curtains.',jo('relationship','neighbor')),
 L('rel-friend-hides','wholesome',60,'A trusted friend helps hide them. Real ones exist.',jo('relationship','friend-hides')),
 L('rel-letters','shock',80,'The LETTERS?? Dang, y\'all cooked.',jo('relationship','letters')),
 L('rel-letters-burned','hype',92,'HOLY W. Found the letters and burned \'em. Y\'all stay safe.',all(jo('relationship','letters-burned'),path('investigation'))),
 L('rel-letters-burned-any','hype',85,'Letters burned. Evidence? What evidence?',jo('relationship','letters-burned')),
 L('rel-families','shock',80,'The families KNOW. It\'s so over.',jo('relationship','families-find-out')),
 L('rel-confront','ominous',70,'The parents are here. Nobody move.',jo('relationship','confrontation')),
 L('rel-public','hype',60,'They went public. Hard launch.',jo('relationship','go-public')),
 L('rel-protect','wholesome',55,'They protect each other. Ugh, cute.',jo('relationship','protect')),
 L('rel-rival-love','contradiction',65,'A love triangle. The wheel watches dramas.',jo('relationship','rival-love')),
 L('rel-marriage','wholesome',90,'Married a {partner}! Wedding of the century.',jo('relationship','marriage')),
 L('rel-marriage-secret','hype',93,'From a secret affair to MARRIED. Character development.',all(jo('relationship','marriage'),path('secret'))),
 L('rel-elope','shock',90,'They ELOPED. The parents are fuming.',jo('relationship','elope')),
 L('rel-forever-secret','deadpan',88,'A love kept secret forever. The investigator never knew.',jo('relationship','forever-secret')),
 L('rel-soul','aura',96,'A SOUL BOND. Main character romance unlocked.',jo('relationship','soul-bond')),
 L('rel-power-couple','hype',90,'Power couple. Everyone else is scared.',jo('relationship','power-couple')),
 L('rel-betrayal','roast',90,'Betrayal. After all that?? After {story}??',jo('relationship','betrayal')),
 L('rel-one-sided','roast',88,'It was one-sided the whole time. Pain.',jo('relationship','one-sided')),
 L('rel-breakup','deadpan',88,'They broke up. The family won.',all(jo('relationship','breakup'),path('disapproval'))),
 L('rel-breakup-any','deadpan',85,'Broke up. Back to the main wheel, I guess.',jo('relationship','breakup')),
 L('rel-sacrifice','ominous',96,'No. Not like this. The {partner} gave everything.',jo('relationship','sacrifice')),
 // Allies
 L('ally-nobody','roast',70,'Nobody showed up. Not one person.',jo('allies','nobody')),
 L('ally-army','shock',90,'A WHOLE ARMY joined?!',jo('allies','army')),
 L('ally-beast','contradiction',60,'A talking beast. Sure. Why not.',jo('allies','beast')),
 L('ally-spy','ominous',70,'Secretly a spy. Remember this.',jo('ally-bond','spy')),
 L('ally-leaves','roast',60,'Left after one argument. Weak.',jo('ally-bond','leaves')),
 L('ally-saves','wholesome',70,'They saved your life. Keep them forever.',jo('ally-bond','saves-life')),
 // Treasure
 L('treasure-gold','hype',55,'GOLD. We are rich rich.',jo('treasure','gold')),
 L('treasure-empty','roast',65,'An empty chest. Somebody got here first.',jo('treasure','empty')),
 L('treasure-mimic','roast',75,'It was a mimic. Of course it was.',jo('treasure','mimic')),
 L('treasure-map','hype',60,'A map to a BIGGER treasure. The greed arc begins.',jo('treasure','map')),
 L('treasure-map-chain','shock',80,'Another map?? This is a scavenger hunt now.',all(jo('treasure','map'),m('previousResults','includes','map'))),
 L('treasure-cursed','ominous',65,'A cursed relic. Put it back. PUT IT BACK.',jo('treasure','cursed-relic')),
 L('treasure-dragon','shock',92,'A DRAGON EGG. Pet dragon era.',jo('treasure','dragon-egg')),
 L('treasure-crown','smug',65,'A lost crown. Royalty energy.',jo('treasure','crown')),
 // War
 L('war-side-both','contradiction',70,'Fighting for both sides. Galaxy brain.',jo('war-side','both-sides')),
 L('war-side-self','smug',65,'Fighting for themselves. Villain arc?',jo('war-side','yourself')),
 L('war-front','ominous',50,'Straight to the front lines.',jo('war','front-lines')),
 L('war-charge','hype',70,'LEADING THE CHARGE. Anime music starts.',jo('war','lead-charge')),
 L('war-ambush','roast',60,'Ambushed. Classic.',jo('war','ambushed')),
 L('war-ally-betrays','shock',92,'THE SPY. I knew it. I said remember this.',jo('war','ally-betrays')),
 L('war-partner','ominous',85,'They captured the {partner}. Now it\'s personal.',jo('war','partner-captured')),
 L('war-rescue','hype',88,'Daring rescue! The {partner} is safe!',jo('war','rescue')),
 L('war-tide','hype',65,'The tide is turning.',jo('war','turn-tide')),
 L('war-victory','hype',90,'VICTORY. War hero status.',jo('war','victory')),
 L('war-defeat','roast',85,'Defeat. The war did not go well.',jo('war','defeat')),
 L('war-desert','roast',88,'Deserted the army. Coward arc unlocked.',jo('war','desert')),
 L('war-last-stand','aura',97,'A LEGENDARY LAST STAND. Goosebumps.',jo('war','last-stand')),
 L('war-fallen','ominous',96,'Rest easy, {title}. Gone too soon.',jo('war','fallen')),
 // Prison
 L('prison-framed','deadpan',60,'Wrongly accused. The system failed us.',jo('prison-reason','framed')),
 L('prison-purpose','contradiction',75,'Got into prison ON PURPOSE. Plot armor or plan?',jo('prison-reason','on-purpose')),
 L('prison-friend','wholesome',55,'Made a friend in prison. Wholesome, honestly.',jo('prison','cellmate')),
 L('prison-plan','smug',60,'Escape plan loading…',jo('prison','plan')),
 L('prison-caught','roast',75,'Caught planning. Two more years.',jo('prison','caught')),
 L('prison-escape','hype',90,'PRISON BREAK. Absolute cinema.',jo('prison','escape')),
 L('prison-rot','roast',88,'Rotted for years. Rough.',jo('prison','rot')),
 L('prison-king','smug',92,'King of the yard. They run the prison now.',jo('prison','yard-king')),
 L('prison-pardon','smug',88,'Pardoned. Connections are everything.',jo('prison','pardoned')),
 // Organizations, quests, businesses
 L('org-cult','ominous',70,'A cult. Oh, this is going somewhere bad.',jo('org-type','cult')),
 L('org-kingdom','shock',90,'They started a KINGDOM.',jo('org-type','kingdom')),
 L('org-rival','ominous',60,'A rival organization declared war on {org}.',jo('organization','rival-org')),
 L('org-crush','hype',70,'Crushed the rival. {org} on top.',jo('organization','crush-rival')),
 L('org-legend','aura',90,'{org} is LEGENDARY now.',jo('organization','legendary')),
 L('org-nation','shock',95,'{org} became a NATION. From nothing.',jo('organization','nation')),
 L('org-disband','roast',85,'{org} disbanded. Good run, I guess.',jo('organization','disband')),
 L('quest-twist','contradiction',70,'The client LIED. Shocker.',jo('quest','twist')),
 L('quest-guide','smug',55,'A mysterious guide. Totally trustworthy.',jo('quest','guide')),
 L('quest-done','hype',85,'Quest complete: {quest}. W.',jo('quest','complete')),
 L('quest-legend','aura',92,'A LEGENDARY quest. Bards are writing songs.',jo('quest','legendary-success')),
 L('quest-fail','roast',85,'Quest failed. Refund please.',jo('quest','failed')),
 L('quest-double','shock',88,'Double-crossed! Called it at the twist.',all(jo('quest','double-cross'),path('twist'))),
 L('biz-ramen','wholesome',70,'A ramen stand. The dream.',jo('business-type','ramen')),
 L('biz-casino','smug',65,'A casino. The house always wins. Right?',jo('business-type','casino')),
 L('biz-boom','hype',65,'Business is BOOMING.',jo('business','boom')),
 L('biz-rival','roast',60,'A rival opened across the street. Petty.',jo('business','rival-shop')),
 L('biz-empire','hype',90,'From {biz} to an EMPIRE.',jo('business','empire')),
 L('biz-bankrupt','roast',88,'Bankrupt. The rival won.',all(jo('business','bankrupt'),path('rival-shop'))),
 L('biz-bankrupt-any','roast',85,'Bankrupt. Financial literacy said no.',jo('business','bankrupt')),
 // Rank, exploration, shopping, teachers
 L('rank-demoted','roast',70,'Tried to rise in rank, got demoted. Iconic.',jo('rank','demoted')),
 L('rank-framed','shock',80,'FRAMED by a jealous rival. Straight to prison.',jo('rank','framed')),
 L('rank-knighted','hype',65,'Knighted! Arise, {title}.',jo('rank','knighted')),
 L('rank-elected','hype',75,'Elected leader. The people have spoken.',jo('rank','elected')),
 L('explore-other','shock',80,'Exploring ANOTHER UNIVERSE. Crossover episode.',jo('explore','other-world')),
 L('explore-nothing','deadpan',65,'Explored {place}. Found absolutely nothing.',jo('explore-find','nothing')),
 L('explore-lost','roast',75,'Got lost for years. Terrible sense of direction confirmed.',all(jo('explore-find','lost'),tag('weakness:directions'))),
 L('explore-lost-any','roast',70,'Got lost for years. GPS could never.',jo('explore-find','lost')),
 L('explore-monster','ominous',60,'A monster in {place}. Run.',jo('explore-find','monster')),
 L('buy-scam','roast',75,'Got scammed. With {wealthTier} money too.',jo('buy','scam')),
 L('buy-dragon','shock',92,'Bought a PET DRAGON.',jo('buy','dragon')),
 L('buy-mansion','smug',65,'A mansion. Flex.',jo('buy','mansion')),
 L('teacher-fraud','roast',75,'The teacher was a fraud. Refund denied.',jo('teacher','fraud')),
 L('teacher-dies','ominous',85,'The teacher died. Final lesson learned.',jo('teacher','dies')),
 // Rivals
 L('rival-race','ominous',45,'A {result} rival. Okay, game on.',jw('rival-race')),
 L('rival-humiliate','roast',65,'Got humiliated by a {rival}. In public.',jo('rivalry','humiliated')),
 L('rival-harder','hype',60,'Training harder because of a {rival}. Rival arc!',jo('rivalry','train-harder')),
 L('rival-kidnap','shock',88,'The rival kidnapped the {partner}?!',jo('rivalry','kidnap')),
 L('rival-save','hype',88,'Saved the {partner}. Take THAT.',jo('rivalry','save-partner')),
 L('rival-defeated','hype',90,'Defeated the {rival} rival. Revenge served.',all(jo('rivalry','defeat-rival'),path('humiliated'))),
 L('rival-defeated-any','hype',86,'Rival defeated. Rest of the world is next.',jo('rivalry','defeat-rival')),
 L('rival-friends','wholesome',88,'Rivals to friends. Peak anime.',jo('rivalry','friends')),
 L('rival-wins','roast',86,'The rival won. Haunted forever.',jo('rivalry','rival-wins')),
 L('rival-slain','ominous',96,'Slain by the rival. The darkest timeline.',jo('rivalry','slain')),
 // Generic journey reactions by tone (lower priority: only when nothing specific fits)
 L('life-good','hype',22,'{result}. Life is going well.',all(m('phase','eq','journey'),good)),
 L('life-bad','roast',22,'{result}. Life said no.',all(m('phase','eq','journey'),badTone)),
 L('life-chaos','contradiction',22,'{result}. Chaos. Pure chaos.',all(m('phase','eq','journey'),chaos)),
 L('life-callback','deadpan',24,'After {story}? Sure. {result}.',all(m('phase','eq','journey'),m('storyEvents','gte',2))),
 L('life-badstreak','roast',60,'{badStreak} bad events in a row. Who did they anger?',all(m('phase','eq','journey'),m('badStreak','gte',3))),
 L('life-rich','smug',50,'{wealthTier} now. Money talks.',all(m('phase','eq','journey'),m('wealthGain','gte',20)))
);
// The insult bank and its counterparts. Awful results always get a line; the specific roast usually wins.
const LOW_BANDS=['endurance','agility','reflexes','battle-iq','wisdom','mental-resistance'],creation=not(m('phase','eq','journey')),slotIds=id=>[id,...(NEWER[id]??[])];
for(const [id,where,options,awful,texts] of bank.ROASTS){
 let when;
 if(where==='@lowbands')when=all(m('wheelId','in',LOW_BANDS),m('optionId','in',options));
 else if(where==='height'){const limit=Number(options.slice(1));when=all(inWheel('height',...inches(47,limit-1),...(awful?[]:['short'])),m('verdict',awful?'eq':'lt',awful?-2:0));}
 else if(options==='bad')when=all(m('wheelId','in',slotIds(where)),m('bad','eq',1));
 else{
  for(const o of options)if(!slotIds(where).some(w=>(VERDICTS[w]?.[o]??VERDICTS[w]?.['*']??0)<0))throw new Error(`${id} roasts a result that is not bad: ${where}/${o}`);
  when=all(m('wheelId','in',slotIds(where)),m('optionId','in',options));
 }
 texts.forEach((text,i)=>lines.push(L(`roast-${id}-${i+1}`,'roast',awful?90:72,text,all(creation,when))));
}
const add=(prefix,mood,priority,texts,when)=>texts.forEach((text,i)=>lines.push(L(`${prefix}-${i+1}`,mood,priority,text,when)));
add('roast-dormant','roast',72,bank.DORMANT,all(creation,m('miss','eq',1)));
add('roast-awful','roast',80,bank.ANY_AWFUL,all(creation,m('verdict','eq',-2)));
add('roast-bad','roast',58,bank.ANY_BAD,all(creation,m('verdict','eq',-1),not(wheel('gift-eligibility'))));
add('roast-streak','roast',86,bank.STREAK,all(creation,m('badStreak','gte',3)));
add('roast-rare-bad','contradiction',78,bank.RARE_BAD,all(creation,m('rare','eq',1),m('bad','eq',1)));
add('rare-mid','deadpan',42,bank.RARE_MID,all(creation,m('rare','eq',1),plainResult,m('wheelGroup','in',['origin','identity','attribute','combat','limitation'])));
add('plain','deadpan',14,bank.PLAIN,all(creation,plainResult));
add('nice','hype',20,bank.NICE,all(creation,m('verdict','eq',1)));
add('great','hype',50,bank.GREAT,all(creation,m('verdict','gte',2)));
// Generic fallbacks: they fit any result, so "Every roll" always has something to say.
let generic=0;
const PRAISE=new Set(['{result} at {chance}. We take those.','{result}. Honestly kind of sweet.','{result}! Keep it rolling!']);
for(const [mood,texts] of [
 ["deadpan",["{result}. Noted.","{result}. The wheel has spoken. Quietly.","{result}, {chance}. Fine. Next.","So it is {result}. Sure."]],
 ["hype",["{result}! Keep it rolling!","{result} at {chance}. We take those.","Okay, {result}. The build is building."]],
 ["wholesome",["{result}. Every story needs this part.","{result}. Honestly kind of sweet.","{result}. They will make it work."]],
 ["ominous",["{result}. The wheel is watching.","{result}. That will matter later.","Fate wrote down {result}. It does not forget."]],
 ["smug",["{result}. I would have picked it too.","{result}. Exactly as planned. Allegedly.","{result}. Calculated."]],
 ["shock",["Wait, {result}?","{result} at {chance}. The wheel really did that."]],
 ["roast",["{result}. Bold choice, wheel.","{result}. We will pretend that is fine.","{result}. Could be worse. Could also be better."]],
 ["aura",["{result}. The air shifted a little.","{result}. Something just clicked into place."]],
 ["contradiction",["{result}. That will make for an interesting week.","{result}. Somehow this still adds up."]]
])for(const text of texts)lines.push({id:'generic-'+String(++generic).padStart(2,'0'),text,mood,priority:5,generic:true,when:PRAISE.has(text)?helps:mood==='roast'?m('rolls','gte',1):notBad});
// Repeatable last resort for a long unlucky character.
for(const [i,text] of ['{result}. Another L.','{result}. Of course.','{result}. Damn.','{result}. It keeps getting worse.'].entries())lines.push({id:'generic-bad-'+(i+1),text,mood:'roast',priority:5,generic:true,when:m('bad','eq',1)});
const library={version:1,
 frequency:{always:{label:'Every roll',base:1,ramp:0,maxRun:1000000},often:{label:'Often (reference)',base:.55,ramp:.2,maxRun:3},sometimes:{label:'Sometimes',base:.25,ramp:.12,maxRun:2},rarely:{label:'Rarely',base:.08,ramp:.06,maxRun:1}},
 moods:{hype:['solid','lucky','overpowered'],shock:['disbelief','broken'],roast:['terrible','embarrassing'],contradiction:['contradiction','embarrassing'],comeback:['comeback','lucky'],aura:['aura','overpowered'],smug:['mastermind','overconfidence'],deadpan:['mid','overconfidence','embarrassing'],ominous:['flaw','broken','aura'],wholesome:['solid','comeback']},
 lines};
await writeFile(new URL('../../public/commentary/lines.json',import.meta.url),JSON.stringify(library,null,1)+'\n');
console.log(lines.length,'lines');
