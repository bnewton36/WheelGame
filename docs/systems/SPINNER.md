# Spinner and FX playground

Start the local server with `npm.cmd start`. The Forge uses a black stage, saturated programmatic sectors, a charcoal rim and a small dark hub. **Origin settings** contains the existing origin filters and seed. **Outcomes & exact odds** lists every eligible outcome, including slices too small to label. Select a row to highlight its sector, or point at the wheel to inspect it.

Spin timing, the result spotlight and cutaway timing follow the measured reference video: see [PACING.md](PACING.md). Contextual reactions remain connected. The new wheel effects are independent of reaction media and cinematic aura.

## Local developer playground

Open `/public/labs/fx-lab.html` on the local server. Preview one rarity or all ten; toggle materials and external energy; adjust intensity, density, aura length and glow; enable slow rotation; force a synthetic outcome; preview a simple result emphasis; and compare FX off against the four quality settings.

This page imports no character generation, collection storage or gameplay RNG. Its equally sized sample sectors are explicitly synthetic. Forced outcomes only animate the sample wheel. The page and its entry point are excluded from static builds and return 404 when the Node server runs with `NODE_ENV=production`. There is no playground control in the normal game.

Performance comparison samples this browser for two seconds per setting. FPS includes scheduling; draw time measures JavaScript Canvas submission, not GPU compositing. It is a comparison on the current device, not a cross-device benchmark. Hidden tabs abort comparison. Reduced-motion users receive static effects and no animated FPS comparison.

## Probability and display order

Gameplay still selects an outcome from the original eligible weighted pool. Rendering makes a deterministic copy of that pool, distributes exceptional options among available larger sectors, and calculates the landing angle from that display order. Every sector's arc remains exactly `weight / total × 2π`. Rendering and particles never consume gameplay RNG or mutate the eligible pool.

When a pool contains fewer large sectors than exceptional outcomes, adjacency cannot always be removed without splitting or resizing an outcome. The renderer preserves the genuine geometry and constrains neighboring energy to separate outward angular lanes. Tiny outcomes remain accessible through the odds inspector. Selecting an inspection row does not change the outcome, probability, or wheel rotation.

These are **visual presets based on the current eligible-pool probability**, not new character rarity fields or combat tiers:

| Preset | Probability | Material and exterior |
| --- | --- | --- |
| Common | >18% | Flat category color, no FX |
| Uncommon | >8%–18% | Brighter category color |
| Rare | >4%–8% | Reflection and sparse escaping sparks |
| Epic | >2%–4% | Pulsating rim waves |
| Legendary | >1%–2% | Golden flame ribbons and embers |
| Mythic | >0.5%–1% | Purple flowing pressure |
| Divine | >0.2%–0.5% | Celestial gold beams |
| Multiversal | >0.1%–0.2% | Rotating vortex paths and orbital particles |
| Outerversal | >0.02%–0.1% | Blue-white branching lightning |
| Boundless | ≤0.02% | White/prismatic refraction and displaced material strips |

Pinned outcomes have probability 1 and receive no rare FX. The game's existing roll-path rarity and reaction rarity rules are unchanged. Preview tier overrides are accepted only by a renderer explicitly constructed in demo mode.

## Rendering responsibilities

| Module | Responsibility |
| --- | --- |
| `wheel-geometry.js` | Stable visual ordering, exact arcs, category palettes, labels, hit testing, landing angles |
| `wheel-materials.js` | Clipped internal gradients, reflection, pressure textures and refraction |
| `wheel-aura.js` | External effects in segment-local coordinates and separate angular lanes |
| `wheel-particles.js` | Pooled, capped particles with independent randomness, world-space detachment and decay |
| `wheel-lightning.js` | Seeded branching geometry |
| `wheel-fx-registry.js` | Ten reusable presets, probability thresholds and quality settings |
| `wheel-renderer.js` | Layer composition, delta-time loop, cached base geometry, resize and visibility lifecycle |
| `spin-pacing.js` | Reference-measured spin curve, choreography timeline and pacing presets |
| `wheel-spin.js` | Animate to the engine-selected sector along the reference curve; live readout and boundary callbacks |
| `wheel-reveal.js` | Playground-only result emphasis preview |
| `reaction-player.js` | Existing post-roll reaction media controller, separate from persistent wheel FX |

The geometry/material canvas and external aura canvas share the same center and logical 1000-unit coordinate system. Sectors end at radius 370; the rim ends at 387; the outer canvas reserves space for escaping energy. Exterior effects are never clipped to the circumference. Labels are painted over materials and remain upright relative to the viewed hemisphere. Emitted particles retain world positions as the wheel turns, leaving short motion trails.

Low/medium/high/ultra cap particles at 48/110/220/360, and cap device-pixel ratios at 1/1.25/1.5/2. Settings in the Forge persist per browser. Reduced motion draws still material/aura snapshots, with no particles or idle rotation. Hidden documents, hidden Forge tabs and offscreen canvases stop rendering. Renderer destruction cancels frames, listeners and observers when the wheel changes.

## Verification

`npm.cmd test` covers game invariants, display permutation, tiny-sector landing, FX/game RNG independence, particle lifetime and production playground exclusion. `node node_modules/@playwright/test/cli.js test` runs the existing game/reaction regressions plus desktop/mobile composition, playground controls, forced-outcome isolation, static reduced motion and hidden-page rendering checks.

To test against an already-running local server, set `FATEBOUND_EXTERNAL_SERVER=1` and `FATEBOUND_TEST_PORT` to its port. Otherwise Playwright starts its own isolated server.

## Dimensional WebGL2 effects (feature-flagged)

The approved Dimensional effects (Legendary · Solar Surface, Outerversal · Lichtenberg Rupture, Boundless · Reality Tear, plus Rare and Epic) live in `src/vfx/`. They're off by default. Turn them on with `/?vfx=1` (remembered; `/?vfx=0` turns them off) and add `?vfxdebug=1` for timings. The dev preview is `/public/labs/vfx-lab.html`. Without WebGL2 the Canvas 2D effects above stay in place. See [src/vfx/README.md](../../src/vfx/README.md) for the architecture, presets, quality settings and measurements.
