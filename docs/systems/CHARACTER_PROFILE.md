# Character profile (creation ruleset 2)

Phase 3 of the Character Journey brief. New characters roll a full profile across about 29 new wheels: origin details, identity, physical and mental attributes, combat, passive and ultimate abilities, and limitations. The 24 wheels that every character gets are added to the original 9 or so, so a typical run is 30–43 rolls (median 34). Players can still choose **Classic** depth (about 9 rolls) in Origin settings.

Content is in [data/authoring/profile-authoring.mjs](../../data/authoring/profile-authoring.mjs). `npm run catalog` merges it into `data/catalog.json` and regenerates `docs/reference/CONDITIONAL_MAP.md`, which lists every wheel, gate and odds shift.

## Rulesets and compatibility

- Each character records its ruleset in `selections.creation`, which is `2` for full profiles. Records without it are ruleset 1 and replay on exactly the original sequence, so existing saves, the collection and imports keep working.
- `createCharacter` defaults to ruleset 1. `generate` and the game default to `CREATION` (2). Classic depth stores nothing, which makes it identical to an old record.

## Original odds and seeds are preserved

- **Separate random stream.** Profile wheels (`stream: "profile"`) draw from their own seeded stream (`seededStreams(seed)`). The original wheels keep the main stream, so a seed gives the same original-wheel results in both rulesets. `tests/unit/profile.test.js` checks this on 600 seeds.
- **No side effects before transformations.** Profile wheels that roll before transformations change only the new stats, and they grant only tags that no original wheel, option, transformation or incompatibility rule checks. A test enforces this.
- **Late wheels.** Ultimate ability and the limitations are `late: true`. They roll after every transformation and may change any stat. Once a late wheel has rolled, no further transformation wheels open.
- **Original weights unchanged.** No original wheel's weights were changed.
- **Ruleset 7 evens out the character features.** Age, height, background, the seven attribute wheels, strength, speed, fighting skill, weapons, fighting style, combat experience, personality, alignment, social status, occupation, motivation, Power and Power mastery give every option that a character is eligible for the same chance. Race and build `weightIf` shifts are ignored on those wheels (eligibility rules like "not human" still apply). Abilities, limitations, transformations and the original wheels keep their odds, and characters made under rulesets 1–6 replay exactly as before.
- **Combat rating.**
  - Ruleset 1 keeps `rating.combat`.
  - Ruleset 2 uses `rating.combatV2`, which also counts battle IQ, reflexes, agility, endurance and weapon mastery. The weights sum to 1.
  - Full-profile characters therefore rate a little lower at creation: median 52 and maximum about 68, against 58 and 81 under Classic. The journey phases are where they grow.

## New stats

| Stat | Label | Starting value, from the race's base stats |
|---|---|---|
| endurance | Endurance | durability ×0.6 + will ×0.4 |
| agility | Agility | speed |
| reflexes | Reflexes | (speed + skill) / 2 |
| iq | IQ | (control + skill) / 2 |
| battleIq | Battle IQ | skill ×0.6 + will ×0.4 |
| wisdom | Wisdom | will ×0.7 + potential ×0.3 |
| resistance | Mental resistance | will ×0.6 + control ×0.4 |
| mastery | Weapon mastery | skill ×0.5 |

Strength, speed, durability and potential are the original `power`, `speed`, `durability` and `potential` stats; the UI labels `power` as "Strength". Each attribute wheel rolls one of six bands, which moves the stat by −25, −10, 0, +12, +25 or +40.

## Wheel order

`universe → identity → convergence → bloodline, homeland, age, height, background → aptitude → endurance, agility, reflexes, IQ, battle IQ, wisdom, mental resistance → personality, alignment, social status, occupation, motivation → training → catalyst → power-system wheels → fighting style, weapon*, weapon mastery*, combat experience, passive ability → equipment → transformations → ultimate*, weakness, fatal flaw, fear*, curse*, power drawback*, transformation limit*`

\* Conditional, roughly the share of characters who roll it:

| Wheel | Who rolls it | Share |
|---|---|---|
| Weapon and weapon mastery | Armed fighting styles | 41% |
| Ultimate ability | Potential ≥ 70 or a transformation | 67% |
| Fear | Characters without an iron mind | 87% |
| Curse | Curse-marked, cursed-energy, devil-pact, demon, hollow, vampire, curse or evil characters | 39% |
| Power drawback | Volatile power sources or a transformation | 37% |
| Transformation limit | At least one transformation | 14% |

Conditional options include:
- Knight needs rank.
- Ruler needs royal blood.
- Scholar needs a scholarly background or IQ ≥ 60.
- Tactician needs battle IQ ≥ 55.
- The weapon list depends on the fighting style.
- Ancient age excludes humans. So does colossal height, up to ruleset 8.
- Seawater weakness needs a Devil Fruit; sunlight weakness needs a vampire or demon.

## Data format

Wheel fields, on top of the original ones:

| Field | Meaning |
|---|---|
| `since: 2` | Ruleset the wheel belongs to |
| `stream: "profile"` | Random stream it draws from |
| `slot` | Key in `state.profile`, for example `personality` |
| `group` | `origin`, `attribute`, `identity`, `combat`, `ability` or `limitation`; drives the stage, palette and commentary |
| `late` | Rolls after transformations |
| `unit` | Unit shown after a range value |
| `note` | Shown when the wheel has no gate |

Option fields:

| Field | Meaning |
|---|---|
| `weightIf: [{when: rule, times: n}]` | Multiplies the weight while the rule holds. The rolled probability uses the shifted pool. |
| `range: [low, high]` | The engine picks a value in the range, stored as `history[i].value` and `profile[slot + "Value"]`. The value is deterministic for the character (from its seed, otherwise its id) and uses no gameplay randomness. |

Rules gain two operators:
- `max: {stat: n}`
- `forms: n`, at least n transformations unlocked.

`validateCatalog` checks:
- slots;
- weight shifts;
- ranges;
- bonus stat names;
- derived stats.

## Where the profile shows up

- **Wheel stages:** Origin · Identity · Powers · Awakenings · Limits for full profiles; the original four for Classic.
- **Odds panel:** the eligibility note explains the gate and lists the active odds shifts, for example "a capital homeland makes Noble house 2× as likely".
- **Live "Character so far" panel:** the latest six profile traits.
- **Finished character sheet:** Physical and Mental attribute bars with the rolled band, then Origin, Identity, Combat, Abilities and Limitations.
- **Portrait prompt:** apparent age (always adult), height, expression, fighting style, weapon and background.
- **Commentary:**
  - 70 new lines, including "All that power just to have zero battle IQ.", "Generational talent with generational stupidity.", "Bro was cooking until that weakness.", "The downfall needs to be studied." and "This might be the most fraudulent character we have created.";
  - new metrics: `wheelGroup`, `profileSlot`, `iq`, `battleIq`, `wisdom`, `resistance`, `endurance`, `agility`, `reflexes`, `mastery`;
  - the AI prompt now includes the profile, still without the character's name.
- **Engine helpers:** `profileSummary(catalog, state)` returns the profile in roll order; `streamsFor(catalog, selections, history)` resumes seeded streams after a reload.

## Ruleset 3

New characters also roll **Strength**, **Speed** and **Fighting skills**, and unarmed characters roll **Weapon** (how they fight without one). These are late wheels on their own `extra` random stream. Saved ruleset 1 and 2 characters replay unchanged, and a seed keeps its results on every wheel before the late ones.

## Ruleset 8: longer Height, Background, IQ and Speed

New characters get a longer version of four wheels. Every eligible option on them is equally likely.

| Wheel | Replaces | Outcomes |
|---|---|---|
| `stature` | `height` | 18 exact heights from 3′11″ to 20′0″, stored in cm. Humans stop at 9′0″. |
| `backstory` | `background` | 24: the original 10 plus 14 new ones |
| `intellect` | `iq` | 12 tiers from Dumb as a rock to Omniscient |
| `velocity` | `speed` | 13 tiers from Slow to Boundless |

- The old wheels have `until: 7`, so characters from rulesets 1–7 replay unchanged.
- The new wheels keep the old slots (`height`, `background`, `iq`, `speed`). Use `slotWheel` and `slotOption` from the engine to read a slot; they pick the wheel for the character's own ruleset. The journey's Study action uses them to reopen the right IQ wheel.
- `odds` on these options only sets effects and reactions. It keeps a thin slice on a long wheel from counting as a rare roll.

## Ruleset 9: every height

`every-height` replaces `stature`. It holds every inch from 3′11″ to 20′0″ (194 options), all equally likely, and every character gets the whole wheel, humans included. `stature` has `until: 8`, so ruleset 8 characters replay unchanged. Because the range is even, about two thirds of new characters are taller than 9 feet.

## Ruleset 10: longer Strength

`might` replaces `strength` (which has `until: 9`, so earlier characters replay unchanged) and keeps its `power` slot. It has 19 equally likely tiers: Weak, Average, Above average, Street, Wall, Building, City, Mountain, Island, Country, Continent, Moon, Planetary, Star, Solar system, Galaxy, Multiversal, Hyperversal and Boundless. Every other wheel gives the same result for the same seed.

## Ruleset 4: Power and Power mastery

**Abilities** are what a character can do. **Power** (Nonexistent to Boundless) is how large their effects are, and **Power mastery** is how well they control them. Both have their own wheel and `magnitude` random stream, change no stats or combat rating, and are not weighted by any other trait. Journey training can raise either one and never lowers it.
