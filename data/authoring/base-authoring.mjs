// Content authoring only. The runtime consumes catalog.json, never this module.
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const universes = [
  ['db','Dragon Ball','Ki','#efad54','Cosmic martial arts'],
  ['bleach','Bleach','Reiryoku','#aa9aff','Souls, spirit blades & resurrections'],
  ['naruto','Naruto','Chakra','#f49065','Bloodlines, shinobi arts & sages'],
  ['op','One Piece','Haki','#60bfee','Inherited will & the grand seas'],
  ['hxh','Hunter × Hunter','Nen','#84d7a2','Aura, vows & personal expression'],
  ['jjk','Jujutsu Kaisen','Cursed energy','#ca95dd','Innate techniques & binding vows'],
  ['bc','Black Clover','Mana','#a4c76b','Grimoires, spirits & devils'],
  ['ds','Demon Slayer','Breathing','#e88894','Sword forms & blood demon arts'],
  ['ft','Fairy Tail','Magic','#f5ca7e','Guild magic & dragon legacies'],
  ['fma','Fullmetal Alchemist','Alchemy','#9eb3cd','Equivalent exchange & transmutation'],
  ['fantasy','Mythic Realms','Aether','#7ed1c8','Original fantasy lineages'],
  ['rift','Riftborn','Convergence','#e1bdf6','Original crossover hybrids']
].map(([id,name,system,color,description])=>({id,name,system,color,description,weight:id==='rift'?2:10}));

// name | species/clan/ancestry/hybrid | inherited tags | weight | visual descriptor
const packs = {
db: [
'Earthling|species|human,ki|30|human martial artist',
'Saiyan|species|saiyan,ki,tail|12|wild hair and a brown simian tail',
'Saiyan–Earthling|hybrid|saiyan,human,ki|8|human face with a fierce Saiyan silhouette',
'Namekian Warrior|ancestry|namekian,ki|10|green skin, antennae and pointed ears',
'Namekian Dragon Clan|clan|namekian,dragon-clan,ki|6|green skin and ceremonial layered robes',
'Frost Demon|species|frost,ki|4|smooth bio-armor, a long tail and gemstone plates',
'Majin|species|majin,ki|4|rose-colored skin and a head tendril',
'Bio-Android|species|bio-android,ki|3|insectoid bio-armor and luminous seams',
'Android|species|android,ki|9|a subtle mechanical frame and human features',
'Shinjin|species|shinjin,ki,god-ki|2|pointed ears, pale skin and swept hair',
'Yardratian|species|yardratian,ki|7|a compact alien frame and layered travel clothes',
'Tuffle|species|tuffle,ki|7|a small humanoid engineer with advanced tools',
'Cerealian|species|cerealian,ki|5|green hair and contrasting eyes',
'Heeter Clan|clan|heeter,ki|4|blue skin and long textured hair',
'Kanassan|species|kanassan,ki|5|an aquatic face and scaled skin',
'Metalman|species|metalman,ki|5|a riveted metal body and furnace glow',
'Angel Lineage|ancestry|angel,ki,god-ki|1|pale blue skin, white hair and a floating ring',
'Legendary Saiyan Lineage|ancestry|saiyan,legendary,ki,tail|1|a towering build and green aura sparks'
],
bleach: [
'Human Medium|ancestry|human,reiryoku|22|a human with visible spirit particles',
'Shinigami|species|shinigami,reiryoku|16|layered black spirit robes and a sealed sword',
'Hollow|species|hollow,reiryoku|12|a bone mask and a hollow chest opening',
'Arrancar|species|arrancar,reiryoku|8|a partial bone mask and a sheathed spirit blade',
'Quincy|ancestry|quincy,reiryoku|10|white tailored clothing and a spirit bow',
'Fullbringer|ancestry|fullbringer,reiryoku|8|a cherished object radiating spectral energy',
'Visored|hybrid|shinigami,hollow,visored,reiryoku|3|black spirit robes and a broken white mask',
'Kuchiki Clan|clan|shinigami,kuchiki,reiryoku|6|a noble scarf and refined black robes',
'Shihoin Clan|clan|shinigami,shihoin,reiryoku|6|sleek movement-ready spirit clothing',
'Shiba Clan|clan|shinigami,shiba,reiryoku|6|rugged spirit robes and firework charms',
'Tsunayashiro Clan|clan|shinigami,tsunayashiro,reiryoku|3|ornate noble spirit attire',
'Ishida Lineage|clan|quincy,ishida,reiryoku|5|precise white attire and a luminous bow',
'Kurosaki Mixed Lineage|hybrid|shinigami,quincy,hollow,human,stabilized,reiryoku|1|mixed spirit robes, a bone accent and blue light',
'Modified Soul|species|modified-soul,reiryoku|9|an artificial soul housed in a humanlike vessel',
'Wolf Clan|clan|wolf,reiryoku|4|a wolf head, fur and spirit armor'
],
naruto: [
'Shinobi Human|species|human,chakra|25|a practical shinobi outfit with an original insignia',
'Uchiha Clan|clan|human,uchiha,chakra|8|dark hair and intense eyes',
'Hyuga Clan|clan|human,hyuga,chakra|8|pale eyes and flowing shinobi clothing',
'Uzumaki Clan|clan|human,uzumaki,chakra|8|red hair and spiral-patterned accessories',
'Senju Clan|clan|human,senju,chakra|7|sturdy armor and a grounded martial stance',
'Nara Clan|clan|human,nara,chakra|10|dark tied hair and shadow motifs',
'Akimichi Clan|clan|human,akimichi,chakra|10|a broad build and patterned protective gear',
'Yamanaka Clan|clan|human,yamanaka,chakra|10|light hair and a poised expression',
'Aburame Clan|clan|human,aburame,chakra|8|high-collared attire and tiny beetles',
'Inuzuka Clan|clan|human,inuzuka,chakra|10|fanglike face markings and a canine companion',
'Kaguya Clan|clan|human,kaguya,chakra|3|pale skin and sculpted bone ornaments',
'Hozuki Clan|clan|human,hozuki,chakra|7|waterlike translucent accents',
'Yuki Clan|clan|human,yuki,chakra|5|cool-toned hair and ice crystals',
'Otsutsuki|species|otsutsuki,chakra|1|pale skin, horns and ceremonial white clothing',
'Jugo Lineage|ancestry|human,jugo,chakra|4|asymmetric natural-energy markings',
'Kurama Clan|clan|human,kurama-clan,chakra|4|a dreamlike painterly aura',
'Sarutobi Clan|clan|human,sarutobi,chakra|9|practical armor and a staff',
'Hatake Clan|clan|human,hatake,chakra|6|silver hair and a travel-worn shinobi cloak'
],
op: [
'Sea Human|species|human,haki|30|weathered seafarer clothing',
'Fish-Man|species|fishman,haki|12|fins, gills and aquatic skin',
'Merfolk|species|merfolk,haki|9|a flowing aquatic tail and ocean ornaments',
'Giant|species|giant,haki|7|a colossal stature and island-forged armor',
'Ancient Giant|ancestry|giant,ancient-giant,haki|1|an enormous horned silhouette',
'Mink|species|mink,haki|9|animal features, fur and electric sparks',
'Lunarian|species|lunarian,haki|1|dark skin, white hair, black wings and back flames',
'Longarm Tribe|ancestry|longarm,haki|8|unusually long double-jointed arms',
'Longleg Tribe|ancestry|longleg,haki|8|very long legs and tailored boots',
'Longneck Tribe|ancestry|longneck,haki|6|a tall neck with layered necklaces',
'Three-Eye Tribe|ancestry|three-eye,haki|3|a third eye on the forehead',
'Tontatta|species|tontatta,haki|7|a tiny humanoid frame and fluffy tail',
'Skypiean|ancestry|skyfolk,haki|8|small white back wings and cloud ornaments',
'Shandian|ancestry|skyfolk,shandian,haki|7|small wings and patterned warrior gear',
'Birkan|ancestry|skyfolk,birkan,haki|6|downturned small wings and long earrings',
'Buccaneer|ancestry|buccaneer,haki|2|an unusually large powerful humanoid frame',
'Wotan|hybrid|fishman,giant,haki|2|a huge aquatic humanoid frame',
'Kuja Lineage|ancestry|human,kuja,haki|7|serpent motifs and island warrior clothing'
],
hxh: [
'Hunter Human|species|human,nen|30|adventurer clothing and aura wisps',
'Kurta Clan|clan|human,kurta,nen|4|scarlet eyes when emotionally awakened',
'Zoldyck Family|clan|human,zoldyck,nen|5|assassin travelwear and a controlled gaze',
'Chimera Ant Soldier|species|ant,nen|10|mixed insect and animal features',
'Chimera Ant Officer|ancestry|ant,officer,nen|6|insect armor and a commanding stance',
'Chimera Ant Royal Lineage|ancestry|ant,royal-ant,nen|1|regal chitin armor and intense aura',
'Kiriko|species|kiriko,nen|6|a foxlike shapeshifter silhouette',
'Magical Beast|species|magical-beast,nen|8|an intelligent fantastical beast form'
],
jjk: [
'Sorcerer Human|species|human,cursed-energy|25|modern layered clothes and curse wisps',
'Gojo Clan|clan|human,gojo,cursed-energy|3|pale hair and intricate eye highlights',
'Zenin Clan|clan|human,zenin,cursed-energy|7|traditional martial clothing and a cursed tool',
'Kamo Clan|clan|human,kamo,cursed-energy|7|deep red accents and ritual sleeves',
'Inumaki Clan|clan|human,inumaki,cursed-energy|5|mouth sigils and a high collar',
'Cursed Spirit|species|curse,cursed-energy|10|an uncanny spirit body and violet haze',
'Disaster Curse|ancestry|curse,disaster,cursed-energy|2|a body shaped by a natural catastrophe',
'Death Painting|hybrid|human,curse,death-painting,cursed-energy|3|dark face markings and a blood-red aura',
'Cursed Corpse|species|cursed-corpse,cursed-energy|8|a constructed body with glowing core seams',
'Incarnated Vessel|ancestry|human,vessel,cursed-energy|5|subtle ritual markings and a second shadow'
],
bc: [
'Clover Commoner|ancestry|human,mana|24|a simple cloak and weathered grimoire',
'Clover Noble|ancestry|human,noble,mana|12|fine robes and an ornate grimoire',
'Silva Royal Family|clan|human,royal,silva,mana|5|silver hair and elegant armor',
'Vermillion Royal Family|clan|human,royal,vermillion,mana|5|red hair and flame-colored trim',
'Kira Royal Family|clan|human,royal,kira,mana|4|golden trim and aristocratic robes',
'Elf|species|elf,mana|7|pointed ears and natural mana markings',
'Human–Elf|hybrid|human,elf,mana|3|subtle pointed ears and luminous markings',
'Dwarf|species|dwarf,mana|5|a compact build and crystal ornaments',
'Devil|species|devil,mana|2|dark horns, shadow wings and a jagged tail',
'Witch|ancestry|human,witch,mana|8|a wide hat and a floating grimoire',
'Spade Lineage|ancestry|human,spade,mana|7|winter clothing and a dark grimoire',
'Hino Lineage|ancestry|human,hino,mana|7|layered robes and a spell scroll'
],
ds: [
'Slayer Human|species|human,breathing|30|a patterned haori and a nichirin blade',
'Kamado Lineage|clan|human,kamado,breathing|5|warm eyes and an original sun-patterned accessory',
'Tsugikuni Lineage|clan|human,tsugikuni,breathing|2|a flame-shaped forehead mark',
'Rengoku Lineage|clan|human,rengoku,breathing|6|flame-toned hair and a warm cloak',
'Kocho Lineage|clan|human,kocho,breathing|6|butterfly-patterned haori and a slender sword',
'Uzui Lineage|clan|human,uzui,breathing|6|decorative gems and twin blades',
'Shinazugawa Lineage|clan|human,shinazugawa,breathing|5|pale hair and weathered slayer gear',
'Ubuyashiki Family|clan|human,ubuyashiki,breathing|4|formal robes and a serene expression',
'Demon|species|demon,blood-art|12|unusual irises, fangs and organic markings',
'Tamayo-Altered Demon|ancestry|demon,altered-demon,blood-art|3|restrained demon features and medicinal ornaments'
],
ft: [
'Guild Human|species|human,magic|25|adventurer clothing and an original guild emblem',
'Dragon|species|dragon,magic|3|scales, broad wings and a powerful tail',
'Exceed|species|exceed,magic|8|a small winged feline body',
'Celestial Spirit|species|celestial,magic|5|starlit skin and constellation jewelry',
'Etherious|species|etherious,magic|3|demonic features and glowing script',
'Dragon-Slayer Lineage|ancestry|human,dragon-slayer,magic|5|subtle scales and a dragon-themed scarf',
'Strauss Family|clan|human,strauss,magic|6|white hair and transformation sigils',
'Heartfilia Family|clan|human,heartfilia,magic|6|golden keys and elegant traveling attire'
],
fma: [
'Amestrian Human|species|human,alchemy|30|a long coat and alchemical gloves',
'Ishvalan|ancestry|human,ishvalan,alchemy|8|dark skin, pale hair and red eyes',
'Xingese|ancestry|human,xingese,alchemy|12|layered traveling clothes and medicine tools',
'Xerxesian Lineage|ancestry|human,xerxesian,alchemy|4|golden hair and golden eyes',
'Homunculus|species|homunculus,alchemy|3|a humanlike body with an original alchemical sigil',
'Human Chimera|hybrid|human,chimera,alchemy|8|human and animal features blended together',
'Soul-Bound Armor|species|soul-armor,alchemy|5|an empty suit of armor with a glowing soul seal'
],
fantasy: [
'High Elf|species|elf,aether|12|long ears and silver-thread robes',
'Wood Elf|species|elf,wood-elf,aether|14|leaf ornaments and woodland leathers',
'Dark Elf|species|elf,dark-elf,aether|10|violet skin and moonlit eyes',
'Mountain Dwarf|species|dwarf,aether|15|a broad compact frame and engraved armor',
'Orc|species|orc,aether|15|tusks, green skin and forged iron armor',
'Goblin|species|goblin,aether|18|green skin, long ears and salvaged equipment',
'Halfling|species|halfling,aether|16|a small frame and comfortable travel clothing',
'Tiefling|species|tiefling,aether|8|curved horns and a slender tail',
'Aasimar|species|aasimar,aether|5|luminous eyes and faint feathered light',
'Dragonborn|species|dragonborn,aether|7|a draconic head, scales and a sturdy frame',
'Fae|species|fae,aether|6|delicate wings and iridescent skin',
'Vampire|species|vampire,aether|5|pale skin, fangs and dark velvet',
'Werewolf|species|werewolf,aether|7|wolf ears, fur and clawed hands',
'Lich|species|lich,aether|2|an arcane skeleton and floating runes',
'Slime|species|slime,aether|14|a translucent gelatinous body',
'Phoenixkin|species|phoenix,aether|3|ember feathers and glowing eyes',
'Golem|species|golem,aether|10|a carved stone body and a crystal core',
'Merrow|species|merrow,aether|9|deep-sea scales and bioluminescent fins',
'Centaur|species|centaur,aether|12|a humanoid torso and a powerful equine body',
'Kitsune|species|kitsune,aether|5|fox ears and multiple soft tails'
],
rift: [
'Saiyan–Shinigami|hybrid|saiyan,shinigami,ki,reiryoku,riftborn|1|a brown tail, wild hair and black spirit robes',
'Uchiha–Quincy|hybrid|human,uchiha,quincy,chakra,reiryoku,riftborn|1|dark hair, red eye accents and a white spirit mantle',
'Mink–Chimera Ant|hybrid|mink,ant,haki,nen,riftborn|1|fur and insect chitin with electric highlights',
'Arrancar–Devil|hybrid|arrancar,devil,reiryoku,mana,riftborn|1|broken bone mask, curved horns and shadow wings',
'Namekian–Elf|hybrid|namekian,elf,ki,mana,riftborn|1|green skin, antennae and elegant pointed ears',
'Quincy–Hollow (Stabilized)|hybrid|quincy,hollow,reiryoku,stabilized,riftborn|1|a bone visor, white mantle and blue spirit circuitry',
'Saiyan–Uzumaki|hybrid|saiyan,human,uzumaki,ki,chakra,riftborn|1|wild red hair, a tail and spiral charms',
'Dragonborn–Slayer|hybrid|dragonborn,human,breathing,aether,riftborn|1|a draconic face, scales and a patterned haori'
]};
export const races = Object.entries(packs).flatMap(([universe,rows])=>rows.map(row=>{
 const [name,kind,tags,weight,appearance] = row.split('|');
 return {id:`${universe}-${slug(name)}`,name,universe,kind,tags:tags.split(','),weight:+weight,appearance,
   base:{power:35,speed:35,durability:35,control:35,skill:35,will:40,potential:55},
   note: universe==='rift'?'Original FATEBOUND crossover; not canon.':'Franchise-inspired identity; access and balance are FATEBOUND rules.'};
}));
// Deliberate game balance, not assertions of canonical power scaling.
for(const r of races){
 if(r.tags.some(t=>['saiyan','frost','dragon','angel','otsutsuki','royal-ant'].includes(t))) {r.base.power+=18;r.base.potential+=20;}
 if(r.tags.some(t=>['giant','golem','metalman','orc'].includes(t))) {r.base.durability+=18;r.base.speed-=8;}
 if(r.tags.some(t=>['mink','shihoin','zoldyck','fae'].includes(t))) r.base.speed+=16;
 if(r.tags.some(t=>['elf','quincy','hyuga','gojo'].includes(t))) r.base.control+=12;
 if(r.kind==='hybrid') {r.base.potential+=10;r.base.control-=8;}
}
const has=(...tags)=>({tags});
const any=(...tags)=>({any:tags.map(t=>has(t))});
const all=(...conditions)=>({all:conditions});
const min=(stat,value)=>({min:{[stat]:value}});
const o=(id,name,weight=10,tags=[],bonus={},requires={},description='',appearance='')=>({id,name,weight,tags,bonus,requires,description,appearance});
const wheel=(id,name,requires,options)=>({id,name,requires,options});
export const wheels = [
 wheel('aptitude','Innate potential',{},[
  o('steady','Steady spirit',42,[],{power:5,skill:5,potential:5}, {},'Reliable foundations; growth comes through practice.'),
  o('gifted','Gifted',30,[],{power:10,control:10,potential:15}),
  o('prodigy','Prodigy',20,['prodigy'],{power:18,control:18,skill:18,will:15,potential:25}),
  o('singularity','Singularity',8,['prodigy'],{power:30,control:30,skill:30,will:25,potential:35})]),
 wheel('training','A life before the rift',{},[
  o('wanderer','Wandering apprentice',30,[],{skill:8,speed:8}),
  o('disciple','Temple disciple',30,['discipline'],{control:20,will:15,skill:12}),
  o('veteran','Battlefield veteran',25,['discipline'],{power:15,durability:15,skill:22,will:20}),
  o('master','Otherworld master',15,['discipline','mastery'],{power:22,control:25,skill:28,will:25})]),
 wheel('catalyst','Destiny catalyst',{},[
  o('resolve','Unbroken resolve',35,['resolve'],{will:15}),
  o('moon','Moonlit awakening',15,['full-moon'],{control:8},{},'Moon exposure enables lunar forms.'),
  o('ritual','Divine mentorship',8,['god-ki','divine-training'],{control:15},{},'A FATEBOUND pathway to divine ki, not an automatic transformation.'),
  o('spirit-bond','Spirit contract',12,['spirit-bond'],{control:12}),
  o('devil-pact','Devil-binding pact',7,['devil-pact'],{power:15},{},'A pact grants access; control is still required.'),
  o('sage-mentor','Sage mentorship',10,['sage-training'],{will:10,control:10}),
  o('beast-seal','Tailed-beast seal',5,['jinchuriki'],{power:18},{},'Original host; beast cooperation remains a prerequisite.'),
  o('soul-trial','Soul reconciliation',8,['soul-bond','stabilized'],{control:18},{},'Stabilizes conflicting soul energies.')]),
 wheel('ki','Ki discipline',has('ki'),[
  o('ki-wave','Ki wave',40,['ki-wave'],{power:8}),o('kamehameha','Kamehameha',25,['ki-wave'],{power:12},min('control',45)),
  o('instant-transmission','Instant Transmission',12,['teleport'],{speed:20},min('control',60),'Requires a sensed energy signature.'),
  o('spirit-control','Spirit Control',15,['spirit-control'],{control:15}),
  o('kaioken','Kaioken',8,['kaioken'],{power:22,durability:-8},all(has('discipline'),min('control',60)),'Strains the body; durability penalty.')]),
 wheel('spirit-art','Spiritual discipline',has('reiryoku'),[
  o('spirit-sense','Spiritual perception',45,['spirit-sense'],{skill:12},{},'Senses spiritual pressure without granting an inherited lineage.'),
  o('kido','Kido barrier craft',30,['kido'],{control:15},has('discipline'),'Trained spiritual arts; FATEBOUND allows compatible foreign souls to study them.'),
  o('reishi-step','Reishi foothold',25,['spirit-step'],{speed:12},{},'A platform of gathered spirit particles.')]),
 wheel('zanpakuto','Zanpakuto spirit',has('shinigami'),[
  o('flame-blade','Cinder heron',25,['sword-bond'],{power:12},{},'Original fire-aspected Zanpakuto.','a black sword shedding ember feathers'),
  o('frost-blade','Winter lantern',25,['sword-bond'],{control:12},{},'Original ice-aspected Zanpakuto.','an icy sword with a lantern-shaped guard'),
  o('mirror-blade','Mirror moth',25,['sword-bond'],{skill:15},{},'Original illusion-aspected Zanpakuto.','a reflective sword with a moth-shaped guard'),
  o('storm-blade','Thunder orchard',25,['sword-bond'],{speed:15},{},'Original lightning-aspected Zanpakuto.','a lightning-veined spirit sword')]),
 wheel('hollow-art','Hollow instinct',any('hollow','arrancar'),[
  o('cero','Cero',45,['cero'],{power:15}),o('hierro','Hierro',30,['hierro'],{durability:18}),o('sonido','Sonido',25,['sonido'],{speed:18})]),
 wheel('quincy-art','Quincy discipline',has('quincy'),[
  o('heilig-bogen','Heilig Bogen',50,['spirit-weapon'],{power:12},{},'A reishi bow.','a luminous blue spirit bow'),
  o('blut','Blut',35,['blut','spirit-weapon'],{durability:18}),
  o('schrift','Schrift: The Compass',5,['schrift','spirit-weapon'],{skill:25},all(has('divine-training'),min('control',65)),'Original bestowed Schrift; redirects a marked trajectory.')]),
 wheel('fullbring','Fullbring focus',has('fullbringer'),[
  o('pendant','Prism pendant',50,['object-bond'],{control:15},{},'A loved object reshapes nearby surfaces.','a glowing prism pendant'),
  o('boots','Wayfarer boots',50,['object-bond'],{speed:18},{},'Object affinity enables bursts of movement.','spectral reinforced boots')]),
 wheel('chakra','Chakra nature',has('chakra'),[
  o('fire','Fire Release',20,['fire'],{power:12}),o('water','Water Release',20,['water'],{control:12}),
  o('wind','Wind Release',20,['wind'],{speed:12}),o('earth','Earth Release',20,['earth'],{durability:12}),
  o('lightning','Lightning Release',20,['lightning'],{speed:12}),
  o('wood','Wood Release',2,['wood'],{control:20},all(has('senju'),min('potential',80)),'Rare FATEBOUND inheritance; Senju ancestry alone does not guarantee it.'),
  o('ice','Ice Release',10,['ice'],{control:18},has('yuki'))]),
 wheel('clan-art','Inherited shinobi art',has('chakra'),[
  o('chakra-control','Chakra control',12,[],{control:10}),o('shadow','Shadow Possession',30,['shadow-art'],{skill:18},has('nara')),
  o('mind','Mind Transfer',30,['mind-art'],{skill:18},has('yamanaka')),o('expansion','Multi-Size Technique',30,['expansion'],{power:18},has('akimichi')),
  o('insects','Parasitic Insects',30,['insects'],{skill:18},has('aburame')),o('fang','Fang Over Fang',30,['fang'],{speed:18},has('inuzuka')),
  o('bone','Shikotsumyaku',30,['bone'],{durability:18},has('kaguya')),o('hydrification','Hydrification',30,['hydrification'],{durability:18},has('hozuki')),
  o('sealing','Adamantine Sealing Chains',20,['chains'],{control:20},all(has('uzumaki'),min('control',55)))]),
 wheel('fruit','Devil Fruit',has('haki'),[
  o('fruitless','No Devil Fruit',50,[],{}),o('paramecia','Paramecia: Thread-Thread',20,['fruit','paramecia'],{skill:18},{},'One fruit maximum. Seawater and seastone suppress the user.','thin luminous threads'),
  o('zoan','Zoan: Falcon',18,['fruit','zoan'],{speed:18},{},'One fruit maximum; aquatic weakness.','falcon feathers'),
  o('logia','Logia: Smoke',10,['fruit','logia'],{durability:18},{},'Haki can bypass intangibility; aquatic weakness.','smoke curling around the body'),
  o('mythical-zoan','Mythical Zoan: Phoenix',2,['fruit','zoan','phoenix-fruit'],{power:22},{},'Regeneration costs stamina; aquatic weakness.','blue flame feathers')]),
 wheel('haki-art','Haki aptitude',has('haki'),[
  o('observation','Observation Haki',45,['observation'],{skill:18}),o('armament','Armament Haki',45,['armament'],{power:12,durability:12}),
  o('conqueror','Conqueror’s Haki',10,['conqueror'],{will:20},min('will',65),'Innate disposition; advanced coating still needs mastery.')]),
 wheel('nen','Nen category',has('nen'),[
  o('enhancement','Enhancement',24,['nen-trained','enhancement'],{power:15}),o('transmutation','Transmutation',20,['nen-trained','transmutation'],{control:15}),
  o('emission','Emission',20,['nen-trained','emission'],{power:15}),o('conjuration','Conjuration',16,['nen-trained','conjuration'],{skill:15}),
  o('manipulation','Manipulation',16,['nen-trained','manipulation'],{control:15}),o('specialization','Specialization',4,['nen-trained','specialization'],{potential:15})]),
 wheel('hatsu','Personal Hatsu',has('nen-trained'),[
  o('iron-vow','Iron Vow',30,['hatsu'],{power:18},has('enhancement'),'Power rises while defending a named ally.'),
  o('storm-thread','Storm Thread',30,['hatsu'],{speed:18},has('transmutation'),'Aura mimics charged silk.'),
  o('echo-shot','Echo Shot',30,['hatsu'],{power:18},has('emission'),'A second shot follows the first trajectory.'),
  o('oath-key','Oath Key',30,['hatsu'],{skill:18},has('conjuration'),'Creates a key only for a lock studied for one hour.'),
  o('puppet-note','Puppet Note',30,['hatsu'],{control:18},has('manipulation'),'Requires an audible melody and prior touch.'),
  o('memory-tithe','Memory Tithe',30,['hatsu'],{skill:22},has('specialization'),'Borrows a witnessed skill at the cost of a cherished memory.')]),
 wheel('curse-art','Innate cursed technique',has('cursed-energy'),[
  o('barrier','Barrier craft',35,['barrier'],{control:15}),o('ratio','Ratio Technique',15,['innate-technique'],{skill:18}),
  o('limitless','Limitless',20,['innate-technique','limitless'],{control:20},has('gojo'),'Without Six Eyes, the efficiency cost remains severe.'),
  o('ten-shadows','Ten Shadows',20,['innate-technique','ten-shadows'],{skill:20},has('zenin'),'Shikigami require individual subjugation.'),
  o('blood','Blood Manipulation',25,['innate-technique','blood-manipulation'],{control:18},any('kamo','death-painting')),
  o('speech','Cursed Speech',30,['innate-technique'],{skill:20},has('inumaki'),'Stronger commands damage the user’s throat.'),
  o('disaster-art','Disaster manifestation',30,['innate-technique'],{power:20},has('disaster'))]),
 wheel('grimoire','Grimoire bond',has('mana'),[
  o('three-leaf','Three-leaf grimoire',70,['grimoire'],{control:10}),o('four-leaf','Four-leaf grimoire',25,['grimoire','four-leaf'],{potential:15}),
  o('five-leaf','Five-leaf grimoire',5,['grimoire','five-leaf'],{will:15},has('devil-pact'),'A devil-linked grimoire; anti-magic is not automatic.')]),
 wheel('magic-attribute','Magic attribute',has('grimoire'),[
  o('flame-magic','Flame Magic',20,['elemental-magic'],{power:15}),o('wind-magic','Wind Magic',20,['elemental-magic'],{speed:15}),
  o('water-magic','Water Magic',20,['elemental-magic'],{control:15}),o('earth-magic','Earth Magic',20,['elemental-magic'],{durability:15}),
  o('spatial','Spatial Magic',10,['spatial'],{skill:18}),o('anti-magic','Anti-Magic',2,['anti-magic'],{skill:25},all(has('five-leaf','devil-pact'),min('will',70)),'Suppresses personal spellcasting while active; cannot stack with Spirit Dive.')]),
 wheel('breathing','Breathing style',has('breathing'),[
  o('water-breath','Water Breathing',25,['breath-trained'],{control:15}),o('flame-breath','Flame Breathing',20,['breath-trained'],{power:15}),
  o('thunder-breath','Thunder Breathing',20,['breath-trained'],{speed:15}),o('wind-breath','Wind Breathing',20,['breath-trained'],{skill:15}),
  o('stone-breath','Stone Breathing',20,['breath-trained'],{durability:15}),o('insect-breath','Insect Breathing',20,['breath-trained'],{skill:18},has('kocho')),
  o('sound-breath','Sound Breathing',20,['breath-trained'],{skill:18},has('uzui')),o('sun-breath','Sun Breathing',5,['breath-trained','sun-breath'],{power:22},any('kamado','tsugikuni'))]),
 wheel('blood-art','Blood Demon Art',has('blood-art'),[
  o('crimson-garden','Crimson Garden',40,['demon-art'],{control:15},{},'Original blood thorns grow from marked surfaces.','crimson thorn-like energy'),
  o('night-silk','Night Silk',40,['demon-art'],{skill:15},{},'Original web art; sunlight remains lethal.','dark silk threads'),
  o('mirror-blood','Mirror Blood',20,['demon-art'],{speed:18},{},'Original short-range reflection travel.','floating red mirror shards')]),
 wheel('guild-magic','Guild magic',has('magic'),[
  o('requip','Requip',35,['requip'],{skill:18}),o('celestial-keys','Celestial Spirit Magic',25,['celestial-keys'],{control:18}),
  o('takeover','Take Over',25,['takeover'],{power:18}),o('dragon-slaying','Dragon Slayer Magic',25,['dragon-slaying'],{power:20},any('dragon-slayer','dragon'))]),
 wheel('alchemy','Alchemical discipline',has('alchemy'),[
  o('transmutation','Material transmutation',45,['transmutation'],{control:18}),o('alkahestry','Alkahestry',35,['alkahestry'],{skill:18}),
  o('automail','Automail engineering',20,['automail'],{durability:18},{},'Mechanical equipment; no free matter creation.','an articulated metal prosthetic arm')]),
 wheel('aether','Aether calling',has('aether'),[
  o('runekeeper','Runekeeper',25,['runes'],{control:15}),o('oathkeeper','Oathkeeper',25,['oath'],{will:15}),
  o('wildspeaker','Wildspeaker',25,['wild'],{skill:15}),o('spellblade','Spellblade',25,['spellblade'],{power:15})]),
 wheel('equipment','Relic of the crossing',{},[
  o('wanderer-blade','Wayfarer blade',30,['blade'],{skill:8},{},'A balanced, unbranded weapon.','a weathered sword with a jade cord'),
  o('ward-cloak','Astral ward cloak',25,['ward'],{durability:10},{},'A protective mantle.','a midnight cloak lined with tiny stars'),
  o('focus-gauntlet','Resonance gauntlet',25,['focus'],{control:10},{},'Focuses unstable energy.','a brass gauntlet with a violet crystal'),
  o('soul-anchor','Soul anchor',15,['stabilized'],{control:12},{},'Stabilizes incompatible soul energies.','a glowing silver talisman'),
  o('rift-crown','Crown of the rift',5,['rift-crown'],{potential:10,will:10},{},'An original convergence relic.','a floating broken halo of black crystal')])
];

// Every node is an optional awakening wheel. IDs in parents must be earlier nodes.
const f=(id,name,family,requires,parents=[],bonus={},cost='',appearance='',chance=25)=>({id,name,family,requires,parents,bonus,cost,appearance,chance});
export const forms = [
 f('great-ape','Great Ape','saiyan',has('saiyan','tail','full-moon'),[],{power:25,durability:20},'Requires full moon; poor control below 60.','a giant ape form with a brown tail',40),
 f('ssj','Super Saiyan','saiyan',all(has('saiyan'),min('power',55),min('will',55)),[],{power:28,speed:18},'Sustained ki drain.','golden upright hair and a golden aura',50),
 f('ssj2','Super Saiyan 2','saiyan',min('control',65),['ssj'],{power:38,speed:25},'Higher ki drain.','golden hair and crackling lightning',40),
 f('ssj3','Super Saiyan 3','saiyan',min('control',80),['ssj2'],{power:48,speed:30},'Severe stamina drain.','very long golden hair and a fierce golden aura',20),
 f('ssj-god','Super Saiyan God','saiyan',all(has('saiyan','god-ki'),min('control',65)),[],{power:45,speed:35,control:10},'Needs divine ki; independent of SSJ3.','red hair and a calm crimson aura',40),
 f('ssj-blue','Super Saiyan Blue','saiyan',min('control',80),['ssj','ssj-god'],{power:58,speed:40},'Divine ki control and stamina management.','cyan hair and a blue flame aura',25),
 f('ssj-blue-evolved','Super Saiyan Blue Evolved','saiyan',all(min('will',90),has('mastery')),['ssj-blue'],{power:65,speed:45},'Extreme energy expenditure.','deep sapphire hair and dense blue light',15),
 f('golden-ape','Golden Great Ape','saiyan',{},['great-ape','ssj'],{power:45,durability:30},'GT-inspired alternate branch; requires lunar access.','golden ape fur',30),
 f('ssj4','Super Saiyan 4','saiyan',min('control',80),['golden-ape'],{power:55,speed:35,durability:25},'GT alternate continuity, normalized by FATEBOUND.','crimson body fur, dark hair and a brown tail',25),
 f('legendary-ssj','Legendary Super Saiyan','saiyan',all(has('saiyan','legendary'),min('will',65)),['ssj'],{power:65,durability:30,control:-10},'Power surges threaten control.','green-tinted upright hair and emerald aura',30),
 f('ui-sign','Ultra Instinct Sign','divine',all(has('ki','divine-training'),min('control',85),min('skill',80)),[],{speed:35,skill:25},'Technique state, not a Saiyan racial evolution.','silver eyes and a silver mist aura',15),
 f('ui','Mastered Ultra Instinct','divine',all(has('mastery'),min('control',95)),['ui-sign'],{speed:50,skill:35},'Calm concentration; limited duration.','silver hair and a calm white aura',10),
 f('golden-frost','Golden Form','frost',all(has('frost'),min('control',65)),[],{power:38,speed:25},'Requires conditioning.','polished golden bio-armor',35),
 f('black-frost','Black Form','frost',all(has('mastery'),min('potential',90)),['golden-frost'],{power:60,durability:35},'Extended mastery gate.','black and silver bio-armor',15),
 f('namek-awaken','Namekian Potential Unlocked','namekian',all(has('namekian'),min('will',60)),[],{power:25,control:15},'Requires earned potential awakening.','a luminous green aura',40),
 f('orange-namek','Orange Namekian','namekian',has('divine-training'),['namek-awaken'],{power:50,durability:40},'Divine catalyst.','orange skin and a broad imposing frame',20),
 f('shikai','Shikai','shinigami',all(has('shinigami','sword-bond'),min('control',50)),[],{power:20,skill:15},'Know and bond with the blade spirit.','a released spirit sword',65),
 f('bankai','Bankai','shinigami',all(has('discipline'),min('control',75),min('skill',65)),['shikai'],{power:40,skill:25},'Spirit manifestation and mastery.','an expanded spectral weapon and dramatic spirit armor',30),
 f('true-bankai','True Bankai','shinigami',all(has('soul-bond','mastery'),min('control',90)),['bankai'],{power:55,skill:30},'Exceptional soul reconciliation; a FATEBOUND unlock rule.','a reforged dual-aspect spirit weapon',15),
 f('hollow-mask','Hollow Mask','mask',all(has('shinigami','hollow'),min('control',60)),[],{power:25,speed:20},'Inner Hollow control; temporary.','a white bone mask with original markings',45),
 f('resurreccion','Resurrección','arrancar',all(has('arrancar'),min('control',55)),[],{power:32,durability:20},'Release the sealed Hollow nature.','bone armor and animalistic released features',50),
 f('segunda','Segunda Etapa','arrancar',all(has('mastery'),min('potential',90)),['resurreccion'],{power:52,speed:30},'Exceptional second release; rare fan-project access.','elongated horns, shadow wings and pale bone armor',10),
 f('gillian','Gillian','hollow',all(has('hollow'),{not:has('shinigami')},min('power',45)),[],{power:15,durability:20},'Retain an individual ego.','a towering cloaked Hollow silhouette',60),
 f('adjuchas','Adjuchas','hollow',min('will',65),['gillian'],{power:30,speed:20},'Evolution requires a dominant identity.','a compact bestial mask and armored limbs',40),
 f('vasto-lorde','Vasto Lorde','hollow',all(min('potential',85),min('control',70)),['adjuchas'],{power:45,skill:20},'Rare humanoid evolution.','a sleek humanoid bone mask and white armor',20),
 f('arrancarization','Arrancarization','hollow',min('control',75),['vasto-lorde'],{power:48,skill:25},'Mask removal; grants the Arrancar tag for later release.','a partial mask and sealed sword',30),
 f('evolved-resurreccion','Evolved Resurrección','hollow',min('control',85),['arrancarization'],{power:58,durability:30},'Sealed former Hollow power released.','an evolved bone-armored release',25),
 f('letz-stil','Letzt Stil','quincy',all(has('quincy','spirit-weapon'),min('will',65)),[],{power:38,speed:25},'Last-resort release; temporarily loses Quincy powers after battle.','a brilliant one-wing reishi mantle',25),
 f('vollstandig','Vollständig','quincy',all(has('quincy','spirit-weapon','discipline'),min('control',75)),[],{power:42,speed:28},'Cannot stack with Letzt Stil; a trained alternative.','blue reishi wings and a geometric halo',35),
 f('fullbring-complete','Completed Fullbring','fullbring',all(has('fullbringer','object-bond'),min('control',65)),[],{power:30,skill:25},'Deepened affinity with the focus object.','spectral armor themed around the cherished object',40),
 f('sharingan','Sharingan','ocular',all(has('uchiha'),min('will',55)),[],{skill:20,speed:12},'Emotional awakening.','red eyes with an original tomoe arrangement',55),
 f('mangekyo','Mangekyo Sharingan','ocular',all(has('resolve'),min('will',75)),['sharingan'],{skill:35,power:20},'Eye strain; vision deteriorates with use.','intricately patterned red eyes',25),
 f('susanoo','Susanoo','susanoo',min('control',85),['mangekyo'],{durability:35,power:25},'Both-eye mastery; heavy chakra cost.','a translucent armored guardian',20),
 f('byakugan','Byakugan','ocular',all(has('hyuga'),min('control',50)),[],{skill:22,control:15},'Broad perception with a blind spot.','bright pale eyes and subtle temple veins',60),
 f('sage-mode','Sage Mode','sage',all(has('chakra','sage-training'),min('control',75)),[],{power:25,skill:20},'Must balance natural energy; recharge needed.','natural-energy markings around the eyes',35),
 f('beast-cloak','Tailed-Beast Cloak','beast',all(has('chakra','jinchuriki'),min('will',65)),[],{power:30,durability:20},'Host control limits safe output.','a flowing chakra cloak with spectral tails',50),
 f('beast-partnership','Perfect Jinchuriki','beast',all(has('mastery'),min('control',85)),['beast-cloak'],{power:48,control:20},'Requires mutual cooperation, represented by mastery.','a harmonious golden chakra mantle',20),
 f('sulong','Sulong','mink',all(has('mink','full-moon'),min('control',60)),[],{speed:32,power:25},'Moonlight required; exhaustion follows.','long white fur and red eyes with electric arcs',45),
 f('zoan-hybrid','Zoan Hybrid Form','fruit',has('zoan'),[],{power:22,durability:18},'Fruit weakness remains.','human and rolled fruit animal traits combined',65),
 f('fruit-awakening','Devil Fruit Awakening','fruit',all(has('fruit','mastery'),min('control',85)),[],{power:35,skill:30},'Body and mind catch up to the fruit; stamina cost.','a swirling mantle reflecting the fruit power',20),
 f('advanced-haki','Advanced Haki','haki',all(has('haki','discipline'),min('will',80)),[],{power:25,skill:25},'Advances only the rolled Haki category.','flowing aura around hands and weapon',30),
 f('conqueror-coating','Conqueror’s Coating','haki',all(has('conqueror','mastery'),min('will',90)),['advanced-haki'],{power:40,will:20},'Innate Conqueror’s Haki required.','dark lightning around the weapon',15),
 f('nen-ren','Refined Ren','nen',all(has('nen-trained'),min('control',60)),[],{power:20,durability:15},'Maintained aura output drains reserves.','a dense controlled aura',50),
 f('nen-vow','Binding Nen Covenant','nen',all(has('hatsu','resolve'),min('will',80)),['nen-ren'],{power:35,skill:25},'Personal vow: breaking it removes the technique.','a luminous vow sigil',20),
 f('six-eyes','Six Eyes','six-eyes',all(has('gojo'),min('potential',80)),[],{control:35,skill:25},'Exceptional inherited perception; not every Gojo inherits it.','brilliant blue eyes with crystalline detail',8),
 f('reverse-curse','Reverse Cursed Technique','rct',all(has('cursed-energy'),{not:has('curse')},min('control',80)),[],{durability:25,control:15},'High energy cost; positive energy damages cursed spirits, who are excluded.','a soft regenerative glow',25),
 f('domain','Domain Expansion','domain',all(has('cursed-energy','innate-technique'),min('control',85),min('skill',75)),[],{skill:35,power:20},'Technique burnout; barriers can clash or break.','an original bounded symbolic landscape',20),
 f('spirit-dive','Spirit Dive','mana',all(has('mana','spirit-bond','elemental-magic'),{not:has('anti-magic')},min('control',75)),[],{power:35,speed:25},'Elemental spirit synchronization.','elemental wing armor',35),
 f('devil-union','Devil Union','devil',all(has('mana','devil-pact'),min('will',80),min('control',75)),[],{power:40,durability:25},'Time-limited pact synchronization.','asymmetric black armor and devil horns',25),
 f('slayer-mark','Demon Slayer Mark','breathing',all(has('breath-trained'),min('will',75),min('power',65)),[],{power:25,speed:25},'Severe bodily strain and shortened lifespan.','an original glowing facial mark',35),
 f('transparent-world','Transparent World','breathing',all(has('mastery'),min('skill',85)),['slayer-mark'],{skill:40,speed:30},'Focused perception, not invisibility.','clear luminous eyes and subtle anatomical light motifs',20),
 f('demon-awaken','Awakened Blood Art','demon',all(has('demon','demon-art'),min('will',70)),[],{power:35,durability:25},'Sunlight vulnerability remains.','expanded demonic markings and sharpened horns',35),
 f('dragon-force','Dragon Force','guild',all(has('dragon-slaying'),min('control',75)),[],{power:38,durability:25},'Heavy magical expenditure.','dragon scales and an elemental aura',30),
 f('satan-soul','Satan Soul Take Over','guild',all(has('takeover'),min('will',70)),[],{power:32,speed:25},'Requires control of the taken form.','original demonic armor and wings',30),
 f('chimera-release','Chimera Release','alchemy',all(has('chimera'),min('will',55)),[],{power:25,speed:20},'Animal physiology becomes dominant.','pronounced animal limbs and fur',45),
 f('aether-ascend','Aether Ascendance','aether',all(has('aether','mastery'),min('control',80)),[],{power:35,control:25},'Original fantasy ascension; limited by reserves.','floating luminous runes and spectral armor',25),
 f('moon-beast','Moon Beast','beast-fantasy',has('werewolf','full-moon'),[],{power:30,speed:20},'Full moon required; control determines restraint.','a towering wolf form',55),
 f('phoenix-rebirth','Phoenix Rebirth','phoenix',all(has('phoenix'),min('will',75)),[],{durability:40,power:20},'One rebirth per encounter, followed by exhaustion.','radiant orange feathered wings',30)
];
forms.find(f=>f.id==='arrancarization').tags=['arrancar'];
export const affinities = [
 ['ki','Ki','db'],['reiryoku','Reiryoku','bleach'],['chakra','Chakra','naruto'],['haki','Haki','op'],['nen','Nen','hxh'],
 ['cursed-energy','Cursed energy','jjk'],['mana','Mana','bc'],['breathing','Breathing','ds'],['magic','Guild magic','ft'],['alchemy','Alchemy','fma'],['aether','Aether','fantasy']
].map(([id,name,universe])=>({id,name,universe,weight:1}));
export const rules = {
 version:1, hybridUniverseWeight:2, universeWeight:10, crossoverWeight:8, nativeWeight:92,
 statCap:100, maxActiveFormFamilies:3, convergenceControlPenalty:5,
 awakeningDormantLabel:'Potential remains dormant',
 incompatibilities:[{tags:['quincy','hollow'],unless:'stabilized',description:'Hollow energy destabilizes Quincy souls until a soul anchor or reconciliation stabilizes them.'}],
 rating:{raw:{power:0.6,durability:0.4},combat:{power:0.25,speed:0.2,durability:0.15,control:0.15,skill:0.2,will:0.05},tiers:[['D',0],['C',35],['B',50],['A',65],['S',80],['SS',90]],formScale:0.45},
 policy:'Unofficial fan project. Franchise names belong to their respective owners. Crossovers, access gates, original techniques and combat normalization are FATEBOUND rules, not canonical claims.'
};
