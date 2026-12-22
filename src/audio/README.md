# FATEBOUND audio

Context-aware sound for wheel spins. It is built on the Web Audio API and has no dependencies.

Audio only listens to the game. It never imports the game's RNG and never changes timing, outcomes or probabilities. A test checks that seeded runs give identical results whether sound is muted or fully on.

## Files

| File | What it does |
|---|---|
| `public/audio/registry.json` | Every sound: its asset data plus a list of source files. |
| `public/audio/director.json` | Layer volumes and voice limits, automatic ducking, spin settings, and outcome profiles. |
| `public/audio/source/*.mp3` | Your supplied clips, unmodified. They were moved here from `src/fatebound_audio/`. |
| `src/audio/registry.js` | Loads and validates both JSON files; defines rarities, layers and events. |
| `src/audio/engine.js` | Picks sounds and plays them: voice limits, priorities, cooldowns, anti-repetition, Easter eggs, loudness gain, hit syncing, lazy loading. |
| `src/audio/director.js` | Turns one spin into a timed plan, using the same context as the reaction engine. |
| `src/audio/mixer.js` | One channel per layer, envelope ducking, sudden silence, master limiter, instant mute. |
| `src/audio/buffers.js` | Decoded-buffer cache: preloads common files, lazy-loads the rest, evicts least-recently-used. |
| `src/audio/synth.js` | Procedural recipes for the layers your clips don't cover yet. |
| `src/audio/settings-ui.js` | The volume sliders in the game's settings dialog and the header mute button. |
| `scripts/measure/audio-loudness.mjs` | Measures every sound's loudness and writes it into the registry. |
| `public/labs/audio-lab.html` + `src/labs/audio-lab.js` | Developer playground. It returns 404 in production and is left out of builds. |

## How a spin sounds

The game decides the outcome before the wheel animates. The director reads that result; the first animation frame starts anticipation, and completion of the final wheel paint triggers the landing cues:

1. **Spin start.**
   - The wheel whir loops, its speed following the spin's easing.
   - If the wheel has a Rare or rarer segment, a rarity drone plays, tuned to the rarest one.
   - The music bed opens up.
2. **Every segment boundary.** The pointer plays a tick, at most once every 28 ms.
3. **Profile steps.** The director picks the first profile whose rule matches, in priority order, and schedules its steps relative to landing:
   - Negative times happen before the stop. These are used for ducking the music ahead of very rare results.
   - A `sync: "hit"` step uses the estimated stop for its build-up only. Playback is cut at that estimate so an embedded impact cannot arrive early. A clip's remaining hit/tail resumes when the wheel actually stops; synth build-ups hand off to the profile's separate impact.
   - Steps at zero and later are scheduled from the **actual rendered stop**, not a timer prediction. The whir also stops at this point. Reduced-motion spins use the same completion signal without a spinning countdown.
4. **The visual burst and impact** are dispatched together after the final wheel paint. Planned cues preload during the spin. A cold landing selects an available sound/synth instead of waiting for a file; cues arriving more than 150 ms late are dropped. Browser/device output latency remains outside this scheduling guarantee.
5. **Cancellation** aborts pending file loads as playback requests, clears delayed cues, stops the previous plan's voices, and releases ducking before another spin or on tab hide. The decoded files may remain cached.

`audio.stats.last` exposes `estimatedLandingAt` and `landedAt` on the AudioContext clock. The browser regression deliberately blocks the main thread across the estimated stop and verifies that impact dispatch waits for the rendered landing. These timestamps measure scheduling, not microphone-measured speaker latency.

## Context, not just rarity

Profile rules use the same metrics as the reaction engine (`src/core/build-context.js`), such as `bad`, `rare`, `badStreak`, `combatGain`, `recovery`, `newContradiction`, `unexpectedStory` and `pinned`. The director adds three more:

- `rarityIndex`: the landed segment's tier, 0 (common) to 9 (boundless).
- `wheelRarityIndex`: the tier of the rarest segment on the wheel.
- `nearMiss`: 1 when the segment the pointer just passed, or just fell short of, is Legendary or rarer and at least 3 tiers above the result.

Profiles in priority order:

| Profile | When | What you hear |
|---|---|---|
| `egg-overreaction` | 0.5% of ordinary good rolls | Full cosmic build-up and airhorn for nothing. |
| `cursed-rare-fakeout` | rare and bad, 50% chance | A riser hits, then a record scratch, sudden silence and a sad trombone. |
| `cursed-rare` | rare and bad | Scratch, silence, disappointment. Never a celebration. |
| `comedy-meltdown` | 4+ bad rolls in a row | Silence, a heartbeat, a slowed groan, then crickets. |
| `comedy-silence` | 3rd bad roll in a row | Scratch, a 1-second silence, then a delayed reaction. |
| `comedy-awkward` | 2nd bad roll in a row | Soft thud, crickets, then a sad trombone. |
| `flop` | bad roll | Thud, then a sad trombone. |
| `cosmic-reveal` | Outerversal or Boundless | Background cut to 4% 1.1 s early, your clip's build-up and boom synced to the stop, power release. |
| `mythic-reveal` | Mythic to Multiversal | Ducked build-up, boom and release. |
| `near-miss` | pointer just passed something far rarer | Heartbeat, thud, quieter groan. |
| `legendary` | Legendary | Riser into a boom, then hype. |
| `big-upgrade` | combat +8 or a comeback | Boom and ring, then hype. |
| `rare` | Rare or Epic | Impact and ring, then a swell. |
| `contradiction` | a new power/control contradiction | Impact, then crickets. |
| `default` | anything else | A small impact. |

A step can set a `mood`, and steps on bad rolls default to a negative mood, so a flop never picks a positive sound.

## Layers

| Layer | Default volume | Max voices |
|---|---|---|
| wheel | 60% | 1 |
| pointer | 70% | 3 |
| energy | 70% | 3 |
| impact | 85% | 3 |
| meme | 80% | 2 |
| anime | 80% | 2 |
| music | 35% | 1 |

- **Ducking:** impact, meme and anime sounds automatically duck music, energy and wheel while they play (`director.json` → `ducking`). Overlapping ducks combine by taking the lowest level, so layers stay clear of each other.
- **Limiter:** a master limiter stops stacked layers from clipping.
- **Voice limits:** when a layer is full, a new sound replaces its lowest-priority voice. If every voice outranks it, the new sound is dropped instead.

## Registry fields

```jsonc
{
  "id": "clip-boom",               // unique, kebab-case
  "label": "Boom",
  "layer": "impact",               // wheel | pointer | energy | impact | meme | anime | music
  "source": {"id": "reference-01", "start": 3.634, "end": 3.986},  // a region of a file in "sources"…
  "synth": {"recipe": "subdrop", "params": {}},                    // …or a procedural recipe (exactly one)
  "events": ["impact.big"],        // what the director can ask this sound for
  "rarity": ["common", "boundless"],  // minimum and maximum landed rarity
  "sentiment": "neutral",          // positive | negative | neutral | comedic
  "weight": 3,                     // relative selection weight
  "volume": 1,                     // applied after loudness normalisation
  "delay": 0,                      // seconds
  "cooldown": 0,                   // seconds before this sound can play again
  "priority": 70,                  // 0–100, used for voice stealing
  "duration": 0.352,               // seconds
  "hit": 0,                        // optional: seconds into the sound where the impact is
  "loudness": -2.4,                // written by scripts/measure/audio-loudness.mjs
  "license": {},                   // per asset, or inherited from its source
  // optional: "rate", "reverse", "repeat", "loop", "preload", "notes",
  //           "when": {rule}, "easterEgg": {"chance": 0.01}
}
```

Each source file carries `preload` and `license` once for all the sounds cut from it. Preloaded files load on the first click or keypress. Other files load the first time one of their sounds is picked, and that pick waits for the file when there is time before its cue.

## Adding sounds

1. Put the file in `public/audio/source/` and add it to `sources`, with `preload` and `license`.
2. Add one asset per usable region. Give it events, a rarity range, sentiment, weight, cooldown and priority.
3. Run `node scripts/measure/audio-loudness.mjs`. Every sound is then played at the −20 LUFS target, adjusted by at most ±18 dB.
4. Check it in the playground and run `node --test tests/unit/audio.test.js`.

The engine and director need no code changes. A new event only needs a profile step in `director.json` that asks for it. Validation fails if a step asks for an event that no sound answers.

## Your clips

I couldn't listen to the clips, so these descriptions come from spectrograms; please correct the labels. All three end with the same ~1.25 s sound: a low boom (0.35 s), then a ring with a tone near 550 Hz. Their correlation is 0.99 or higher.

| Clip | Length | Contents | Used as |
|---|---|---|---|
| 01 | 7.6 s | 2.7 s dense low rumble, a 46 ms hard cut, then the boom and ring | `clip-rumble-a`, `clip-boom`, `clip-ring`, `clip-boom-ring`, `clip-full-01` |
| 02 | 12.3 s | four tonal swells (rising, then gliding down; possibly a voice), then the boom and ring | `clip-swell-a`–`d`, `clip-swell-deflated`, `clip-swell-to-boom` |
| 03 | 6.1 s | 1.9 s bright-to-low rumble, then the boom and ring | `clip-rumble-b`, `clip-full-03` |

All three end with about 2.9 s of silence, which is never played. The rights are unverified and recorded as such in the registry.

## Settings, autoplay and performance

- **Autoplay:** the audio context is created on the first gesture, so nothing plays before it.
- **Settings:** stored in `fatebound.audio.v1`: mute, master, and per-layer volumes.
- **Mute:** the header Sound button or the M key. Mute also silences the reaction player's clips.
- **Hidden tabs:** audio suspends, so it makes no sound and uses no CPU.
- **Music bed:** only exists while it can be heard.
- **Memory:** about 9.5 MB of decoded audio with all three clips loaded, against a 48 MB budget.
