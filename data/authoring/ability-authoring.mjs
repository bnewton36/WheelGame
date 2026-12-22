// Content authoring for creation ruleset 5: additional abilities (eligibility, count, ability type).
// scripts/build/build-catalog.mjs merges these wheels into data/catalog.json; the runtime never imports this file.
//
// Each category lists its types by tier, separated by "|": common, uncommon, rare, epic, mythic.
const TIERS=[['common',20],['uncommon',10],['rare',4],['epic',1.5],['mythic',.5]];
const CATEGORIES=[
 ['elemental','Elemental','shapes a natural element',
  'Fire Manipulation|Water Manipulation|Earth Manipulation|Wind Manipulation|Ice Manipulation|Lightning Manipulation|Plant Manipulation|Sand Manipulation|Smoke Manipulation|Mist Manipulation',
  'Metal Manipulation|Lava Manipulation|Glass Manipulation|Crystal Manipulation|Light Manipulation|Darkness Manipulation|Mud Manipulation|Ash Manipulation|Steam Manipulation|Storm Calling|Snow Manipulation|Salt Manipulation',
  'Plasma Manipulation|Magnetism Manipulation|Sound Manipulation|Acid Generation|Tidal Command|Seismic Manipulation|Wood Style Growth|Obsidian Forging|Aurora Weaving',
  'Black Flames|Absolute Zero|Solar Fire|Lunar Light|Weather Dominion','Primordial Elements|Antimatter Flame'],
 ['body','Body','changes what the body can do',
  'Enhanced Strength|Enhanced Speed|Enhanced Durability|Enhanced Senses|Night Vision|Wall Crawling|Water Breathing|Elasticity|Claw Growth|Hardened Skin|Prehensile Hair',
  'Regeneration|Size Manipulation|Animal Transformation|Shapeshifting|Extra Arms|Wing Growth|Bone Manipulation|Poison Body|Camouflage|Density Control|Liquid Body',
  'Rapid Adaptation|Body Splitting|Metal Body|Gas Body|Muscle Overdrive|Blood Manipulation|Cell Manipulation|Invulnerable Skin|Organ Redundancy',
  'Elemental Body|Reactive Evolution|Perfect Body Control|Damage Storage','Infinite Regeneration|Absolute Adaptation'],
 ['mind','Mind','acts on thought and perception',
  'Empathy|Danger Intuition|Photographic Memory|Animal Speech|Lie Detection|Calming Aura|Dream Peeking|Language Comprehension',
  'Telepathy|Telekinesis|Illusion Casting|Fear Inducement|Hypnosis|Emotion Manipulation|Psychometry|Tactical Precognition|Mental Shield',
  'Memory Manipulation|Mind Control|Dream Walking|Astral Projection|Sensory Theft|Hive Mind|Psychic Constructs|Combat Simulation',
  'Perfect Copying|Personality Rewriting|Collective Unconscious Access','Omniscient Sight|Absolute Command'],
 ['motion','Movement','moves its user or their targets',
  'Levitation|Super Jumping|Air Walking|Surface Sliding|Sprint Bursts|Grappling Threads|Phasing Step',
  'Flight|Teleportation|Intangibility|Momentum Control|Shadow Travel|Mirror Travel|Burrowing|Blink Strikes',
  'Portal Creation|Position Swapping|Vector Manipulation|Friction Control|Lightspeed Dash|Lightning Body Travel',
  'Omnipresent Step|Inertia Erasure','Anywhere at Once'],
 ['space','Space & gravity','bends distance, space and weight',
  'Pocket Storage|Distance Sense|Item Retrieval',
  'Gravity Manipulation|Barrier Creation|Spatial Cutting|Distance Compression',
  'Gravity Wells|Spatial Manipulation|Dimensional Pockets|Space Folding|Black Hole Spheres',
  'Territory Creation|Dimension Hopping|Spatial Severance|Infinite Distance Barrier','Pocket Universe Creation|Singularity Command'],
 ['time','Time & fate','bends time, chance and causality',
  'Perfect Timing|Lucky Streaks|Age Sense',
  'Time Perception Acceleration|Probability Nudging|Object Rewind|Brief Foresight',
  'Time Slowing|Self Acceleration|Fate Reading|Luck Manipulation|Time Skip|Echo Attacks',
  'Time Stop|Personal Time Rewind|Future Editing|Causality Reversal','Temporal Dominion|Fate Rewriting|Timeline Branching'],
 ['energy','Energy','generates and commands raw energy',
  'Energy Blasts|Energy Weapons|Aura Cloak|Energy Sensing|Healing Light|Sparks of Force',
  'Energy Absorption|Energy Shields|Explosive Touch|Kinetic Charging|Life Force Transfer|Soul Sight|Sealing Arts',
  'Energy Nullification|Soul Manipulation|Life Drain|Nuclear Manipulation|Radiation Control|Power Bestowal',
  'Ability Theft|Power Negation Field|Soul Harvest|Energy Infinity','Ability Creation|Source Energy'],
 ['creation','Creation & summoning','makes things or calls them',
  'Familiar Summoning|Tool Conjuring|Paper Animation|Ink Creatures|Thread Creation|Chalk Constructs',
  'Weapon Conjuring|Shadow Puppets|Clone Creation|Golem Crafting|Beast Summoning|Barrier Talismans|Trap Sigils',
  'Necromancy|Spirit Army|Matter Transmutation|Artificial Life|Living Weapons|Contract Demons',
  'Matter Creation|Legendary Hero Summoning|World Drawing','Creation from Nothing|Genesis'],
 ['curse','Curses & afflictions','marks, binds and afflicts targets',
  'Minor Hexes|Itch Curse|Poison Generation|Disease Sense|Binding Threads|Silence Mark',
  'Paralysis Touch|Decay Touch|Blood Curse|Nightmare Curse|Petrifying Gaze|Weakness Infliction',
  'Death Mark|Pain Transfer|Aging Touch|Plague Manipulation|Oath Enforcement|Curse Reflection',
  'Instant Death Gaze|Entropy Manipulation|Sin Judgement','Erasure|Unbreakable Law of Death'],
 ['science','Quantum & physics','rewrites physical rules',
  'Static Charge|Heat Sense|Vibration Sense',
  'Thermal Exchange|Pressure Control|Light Refraction|Elasticity Transfer',
  'Atomic Disassembly|Quantum Tunneling|Frequency Shattering|Energy Conversion|Nanite Swarm',
  'Quantum Superposition|Quantum Entanglement Strikes|Entropy Reversal|Physical Constant Editing','Quantum Reality Collapse'],
 ['reality','Reality','overrides how things are',
  'Small Wishes|Prop Summoning',
  'Illusion Made Solid|Rule Declaration|Story Sense',
  'Probability Warping|Dream Manifestation|Law Bending|Painting Into Life',
  'Reality Warping|Wish Granting|Fiction Manipulation|Law Creation','Absolute Reality Warping|Authorial Control'],
 ['concept','Conceptual','commands an idea itself',
  'Silence Aura|Presence Fading',
  'Sharpness Bestowal|Weight of Words|Name Binding',
  'Concept of Cutting|Concept of Distance|Concept of Rest|Promise Manifestation|Truth Enforcement',
  'Concept of Victory|Concept of Death|Concept of Freedom|Concept of Boundaries','Concept of Infinity|Concept of Nothingness|Concept of Existence'],
 ['odd','Unconventional','works in ways nobody expects',
  'Bubble Manipulation|Cooking Magic|Perfect Parking|Sock Summoning|Rubber Duck Command|Bread Manipulation|Cheese Manipulation|Instant Naps|Pigeon Whispering|Glitter Explosions|Infinite Snacks|Spoon Bending|Soap Slicking',
  'Music Weaving|Dance Combat Magic|Card Manipulation|Dice Fate|Toy Animation|Sticker Sealing|Balloon Constructs|Meme Summoning|Comedic Timing|Vending Machine Call',
  'Cartoon Physics|Food Alchemy|Game Menu Access|Save Point Creation|Plot Armor',
  'Fourth Wall Breaking|Respawn|Stat Screen Editing','Protagonist Privilege']
];
const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const ABILITY_TYPES=CATEGORIES.flatMap(([category,label,verb,...tiers])=>tiers.flatMap((list,i)=>list.split('|').map(name=>
 ({id:slug(name),name,category,categoryLabel:label,tier:TIERS[i][0],weight:TIERS[i][1],verb}))));

// odds = the share of the wheel at least as scarce as this outcome. Effects and reactions use it, because on a
// wheel of hundreds every single slice is small. Gameplay probability is still weight / total.
const total=ABILITY_TYPES.reduce((n,a)=>n+a.weight,0);
const oddsFor=weight=>ABILITY_TYPES.reduce((n,a)=>n+(a.weight<=weight?a.weight:0),0)/total;

const o=(id,name,weight,extra={})=>({id,name,weight,tags:[],bonus:{},requires:{},description:'',appearance:'',...extra});
const w=(id,name,slot,options,extra={})=>({id,name,since:5,stream:'gifts',group:'ability',...(slot?{slot}:{}),reactionCategory:'ability',requires:{},late:true,...extra,options});
export const MAX_GIFTS=5;
export const giftWheels=[
 w('gift-eligibility','Powers (additional)?','giftEligibility',[o('yes','Yes',50,{tags:['gifted']}),o('no','No',50)],
  {note:'Whether this character receives abilities beyond those of their race and disciplines.'}),
 w('gift-count','How many powers?','giftCount',[['one','One',50],['two','Two',27],['three','Three',14],['four','Four',6],['five','Five',3]]
  .map(([id,name,weight],i)=>o(id,name,weight,{tags:Array.from({length:i+1},(_,k)=>`gifts-${k+1}`)})),
  {requires:{tags:['gifted']},note:'Rolled only by characters who receive additional abilities.'}),
 ...Array.from({length:MAX_GIFTS},(_,k)=>w(`gift-${k+1}`,'What’s your power?',null,ABILITY_TYPES.map(a=>o(a.id,a.name,a.weight,
   {tags:[`gift:${a.id}`],requires:{not:{tags:[`gift:${a.id}`]}},category:a.category,categoryLabel:a.categoryLabel,tier:a.tier,odds:oddsFor(a.weight),description:`${a.categoryLabel}: ${a.verb}.`})),
  {requires:{tags:[`gifts-${k+1}`]},gift:true,note:'An additional ability. It is never one the character already has.'}))
];
