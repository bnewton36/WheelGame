# Spinner pacing: reference video analysis

The reference is a 4:10 vertical video (250.5 s, 30 fps, 512×768). It contains 37 wheel spins, 24 meme cutaways, two lore inserts, one rolling-number counter and a final character card. It was measured frame by frame with `scripts/measure/pacing-measure.mjs`, which decodes the video in Edge.

## How it was measured

Each of the 7,515 frames is sampled on three rings around the hub (0.55, 0.70 and 0.85 of the wheel radius, at 720 angular bins). The rotation between two frames is the circular shift that best aligns the two rings (least squared RGB error).

**Limitation: aliasing at the start of a spin.** Above 180° per frame a forward shift reads as a backward one. This affects the first two or three frames of a spin, so the peak was reconstructed from spins whose first frames are unambiguous:
- the age wheel, which has a unique black segment (29.7 s);
- the background wheel, which has one large segment (59.5 s);
- the power-count wheel (122.1 s);
- the title wheel (156.5 s).

Everything after the first frame under 100°/frame is a direct median over 35 spins.

## Measured timeline

| Interval | Reference |
| --- | --- |
| Spin, first motion to standstill | 2.80 s median (2.53–2.93); 2.87 s including creep under 0.5°/frame |
| Acceleration | None visible: peak speed within 1–2 frames |
| Peak angular speed | ≈7,500°/s (~21 revolutions per second, motion-blurred) |
| Total rotation | ≈2,000° (5–6 turns) |
| Half of the rotation done | ≈0.25 s |
| Decay | Fast for ~0.3 s, then exponential (half-life ≈0.4 s), then a slow creep to rest |
| Standstill → losing segments dim | 0.40 s median (0.30–0.67). The winner keeps full colour. |
| Spotlight hold, before a cutaway | 1.0 s, then a 0.3 s fade of the wheel |
| Stop → next spin, no cutaway | 1.83 s: 0.40 s delay, ~1.2 s spotlight, then a hard cut. The new wheel shows "???" for ~0.2 s. |
| Meme cutaway | 0.3 s fade-in, 1.8 s hold, 0.3 s fade-out (≈2.4 s) |
| Stop → next spin, with a cutaway | 3.9 s median (3.3–4.4) |
| Live readout | The text under the question shows the segment at the pointer while spinning and is "???" before the spin. |

The median deceleration in degrees per 30 fps frame, starting from the first frame under 100°/frame, was:

```
90 77 68.5 62.5 56 51 46 42.5 39 36 33 31 28.5 26.5 25 23.5 22 20.5 19.5 18 17 16 15 14.5 13.5 13 12 11.5 11 10.5 10 9.5 9 8.5 8 7.5 7 7 6.5 6 6 5.5 5 5 5 4.5 4.5 4 4 3.5 3.5 3 3 3 2.5 … 1 0.5 0
```

## The curve in the game

[src/wheel/spin-pacing.js](../../src/wheel/spin-pacing.js) fits the measurements as

```
v(t) = (1 − e^(−t/0.02)) · (0.75 e^(−6t) + 0.25 e^(−1.5t)) · (1 − (t/2.87)^6)
```

- **How it's evaluated:** the curve is integrated once into a 1,024-entry progress table. Each animation frame looks up its elapsed time in that table, so the motion is identical at any frame rate.
- **How close it is:** against the measured median the per-frame error is 3.4% (median) and 10.3% (worst), checked in `tests/unit/pacing.test.js`.
- **Total rotation:** 5 whole turns, plus the 0–1 turn needed to align the outcome. That averages the measured 5.6 turns.
- **Resting point:** the wheel stops at a random point within ±35% of the winning segment's centre, instead of always dead centre. The random value comes from `Math.random`, never from gameplay randomness, and the outcome has already been decided by the engine before the wheel moves.

Choreography in [src/app.js](../../src/app.js), with reactions on:

1. The readout shows "???" for 0.2 s.
2. The wheel spins for 2.87 s while the readout tracks the pointer.
3. The wheel lands; the readout shows the result and its odds.
4. After 0.4 s the losing segments dim and the winner is outlined.
5. Then one of two things happens:
   - **A cutaway is chosen:** the spotlight holds for 1.0 s, the wheel fades for 0.3 s, and the meme plays for 2.4 s with built-in stills.
   - **No cutaway:** the spotlight holds for 1.23 s, then the next wheel.

A live auto-forge run measured:
- spin: 2.84 s;
- stop → next spin: 1.87 s;
- stop → cutaway: 1.73 s;
- cutaway: 2.42 s;
- stop → next spin through a cutaway: 4.36 s.

Cinematic rare reveals and imported custom reactions keep their own lengths. Reduced motion skips the spin and the waits.

## Opening

The first spin of each new character plays "Let's see your life" (src/ui/opening.js), 3.3 s at reference pacing and never under half that. It runs before the first roll, so the spin timeline is unchanged and the seeded result cannot be affected. The giant wheel uses the real wheel's slices, rotation and position, so it lands exactly on it. Click, Escape or Skip ends it. Reduced motion shows a still title for 1.4 s. Reaction settings → **Play the opening for each new character** turns it off.

## Wheel change

When a new wheel replaces the last one, its name appears enlarged in the colour of its phase, then settles over 1 s while an underline draws and a ring leaves the rim. This overlaps the 0.2 s "???" and the blur of the first turns, so it adds no time to the measured timeline. Starting a spin re-renders the forge; `wheelChange` in src/app.js passes the elapsed time so the entrance resumes instead of restarting. Reduced motion keeps only the coloured underline.

## Settings

- **Game setting:** Reaction settings → **Spin pacing**:
  - Reference: 2.9 s
  - Brisk: ×0.65
  - Quick: ×0.35

  The choice is saved per browser.
- **Developer override:** `?spinScale=0.1–3` in the URL. It is not saved.
- **Localhost:** `window.fateboundPacing` exposes `get()` (the current timeline), `set(scale)` and `wheel()` (a read-only rotation and spotlight probe, used by `tests/e2e/pacing.spec.js`).
- **Audio:** the whir sound follows the same speed curve.

## The rest of the reference (specification for phases 2–7)

These observations describe the structure the later phases follow. All times are from the video.

- **Format.** One full-screen question per wheel ("What's your strength?"), with the live result line under it. Wheels are coloured by category: blue for identity, purple for status and role, red for strength, yellow for speed, cyan for IQ, green for mastery, and multicolour for race and kingdom.
- **Weighting is visible.** "You were a Nobody" and "No weakness" occupy most of their wheels. Some wheels have hundreds of segments (background, personality, power, title), while others have 4–14.
- **Conditional chains.** Race Ghoul (8 s) → "What type of ghoul?" → "Whats your Kagune type?". Kingdom → a lore insert: a map zoom (23.7–26.5 s), then a kingdom card with good and bad points (28 s).
- **Two-stage numbers.** The age band "Adult (21–40)" is followed by a rolling number that slows down and settles (34–39 s: 40, 27, 24 … 23). Height is a wheel of exact values.
- **Carried modifiers.** A meme can award bonuses, for example "Tf?? +1 IQ +2 Wealth" after rolling Royal Advisor, or "+1 strength +1 durability +1 fighting skills" after rolling Hunter. Later wheels show the bonus in the hub ("+1", "+2"). The landed tier then moves up by that amount:
  - Island Level +1 → "Country lvl";
  - Moon +1 → Planetary;
  - Comfortable +2 → Affluent.

  The wheel's own odds are unchanged.
- **Commentary.** Memes appear after about 65% of rolls, captioned in white bold text in the centre and specific to context:
  - "Bro should have been a warrior": a Nobody background with strong fighting;
  - "Now ik why u a royal advisor": high IQ;
  - "Hollup it matches wur kingdom": the Flame Emperor title from Drakemor;
  - "Makes sense. U a ghoul.": relationship race;
  - "SEE I JUST TOLD YALL": the comment's claim being confirmed.
- **Journey loop (150–238 s).** "What do you do now?" has about 20 outcomes, among them Create an Organization, Study, Train, Learn a Power, Invent Something, Start a Relationship, Go to Prison, Complete a Quest, Find a Treasure, Join an Organization and Retire. Outcomes branch:
  - **Study** re-rolls IQ (Super Genius → Omniscient).
  - **Learn a Power** rolls the power wheel again.
  - **Start a Relationship** rolls the partner's race, then a chain of relationship events: Secret Relationship → Family Opposition → One Partner Gets Betrayed → Someone Starts Investigating → The Investigator Disappears → Love Letters Discovered → The Fairy's Parents Confront Them → The Letters Are Burned.
  - **Find a Treasure** → Godly Weapon → "What is the weapon?" → Voidbreaker.
  - **Retire** ends the journey.
- **Final card (244 s).** Portrait art with a stat panel listing race, kagune, kingdom, age, height, wealth, strength, speed, durability, intelligence, fighting skills, weapon, power, weakness and title. The opening frame previews this art as a hook.
