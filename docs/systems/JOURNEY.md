# Life journey

After creation, the character lives a life that the wheels decide. There are no fixed chapters. One recurring wheel asks **What do you do now?**, and every result either changes the character directly or opens more wheels. The journey ends when that wheel lands on **Retire**, or earlier if the character falls in a war or a rivalry. The ending is the legacy card: the artwork beside the updated profile, then everything they achieved, gained and lost.

- Rules: `data/authoring/journey-authoring.mjs`, built into `catalog.journey` by `npm run catalog`.
- Engine: `src/journey/journey.js`. It is pure and has no DOM code.
- Reaction and commentary context: `src/core/life-context.js`.
- Markup: `src/journey/journey-view.js`. Styles: `public/styles/journey.css`.
- Game wiring: `spinJourney()` in `src/app.js`.

## Flow

```
creation complete → What's your title? → What do you do now? ─┬─ simple: Study (IQ wheel), Learn a Power (power wheels), Train, Buy, Rank…
                                       ▲                       ├─ multistage: Find a Treasure → contents → Godly weapon → which weapon
                                       │                       ├─ storyline: Relationship → partner race → event, event, event… → ending
                                       └───────────────────────┤   (also War, Prison, Organization, Quest, Business, Rivalry)
                                                               └─ Retire → legacy card
```

The main wheel has 20 actions:

- Retire, Study, Train, Weapon Enhancement, Get a Weapon, Learn a Power, Invent a Spell, Start a Relationship, Gather Allies, Find a Treasure.
- Go to War, Go to Prison, Create an Organization, Complete a Quest, Start a Business, Rise in Rank, Explore, Buy Something, Hire a Teacher, Face a Rival.

How Retire works:

- Its chance starts at zero.
- It becomes possible after the first deed.
- It gets likelier after 5, 8, 12 and 18 deeds.
- After 40 deeds it is the only option left.

## Reused wheels

A journey wheel with `reuse` spins a creation wheel again:

- **A profile slot** (`iq`, `weapon`, an attribute):
  - The new result replaces the old one, including its stat bonus and tags. Studying can make the character dumber.
  - Training wheels use `floor`, so they only offer results at or above the current one.
- **`@powers`** spins every discipline wheel the character qualifies for, minus powers they already have. The new power is added to their abilities.
- **`@races`** spins every race, for partners and rivals.

## Storylines

A storyline wheel (`story: 'relationship'`) keeps spinning until it lands on an `end` option.

- Each event can set or clear story flags (`story:secret`, `story:letters`).
- Later options require or favour those flags. This is how the arc remembers what happened. For example:
  - *Secret relationship → Someone starts investigating them → Love letters are discovered → The letters are burned.*
  - Discovered letters make an ending less likely until they are dealt with.
- An event that already happened in the storyline is less likely to repeat (×0.35 per repeat).
- `max` caps the number of events; past it, only endings are offered.
- Every storyline has an ending that is always available. `validateJourney` checks this.

## What a result can change

`effects` on an option:

- Stats, including the `wealth` and `renown` meters.
- Tags.
- `gain` and `lose`: powers, weapons, weaknesses, relationships, allies, affiliations and possessions.
- Titles and accomplishments.
- Years passed.
- Awakening a transformation.
- Ending the life (`end: 'retired' | 'fallen'`).

Items stay on the character with where they came from. Lost items are kept and shown under *Lost along the way*.

## Determinism and saves

- A life is stored as its rolls only: `character.journey = {version:1, history:[{wheelId, optionId, …}]}`. Everything else is replayed from them.
- The journey uses its own random stream (`journeyStream(seed)`, splitmix32 over a hashed seed). It never touches the creation streams, so creation results, seeds and old saves are unchanged.
- A saved or imported journey is replayed against the catalog. A tampered record is dropped and the character keeps its creation.
- Characters without a journey (every older save) load as before. **Live their life** starts one.
- The portrait prompt is unchanged without a journey. With one, it adds the title, the signature weapon and recent changes.

## Commentary, reactions, sound and effects

Journey rolls go through the same choreography as creation:

- Wheel pacing, rarity effects, spin audio, meme reactions and commentary.
- The wheel palette is multicolour for journey wheels and blue for storyline events.

Commentary lines for the journey live in `scripts/content/author-commentary.mjs` under *Life journey*.

- They match on `journeyWheel`, `optionId`, `storyPath`, `tone`, `actions` and more.
- They use templates such as `{partner}`, `{rival}`, `{org}`, `{title}`, `{story}`, `{wealthTier}`.
- A line whose template cannot be filled is never chosen.

The player can switch the journey off under *After creation* in the origin settings.

## Tuning numbers (2,000 simulated lives)

| Measure | Value |
|---|---|
| Deeds per life (p10 / p50 / p90 / max) | 5 / 10 / 17 / 25 |
| Rolls per life (p10 / p50 / p90 / max) | 15 / 36 / 60 / 95 |
| Endings | ~96% retired, ~4% fallen |
| Relationship events (median / max) | 4 / 9 |
| Outcomes never rolled | 0 |
| Simulation time per life | ~10 ms |

Check changes with:

- `node --test tests/unit/journey.test.js`
- `validateJourney(catalog)`, which must return `[]`
