# FATEBOUND reaction library

Open **Reactions on > Reaction studio**. There are **274 reaction choices in 15 categories**. 70 are built from the 11 distinct images supplied in chat and three credited Wikimedia photographs; the rest use still frames and sounds from the supplied `FATEBOUND-Reaction-Mega-Pack` (see [Mega pack](#mega-pack)). The original 70 include **24 event-specific image/caption variants** for bad streaks, failed awakenings, no additional powers, recovery, synergies, rare streaks and journey endings. These reuse existing images; they are not 24 new image files. Sound starts off; Escape or **Skip reaction** ends any edit immediately. Reduced motion always uses still posters and disables camera movement, shake and Canvas effects.

The original images remain deliberately varied: compressed screenshots, human reactions, animals and NBA photography. The supplied crying-face duplicate is deduplicated. Six standalone images retain their original bytes; five collage panels are cropped without retouching. These contribute 27 category-specific choices. Source records and hashes are in public/reactions/user/provenance.json.

## Developer lab

Inside Reaction studio, expand **Developer lab**. Select a category, individual asset, caption variation, animation preset, sound and rarity palette. A caption override accepts the same placeholders as the manifest. **Play this edit** bypasses rules and cooldowns. **Test sound** explicitly auditions any sound even while gameplay is muted; Stop sound, closing the studio or hiding the tab ends it. Normal preview cycles the category's media.

**Test the director** accepts editable context JSON. Use current build loads the latest earned result and live cooldown memory. Reset sample supplies clearly illustrative values. Evaluate rules lists every rule in priority order, its match or rejection reason, each asset's eligibility, weight and fresh caption count. Play matched reaction previews the winner. Previews and evaluations never change character state, gameplay RNG, aura or actual playback history.

Mastermind reactions use earned skill/control or actual ability/form synergies. Reactions describe recorded character events; they do not invent battle-simulator outcomes. Journey context supplies actual wealth changes, elapsed years and endings.

## Add media without engine changes

For browser-local media, expand **Add your own meme**. Supply an image, clip or audio file, category, caption, visual treatment and source credit. GIF, video and audio imports require a still PNG/JPG/WebP poster. Files are limited to 20 MB each and saved in IndexedDB. Keep originals: browser storage is local, removable and not synchronized. Embedded video audio stays muted; an associated audio file follows the sound preference.

For permanent library entries, copy files into public/reactions/custom/ and append an asset to a category in public/reactions/manifest.json (version 2). Reload to preview. npm run build validates definitions and every referenced file. New categories with at least two assets and a rule are supported entirely through the manifest.

For variants of the supplied images, edit `data/reaction-scenarios.json` and run `node scripts/reactions/merge-user-reactions.mjs`. Each scenario names an existing `image`, `category`, contextual `when`, optional `priority` and captions. The generator preserves original image bytes/provenance and assigns the same media family as the original variant. Its six extra rules cover no additional powers, awakening payoff, earned upgrades, journey paydays, retirement and falling. `data/user-reactions.json` remains the source for the original supplied-image assignments.

```json
{
  "id": "saiyan-disbelief",
  "category": "disbelief",
  "family": "my-shocked-commentator",
  "src": "/public/reactions/custom/disbelief.mp4",
  "mediaType": "video",
  "poster": "/public/reactions/custom/disbelief.png",
  "sound": "/public/reactions/custom/sting.mp3",
  "tags": ["rare", "unexpectedStory"],
  "weight": 3,
  "cooldown": 8,
  "durationMs": 6000,
  "preset": "bass-impact",
  "wheelCategories": ["ability", "awakening"],
  "raceConditions": {"bloodlines": ["saiyan"]},
  "conditions": {"metric": "combat", "op": "gte", "value": 65},
  "style": "fried",
  "alt": "A shocked commentator",
  "captions": ["WHO THE FUCK ROLLED {result}", "{race}. the allegations continue."],
  "license": {"name": "User-created", "author": "Your name", "source": "My original recording"}
}
```

Media types are image (PNG, JPG, WebP), gif, video (MP4, WebM), and audio (WAV, MP3, Ogg, M4A, AAC, FLAC; codec support depends on the browser). Audio reactions show their still poster. All paths must remain under /public/reactions/; remote paths and traversal are rejected. Imported blobs are created internally. Still posters must not themselves animate.

Weight is positive and relative within the eligible pool. Cooldown is an integer number of intervening spins, independent of durationMs (800-8000 milliseconds). Media families share a minimum five-spin cooldown even across different encodings/categories. An entry with enabled: false is excluded. Context tags require at least one match; an empty array accepts any context. wheelCategories accepts actual wheel IDs, semantic categories (universe, identity, convergence, aptitude, training, catalyst, equipment, ability, awakening), or ["*"]. Optional raceConditions supports races, bloodlines (any match) and excludeRaces. All supplied restrictions must pass. Conditions support the same predicate language as rules.

Visual treatments: raw, deadpan, fried, agenda, manga, cinematic. The preset controls animation independently. Caption text is literal, never HTML. Placeholders: {result}, {chance}, {streak}, {badStreak}, {combat}, {misses}, {gap}, {rolls}, {race}, {bloodline}, {aura}, {auraDelta}, {previous}, {callback}, {synergy}, {title}, {years}, {deed}, {wealthGain}, {renownGain}. Callback recalls the latest actually played comedic moment in this character, falling back to a real earlier setback.

## Good, bad and rare are separate

[src/core/roll-verdict.js](../../src/core/roll-verdict.js) says what a result means for the character: −2 awful, −1 bad, 0 neutral, 1 good, 2 great. **Rarity is never an input.** A 1% roll can be useless and a common one can be great; rarity only makes a reaction louder once the verdict is known. For example, heights under 4′7″ are awful, under 5′4″ bad, under 6′0″ neutral, under 10′0″ good and taller ones great. The verdict is read-only and never affects odds or stats.

Each category lists the `tones` (`good`, `neutral`, `bad`) it suits, so a celebration cannot play on a bad roll or a fumble on a good one. Change what counts as good or bad in `VERDICTS`; an unlisted option is neutral.

## Rule engine and memory

src/core/build-context.js reconstructs every earned result through the existing character engine, using actual eligible-pool probabilities. It derives current and previous power, lucky/unlucky streaks, identity and inherited bloodline tags, previous outcomes, gaps between attributes, ability/form tag synergies, story tags, setbacks and recoveries. Foreign energy affinities never become biological ancestry.

src/reactions/reactions.js evaluates category rules plus the manifest's additional rules, sorts them by priority (ID breaks ties), and selects the first with eligible media. Within that category, optional asset `priority` (0–100, default 0) prefers matching specific variants. Weighted choice then runs within the highest eligible priority. A cooling or condition-mismatched variant cannot suppress a fresh generic fallback. The inspector explains this as “More specific reaction available.” Media family and caption cooldowns still apply across all variants.

Selection uses a private reaction random stream and never advances wheel RNG. Curated commentary does not overwrite a condition-specific reaction caption; an explicitly enabled AI rewrite can still replace it. Commentary's relaxed tag fallback continues to enforce wheel, race and build conditions. Reaction code cannot modify combat power, rarity, aura or the saved character.

| Category | Context |
| --- | --- |
| Absolute disbelief | Good random result at <=0.1%, or an unexpected authored story/crossover event |
| Great rolls | Great result at any odds, or a good one at <=8% |
| Solid rolls | Good result |
| Rare, but so what | Result at <=8% that is neither good nor bad |
| Fatal flaws | Bad result on a weakness, flaw, fear, curse or other limitation wheel |
| Terrible rolls / generational fumble | Any bad or awful result, missed awakening, lowest combat bonus in a meaningful pool, three bad rolls, wasted powerful origin, or power collapse |
| Unexpected comebacks | Awakening or 12-point recovery after a setback; prior comedic playback earns a higher-priority callback |
| Overpowered characters | Crossing 80 combat |
| Contradictory attributes / absurdity | Crossing a 40-point power/control or potential/skill gap; unexpected crossover |
| Embarrassing outcomes / negative aura | Repeated/high-power missed awakening, aura loss, or missed Saiyan awakening |
| Aura farming | High-will milestone or a substantial aura gain on a powerful build |
| Consecutive rare rolls | At least two consecutive good random results at <=8% |
| Completely broken builds | 90+ combat and multiple active form families, newly crossing a threshold |
| Mastermind | New earned synergy, or skill >=85 and control >=75 with a meaningful power gain |
| Overconfidence | Power >=75 with durability <=35, on a power gain or setback |

Rules support all, any, not; comparisons eq, gt, gte, lt, lte; and includes, intersects, in for tags, lineage, wheel, rarity and history. Supported metric names are exported as METRICS in src/reactions/reactions.js. Categories define their baseline when, priority and cooldown. Additional manifest.rules entries define id, category, priority and when, allowing several rules to choose one category.

Only one reaction plays per spin. Pinned choices never trigger reactions or extend lucky streaks. Ordinary reactions require three-spin spacing and obey category cooldowns; priority 90+ rules may bypass those two limits, but never asset/family cooldowns or caption memory. If all matching pools are exhausted, gameplay continues without a reaction. The last eight played caption templates/rendered captions cannot repeat. Recent playback records and the latest family use are stored separately in fatebound.reaction-history.v2; previews never enter that history. Full-build replay remains available as a pure deterministic testing utility.

## Aura and rarity

Aura is a separate, descriptive narrative score calculated from earned results before reaction selection. It has no effect on stats, eligibility, combat rating, rarity or odds. Pinned choices contribute zero. Otherwise the base change is: missed awakening or awful roll -1500; other bad roll -1000; awakened form +2500; good result at probability <=0.1% +10000, <=1% +2500, <=8% +500, otherwise zero. A rare neutral result earns nothing. Add 100 times the combat-point change (bounded to +/-2000) and +2000 for a recovery. These rules are in auraChange in src/core/build-context.js; changing or disabling all reaction assets leaves them unchanged.

Rarity palettes use current eligible-pool odds: common >8%, rare <=8%, legendary <=1%, mythic <=0.1%. Rarity and strength remain separate. Extremely rare good rolls force a cinematic transition; rare misses and rare neutral results receive no automatic celebration.

## Presentation presets

| Preset ID | Presentation |
| --- | --- |
| meme-cutaway | Abrupt crop cut into real meme media |
| dramatic-zoom | Held camera push followed by a harder zoom |
| freeze-frame | Still poster with a delayed caption cut |
| grayscale-disappointment | Desaturation, dimming and slow camera retreat |
| awkward-silence | Static, smaller image held in empty space; no sound |
| bass-impact | Impact zoom with +10 dB low shelf at 160 Hz and a compressor when sound is enabled |
| screen-shake | Three short bounded camera shakes |
| animated-lightning | Branching energy around the supplied silhouette and glowing eyes |
| golden-shockwave | Gold pressure rings expand around the silhouette |
| cosmic-explosion | Radial energy lines, an expanding ring and stronger camera push |
| reality-distortion | Moving shear and displaced silhouette echoes |

Standard reactions now stay visible for 6 seconds. Cinematic effects cut in after a 2-second meme hold and last at least 8 seconds overall. Skip and Escape still end playback immediately. No strobe flashes. Rarity selects the aura color; the golden shockwave deliberately stays gold. Reduced motion shows the poster with no animated effects. Manual lab captions remain visible through the cinematic sequence. All sound obeys mute/volume except explicit Test sound auditions.

Missing clips fall back to their poster; missing images end the reaction; blocked sound never stalls the wheel. Skip, timeout, navigation and tab hiding release media, audio and Canvas animation. Auto-forge waits for playback, and character progress is saved first. Invalid libraries leave normal forging available.

## Mega pack

[data/mega-reactions.json](../../data/mega-reactions.json) places each supplied file in one or more categories, with its captions, start time and sound; files left out are listed with the reason under `skipped`. `node scripts/reactions/import-mega-pack.mjs` rebuilds the manifest entries; add `--media` to also recopy media, stills and loudness from the original folder. Run it **after** `merge-user-reactions.mjs`, which rewrites the manifest.

- **Photos only.** Every bundled reaction is a still image. Each clip or GIF in the pack is shown as one frame (from `start`), with a sound effect from the pack; `gain` evens out loudness. `--media` deletes the copied clips and GIFs once their stills are drawn, and the importer turns any older animated entry into its poster.
- The pack's own notes say third-party rights are unverified and not cleared for public redistribution. Sources are in `public/reactions/mega/provenance.json`.

## Credits

| Media | Creator / source | Rights and changes |
| --- | --- | --- |
| `memes/cat-stare.jpg` | Rosendahl, [Cat with staring eyes](https://commons.wikimedia.org/wiki/File:Cat_with_staring_eyes.jpg) | Public domain; Wikimedia 500px preview. |
| `memes/dog-side-eye.jpg` | Lee Riley, [Poodle eating Blue Bell ice cream](https://commons.wikimedia.org/wiki/File:Poodle_eating_Blue_Bell_ice_cream.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); Wikimedia 250px preview. |
| `memes/lebron.jpg` | Keith Allison, [LeBron James](https://commons.wikimedia.org/wiki/File:LeBron_James_(15849043985).jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/); Wikimedia 500px preview. |
| `user/*.png` | User-uploaded reaction images and five extracted collage panels | Supplied for this project; third-party rights unverified. Six originals are byte-preserved. No identities or creator credits inferred from faces. Source hashes and crop coordinates are recorded in `user/provenance.json`. |
| `public/reactions/*.wav` | Original synthesized FATEBOUND stings | No samples or third-party music. |
| `memes/aura-silhouette.png` | Alpha matte cut from a supplied video frame | User-supplied, third-party rights unverified. Only the black silhouette is kept: the background, overlaid text and platform marks are removed. |
| Cinematic lightning, energy rings and glowing eyes | Original Canvas effects in `src/reactions/reaction-aura.js` | Code-authored animation around the supplied silhouette; no generated expression illustrations. |

Dog and LeBron captions and visual treatments are offered under their respective source CC BY-SA licenses. This applies to those creative adaptations, not to unrelated engine code. Credits do not imply the photographers, players, creators or NBA endorse FATEBOUND. See `public/reactions/memes/provenance.json` and each manifest entry for source records.


The frames in the supplied ZIP carried TikTok marks and have been removed from the game. The ZIP and `design/reaction-packs/reference-media/` are no longer tracked by git.

## Rebuilding the bundled pack

`data/reaction-rules.json` contains the bundled rule priorities and presentation defaults. After editing it, run `node scripts/reactions/configure-reactions.mjs` to apply those definitions to the current manifest while retaining existing media entries. Explicit asset settings stay intact. The full asset builder and user-pack merge also apply the version 2 configuration automatically. For custom permanent entries, editing the shipped manifest directly is sufficient; neither rebuilding media nor changing engine code is required.

`node scripts/reactions/build-reaction-assets.mjs` uses the extracted ZIP in `design/reaction-packs/`, the three cached licensed photographs and the additions in `data/user-reactions.json`. `node scripts/reactions/extract-reaction-silhouette.mjs` rebuilds the silhouette matte. `node scripts/reactions/extract-user-reactions.mjs` re-extracts the five collage panels; `node scripts/reactions/merge-user-reactions.mjs` registers the user pack without duplicating existing entries. Extraction needs the existing Playwright development dependency and Edge. These scripts make no network or image-generation calls. The pack builder **overwrites the bundled manifest** while retaining the declared user pack; preserve other permanent custom entries before running it. Normal `npm run build` does not regenerate assets. The source ZIP and uploaded originals remain untouched.
