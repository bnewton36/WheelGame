// Content authoring for the life journey that follows character creation (see docs/systems/JOURNEY.md).
// scripts/build/build-catalog.mjs writes this into data/catalog.json as `journey`; the runtime never imports this file.
//
// Wheel fields
//   options                 its own outcomes, or `reuse` an existing wheel: a profile wheel id ('iq'), '@powers' or '@races'
//   floor                   (reuse) only outcomes at least as good as the current one: training never makes you worse
//   capture                 remember the result as a variable for later text, e.g. {partner}
//   then / thenMap          wheel(s) that follow this wheel, or follow a specific outcome
//   story, max              an ongoing storyline: spins again until an `end` outcome; resolves after `max` events
// Option fields
//   requires / weightIf     engine rules over stats and tags. Story flags are tags "story:<flag>"; held items are
//                           tags "life:<kind>" (life:weapon, life:ally, life:partnered, life:can-awaken …)
//   sets / clears           story flags for later events in the same storyline
//   then                    wheel(s) to spin next; inside a storyline, the story resumes afterwards only if listed
//   end                     resolves the storyline
//   tone                    good | bad | neutral | chaos (commentary and reactions read it)
//   effects                 stats {stat: delta, '$focus': delta}, add/remove tags, gain/lose items, mark (append to an
//                           item), title, accomplishment, years, vars, awaken (a dormant or eligible transformation),
//                           end ('retired' | 'fallen'). Text may use {option} and captured variables.
const has=(...tags)=>({tags}),flag=f=>has(`story:${f}`),notFlag=f=>({not:flag(f)}),min=(stat,value)=>({min:{[stat]:value}});
const all=(...rules)=>({all:rules}),any=(...rules)=>({any:rules}),not=rule=>({not:rule});
const when=(rule,times)=>({when:rule,times}),after=(events,times)=>when(min('storyEvents',events),times);
/** o(id, name, weight, extra) */
const o=(id,name,weight,extra={})=>({id,name,weight,tone:extra.tone??'neutral',...extra});
const w=(id,name,options,extra={})=>({id,name,group:extra.story?'story':'journey',...extra,...(options?{options}:{})});
const gain=(kind,name,detail,extra={})=>({kind,name,...(detail?{detail}:{}),...extra});

// Endings resolve faster the longer a storyline runs.
// A discovered secret is a cliffhanger: the relationship rarely ends before the letters are dealt with.
const unresolved=[when(flag('letters'),.3)];
const ending=(times=[[3,2],[5,3]])=>times.map(([n,x])=>after(n,x));

const TITLES=[
 ['iron-wanderer','The Iron Wanderer',10],['ashen-blade','The Ashen Blade',8,{weightIf:[when(has('armed'),2)]}],['quiet-storm','The Quiet Storm',9],
 ['nameless','The Nameless One',10],['last-light','The Last Light',6],['crimson-fang','The Crimson Fang',7],['silver-oath','The Silver Oath',7],
 ['unbroken','The Unbroken',6,{weightIf:[when(min('durability',60),3)]}],['flame-sovereign','The Flame Sovereign',4],['frost-warden','The Frost Warden',5],
 ['wandering-sage','The Wandering Sage',6,{weightIf:[when(min('wisdom',60),3)]}],['grinning-fox','The Grinning Fox',7],['bone-collector','The Bone Collector',5],
 ['gentle-giant','The Gentle Giant',5],['laughing-ghost','The Laughing Ghost',6],['storm-caller','The Storm Caller',5],['black-lotus','The Black Lotus',4],
 ['oathbreaker','The Oathbreaker',4],['dawnbringer','The Dawnbringer',4],['hollow-king','The Hollow King',3],['moon-eater','The Moon Eater',2],
 ['mastermind','The Mastermind',4,{weightIf:[when(min('iq',70),4)]}],['walking-disaster','The Walking Disaster',6,{tone:'chaos'}],
 ['tavern-legend','The Tavern Legend',7],['lucky-idiot','The Lucky Idiot',5,{tone:'chaos',weightIf:[when({max:{iq:30}},3)]}],
 ['dragon-slayer','The Dragon Slayer',2],['white-reaper','The Pale Reaper',3],['emperor-of-ash','Emperor of Ash',1.5,{tone:'good'}],
 ['god-of-war','God of War',.8,{tone:'good'}],['world-ender','The World Ender',.4,{tone:'good'}],['unwritten','The Unwritten',.25,{tone:'good'}],
 ['bread-knight','Knight of Bread',3,{tone:'chaos'}],['professional-loser','Professional Loser',3,{tone:'bad'}],['chosen-one','The Chosen One',1,{tone:'good'}]
].map(([id,name,weight,extra={}])=>o(id,name,weight,{...extra,effects:{title:name}}));

// Attribute training reopens the profile wheel, never below the current result.
const trainable=[['endurance','endurance','Endurance'],['agility','agility','Agility'],['reflexes','reflexes','Reflexes'],['battle-iq','battleIq','Battle IQ'],
 ['wisdom','wisdom','Meditation'],['mental-resistance','resistance','Mental fortitude']];

const GODLY=[
 ['rift-cleaver','Rift Cleaver','Splits space; nothing is too far to cut',{power:12,skill:6},8],
 ['dawnspire','Dawnspire Lance','Never misses while the sun is up',{power:10,speed:8},8],
 ['chronoedge','Chronoedge','Stops time for one heartbeat per swing',{speed:15,skill:6},5],
 ['soulthread','Soulthread Bow','Its arrows follow a soul, not a body',{skill:12,control:6},7],
 ['ember-crown','Ember Crown Blade','Reignites its wielder once after death',{durability:12,will:8},6],
 ['tidecaller','Tidecaller Trident','Commands every ocean it has touched',{control:14,power:6},7],
 ['gravemourn','Gravemourn Scythe','Reaps the strength of whoever it cuts',{power:14,durability:4},6],
 ['mirrorveil','Mirrorveil Daggers','Reflect any technique back at its caster',{skill:10,speed:8},7],
 ['starforged','Starforged Gauntlets','Each punch lands with the weight of a falling star',{power:16},6],
 ['worldroot','Worldroot Staff','Draws power from every living thing nearby',{control:12,potential:8},6],
 ['thunderhowl','Thunderhowl Hammer','Every strike calls a storm',{power:12,durability:8},6],
 ['nullbrand','Nullbrand','Erases any ability it touches',{power:15,control:15,skill:15},1.5]
].map(([id,name,ability,stats,weight])=>o(id,name,weight,{tone:'good',description:ability,effects:{stats,gain:[gain('weapon',name,`Godly weapon · ${ability}`),gain('power',`${name}: ${ability}`,'Godly weapon ability')],add:['godly-weapon'],accomplishment:`Claimed the godly weapon ${name}`}}));

const SPELLS=[
 ['mirror-step','Mirror Step','Swap places with your own reflection',{speed:6}],['starfall','Starfall Lance','Calls a spear of light from orbit',{power:8}],
 ['grave-whisper','Grave Whisper','Ask the dead one question',{control:6}],['gravity-well','Gravity Well','Makes the ground ten times heavier',{control:8}],
 ['ember-swarm','Ember Swarm','A thousand burning moths',{power:6,control:3}],['soul-anchor','Soul Anchor','Pins a spirit in place',{control:7}],
 ['echo-blade','Echo Blade','Every cut repeats a second later',{skill:7}],['blink','Blink','Teleport three steps',{speed:8}],
 ['iron-skin','Iron Skin','Turns skin to living metal',{durability:8}],['time-loop','Seven-Second Loop','Rewinds the last seven seconds',{skill:6,control:6},2],
 ['dragon-voice','Dragon Voice','Your shout becomes fire',{power:9},4],['nap-spell','Instant Nap','Puts anyone to sleep, including you',{control:4},5]
].map(([id,name,detail,stats,weight=8])=>o(id,name,weight,{tone:'good',description:detail,effects:{stats,gain:gain('spell',name,detail)}}));

export const journey={
 first:'title',main:'action',maxActions:40,chainLimit:14,
 start:{wealth:{outcast:6,commoner:22,merchant:45,gentry:60,royal:88,fugitive:10,'temple-ward':18,default:25},renown:{outcast:2,royal:40,gentry:20,merchant:12,fugitive:15,default:8}},
 wheels:[
  w('title','What’s your title?',TITLES,{note:'Your story so far earns a title. Traits shift the odds.'}),

  // ── The main wheel ────────────────────────────────────────────────────────────────────────────
  w('action','What do you do now?',[
   o('study','Study',7,{requires:has('profiled'),then:'study'}),
   o('train','Train',9,{then:'train-focus'}),
   o('weapon-enhance','Weapon Enhancement',6,{requires:has('life:weapon'),then:'weapon-forge'}),
   o('weapon-get','Get a Weapon',4,{requires:not(has('life:weapon')),then:'weapon-acquire'}),
   o('learn-power','Learn a Power',7,{then:'learn-power'}),
   o('invent-spell','Invent a Spell',5,{then:'invent-spell'}),
   o('relationship','Start a Relationship',6,{requires:not(has('life:partnered')),then:'partner-race'}),
   o('allies','Gather Allies',6,{then:'allies'}),
   o('treasure','Find a Treasure',7,{then:'treasure'}),
   o('war','Go to War',5,{then:'war-side'}),
   o('prison','Go to Prison',3,{then:'prison-reason',weightIf:[when(any(has('outlaw'),has('deserter'),has('fugitive')),3)]}),
   o('organization','Create an Organization',4,{requires:not(has('life:organization')),then:'org-type'}),
   o('quest','Complete a Quest',7,{then:'quest-type'}),
   o('business','Start a Business',4,{requires:not(has('life:business')),then:'business-type'}),
   o('rank','Rise in Rank',5,{then:'rank'}),
   o('explore','Explore',7,{then:'explore'}),
   o('buy','Buy Something',4,{requires:min('wealth',20),then:'buy'}),
   o('teacher','Hire a Teacher',4,{requires:min('wealth',15),then:'teacher'}),
   o('rival','Face a Rival',4,{then:'rival-race'}),
   o('retire','Retire',4,{requires:min('actions',2),weightIf:[when(min('actions',5),2),when(min('actions',8),2),when(min('actions',12),2),when(min('actions',18),3)],effects:{end:'retired'}})
  ],{note:'Every deed changes the character. Retiring ends the journey, and gets likelier the longer you live.'}),

  // ── Simple actions ────────────────────────────────────────────────────────────────────────────
  w('study','What’s your IQ?',null,{reuse:'iq',note:'Studying reopens the IQ wheel. The new result replaces the old one, for better or worse.'}),
  w('learn-power','What’s your power?',null,{reuse:'@powers',note:'Every power you are eligible for and do not know yet.'}),
  w('train-focus','What do you train?',[
   o('power','Strength',10,{then:'train-gains'}),o('speed','Speed',10,{then:'train-gains'}),o('durability','Durability',9,{then:'train-gains'}),
   o('control','Energy control',8,{then:'train-gains'}),o('skill','Technique',8,{then:'train-gains'}),o('will','Willpower',6,{then:'train-gains'}),
   ...trainable.map(([wheel,,label])=>o(wheel,label,6,{requires:has('profiled'),then:`train-${wheel}`})),
   o('weapon-drills','Weapon drills',6,{requires:all(has('profiled'),has('armed')),then:'train-mastery'}),
   o('power-level','Push your power further',8,{requires:has('life:powered'),then:'train-power-level'}),
   o('power-mastery','Ability control',8,{requires:has('life:powered'),then:'train-power-mastery'}),
   o('slack','Skip training, take a nap',3,{tone:'bad',effects:{stats:{will:-2}}})
  ],{capture:'focus'}),
  ...trainable.map(([wheel,,label])=>w(`train-${wheel}`,`What’s your ${label.toLowerCase()} now?`,null,{reuse:wheel,floor:true})),
  w('train-power-level','What’s your power level now?',null,{reuse:'power-level',floor:true}),
  w('train-power-mastery','What’s your power mastery now?',null,{reuse:'power-mastery',floor:true}),
  w('train-mastery','What’s your weapon mastery?',null,{reuse:'weapon-mastery',floor:true}),
  w('train-gains','How does the training go?',[
   o('breakthrough','Breakthrough',16,{tone:'good',effects:{stats:{'$focus':12}}}),
   o('solid','Solid gains',40,{tone:'good',effects:{stats:{'$focus':6}}}),
   o('plateau','Hit a plateau',20,{tone:'bad'}),
   o('injury','Training injury',10,{tone:'bad',effects:{stats:{'$focus':-4},gain:gain('weakness','Old training injury','Never healed right')}}),
   o('awaken','Hidden potential awakens',7,{tone:'good',requires:has('life:can-awaken'),effects:{awaken:true,accomplishment:'Awakened {awakened} through training'}}),
   o('master-appears','A master notices you',5,{tone:'good',then:'learn-power'})
  ]),

  // ── Weapons ───────────────────────────────────────────────────────────────────────────────────
  w('weapon-acquire','What’s your weapon?',null,{reuse:'weapon',thenMap:{godly:'godly-weapon'}}),
  w('weapon-forge','What happens to your weapon?',[
   o('sharpen','Sharpened to perfection',28,{tone:'good',effects:{stats:{skill:4},mark:{kind:'weapon',detail:'Sharpened'}}}),
   o('enchant','Enchanted',20,{tone:'good',effects:{stats:{power:6,control:2},mark:{kind:'weapon',detail:'Enchanted'}}}),
   o('drills','Mastery training',16,{tone:'good',requires:has('profiled'),then:'train-mastery'}),
   o('awakened','The weapon awakens',6,{tone:'good',then:'godly-weapon'}),
   o('shattered','Shattered',9,{tone:'bad',effects:{lose:{kind:'weapon',reason:'Shattered'}}}),
   o('stolen','Stolen by a thief',7,{tone:'bad',effects:{lose:{kind:'weapon',reason:'Stolen'}},then:'rival-race'}),
   o('cursed','Cursed upgrade',6,{tone:'chaos',effects:{stats:{power:10},mark:{kind:'weapon',detail:'Cursed'},gain:gain('weakness','Cursed blade hunger','The weapon wants blood')}})
  ]),
  w('godly-weapon','What is the weapon?',GODLY,{note:'A weapon forged by or for a god. Each carries a unique ability.'}),

  // ── Spells ────────────────────────────────────────────────────────────────────────────────────
  w('invent-spell','What spell do you invent?',SPELLS,{capture:'spell',then:'spell-test'}),
  w('spell-test','Does the spell work?',[
   o('works','Works perfectly',38,{tone:'good'}),
   o('signature','Becomes a signature move',14,{tone:'good',effects:{stats:{renown:10},accomplishment:'Invented the spell {spell}'}}),
   o('backfire','Backfires',18,{tone:'bad',effects:{lose:{kind:'spell',reason:'Backfired'},stats:{will:-3},gain:gain('weakness','Spell scar','A reminder of {spell}')}}),
   o('forbidden','Declared forbidden magic',10,{tone:'chaos',effects:{stats:{renown:-8,power:4},add:['outlaw']}}),
   o('unstable','Works, but unstable',12,{tone:'chaos',effects:{stats:{power:4},gain:gain('weakness','Unstable magic','{spell} misfires under stress')}}),
   o('taught','Taught to a generation',6,{tone:'good',effects:{stats:{renown:15},accomplishment:'Taught {spell} to a generation of students'}})
  ]),

  // ── Relationships ─────────────────────────────────────────────────────────────────────────────
  w('partner-race','What’s the race?',null,{reuse:'@races',capture:'partner',then:'relationship',note:'Your partner can come from any world.'}),
  w('relationship','What happens with the relationship?',[
   o('secret','Secret relationship',16,{requires:all(notFlag('secret'),notFlag('public')),sets:['secret']}),
   o('true-love','True love',12,{requires:notFlag('love'),sets:['love'],tone:'good'}),
   o('disapproval','Family disapproval',10,{requires:notFlag('disapproval'),sets:['disapproval'],tone:'bad'}),
   o('investigation','Someone starts investigating them',18,{requires:all(flag('secret'),notFlag('investigated')),weightIf:[when(flag('suspected'),2)],sets:['investigated'],tone:'bad'}),
   o('neighbor','A neighbor becomes suspicious',8,{requires:all(flag('secret'),notFlag('suspected')),sets:['suspected'],tone:'bad'}),
   o('friend-hides','A trusted friend helps hide them',8,{requires:flag('secret'),sets:['covered'],clears:['suspected'],tone:'good'}),
   o('letters','Love letters are discovered',10,{requires:all(any(flag('investigated'),flag('suspected')),notFlag('letters')),weightIf:[when(flag('investigated'),4)],sets:['letters'],tone:'bad'}),
   o('letters-burned','The letters are burned',30,{requires:flag('letters'),clears:['letters','investigated','suspected'],sets:['covered'],tone:'good'}),
   o('families-find-out','Their families discover their true feelings',8,{requires:all(flag('secret'),any(flag('investigated'),flag('letters'),flag('suspected'))),weightIf:[when(flag('letters'),2.5)],clears:['secret'],sets:['public','disapproval'],tone:'chaos'}),
   o('confrontation','The parents confront them',8,{requires:all(flag('disapproval'),notFlag('confronted')),sets:['confronted'],tone:'bad'}),
   o('go-public','They go public',8,{requires:all(flag('secret'),flag('covered')),clears:['secret'],sets:['public'],tone:'good'}),
   o('protect','They protect each other',8,{requires:notFlag('protected'),sets:['protected','love'],tone:'good'}),
   o('rival-love','A rival for their heart appears',6,{requires:notFlag('rival-love'),sets:['rival-love'],tone:'chaos'}),
   // Endings
   o('marriage','Marriage',8,{end:true,tone:'good',requires:all(min('storyEvents',2),any(flag('love'),flag('public'),min('storyEvents',4))),weightIf:[...unresolved,when(flag('love'),2),when(flag('confronted'),.5),...ending([[4,2],[6,3]])],
    effects:{gain:gain('relationship','{partner}','Married',{bond:true}),stats:{will:4},accomplishment:'Married a {partner}'}}),
   o('elope','They elope',5,{end:true,tone:'chaos',requires:any(flag('disapproval'),flag('confronted')),weightIf:[...unresolved,when(flag('confronted'),3)],
    effects:{gain:gain('relationship','{partner}','Eloped together',{bond:true}),stats:{renown:-5},accomplishment:'Eloped with a {partner}'}}),
   o('forever-secret','A love kept secret forever',4,{end:true,tone:'neutral',requires:all(flag('secret'),flag('covered')),weightIf:[...unresolved,...ending()],
    effects:{gain:gain('relationship','{partner}','Secret partner',{bond:true})}}),
   o('soul-bond','Soul bond',2,{end:true,tone:'good',requires:flag('love'),weightIf:[...unresolved,when(flag('protected'),2)],
    effects:{gain:gain('relationship','{partner}','Soul-bonded',{bond:true}),stats:{will:12,potential:5},add:['soulbound'],accomplishment:'Forged a soul bond with a {partner}'}}),
   o('power-couple','Power couple',4,{end:true,tone:'good',requires:all(min('storyEvents',2),any(flag('public'),flag('love'))),weightIf:[...unresolved,...ending([[4,2],[6,3]])],
    effects:{gain:gain('relationship','{partner}','Power couple',{bond:true}),stats:{renown:10,power:3}}}),
   o('betrayal','Betrayal',6,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[...unresolved,when(flag('rival-love'),3),...ending()],
    effects:{gain:gain('relationship','{partner}','Betrayed them'),stats:{will:-4},add:['heartbroken']}}),
   o('one-sided','It was one-sided love',4,{end:true,tone:'bad',weightIf:unresolved,requires:all(not(flag('love')),min('storyEvents',2)),effects:{gain:gain('relationship','{partner}','Unrequited'),stats:{will:-3}}}),
   o('breakup','They break up',7,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[...unresolved,when(flag('disapproval'),2),...ending([[4,2]])],effects:{gain:gain('relationship','{partner}','Broke up')}}),
   o('sacrifice','A fatal sacrifice',2,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[...unresolved,when(flag('protected'),2)],
    effects:{gain:gain('relationship','{partner}','Died saving them'),stats:{will:10},add:['grieving'],accomplishment:'Was saved by a {partner} who gave everything'}})
  ],{story:'relationship',max:8}),

  // ── Allies ────────────────────────────────────────────────────────────────────────────────────
  w('allies','Who joins your side?',[
   o('knight','A loyal knight',14,{tone:'good',effects:{gain:gain('ally','A loyal knight')}}),
   o('thief','A charming thief',12,{tone:'good',effects:{gain:gain('ally','A charming thief')}}),
   o('healer','A wandering healer',12,{tone:'good',effects:{gain:gain('ally','A wandering healer'),stats:{durability:3}}}),
   o('beast','A talking beast',8,{tone:'chaos',effects:{gain:gain('ally','A talking beast')}}),
   o('mage','An exiled mage',9,{tone:'good',effects:{gain:gain('ally','An exiled mage'),stats:{control:3}}}),
   o('noble','A disgraced noble',8,{tone:'neutral',effects:{gain:gain('ally','A disgraced noble'),stats:{wealth:8}}}),
   o('old-enemy','An old enemy',6,{tone:'chaos',effects:{gain:gain('ally','A former enemy')}}),
   o('army','A whole army',2,{tone:'good',effects:{gain:gain('ally','An entire army'),stats:{renown:15},accomplishment:'Raised an army'}}),
   o('nobody','Nobody shows up',9,{tone:'bad',effects:{stats:{renown:-3}}})
  ],{then:'ally-bond'}),
  w('ally-bond','How loyal are they?',[
   o('loyal','Loyal to the end',30,{tone:'good'}),
   o('best-friend','Becomes a best friend',18,{tone:'good',effects:{stats:{will:4},mark:{kind:'ally',detail:'Best friend'}}}),
   o('spy','Secretly a spy',10,{tone:'neutral',effects:{add:['traitor-ally']}}),
   o('saves-life','Saves your life',10,{tone:'good',effects:{mark:{kind:'ally',detail:'Saved your life'},accomplishment:'Survived an assassination thanks to an ally'}}),
   o('leaves','Leaves after an argument',12,{tone:'bad',effects:{lose:{kind:'ally',reason:'Left after an argument'}}}),
   o('mentor','Turns out to be a master',6,{tone:'good',then:'learn-power'})
  ]),

  // ── Treasure ──────────────────────────────────────────────────────────────────────────────────
  w('treasure','What’s in the treasure?',[
   o('gold','A hoard of gold',20,{tone:'good',effects:{stats:{wealth:25}}}),
   o('grimoire','An ancient grimoire',9,{tone:'good',then:'learn-power'}),
   o('cursed-relic','A cursed relic',8,{tone:'chaos',effects:{stats:{power:8},gain:[gain('relic','A cursed relic','Power at a price'),gain('weakness','Relic curse','Whispers at night')]}}),
   o('realm-key','A realm key',6,{tone:'good',effects:{accomplishment:'Opened a portal to a hidden realm',vars:{place:'a hidden realm'}},then:'explore-find'}),
   o('godly','A godly weapon',4,{tone:'good',then:'godly-weapon'}),
   o('empty','An empty chest',12,{tone:'bad'}),
   o('mimic','It was a mimic',8,{tone:'bad',effects:{stats:{durability:-4}}}),
   o('map','A map to a bigger treasure',8,{tone:'neutral',then:'treasure'}),
   o('elixir','An elixir of growth',7,{tone:'good',effects:{stats:{potential:8}}}),
   o('crown','A lost crown',5,{tone:'good',effects:{stats:{wealth:12,renown:10},gain:gain('possession','A lost crown','Royal treasure')}}),
   o('dragon-egg','A dragon egg',2,{tone:'good',effects:{gain:gain('ally','A dragon hatchling'),stats:{renown:10},accomplishment:'Hatched a dragon'}})
  ]),

  // ── War ───────────────────────────────────────────────────────────────────────────────────────
  w('war-side','Who do you fight for?',[
   o('homeland','Your homeland',30,{tone:'good'}),o('rebels','The rebellion',20,{tone:'chaos'}),o('mercenary','Whoever pays most',16,{tone:'neutral',effects:{stats:{wealth:10}}}),
   o('empire','The empire',16,{tone:'neutral',effects:{stats:{renown:5}}}),o('both-sides','Both sides, somehow',5,{tone:'chaos'}),o('yourself','Yourself',6,{tone:'chaos'})
  ],{capture:'side',then:'war'}),
  w('war','How does the war go?',[
   o('front-lines','Sent to the front lines',16,{requires:notFlag('fought'),sets:['fought'],tone:'neutral'}),
   o('lead-charge','Lead a legendary charge',9,{requires:all(flag('fought'),notFlag('heroic')),sets:['heroic'],tone:'good',effects:{stats:{renown:8,will:3}}}),
   o('ambushed','Ambushed',10,{requires:notFlag('wounded'),sets:['wounded'],tone:'bad',effects:{stats:{durability:-3},gain:gain('weakness','War wound','An old arrow scar')}}),
   o('ally-betrays','An ally betrays you',12,{requires:has('traitor-ally'),tone:'bad',effects:{lose:{kind:'ally',reason:'Betrayed you in the war'},remove:['traitor-ally']}}),
   o('partner-captured','Your partner is captured',7,{requires:all(has('life:partnered'),notFlag('captive')),sets:['captive'],tone:'bad'}),
   o('rescue','A daring rescue',10,{requires:flag('captive'),clears:['captive'],tone:'good',effects:{accomplishment:'Rescued their beloved from the enemy'}}),
   o('turn-tide','Turn the tide',9,{requires:all(flag('fought'),notFlag('turning')),sets:['turning'],tone:'good'}),
   o('war-power','Awaken in battle',3,{requires:has('life:can-awaken'),tone:'good',effects:{awaken:true,accomplishment:'Awakened {awakened} in battle'}}),
   o('desert','Desert the army',4,{end:true,tone:'bad',effects:{add:['deserter'],stats:{renown:-15}}}),
   o('victory','Victory',10,{end:true,tone:'good',requires:min('storyEvents',2),weightIf:[when(flag('turning'),3),when(flag('heroic'),2),...ending()],effects:{stats:{renown:18,wealth:8},accomplishment:'Won the war for {side}'},then:'title'}),
   o('defeat','Defeat',8,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[when(flag('wounded'),2),...ending()],effects:{stats:{wealth:-12,renown:-4}}}),
   o('treaty','A peace treaty',6,{end:true,tone:'neutral',requires:min('storyEvents',2),weightIf:ending(),effects:{stats:{renown:5},accomplishment:'Survived the war for {side}'}}),
   o('last-stand','A legendary last stand',2,{end:true,tone:'good',requires:flag('heroic'),effects:{stats:{renown:30,will:10},accomplishment:'Held the line alone in a legendary last stand'},then:'title'}),
   o('fallen','Fall in battle',3,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[when(flag('wounded'),2)],effects:{end:'fallen',accomplishment:'Fell fighting for {side}'}})
  ],{story:'war',max:7}),

  // ── Prison ────────────────────────────────────────────────────────────────────────────────────
  w('prison-reason','Why are you in prison?',[
   o('framed','Wrongly accused',22,{tone:'bad'}),o('theft','Caught stealing',16,{tone:'bad'}),o('bar-fight','A bar fight went too far',18,{tone:'chaos'}),
   o('debt','Unpaid debts',12,{tone:'bad',effects:{stats:{wealth:-10}}}),o('treason','Treason',6,{tone:'chaos'}),o('on-purpose','Got in on purpose',5,{tone:'chaos'})
  ],{capture:'reason',then:'prison'}),
  w('prison','What happens in prison?',[
   o('cellmate','Befriend a cellmate',14,{requires:notFlag('friend'),sets:['friend'],tone:'good',effects:{gain:gain('ally','A cellmate from prison')}}),
   o('yard-fight','Win a fight in the yard',12,{requires:notFlag('fought'),sets:['fought'],tone:'good',effects:{stats:{power:3,renown:2}}}),
   o('secret-technique','An old prisoner teaches a secret technique',6,{tone:'good',then:['learn-power','prison']}),
   o('plan','Plan an escape',12,{requires:notFlag('plan'),sets:['plan']}),
   o('caught','Caught planning the escape',10,{requires:flag('plan'),clears:['plan'],tone:'bad',effects:{years:2}}),
   o('riot','Lead a riot',7,{requires:notFlag('riot'),sets:['riot'],tone:'chaos',effects:{stats:{renown:5}}}),
   o('escape','Escape',10,{end:true,tone:'good',requires:flag('plan'),effects:{add:['fugitive'],accomplishment:'Escaped from prison'}}),
   o('released','Released',6,{end:true,tone:'neutral',weightIf:[after(2,2),...ending()],effects:{years:1}}),
   o('pardoned','Pardoned',5,{end:true,tone:'good',requires:any(min('renown',40),min('wealth',60)),effects:{stats:{renown:3}}}),
   o('rot','Rot for years',5,{end:true,tone:'bad',requires:min('storyEvents',2),effects:{years:6,stats:{will:-4}}}),
   o('yard-king','Become king of the prison',3,{end:true,tone:'chaos',requires:any(flag('riot'),flag('fought')),effects:{title:'King of the Yard',accomplishment:'Ruled a prison'}})
  ],{story:'prison',max:7}),

  // ── Organization ──────────────────────────────────────────────────────────────────────────────
  w('org-type','What kind of organization?',[
   o('guild','A guild',24),o('mercenary-company','A mercenary company',16),o('secret-society','A secret society',12,{tone:'chaos'}),
   o('cult','A cult',8,{tone:'chaos'}),o('academy','An academy',12,{tone:'good'}),o('kingdom','A kingdom',2,{tone:'good',requires:any(min('renown',50),min('wealth',70))})
  ].map(x=>({...x,effects:{gain:gain('affiliation','Founder of {option}','Organization')}})),{capture:'org',then:'organization'}),
  w('organization','What happens to {org}?',[
   o('recruits','Recruits pour in',16,{requires:notFlag('growing'),sets:['growing'],tone:'good',effects:{stats:{renown:5}}}),
   o('rival-org','A rival organization declares war',9,{requires:notFlag('rival'),sets:['rival'],tone:'bad'}),
   o('crush-rival','Crush the rival',8,{requires:flag('rival'),clears:['rival'],tone:'good',effects:{stats:{renown:8}}}),
   o('inner-betrayal','Betrayal from within',8,{requires:notFlag('split'),sets:['split'],tone:'bad'}),
   o('scandal','A public scandal',7,{tone:'bad',effects:{stats:{renown:-8}}}),
   o('expansion','Expands across the land',9,{requires:all(flag('growing'),notFlag('big')),sets:['big'],tone:'good',effects:{stats:{wealth:10}}}),
   o('legendary','Becomes legendary',5,{end:true,tone:'good',requires:flag('big'),effects:{stats:{renown:20},accomplishment:'Founded the legendary {org}'},then:'title'}),
   o('nation','Becomes a nation',2,{end:true,tone:'good',requires:flag('big'),effects:{stats:{renown:28,wealth:20},accomplishment:'Turned {org} into a nation'},then:'title'}),
   o('disband','Disbands',8,{end:true,tone:'bad',weightIf:[when(flag('split'),3)],effects:{lose:{kind:'affiliation',reason:'Disbanded'}}}),
   o('steady','Runs steady for years',10,{end:true,tone:'neutral',requires:min('storyEvents',2),weightIf:ending(),effects:{stats:{wealth:6},accomplishment:'Led {org} for years'}})
  ],{story:'organization',max:7}),

  // ── Quests ────────────────────────────────────────────────────────────────────────────────────
  w('quest-type','What’s the quest?',[
   o('beast','Slay a beast',20),o('rescue','Rescue royalty',14),o('artifact','Retrieve an artifact',16),o('escort','Escort a caravan',14),
   o('curse','Lift a curse',10),o('rift','Close a rift between worlds',6,{tone:'chaos'}),o('lost-city','Find a lost city',8)
  ],{capture:'quest',then:'quest'}),
  w('quest','How does the quest go?',[
   o('ambush','Ambushed on the road',12,{requires:notFlag('ambushed'),sets:['ambushed'],tone:'bad',effects:{stats:{durability:-2}}}),
   o('guide','A mysterious guide appears',10,{requires:notFlag('guide'),sets:['guide'],tone:'good'}),
   o('twist','Twist: the client lied',8,{requires:notFlag('twist'),sets:['twist'],tone:'chaos'}),
   o('shortcut','Find a shortcut',9,{requires:notFlag('ahead'),sets:['ahead'],tone:'good'}),
   o('supplies','Lose your supplies',8,{requires:notFlag('struggling'),sets:['struggling'],tone:'bad'}),
   o('complete','Quest complete',14,{end:true,tone:'good',requires:min('storyEvents',1),weightIf:[when(flag('guide'),2),when(flag('ahead'),2),...ending()],effects:{stats:{renown:8,wealth:10},accomplishment:'Completed the quest: {quest}'}}),
   o('legendary-success','A legendary success',3,{end:true,tone:'good',requires:any(flag('guide'),flag('ahead')),effects:{stats:{renown:20,wealth:15},accomplishment:'Legendary quest: {quest}'},then:'title'}),
   o('failed','Quest failed',8,{end:true,tone:'bad',requires:min('storyEvents',1),weightIf:[when(flag('struggling'),2),when(flag('ambushed'),2)],effects:{stats:{renown:-5}}}),
   o('double-cross','The client double-crosses you',5,{end:true,tone:'bad',requires:flag('twist'),effects:{add:['vengeful'],stats:{wealth:-5}},then:'rival-race'}),
   o('client-ally','The client becomes a friend',4,{end:true,tone:'good',requires:min('storyEvents',1),effects:{gain:gain('ally','A grateful client')}})
  ],{story:'quest',max:6}),

  // ── Business ──────────────────────────────────────────────────────────────────────────────────
  w('business-type','What business do you start?',[
   o('tavern','A tavern',24),o('forge','A blacksmith forge',16),o('potions','A potion shop',16),o('trading','A trading company',12),
   o('bounty','A bounty agency',10),o('casino','A casino',8,{tone:'chaos'}),o('ramen','A ramen stand',6,{tone:'good'})
  ].map(x=>({...x,effects:{gain:gain('business','Owner of {option}','Business'),stats:{wealth:-5}}})),{capture:'biz',then:'business'}),
  w('business','How is the business doing?',[
   o('opening','A packed grand opening',14,{requires:notFlag('open'),sets:['open'],tone:'good',effects:{stats:{wealth:5}}}),
   o('rival-shop','A rival opens across the street',9,{requires:notFlag('rival'),sets:['rival'],tone:'bad'}),
   o('taxes','The tax collectors arrive',9,{tone:'bad',effects:{stats:{wealth:-5}}}),
   o('boom','Business booms',10,{requires:notFlag('booming'),sets:['booming'],tone:'good',effects:{stats:{wealth:12}}}),
   o('robbery','Robbed',7,{tone:'bad',effects:{stats:{wealth:-8}}}),
   o('celebrity','A famous customer visits',6,{tone:'good',effects:{stats:{renown:5}}}),
   o('empire','Builds an empire',5,{end:true,tone:'good',requires:flag('booming'),effects:{stats:{wealth:30,renown:10},accomplishment:'Turned {biz} into an empire'}}),
   o('bankrupt','Goes bankrupt',7,{end:true,tone:'bad',weightIf:[when(flag('rival'),2)],effects:{stats:{wealth:-20},lose:{kind:'business',reason:'Bankrupt'}}}),
   o('sold','Sold for a profit',7,{end:true,tone:'good',requires:min('storyEvents',2),effects:{stats:{wealth:18},lose:{kind:'business',reason:'Sold'}}}),
   o('steady-biz','Steady customers for years',9,{end:true,tone:'neutral',requires:min('storyEvents',2),weightIf:ending(),effects:{stats:{wealth:8}}})
  ],{story:'business',max:6}),

  // ── Rank ──────────────────────────────────────────────────────────────────────────────────────
  w('rank','How do you rise?',[
   o('promoted','Promoted',24,{tone:'good',effects:{stats:{renown:8}},then:'title'}),
   o('knighted','Knighted',10,{tone:'good',effects:{stats:{renown:10},gain:gain('affiliation','Knight of the realm','Title of honor')}}),
   o('captain','Made captain of the guard',12,{tone:'good',effects:{gain:gain('affiliation','Captain of the guard','Command')}}),
   o('elected','Elected leader',6,{tone:'good',requires:min('renown',35),effects:{stats:{renown:15},gain:gain('affiliation','Elected leader','Politics'),accomplishment:'Was elected leader of their people'}}),
   o('council','A seat on the high council',4,{tone:'good',requires:min('renown',50),effects:{stats:{renown:10,wealth:10},gain:gain('affiliation','High council member','Politics')}}),
   o('demoted','Demoted instead',12,{tone:'bad',effects:{stats:{renown:-8}}}),
   o('framed','Framed by a jealous rival',6,{tone:'bad',effects:{vars:{reason:'Framed by a jealous rival'}},then:'prison'})
  ]),

  // ── Exploration ───────────────────────────────────────────────────────────────────────────────
  w('explore','Where do you explore?',[
   o('ruins','Ancient ruins',18),o('abyss','The abyss',10,{tone:'chaos'}),o('sky-islands','Sky islands',12),o('forest','A forbidden forest',14),
   o('ocean','The ocean depths',12),o('frozen','The frozen wastes',12),o('other-world','Another universe',4,{tone:'chaos'})
  ],{capture:'place',then:'explore-find'}),
  w('explore-find','What do you find?',[
   o('find-treasure','A treasure',14,{tone:'good',then:'treasure'}),
   o('mentor','A hidden master',8,{tone:'good',then:'train-focus'}),
   o('new-power','A source of new power',8,{tone:'good',then:'learn-power'}),
   o('awakening','A place that awakens you',4,{tone:'good',requires:has('life:can-awaken'),effects:{awaken:true,accomplishment:'Awakened {awakened} in {place}'}}),
   o('map-land','Map uncharted land',12,{tone:'good',effects:{stats:{renown:10},accomplishment:'Mapped {place}'}}),
   o('monster','A monster',12,{tone:'bad',effects:{stats:{durability:-3},gain:gain('weakness','Monster scars','From {place}')}}),
   o('lost','Get lost for years',7,{tone:'bad',effects:{years:4}}),
   o('nothing','Absolutely nothing',12,{tone:'bad'})
  ]),

  // ── Spending ──────────────────────────────────────────────────────────────────────────────────
  w('buy','What do you buy?',[
   o('armor','Fine armor',18,{tone:'good',effects:{stats:{durability:6,wealth:-12},gain:gain('possession','Fine armor')}}),
   o('mansion','A mansion',8,{tone:'good',requires:min('wealth',40),effects:{stats:{wealth:-25,renown:5},gain:gain('possession','A mansion')}}),
   o('masterwork','A masterwork weapon',10,{tone:'good',requires:min('wealth',30),effects:{stats:{wealth:-20}},then:'weapon-acquire'}),
   o('scam','Got scammed',12,{tone:'bad',effects:{stats:{wealth:-15}}}),
   o('pet','A loyal pet',12,{tone:'good',effects:{stats:{wealth:-5},gain:gain('ally','A loyal pet')}}),
   o('dragon','A pet dragon',2,{tone:'good',requires:min('wealth',60),effects:{stats:{wealth:-40,renown:12},gain:gain('ally','A pet dragon'),accomplishment:'Bought a dragon'}}),
   o('information','Secret information',10,{tone:'neutral',effects:{stats:{wealth:-5}},then:'quest-type'}),
   o('nothing-useful','Nothing useful',10,{tone:'bad',effects:{stats:{wealth:-8}}})
  ]),
  w('teacher','Who teaches you?',[
   o('legend','A legendary master',10,{tone:'good',effects:{stats:{wealth:-12}},then:'learn-power'}),
   o('sensei','A strict sensei',18,{tone:'good',effects:{stats:{wealth:-8}},then:'train-focus'}),
   o('sage','A wise sage',12,{tone:'good',effects:{stats:{wealth:-6,will:4}},then:'study'}),
   o('fraud','A fraud',14,{tone:'bad',effects:{stats:{wealth:-10}}}),
   o('teacher-rival','A teacher who becomes your rival',6,{tone:'chaos',then:'rival-race'}),
   o('dies','The teacher dies, leaving a final lesson',4,{tone:'bad',effects:{stats:{will:6},accomplishment:'Carried on a dying master’s final lesson'}})
  ].map(x=>x.id==='sage'?{...x,requires:has('profiled')}:x)),

  // ── Rivals ────────────────────────────────────────────────────────────────────────────────────
  w('rival-race','What’s your rival’s race?',null,{reuse:'@races',capture:'rival',then:'rivalry'}),
  w('rivalry','What happens with your rival?',[
   o('humiliated','Your rival humiliates you',12,{requires:notFlag('losing'),sets:['losing'],tone:'bad',effects:{stats:{renown:-4}}}),
   o('train-harder','You train harder because of them',12,{requires:notFlag('driven'),sets:['driven'],tone:'good',effects:{stats:{power:4,will:3}}}),
   o('sabotage','Your rival sabotages you',8,{tone:'bad',effects:{stats:{wealth:-8}}}),
   o('kidnap','Your rival kidnaps your partner',5,{requires:all(has('life:partnered'),notFlag('kidnap')),sets:['kidnap'],tone:'bad'}),
   o('save-partner','You save your partner',9,{requires:flag('kidnap'),clears:['kidnap'],tone:'good',effects:{accomplishment:'Rescued their partner from a rival'}}),
   o('rematch','A rematch is set',10,{requires:notFlag('rematch'),sets:['rematch'],tone:'neutral'}),
   o('respect','Mutual respect',8,{requires:notFlag('respect'),sets:['respect'],tone:'good'}),
   o('defeat-rival','You defeat your rival',10,{end:true,tone:'good',requires:any(flag('rematch'),flag('driven')),weightIf:[when(flag('driven'),2),...ending()],effects:{stats:{renown:12},accomplishment:'Defeated their rival, a {rival}'}}),
   o('rival-wins','Your rival wins',7,{end:true,tone:'bad',requires:min('storyEvents',2),weightIf:[when(flag('losing'),2)],effects:{stats:{renown:-8},gain:gain('weakness','Haunted by a rival','A {rival} who beat them')}}),
   o('friends','Rivals become friends',6,{end:true,tone:'good',requires:flag('respect'),effects:{gain:gain('ally','{rival} (former rival)')}}),
   o('eternal','An eternal rivalry',6,{end:true,tone:'neutral',requires:min('storyEvents',2),weightIf:ending(),effects:{gain:gain('relationship','{rival}','Eternal rival')}}),
   o('rival-falls','Your rival dies tragically',3,{end:true,tone:'chaos',requires:min('storyEvents',2),effects:{stats:{will:5}}}),
   o('slain','Slain by your rival',1.5,{end:true,tone:'bad',requires:all(flag('losing'),min('storyEvents',3)),effects:{end:'fallen',accomplishment:'Was slain by a {rival} rival'}})
  ],{story:'rivalry',max:7})
 ]
};
