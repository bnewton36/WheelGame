// Content authoring for creation ruleset 2: the full character profile (origin details, identity,
// physical and mental attributes, combat, passive/ultimate abilities and limitations).
// scripts/build/build-catalog.mjs merges these wheels into data/catalog.json; the runtime never imports this file.
//
// Balance contract (tested in tests/unit/profile.test.js):
// - Every profile wheel draws from its own random stream ("profile"), so a seed gives the same results on
//   the original wheels as before.
// - Wheels that roll before transformations only change the new stats and grant profile tags that no original
//   wheel or transformation gates on, so original eligibility and odds are untouched.
// - Wheels marked late roll after every transformation and may change any stat.
// - weightIf multiplies an option's weight while a rule holds. It is how established attributes shift odds.

const has=(...tags)=>({tags}),min=(stat,value)=>({min:{[stat]:value}}),max=(stat,value)=>({max:{[stat]:value}});
const all=(...rules)=>({all:rules}),any=(...rules)=>({any:rules}),not=rule=>({not:rule}),forms=n=>({forms:n});
const anyTag=(...tags)=>any(...tags.map(t=>has(t)));
const when=(rule,times)=>({when:rule,times});

/** o(id, name, weight, {tags, bonus, requires, weightIf, range, description, appearance}) */
const o=(id,name,weight,extra={})=>({id,name,weight,tags:extra.tags??[],bonus:extra.bonus??{},requires:extra.requires??{},
 ...(extra.weightIf?{weightIf:extra.weightIf}:{}),...(extra.range?{range:extra.range}:{}),...(extra.odds?{odds:extra.odds}:{}),description:extra.description??'',appearance:extra.appearance??''});
/** w(id, name, group, slot, options, {after, requires, late, note, unit}) */
const w=(id,name,group,slot,options,extra={})=>({id,name,since:extra.since??2,...(extra.until?{until:extra.until}:{}),stream:'profile',group,slot,reactionCategory:group,
 requires:extra.requires??{},...(extra.late?{late:true}:{}),...(extra.unit?{unit:extra.unit}:{}),note:extra.note??'',after:extra.after,options});

// Attribute bands: six results from disastrous to off the charts. Deltas apply to the stat's starting value,
// which is derived from the race's base stats (rules.derivedStats).
const BAND=[['abysmal',8,-25],['low',20,-10],['average',37,0],['high',23,12],['peak',9,25],['beyond',3,40]];
function band(id,name,stat,labels,{after,until,weightIf={},tags={},note}){
 return w(id,name,'attribute',stat,BAND.map(([key,weight,delta],i)=>o(key,labels[i],weight,{bonus:delta?{[stat]:delta}:{},tags:tags[key]??[],weightIf:weightIf[key]})),{after,until,note:note??`Every character rolls ${name.toLowerCase()}. It starts from the race's base stats; this roll moves it up or down.`});
}

// ── Ruleset 8 spectrums ──────────────────────────────────────────────────────────────────────────────────────
// Height, background, IQ and speed get longer wheels. Every eligible option has the same chance (EVEN in
// build-catalog). odds only drives effects and reactions, never the roll: on these wheels a small slice is not
// special by itself. ladder() uses the chance of rolling this tier or better, so only the top can read as rare.
const ladder=rows=>rows.map(([id,name,stat,delta,description,tags],i)=>o(id,name,1,{bonus:delta?{[stat]:delta}:{},tags:tags??[],odds:(rows.length-i)/rows.length,description}));
const COMMON={odds:1};
// Exact heights in feet and inches; the stored value is centimetres.
const heightOption=([ft,inch],extra={})=>{
 const cm=Math.round((ft*12+inch)*2.54);
 const build=cm<145?{tags:['short-stature'],bonus:{agility:8,endurance:-4}}:cm<163?{tags:['short-stature'],bonus:{agility:5}}:cm<181?{}:cm<197?{tags:['tall-stature'],bonus:{endurance:3}}
  :cm<250?{tags:['towering'],bonus:{endurance:6,agility:-4}}:{tags:['colossal'],bonus:{endurance:12,agility:-10}};
 return o(`ft-${ft}-${inch}`,`${ft}′${inch}″`,1,{...COMMON,...build,range:[cm,cm],...extra});
};
// Ruleset 8: 18 sample heights; humans stop at 9 feet.
const heights=[[3,11],[4,3],[4,7],[4,11],[5,2],[5,5],[5,8],[5,11],[6,2],[6,5],[6,9],[7,2],[8,0],[9,0],[10,0],[12,0],[15,0],[20,0]].map(h=>heightOption(h,h[0]>=10?{requires:not(has('human'))}:{}));
// Ruleset 9: every inch from 3′11″ (47) to 20′0″ (240), for every character.
const everyHeight=Array.from({length:240-47+1},(_,i)=>heightOption([Math.floor((47+i)/12),(47+i)%12]));
const intellect=ladder([
 ['rock','Dumb as a rock','iq',-35,'The rock has a slight edge.',['dim']],
 ['abysmal','Room temperature IQ','iq',-25,'And it is a cold room.',['dim']],
 ['low','Below average IQ','iq',-10,'Gets there eventually.'],
 ['average','Average IQ','iq',0,'Thinks like most people.'],
 ['high','Sharp','iq',10,'Quick to notice, quick to learn.'],
 ['peak','Genius','iq',18,'Solves what experts cannot.',['iq-genius']],
 ['beyond','Generational genius','iq',26,'A mind that comes once in a generation.',['iq-genius']],
 ['superhuman','Superhuman intellect','iq',34,'Past the limit of any mortal brain.',['iq-genius']],
 ['planetary','Planetary mind','iq',42,'Out-thinks an entire civilization at once.',['iq-genius']],
 ['universal','Universal intellect','iq',50,'Holds the workings of a universe in mind.',['iq-genius']],
 ['outerversal','Outerversal IQ','iq',58,'Reasons from outside space, time and logic.',['iq-genius']],
 ['omniscient','Omniscient','iq',65,'Already knows. Everything. Always.',['iq-genius']]
]);
const velocity=ladder([
 ['slow','Slow','speed',-15,'Gets overtaken by a brisk walk.'],
 ['normal','Normal','speed',0,'Moves like an ordinary person.'],
 ['athletic','Athletic human','speed',7,'As fast as a trained sprinter.'],
 ['subsonic','Subsonic','speed',14,'Beyond any human, still below the speed of sound.'],
 ['transonic','Transonic','speed',20,'Right at the sound barrier.'],
 ['supersonic','Supersonic','speed',26,'Leaves their own sound behind.'],
 ['relativistic','Relativistic','speed',32,'A real fraction of light speed. Time bends around them.'],
 ['light','Light speed','speed',38,'Moves exactly as fast as light.'],
 ['ftl','FTL','speed',44,'Faster than light. Arrives before being seen.'],
 ['infinite','Infinite speed','speed',50,'Crosses any distance in no time at all.'],
 ['immeasurable','Immeasurable','speed',55,'Moves outside linear time; speed no longer applies.'],
 ['omnipresent','Omnipresent','speed',60,'Already everywhere. Travel is unnecessary.'],
 ['boundless','Boundless','speed',65,'Beyond every concept of motion and distance.']
]);

// Ruleset 10: strength is named by the largest thing one blow can destroy.
const might=ladder([
 ['weak','Weak','power',-15,'Struggles with a full bucket.'],
 ['ordinary','Average','power',0,'As strong as an ordinary person.'],
 ['above-average','Above average','power',5,'The one friends call on moving day.'],
 ['street','Street level','power',9,'Wins any fight on the block.'],
 ['wall','Wall level','power',13,'Punches straight through brick.'],
 ['building','Building level','power',17,'Brings a building down with one blow.'],
 ['city','City level','power',21,'One strike flattens a city.'],
 ['mountain','Mountain level','power',25,'Splits mountains down the middle.'],
 ['island','Island level','power',29,'Sinks islands.'],
 ['country','Country level','power',33,'Wipes a country off the map.'],
 ['continent','Continent level','power',37,'Breaks a continent apart.'],
 ['moon','Moon level','power',41,'Shatters a moon.'],
 ['planetary','Planetary','power',45,'Destroys a planet in one hit.'],
 ['star','Star level','power',49,'Puts out stars by hand.'],
 ['solar-system','Solar system level','power',52,'One blow clears an entire solar system.'],
 ['galaxy','Galaxy level','power',55,'Tears galaxies apart.'],
 ['multiversal','Multiversal','power',58,'Their punches land in every universe.'],
 ['hyperversal','Hyperversal','power',62,'Entire multiverses break in their hands.'],
 ['boundless','Boundless','power',65,'Beyond every concept of strength and size.']
]);

// Homelands are original places, grouped by the power system that is native to them.
const homeland=(system,entries)=>entries.map(([id,name,weight,kind,description])=>o(id,name,weight,{tags:[kind],requires:has(system),description}));

export const profileWheels=[
 // ── Origin ─────────────────────────────────────────────────────────────────────────────────────────────────
 w('subrace','Bloodline','origin','subrace',[
  o('pureblood','Pureblood',34,{tags:['pureblood'],bonus:{resistance:5},description:'An unbroken line. Ancestral traits breed true.'}),
  o('mixed','Mixed heritage',30,{tags:['mixed-heritage'],bonus:{agility:5,wisdom:3},description:'Two family lines, two sets of instincts.'}),
  o('diluted','Diluted line',18,{tags:['diluted-line'],bonus:{iq:5,endurance:-5},description:'The old blood runs thin, so wits had to make up the difference.'}),
  o('throwback','Ancestral throwback',10,{tags:['throwback'],bonus:{endurance:10,reflexes:5},weightIf:[when(has('legendary'),3)],description:'Born with traits the family has not shown in generations.'}),
  o('mutated','Mutated strain',6,{tags:['mutated-strain'],bonus:{reflexes:10,resistance:-10},description:'Something in the bloodline went sideways. It works, mostly.'}),
  o('primordial','Primordial strain',2,{tags:['primordial'],bonus:{endurance:12,resistance:12,wisdom:8},requires:not(has('human')),weightIf:[when(has('legendary'),3)],description:'The first form of their kind, before the line ever split.'})
 ],{after:'convergence',note:'Every lineage rolls how pure its blood runs.'}),
 w('kingdom','Homeland','origin','kingdom',[
  ...homeland('ki',[['sunforge','Sunforge Plateau',10,'sanctum-born','Mountain dojos where students train above the clouds.'],['ninefold','Ninefold Capital',10,'capital-born','A tournament city that crowns a new champion every year.'],['red-wastes','The Red Wastes',8,'frontier-born','A cratered frontier left behind by old battles.']]),
  ...homeland('reiryoku',[['lantern-court','Lantern Court',10,'capital-born','Noble spirit houses ruling from paper-lantern palaces.'],['ashen-rim','Ashen Rim',8,'frontier-born','Lawless outer districts where souls fend for themselves.'],['quiet-wards','Quiet Wards',8,'sanctum-born','Archive halls where spirit arts are recorded and sealed.']]),
  ...homeland('chakra',[['hidden-ash','Village Hidden in Ash',10,'capital-born','A volcanic village whose leader is chosen by trial.'],['mistfall','Mistfall Hollow',9,'frontier-born','A fog-bound village known for silent assassins.'],['stormcrag','Stormcrag Monastery',7,'sanctum-born','Cliff temples where hand signs are studied like scripture.']]),
  ...homeland('haki',[['saltmere','Free Port of Saltmere',10,'port-born','A pirate harbour where every bar fight becomes a legend.'],['vellumar','Sky-isle Vellumar',6,'sanctum-born','Floating islands above the clouds, rarely visited.'],['iron-tide','Bastion of the Iron Tide',9,'capital-born','A fortress navy that hunts pirates across the seas.']]),
  ...homeland('nen',[['gilded-spire','Gilded Arena Spire',10,'capital-born','A two-hundred-floor fighting tower with prize money on every level.'],['north-lodge','Northern Hunter Lodge',8,'sanctum-born','Where licensed hunters train and trade secrets.'],['scrapsea','Scrapsea Sprawl',8,'frontier-born','A city built on rubbish, where no one officially exists.']]),
  ...homeland('cursed-energy',[['shrine-academy','Hollow Shrine Academy',10,'sanctum-born','A hidden school for sorcerers behind a shrine gate.'],['barrier-district','Old Capital Barrier District',9,'capital-born','Ancient clans ruling from behind layered barriers.'],['ward-seventeen','Cursed Ward Seventeen',8,'frontier-born','A sealed-off district that curses wander freely.']]),
  ...homeland('mana',[['valdis','Crown Quarter of Valdis',10,'capital-born','Nobles with grand grimoires living behind white walls.'],['brindle','Forsaken Hamlet of Brindle',9,'frontier-born','A border village nobody expects anything from.'],['witchwood','Witchwood Marches',7,'sanctum-born','A forest kingdom where magic grows on the trees.']]),
  ...homeland('breathing',[['wisteria','Wisteria Ridge',10,'sanctum-born','Mountain training grounds ringed by wisteria all year.'],['lantern-market','Lantern Market Ward',9,'capital-born','A night district that never sleeps, which demons love.'],['snowbound','Snowbound Hamlet',8,'frontier-born','A remote mountain village where nights last too long.']]),
  ...homeland('magic',[['calder','Harbour Guildtown of Calder',10,'port-born','A loud guild town where brawls count as team building.'],['crystal-spire','Crystal Spire Capital',9,'capital-born','The magic council governs from a tower of crystal.'],['dragons-hollow','Dragon\'s Hollow Ruins',7,'frontier-born','Ruins where something enormous once slept.']]),
  ...homeland('alchemy',[['brassgate','Brassgate Military State',10,'capital-born','A state where alchemists serve as officers.'],['sareth','Desert Kingdom of Sareth',8,'sanctum-born','An eastern kingdom that studies the flow of the earth.'],['rust-basin','Rust Basin',8,'frontier-born','A mining town built on cheap labour and cheaper automail.']]),
  ...homeland('aether',[['silverleaf','Silverleaf Kingdom',10,'capital-born','An old kingdom ruled by an elven court.'],['deepforge','Deepforge Hold',9,'sanctum-born','Mountain halls where runes are hammered into steel.'],['aldmere','Free City of Aldmere',8,'port-born','A trade city where adventurers sign up by the dozen.']]),
  o('nomad','No fixed homeland',8,{tags:['nomad-born'],description:'Raised on the road, belonging everywhere and nowhere.'}),
  o('exile','Fallen kingdom',4,{tags:['exile-born'],bonus:{resistance:4},description:'Their homeland no longer exists. They carry what is left of it.'}),
  o('hidden-realm','Hidden realm',1,{tags:['hidden-realm'],bonus:{wisdom:6},description:'A place not on any map, which outsiders were never meant to find.'})
 ],{after:'subrace',note:'Homelands come from your power system. Every character can also be a nomad or an exile.'}),
 w('age','Age','origin','age',[
  o('young','Young adult',1,{tags:['young-adult'],range:[18,24],bonus:{agility:5,wisdom:-5}}),
  o('prime','In their prime',38,{tags:['prime-age'],range:[25,39],bonus:{endurance:5}}),
  o('seasoned','Seasoned',20,{tags:['seasoned'],range:[40,59],bonus:{wisdom:8,battleIq:5,agility:-5}}),
  o('elder','Elder',8,{tags:['elder'],range:[60,119],bonus:{wisdom:15,battleIq:8,agility:-10,endurance:-8}}),
  o('ancient','Ancient',4,{tags:['ancient-age'],range:[120,2400],requires:not(has('human')),bonus:{wisdom:20,iq:5},weightIf:[when(anyTag('elf','wood-elf','dark-elf','vampire','dragon','dragonborn','angel','shinjin','lich','demon','devil','celestial','fae','namekian'),4)]})
 ],{until:5,after:'kingdom',unit:'years',note:'Every character rolls an age band. Long-lived races are far more likely to be ancient.'}),
 w('age-span','Age','origin','age',[
  o('young','Young adult',1,{tags:['young-adult'],range:[18,24],bonus:{agility:5,wisdom:-5},description:'Just starting out.'}),
  o('prime','In their prime',1,{tags:['prime-age'],range:[25,39],bonus:{endurance:5},description:'At the height of their strength.'}),
  o('seasoned','Seasoned',1,{tags:['seasoned'],range:[40,59],bonus:{wisdom:8,battleIq:5,agility:-5},description:'Experienced, and slowing a little.'}),
  o('elder','Elder',1,{tags:['elder'],range:[60,119],bonus:{wisdom:15,battleIq:8,agility:-10,endurance:-8},description:'A long life behind them.'}),
  ...[['venerable','Venerable',1,[120,499],'Has outlived many generations.'],['centuries','Centuries old',1,[500,2999],'Remembers kingdoms that no longer exist.'],
   ['ancient','Ancient',1,[3000,49999],'Older than most written history.'],['primeval','Primeval',1,[50000,9999999],'Predates civilization itself.']]
   .map(([id,name,weight,range,description])=>o(id,name,weight,{tags:['ancient-age'],range,requires:not(has('human')),bonus:{wisdom:20,iq:5},description})),
  ...[['mountains','Older than the mountains',1,[10000000,999999999],'Was here before the mountains rose.'],['world','Older than the world',1,[1000000000,4400000000],'Was here before the planet formed.'],
   ['sun','Older than the sun',1,[4600000000,13500000000],'Was here before the stars lit.'],['galaxy','Older than the galaxy',1,[13600000000,40000000000],'Was here before the galaxy took shape.']]
   .map(([id,name,weight,range,description])=>o(id,name,weight,{tags:['ancient-age'],range,requires:not(has('human')),bonus:{wisdom:25,iq:8},description}))
 ],{since:6,after:'age',unit:'years',note:'Every character rolls an age from young adult to older than the galaxy. Every band is equally likely; humans stop at elder, so they choose among four bands and other races among all twelve.'}),
 w('height','Height','origin','height',[
  o('short','Short',18,{tags:['short-stature'],range:[145,162],bonus:{agility:5},weightIf:[when(anyTag('halfling','goblin','tontatta','dwarf'),4)]}),
  o('average','Average height',44,{range:[163,180]}),
  o('tall','Tall',26,{tags:['tall-stature'],range:[181,196],bonus:{endurance:3}}),
  o('towering','Towering',9,{tags:['towering'],range:[197,240],bonus:{endurance:6,agility:-4},weightIf:[when(anyTag('orc','golem','oni','longarm','longleg'),3)]}),
  o('colossal','Colossal',3,{tags:['colossal'],range:[250,1200],requires:not(has('human')),bonus:{endurance:12,agility:-10},weightIf:[when(anyTag('giant','ancient-giant'),25)]})
 ],{until:7,after:'age-span',unit:'cm',note:'Every character rolls a height band; some races run small or large.'}),
 w('stature','Height','origin','height',heights,{since:8,until:8,after:'height',unit:'cm',note:'Every character rolls a height from 3′11″ to 20 feet. Every height is equally likely; humans stop at 9 feet.'}),
 w('every-height','Height','origin','height',everyHeight,{since:9,after:'stature',unit:'cm',note:'Every character rolls a height: any inch from 3′11″ to 20′0″, all equally likely.'}),
 w('background','Background','origin','background',[
  o('village','Village upbringing',20,{tags:['humble-roots'],bonus:{endurance:6},weightIf:[when(has('frontier-born'),1.4)]}),
  o('street','Street survivor',15,{tags:['street-born'],bonus:{reflexes:8,resistance:4},weightIf:[when(has('frontier-born'),1.6),when(has('capital-born'),1.3)]}),
  o('scholar','Scholar\'s household',12,{tags:['scholarly'],bonus:{iq:10},weightIf:[when(has('sanctum-born'),2)]}),
  o('noble','Noble house',10,{tags:['highborn'],bonus:{wisdom:3},weightIf:[when(has('capital-born'),2),when(anyTag('noble','royal'),3)]}),
  o('soldier','Soldier\'s family',13,{tags:['military-family'],bonus:{battleIq:6}}),
  o('orphan','Orphaned young',12,{tags:['orphan'],bonus:{resistance:8}}),
  o('sea','Raised at sea',9,{tags:['seafarer'],bonus:{agility:5},weightIf:[when(has('port-born'),2.5)]}),
  o('experiment','Escaped experiment',4,{tags:['experiment'],bonus:{endurance:8,resistance:-6}}),
  o('curse-born','Born under a curse',3,{tags:['curse-marked'],bonus:{resistance:-4}}),
  o('prophecy','Child of prophecy',2,{tags:['prophesied'],bonus:{wisdom:5}})
 ],{until:7,after:'every-height',note:'Every character rolls a background. Your homeland shifts the odds.'}),
 w('backstory','Background','origin','background',[
  o('village','Village upbringing',1,{...COMMON,tags:['humble-roots'],bonus:{endurance:6}}),
  o('street','Street survivor',1,{...COMMON,tags:['street-born'],bonus:{reflexes:8,resistance:4}}),
  o('scholar','Scholar\'s household',1,{...COMMON,tags:['scholarly'],bonus:{iq:10}}),
  o('noble','Noble house',1,{...COMMON,tags:['highborn'],bonus:{wisdom:3}}),
  o('soldier','Soldier\'s family',1,{...COMMON,tags:['military-family'],bonus:{battleIq:6}}),
  o('orphan','Orphaned young',1,{...COMMON,tags:['orphan'],bonus:{resistance:8}}),
  o('sea','Raised at sea',1,{...COMMON,tags:['seafarer'],bonus:{agility:5}}),
  o('experiment','Escaped experiment',1,{...COMMON,tags:['experiment'],bonus:{endurance:8,resistance:-6}}),
  o('curse-born','Born under a curse',1,{...COMMON,tags:['curse-marked'],bonus:{resistance:-4}}),
  o('prophecy','Child of prophecy',1,{...COMMON,tags:['prophesied'],bonus:{wisdom:5}}),
  o('temple','Temple-raised',1,{...COMMON,tags:['temple-raised'],bonus:{wisdom:6},description:'Grew up on chores, chants and silence.'}),
  o('gladiator','Arena gladiator',1,{...COMMON,tags:['arena-raised'],bonus:{battleIq:5,endurance:3},description:'Learned to fight before learning to read.'}),
  o('circus','Travelling circus',1,{...COMMON,tags:['circus-raised'],bonus:{agility:7},description:'A new town every week, a new trick every night.'}),
  o('assassins','Raised by assassins',1,{...COMMON,tags:['assassin-raised'],bonus:{reflexes:6},description:'Hide and seek was graded.'}),
  o('beasts','Raised by beasts',1,{...COMMON,tags:['beast-raised'],bonus:{reflexes:7,iq:-4},description:'The pack taught everything except table manners.'}),
  o('fallen-noble','Fallen noble house',1,{...COMMON,tags:['highborn'],bonus:{resistance:5},description:'The name survived. The money did not.'}),
  o('secret-heir','Secret royal heir',1,{...COMMON,tags:['highborn'],bonus:{wisdom:4},description:'Someone hid them for a reason.'}),
  o('failed-hero','Failed chosen one',1,{...COMMON,tags:['failed-hero'],bonus:{resistance:7},description:'The prophecy came and went. They are still here.'}),
  o('reincarnated','Reincarnated',1,{...COMMON,tags:['reincarnated'],bonus:{wisdom:8},description:'Remembers a life in a completely different world.'}),
  o('prison','Born in a prison',1,{...COMMON,tags:['prison-born'],bonus:{endurance:4,resistance:5},description:'Freedom was a story the older inmates told.'}),
  o('prodigy','Child prodigy',1,{...COMMON,tags:['childhood-prodigy'],bonus:{iq:8},description:'Peaked early, or so everyone keeps saying.'}),
  o('villain-child','Child of a villain',1,{...COMMON,tags:['villain-born'],bonus:{battleIq:5},description:'The family name still empties a room.'}),
  o('forgotten-god','Raised by a forgotten god',1,{...COMMON,tags:['god-raised'],bonus:{wisdom:8,resistance:3},description:'Their guardian had no worshippers left, only time.'}),
  o('amnesia','No memory of it',1,{...COMMON,tags:['amnesiac'],bonus:{resistance:4},description:'Woke up one day with a name and nothing else.'})
 ],{since:8,after:'background',note:'Every character rolls a background, and every background is equally likely.'}),

 // ── Attributes (strength, speed, durability and potential are the original stats) ─────────────────────────────
 band('endurance','Endurance','endurance',['Gassed in a minute','Below average stamina','Average stamina','Tireless','Iron lungs','Never tires'],{after:'aptitude',weightIf:{high:[when(has('humble-roots'),1.5)],peak:[when(has('humble-roots'),1.5)],abysmal:[when(has('elder'),2)]}}),
 band('agility','Agility','agility',['Clumsy','Stiff','Nimble enough','Acrobatic','Fluid','Untouchable'],{after:'endurance',weightIf:{abysmal:[when(has('elder'),2.5),when(has('colossal'),2)],peak:[when(has('young-adult'),1.5),when(has('short-stature'),1.5)],beyond:[when(has('young-adult'),1.5)]}}),
 band('reflexes','Reflexes','reflexes',['Slow on the draw','A beat behind','Normal reflexes','Quick','Lightning reflexes','Reacts before the attack'],{after:'agility',weightIf:{high:[when(has('street-born'),1.5)],peak:[when(has('street-born'),1.5)]}}),
 band('iq','IQ','iq',['Room temperature IQ','Below average IQ','Average IQ','Sharp','Genius','Generational genius'],{until:7,after:'reflexes',tags:{abysmal:['dim'],peak:['iq-genius'],beyond:['iq-genius']},weightIf:{high:[when(has('scholarly'),1.6)],peak:[when(has('scholarly'),2)],beyond:[when(has('scholarly'),2)]}}),
 w('intellect','IQ','attribute','iq',intellect,{since:8,after:'iq',note:'Every character rolls an IQ from dumb as a rock to omniscient. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.'}),
 band('battle-iq','Battle IQ','battleIq',['Zero battle IQ','Reckless','Competent fighter','Tactician','Battle genius','Sees ten moves ahead'],{after:'intellect',tags:{abysmal:['zero-battle-iq'],peak:['battle-genius'],beyond:['battle-genius']},weightIf:{high:[when(anyTag('seasoned','elder','military-family'),1.5)],peak:[when(anyTag('seasoned','elder','military-family'),1.8)],abysmal:[when(has('young-adult'),1.4)]}}),
 band('wisdom','Wisdom','wisdom',['Naive','Impulsive','Grounded','Insightful','Sage-like','Ancient wisdom'],{after:'battle-iq',weightIf:{peak:[when(anyTag('elder','ancient-age'),2.5)],beyond:[when(anyTag('elder','ancient-age'),4)],abysmal:[when(has('young-adult'),1.5)]}}),
 band('mental-resistance','Mental resistance','resistance',['Fragile psyche','Easily rattled','Steady','Strong-willed','Iron mind','Unbreakable mind'],{after:'wisdom',tags:{abysmal:['fragile-mind'],peak:['iron-mind'],beyond:['iron-mind']},weightIf:{high:[when(anyTag('orphan','street-born'),1.4)],peak:[when(anyTag('orphan','prophesied'),1.6)]}}),

 // ── Identity ───────────────────────────────────────────────────────────────────────────────────────────────
 w('personality','Personality','identity','personality',[
  o('hothead','Hot-headed',16,{tags:['hothead'],bonus:{battleIq:-5,endurance:4}}),
  o('stoic','Stoic',14,{tags:['stoic'],bonus:{resistance:6},weightIf:[when(has('orphan'),1.5),when(has('iron-mind'),1.5)]}),
  o('cheerful','Relentlessly cheerful',16,{tags:['cheerful'],bonus:{resistance:4}}),
  o('cunning','Cunning',12,{tags:['cunning'],bonus:{iq:5,battleIq:4},weightIf:[when(has('street-born'),1.6)]}),
  o('arrogant','Arrogant',12,{tags:['arrogant'],bonus:{battleIq:-4},weightIf:[when(has('highborn'),2),when(has('iq-genius'),1.5)]}),
  o('kind','Kind-hearted',14,{tags:['kind-hearted'],bonus:{wisdom:4}}),
  o('calculating','Cold and calculating',8,{tags:['calculating'],bonus:{battleIq:6,wisdom:-3},weightIf:[when(has('iq-genius'),1.8)]}),
  o('lazy-genius','Lazy genius',6,{tags:['lazy-genius'],bonus:{iq:8,endurance:-6},requires:min('iq',55)}),
  o('unhinged','Unhinged',4,{tags:['unhinged'],bonus:{resistance:-8,reflexes:6},weightIf:[when(has('experiment'),3),when(has('fragile-mind'),2)]})
 ],{after:'mental-resistance',note:'Every character rolls a personality. Your background and mind shift the odds.'}),
 w('alignment','Alignment','identity','alignment',[
  o('lawful-good','Lawful good',16,{tags:['align-good','align-lawful'],weightIf:[when(has('kind-hearted'),1.8)]}),
  o('neutral-good','Neutral good',18,{tags:['align-good'],weightIf:[when(has('kind-hearted'),1.8),when(has('cheerful'),1.4)]}),
  o('chaotic-good','Chaotic good',12,{tags:['align-good','align-chaotic'],weightIf:[when(has('hothead'),1.5)]}),
  o('true-neutral','True neutral',18,{tags:['align-neutral'],weightIf:[when(has('stoic'),1.5)]}),
  o('chaotic-neutral','Chaotic neutral',12,{tags:['align-chaotic'],weightIf:[when(has('unhinged'),2)]}),
  o('lawful-evil','Lawful evil',8,{tags:['align-evil','align-lawful'],weightIf:[when(has('calculating'),2),when(anyTag('demon','devil','hollow','arrancar','curse'),1.6)]}),
  o('neutral-evil','Neutral evil',7,{tags:['align-evil'],weightIf:[when(has('curse-marked'),2),when(anyTag('demon','devil','hollow','arrancar','curse'),1.6)]}),
  o('chaotic-evil','Chaotic evil',6,{tags:['align-evil','align-chaotic'],weightIf:[when(has('unhinged'),3),when(anyTag('demon','devil','hollow','arrancar','curse'),1.6)]})
 ],{after:'personality',note:'Every character rolls an alignment. Personality and ancestry shift the odds.'}),
 w('social-status','Social status','identity','status',[
  o('outcast','Outcast',10,{tags:['outcast'],weightIf:[when(anyTag('curse-marked','experiment'),3),when(has('exile-born'),2)]}),
  o('commoner','Commoner',40,{tags:['commoner']}),
  o('merchant','Merchant class',16,{tags:['merchant-class']}),
  o('gentry','Minor nobility',12,{tags:['gentry'],weightIf:[when(has('highborn'),3)]}),
  o('royal','Royal blood',3,{tags:['royal-blood'],weightIf:[when(has('highborn'),4),when(has('royal'),5)]}),
  o('fugitive','Wanted fugitive',6,{tags:['fugitive'],weightIf:[when(has('align-evil'),2.5),when(has('experiment'),2)]}),
  o('temple-ward','Temple ward',5,{tags:['temple-ward'],weightIf:[when(has('sanctum-born'),2),when(has('orphan'),1.5)]})
 ],{after:'alignment',note:'Every character rolls a social standing. Background and alignment shift the odds.'}),
 w('occupation','Occupation','identity','occupation',[
  o('mercenary','Mercenary',14,{tags:['mercenary'],bonus:{battleIq:5},weightIf:[when(has('military-family'),1.5)]}),
  o('scholar','Scholar',10,{tags:['scholar-trade'],bonus:{iq:6},requires:any(has('scholarly'),min('iq',60))}),
  o('guard','City guard',12,{tags:['city-guard'],bonus:{endurance:4},weightIf:[when(has('align-lawful'),1.6)]}),
  o('hunter','Monster hunter',12,{tags:['monster-hunter'],bonus:{reflexes:5}}),
  o('thief','Thief',8,{tags:['thief'],bonus:{agility:6},weightIf:[when(has('street-born'),2),when(has('align-chaotic'),1.5)]}),
  o('knight','Royal knight',6,{tags:['royal-knight'],bonus:{battleIq:5,mastery:6},requires:anyTag('gentry','royal-blood','highborn','military-family')}),
  o('healer','Healer',8,{tags:['healer'],bonus:{wisdom:6},weightIf:[when(has('kind-hearted'),2)]}),
  o('smith','Blacksmith',8,{tags:['smith'],bonus:{endurance:4,mastery:4}}),
  o('sailor','Sailor',8,{tags:['sailor'],weightIf:[when(has('seafarer'),3),when(has('port-born'),2)]}),
  o('assassin','Assassin',4,{tags:['assassin'],bonus:{reflexes:8,agility:6},requires:not(has('align-good')),weightIf:[when(has('align-evil'),2)]}),
  o('ruler','Ruler',2,{tags:['ruler'],requires:has('royal-blood'),weightIf:[when(has('royal-blood'),8)]}),
  o('unemployed','Unemployed',6,{tags:['unemployed'],weightIf:[when(has('lazy-genius'),3)]})
 ],{after:'social-status',note:'Some jobs need the right standing or mind: knights need rank, scholars need learning, rulers need royal blood.'}),
 w('motivation','Motivation','identity','motivation',[
  o('revenge','Revenge',14,{tags:['motive-revenge'],weightIf:[when(anyTag('orphan','exile-born'),2)]}),
  o('strongest','Become the strongest',16,{tags:['motive-strongest'],weightIf:[when(anyTag('arrogant','hothead'),2)]}),
  o('protect','Protect their people',18,{tags:['motive-protect'],weightIf:[when(has('kind-hearted'),2),when(has('align-good'),1.3)]}),
  o('knowledge','Uncover forbidden knowledge',10,{tags:['motive-knowledge'],weightIf:[when(anyTag('scholarly','iq-genius'),2)]}),
  o('wealth','Wealth',10,{tags:['motive-wealth'],weightIf:[when(anyTag('merchant-class','thief'),2)]}),
  o('freedom','Freedom',12,{tags:['motive-freedom'],weightIf:[when(anyTag('fugitive','outcast','experiment'),2)]}),
  o('redemption','Redemption',8,{tags:['motive-redemption'],weightIf:[when(has('align-evil'),1.5)]}),
  o('domination','Rule the world',6,{tags:['motive-domination'],weightIf:[when(has('align-evil'),3),when(has('royal-blood'),1.5)]}),
  o('no-idea','Honestly, no idea',6,{tags:['motive-none'],weightIf:[when(has('dim'),3)]})
 ],{after:'occupation',note:'Every character rolls a motivation. Personality and history shift the odds.'}),

 // ── Combat (rolled once the power system and techniques are known) ─────────────────────────────────────────────
 w('fighting-style','Fighting style','combat','fightingStyle',[
  o('brawler','Brawler',18,{tags:['unarmed','brawler'],bonus:{endurance:5}}),
  o('martial','Martial artist',16,{tags:['unarmed','martial-artist'],bonus:{reflexes:5,mastery:6},weightIf:[when(has('ki'),2),when(has('nen'),1.5)]}),
  o('sword','Swordsman',16,{tags:['armed','blade-style'],bonus:{mastery:8},weightIf:[when(anyTag('breathing','shinigami','sword-bond'),3)]}),
  o('polearm','Polearm fighter',8,{tags:['armed','polearm-style'],bonus:{reflexes:3,mastery:5}}),
  o('marksman','Marksman',7,{tags:['armed','ranged-style'],bonus:{reflexes:5},weightIf:[when(has('quincy'),4),when(has('haki'),1.5)]}),
  o('caster','Long-range caster',14,{tags:['caster'],bonus:{iq:4},weightIf:[when(anyTag('mana','magic','alchemy','aether'),2)]}),
  o('tactician','Battlefield tactician',6,{tags:['tactician'],bonus:{battleIq:8},requires:min('battleIq',55)}),
  o('berserker','Berserker',7,{tags:['berserker'],bonus:{endurance:8,battleIq:-8},weightIf:[when(has('hothead'),2.5),when(has('unhinged'),2)]}),
  o('shadow','Shadow fighter',6,{tags:['armed','shadow-style'],bonus:{agility:6},weightIf:[when(anyTag('assassin','thief'),3)]}),
  o('improviser','Fights with whatever is nearby',4,{tags:['improviser']})
 ],{after:'aether',note:'Every character rolls a fighting style. Power system and personality shift the odds.'}),
 w('weapon','Weapon','combat','weapon',[
  o('katana','Katana',20,{tags:['katana'],requires:has('blade-style'),appearance:'a slim curved katana'}),
  o('greatsword','Greatsword',12,{tags:['greatsword'],requires:has('blade-style'),bonus:{endurance:3},appearance:'an oversized greatsword'}),
  o('twin-blades','Twin blades',10,{tags:['twin-blades'],requires:anyTag('blade-style','shadow-style'),bonus:{agility:3},appearance:'a pair of matched short blades'}),
  o('spear','War spear',14,{tags:['spear'],requires:has('polearm-style'),appearance:'a long war spear'}),
  o('halberd','Halberd',8,{tags:['halberd'],requires:has('polearm-style'),appearance:'a heavy halberd'}),
  o('longbow','Longbow',14,{tags:['longbow'],requires:has('ranged-style'),appearance:'a tall recurve longbow'}),
  o('rifle','Flintlock rifle',8,{tags:['rifle'],requires:has('ranged-style'),weightIf:[when(has('haki'),3)],appearance:'an ornate flintlock rifle'}),
  o('daggers','Throwing daggers',12,{tags:['daggers'],requires:has('shadow-style'),appearance:'belts of throwing daggers'}),
  o('wire','Garrote wire',6,{tags:['wire'],requires:has('shadow-style'),appearance:'fine steel wire coiled at the wrists'}),
  o('rusty','Rusty hand-me-down',6,{tags:['rusty-weapon'],bonus:{mastery:-5},description:'It is held together by hope.',appearance:'a battered, rust-spotted weapon'}),
  o('godly','Godly weapon',1,{tags:['godly-weapon'],bonus:{mastery:15},description:'A weapon from before recorded history. It chose them.',appearance:'a radiant weapon etched with ancient script'})
 ],{after:'fighting-style',requires:has('armed'),note:'Only armed fighting styles roll a weapon, and the style decides which weapons can appear.'}),
 w('weapon-mastery','Weapon mastery','combat','mastery',[
  o('novice','Novice',25,{bonus:{mastery:-10},tags:['weapon-novice'],weightIf:[when(has('rusty-weapon'),1.5)]}),
  o('trained','Trained',40,{}),
  o('expert','Expert',22,{bonus:{mastery:12},weightIf:[when(anyTag('royal-knight','military-family'),1.6)]}),
  o('master','Master',10,{bonus:{mastery:22},tags:['weapon-master'],weightIf:[when(anyTag('royal-knight','seasoned','elder'),2)]}),
  o('one-with-blade','One with the weapon',3,{bonus:{mastery:35},tags:['weapon-master'],weightIf:[when(has('godly-weapon'),3)]})
 ],{after:'weapon',requires:has('armed'),note:'Armed fighters roll how well they handle their weapon. Knights and veterans master it more often.'}),
 w('combat-experience','Combat experience','combat','experience',[
  o('none','Never been in a real fight',15,{tags:['untested'],bonus:{battleIq:-8},weightIf:[when(anyTag('scholarly','highborn'),1.8)]}),
  o('street','Street fights',25,{bonus:{reflexes:3},weightIf:[when(has('street-born'),2)]}),
  o('skirmish','Skirmishes',25,{bonus:{battleIq:3}}),
  o('war','War veteran',15,{tags:['war-veteran'],bonus:{battleIq:10},weightIf:[when(anyTag('seasoned','elder'),2.5),when(anyTag('mercenary','military-family'),2)]}),
  o('massacre','Survived a massacre',5,{tags:['survivor'],bonus:{resistance:8,battleIq:8},weightIf:[when(has('orphan'),2)]}),
  o('legend','Hundred-battle legend',2,{tags:['hundred-battles'],bonus:{battleIq:18,mastery:8},weightIf:[when(anyTag('elder','ancient-age'),3)]})
 ],{after:'weapon-mastery',note:'Every character rolls their combat experience. Age and occupation shift the odds.'}),
 w('passive','Passive ability','ability','passive',[
  o('danger-sense','Danger sense',18,{bonus:{reflexes:8}}),
  o('rapid-healing','Rapid healing',14,{bonus:{endurance:8}}),
  o('iron-stomach','Iron stomach',12,{bonus:{endurance:3},description:'Can eat anything. Has eaten anything.'}),
  o('intimidation','Aura of intimidation',10,{bonus:{resistance:5},weightIf:[when(has('arrogant'),2)]}),
  o('photographic','Photographic memory',10,{bonus:{iq:8},weightIf:[when(has('scholarly'),2)]}),
  o('night-vision','Night vision',12,{bonus:{reflexes:3}}),
  o('battle-trance','Battle trance',8,{bonus:{battleIq:6},weightIf:[when(has('berserker'),2.5)]}),
  o('regeneration','Energy regeneration',10,{bonus:{endurance:5}}),
  o('fool-luck','Luck of the fool',4,{tags:['fool-luck'],weightIf:[when(has('dim'),4)],description:'Things just keep working out, somehow.'}),
  o('immortal-body','Ageless body',1,{tags:['ageless'],bonus:{endurance:20},requires:not(has('human')),description:'They stopped ageing long ago.'})
 ],{after:'combat-experience',note:'Every character has one passive ability.'}),

 // ── Late wheels: rolled after every transformation, so they may change any stat ────────────────────────────────
 w('ultimate','Ultimate ability','ability','ultimate',[
  o('barrage','Last-resort barrage',30,{bonus:{power:6}}),
  o('limit-break','Limit break',25,{bonus:{power:8,speed:6}}),
  o('counter','Perfect counter',20,{bonus:{skill:8},weightIf:[when(has('battle-genius'),2.5)]}),
  o('domain-will','Domain of absolute will',10,{bonus:{will:10,control:6},weightIf:[when(has('iron-mind'),2)]}),
  o('world-ender','World-ending technique',5,{tags:['world-ender'],bonus:{power:15},requires:min('potential',85)}),
  o('fizzle','It fizzles out',10,{tags:['fizzled-ultimate'],description:'The ultimate move. In theory.'})
 ],{late:true,requires:any(min('potential',70),forms(1)),note:'Characters with high potential or an awakened transformation roll an ultimate ability.'}),
 w('weakness','Weakness','limitation','weakness',[
  o('glass-jaw','Glass jaw',12,{bonus:{durability:-10},weightIf:[when(max('durability',40),2)]}),
  o('stamina','Runs out of stamina',12,{bonus:{endurance:-12},weightIf:[when(max('endurance',40),2)]}),
  o('overthinks','Overthinks everything',8,{bonus:{battleIq:-8},weightIf:[when(has('iq-genius'),3)]}),
  o('challenge','Can\'t refuse a challenge',12,{bonus:{battleIq:-6},weightIf:[when(anyTag('arrogant','hothead'),2.5)]}),
  o('directions','Terrible sense of direction',10,{description:'Has been lost for most of the journey so far.'}),
  o('own-element','Weak to their own element',8,{bonus:{control:-6}}),
  o('soft-spot','Soft spot for enemies',8,{bonus:{will:-5},weightIf:[when(has('kind-hearted'),3)]}),
  o('brittle','Brittle bones',6,{bonus:{durability:-15},weightIf:[when(has('elder'),3)]}),
  o('seawater','Seawater weakness',40,{requires:has('fruit'),bonus:{speed:-4},description:'Water drains their power completely.'}),
  o('sunlight','Sunlight weakness',40,{requires:anyTag('vampire','demon'),bonus:{durability:-6},description:'Direct sunlight burns.'}),
  o('effort','Allergic to effort',5,{bonus:{endurance:-8,potential:-5},weightIf:[when(has('lazy-genius'),4)]})
 ],{late:true,note:'Every character has a weakness. Stats, personality and ancestry shift the odds.'}),
 w('fatal-flaw','Fatal flaw','limitation','flaw',[
  o('pride','Pride',16,{tags:['flaw-pride'],weightIf:[when(has('arrogant'),3),when(has('highborn'),1.5)]}),
  o('wrath','Wrath',14,{tags:['flaw-wrath'],weightIf:[when(has('hothead'),3)]}),
  o('greed','Greed',10,{tags:['flaw-greed'],weightIf:[when(anyTag('motive-wealth','merchant-class'),2)]}),
  o('naivety','Naivety',12,{tags:['flaw-naivety'],weightIf:[when(has('kind-hearted'),2),when(has('young-adult'),1.5)]}),
  o('obsession','Obsession',12,{tags:['flaw-obsession'],weightIf:[when(anyTag('motive-revenge','motive-strongest'),2.5)]}),
  o('cowardice','Cowardice',8,{tags:['flaw-cowardice'],bonus:{will:-5},weightIf:[when(has('fragile-mind'),2.5)]}),
  o('recklessness','Recklessness',12,{tags:['flaw-recklessness'],bonus:{skill:-4},weightIf:[when(has('berserker'),2.5),when(has('zero-battle-iq'),3)]}),
  o('trust','Trusts the wrong people',10,{tags:['flaw-trust']}),
  o('past','Cannot let go of the past',6,{tags:['flaw-past'],weightIf:[when(anyTag('orphan','exile-born'),2)]})
 ],{late:true,after:'weakness',note:'Every character has a fatal flaw. Personality and motivation shift the odds.'}),
 w('fear','Greatest fear','limitation','fear',[
  o('heights','Heights',14,{}),
  o('water','Deep water',12,{weightIf:[when(has('fruit'),3)]}),
  o('forgotten','Being forgotten',10,{weightIf:[when(has('orphan'),2)]}),
  o('own-power','Losing control of their power',10,{weightIf:[when(anyTag('jinchuriki','unhinged','devil-pact'),3)]}),
  o('fire','Fire',8,{}),
  o('betrayal','Betrayal',12,{weightIf:[when(anyTag('street-born','flaw-trust'),2)]}),
  o('spiders','Spiders',10,{}),
  o('reflection','Their own reflection',4,{}),
  o('nothing','Absolutely nothing',3,{tags:['fearless'],bonus:{will:6},weightIf:[when(has('stoic'),3)]})
 ],{late:true,after:'fatal-flaw',requires:not(has('iron-mind')),note:'Characters without an iron mind roll a fear.'}),
 w('curse','Curse','limitation','curse',[
  o('seal','Cursed seal',20,{bonus:{control:-6}}),
  o('blood-price','Blood price',16,{bonus:{durability:-8},description:'Every use of power costs blood.'}),
  o('short-life','Shortened lifespan',16,{tags:['short-lived']}),
  o('haunted','Haunted',14,{bonus:{will:-5}}),
  o('unlucky','Chronically unlucky',14,{description:'If something can go wrong, it does.'}),
  o('void-hunger','Hunger of the void',8,{bonus:{control:-10,power:6}}),
  o('undying','Curse of the undying',2,{tags:['undying'],bonus:{durability:10,will:-10},description:'They cannot die, and they have stopped wanting to.'})
 ],{late:true,after:'fear',requires:anyTag('curse-marked','cursed-energy','devil-pact','demon','hollow','vampire','curse','align-evil'),note:'Only the curse-marked, the cursed and the wicked roll a curse.'}),
 w('power-drawback','Power drawback','limitation','drawback',[
  o('life-force','Burns life force',18,{bonus:{durability:-6}}),
  o('cooldown','Massive cooldown',20,{}),
  o('unstable','Unstable output',16,{bonus:{control:-8},weightIf:[when(max('control',45),2)]}),
  o('emotion','Only works when emotional',14,{weightIf:[when(has('hothead'),2)]}),
  o('collateral','Collateral damage',16,{}),
  o('memories','Drains their memories',6,{bonus:{iq:-8}}),
  o('no-drawback','No drawback, somehow',4,{tags:['no-drawback']})
 ],{late:true,after:'curse',requires:any(anyTag('fruit','blood-art','devil-pact','jinchuriki','chimera','demon-art','sage-training'),forms(1)),note:'Characters with a volatile power source or a transformation roll its drawback.'}),
 w('transformation-limit','Transformation limit','limitation','formLimit',[
  o('time-limit','Strict time limit',30,{}),
  o('exhaustion','Collapses afterwards',25,{bonus:{endurance:-6}}),
  o('control-loss','Loses control',15,{bonus:{control:-8},weightIf:[when(anyTag('hothead','unhinged'),2)]}),
  o('trigger','Needs a trigger',15,{}),
  o('lifespan','Costs years of life',10,{tags:['short-lived']}),
  o('mastered','Fully mastered',5,{tags:['form-mastered'],bonus:{control:6}})
 ],{late:true,after:'power-drawback',requires:forms(1),note:'Only characters who awakened a transformation roll its limit.'})
];

// Starting values for the new stats, derived from the race's base stats when the race is rolled.
export const derivedStats={
 endurance:{durability:.6,will:.4},agility:{speed:1},reflexes:{speed:.5,skill:.5},
 iq:{control:.5,skill:.5},battleIq:{skill:.6,will:.4},wisdom:{will:.7,potential:.3},resistance:{will:.6,control:.4},mastery:{skill:.5}
};
// Ruleset 2 combat effectiveness adds the new physical and combat stats. Ruleset 1 keeps rating.combat.
export const combatV2={power:.18,speed:.12,durability:.1,control:.1,skill:.12,will:.05,battleIq:.1,reflexes:.06,agility:.06,endurance:.05,mastery:.06};
export const STAT_LABELS={power:'Strength',speed:'Speed',durability:'Durability',endurance:'Endurance',agility:'Agility',reflexes:'Reflexes',
 iq:'IQ',battleIq:'Battle IQ',wisdom:'Wisdom',resistance:'Mental resistance',potential:'Potential',control:'Control',skill:'Skill',will:'Willpower',mastery:'Weapon mastery'};
// Readable names for profile tags that several options share (used when explaining gates and odds).
export const TAG_LABELS={'align-good':'a good alignment','align-evil':'an evil alignment','align-lawful':'a lawful alignment','align-chaotic':'a chaotic alignment','align-neutral':'a neutral alignment',
 armed:'an armed fighting style',unarmed:'an unarmed fighting style','iq-genius':'genius IQ','battle-genius':'battle genius','iron-mind':'an iron mind','weapon-master':'weapon mastery',
 'short-lived':'a shortened life','capital-born':'a capital homeland','frontier-born':'a frontier homeland','sanctum-born':'a sanctum homeland','port-born':'a port homeland',dim:'a very low IQ',
 'zero-battle-iq':'zero battle IQ','fragile-mind':'a fragile psyche'};

// ── Ruleset 3 ────────────────────────────────────────────────────────────────────────────────────────────────
// Strength, speed, fighting skill and a weapon answer for every character. They draw from their own "extra"
// stream, so a seed keeps its ruleset 2 results, and they are late: the original stats they move can't open or
// close a transformation. build-catalog places them before the first late ruleset 2 wheel.
const BONUS=[-15,-7,0,7,15,25];
const combatBand=(id,name,slot,labels)=>({id,name,since:3,stream:'extra',group:'attribute',slot,reactionCategory:'attribute',requires:{},late:true,
 note:`Every character rolls ${name.toLowerCase()}. It starts from the race's base stats; this roll moves it up or down.`,
 options:BAND.map(([key,weight],i)=>o(key,labels[i],weight,{bonus:BONUS[i]?{[slot]:BONUS[i]}:{}}))});
export const combatWheels=[
 {...combatBand('strength','Strength','power',['Struggles with a full bucket','Below average strength','Average strength','Breaks stone','Levels buildings','Cracks mountains']),until:9},
 {id:'might',name:'Strength',since:10,stream:'extra',group:'attribute',slot:'power',reactionCategory:'attribute',requires:{},late:true,
  note:'Every character rolls a strength from weak to boundless. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.',options:might},
 {...combatBand('speed','Speed','speed',['Painfully slow','Below average speed','Average speed','Faster than the eye','Breaks the sound barrier','Outruns lightning']),until:7},
 {id:'velocity',name:'Speed',since:8,stream:'extra',group:'attribute',slot:'speed',reactionCategory:'attribute',requires:{},late:true,
  note:'Every character rolls a speed from slow to boundless. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.',options:velocity},
 combatBand('fighting-skill','Fighting skills','skill',['Can’t throw a punch','Sloppy','Capable','Skilled','Elite','Legendary']),
 {id:'unarmed-weapon',name:'Weapon',since:3,stream:'extra',group:'combat',slot:'sidearm',reactionCategory:'combat',requires:not(has('armed')),late:true,
  note:'Characters who carry no weapon roll how they fight without one.',
  options:[o('fists','Bare fists',40),o('kicks','Kicks and knees',20),o('grapple','Grappling holds',18),o('improvised','Whatever is within reach',16),o('whole-body','Their whole body is the weapon',6)]}
];

// ── Ruleset 4 ────────────────────────────────────────────────────────────────────────────────────────────────
// Power (supernatural output) and Power mastery (control) are their own attributes: no stat bonus, no weightIf,
// their own "magnitude" stream. Abilities stay what they are; these say how big and how controlled they are.
// rank orders the tiers so journey training never lowers them.
const scale=(id,name,slot,note,rows)=>({id,name,since:4,stream:'magnitude',group:'ability',slot,reactionCategory:'ability',requires:{},late:true,note,
 options:rows.map(([key,label,weight,description],rank)=>({...o(key,label,weight,{description}),rank}))});
export const magnitudeWheels=[
 scale('power-level','Power','powerLevel','How much supernatural output your abilities have. Separate from physical strength.',[
  ['nonexistent','Nonexistent',5,'No supernatural output. Abilities barely register.'],
  ['faint','Faint',11,'Effects stay within arm’s reach.'],
  ['human','Human level',15,'Effects a person could match with tools.'],
  ['building','Building level',16,'Effects can bring down a building.'],
  ['city','City level',13,'Effects can cover a city.'],
  ['island','Island level',10,'Effects can erase an island.'],
  ['country','Country level',8,'Effects reach across a nation.'],
  ['continent','Continent level',6,'Effects can reshape a continent.'],
  ['planet','Planet level',5,'Effects can engulf a planet.'],
  ['star','Star level',4,'Effects rival a star.'],
  ['solar-system','Solar system level',2.6,'Effects span a solar system.'],
  ['galaxy','Galaxy level',1.8,'Effects span a galaxy.'],
  ['universal','Universal',1.2,'Effects fill a universe.'],
  ['multiversal','Multiversal',.8,'Effects cross multiple universes.'],
  ['outerversal','Outerversal',.4,'Effects act from beyond space and time.'],
  ['boundless','Boundless',.2,'Effects have no limit; whole realities fit inside them.']
 ]),
 scale('power-mastery','Power mastery','powerMastery','How well you control your abilities. Rolled separately from Power.',[
  ['none','No control',8,'Abilities fire on their own.'],
  ['unstable','Unstable',17,'Often misfires or overshoots.'],
  ['shaky','Shaky',23,'Works when calm and focused.'],
  ['competent','Competent',26,'Reliable in ordinary use.'],
  ['precise','Precise',15,'Fine control, even under pressure.'],
  ['masterful','Masterful',8,'Bends abilities into new techniques.'],
  ['perfect','Perfect control',3,'Not a trace of output is wasted.']
 ])
];
