# Character record and live commentary

## Character record

The engine state is still the single source of truth. A character is its roll history, and the game replays that history to rebuild everything else, so saves cannot be edited into impossible builds.

The record adds one field: `commentary`. It holds one entry per roll that got a line:

```json
{"roll": 4, "id": "train-master", "text": "Trained by an otherworld master. SEE, I told y'all.", "mood": "hype", "source": "curated", "cutaway": true}
```

- **Sources:** `source` is one of:
  - `curated`: a library line;
  - `ai`: an AI rewrite of a library line;
  - `reaction`: a reaction rule's own caption, used when commentary stayed quiet but a reaction still played.
- **Saving:** the commentary is saved with the active run and the collection, and is included in exports.
- **Restoring and importing:** `sanitizeCommentary` checks every restored or imported entry. Entries must refer to real rolls, there is one per roll, text is cleaned and capped at 200 characters, and unknown moods or sources are replaced with defaults.
- **Timeline:** `characterTimeline(catalog, state)` in [src/core/character-record.js](../../src/core/character-record.js) derives the chronological event history. Each event holds:
  - the roll's wheel and result, with its probability and rarity;
  - combat rating and how much the roll changed it;
  - stat changes;
  - newly gained tags and forms;
  - flags (rare, bad, miss, awakened, recovery, contradiction, synergy and so on);
  - the line that was said.

  Later phases (journey, evolution, legacy screen) build on this timeline.

## How a line is chosen

[src/commentary/commentary.js](../../src/commentary/commentary.js) is pure: it has no DOM, no storage and no gameplay randomness. For each roll:

1. **Context.** It starts from the reaction context in `build-context.js`: rarity, streaks, contradictions, combat change, synergies, tags, previous results and so on. On top of that it adds:
   - the top and bottom stats and the gap between them;
   - rolls since the last line, and the current run of consecutive lines;
   - option ID, wheel name, and whether this is the first roll.
2. **Candidates.** These are lines whose rule matches and that were not already said for this character. Lines never repeat within a run.
3. **Speak or stay quiet.** "Often", the reference setting, is based on the video, where about 65% of rolls get a reaction:

   | Situation | Chance of a line |
   | --- | --- |
   | A candidate line has priority 90 or more (singularity, mythic odds, a third rare roll in a row, a raid-boss combat rating) | Always |
   | The current run of lines has reached the limit (3 in a row) | None: a breather |
   | The best candidate has priority 70–89 (notable rolls) | Base + 35% |
   | Otherwise | Base + ramp × rolls since the last line |
   | The result is awful (verdict −2) | Always |
   | Chosen (pinned) origins | None |
   | Frequency is **Every roll** (the default) | 100% on every rolled choice. 25 low-priority generic lines (marked `generic`, priority 5) fill in for ordinary rolls and may repeat within a run |

   In a simulation of 300 characters, "often" spoke on 63% of rolls, "sometimes" on 40% and "rarely" on 22%, with no repeats.
4. **Which line.** Lines within 15 priority points of the best candidate compete. More specific lines weigh more. Repeating the previous line's mood weighs ×0.4, and a line used in another character recently (the last 120, kept per browser) is skipped while a fresh one is close enough in priority. Generic lines weigh ×0.25.
5. **Randomness.** The engine uses its own random stream, seeded from the character ID and the roll. Commentary is therefore stable on replay and can never shift a gameplay result.

## Where lines appear

The result is decided before the wheel moves, so the line is chosen, and an AI rewrite requested, during the spin. After landing:

- **A reaction rule also fired:** a line with priority 40 or more (or an AI line) replaces the reaction's generic caption. At 80 or more it also replaces a caption written for that piece of media.
- **Only commentary spoke:** `ReactionPlayer.commentaryEvent` picks media from the line's mood categories. It prefers fitting, non-cinematic assets, avoids media shown recently, and plays it as a cutaway at the reference 2.4 s.
- **Reactions are off:** the line appears under the result, above the wheel, without moving the layout.
- **Every line said** also appears in Roll history.

## Library

The lines live in [public/commentary/lines.json](../../public/commentary/lines.json). They are generated from [scripts/content/author-commentary.mjs](../../scripts/content/author-commentary.mjs) (run `node scripts/content/author-commentary.mjs`), and the build validates them.

Each line has:
- `id`;
- `text`: up to 140 characters, with templates `{result} {race} {wheel} {chance} {combat} {previous} {topStat} {lowStat} {streak} {badStreak} {callback} {rolls}`;
- `mood`;
- `priority` (0–100);
- an optional `weight`;
- a `when` rule.

Rules use the same language as reactions (`all`/`any`/`not`; operators `eq`, `gt`, `gte`, `lt`, `lte`, `in`, `includes`, `intersects`).

Priority guide:

| Priority | Meaning |
| --- | --- |
| 90 or more | Always called out |
| 70–89 | Notable |
| 40–69 | A specific situation |
| Under 40 | Filler |

`moods` maps each mood to reaction categories, in order of preference, for cutaway media. `frequency` holds the base, ramp and `maxRun` for each setting.

The library has 655 lines. Most are insults for bad results in [scripts/content/roast-lines.mjs](../../scripts/content/roast-lines.mjs), such as "Damn bro, really… you're 3′11″? You're cooked.": specific awful results 90, any awful result 80, specific bad results 72, any bad result 58. They follow the [verdict](REACTIONS.md#good-bad-and-rare-are-separate), not rarity, and praise needs a good result. Other lines include the brief's "Bro should have been a warrior." (high skill with low power, on a training-type wheel) and "We might have accidentally created the final boss." (combat 80 or more with a dark lineage or power). Some lines target situations today's creation rarely or never reaches, such as combat above 80; the journey phases make those reachable.

## Settings and optional AI lines

Settings are in Reaction studio:

- **Commentary:** Often (reference), Sometimes, Rarely or Off.
- **Freshly written commentary:** shown only when the local server has `OPENAI_API_KEY`; otherwise the option is hidden.

How AI lines work:

1. During the spin the browser sends `POST /api/commentary` with the selections, the roll history and the curated line.
2. The server accepts the request only from localhost and the same origin. It replays the rolls to validate them and to rebuild the facts.
3. It sends OpenAI only game data: universe, race, latest result and its odds, stats, the last six results and streaks. The character's name and any other fields are never sent.
4. It enforces a 1-second cooldown and checks the reply: one line, at most 140 characters, no links or markup.
5. If no line arrives within 0.6 s of landing, the curated line is used.

The model is `OPENAI_TEXT_MODEL`, default `gpt-5-mini`, called with minimal reasoning effort.
