// Hand-written text for every race discipline. These keep their catalog names.
// wheel-option|what it produces (plural)|what they do|how it looks|how it fights|the catch
const RAW=`
ki-ki-wave|ki waves|throws focused life energy|A bright sphere builds between their palms.|answers at range and breaks guards|Each shot spends stamina.
ki-kamehameha|charged beams|gathers ki at the hip and releases it as one beam|Blue-white light swells through cupped hands.|overpowers an opposing attack|The charge-up leaves an opening.
ki-instant-transmission|instant arrivals|leaps to a sensed energy signature|Two fingers to the brow and they are gone.|arrives behind an enemy|They need someone's energy to aim for.
ki-spirit-control|precisely steered blasts|bends ki after it leaves the body|Orbs loop and turn like obedient birds.|attacks from unexpected angles|Steering takes their attention.
ki-kaioken|crimson surges|multiplies their ki for a short burst|A red aura erupts around them.|wins a decisive exchange|The strain can tear the body.
spirit-art-spirit-sense|spiritual readings|feels the pressure of souls nearby|They pause and turn toward something unseen.|finds hidden enemies|Masked pressure can fool it.
spirit-art-kido|binding and blasting spells|casts incantation-based spirit arts|Glowing script traces the air.|binds a foe, then strikes|Skipping the incantation weakens it.
spirit-art-reishi-step|bursts of footwork|stands and dashes on gathered spirit particles|A soft flash under each step.|fights in mid-air|It tires the legs and the reserve.
zanpakuto-flame-blade|blade-borne flames|wakes a sword spirit of embers and wings|A heron of cinders unfolds from the steel.|cuts and burns at once|The spirit answers only to resolve.
zanpakuto-frost-blade|frost arcs|wakes a sword spirit of cold light|Frost blooms along the edge like lantern glass.|slows whatever it grazes|Heat dulls its bite.
zanpakuto-mirror-blade|false images|wakes a sword spirit that deceives the eye|Pale wings scatter reflections.|makes a foe cut at nothing|An enemy who ignores sight is less fooled.
zanpakuto-storm-blade|thunderclaps|wakes a sword spirit of the thunder grove|Branching light runs down the blade.|strikes with sound and shock together|It is anything but quiet.
hollow-art-cero|crimson flashes|fires compressed spirit energy|A red orb forms before the mouth or fingers.|clears a path at range|There is a visible charge.
hollow-art-hierro|hardened deflections|turns their skin into spirit iron|Blades ring against bare flesh.|parries with an open hand|A stronger pressure cuts through.
hollow-art-sonido|sonic flickers|moves in soundless bursts|A faint static crackle marks each step.|flanks and vanishes|Keen senses can follow it.
quincy-art-heilig-bogen|spirit arrows|forms a bow from gathered particles|A blue bow unfolds with a chime.|volleys at long range|It depends on particles in the air.
quincy-art-blut|reinforced veins|pumps spirit particles through their body|Pale lines light up beneath the skin.|boosts either guard or attack|It cannot boost both at once.
quincy-art-schrift|compass readings|wields a lettered gift that finds direction and fate|A glowing needle swings to its mark.|always knows where to strike|Knowing the direction does not clear the way.
fullbring-pendant|prismatic flares|draws out the soul of a treasured pendant|Colored light folds into shields and edges.|shields and slashes|Losing the pendant loses the art.
fullbring-boots|wayfaring bursts|calls the soul within their boots|Each step leaves a glowing print.|outruns and kicks with force|Barefoot, it is gone.
chakra-fire|fire releases|exhales chakra as flame|Hand seals, a deep breath, then a roaring plume.|floods an area with heat|Water releases smother it.
chakra-water|water releases|shapes water from chakra or nearby sources|A spinning wall of water rises.|drowns, blocks and sweeps|It is easier beside real water.
chakra-wind|wind releases|sharpens chakra into cutting air|Invisible edges whistle and tear.|cuts through and feeds allied fire|It is hard to see, even for friends.
chakra-earth|earth releases|raises and moves the ground|Slabs slam upward after a palm strikes down.|walls, traps and tunnels|It needs ground to work with.
chakra-lightning|lightning releases|runs chakra as crackling current|Sparks chirp around their hand.|pierces and numbs|Wind releases cut it short.
chakra-wood|wood releases|fuses earth and water into living timber|Branches erupt and braid together.|cages beasts and builds cover|It drains a great deal of chakra.
chakra-ice|ice releases|binds wind and water into ice|Mirrors of ice stand in a ring.|traps and strikes from reflections|Strong flame melts it.
clan-art-chakra-control|fine-tuned chakra flows|meters chakra with exactness|A steady glow sheathes hands and feet.|walks any surface and hits precisely|It refines; it does not add reserves.
clan-art-shadow|shadow bindings|stretches their shadow to seize others|A dark line snakes across the floor.|holds a foe still|Strong light and distance break it.
clan-art-mind|mind transfers|sends their consciousness into another|Their own body slumps as the target stiffens.|turns an enemy's hands against them|Their body is defenceless meanwhile.
clan-art-expansion|expanded limbs|enlarges their body with stored energy|An arm swells to the size of a gate.|crushes with sheer mass|It burns through reserves and calories.
clan-art-insects|insect swarms|commands the colony living within them|A dark, humming cloud spills from their sleeves.|drains chakra and tracks|Fire scatters the swarm.
clan-art-fang|twin fang assaults|fights as one with a bonded hound|Two spinning blurs tear forward.|overwhelms from two sides|The partnership depends on both being fit.
clan-art-bone|bone weapons|grows their skeleton into blades and armor|White spikes push out on command.|fights with no need for steel|It taxes the body.
clan-art-hydrification|liquid escapes|turns parts of themselves to water|A blow splashes through them.|shrugs off blades and reshapes|Lightning is a serious danger.
clan-art-sealing|sealing formulas|writes chakra script that locks things away|Black script spirals from a scroll.|neutralizes beasts and techniques|It takes preparation.
fruit-fruitless|unaided feats|relies on their own body and keeps the sea as a friend|Nothing flashy at all.|swims where fruit users sink|There is no borrowed power.
fruit-paramecia|thread storms|produces and controls fine threads|Glinting strings web the air.|binds, slices and swings|The sea drains their strength.
fruit-zoan|falcon dives|takes a falcon's form or a half form|Feathers burst across their arms.|fights from the sky with talons|The sea drains their strength.
fruit-logia|smoke surges|becomes and controls smoke|Their body billows apart.|lets attacks drift through|Armament and the sea still catch them.
fruit-mythical-zoan|azure flames|takes the form of a mythic flame bird|Blue fire wings unfurl and wounds close.|heals while striking from above|The sea drains their strength.
haki-art-observation|presence readings|senses intent and position|Their eyes close and they still dodge.|avoids attacks before they land|Losing composure loses it.
haki-art-armament|armored strikes|coats body or weapon in willpower|A black sheen spreads over their fists.|hits what cannot normally be touched|The coating runs out under long strain.
haki-art-conqueror|waves of will|crushes weaker wills by presence alone|The air cracks and onlookers drop.|clears a crowd without a swing|Equals stand through it.
nen-enhancement|reinforced blows|strengthens body and objects with aura|A dense glow hugs their fist.|wins straightforward exchanges|It is direct and easy to read.
nen-transmutation|reshaped aura|gives aura the qualities of other things|Their aura turns elastic, sharp or charged.|surprises with shifting properties|Far from the body it weakens.
nen-emission|launched aura|fires aura away from the body|A glowing shot streaks from their finger.|fights at range|Detached aura spends quickly.
nen-conjuration|conjured objects|makes real items from aura|A chain or blade condenses into the hand.|springs rule-bound traps|Each object needs long study.
nen-manipulation|controlled puppets|steers objects and beings with aura|Fine strings of light pull at the target.|takes over once a condition is met|The condition must be fulfilled first.
nen-specialization|peculiar effects|wields an aura art that fits no category|Something unusual happens that nobody expects.|breaks ordinary assumptions|Its rules are strict and personal.
hatsu-iron-vow|vow-hardened strikes|trades a solemn condition for striking power|Chains of light wrap their forearm.|delivers a decisive blow when the vow is met|Breaking the vow is ruinous.
hatsu-storm-thread|charged threads|spins aura into electric string|Crackling lines stretch between their fingers.|nets and shocks|Insulation blunts it.
hatsu-echo-shot|echoing shots|fires aura that strikes again on the rebound|Rings of light follow each shot.|hits from behind cover|Open ground gives no echo.
hatsu-oath-key|locking turns|conjures a key that locks an action or a body|A luminous key turns in empty air.|seals one technique at a time|The key must touch its mark.
hatsu-puppet-note|puppet commands|writes orders that a marked target obeys|A small glowing note sticks fast.|steers a foe for a while|Removing the note frees them.
hatsu-memory-tithe|memory-fed surges|pays with memories for sudden strength|Faded pictures burn away around them.|finds power when nothing else is left|What is spent does not return.
curse-art-barrier|barrier veils|raises walls and curtains of cursed energy|A dark dome drops into place.|confines a fight and hides it|A barrier has conditions that can be exploited.
curse-art-ratio|forced critical points|makes a weak point wherever they divide the target|Faint measuring lines appear.|turns a blunt hit into a cut|The point must be struck exactly.
curse-art-limitless|bent distances|folds the infinite space between things|Blows stall just short of them.|repels, pulls and protects|Without fine perception it is ruinously draining.
curse-art-ten-shadows|shadow beasts|calls creatures out of their own shadow|Hounds and toads rise from the dark.|fields partners for any need|A destroyed beast stays gone.
curse-art-blood|piercing blood|drives their blood at great speed|A thin red line cracks like a whip.|pierces from range|Their blood supply is finite.
curse-art-speech|spoken compulsions|curses the words they say|Markings show as the word leaves their mouth.|stops or flings a foe with one word|Strong targets hurt their throat.
curse-art-disaster-art|disaster surges|unleashes the calamity they embody|Magma, roots or waves burst from them.|overwhelms an area|It is indiscriminate.
grimoire-three-leaf|pages of spells|draws spells from a steady, honest grimoire|A glowing book floats open.|offers a dependable spread of spells|Spells arrive only as they grow.
grimoire-four-leaf|fortunate spells|draws from a grimoire of rare fortune|The cover shines and pages turn eagerly.|learns unusually fitting spells|Fortune draws rivals.
grimoire-five-leaf|anti-magic sweeps|wields a book that houses a devil|A black, tattered tome spits out dark blades.|cuts spells apart|The devil inside has its own agenda.
magic-attribute-flame-magic|flame spells|casts fire through their grimoire|Orbs of flame orbit the open book.|bombards and ignites|Water magic is its bane.
magic-attribute-wind-magic|wind spells|casts blades and currents of air|Pages flutter as a cyclone forms.|cuts and rides the air|Heavy defences absorb it.
magic-attribute-water-magic|water spells|casts water that heals and strikes|A liquid serpent coils around them.|supports allies and drowns attacks|Electricity travels through it.
magic-attribute-earth-magic|earth spells|casts stone and metal from the ground|A golem arm assembles beside them.|defends stubbornly|It is slow to move.
magic-attribute-spatial|spatial spells|casts doorways through space|A dark rectangle opens beside the target.|redirects attacks and moves allies|It offers little direct force.
magic-attribute-anti-magic|nullifying slashes|uses a power that cancels magic|A black aura eats incoming spells.|leaves mages helpless up close|It does nothing extra against plain muscle.
breathing-water-breath|flowing sword forms|strings cuts together like a current|Painted waves follow the blade.|adapts to any angle|Lost rhythm breaks the chain.
breathing-flame-breath|blazing sword forms|commits to fierce, full-body cuts|Fire seems to trail each swing.|smashes through defences|It leaves little in reserve.
breathing-thunder-breath|lightning-quick draws|explodes forward from a single stance|A flash and a delayed crack.|ends it before the enemy moves|The legs suffer for each dash.
breathing-wind-breath|cutting gusts|slashes in wild spinning forms|Jagged green currents rip outward.|shreds anything nearby|Wild forms risk allies.
breathing-stone-breath|crushing forms|swings heavy, grounded strikes|The ground cracks under each stance.|holds the line and breaks necks of rock|It is not quick.
breathing-insect-breath|poisoned thrusts|delivers darting, venomous stings|Wing patterns flutter around them.|wins where strength would not|The poison needs to get through.
breathing-sound-breath|booming rhythms|reads a fight as music and strikes on the beat|Each cut bursts like a drum.|breaks an enemy's timing|Reading the score takes a few exchanges.
breathing-sun-breath|solar sword forms|performs the original breathing dance|A blazing ring follows the blade.|burns away regeneration|Few bodies can sustain it.
blood-art-crimson-garden|blood blossoms|grows flowers and briars from their blood|Red petals unfold in mid-air.|snares and detonates|Sunlight withers it.
blood-art-night-silk|silk snares|spins razor silk from their blood|Threads glint under the moon.|webs a battlefield|Sunlight withers it.
blood-art-mirror-blood|blood reflections|turns pooled blood into false worlds|Faces ripple across a red surface.|confuses and redirects|Sunlight withers it.
guild-magic-requip|armory swaps|changes armor and weapons in a flash|Light flares and new steel is already on.|answers each foe with the right gear|They are limited to what they have stored.
guild-magic-celestial-keys|celestial summons|calls zodiac spirits through keys|A golden gate chimes open.|fields allies with distinct talents|A lost key loses the spirit.
guild-magic-takeover|beast transformations|takes over the form of a defeated creature|Horns and scales sweep across them.|gains sudden bestial strength|The form can try to take over back.
guild-magic-dragon-slaying|dragon roars|breathes and devours their element|A torrent erupts from their mouth.|hits hardest against dragons and their kin|Motion sickness is a famous affliction.
alchemy-transmutation|reshaped matter|rebuilds material through a circle|Blue lightning crawls and stone rises.|makes spears, walls and traps|Nothing comes without equal material.
alchemy-alkahestry|healing arrays|reads the earth's flow to heal and strike|Knives mark points that bloom with light.|heals allies and attacks from afar|It needs a marked circle.
alchemy-automail|hidden gadgets|builds and fights with mechanical limbs|Plates unlock to reveal a blade.|surprises with concealed tools|Damage needs a mechanic.
aether-runekeeper|runic detonations|carves runes that wait and burst|Symbols glow underfoot.|prepares the ground in advance|Unprepared, they are weaker.
aether-oathkeeper|oath-bright shields|channels a sworn vow into protection|A silver crest flares before them.|guards allies unshakably|A broken oath dims it.
aether-wildspeaker|wild calls|speaks with nature and borrows its strength|Leaves and animals stir at their voice.|turns the terrain to their side|Dead ground has little to say.
aether-spellblade|enchanted sword arcs|binds spells into each swing|The blade trails colored script.|blends steel and sorcery|Splitting focus is demanding.
`;
export const DISCIPLINE_FLAVOR=Object.fromEntries(RAW.trim().split('\n').map(line=>{
 const [key,things,does,looks,fight,catchLine]=line.split('|');
 return [key,{things,does,looks,fight,catch:catchLine}];
}));
