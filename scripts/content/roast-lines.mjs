// The insult bank: what the commentator says when a result is actually bad (verdict below 0, see
// src/core/roll-verdict.js). Rarity plays no part. Authored as [id, wheel, options, awful?, texts]; every text is its own
// line, so the engine can rotate through them and skip the ones heard recently. Talk to the player, roast the roll:
// no slurs, nothing about real groups of people.
export const ROASTS=[
 ['tiny','height','<55',true,[
  'Damn bro, really… you\'re {result}? You\'re cooked.',
  '{result}?! The final boss is going to step on you by accident.',
  '{result}. Bro needs a booster seat for the boss fight.',
  'You\'re {result}? The sword is taller than you.',
  '{result}. Not even allowed on the rides, let alone the battlefield.',
  '{result}. Enemies will lose you in the grass.',
  'Nah, {result} is crazy. Do they make armor in toddler sizes?',
  '{result}. Your villain origin story is a top shelf.',
  '{result}?? I\'ve seen taller loot chests.',
  '{result}. Bro fights exclusively ankles.']],
 ['short','height','<64',false,[
  '{result}. Damn. The wheel really did you like that?',
  '{result}. Stand up. Oh. You are standing.',
  '{result}. Tell people it\'s the armor.',
  '{result}. Bro is going to need a step stool and a miracle.',
  '{result}. Bring heels to the final battle.',
  '{result}. Every photo of this team will be cropped wrong.']],
 ['dumb','iq',['rock','abysmal'],true,[
  '{result}. Damn bro, you can\'t even spell cooked.',
  '{result}. Bro lost a staring contest with a wall.',
  '{result}? The wheel has more thoughts than you.',
  '{result}. Loading screen behind the eyes.',
  '{result}. You\'d fail a personality quiz.',
  '{result}. Bro reads the instructions and gets worse.',
  '{result}. One brain cell, and it\'s on break.',
  '{result}. Somebody hide the sharp weapons from this one.']],
 ['slow-mind','iq',['low'],false,[
  '{result}. We\'ll use small words from here.',
  '{result}. The plan is going to need pictures.',
  '{result}. Bro will get the joke tomorrow.',
  '{result}. Strategy is off the menu, then.']],
 ['slow','speed',['slow','abysmal'],true,[
  '{result}. Damn, the credits will roll before you arrive.',
  '{result}?! Bro is getting lapped by the scenery.',
  '{result}. You\'ll dodge that attack next Tuesday.',
  '{result}. Even your shadow left without you.',
  '{result}. The snail wants a rematch, it felt bad.',
  '{result}. Every battle starts without you.']],
 ['regular-speed','speed',['normal','low'],false,[
  '{result}. Everyone else is breaking physics. You\'re jogging.',
  '{result}. There are gods on this wheel and you got a bus pass.',
  '{result}. Catching the villain? You can\'t catch the bus.',
  '{result}. Light speed was RIGHT there.']],
 ['weak','strength',['abysmal','weak'],true,[
  '{result}. Damn bro, the jar won.',
  '{result}. The sword is going to carry YOU.',
  '{result}. Bro gets winded opening the menu.',
  '{result}. You lost an arm wrestle to a noodle.',
  '{result}. Gravity is your first boss.']],
 ['regular-strength','strength',['ordinary'],false,[
  '{result} strength. People on this wheel break galaxies. You break a sweat.',
  '{result}. Boundless was on this wheel and you got gym-class numbers.',
  '{result}. The villain lifts planets. You lift groceries, in two trips.',
  '{result} strength. Hope the final boss is a pickle jar.']],
 ['weak-ish','strength',['low'],false,[
  '{result}. The gym misses you. It never met you.',
  '{result}. Doors marked "push" are going to be a problem.',
  '{result}. Bring a friend to lift that weapon.']],
 ['no-hands','fighting-skill',['abysmal'],true,[
  '{result}. Damn, you\'re about to get folded.',
  '{result}. The training dummy is undefeated against you.',
  '{result}. Bro swings like they\'re waving goodbye.',
  '{result}. You\'ll miss a parked car.',
  '{result}. Your best move is the apology.']],
 ['sloppy','fighting-skill',['low'],false,[
  '{result}. All windup, no hit.',
  '{result}. Fighting style: falling down on purpose.',
  '{result}. The crowd is laughing with… no, at you.']],
 ['powerless','power-level',['nonexistent','faint'],true,[
  '{result} power. Damn bro. You are the "before" picture.',
  '{result}. Outerversal was on this wheel and you got THIS?',
  'Power: {result}. The background characters are scarier.',
  '{result}. You\'re not in the story, you\'re in the crowd shot.',
  '{result}. A strong breeze is your natural predator.',
  '{result}. All that screaming and nothing came out.']],
 ['just-human','power-level',['human'],false,[
  '{result}. Planets are exploding and you brought fists.',
  '{result}. You\'re the civilian they evacuate.',
  '{result}. So basically an extra.']],
 ['no-control','power-mastery',['none'],true,[
  '{result}. You are the natural disaster now.',
  '{result}. Bro is a danger to exactly one person: bro.',
  '{result}. Your own team is taking cover.',
  '{result}. Handing you powers was a mistake.']],
 ['shaky-control','power-mastery',['unstable','shaky'],false,[
  '{result}. It goes off when you sneeze, doesn\'t it?',
  '{result}. Stand behind you? Not a chance.',
  '{result}. Aim is more of a suggestion.']],
 ['gassed','endurance',['abysmal'],true,[
  '{result}. Damn, tired from the loading screen.',
  '{result}. Bro needs a water break mid-sentence.',
  '{result}. The stairs to the boss room will finish you.',
  '{result}. Round two? You won\'t see minute two.']],
 ['clumsy','agility',['abysmal'],true,[
  '{result}. Bro trips in cutscenes.',
  '{result}. The floor has a winning record against you.',
  '{result}. Stealth mission? You\'d fall into the alarm.',
  '{result}. You dodge INTO attacks.']],
 ['late','reflexes',['abysmal'],true,[
  '{result}. You\'ll block that punch in a week.',
  '{result}. By the time you flinch, it\'s your funeral.',
  '{result}. Bro has 900 ping in real life.',
  '{result}. The attack landed. Bro is still reading this.']],
 ['no-tactics','battle-iq',['abysmal'],true,[
  '{result}. The plan is to run at it. The plan is always to run at it.',
  '{result}. You\'d lose a fight to a tutorial.',
  '{result}. Bro would surrender to a reflection.',
  '{result}. Your battle strategy is hope.']],
 ['no-wisdom','wisdom',['abysmal'],true,[
  '{result}. You\'d click the pop-up.',
  '{result}. Bro is one sales pitch from joining a cult.',
  '{result}. You\'d trust the guy named Betrayus.']],
 ['fragile','mental-resistance',['abysmal'],true,[
  '{result}. One mean comment ends this whole run.',
  '{result}. The villain monologue alone will do it.',
  '{result}. Please nobody raise their voice.']],
 ['below-average','@lowbands',['low'],false,[
  '{result}. Below average. That\'s the nice way to say it.',
  '{result}. The wheel looked at you and lowered the bar.',
  '{result}. Not the worst. Close enough to smell it.',
  '{result}. Your rivals just relaxed.',
  '{result}. This is why nobody picks you first.']],
 ['nobody','social-status',['outcast'],true,[
  '{result}. Damn, even the village dog moved away.',
  '{result}. Your own shadow asked for space.',
  '{result}. Bro got left on read by a whole kingdom.']],
 ['jobless','occupation',['unemployed'],true,[
  '{result}. The world is ending and you\'re updating a résumé.',
  '{result}. Bro\'s special move is moving back home.',
  '{result}. Knight was available. Ruler was available. You got couch.',
  '{result}. Fate had an opening. You didn\'t get it.']],
 ['aimless','motivation',['no-idea'],false,[
  '{result}. Main character? Of what?',
  '{result}. Bro walked into the room and forgot why.',
  '{result}. The hero\'s journey, minus the journey.']],
 ['bad-weapon','weapon',['rusty'],true,[
  '{result}. The enemy will die of laughter. Maybe that\'s the plan.',
  '{result}. A godly weapon was on this wheel. You got tetanus.',
  '{result}. One swing and it\'s a handle.',
  '{result}. Your weapon needs a hospital more than your enemies do.']],
 ['rookie','weapon-mastery',['novice'],false,[
  '{result}. You\'re holding it backwards.',
  '{result}. Biggest threat to your own toes.',
  '{result}. Point the sharp end AWAY from you.']],
 ['never-fought','combat-experience',['none'],true,[
  '{result}. And you signed up for THIS?',
  '{result}. Your toughest opponent so far was a door.',
  '{result}. The tutorial boss just got confident.',
  '{result}. Bro\'s kill count is zero, mosquitoes included.']],
 ['no-gifts','gift-eligibility',['no'],false,[
  'No extra powers. The wheel looked right at you and said no.',
  'No bonus powers. Everyone else is flying, you\'re walking.',
  'Denied. Not even a little fire? Nothing? Damn.',
  'Zero extra powers. You\'re the control group.']],
 ['fizzled','ultimate',['fizzle'],true,[
  '{result}. Damn bro. Your ULTIMATE is a wet sneeze.',
  '{result}. You charged up for ten episodes for THAT?',
  '{result}. The enemy stopped to ask if you\'re okay.',
  '{result}. Special move: public humiliation.']],
 ['weakness','weakness','bad',false,[
  '{result}. Well, that\'s how you die.',
  '{result}. The villain just needs to know one thing about you.',
  'Weakness: {result}. Damn, don\'t tell anyone.',
  '{result}. Bro came with the off switch on the outside.',
  '{result}. That one is going straight in the enemy\'s notes.']],
 ['glass','weakness',['glass-jaw','brittle'],true,[
  '{result}. One tap and it\'s a flashback episode.',
  '{result}. You\'d lose a pillow fight in critical condition.',
  '{result}. Bro is made of breadsticks.']],
 ['lazy','weakness',['effort'],true,[
  '{result}. Destiny called. You let it ring.',
  '{result}. Saving the world sounds like a lot of steps.']],
 ['flaw','fatal-flaw','bad',false,[
  '{result}. It\'s called a fatal flaw because it WILL be fatal.',
  '{result}. You\'re going to be your own final boss.',
  '{result}. I can already see the episode where this ruins everything.',
  'Fatal flaw: {result}. Damn, the wheel read you for filth.']],
 ['coward','fatal-flaw',['cowardice'],true,[
  '{result}. The only thing you\'re chasing is the exit.',
  '{result}. Bro\'s sword is still wrapped in plastic.',
  '{result}. First one out of every battle. Alive, at least.']],
 ['curse','curse','bad',false,[
  '{result}. Fate was not satisfied with just hurting you.',
  '{result}. Born cooked.',
  'Cursed: {result}. And you wonder why nobody sits next to you.',
  '{result}. Somebody upset a witch.']],
 ['unlucky','curse',['unlucky'],true,[
  '{result}. Yeah. We noticed.',
  '{result}. The wheel is telling on itself.']],
 ['drawback','power-drawback','bad',false,[
  '{result}. Your powers have a refund policy, and it\'s your body.',
  '{result}. Every win is going to cost you.',
  '{result}. So the power hurts them AND you. Great.']],
 ['form-limit','transformation-limit','bad',false,[
  '{result}. The cool form comes with fine print.',
  '{result}. Make that transformation count, it won\'t last.']],
 ['backstory','background','bad',false,[
  '{result}. Damn, you started the game in debt.',
  '{result}. The tragic backstory budget was fully spent.',
  '{result}. Life took one look at you and chose violence.']],
 ['failed-hero','background',['failed-hero'],true,[
  '{result}. The prophecy asked to see the manager.',
  '{result}. You had ONE destiny.',
  '{result}. Chosen, tested, returned.']],
 ['no-fruit','fruit',['fruitless'],false,[
  '{result}. All that ocean and you found nothing.',
  '{result}. Everybody ate but you.']],
 ['weak-start','aptitude',['steady'],false,[
  '{result}. That\'s teacher language for "no talent".',
  '{result}. The gift was a participation ribbon.']],
 ['weak-training','training',['wanderer'],false,[
  '{result}. So nobody trained you. It shows.',
  '{result}. Your mentor was a road.']]
];
export const DORMANT=[
 'Dormant. All that screaming and you\'re still regular.','Transformation failed. Hair didn\'t even move.','You powered up and NOTHING happened. Damn.',
 'Dormant. The aura was a sneeze.','No awakening. Go sit back down.','You had a whole speech ready for that transformation too.','Dormant. The camera zoomed in for nothing.'];
/** Fit any bad result. Used beside the specific ones, and when those have all been heard. */
export const ANY_AWFUL=[
 '{result}. Damn bro, really? You\'re cooked.','{result}?! Nah. Run it back. You can\'t live like this.','{result}. That\'s the bottom. You found it.','{result}. I\'m not even going to joke. That\'s bad.',
 'Not {result}. Oh, this is a tragedy.','{result}. The wheel needs to apologize.','{result}. You\'re the side quest now.','{result}. Call your family.','{result}. This character has a two-episode contract.',
 '{result}. I\'ve seen better rolls in a bathroom.','{result}. The enemies are arguing over who gets you.','{result}. Somebody turn the stream off.'];
export const ANY_BAD=[
 '{result}. Damn. The wheel does not like you.','{result}. Oof. That one\'s on you.','{result}. Bro is allergic to a good roll.','{result}. We\'re just going to walk past that one.','{result}. You felt that, right? I felt that.',
 '{result}. Cooked. Lightly, but cooked.','{result}. That\'s an L with your name on it.','{result}. The haters were right.','{result}. Your enemies sent a thank-you card.','{result}. I had hopes. Brief ones.',
 '{result}. Put that in the "explain later" pile.','{result}. This is what you waited for?','{result}. The build just coughed.','{result}. Bro spun with confidence too.','{result}. Tough. Real tough.',
 '{result}. Even the pointer hesitated.','{result}. The wheel saw you coming.','{result}. Somewhere, your rival is smiling.'];
export const STREAK=[
 '{badStreak} bad rolls in a row. At this point it\'s personal.','{badStreak} straight Ls. The wheel has your home address.','That\'s {badStreak} in a row. Blow on it or something.','{badStreak} flops back to back. Bro is being hunted.',
 '{badStreak} in a row. I\'d start praying.','{badStreak} bad ones straight. Are you okay? Be honest.','{badStreak} Ls deep and still spinning. Respect, I guess.'];
export const RARE_BAD=[
 '{chance} odds and you hit THAT? Impressive. Awful, but impressive.','Rare and terrible. {result}. A collector\'s item of failure.','You beat {chance} odds to make your life worse.','{chance}. All that luck, spent on {result}.','Rare doesn\'t mean good, bro. {result}.'];
export const RARE_MID=[
 '{chance} for {result}. Rare. Useless, but rare.','{result} at {chance}. All that luck for a shrug.','Rare roll! It does nothing. {result}.','{result}. Only {chance} of people get to be this unaffected.'];
export const NICE=[
 '{result}. Okay, that\'s actually good.','{result}. Bro cooked a little.','{result}. That helps. That really helps.','{result}. The build just stood up straight.','{result}. We take those every day.','{result}. Solid. No notes.','{result}. The wheel likes you today.','{result}. That\'s going to win a fight.'];
export const GREAT=[
 '{result}?! LET BRO COOK.','{result}. Oh, this is getting unfair.','{result}!! Somebody warn the villains.','{result}. The wheel has a favorite and it\'s you.','{result}. That is a cheat code.','{result}. I need a minute. That\'s insane.','{result}. The final boss just checked the exits.','{result}. Save some for the other characters.'];
export const PLAIN=[
 '{result}. A result of all time.','{result}. That happened.','{result}. The wheel shrugged.','{result}. No thoughts, just {result}.','{result}. Somebody has to be.','{result}. Moving on with our lives.','{result}. Okay, lore.',
 '{result}. I have no notes. I also have no praise.','{result}. Neither cooked nor cooking.','{result}. The jury is still at lunch.','{result}. Perfectly average drama.','{result}. We\'ll see how that ages.','{result}. Adds flavor. Which flavor? Unclear.',
 '{result}. That\'s a detail for the wiki.','{result}. The fans will argue about this one.','{result}. Fine by me.','{result}. The plot allows it.','{result}. File it under "sure".'];
