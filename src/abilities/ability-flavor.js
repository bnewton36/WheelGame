// Hand-written text for every additional ability, so no AI service is needed.
// Ability|Signature name|what it produces (plural)|what they do|how it looks|how it fights|the catch
const RAW=`
Fire Manipulation|Cinderheart|flames|raises, bends and snuffs out flame|Heat shimmers around their hands before fire curls out.|walls off escape routes and burns through cover|Wet or airless ground starves it.
Water Manipulation|Undertow Call|torrents|pulls water into whips, walls and waves|Droplets lift from everything nearby and gather.|drags opponents off balance and drowns their attacks|It is weakest where there is no water to draw on.
Earth Manipulation|Bedrock Will|slabs of stone|heaves stone and soil into shape|The ground ripples before pillars punch upward.|raises shields and breaks footing|It needs solid ground within reach.
Wind Manipulation|Galewright|gusts|turns moving air into blades and shoves|Dust and loose cloth whip into spirals.|deflects shots and pushes enemies out of position|Heavy, anchored targets barely notice it.
Ice Manipulation|Rime Oath|shards of ice|freezes moisture into spikes, floors and armor|Frost creeps outward from their feet.|locks limbs and turns the floor treacherous|Strong heat undoes their work quickly.
Lightning Manipulation|Stormvein|bolts|gathers charge and throws it|Hair lifts and blue arcs crawl over their skin.|strikes before a guard can be raised|Grounded or insulated targets shrug much of it off.
Plant Manipulation|Green Covenant|vines|commands roots, vines and blooms to grow|Shoots split the floor and twist toward the target.|binds, trips and shelters|Fire and barren ground work against them.
Sand Manipulation|Dune Hand|sandstorms|moves sand as if it were an extra limb|Grains hiss upward into a coiling shape.|blinds, buries and blocks|Water turns it heavy and slow.
Smoke Manipulation|Ashen Shroud|smoke clouds|thickens and steers smoke|A grey haze pours from their sleeves.|hides movement and chokes pursuers|A strong wind scatters it.
Mist Manipulation|Veilbreath|fog banks|calls fog that obeys them|The air turns white and sound goes soft.|lets them vanish and reappear beside a target|Enemies who hunt by sound still find them.
Metal Manipulation|Ironsong|metal blades|reshapes and hurls metal|Nearby metal hums, bends and lifts.|disarms opponents and turns their gear against them|Wood, stone and bone ignore it.
Lava Manipulation|Molten Crown|rivers of magma|melts rock and drives it where they please|The ground glows orange and slumps.|denies whole areas of the field|It endangers allies as readily as enemies.
Glass Manipulation|Shatterglass|glass shards|forms, sharpens and reassembles glass|Panes unfold from thin air with a bright chime.|cuts from many angles at once|Blunt force breaks their constructs.
Crystal Manipulation|Prism Root|crystal spires|grows crystal that holds its shape|Faceted growths climb with a ringing sound.|encases limbs and reflects beams|Growth takes a moment they may not have.
Light Manipulation|Dawnlace|beams|bends and concentrates light|A glare blooms and narrows to a needle.|dazzles first, then pierces|Deep darkness and thick smoke dim it.
Darkness Manipulation|Nightmantle|waves of darkness|pours out shadow that has weight|Light is swallowed around them like ink in water.|blinds, smothers and seizes|Strong light frays its edges.
Mud Manipulation|Mire King|mudslides|turns ground into grasping sludge|The floor softens and bubbles.|traps feet and smothers fire|Flight gets clean away from it.
Ash Manipulation|Cinderfall|ash storms|commands what fire leaves behind|Grey flakes rise and swirl like snow.|clogs lungs and obscures sight|It needs something to have burned, or must make ash slowly.
Steam Manipulation|Scald Veil|jets of steam|superheats vapor and releases it|White jets scream from the air.|burns through gaps in armor|It cools fast over distance.
Storm Calling|Tempest Herald|thunderstorms|summons weather that fights beside them|Clouds knot overhead even indoors.|hammers an area with rain, wind and strikes|The storm does not always pick friends from foes.
Snow Manipulation|Hush of Winter|blizzards|calls snow that muffles and drifts|Flakes fall only where they point.|slows, hides and buries|It melts near great heat.
Salt Manipulation|Brine Ward|salt spears|crystallizes salt into barriers and barbs|White lattices sprout with a crunch.|stings wounds and unsettles spirits|Water dissolves it.
Plasma Manipulation|Sunsplinter|plasma arcs|contains and launches ionized fire|A violet-white core pulses between their palms.|melts defenses outright|Containing it drains concentration fast.
Magnetism Manipulation|Polestar Grip|magnetic pulses|pulls and repels whatever will answer|Filings and nails stand on end around them.|yanks weapons away and flings debris|Nonmagnetic matter resists them.
Sound Manipulation|Resonant Throat|sonic booms|shapes noise into force or silence|The air visibly ripples in rings.|staggers balance and shatters brittle things|Vacuum and thick padding deaden it.
Acid Generation|Corrosive Bloom|acid sprays|secretes and flings dissolving fluid|Green-tinged droplets hiss where they land.|eats armor and weapons|Their own surroundings suffer too.
Tidal Command|Moonpull|tidal waves|moves water with the slow strength of the tide|The waterline rises against gravity.|sweeps a whole front aside|Gathering a tide takes time.
Seismic Manipulation|Faultwalker|quakes|sends shocks through the ground|Cracks race outward from each stamp.|topples groups and structures at once|Airborne enemies are untouched.
Wood Style Growth|Elderwood Pact|living timber|raises trees and wooden constructs from nothing|Trunks burst up and interlock.|cages, shields and crushes|Sustaining the forest is tiring.
Obsidian Forging|Black Edge|obsidian blades|forges volcanic glass on the spot|Dark liquid hardens into mirror-sharp stone.|cuts very cleanly and arms allies|The edges chip after a few hard blows.
Aurora Weaving|Skyveil|ribbons of aurora|weaves colored light that can be touched|Green and rose curtains drift from their fingers.|disorients, binds and shields|It is beautiful and therefore never subtle.
Black Flames|Ninth Ember|black flames|calls a fire that clings until its fuel is gone|Flames burn without light or sound.|forces enemies to abandon whatever catches|Putting them out again is hard even for the caster.
Absolute Zero|Stillpoint Frost|fields of absolute cold|stops motion by drawing out all heat|Air itself falls as glittering powder.|halts attacks mid-flight|It numbs the user as well.
Solar Fire|Helios Vein|solar flares|wields a clean, ferocious heat|A golden corona rings their body.|overwhelms regeneration and burns away curses|It wanes in deep night.
Lunar Light|Pale Tide|moonbeams|draws a cold radiance that soothes or cuts|Silver light pools around them.|heals allies and pierces illusions|It is strongest only after dusk.
Weather Dominion|Sky Sovereign|weather fronts|dictates wind, rain, heat and lightning together|The sky changes to match their mood.|sets the conditions of the whole battle|Their temper leaks into the forecast.
Primordial Elements|First Matter|elemental cataclysms|commands the elements as one raw substance|Colors churn and separate into fire, sea and stone.|answers any defense with its opposite|Balancing them all at once is punishing.
Antimatter Flame|Null Pyre|antimatter bursts|kindles a fire that unmakes what it touches|A hollow violet flame eats the space around it.|erases armor and terrain alike|One slip harms the user first.
Enhanced Strength|Titan Sinew|shockwaves from their blows|hits far harder than their frame should allow|Muscles tighten and the floor dents beneath them.|ends exchanges with one clean hit|Strength alone cannot reach a distant enemy.
Enhanced Speed|Quickblood|afterimages|moves faster than the eye comfortably follows|They blur at the edges.|strikes first and leaves first|Momentum makes sharp turns risky.
Enhanced Durability|Unbowed Frame|waves of recoil|soaks up punishment that should drop them|Blows land with a dull, flat sound.|lets them trade hits and win|Pain still registers.
Enhanced Senses|Wide Awake|sensory sweeps|catches scents, sounds and movement others miss|Their pupils sharpen and their head tilts.|defeats ambushes and camouflage|Loud or foul surroundings overwhelm them.
Night Vision|Owl's Gift|zones of perfect sight|sees clearly in near total darkness|Their eyes catch light like an animal's.|owns any fight after sundown|A sudden flash leaves them blinking.
Wall Crawling|Spider Stride|clinging trails|walks on walls and ceilings|Their palms stick without a sound.|attacks from angles nobody guards|Oiled or crumbling surfaces fail them.
Water Breathing|Gillsong|pockets of breathable water|breathes underwater as easily as air|Faint slits flutter at their neck.|turns any depth into home ground|On dry land it does nothing.
Elasticity|Rubberjoint|stretching strikes|stretches and snaps back without injury|Limbs extend with a creak and a twang.|hits from outside an enemy's reach|Clean cuts bypass it.
Claw Growth|Talonbite|rending slashes|grows hooked claws on demand|Nails lengthen into dark curves.|shreds guards and climbs surfaces|It is strictly close range.
Hardened Skin|Stonehide|armor plates|toughens their skin on command|A dull sheen spreads across them.|turns blades aside|Hardening stiffens their movement.
Prehensile Hair|Living Mane|braided lashes|moves their hair as extra hands|Strands lengthen and coil.|grabs, trips and parries|Fire and shears are a real threat.
Regeneration|Mendflesh|waves of regrowth|closes wounds and restores lost tissue|Steam rises as skin knits.|outlasts anyone who cannot finish quickly|Healing burns stamina.
Size Manipulation|Great and Small|size shifts|grows huge or shrinks tiny|Their outline swells or folds inward.|crushes from above or slips through cracks|Changing size takes a beat of vulnerability.
Animal Transformation|Beastskin|bestial surges|takes the forms of animals|Fur, feathers or scales ripple over them.|picks the right body for each moment|Animal instincts cloud judgement.
Shapeshifting|Borrowed Face|transformations|reshapes their body and features|Flesh flows like warm wax and resettles.|infiltrates, misleads and ambushes|Copying a look does not copy skill.
Extra Arms|Many Hands|flurries of blows|sprouts additional working arms|New limbs unfold from their shoulders.|blocks and strikes at the same time|Coordinating them takes focus.
Wing Growth|Unfurled|gale-force wingbeats|grows wings that carry them|Wings burst open with a snap of air.|fights from above|Damaged wings ground them.
Bone Manipulation|Marrow Forge|bone spikes|grows and sharpens their own skeleton|White points slide out through the skin without blood.|arms them when disarmed|It draws heavily on the body's reserves.
Poison Body|Venom Vessel|toxic clouds|produces poisons in their skin and breath|A sickly sweet smell surrounds them.|punishes anyone who grapples them|They must be careful about who they touch.
Camouflage|Vanishing Skin|zones of near invisibility|blends into any background|Their colors drain and match the wall.|sets up the first strike|Movement still gives them away.
Density Control|Heavy Feather|impacts of shifting weight|makes their body light as paper or dense as ore|The floor creaks, then they drift.|hits like a falling anvil or rides the wind|They cannot be both at once.
Liquid Body|Tideform|floods of living fluid|turns their body to liquid and back|They splash apart and reform.|lets blades pass through and seeps past doors|Freezing or electricity catches them badly.
Rapid Adaptation|Second Draft|adaptive surges|adjusts to a threat after surviving it|Small changes crawl over their skin.|makes the same trick work only once|The first hit still lands in full.
Body Splitting|Divided Self|detached strikes|separates their body into controllable pieces|Limbs drift free with no wound.|attacks from several directions|Losing track of a piece is a serious problem.
Metal Body|Living Alloy|metallic shockwaves|becomes moving metal|Their skin turns bright and clangs when struck.|shrugs off weapons and hits like a hammer|Magnets and lightning love them.
Gas Body|Drifting Self|vapor clouds|disperses into gas|They dissolve into a swirling haze.|avoids blows and fills enclosed rooms|Strong wind can carry them off.
Muscle Overdrive|Redline|bursts of raw force|forces their muscles far past safe limits|Veins stand out and heat pours off them.|wins a short, violent exchange|The crash afterwards is severe.
Blood Manipulation|Crimson Thread|blood lances|controls their own blood outside the body|Red ribbons spiral from a small cut.|makes blades, shields and binds|Every use costs them blood.
Cell Manipulation|Living Clay|cellular blooms|directs their cells to grow, harden or heal|Skin ripples in fine patterns.|answers injuries and builds natural weapons|Precise work needs calm.
Invulnerable Skin|Unbroken Hide|deflections|cannot be cut or pierced|Blades skate off as if on glass.|walks straight through most attacks|Impact and suffocation still work.
Organ Redundancy|Spare Parts|second winds|carries backup organs that take over|A faint second heartbeat kicks in.|keeps fighting after a fatal-looking blow|There are only so many spares.
Elemental Body|Avatar of Elements|elemental eruptions|becomes a chosen element in the flesh|Their shape burns, flows or crackles.|ignores ordinary weapons|The element's weakness becomes their own.
Reactive Evolution|Ever Onward|evolutionary leaps|grows new traits under mortal pressure|Plates, gills or eyes appear as needed.|turns a losing fight into a fresh matchup|They do not get to choose what grows.
Perfect Body Control|Total Command|precision strikes|governs every muscle, nerve and heartbeat|Their movements look rehearsed.|wastes no motion and feigns anything|It cannot exceed what the body can do.
Damage Storage|Grudge Well|released impacts|banks the harm they take and returns it|Bruises glow before the stored force erupts.|turns a beating into one enormous counter|Holding too much for long is dangerous.
Infinite Regeneration|Deathless Root|surges of total regrowth|rebuilds from almost nothing|Flesh pours back together from scraps.|wins by refusing to fall|Sealing or trapping them still works.
Absolute Adaptation|Answer to All|countermeasures|becomes proof against whatever they have faced|A turning sigil clicks forward above them.|makes long fights hopeless for the enemy|Adapting takes time they must survive.
Empathy|Open Heart|emotional echoes|feels what others feel|Their expression mirrors the person before them.|predicts aggression and calms tempers|Crowds are exhausting.
Danger Intuition|Prickling Neck|warnings|senses harm a moment before it arrives|They flinch toward safety first.|dodges ambushes and traps|It says when, not always what.
Photographic Memory|Perfect Archive|flashes of recall|remembers everything they have seen|Their eyes flick as if turning pages.|learns an opponent's habits quickly|Bad memories stay just as sharp.
Animal Speech|Wild Tongue|calls to beasts|converses with animals|Birds and strays gather to listen.|gains scouts and unlikely allies|Animals have their own opinions.
Lie Detection|Truth Ear|flashes of insight|knows when they are being deceived|A faint wince follows each lie.|reads feints in words and posture|Half-truths slip past.
Calming Aura|Still Waters|waves of calm|soothes anger and fear nearby|The mood softens and shoulders drop.|drains the fight out of an attacker|Disciplined or mindless foes resist it.
Dream Peeking|Night Window|glimpses into dreams|watches the dreams of sleepers|Their eyelids flutter in time with another's.|uncovers secrets before a confrontation|The target has to be asleep.
Language Comprehension|Babel Ear|webs of understanding|understands any spoken or written language|Unfamiliar script rearranges itself for them.|learns enemy orders and old warnings|It grants no skill at persuasion.
Telepathy|Silent Line|thought links|hears and sends thoughts|A soft pressure touches the listener's temple.|coordinates allies and reads intent|Noisy or shielded minds are hard to read.
Telekinesis|Unseen Hand|psychic shoves|moves things with thought alone|Objects tremble and then float.|disarms, throws and restrains|Heavy loads bring a splitting headache.
Illusion Casting|False Lantern|illusions|paints convincing sights and sounds|The scene wavers like heat haze.|misdirects attacks and hides the real one|Touch gives it away.
Fear Inducement|Dread Bloom|waves of terror|wakes a target's deepest fright|Shadows seem to lean toward the victim.|breaks morale before blows land|The fearless or mindless are immune.
Hypnosis|Swaying Word|trances|lulls a mind into suggestion|Their voice slows and eyes lock.|ends a fight quietly|It needs attention and a moment of calm.
Emotion Manipulation|Heartstring|mood swings|turns feelings up or down in others|Faces shift before people know why.|provokes mistakes or surrender|Strong conviction resists it.
Psychometry|Touch of Yesterday|visions of the past|reads an object's history by touch|They go quiet with a hand on the surface.|finds weaknesses in gear and trails|It needs physical contact.
Tactical Precognition|Three Moves Ahead|branching foresights|previews likely next moves|Faint outlines of possible actions flicker.|counters before the attack starts|Unpredictable foes muddy it.
Mental Shield|Vaulted Mind|psychic bulwarks|walls their thoughts against intrusion|A calm blankness settles over them.|shrugs off mind tricks and fear|It does nothing against a fist.
Memory Manipulation|Ink Eraser|memory edits|blurs, hides or plants recollections|Threads of light slip from a forehead.|makes an enemy forget a technique or a grudge|Careless edits leave obvious gaps.
Mind Control|Puppet Crown|domination waves|takes the reins of another's will|The target's pupils lose focus.|turns enemies on each other|A strong will fights back.
Dream Walking|Sleepstride|dream gates|enters and shapes dreams|Their body sleeps while their shadow stirs.|strikes where defenses are lowest|Their waking body is left exposed.
Astral Projection|Silver Cord|spirit excursions|leaves their body to scout as a spirit|A translucent double steps out of them.|passes walls and spies freely|The body left behind is helpless.
Sensory Theft|Lights Out|blackouts of the senses|steals sight, hearing or touch for a while|The victim's eyes cloud over.|leaves an enemy flailing|They can only hold so much at once.
Hive Mind|Many as One|linked networks|joins willing minds into one|Allies turn their heads in unison.|fights with perfect teamwork|Pain travels along the link too.
Psychic Constructs|Thoughtforge|mind-forged shapes|builds solid objects from willpower|Translucent violet forms assemble.|conjures shields, cages and blades|Constructs shatter when focus breaks.
Combat Simulation|War Table|rehearsed scenarios|runs a fight in their head before it happens|Their eyes go distant for a heartbeat.|chooses the winning opening|It is only as good as what they know.
Perfect Copying|Mirror Student|replicated techniques|learns a move by seeing it once|Their stance becomes the opponent's.|turns an enemy's best trick back on them|Moves needing special bodies stay out of reach.
Personality Rewriting|Quiet Author|rewrites of the self|reshapes who a person is|The target blinks and speaks differently.|turns a foe into a bystander|Undoing it cleanly is difficult.
Collective Unconscious Access|Deep Library|floods of shared knowledge|draws on what minds everywhere have known|Their voice briefly sounds like many.|finds the answer to almost any technique|It is easy to lose themselves in it.
Omniscient Sight|Lidless Eye|revelations|perceives whatever they turn their attention to|Their eyes fill with shifting light.|leaves no secret, trap or weakness hidden|Knowing is not the same as being able to act.
Absolute Command|The Last Word|irresistible orders|speaks commands that are obeyed|The air goes still around each word.|ends resistance with a sentence|The order must be heard.
Levitation|Weightless Grace|updrafts of lift|rises and hovers at will|They drift upward, feet slack.|stays clear of ground attacks|It is gentle, not fast.
Super Jumping|Skyspring|launch bursts|leaps enormous distances|A crouch, a crack, and they are gone.|closes gaps and clears obstacles|Mid-air they are easy to predict.
Air Walking|Cloudstep|stepping platforms|walks on empty air|Small ripples appear under each foot.|fights in three dimensions|A broken rhythm drops them.
Surface Sliding|Glidewake|slipstreams|glides over any surface|They skate with a hiss and a spray.|circles opponents at speed|Stopping is harder than starting.
Sprint Bursts|Flashfoot|speed bursts|accelerates violently for moments|Dust explodes where they stood.|steals the first strike|The burst is brief and tiring.
Grappling Threads|Silkline|tether webs|fires lines that hold their weight|Fine cords snap taut.|swings, binds and yanks|Sharp edges sever them.
Phasing Step|Half Here|flickers|slips partly out of reality between steps|Their outline stutters.|steps through a swing and answers it|Timing must be exact.
Flight|Open Sky|sonic wakes|flies freely|The air booms as they take off.|controls height and pursuit|Flight draws attention from everyone.
Teleportation|Blink Gate|blink jumps|vanishes and appears elsewhere|A soft pop and a swirl of dust.|strikes from behind and escapes traps|They need to picture the destination.
Intangibility|Ghostwalk|phase fields|lets matter and attacks pass through them|They turn faintly see-through.|ignores walls and blades|They cannot strike while untouchable.
Momentum Control|Carried Weight|momentum surges|stores, cancels or multiplies motion|Falling objects stop dead, then leap.|turns enemy charges against them|It needs something already moving.
Shadow Travel|Umbral Road|shadow gates|sinks into one shadow and rises from another|They pour into the dark at their feet.|ambushes from anywhere dim|Bright, shadowless light shuts the door.
Mirror Travel|Glass Door|mirror passages|steps through reflections|The mirror ripples like a pond.|flanks and retreats instantly|Breaking the mirrors strands them.
Burrowing|Mole King|tunnel collapses|tunnels through earth at speed|A moving mound tracks across the floor.|attacks from below|Solid metal stops them.
Blink Strikes|Stutter Fang|blink assaults|teleports in the middle of an attack|The blade vanishes and arrives elsewhere.|makes guards meaningless|The jumps are very short.
Portal Creation|Doorwright|portals|opens linked doorways in the air|A ring tears open onto somewhere else.|redirects attacks and moves armies|A portal works both ways.
Position Swapping|Switcheroo|swap cascades|trades places between people or objects|A clap, and everything is elsewhere.|puts enemies in their own line of fire|They must sense both targets.
Vector Manipulation|Turned Arrow|redirections|rewrites the direction of force|Incoming blows bend at right angles.|reflects almost anything with momentum|An attack they cannot perceive gets through.
Friction Control|Grease and Grip|slick fields|removes or multiplies friction|Feet fly out, or stick fast.|wrecks an enemy's footing and grip|Fliers barely care.
Lightspeed Dash|Photon Run|light trails|moves in a straight line at light's pace|A bright line, then silence.|arrives before the enemy sees them leave|Turning mid-dash is impossible.
Lightning Body Travel|Thunder Road|thunder dashes|becomes a bolt and jumps between points|A crack and a scorched path.|hits and relocates in one motion|Insulating barriers block the path.
Omnipresent Step|Everywhere Walk|simultaneous arrivals|moves as though already at their destination|Several of them seem to stand at once.|cannot be cornered|Keeping one self straight takes discipline.
Inertia Erasure|No Brakes|inertialess bursts|starts, stops and turns with no drag|Their motion looks edited.|makes impossible maneuvers routine|It offers no protection from a clean hit.
Anywhere at Once|Total Presence|presences|appears wherever they are needed, all together|They step out from every side.|surrounds a single enemy alone|A blow that strikes the true self still hurts.
Pocket Storage|Deep Sleeves|storage rifts|keeps objects in a hidden space|Things slide into nowhere.|always has the right tool|Living things will not go in.
Distance Sense|Surveyor's Eye|range readings|knows exact distances and positions|Their gaze measures without moving.|never misses by misjudging|It measures; it does not move anything.
Item Retrieval|Come Back|recall pulls|summons marked objects to their hand|The item whips through the air to them.|cannot be disarmed for long|Only marked things answer.
Gravity Manipulation|Heavy Hand|gravity crushes|raises, lowers or tilts gravity|Debris floats or the floor cracks.|pins enemies or flings them skyward|Holding it on many targets is draining.
Barrier Creation|Glass Bastion|barriers|raises invisible walls|A faint hexagonal shimmer appears.|blocks, traps and protects|A strong enough blow breaks it.
Spatial Cutting|Seamripper|spatial slashes|slices space along a line|A thin black seam opens and closes.|cuts regardless of armor|The line is visible a moment before it parts.
Distance Compression|Short Road|folded gaps|shrinks the space between two points|The far target lurches close.|punches someone across a field|It needs a clear line of sight.
Gravity Wells|Drowning Point|gravity wells|plants points that drag everything inward|Light bends around a dark bead.|gathers foes into one killing ground|Allies get pulled in too.
Spatial Manipulation|Architect of Room|spatial warps|stretches, folds and twists space|Corridors lengthen and angles turn wrong.|makes attacks travel forever or arrive at once|Complex folds strain the mind.
Dimensional Pockets|Hidden Parlor|pocket vaults|opens private spaces to hide or trap|A doorway appears where none was.|shelters allies or imprisons foes|Everything inside escapes if they lose control.
Space Folding|Origami Field|space folds|folds distance like paper|The horizon creases.|crosses any gap in a step|Unfolding badly can injure them.
Black Hole Spheres|Night Pearl|devouring spheres|forms orbs that swallow matter and light|A perfect black bead hums softly.|annihilates projectiles and cover|It does not care whose matter it takes.
Territory Creation|Own Ground|domains|unfolds an area that follows their rules|The surroundings repaint themselves.|guarantees their attacks connect inside|Raising it leaves them spent.
Dimension Hopping|Elsewhere Key|dimensional crossings|travels between separate realms|The air splits to show a strange sky.|leaves a fight and returns from any side|Finding the way back takes care.
Spatial Severance|World Cleaver|severing cuts|separates anything by cutting the space it occupies|Reality slides apart in two halves.|ignores toughness entirely|A missed cut damages the surroundings badly.
Infinite Distance Barrier|Never Arriving|endless gaps|places unreachable distance before every attack|Blows slow and hang just short of them.|cannot be touched while it holds|Keeping it up drains them steadily.
Pocket Universe Creation|Seedworld|worlds in miniature|builds self-contained realms|A sphere of scenery blooms in their palm.|fights on ground they invented|A realm needs constant attention to stay whole.
Singularity Command|Endpoint|singularities|creates and steers points of total collapse|Everything stretches toward a silent dot.|finishes anything that cannot escape|Losing grip on one is catastrophic.
Perfect Timing|Metronome|flawless moments|always knows the right instant|They move exactly as the opening appears.|lands counters and never fumbles|It cannot create an opening, only use one.
Lucky Streaks|Hot Hand|streaks of fortune|rides runs of unlikely luck|Coins land on edge and bullets miss.|survives the unsurvivable|The streak ends without warning.
Age Sense|Ring Counter|readings of age|knows the age of anything they see|Faint numbers seem to hover to their eyes.|spots disguises and ancient dangers|Knowledge is all it gives.
Time Perception Acceleration|Long Second|stretched moments|experiences time slowly while they think|Their eyes track a falling drop calmly.|reads and reacts to fast attacks|Their body is no quicker than before.
Probability Nudging|Tilted Coin|chance ripples|tips odds slightly in their favor|Small coincidences stack up.|turns near misses into hits|It cannot make the impossible happen.
Object Rewind|Mend Back|rewinds|returns objects to an earlier state|Shards leap back into a whole.|restores weapons and reverses traps|Living things are beyond it.
Brief Foresight|Glimmer|previews|sees a few seconds ahead|A doubled image precedes each action.|dodges what has not happened yet|Acting on it changes what they saw.
Time Slowing|Molasses Field|slowed zones|drags time inside an area|Rain hangs as beads inside it.|walks through attacks|The field tires them quickly.
Self Acceleration|Overclock|time-rushed assaults|speeds up their own time|They become a smear of motion.|delivers many blows in an instant|Their body pays for every skipped second.
Fate Reading|Red String|threads of destiny|reads where a person is headed|Thin threads show only to them.|finds the moment an enemy will fall|Fate shown is likely, not certain.
Luck Manipulation|Croupier|fortune swings|moves luck from one person to another|A die spins in the air and stops.|makes enemies trip over nothing|Borrowed luck comes due.
Time Skip|Missing Frame|erased moments|removes a slice of time that only they remember|Everyone blinks and things have moved.|avoids attacks that already happened|They cannot act on what they erased.
Echo Attacks|Second Strike|delayed echoes|makes a blow land again later|A ghostly copy of the swing repeats.|layers traps out of past attacks|Enemies who keep moving avoid the echo.
Time Stop|Frozen Hour|stopped instants|halts time and moves within it|Color drains and all sound ends.|strikes with no possible defense|The stop lasts only as long as their breath.
Personal Time Rewind|Do Over|resets of their own body|returns themselves to a moment ago|Wounds run backwards.|retries a mistake|The enemy remembers what happened.
Future Editing|Revision|altered outcomes|rewrites what is about to occur|A foreseen scene tears and redraws.|cancels a fatal blow before it exists|Every edit invites a new problem.
Causality Reversal|Effect Before|inverted causes|makes results come before their actions|The wound appears, then the swing.|cannot be blocked once declared|Holding the paradox is agonizing.
Temporal Dominion|Hourless Throne|time distortions|commands the flow of time around them|Clocks spin, stall and run backwards.|decides who gets to move|Such control attracts things that guard time.
Fate Rewriting|Torn Script|rewritten destinies|changes what was meant to be|A line of glowing script is struck through.|saves the doomed and dooms the safe|Old fate pushes back.
Timeline Branching|Forked Road|parallel outcomes|splits events and keeps the one they like|Overlapping ghosts act out each choice.|never has to commit to the losing path|Memories of dropped branches linger.
Energy Blasts|Lance of Will|energy blasts|fires raw energy from their body|Light gathers at the palm and roars out.|delivers ranged power on demand|Big shots need a moment to charge.
Energy Weapons|Bright Arsenal|blades of light|shapes energy into weapons|A humming edge snaps into being.|always fights armed|The weapon fades if their focus does.
Aura Cloak|Mantle of Flare|aura waves|wraps themselves in visible energy|A flickering outline surrounds them.|strengthens strikes and softens blows|It makes them impossible to hide.
Energy Sensing|Pulse Reader|detection pings|feels the energy of others|They turn toward something unseen.|finds hidden or distant foes|Suppressed energy slips past.
Healing Light|Gentle Dawn|healing waves|restores injuries with warm light|Soft gold settles over a wound.|keeps allies standing|It heals others faster than themselves.
Sparks of Force|Tinderpop|crackling sparks|snaps off small bursts of force|Bright pops dance on their fingertips.|harasses and distracts|Each spark is modest on its own.
Energy Absorption|Hungry Core|draining fields|swallows incoming energy|Attacks spiral into their chest.|turns enemy blasts into fuel|Physical blows are not energy to them.
Energy Shields|Bulwark Halo|shield domes|projects defensive fields|A curved plate of light rings out when struck.|protects a group|A shield covers only where they will it.
Explosive Touch|Fuse Fingers|detonations|charges what they touch to burst|A glowing mark ticks down.|turns debris into bombs|They must touch it first.
Kinetic Charging|Wound Spring|kinetic releases|stores motion and releases it in one blow|Their fists glow brighter with each step.|hits harder the longer the fight runs|Standing still leaves them empty.
Life Force Transfer|Shared Flame|life surges|moves vitality between bodies|A warm thread links two chests.|revives allies or saps enemies|Giving too much endangers them.
Soul Sight|Third Lantern|soul flares|sees souls and their condition|Their eyes glow faintly.|sees through disguises and possession|Some sights are hard to forget.
Sealing Arts|Locksmith Sigil|sealing arrays|locks away powers, beings and wounds|Script spirals out and snaps shut.|disables a threat without destroying it|Strong targets can break a hasty seal.
Energy Nullification|Dead Calm|null fields|snuffs out energy nearby|Glows gutter like candles.|makes casters ordinary|It silences allies too.
Soul Manipulation|Soulwright|soul shocks|grasps and reshapes souls|A pale shape is drawn half out of a body.|harms where armor cannot help|Those with guarded souls resist.
Life Drain|Pale Thirst|withering waves|draws life out of the living|Color fades from whatever they touch.|heals as it harms|It does nothing to the lifeless.
Nuclear Manipulation|Atom Heart|atomic blasts|commands the energy inside matter|A blinding point swells with heat.|levels defenses outright|Fallout is a risk to everyone present.
Radiation Control|Silent Glow|radiation pulses|emits, shields and steers radiation|A faint green haze and a ticking sound.|weakens foes through walls|Careless use poisons friends.
Power Bestowal|Kindling Gift|awakening waves|lends strength or abilities to others|A spark passes from their hand.|turns allies into threats|What they lend they cannot use.
Ability Theft|Open Palm|stolen powers|takes another's ability|A glowing shape is pulled free.|disarms an enemy and arms themselves|Each theft has conditions and a limit.
Power Negation Field|Plain Ground|suppression fields|switches off abilities around them|Effects sputter out at the boundary.|forces a fair fistfight|Their other powers may fail inside it.
Soul Harvest|Reaping Vow|harvests|gathers strength from the defeated|Faint lights drift into them.|grows stronger as a battle goes on|Carried souls are not always quiet.
Energy Infinity|Bottomless Well|inexhaustible torrents|never runs out of energy|Their aura burns steadily, never dimming.|wins any war of attrition|Endless supply does not mean fine control.
Ability Creation|Blank Card|invented powers|devises new abilities as needed|A card fills itself with fresh script.|answers any problem with a custom tool|Each invention needs rules and a price.
Source Energy|Wellspring|primal surges|draws on the energy everything is made from|White light with every color at its edge.|overpowers lesser energies completely|Drawing deeply risks dissolving into it.
Familiar Summoning|Little Friend|familiar swarms|calls a loyal companion|A small creature hops out of a circle.|scouts and harasses|The familiar can be hurt.
Tool Conjuring|Handy Pocket|conjured gear|makes simple tools appear|A wrench or rope pops into their grip.|improvises through any obstacle|Complex machines are beyond it.
Paper Animation|Folded Flock|paper swarms|brings folded paper to life|Cranes and blades unfold in flight.|cuts, scouts and binds|Water and flame ruin it.
Ink Creatures|Living Brush|ink beasts|paints creatures that leap off the page|Black strokes rise and snarl.|fields a pack in seconds|Smudging the ink weakens them.
Thread Creation|Weaver's Due|thread nets|spins strong thread from their fingers|Silver strands glint in the air.|traps and slices|Fire burns through it.
Chalk Constructs|Sidewalk Legion|chalk armies|makes chalk drawings solid|Powdery figures peel off the floor.|builds barriers and helpers|Rain is its mortal enemy.
Weapon Conjuring|Armory Heart|falling weapons|summons weapons from nowhere|Steel rains into ready hands.|switches weapons mid-swing|Conjured steel does not grant mastery.
Shadow Puppets|Dark Theatre|shadow troupes|gives shadows bodies|Silhouettes stand up and move on their own.|fights from several places|Strong light flattens them.
Clone Creation|Many Selves|clone armies|makes copies of themselves|Duplicates step out with identical grins.|overwhelms and confuses|Each clone is weaker than the original.
Golem Crafting|Clay Oath|golem ranks|builds guardians from stone or scrap|Rubble stacks itself into a giant.|holds the front line|Golems follow orders literally.
Beast Summoning|Wild Pact|beast stampedes|calls great creatures to fight|A circle flares and something huge steps through.|adds overwhelming muscle|A summoned beast has a temper.
Barrier Talismans|Paper Ward|warding lines|writes charms that hold evil out|Slips of paper glow along a boundary.|protects a place for hours|Tearing a talisman opens the ward.
Trap Sigils|Patient Snare|triggered fields|lays invisible glyphs that wait|The floor flashes as a foot lands.|wins fights before they start|It needs preparation.
Necromancy|Grave Chorus|risen hosts|raises and commands the dead|Cold mist and clawing hands.|never runs short of soldiers|The dead are slow and much feared.
Spirit Army|Ghost Banner|spectral legions|marshals loyal spirits|Ranks of pale soldiers fade in.|surrounds any enemy|Holy power scatters them.
Matter Transmutation|Alchemist's Palm|transmutations|turns one material into another|Blue light crawls and matter reshapes.|disarms and reshapes the battlefield|They must understand what they change.
Artificial Life|Second Genesis|living creations|creates beings with minds of their own|Something new opens its eyes.|builds specialists for any job|Creations may disagree with them.
Living Weapons|Faithful Steel|awakened arsenals|gives weapons a will|A blade twitches and hums.|fights even when dropped|A willful weapon can sulk.
Contract Demons|Fine Print|demonic hosts|summons demons bound by terms|A burning contract unrolls.|buys great strength for a price|Every clause will be tested.
Matter Creation|From Thin Air|material floods|creates matter of any kind|Substance condenses out of nothing.|buries, builds and supplies|Rare materials cost far more effort.
Legendary Hero Summoning|Call of Ages|heroic hosts|summons champions from legend|A figure in old armor kneels, then rises.|fields a warrior greater than most|Heroes have their own codes.
World Drawing|Cartographer's Pen|drawn landscapes|sketches terrain that becomes real|Ink lines lift into hills and towers.|chooses the battlefield|Drawing takes time under fire.
Creation from Nothing|Let There Be|creations|brings anything they can imagine into being|It is simply there.|supplies the perfect answer to every threat|Imagination and focus are the limit.
Genesis|Morning of All|new realms of life|creates land, life and laws together|Seas, soil and creatures unfurl in order.|replaces the battlefield with their own creation|What they make keeps living after the fight.
Minor Hexes|Petty Spite|strings of bad luck|lays small curses|A crooked sign is traced in the air.|trips, snags and distracts|A hex annoys more than it injures.
Itch Curse|The Unscratchable|itching fits|afflicts targets with unbearable itching|The victim squirms mid-stance.|ruins concentration at the worst time|Armor makes it worse but not deadly.
Poison Generation|Apothecary of Ill|venom mists|brews toxins inside themselves|Dark droplets bead on their nails.|wins slowly and surely|Antidotes and iron constitutions blunt it.
Disease Sense|Fever Nose|diagnoses|detects sickness and frailty|Their nose wrinkles at hidden illness.|finds the weak point in any body|It detects but does not inflict.
Binding Threads|Knot of Obligation|binding webs|ties targets with cursed cord|Red cords cinch from nowhere.|immobilizes for a finishing blow|Raw strength can snap them.
Silence Mark|Hushed Seal|silences|steals a target's voice|A dark stamp appears over the throat.|stops chants and commands|Silent casters do not care.
Paralysis Touch|Stone Nerve|numbing waves|freezes muscles on contact|A limb drops limp.|disables without killing|It requires getting close.
Decay Touch|Rust and Rot|decay blooms|ages and rots what they touch|Surfaces crumble to brown powder.|destroys weapons and armor|They must mind their own hands.
Blood Curse|Crimson Debt|blood binds|turns a drop of blood into a leash|A victim's veins glow dully.|harms from a distance once primed|It needs the target's blood first.
Nightmare Curse|Sleepless Gift|nightmare tides|fills minds with waking horrors|The victim swats at nothing.|shatters focus and rest|Fearless minds endure it.
Petrifying Gaze|Gorgon's Look|petrifying stares|turns what meets their eyes to stone|Grey creeps up from the feet.|ends a fight at a glance|Not looking is a perfect defense.
Weakness Infliction|Sapping Word|enfeeblement fields|drains strength and skill from targets|The victim's arms sag.|evens any matchup|It fades if they lose sight of the target.
Death Mark|Black Appointment|death sigils|brands a target who weakens toward doom|A dark mark counts down.|forces the enemy to rush|The mark takes time to mature.
Pain Transfer|Shared Wound|agony links|moves their injuries onto another|Their cut closes as the enemy's opens.|punishes every hit taken|The link needs to be set first.
Aging Touch|Stolen Years|age withering|hurries time through a body|Hair greys in seconds.|cripples the strongest fighter|The ageless are unaffected.
Plague Manipulation|Pale Rider|plagues|creates and directs disease|A sickly haze drifts with purpose.|fells crowds|It is very hard to call back.
Oath Enforcement|Sworn Chain|oath chains|makes promises binding|Golden links wrap a wrist at each vow.|punishes betrayal and seals terms|The other party has to agree.
Curse Reflection|Return to Sender|reflected curses|throws hexes and harm back|A dark mirror flashes.|makes curse users regret it|It does not turn a plain punch.
Instant Death Gaze|Final Glance|lethal stares|ends life with a look|The air chills in a narrow line.|finishes anything mortal|The undying and the unseen are safe.
Entropy Manipulation|Heat Death|entropy waves|speeds the unraveling of all things|Color and warmth leak from the world.|reduces any defense to dust|It does not rebuild what it breaks.
Sin Judgement|Scales of Ruin|judgement pillars|punishes according to a target's deeds|Great spectral scales tip.|crushes the guilty|The innocent barely feel it.
Erasure|Blank Page|erasures|removes things from existence|A clean white gap is left behind.|leaves nothing to recover|There is no undo.
Unbreakable Law of Death|Closing Bell|decrees of ending|declares that something must die, and it does|A single bell note sounds.|overrides regeneration and revival|The declaration costs them dearly.
Static Charge|Sweater Weather|static snaps|builds up static electricity|Hair stands and tiny sparks bite.|startles and fouls electronics|It is rarely more than a jolt.
Heat Sense|Pit Viper|thermal sweeps|sees body heat|Their eyes take on an amber ring.|tracks enemies through smoke|Cold-blooded or cloaked foes blur.
Vibration Sense|Tremor Sense|echo maps|feels movement through solids|They rest a hand on the floor and know.|cannot be snuck up on from the ground|Fliers make no vibration.
Thermal Exchange|Heat Ledger|heat swings|moves warmth from one thing to another|Frost forms here as metal glows there.|freezes and burns in one motion|Every gain needs a matching loss.
Pressure Control|Depth Charge|pressure bursts|raises and lowers air or water pressure|Ears pop and objects implode.|staggers and crushes|Open spaces bleed it off.
Light Refraction|Crooked Sight|mirages|bends light around things|Images slide a step from where they are.|makes enemies miss|Sound still gives the truth.
Elasticity Transfer|Bounce Law|rebounds|makes surfaces springy|Walls boing like stretched hide.|ricochets attacks and allies|It changes bounce, not strength.
Atomic Disassembly|Unbuilder|disintegration waves|takes matter apart atom by atom|Edges dissolve into glittering grain.|defeats any material armor|Complex targets take longer.
Quantum Tunneling|Long Odds Door|tunneling strikes|passes through barriers by sheer chance made certain|A blur, and they are through.|ignores walls and shields|A badly judged exit hurts.
Frequency Shattering|Glass Note|resonant booms|finds the note that breaks a thing|A rising tone, then cracks everywhere.|breaks armor and constructs|It takes a moment to tune.
Energy Conversion|Currency of Force|conversion bursts|turns one kind of energy into another|Heat becomes light becomes motion.|uses whatever the enemy throws|Some is always lost in the exchange.
Nanite Swarm|Silver Dust|nanite swarms|commands clouds of tiny machines|A metallic mist ripples like a school of fish.|builds, repairs and devours|Electric pulses scramble them.
Quantum Superposition|Both and Neither|overlapping states|is in several states until observed|Faint duplicates flicker around them.|attacks and dodges at the same moment|A keen observer collapses them.
Quantum Entanglement Strikes|Twinned Blow|linked impacts|hits one thing to harm its partner|Two marks glow in unison.|strikes targets that are out of reach|The link must be made first.
Entropy Reversal|Unspill|restoration waves|returns disorder to order|Ash climbs back into wood.|repairs wounds, walls and weapons|It works against the clock and tires fast.
Physical Constant Editing|Tuning Fork of Law|broken laws|changes the numbers reality runs on|Weight, light and heat all behave wrongly.|makes the enemy's training useless|A careless value endangers everyone.
Quantum Reality Collapse|Last Observation|collapsing fields|forces reality into the outcome they choose|Many ghostly scenes snap into one.|removes every outcome where they lose|It demands total concentration.
Small Wishes|Birthday Candle|tiny miracles|grants very modest wishes|A faint chime and a minor convenience.|finds a dropped weapon or a lucky opening|Anything ambitious fizzles.
Prop Summoning|Stage Hand|falling props|conjures harmless-looking stage props|An anvil-shaped thing wobbles into view.|distracts and blocks|Props are flimsy under stress.
Illusion Made Solid|Believe It|hard illusions|makes illusions real for as long as they are believed|The image gains weight and shadow.|hits with things that are not there|Disbelief dissolves it.
Rule Declaration|House Rules|enforced rules|announces a rule that binds everyone present|The words hang glowing in the air.|forbids an enemy's best move|They must obey it too.
Story Sense|Narrator's Ear|plot readings|senses how a situation would go as a story|They glance up as if hearing a voice.|spots betrayals and last stands early|Life does not always follow the script.
Probability Warping|Loaded Universe|impossible coincidences|forces unlikely things to happen|Every die in sight shows the same face.|makes a one-in-a-million shot routine|The odds snap back somewhere else.
Dream Manifestation|Waking Garden|dream tides|brings dreams into the waking world|Soft, strange shapes drift in.|fights with anything they can dream|A bad mood brings bad dreams.
Law Bending|Gray Area|bent rules|makes natural laws flexible around them|Water climbs and shadows lag.|finds an exit where none exists|Bent laws spring back.
Painting Into Life|Masterwork|painted worlds|paints scenes that become true|Brushstrokes hang in the air and set.|creates weapons, walls and beasts|The result is only as good as the art.
Reality Warping|The Redraft|reality warps|reshapes what exists around them|The world smears and settles anew.|turns any attack into something harmless|Unfocused thoughts leak into the change.
Wish Granting|Asked and Answered|granted wishes|makes spoken wishes come true|A warm light answers the request.|can deliver nearly any outcome|Wording is followed exactly.
Fiction Manipulation|Page Turner|story incursions|draws things out of stories|Words lift off a page into shapes.|calls on any tale's weapons|Each story brings its own rules.
Law Creation|Lawgiver|new laws|writes fresh laws of nature|A tablet of light records each one.|designs a fight the enemy cannot win|A law applies to its author.
Absolute Reality Warping|Total Draft|rewritings of existence|decides what is real|There is no transition; things are different.|wins by changing the question|Their own stray thoughts become facts.
Authorial Control|The Pen|authored outcomes|writes events before they play out|A line appears, then happens.|scripts the enemy's defeat|A story still needs to make sense.
Silence Aura|Library Hush|fields of silence|deadens all sound around them|Footsteps and voices simply stop.|hides approaches and stops chants|Allies cannot hear warnings either.
Presence Fading|Forgettable|gaps in attention|becomes easy to overlook|Eyes slide past them.|reaches striking range unnoticed|Attacking draws every eye back.
Sharpness Bestowal|Honing Touch|keen edges|makes anything razor sharp|A leaf sings as it cuts stone.|turns litter into weapons|The edge fades with time.
Weight of Words|Heavy Speech|crushing sentences|gives their words physical weight|Each syllable thuds into the floor.|pins foes by talking|Someone who cannot hear them is less affected.
Name Binding|True Calling|naming chains|gains power over what they can name|The name glows as it leaves their lips.|commands or seals the named|A hidden or false name defeats it.
Concept of Cutting|Severance Itself|abstract cuts|cuts without needing a blade or contact|Things simply come apart.|ignores distance to armor|What has no parts is hard to cut.
Concept of Distance|Near and Far|redefined gaps|decides what counts as close|The room feels vast, then tiny.|keeps every threat out of reach|Attacks on the mind cross anyway.
Concept of Rest|Lullaby Law|waves of stillness|brings motion and effort to a halt|Everything slows as if drowsy.|ends a charge or a siege quietly|The sleepless fight it longer.
Promise Manifestation|Kept Word|promises made solid|turns vows into real force|A glowing shape of the vow stands beside them.|grows with every promise honored|A broken promise breaks them back.
Truth Enforcement|Plain Daylight|fields of truth|makes lies and disguises impossible|Masks and illusions peel away.|exposes tricks and traps|Their own secrets come out too.
Concept of Victory|Winner's Law|certain outcomes|bends events toward their winning|Stumbles become strikes.|finds a path out of any losing fight|Victory must be defined, and the definition can be gamed.
Concept of Death|The Ending|touches of finality|wields ending itself|Color drains along its path.|ends things that should not be killable|It cannot give anything back.
Concept of Freedom|No Chains|broken bonds|cannot be held, sealed or commanded|Restraints fall away.|shrugs off every bind|It frees enemies caught nearby as well.
Concept of Boundaries|Line in the Sand|absolute borders|draws lines that nothing may cross|A plain line glows on the ground.|divides, protects and imprisons|They have to draw it first.
Concept of Infinity|Without End|endless expansions|applies endlessness to anything|A single object repeats into the distance.|makes attacks, walls or supplies unending|The mind strains to hold it.
Concept of Nothingness|The Hush After|voids|brings about pure absence|A blank that the eye refuses.|swallows any attack|Nothing does not distinguish friend from foe.
Concept of Existence|I Am|declarations of being|decides what gets to exist|Things flicker, then are or are not.|denies an enemy's powers outright|A wavering sense of self weakens it.
Bubble Manipulation|Soap Sovereign|bubbles|blows bubbles that are far tougher than they look|Iridescent spheres drift and wobble.|traps, shields and lifts|A sharp enough point can pop a careless one.
Cooking Magic|Hearth Blessing|enchanted feasts|cooks meals with magical effects|Steam curls into little symbols.|feeds allies strength and healing|The food has to be eaten.
Perfect Parking|Curb Whisperer|perfect parking spaces|always finds a flawless place to stop|A space opens exactly where needed.|positions vehicles, wagons and themselves precisely|Its combat value is very debatable.
Sock Summoning|Lost and Found|sock avalanches|summons every missing sock|Mismatched socks rain down.|blinds, gags and buries|They are only socks.
Rubber Duck Command|Admiral Quack|duck fleets|commands rubber ducks|A squeaking armada advances.|distracts and floats|Morale damage is its main damage.
Bread Manipulation|Loafweaver|bread walls|shapes and hardens bread|Crusts rise and knot together.|feeds allies and blocks blows|Water turns it soggy.
Cheese Manipulation|Curd Lord|cheese floods|controls cheese in every form|Molten strands stretch endlessly.|gums up joints and footing|Mice are a genuine hazard.
Instant Naps|Power Snooze|drowsy spells|falls asleep instantly and wakes refreshed|A single snore and they are restored.|recovers mid-battle|They are asleep while it happens.
Pigeon Whispering|Coo Network|pigeon flocks|commands pigeons|Grey wings gather on every ledge.|spies, carries messages and swarms|Pigeons are easily distracted by crumbs.
Glitter Explosions|Sparkle Bomb|glitter storms|detonates clouds of glitter|A dazzling shimmer coats everything.|blinds and marks hidden foes|Cleanup never ends.
Infinite Snacks|Endless Pantry|snack avalanches|never runs out of snacks|Packets tumble from their sleeves.|sustains a party indefinitely|Nutrition is not guaranteed.
Spoon Bending|Cutlery Sage|bent metal|bends spoons and, with effort, other things|A spoon droops with a slow twang.|ruins buckles and latches|Spoons are its comfort zone.
Soap Slicking|Slip Artist|slippery foam|coats things in slick lather|Suds spread across the floor.|drops charging enemies|It also cleans them up.
Music Weaving|Battle Hymn|sound tapestries|turns melodies into effects|Glowing notes circle them.|buffs allies and unsettles foes|Losing the rhythm breaks the spell.
Dance Combat Magic|Deadly Choreography|rhythm waves|casts through dance|Each step leaves a ring of light.|dodges and strikes in one motion|Stopping the dance stops the magic.
Card Manipulation|Dealer's Flourish|card storms|charges and throws playing cards|A deck riffles itself in mid-air.|cuts, traps and tricks|They work with the hand they draw.
Dice Fate|Natural Twenty|rolls of fate|rolls dice that decide what happens|Huge glowing dice clatter.|can turn any moment on a lucky roll|A bad roll is just as binding.
Toy Animation|Toybox General|toy armies|brings toys to life|Tin soldiers march in formation.|swarms and scouts|Toys break easily.
Sticker Sealing|Gold Star|sticker seals|seals things by slapping stickers on them|A cheerful sticker locks a target in place.|disables weapons and powers|Peeling it off releases everything.
Balloon Constructs|Twist and Shout|balloon legions|makes squeaky balloon creations|Balloon beasts inflate with a squeal.|cushions falls and blocks|Pins are a constant threat.
Meme Summoning|Reaction Image|meme barrages|manifests famous reactions|A giant expressive face appears.|stuns through pure confusion|Old memes hit weakly.
Comedic Timing|The Beat|punchline moments|bends events to whatever is funniest|A pause, then disaster for someone.|turns serious attacks into pratfalls|The joke can be on them.
Vending Machine Call|Exact Change|vending machine drops|calls down vending machines|A humming machine slams into place.|crushes, shields and refreshes|It may still eat their coins.
Cartoon Physics|Don't Look Down|cartoon mayhem|obeys cartoon rules|They hang in mid-air until they notice.|survives falls, flattening and blasts|Seriousness breaks the spell.
Food Alchemy|Five Course Forge|edible transmutations|turns ingredients into anything edible, and back|Flour swirls into shapes.|supplies and improvises|It will not work on the inedible.
Game Menu Access|Pause Screen|menu overlays|opens a floating menu only they can use|A translucent window pops up.|checks enemies and swaps gear instantly|The fight does not always pause with it.
Save Point Creation|Checkpoint|reload points|marks a moment they can return to|A rotating crystal appears.|undoes a disastrous fight|Only one save exists at a time.
Plot Armor|Main Character Energy|convenient miracles|cannot quite be finished off|Debris falls everywhere except on them.|survives situations that should end them|It protects the story, not their dignity.
Fourth Wall Breaking|Hello Out There|meta interventions|knows they are in a game and acts on it|They look straight out and wink.|cites the wheel's own odds at their enemies|Nobody else believes them.
Respawn|Extra Life|respawn flashes|returns after death|They fade out and drop back in.|can afford a reckless plan|Each return takes a while.
Stat Screen Editing|Cheat Menu|edited stats|tweaks numbers on a visible status screen|Glowing digits scroll and change.|shifts strength to wherever it is needed|The total they can move is limited.
Protagonist Privilege|Chosen by the Wheel|destined comebacks|gets the dramatic turnaround when it counts|Music seems to swell.|wins from the very edge of defeat|It only fires when things are truly bad.
`;
export const ABILITY_FLAVOR=Object.fromEntries(RAW.trim().split('\n').map(line=>{
 const [type,signature,things,does,looks,fight,catchLine]=line.split('|');
 return [type,{signature,things,does,looks,fight,catch:catchLine}];
}));
