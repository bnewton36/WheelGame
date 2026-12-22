# Conditional wheels and transformation prerequisites

Authored before implementation. This document is generated from the exact runtime catalog. All listed thresholds are FATEBOUND balancing choices.

## Roll order

1. Origin: universe weighted 10 each; Riftborn weighted 2. Then identity weighted within the universe. A pinned universe/identity is a deliberate choice with probability 1, never falsely counted as a lucky roll.
2. Convergence: 92% native affinity; 8% divided equally among absent foreign affinities. All systems use the same energy interface but retain their own rules.
3. Aptitude, training and catalyst.
4. Eligible discipline wheels in catalog order. Tags from one wheel may open later wheels.
5. Equipment.
6. Transformation nodes in topological order: prerequisites filter the wheel; success versus dormant uses the listed probability. A missed parent locks descendants. Stats used for prerequisites are the base trained stats; transformations do not bootstrap their own gates.
7. Final normalized ratings, portrait and collection.

Race and ancestry tags are merged for curated hybrids. Foreign affinity never grants biological ancestry. Reiryoku affinity alone does not grant a Shinigami sword or Quincy bloodline. Hollow/Quincy conflict suppresses Quincy-specific wheels/forms unless stabilized; native curated mixed lineages carry stabilization. Anti-Magic prevents Spirit Dive. No fusion of two arbitrary races is implied.

## Discipline wheels

### Bloodline [subrace]

Trigger: Always. Ruleset 2. Every lineage rolls how pure its blood runs.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Pureblood | 34 | Always | pureblood | An unbroken line. Ancestral traits breed true. |
| Mixed heritage | 30 | Always | mixed-heritage | Two family lines, two sets of instincts. |
| Diluted line | 18 | Always | diluted-line | The old blood runs thin, so wits had to make up the difference. |
| Ancestral throwback | 10<br>×3 if legendary | Always | throwback | Born with traits the family has not shown in generations. |
| Mutated strain | 6 | Always | mutated-strain | Something in the bloodline went sideways. It works, mostly. |
| Primordial strain | 2<br>×3 if legendary | NOT (human) | primordial | The first form of their kind, before the line ever split. |

### Homeland [kingdom]

Trigger: Always. Ruleset 2. Homelands come from your power system. Every character can also be a nomad or an exile.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Sunforge Plateau | 10 | ki | sanctum-born | Mountain dojos where students train above the clouds. |
| Ninefold Capital | 10 | ki | capital-born | A tournament city that crowns a new champion every year. |
| The Red Wastes | 8 | ki | frontier-born | A cratered frontier left behind by old battles. |
| Lantern Court | 10 | reiryoku | capital-born | Noble spirit houses ruling from paper-lantern palaces. |
| Ashen Rim | 8 | reiryoku | frontier-born | Lawless outer districts where souls fend for themselves. |
| Quiet Wards | 8 | reiryoku | sanctum-born | Archive halls where spirit arts are recorded and sealed. |
| Village Hidden in Ash | 10 | chakra | capital-born | A volcanic village whose leader is chosen by trial. |
| Mistfall Hollow | 9 | chakra | frontier-born | A fog-bound village known for silent assassins. |
| Stormcrag Monastery | 7 | chakra | sanctum-born | Cliff temples where hand signs are studied like scripture. |
| Free Port of Saltmere | 10 | haki | port-born | A pirate harbour where every bar fight becomes a legend. |
| Sky-isle Vellumar | 6 | haki | sanctum-born | Floating islands above the clouds, rarely visited. |
| Bastion of the Iron Tide | 9 | haki | capital-born | A fortress navy that hunts pirates across the seas. |
| Gilded Arena Spire | 10 | nen | capital-born | A two-hundred-floor fighting tower with prize money on every level. |
| Northern Hunter Lodge | 8 | nen | sanctum-born | Where licensed hunters train and trade secrets. |
| Scrapsea Sprawl | 8 | nen | frontier-born | A city built on rubbish, where no one officially exists. |
| Hollow Shrine Academy | 10 | cursed-energy | sanctum-born | A hidden school for sorcerers behind a shrine gate. |
| Old Capital Barrier District | 9 | cursed-energy | capital-born | Ancient clans ruling from behind layered barriers. |
| Cursed Ward Seventeen | 8 | cursed-energy | frontier-born | A sealed-off district that curses wander freely. |
| Crown Quarter of Valdis | 10 | mana | capital-born | Nobles with grand grimoires living behind white walls. |
| Forsaken Hamlet of Brindle | 9 | mana | frontier-born | A border village nobody expects anything from. |
| Witchwood Marches | 7 | mana | sanctum-born | A forest kingdom where magic grows on the trees. |
| Wisteria Ridge | 10 | breathing | sanctum-born | Mountain training grounds ringed by wisteria all year. |
| Lantern Market Ward | 9 | breathing | capital-born | A night district that never sleeps, which demons love. |
| Snowbound Hamlet | 8 | breathing | frontier-born | A remote mountain village where nights last too long. |
| Harbour Guildtown of Calder | 10 | magic | port-born | A loud guild town where brawls count as team building. |
| Crystal Spire Capital | 9 | magic | capital-born | The magic council governs from a tower of crystal. |
| Dragon's Hollow Ruins | 7 | magic | frontier-born | Ruins where something enormous once slept. |
| Brassgate Military State | 10 | alchemy | capital-born | A state where alchemists serve as officers. |
| Desert Kingdom of Sareth | 8 | alchemy | sanctum-born | An eastern kingdom that studies the flow of the earth. |
| Rust Basin | 8 | alchemy | frontier-born | A mining town built on cheap labour and cheaper automail. |
| Silverleaf Kingdom | 10 | aether | capital-born | An old kingdom ruled by an elven court. |
| Deepforge Hold | 9 | aether | sanctum-born | Mountain halls where runes are hammered into steel. |
| Free City of Aldmere | 8 | aether | port-born | A trade city where adventurers sign up by the dozen. |
| No fixed homeland | 8 | Always | nomad-born | Raised on the road, belonging everywhere and nowhere. |
| Fallen kingdom | 4 | Always | exile-born | Their homeland no longer exists. They carry what is left of it. |
| Hidden realm | 1 | Always | hidden-realm | A place not on any map, which outsiders were never meant to find. |

### Age [age]

Trigger: Always. Ruleset 2. Every character rolls an age band. Long-lived races are far more likely to be ancient.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Young adult (18–24 years) | 1 | Always | young-adult | {"agility":5,"wisdom":-5} |
| In their prime (25–39 years) | 38 | Always | prime-age | {"endurance":5} |
| Seasoned (40–59 years) | 20 | Always | seasoned | {"wisdom":8,"battleIq":5,"agility":-5} |
| Elder (60–119 years) | 8 | Always | elder | {"wisdom":15,"battleIq":8,"agility":-10,"endurance":-8} |
| Ancient (120–2400 years) | 4<br>×4 if (elf OR wood-elf OR dark-elf OR vampire OR dragon OR dragonborn OR angel OR shinjin OR lich OR demon OR devil OR celestial OR fae OR namekian) | NOT (human) | ancient-age | {"wisdom":20,"iq":5} |

### Age [age-span]

Trigger: Always. Ruleset 6. Every character rolls an age from young adult to older than the galaxy. Every band is equally likely; humans stop at elder, so they choose among four bands and other races among all twelve.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Young adult (18–24 years) | 1 | Always | young-adult | Just starting out. |
| In their prime (25–39 years) | 1 | Always | prime-age | At the height of their strength. |
| Seasoned (40–59 years) | 1 | Always | seasoned | Experienced, and slowing a little. |
| Elder (60–119 years) | 1 | Always | elder | A long life behind them. |
| Venerable (120–499 years) | 1 | NOT (human) | ancient-age | Has outlived many generations. |
| Centuries old (500–2999 years) | 1 | NOT (human) | ancient-age | Remembers kingdoms that no longer exist. |
| Ancient (3000–49999 years) | 1 | NOT (human) | ancient-age | Older than most written history. |
| Primeval (50000–9999999 years) | 1 | NOT (human) | ancient-age | Predates civilization itself. |
| Older than the mountains (10000000–999999999 years) | 1 | NOT (human) | ancient-age | Was here before the mountains rose. |
| Older than the world (1000000000–4400000000 years) | 1 | NOT (human) | ancient-age | Was here before the planet formed. |
| Older than the sun (4600000000–13500000000 years) | 1 | NOT (human) | ancient-age | Was here before the stars lit. |
| Older than the galaxy (13600000000–40000000000 years) | 1 | NOT (human) | ancient-age | Was here before the galaxy took shape. |

### Height [height]

Trigger: Always. Ruleset 2. Every character rolls a height band; some races run small or large.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Short (145–162 cm) | 18<br>×4 if (halfling OR goblin OR tontatta OR dwarf) | Always | short-stature | {"agility":5} |
| Average height (163–180 cm) | 44 | Always | — | {} |
| Tall (181–196 cm) | 26 | Always | tall-stature | {"endurance":3} |
| Towering (197–240 cm) | 9<br>×3 if (orc OR golem OR oni OR longarm OR longleg) | Always | towering | {"endurance":6,"agility":-4} |
| Colossal (250–1200 cm) | 3<br>×25 if (giant OR ancient-giant) | NOT (human) | colossal | {"endurance":12,"agility":-10} |

### Height [stature]

Trigger: Always. Ruleset 8. Every character rolls a height from 3′11″ to 20 feet. Every height is equally likely; humans stop at 9 feet.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| 3′11″ (119–119 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′3″ (130–130 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′7″ (140–140 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′11″ (150–150 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′2″ (157–157 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′5″ (165–165 cm) | 1 | Always | — | {} |
| 5′8″ (173–173 cm) | 1 | Always | — | {} |
| 5′11″ (180–180 cm) | 1 | Always | — | {} |
| 6′2″ (188–188 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′5″ (196–196 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′9″ (206–206 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′2″ (218–218 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 8′0″ (244–244 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 9′0″ (274–274 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′0″ (305–305 cm) | 1 | NOT (human) | colossal | {"endurance":12,"agility":-10} |
| 12′0″ (366–366 cm) | 1 | NOT (human) | colossal | {"endurance":12,"agility":-10} |
| 15′0″ (457–457 cm) | 1 | NOT (human) | colossal | {"endurance":12,"agility":-10} |
| 20′0″ (610–610 cm) | 1 | NOT (human) | colossal | {"endurance":12,"agility":-10} |

### Height [every-height]

Trigger: Always. Ruleset 9. Every character rolls a height: any inch from 3′11″ to 20′0″, all equally likely.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| 3′11″ (119–119 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′0″ (122–122 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′1″ (124–124 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′2″ (127–127 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′3″ (130–130 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′4″ (132–132 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′5″ (135–135 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′6″ (137–137 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′7″ (140–140 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′8″ (142–142 cm) | 1 | Always | short-stature | {"agility":8,"endurance":-4} |
| 4′9″ (145–145 cm) | 1 | Always | short-stature | {"agility":5} |
| 4′10″ (147–147 cm) | 1 | Always | short-stature | {"agility":5} |
| 4′11″ (150–150 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′0″ (152–152 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′1″ (155–155 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′2″ (157–157 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′3″ (160–160 cm) | 1 | Always | short-stature | {"agility":5} |
| 5′4″ (163–163 cm) | 1 | Always | — | {} |
| 5′5″ (165–165 cm) | 1 | Always | — | {} |
| 5′6″ (168–168 cm) | 1 | Always | — | {} |
| 5′7″ (170–170 cm) | 1 | Always | — | {} |
| 5′8″ (173–173 cm) | 1 | Always | — | {} |
| 5′9″ (175–175 cm) | 1 | Always | — | {} |
| 5′10″ (178–178 cm) | 1 | Always | — | {} |
| 5′11″ (180–180 cm) | 1 | Always | — | {} |
| 6′0″ (183–183 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′1″ (185–185 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′2″ (188–188 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′3″ (191–191 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′4″ (193–193 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′5″ (196–196 cm) | 1 | Always | tall-stature | {"endurance":3} |
| 6′6″ (198–198 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 6′7″ (201–201 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 6′8″ (203–203 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 6′9″ (206–206 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 6′10″ (208–208 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 6′11″ (211–211 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′0″ (213–213 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′1″ (216–216 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′2″ (218–218 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′3″ (221–221 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′4″ (224–224 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′5″ (226–226 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′6″ (229–229 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′7″ (231–231 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′8″ (234–234 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′9″ (236–236 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′10″ (239–239 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 7′11″ (241–241 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 8′0″ (244–244 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 8′1″ (246–246 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 8′2″ (249–249 cm) | 1 | Always | towering | {"endurance":6,"agility":-4} |
| 8′3″ (251–251 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′4″ (254–254 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′5″ (257–257 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′6″ (259–259 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′7″ (262–262 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′8″ (264–264 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′9″ (267–267 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′10″ (269–269 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 8′11″ (272–272 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′0″ (274–274 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′1″ (277–277 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′2″ (279–279 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′3″ (282–282 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′4″ (284–284 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′5″ (287–287 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′6″ (290–290 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′7″ (292–292 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′8″ (295–295 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′9″ (297–297 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′10″ (300–300 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 9′11″ (302–302 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′0″ (305–305 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′1″ (307–307 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′2″ (310–310 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′3″ (312–312 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′4″ (315–315 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′5″ (318–318 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′6″ (320–320 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′7″ (323–323 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′8″ (325–325 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′9″ (328–328 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′10″ (330–330 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 10′11″ (333–333 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′0″ (335–335 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′1″ (338–338 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′2″ (340–340 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′3″ (343–343 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′4″ (345–345 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′5″ (348–348 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′6″ (351–351 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′7″ (353–353 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′8″ (356–356 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′9″ (358–358 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′10″ (361–361 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 11′11″ (363–363 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′0″ (366–366 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′1″ (368–368 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′2″ (371–371 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′3″ (373–373 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′4″ (376–376 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′5″ (378–378 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′6″ (381–381 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′7″ (384–384 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′8″ (386–386 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′9″ (389–389 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′10″ (391–391 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 12′11″ (394–394 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′0″ (396–396 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′1″ (399–399 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′2″ (401–401 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′3″ (404–404 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′4″ (406–406 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′5″ (409–409 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′6″ (411–411 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′7″ (414–414 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′8″ (417–417 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′9″ (419–419 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′10″ (422–422 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 13′11″ (424–424 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′0″ (427–427 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′1″ (429–429 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′2″ (432–432 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′3″ (434–434 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′4″ (437–437 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′5″ (439–439 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′6″ (442–442 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′7″ (445–445 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′8″ (447–447 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′9″ (450–450 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′10″ (452–452 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 14′11″ (455–455 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′0″ (457–457 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′1″ (460–460 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′2″ (462–462 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′3″ (465–465 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′4″ (467–467 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′5″ (470–470 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′6″ (472–472 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′7″ (475–475 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′8″ (478–478 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′9″ (480–480 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′10″ (483–483 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 15′11″ (485–485 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′0″ (488–488 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′1″ (490–490 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′2″ (493–493 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′3″ (495–495 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′4″ (498–498 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′5″ (500–500 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′6″ (503–503 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′7″ (505–505 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′8″ (508–508 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′9″ (511–511 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′10″ (513–513 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 16′11″ (516–516 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′0″ (518–518 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′1″ (521–521 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′2″ (523–523 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′3″ (526–526 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′4″ (528–528 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′5″ (531–531 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′6″ (533–533 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′7″ (536–536 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′8″ (538–538 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′9″ (541–541 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′10″ (544–544 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 17′11″ (546–546 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′0″ (549–549 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′1″ (551–551 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′2″ (554–554 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′3″ (556–556 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′4″ (559–559 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′5″ (561–561 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′6″ (564–564 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′7″ (566–566 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′8″ (569–569 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′9″ (572–572 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′10″ (574–574 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 18′11″ (577–577 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′0″ (579–579 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′1″ (582–582 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′2″ (584–584 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′3″ (587–587 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′4″ (589–589 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′5″ (592–592 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′6″ (594–594 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′7″ (597–597 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′8″ (599–599 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′9″ (602–602 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′10″ (605–605 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 19′11″ (607–607 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |
| 20′0″ (610–610 cm) | 1 | Always | colossal | {"endurance":12,"agility":-10} |

### Background [background]

Trigger: Always. Ruleset 2. Every character rolls a background. Your homeland shifts the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Village upbringing | 20<br>×1.4 if frontier-born | Always | humble-roots | {"endurance":6} |
| Street survivor | 15<br>×1.6 if frontier-born<br>×1.3 if capital-born | Always | street-born | {"reflexes":8,"resistance":4} |
| Scholar's household | 12<br>×2 if sanctum-born | Always | scholarly | {"iq":10} |
| Noble house | 10<br>×2 if capital-born<br>×3 if (noble OR royal) | Always | highborn | {"wisdom":3} |
| Soldier's family | 13 | Always | military-family | {"battleIq":6} |
| Orphaned young | 12 | Always | orphan | {"resistance":8} |
| Raised at sea | 9<br>×2.5 if port-born | Always | seafarer | {"agility":5} |
| Escaped experiment | 4 | Always | experiment | {"endurance":8,"resistance":-6} |
| Born under a curse | 3 | Always | curse-marked | {"resistance":-4} |
| Child of prophecy | 2 | Always | prophesied | {"wisdom":5} |

### Background [backstory]

Trigger: Always. Ruleset 8. Every character rolls a background, and every background is equally likely.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Village upbringing | 1 | Always | humble-roots | {"endurance":6} |
| Street survivor | 1 | Always | street-born | {"reflexes":8,"resistance":4} |
| Scholar's household | 1 | Always | scholarly | {"iq":10} |
| Noble house | 1 | Always | highborn | {"wisdom":3} |
| Soldier's family | 1 | Always | military-family | {"battleIq":6} |
| Orphaned young | 1 | Always | orphan | {"resistance":8} |
| Raised at sea | 1 | Always | seafarer | {"agility":5} |
| Escaped experiment | 1 | Always | experiment | {"endurance":8,"resistance":-6} |
| Born under a curse | 1 | Always | curse-marked | {"resistance":-4} |
| Child of prophecy | 1 | Always | prophesied | {"wisdom":5} |
| Temple-raised | 1 | Always | temple-raised | Grew up on chores, chants and silence. |
| Arena gladiator | 1 | Always | arena-raised | Learned to fight before learning to read. |
| Travelling circus | 1 | Always | circus-raised | A new town every week, a new trick every night. |
| Raised by assassins | 1 | Always | assassin-raised | Hide and seek was graded. |
| Raised by beasts | 1 | Always | beast-raised | The pack taught everything except table manners. |
| Fallen noble house | 1 | Always | highborn | The name survived. The money did not. |
| Secret royal heir | 1 | Always | highborn | Someone hid them for a reason. |
| Failed chosen one | 1 | Always | failed-hero | The prophecy came and went. They are still here. |
| Reincarnated | 1 | Always | reincarnated | Remembers a life in a completely different world. |
| Born in a prison | 1 | Always | prison-born | Freedom was a story the older inmates told. |
| Child prodigy | 1 | Always | childhood-prodigy | Peaked early, or so everyone keeps saying. |
| Child of a villain | 1 | Always | villain-born | The family name still empties a room. |
| Raised by a forgotten god | 1 | Always | god-raised | Their guardian had no worshippers left, only time. |
| No memory of it | 1 | Always | amnesiac | Woke up one day with a name and nothing else. |

### Innate potential [aptitude]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Steady spirit | 42 | Always | — | Reliable foundations; growth comes through practice. |
| Gifted | 30 | Always | — | {"power":10,"control":10,"potential":15} |
| Prodigy | 20 | Always | prodigy | {"power":18,"control":18,"skill":18,"will":15,"potential":25} |
| Singularity | 8 | Always | prodigy | {"power":30,"control":30,"skill":30,"will":25,"potential":35} |

### Endurance [endurance]

Trigger: Always. Ruleset 2. Every character rolls endurance. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Gassed in a minute | 8<br>×2 if elder | Always | — | {"endurance":-25} |
| Below average stamina | 20 | Always | — | {"endurance":-10} |
| Average stamina | 37 | Always | — | {} |
| Tireless | 23<br>×1.5 if humble-roots | Always | — | {"endurance":12} |
| Iron lungs | 9<br>×1.5 if humble-roots | Always | — | {"endurance":25} |
| Never tires | 3 | Always | — | {"endurance":40} |

### Agility [agility]

Trigger: Always. Ruleset 2. Every character rolls agility. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Clumsy | 8<br>×2.5 if elder<br>×2 if colossal | Always | — | {"agility":-25} |
| Stiff | 20 | Always | — | {"agility":-10} |
| Nimble enough | 37 | Always | — | {} |
| Acrobatic | 23 | Always | — | {"agility":12} |
| Fluid | 9<br>×1.5 if young-adult<br>×1.5 if short-stature | Always | — | {"agility":25} |
| Untouchable | 3<br>×1.5 if young-adult | Always | — | {"agility":40} |

### Reflexes [reflexes]

Trigger: Always. Ruleset 2. Every character rolls reflexes. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Slow on the draw | 8 | Always | — | {"reflexes":-25} |
| A beat behind | 20 | Always | — | {"reflexes":-10} |
| Normal reflexes | 37 | Always | — | {} |
| Quick | 23<br>×1.5 if street-born | Always | — | {"reflexes":12} |
| Lightning reflexes | 9<br>×1.5 if street-born | Always | — | {"reflexes":25} |
| Reacts before the attack | 3 | Always | — | {"reflexes":40} |

### IQ [iq]

Trigger: Always. Ruleset 2. Every character rolls iq. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Room temperature IQ | 8 | Always | dim | {"iq":-25} |
| Below average IQ | 20 | Always | — | {"iq":-10} |
| Average IQ | 37 | Always | — | {} |
| Sharp | 23<br>×1.6 if scholarly | Always | — | {"iq":12} |
| Genius | 9<br>×2 if scholarly | Always | iq-genius | {"iq":25} |
| Generational genius | 3<br>×2 if scholarly | Always | iq-genius | {"iq":40} |

### IQ [intellect]

Trigger: Always. Ruleset 8. Every character rolls an IQ from dumb as a rock to omniscient. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Dumb as a rock | 1 | Always | dim | The rock has a slight edge. |
| Room temperature IQ | 1 | Always | dim | And it is a cold room. |
| Below average IQ | 1 | Always | — | Gets there eventually. |
| Average IQ | 1 | Always | — | Thinks like most people. |
| Sharp | 1 | Always | — | Quick to notice, quick to learn. |
| Genius | 1 | Always | iq-genius | Solves what experts cannot. |
| Generational genius | 1 | Always | iq-genius | A mind that comes once in a generation. |
| Superhuman intellect | 1 | Always | iq-genius | Past the limit of any mortal brain. |
| Planetary mind | 1 | Always | iq-genius | Out-thinks an entire civilization at once. |
| Universal intellect | 1 | Always | iq-genius | Holds the workings of a universe in mind. |
| Outerversal IQ | 1 | Always | iq-genius | Reasons from outside space, time and logic. |
| Omniscient | 1 | Always | iq-genius | Already knows. Everything. Always. |

### Battle IQ [battle-iq]

Trigger: Always. Ruleset 2. Every character rolls battle iq. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Zero battle IQ | 8<br>×1.4 if young-adult | Always | zero-battle-iq | {"battleIq":-25} |
| Reckless | 20 | Always | — | {"battleIq":-10} |
| Competent fighter | 37 | Always | — | {} |
| Tactician | 23<br>×1.5 if (seasoned OR elder OR military-family) | Always | — | {"battleIq":12} |
| Battle genius | 9<br>×1.8 if (seasoned OR elder OR military-family) | Always | battle-genius | {"battleIq":25} |
| Sees ten moves ahead | 3 | Always | battle-genius | {"battleIq":40} |

### Wisdom [wisdom]

Trigger: Always. Ruleset 2. Every character rolls wisdom. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Naive | 8<br>×1.5 if young-adult | Always | — | {"wisdom":-25} |
| Impulsive | 20 | Always | — | {"wisdom":-10} |
| Grounded | 37 | Always | — | {} |
| Insightful | 23 | Always | — | {"wisdom":12} |
| Sage-like | 9<br>×2.5 if (elder OR ancient-age) | Always | — | {"wisdom":25} |
| Ancient wisdom | 3<br>×4 if (elder OR ancient-age) | Always | — | {"wisdom":40} |

### Mental resistance [mental-resistance]

Trigger: Always. Ruleset 2. Every character rolls mental resistance. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Fragile psyche | 8 | Always | fragile-mind | {"resistance":-25} |
| Easily rattled | 20 | Always | — | {"resistance":-10} |
| Steady | 37 | Always | — | {} |
| Strong-willed | 23<br>×1.4 if (orphan OR street-born) | Always | — | {"resistance":12} |
| Iron mind | 9<br>×1.6 if (orphan OR prophesied) | Always | iron-mind | {"resistance":25} |
| Unbreakable mind | 3 | Always | iron-mind | {"resistance":40} |

### Personality [personality]

Trigger: Always. Ruleset 2. Every character rolls a personality. Your background and mind shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Hot-headed | 16 | Always | hothead | {"battleIq":-5,"endurance":4} |
| Stoic | 14<br>×1.5 if orphan<br>×1.5 if iron-mind | Always | stoic | {"resistance":6} |
| Relentlessly cheerful | 16 | Always | cheerful | {"resistance":4} |
| Cunning | 12<br>×1.6 if street-born | Always | cunning | {"iq":5,"battleIq":4} |
| Arrogant | 12<br>×2 if highborn<br>×1.5 if iq-genius | Always | arrogant | {"battleIq":-4} |
| Kind-hearted | 14 | Always | kind-hearted | {"wisdom":4} |
| Cold and calculating | 8<br>×1.8 if iq-genius | Always | calculating | {"battleIq":6,"wisdom":-3} |
| Lazy genius | 6 | iq ≥ 55 | lazy-genius | {"iq":8,"endurance":-6} |
| Unhinged | 4<br>×3 if experiment<br>×2 if fragile-mind | Always | unhinged | {"resistance":-8,"reflexes":6} |

### Alignment [alignment]

Trigger: Always. Ruleset 2. Every character rolls an alignment. Personality and ancestry shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Lawful good | 16<br>×1.8 if kind-hearted | Always | align-good, align-lawful | {} |
| Neutral good | 18<br>×1.8 if kind-hearted<br>×1.4 if cheerful | Always | align-good | {} |
| Chaotic good | 12<br>×1.5 if hothead | Always | align-good, align-chaotic | {} |
| True neutral | 18<br>×1.5 if stoic | Always | align-neutral | {} |
| Chaotic neutral | 12<br>×2 if unhinged | Always | align-chaotic | {} |
| Lawful evil | 8<br>×2 if calculating<br>×1.6 if (demon OR devil OR hollow OR arrancar OR curse) | Always | align-evil, align-lawful | {} |
| Neutral evil | 7<br>×2 if curse-marked<br>×1.6 if (demon OR devil OR hollow OR arrancar OR curse) | Always | align-evil | {} |
| Chaotic evil | 6<br>×3 if unhinged<br>×1.6 if (demon OR devil OR hollow OR arrancar OR curse) | Always | align-evil, align-chaotic | {} |

### Social status [social-status]

Trigger: Always. Ruleset 2. Every character rolls a social standing. Background and alignment shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Outcast | 10<br>×3 if (curse-marked OR experiment)<br>×2 if exile-born | Always | outcast | {} |
| Commoner | 40 | Always | commoner | {} |
| Merchant class | 16 | Always | merchant-class | {} |
| Minor nobility | 12<br>×3 if highborn | Always | gentry | {} |
| Royal blood | 3<br>×4 if highborn<br>×5 if royal | Always | royal-blood | {} |
| Wanted fugitive | 6<br>×2.5 if align-evil<br>×2 if experiment | Always | fugitive | {} |
| Temple ward | 5<br>×2 if sanctum-born<br>×1.5 if orphan | Always | temple-ward | {} |

### Occupation [occupation]

Trigger: Always. Ruleset 2. Some jobs need the right standing or mind: knights need rank, scholars need learning, rulers need royal blood.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Mercenary | 14<br>×1.5 if military-family | Always | mercenary | {"battleIq":5} |
| Scholar | 10 | (scholarly OR iq ≥ 60) | scholar-trade | {"iq":6} |
| City guard | 12<br>×1.6 if align-lawful | Always | city-guard | {"endurance":4} |
| Monster hunter | 12 | Always | monster-hunter | {"reflexes":5} |
| Thief | 8<br>×2 if street-born<br>×1.5 if align-chaotic | Always | thief | {"agility":6} |
| Royal knight | 6 | (gentry OR royal-blood OR highborn OR military-family) | royal-knight | {"battleIq":5,"mastery":6} |
| Healer | 8<br>×2 if kind-hearted | Always | healer | {"wisdom":6} |
| Blacksmith | 8 | Always | smith | {"endurance":4,"mastery":4} |
| Sailor | 8<br>×3 if seafarer<br>×2 if port-born | Always | sailor | {} |
| Assassin | 4<br>×2 if align-evil | NOT (align-good) | assassin | {"reflexes":8,"agility":6} |
| Ruler | 2<br>×8 if royal-blood | royal-blood | ruler | {} |
| Unemployed | 6<br>×3 if lazy-genius | Always | unemployed | {} |

### Motivation [motivation]

Trigger: Always. Ruleset 2. Every character rolls a motivation. Personality and history shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Revenge | 14<br>×2 if (orphan OR exile-born) | Always | motive-revenge | {} |
| Become the strongest | 16<br>×2 if (arrogant OR hothead) | Always | motive-strongest | {} |
| Protect their people | 18<br>×2 if kind-hearted<br>×1.3 if align-good | Always | motive-protect | {} |
| Uncover forbidden knowledge | 10<br>×2 if (scholarly OR iq-genius) | Always | motive-knowledge | {} |
| Wealth | 10<br>×2 if (merchant-class OR thief) | Always | motive-wealth | {} |
| Freedom | 12<br>×2 if (fugitive OR outcast OR experiment) | Always | motive-freedom | {} |
| Redemption | 8<br>×1.5 if align-evil | Always | motive-redemption | {} |
| Rule the world | 6<br>×3 if align-evil<br>×1.5 if royal-blood | Always | motive-domination | {} |
| Honestly, no idea | 6<br>×3 if dim | Always | motive-none | {} |

### A life before the rift [training]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Wandering apprentice | 30 | Always | — | {"skill":8,"speed":8} |
| Temple disciple | 30 | Always | discipline | {"control":20,"will":15,"skill":12} |
| Battlefield veteran | 25 | Always | discipline | {"power":15,"durability":15,"skill":22,"will":20} |
| Otherworld master | 15 | Always | discipline, mastery | {"power":22,"control":25,"skill":28,"will":25} |

### Destiny catalyst [catalyst]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Unbroken resolve | 35 | Always | resolve | {"will":15} |
| Moonlit awakening | 15 | Always | full-moon | Moon exposure enables lunar forms. |
| Divine mentorship | 8 | Always | god-ki, divine-training | A FATEBOUND pathway to divine ki, not an automatic transformation. |
| Spirit contract | 12 | Always | spirit-bond | {"control":12} |
| Devil-binding pact | 7 | Always | devil-pact | A pact grants access; control is still required. |
| Sage mentorship | 10 | Always | sage-training | {"will":10,"control":10} |
| Tailed-beast seal | 5 | Always | jinchuriki | Original host; beast cooperation remains a prerequisite. |
| Soul reconciliation | 8 | Always | soul-bond, stabilized | Stabilizes conflicting soul energies. |

### Ki discipline [ki]

Trigger: ki.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Ki wave | 40 | Always | ki-wave | {"power":8} |
| Kamehameha | 25 | control ≥ 45 | ki-wave | {"power":12} |
| Instant Transmission | 12 | control ≥ 60 | teleport | Requires a sensed energy signature. |
| Spirit Control | 15 | Always | spirit-control | {"control":15} |
| Kaioken | 8 | discipline; control ≥ 60 | kaioken | Strains the body; durability penalty. |

### Spiritual discipline [spirit-art]

Trigger: reiryoku.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Spiritual perception | 45 | Always | spirit-sense | Senses spiritual pressure without granting an inherited lineage. |
| Kido barrier craft | 30 | discipline | kido | Trained spiritual arts; FATEBOUND allows compatible foreign souls to study them. |
| Reishi foothold | 25 | Always | spirit-step | A platform of gathered spirit particles. |

### Zanpakuto spirit [zanpakuto]

Trigger: shinigami.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Cinder heron | 25 | Always | sword-bond | Original fire-aspected Zanpakuto. |
| Winter lantern | 25 | Always | sword-bond | Original ice-aspected Zanpakuto. |
| Mirror moth | 25 | Always | sword-bond | Original illusion-aspected Zanpakuto. |
| Thunder orchard | 25 | Always | sword-bond | Original lightning-aspected Zanpakuto. |

### Hollow instinct [hollow-art]

Trigger: (hollow OR arrancar).

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Cero | 45 | Always | cero | {"power":15} |
| Hierro | 30 | Always | hierro | {"durability":18} |
| Sonido | 25 | Always | sonido | {"speed":18} |

### Quincy discipline [quincy-art]

Trigger: quincy.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Heilig Bogen | 50 | Always | spirit-weapon | A reishi bow. |
| Blut | 35 | Always | blut, spirit-weapon | {"durability":18} |
| Schrift: The Compass | 5 | divine-training; control ≥ 65 | schrift, spirit-weapon | Original bestowed Schrift; redirects a marked trajectory. |

### Fullbring focus [fullbring]

Trigger: fullbringer.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Prism pendant | 50 | Always | object-bond | A loved object reshapes nearby surfaces. |
| Wayfarer boots | 50 | Always | object-bond | Object affinity enables bursts of movement. |

### Chakra nature [chakra]

Trigger: chakra.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Fire Release | 20 | Always | fire | {"power":12} |
| Water Release | 20 | Always | water | {"control":12} |
| Wind Release | 20 | Always | wind | {"speed":12} |
| Earth Release | 20 | Always | earth | {"durability":12} |
| Lightning Release | 20 | Always | lightning | {"speed":12} |
| Wood Release | 2 | senju; potential ≥ 80 | wood | Rare FATEBOUND inheritance; Senju ancestry alone does not guarantee it. |
| Ice Release | 10 | yuki | ice | {"control":18} |

### Inherited shinobi art [clan-art]

Trigger: chakra.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Chakra control | 12 | Always | — | {"control":10} |
| Shadow Possession | 30 | nara | shadow-art | {"skill":18} |
| Mind Transfer | 30 | yamanaka | mind-art | {"skill":18} |
| Multi-Size Technique | 30 | akimichi | expansion | {"power":18} |
| Parasitic Insects | 30 | aburame | insects | {"skill":18} |
| Fang Over Fang | 30 | inuzuka | fang | {"speed":18} |
| Shikotsumyaku | 30 | kaguya | bone | {"durability":18} |
| Hydrification | 30 | hozuki | hydrification | {"durability":18} |
| Adamantine Sealing Chains | 20 | uzumaki; control ≥ 55 | chains | {"control":20} |

### Devil Fruit [fruit]

Trigger: haki.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| No Devil Fruit | 50 | Always | — | {} |
| Paramecia: Thread-Thread | 20 | Always | fruit, paramecia | One fruit maximum. Seawater and seastone suppress the user. |
| Zoan: Falcon | 18 | Always | fruit, zoan | One fruit maximum; aquatic weakness. |
| Logia: Smoke | 10 | Always | fruit, logia | Haki can bypass intangibility; aquatic weakness. |
| Mythical Zoan: Phoenix | 2 | Always | fruit, zoan, phoenix-fruit | Regeneration costs stamina; aquatic weakness. |

### Haki aptitude [haki-art]

Trigger: haki.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Observation Haki | 45 | Always | observation | {"skill":18} |
| Armament Haki | 45 | Always | armament | {"power":12,"durability":12} |
| Conqueror’s Haki | 10 | will ≥ 65 | conqueror | Innate disposition; advanced coating still needs mastery. |

### Nen category [nen]

Trigger: nen.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Enhancement | 24 | Always | nen-trained, enhancement | {"power":15} |
| Transmutation | 20 | Always | nen-trained, transmutation | {"control":15} |
| Emission | 20 | Always | nen-trained, emission | {"power":15} |
| Conjuration | 16 | Always | nen-trained, conjuration | {"skill":15} |
| Manipulation | 16 | Always | nen-trained, manipulation | {"control":15} |
| Specialization | 4 | Always | nen-trained, specialization | {"potential":15} |

### Personal Hatsu [hatsu]

Trigger: nen-trained.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Iron Vow | 30 | enhancement | hatsu | Power rises while defending a named ally. |
| Storm Thread | 30 | transmutation | hatsu | Aura mimics charged silk. |
| Echo Shot | 30 | emission | hatsu | A second shot follows the first trajectory. |
| Oath Key | 30 | conjuration | hatsu | Creates a key only for a lock studied for one hour. |
| Puppet Note | 30 | manipulation | hatsu | Requires an audible melody and prior touch. |
| Memory Tithe | 30 | specialization | hatsu | Borrows a witnessed skill at the cost of a cherished memory. |

### Innate cursed technique [curse-art]

Trigger: cursed-energy.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Barrier craft | 35 | Always | barrier | {"control":15} |
| Ratio Technique | 15 | Always | innate-technique | {"skill":18} |
| Limitless | 20 | gojo | innate-technique, limitless | Without Six Eyes, the efficiency cost remains severe. |
| Ten Shadows | 20 | zenin | innate-technique, ten-shadows | Shikigami require individual subjugation. |
| Blood Manipulation | 25 | (kamo OR death-painting) | innate-technique, blood-manipulation | {"control":18} |
| Cursed Speech | 30 | inumaki | innate-technique | Stronger commands damage the user’s throat. |
| Disaster manifestation | 30 | disaster | innate-technique | {"power":20} |

### Grimoire bond [grimoire]

Trigger: mana.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Three-leaf grimoire | 70 | Always | grimoire | {"control":10} |
| Four-leaf grimoire | 25 | Always | grimoire, four-leaf | {"potential":15} |
| Five-leaf grimoire | 5 | devil-pact | grimoire, five-leaf | A devil-linked grimoire; anti-magic is not automatic. |

### Magic attribute [magic-attribute]

Trigger: grimoire.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Flame Magic | 20 | Always | elemental-magic | {"power":15} |
| Wind Magic | 20 | Always | elemental-magic | {"speed":15} |
| Water Magic | 20 | Always | elemental-magic | {"control":15} |
| Earth Magic | 20 | Always | elemental-magic | {"durability":15} |
| Spatial Magic | 10 | Always | spatial | {"skill":18} |
| Anti-Magic | 2 | five-leaf + devil-pact; will ≥ 70 | anti-magic | Suppresses personal spellcasting while active; cannot stack with Spirit Dive. |

### Breathing style [breathing]

Trigger: breathing.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Water Breathing | 25 | Always | breath-trained | {"control":15} |
| Flame Breathing | 20 | Always | breath-trained | {"power":15} |
| Thunder Breathing | 20 | Always | breath-trained | {"speed":15} |
| Wind Breathing | 20 | Always | breath-trained | {"skill":15} |
| Stone Breathing | 20 | Always | breath-trained | {"durability":15} |
| Insect Breathing | 20 | kocho | breath-trained | {"skill":18} |
| Sound Breathing | 20 | uzui | breath-trained | {"skill":18} |
| Sun Breathing | 5 | (kamado OR tsugikuni) | breath-trained, sun-breath | {"power":22} |

### Blood Demon Art [blood-art]

Trigger: blood-art.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Crimson Garden | 40 | Always | demon-art | Original blood thorns grow from marked surfaces. |
| Night Silk | 40 | Always | demon-art | Original web art; sunlight remains lethal. |
| Mirror Blood | 20 | Always | demon-art | Original short-range reflection travel. |

### Guild magic [guild-magic]

Trigger: magic.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Requip | 35 | Always | requip | {"skill":18} |
| Celestial Spirit Magic | 25 | Always | celestial-keys | {"control":18} |
| Take Over | 25 | Always | takeover | {"power":18} |
| Dragon Slayer Magic | 25 | (dragon-slayer OR dragon) | dragon-slaying | {"power":20} |

### Alchemical discipline [alchemy]

Trigger: alchemy.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Material transmutation | 45 | Always | transmutation | {"control":18} |
| Alkahestry | 35 | Always | alkahestry | {"skill":18} |
| Automail engineering | 20 | Always | automail | Mechanical equipment; no free matter creation. |

### Aether calling [aether]

Trigger: aether.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Runekeeper | 25 | Always | runes | {"control":15} |
| Oathkeeper | 25 | Always | oath | {"will":15} |
| Wildspeaker | 25 | Always | wild | {"skill":15} |
| Spellblade | 25 | Always | spellblade | {"power":15} |

### Fighting style [fighting-style]

Trigger: Always. Ruleset 2. Every character rolls a fighting style. Power system and personality shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Brawler | 18 | Always | unarmed, brawler | {"endurance":5} |
| Martial artist | 16<br>×2 if ki<br>×1.5 if nen | Always | unarmed, martial-artist | {"reflexes":5,"mastery":6} |
| Swordsman | 16<br>×3 if (breathing OR shinigami OR sword-bond) | Always | armed, blade-style | {"mastery":8} |
| Polearm fighter | 8 | Always | armed, polearm-style | {"reflexes":3,"mastery":5} |
| Marksman | 7<br>×4 if quincy<br>×1.5 if haki | Always | armed, ranged-style | {"reflexes":5} |
| Long-range caster | 14<br>×2 if (mana OR magic OR alchemy OR aether) | Always | caster | {"iq":4} |
| Battlefield tactician | 6 | battleIq ≥ 55 | tactician | {"battleIq":8} |
| Berserker | 7<br>×2.5 if hothead<br>×2 if unhinged | Always | berserker | {"endurance":8,"battleIq":-8} |
| Shadow fighter | 6<br>×3 if (assassin OR thief) | Always | armed, shadow-style | {"agility":6} |
| Fights with whatever is nearby | 4 | Always | improviser | {} |

### Weapon [weapon]

Trigger: armed. Ruleset 2. Only armed fighting styles roll a weapon, and the style decides which weapons can appear.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Katana | 20 | blade-style | katana | {} |
| Greatsword | 12 | blade-style | greatsword | {"endurance":3} |
| Twin blades | 10 | (blade-style OR shadow-style) | twin-blades | {"agility":3} |
| War spear | 14 | polearm-style | spear | {} |
| Halberd | 8 | polearm-style | halberd | {} |
| Longbow | 14 | ranged-style | longbow | {} |
| Flintlock rifle | 8<br>×3 if haki | ranged-style | rifle | {} |
| Throwing daggers | 12 | shadow-style | daggers | {} |
| Garrote wire | 6 | shadow-style | wire | {} |
| Rusty hand-me-down | 6 | Always | rusty-weapon | It is held together by hope. |
| Godly weapon | 1 | Always | godly-weapon | A weapon from before recorded history. It chose them. |

### Weapon mastery [weapon-mastery]

Trigger: armed. Ruleset 2. Armed fighters roll how well they handle their weapon. Knights and veterans master it more often.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Novice | 25<br>×1.5 if rusty-weapon | Always | weapon-novice | {"mastery":-10} |
| Trained | 40 | Always | — | {} |
| Expert | 22<br>×1.6 if (royal-knight OR military-family) | Always | — | {"mastery":12} |
| Master | 10<br>×2 if (royal-knight OR seasoned OR elder) | Always | weapon-master | {"mastery":22} |
| One with the weapon | 3<br>×3 if godly-weapon | Always | weapon-master | {"mastery":35} |

### Combat experience [combat-experience]

Trigger: Always. Ruleset 2. Every character rolls their combat experience. Age and occupation shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Never been in a real fight | 15<br>×1.8 if (scholarly OR highborn) | Always | untested | {"battleIq":-8} |
| Street fights | 25<br>×2 if street-born | Always | — | {"reflexes":3} |
| Skirmishes | 25 | Always | — | {"battleIq":3} |
| War veteran | 15<br>×2.5 if (seasoned OR elder)<br>×2 if (mercenary OR military-family) | Always | war-veteran | {"battleIq":10} |
| Survived a massacre | 5<br>×2 if orphan | Always | survivor | {"resistance":8,"battleIq":8} |
| Hundred-battle legend | 2<br>×3 if (elder OR ancient-age) | Always | hundred-battles | {"battleIq":18,"mastery":8} |

### Passive ability [passive]

Trigger: Always. Ruleset 2. Every character has one passive ability.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Danger sense | 18 | Always | — | {"reflexes":8} |
| Rapid healing | 14 | Always | — | {"endurance":8} |
| Iron stomach | 12 | Always | — | Can eat anything. Has eaten anything. |
| Aura of intimidation | 10<br>×2 if arrogant | Always | — | {"resistance":5} |
| Photographic memory | 10<br>×2 if scholarly | Always | — | {"iq":8} |
| Night vision | 12 | Always | — | {"reflexes":3} |
| Battle trance | 8<br>×2.5 if berserker | Always | — | {"battleIq":6} |
| Energy regeneration | 10 | Always | — | {"endurance":5} |
| Luck of the fool | 4<br>×4 if dim | Always | fool-luck | Things just keep working out, somehow. |
| Ageless body | 1 | NOT (human) | ageless | They stopped ageing long ago. |

### Relic of the crossing [equipment]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Wayfarer blade | 30 | Always | blade | A balanced, unbranded weapon. |
| Astral ward cloak | 25 | Always | ward | A protective mantle. |
| Resonance gauntlet | 25 | Always | focus | Focuses unstable energy. |
| Soul anchor | 15 | Always | stabilized | Stabilizes incompatible soul energies. |
| Crown of the rift | 5 | Always | rift-crown | An original convergence relic. |

### Strength [strength]

Trigger: Always. Ruleset 3, rolled after transformations. Every character rolls strength. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Struggles with a full bucket | 8 | Always | — | {"power":-15} |
| Below average strength | 20 | Always | — | {"power":-7} |
| Average strength | 37 | Always | — | {} |
| Breaks stone | 23 | Always | — | {"power":7} |
| Levels buildings | 9 | Always | — | {"power":15} |
| Cracks mountains | 3 | Always | — | {"power":25} |

### Strength [might]

Trigger: Always. Ruleset 10, rolled after transformations. Every character rolls a strength from weak to boundless. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Weak | 1 | Always | — | Struggles with a full bucket. |
| Average | 1 | Always | — | As strong as an ordinary person. |
| Above average | 1 | Always | — | The one friends call on moving day. |
| Street level | 1 | Always | — | Wins any fight on the block. |
| Wall level | 1 | Always | — | Punches straight through brick. |
| Building level | 1 | Always | — | Brings a building down with one blow. |
| City level | 1 | Always | — | One strike flattens a city. |
| Mountain level | 1 | Always | — | Splits mountains down the middle. |
| Island level | 1 | Always | — | Sinks islands. |
| Country level | 1 | Always | — | Wipes a country off the map. |
| Continent level | 1 | Always | — | Breaks a continent apart. |
| Moon level | 1 | Always | — | Shatters a moon. |
| Planetary | 1 | Always | — | Destroys a planet in one hit. |
| Star level | 1 | Always | — | Puts out stars by hand. |
| Solar system level | 1 | Always | — | One blow clears an entire solar system. |
| Galaxy level | 1 | Always | — | Tears galaxies apart. |
| Multiversal | 1 | Always | — | Their punches land in every universe. |
| Hyperversal | 1 | Always | — | Entire multiverses break in their hands. |
| Boundless | 1 | Always | — | Beyond every concept of strength and size. |

### Speed [speed]

Trigger: Always. Ruleset 3, rolled after transformations. Every character rolls speed. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Painfully slow | 8 | Always | — | {"speed":-15} |
| Below average speed | 20 | Always | — | {"speed":-7} |
| Average speed | 37 | Always | — | {} |
| Faster than the eye | 23 | Always | — | {"speed":7} |
| Breaks the sound barrier | 9 | Always | — | {"speed":15} |
| Outruns lightning | 3 | Always | — | {"speed":25} |

### Speed [velocity]

Trigger: Always. Ruleset 8, rolled after transformations. Every character rolls a speed from slow to boundless. Every tier is equally likely. It starts from the race’s base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Slow | 1 | Always | — | Gets overtaken by a brisk walk. |
| Normal | 1 | Always | — | Moves like an ordinary person. |
| Athletic human | 1 | Always | — | As fast as a trained sprinter. |
| Subsonic | 1 | Always | — | Beyond any human, still below the speed of sound. |
| Transonic | 1 | Always | — | Right at the sound barrier. |
| Supersonic | 1 | Always | — | Leaves their own sound behind. |
| Relativistic | 1 | Always | — | A real fraction of light speed. Time bends around them. |
| Light speed | 1 | Always | — | Moves exactly as fast as light. |
| FTL | 1 | Always | — | Faster than light. Arrives before being seen. |
| Infinite speed | 1 | Always | — | Crosses any distance in no time at all. |
| Immeasurable | 1 | Always | — | Moves outside linear time; speed no longer applies. |
| Omnipresent | 1 | Always | — | Already everywhere. Travel is unnecessary. |
| Boundless | 1 | Always | — | Beyond every concept of motion and distance. |

### Fighting skills [fighting-skill]

Trigger: Always. Ruleset 3, rolled after transformations. Every character rolls fighting skills. It starts from the race's base stats; this roll moves it up or down.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Can’t throw a punch | 8 | Always | — | {"skill":-15} |
| Sloppy | 20 | Always | — | {"skill":-7} |
| Capable | 37 | Always | — | {} |
| Skilled | 23 | Always | — | {"skill":7} |
| Elite | 9 | Always | — | {"skill":15} |
| Legendary | 3 | Always | — | {"skill":25} |

### Weapon [unarmed-weapon]

Trigger: NOT (armed). Ruleset 3, rolled after transformations. Characters who carry no weapon roll how they fight without one.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Bare fists | 40 | Always | — | {} |
| Kicks and knees | 20 | Always | — | {} |
| Grappling holds | 18 | Always | — | {} |
| Whatever is within reach | 16 | Always | — | {} |
| Their whole body is the weapon | 6 | Always | — | {} |

### Powers (additional)? [gift-eligibility]

Trigger: Always. Ruleset 5, rolled after transformations. Whether this character receives abilities beyond those of their race and disciplines.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Yes | 50 | Always | gifted | {} |
| No | 50 | Always | — | {} |

### How many powers? [gift-count]

Trigger: gifted. Ruleset 5, rolled after transformations. Rolled only by characters who receive additional abilities.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| One | 50 | Always | gifts-1 | {} |
| Two | 27 | Always | gifts-1, gifts-2 | {} |
| Three | 14 | Always | gifts-1, gifts-2, gifts-3 | {} |
| Four | 6 | Always | gifts-1, gifts-2, gifts-3, gifts-4 | {} |
| Five | 3 | Always | gifts-1, gifts-2, gifts-3, gifts-4, gifts-5 | {} |

### Power [power-level]

Trigger: Always. Ruleset 4, rolled after transformations. How much supernatural output your abilities have. Separate from physical strength.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Nonexistent | 5 | Always | — | No supernatural output. Abilities barely register. |
| Faint | 11 | Always | — | Effects stay within arm’s reach. |
| Human level | 15 | Always | — | Effects a person could match with tools. |
| Building level | 16 | Always | — | Effects can bring down a building. |
| City level | 13 | Always | — | Effects can cover a city. |
| Island level | 10 | Always | — | Effects can erase an island. |
| Country level | 8 | Always | — | Effects reach across a nation. |
| Continent level | 6 | Always | — | Effects can reshape a continent. |
| Planet level | 5 | Always | — | Effects can engulf a planet. |
| Star level | 4 | Always | — | Effects rival a star. |
| Solar system level | 2.6 | Always | — | Effects span a solar system. |
| Galaxy level | 1.8 | Always | — | Effects span a galaxy. |
| Universal | 1.2 | Always | — | Effects fill a universe. |
| Multiversal | 0.8 | Always | — | Effects cross multiple universes. |
| Outerversal | 0.4 | Always | — | Effects act from beyond space and time. |
| Boundless | 0.2 | Always | — | Effects have no limit; whole realities fit inside them. |

### Power mastery [power-mastery]

Trigger: Always. Ruleset 4, rolled after transformations. How well you control your abilities. Rolled separately from Power.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| No control | 8 | Always | — | Abilities fire on their own. |
| Unstable | 17 | Always | — | Often misfires or overshoots. |
| Shaky | 23 | Always | — | Works when calm and focused. |
| Competent | 26 | Always | — | Reliable in ordinary use. |
| Precise | 15 | Always | — | Fine control, even under pressure. |
| Masterful | 8 | Always | — | Bends abilities into new techniques. |
| Perfect control | 3 | Always | — | Not a trace of output is wasted. |

### Ultimate ability [ultimate]

Trigger: (potential ≥ 70 OR 1+ transformation). Ruleset 2, rolled after transformations. Characters with high potential or an awakened transformation roll an ultimate ability.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Last-resort barrage | 30 | Always | — | {"power":6} |
| Limit break | 25 | Always | — | {"power":8,"speed":6} |
| Perfect counter | 20<br>×2.5 if battle-genius | Always | — | {"skill":8} |
| Domain of absolute will | 10<br>×2 if iron-mind | Always | — | {"will":10,"control":6} |
| World-ending technique | 5 | potential ≥ 85 | world-ender | {"power":15} |
| It fizzles out | 10 | Always | fizzled-ultimate | The ultimate move. In theory. |

### Weakness [weakness]

Trigger: Always. Ruleset 2, rolled after transformations. Every character has a weakness. Stats, personality and ancestry shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Glass jaw | 12<br>×2 if durability ≤ 40 | Always | — | {"durability":-10} |
| Runs out of stamina | 12<br>×2 if endurance ≤ 40 | Always | — | {"endurance":-12} |
| Overthinks everything | 8<br>×3 if iq-genius | Always | — | {"battleIq":-8} |
| Can't refuse a challenge | 12<br>×2.5 if (arrogant OR hothead) | Always | — | {"battleIq":-6} |
| Terrible sense of direction | 10 | Always | — | Has been lost for most of the journey so far. |
| Weak to their own element | 8 | Always | — | {"control":-6} |
| Soft spot for enemies | 8<br>×3 if kind-hearted | Always | — | {"will":-5} |
| Brittle bones | 6<br>×3 if elder | Always | — | {"durability":-15} |
| Seawater weakness | 40 | fruit | — | Water drains their power completely. |
| Sunlight weakness | 40 | (vampire OR demon) | — | Direct sunlight burns. |
| Allergic to effort | 5<br>×4 if lazy-genius | Always | — | {"endurance":-8,"potential":-5} |

### Fatal flaw [fatal-flaw]

Trigger: Always. Ruleset 2, rolled after transformations. Every character has a fatal flaw. Personality and motivation shift the odds.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Pride | 16<br>×3 if arrogant<br>×1.5 if highborn | Always | flaw-pride | {} |
| Wrath | 14<br>×3 if hothead | Always | flaw-wrath | {} |
| Greed | 10<br>×2 if (motive-wealth OR merchant-class) | Always | flaw-greed | {} |
| Naivety | 12<br>×2 if kind-hearted<br>×1.5 if young-adult | Always | flaw-naivety | {} |
| Obsession | 12<br>×2.5 if (motive-revenge OR motive-strongest) | Always | flaw-obsession | {} |
| Cowardice | 8<br>×2.5 if fragile-mind | Always | flaw-cowardice | {"will":-5} |
| Recklessness | 12<br>×2.5 if berserker<br>×3 if zero-battle-iq | Always | flaw-recklessness | {"skill":-4} |
| Trusts the wrong people | 10 | Always | flaw-trust | {} |
| Cannot let go of the past | 6<br>×2 if (orphan OR exile-born) | Always | flaw-past | {} |

### Greatest fear [fear]

Trigger: NOT (iron-mind). Ruleset 2, rolled after transformations. Characters without an iron mind roll a fear.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Heights | 14 | Always | — | {} |
| Deep water | 12<br>×3 if fruit | Always | — | {} |
| Being forgotten | 10<br>×2 if orphan | Always | — | {} |
| Losing control of their power | 10<br>×3 if (jinchuriki OR unhinged OR devil-pact) | Always | — | {} |
| Fire | 8 | Always | — | {} |
| Betrayal | 12<br>×2 if (street-born OR flaw-trust) | Always | — | {} |
| Spiders | 10 | Always | — | {} |
| Their own reflection | 4 | Always | — | {} |
| Absolutely nothing | 3<br>×3 if stoic | Always | fearless | {"will":6} |

### Curse [curse]

Trigger: (curse-marked OR cursed-energy OR devil-pact OR demon OR hollow OR vampire OR curse OR align-evil). Ruleset 2, rolled after transformations. Only the curse-marked, the cursed and the wicked roll a curse.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Cursed seal | 20 | Always | — | {"control":-6} |
| Blood price | 16 | Always | — | Every use of power costs blood. |
| Shortened lifespan | 16 | Always | short-lived | {} |
| Haunted | 14 | Always | — | {"will":-5} |
| Chronically unlucky | 14 | Always | — | If something can go wrong, it does. |
| Hunger of the void | 8 | Always | — | {"control":-10,"power":6} |
| Curse of the undying | 2 | Always | undying | They cannot die, and they have stopped wanting to. |

### Power drawback [power-drawback]

Trigger: ((fruit OR blood-art OR devil-pact OR jinchuriki OR chimera OR demon-art OR sage-training) OR 1+ transformation). Ruleset 2, rolled after transformations. Characters with a volatile power source or a transformation roll its drawback.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Burns life force | 18 | Always | — | {"durability":-6} |
| Massive cooldown | 20 | Always | — | {} |
| Unstable output | 16<br>×2 if control ≤ 45 | Always | — | {"control":-8} |
| Only works when emotional | 14<br>×2 if hothead | Always | — | {} |
| Collateral damage | 16 | Always | — | {} |
| Drains their memories | 6 | Always | — | {"iq":-8} |
| No drawback, somehow | 4 | Always | no-drawback | {} |

### Transformation limit [transformation-limit]

Trigger: 1+ transformation. Ruleset 2, rolled after transformations. Only characters who awakened a transformation roll its limit.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Strict time limit | 30 | Always | — | {} |
| Collapses afterwards | 25 | Always | — | {"endurance":-6} |
| Loses control | 15<br>×2 if (hothead OR unhinged) | Always | — | {"control":-8} |
| Needs a trigger | 15 | Always | — | {} |
| Costs years of life | 10 | Always | short-lived | {} |
| Fully mastered | 5 | Always | form-mastered | {"control":6} |

### What’s your power? [gift-1 to gift-5]

One wheel per additional ability; see [the ability catalog](../systems/ABILITIES.md).

## Transformation graph

All parents are required. A family contributes only its strongest unlocked form to ratings. At most three families contribute concurrently; ancestry abilities still remain in the character record. Costs are descriptive encounter constraints and the rating applies a convergence control penalty; no battle simulator is claimed.

| Form | Family | Required parents | Additional prerequisites | Awakening chance | Cost / constraint |
|---|---|---|---|---:|---|
| Great Ape | saiyan | Root | saiyan + tail + full-moon | 40% | Requires full moon; poor control below 60. |
| Super Saiyan | saiyan | Root | saiyan; power ≥ 55; will ≥ 55 | 50% | Sustained ki drain. |
| Super Saiyan 2 | saiyan | ssj | control ≥ 65 | 40% | Higher ki drain. |
| Super Saiyan 3 | saiyan | ssj2 | control ≥ 80 | 20% | Severe stamina drain. |
| Super Saiyan God | saiyan | Root | saiyan + god-ki; control ≥ 65 | 40% | Needs divine ki; independent of SSJ3. |
| Super Saiyan Blue | saiyan | ssj + ssj-god | control ≥ 80 | 25% | Divine ki control and stamina management. |
| Super Saiyan Blue Evolved | saiyan | ssj-blue | will ≥ 90; mastery | 15% | Extreme energy expenditure. |
| Golden Great Ape | saiyan | great-ape + ssj | Always | 30% | GT-inspired alternate branch; requires lunar access. |
| Super Saiyan 4 | saiyan | golden-ape | control ≥ 80 | 25% | GT alternate continuity, normalized by FATEBOUND. |
| Legendary Super Saiyan | saiyan | ssj | saiyan + legendary; will ≥ 65 | 30% | Power surges threaten control. |
| Ultra Instinct Sign | divine | Root | ki + divine-training; control ≥ 85; skill ≥ 80 | 15% | Technique state, not a Saiyan racial evolution. |
| Mastered Ultra Instinct | divine | ui-sign | mastery; control ≥ 95 | 10% | Calm concentration; limited duration. |
| Golden Form | frost | Root | frost; control ≥ 65 | 35% | Requires conditioning. |
| Black Form | frost | golden-frost | mastery; potential ≥ 90 | 15% | Extended mastery gate. |
| Namekian Potential Unlocked | namekian | Root | namekian; will ≥ 60 | 40% | Requires earned potential awakening. |
| Orange Namekian | namekian | namek-awaken | divine-training | 20% | Divine catalyst. |
| Shikai | shinigami | Root | shinigami + sword-bond; control ≥ 50 | 65% | Know and bond with the blade spirit. |
| Bankai | shinigami | shikai | discipline; control ≥ 75; skill ≥ 65 | 30% | Spirit manifestation and mastery. |
| True Bankai | shinigami | bankai | soul-bond + mastery; control ≥ 90 | 15% | Exceptional soul reconciliation; a FATEBOUND unlock rule. |
| Hollow Mask | mask | Root | shinigami + hollow; control ≥ 60 | 45% | Inner Hollow control; temporary. |
| Resurrección | arrancar | Root | arrancar; control ≥ 55 | 50% | Release the sealed Hollow nature. |
| Segunda Etapa | arrancar | resurreccion | mastery; potential ≥ 90 | 10% | Exceptional second release; rare fan-project access. |
| Gillian | hollow | Root | hollow; NOT (shinigami); power ≥ 45 | 60% | Retain an individual ego. |
| Adjuchas | hollow | gillian | will ≥ 65 | 40% | Evolution requires a dominant identity. |
| Vasto Lorde | hollow | adjuchas | potential ≥ 85; control ≥ 70 | 20% | Rare humanoid evolution. |
| Arrancarization | hollow | vasto-lorde | control ≥ 75 | 30% | Mask removal; grants the Arrancar tag for later release. |
| Evolved Resurrección | hollow | arrancarization | control ≥ 85 | 25% | Sealed former Hollow power released. |
| Letzt Stil | quincy | Root | quincy + spirit-weapon; will ≥ 65 | 25% | Last-resort release; temporarily loses Quincy powers after battle. |
| Vollständig | quincy | Root | quincy + spirit-weapon + discipline; control ≥ 75 | 35% | Cannot stack with Letzt Stil; a trained alternative. |
| Completed Fullbring | fullbring | Root | fullbringer + object-bond; control ≥ 65 | 40% | Deepened affinity with the focus object. |
| Sharingan | ocular | Root | uchiha; will ≥ 55 | 55% | Emotional awakening. |
| Mangekyo Sharingan | ocular | sharingan | resolve; will ≥ 75 | 25% | Eye strain; vision deteriorates with use. |
| Susanoo | susanoo | mangekyo | control ≥ 85 | 20% | Both-eye mastery; heavy chakra cost. |
| Byakugan | ocular | Root | hyuga; control ≥ 50 | 60% | Broad perception with a blind spot. |
| Sage Mode | sage | Root | chakra + sage-training; control ≥ 75 | 35% | Must balance natural energy; recharge needed. |
| Tailed-Beast Cloak | beast | Root | chakra + jinchuriki; will ≥ 65 | 50% | Host control limits safe output. |
| Perfect Jinchuriki | beast | beast-cloak | mastery; control ≥ 85 | 20% | Requires mutual cooperation, represented by mastery. |
| Sulong | mink | Root | mink + full-moon; control ≥ 60 | 45% | Moonlight required; exhaustion follows. |
| Zoan Hybrid Form | fruit | Root | zoan | 65% | Fruit weakness remains. |
| Devil Fruit Awakening | fruit | Root | fruit + mastery; control ≥ 85 | 20% | Body and mind catch up to the fruit; stamina cost. |
| Advanced Haki | haki | Root | haki + discipline; will ≥ 80 | 30% | Advances only the rolled Haki category. |
| Conqueror’s Coating | haki | advanced-haki | conqueror + mastery; will ≥ 90 | 15% | Innate Conqueror’s Haki required. |
| Refined Ren | nen | Root | nen-trained; control ≥ 60 | 50% | Maintained aura output drains reserves. |
| Binding Nen Covenant | nen | nen-ren | hatsu + resolve; will ≥ 80 | 20% | Personal vow: breaking it removes the technique. |
| Six Eyes | six-eyes | Root | gojo; potential ≥ 80 | 8% | Exceptional inherited perception; not every Gojo inherits it. |
| Reverse Cursed Technique | rct | Root | cursed-energy; NOT (curse); control ≥ 80 | 25% | High energy cost; positive energy damages cursed spirits, who are excluded. |
| Domain Expansion | domain | Root | cursed-energy + innate-technique; control ≥ 85; skill ≥ 75 | 20% | Technique burnout; barriers can clash or break. |
| Spirit Dive | mana | Root | mana + spirit-bond + elemental-magic; NOT (anti-magic); control ≥ 75 | 35% | Elemental spirit synchronization. |
| Devil Union | devil | Root | mana + devil-pact; will ≥ 80; control ≥ 75 | 25% | Time-limited pact synchronization. |
| Demon Slayer Mark | breathing | Root | breath-trained; will ≥ 75; power ≥ 65 | 35% | Severe bodily strain and shortened lifespan. |
| Transparent World | breathing | slayer-mark | mastery; skill ≥ 85 | 20% | Focused perception, not invisibility. |
| Awakened Blood Art | demon | Root | demon + demon-art; will ≥ 70 | 35% | Sunlight vulnerability remains. |
| Dragon Force | guild | Root | dragon-slaying; control ≥ 75 | 30% | Heavy magical expenditure. |
| Satan Soul Take Over | guild | Root | takeover; will ≥ 70 | 30% | Requires control of the taken form. |
| Chimera Release | alchemy | Root | chimera; will ≥ 55 | 45% | Animal physiology becomes dominant. |
| Aether Ascendance | aether | Root | aether + mastery; control ≥ 80 | 25% | Original fantasy ascension; limited by reserves. |
| Moon Beast | beast-fantasy | Root | werewolf + full-moon | 55% | Full moon required; control determines restraint. |
| Phoenix Rebirth | phoenix | Root | phoenix; will ≥ 75 | 30% | One rebirth per encounter, followed by exhaustion. |
