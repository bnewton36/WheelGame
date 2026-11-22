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

### Innate potential [aptitude]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Steady spirit | 42 | Always | — | Reliable foundations; growth comes through practice. |
| Gifted | 30 | Always | — | {"power":10,"control":10,"potential":15} |
| Prodigy | 20 | Always | prodigy | {"power":18,"control":18,"skill":18,"will":15,"potential":25} |
| Singularity | 8 | Always | prodigy | {"power":30,"control":30,"skill":30,"will":25,"potential":35} |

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

### Relic of the crossing [equipment]

Trigger: Always.

| Outcome | Weight | Additional gate | Grants | Effect / limitation |
|---|---:|---|---|---|
| Wayfarer blade | 30 | Always | blade | A balanced, unbranded weapon. |
| Astral ward cloak | 25 | Always | ward | A protective mantle. |
| Resonance gauntlet | 25 | Always | focus | Focuses unstable energy. |
| Soul anchor | 15 | Always | stabilized | Stabilizes incompatible soul energies. |
| Crown of the rift | 5 | Always | rift-crown | An original convergence relic. |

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
