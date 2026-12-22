# Dimensional VFX measurements

Measured on 2026-12-10 with `node scripts/measure/vfx-measure.mjs`. The raw data is in `.impeccable/review/vfx/measurements.json`.

**Machine:** desktop with an AMD Radeon RX 9070 XT (ANGLE / Direct3D 11), headless Microsoft Edge, 1440×1000 viewport, wheel 640 CSS px. This is a high-end desktop GPU, not a mid-range laptop. No mid-range laptop has been measured, so these numbers don't show that a laptop holds 60 fps.

How to read the columns:

- **Main-thread ms/frame** is Chrome's TaskDuration over the sample window divided by frames. It includes the preview page's own rotation driver, so compare the rows with each other rather than reading the values as absolute costs.
- **VFX GPU ms** is `EXT_disjoint_timer_query_webgl2`, read during a synced pass. Without syncing, the D3D11 timer also counts the browser's 2D raster and compositing work and swings between 0.5 and 9 ms.
- **ms to GPU done** is the CPU-observed time from submitting the frame until a 1-pixel readback returns. It's an upper bound on the module's GPU cost.
- **FPS** is uncapped headless throughput, which tops out at about 180 here. It is not a 60 Hz vsync measurement.

## Effects off, Canvas 2D effects and WebGL effects (High quality)

| DPR | Scene | Main-thread ms/frame: none / Canvas 2D / WebGL | VFX CPU ms | VFX GPU ms | ms to GPU done | Peak particles | Draw calls |
|---|---|---|---|---|---|---|---|
| 1 | Idle (mixed wheel) | 3.01 / 3.37 / 3.08 | 0.07 | 0.62 | 1.25 | 87 | 12 |
| 1 | Fast spin, 7.5 rad/s | 4.39 / 4.90 / 4.54 | 0.08 | 0.56 | 1.06 | 113 | 12 |
| 1 | Game-timed spin (peak ≈45 rad/s) | 3.49 / 3.84 / 3.58 | 0.08 | 0.54 | 1.01 | 167 | 12 |
| 1 | Hairline 3° rares | 1.33 / 1.70 / 1.37 | 0.07 | 0.39 | 0.77 | 77 | 12 |
| 1 | Largest rares (showcase) | 2.51 / 2.85 / 2.63 | 0.08 | 0.58 | 0.96 | 79 | 12 |
| 1 | Real game wheel (most wheels on screen = 1) | 3.47 / 3.86 / 3.58 | 0.08 | 0.49 | 0.87 | 98 | 12 |
| 2 | Idle (mixed wheel) | 4.23 / 4.65 / 4.50 | 0.08 | 1.71 | 2.30 | 86 | 12 |
| 2 | Fast spin, 7.5 rad/s | 5.13 / 5.57 / 5.21 | 0.08 | 1.69 | 2.33 | 115 | 12 |
| 2 | Game-timed spin (peak ≈45 rad/s) | 4.22 / 4.69 / 4.31 | 0.08 | 1.77 | 2.30 | 169 | 12 |
| 2 | Hairline 3° rares | 1.98 / 2.32 / 2.02 | 0.07 | 1.73 | 2.11 | 77 | 12 |
| 2 | Largest rares (showcase) | 3.64 / 3.98 / 3.79 | 0.07 | 1.95 | 2.47 | 79 | 12 |
| 2 | Real game wheel (most wheels on screen = 1) | 4.85 / 5.41 / 4.97 | 0.07 | 1.76 | 2.36 | 101 | 12 |

The game never shows more than one wheel at a time, so the "most wheels" case is the Forge's single wheel. The real-game row uses a realistic pool with every tier at its real probability.

## Quality presets (largest rares, DPR 2)

| Quality | VFX GPU ms | ms to GPU done | Main-thread ms/frame | Peak particles | Draw calls |
|---|---|---|---|---|---|
| Low (30 fps idle cap) | 0.26 | 0.67 | 2.56 | 36 | 8 |
| Medium | 0.75 | 1.21 | 3.20 | 49 | 10 |
| High | 1.89 | 2.47 | 3.79 | 80 | 12 |
| Ultra | 2.05 | 2.65 | 4.87 | 113 | 14 |

## Idle throttling (DPR 2, High)

| Idle cap | VFX frames/s | GPU ms per frame | GPU ms per second |
|---|---|---|---|
| None | 180 (uncapped headless) | 1.71 | 308 |
| 30 fps | 30 | 1.53 | 46 |

At a real 60 Hz display, the uncapped row would be about 60 × 1.7 ≈ 103 GPU ms per second, so a 30 fps idle cap saves about 55%. Because idle animation visibly halves in smoothness, only Low enables the cap. Medium and above run at the display rate.

## Findings

- **CPU.** The WebGL module costs about 0.07–0.08 ms of JavaScript per frame. The main thread does 0.04–0.27 ms more per frame than with no effects, against 0.34–0.56 ms more for the existing Canvas 2D effects. Part of that saving comes from repainting the 2D labels only when rotation changes while the layer is active.
- **GPU** (this desktop GPU only). DPR 1 High: 0.4–0.6 ms. DPR 2 High: 1.7–2.0 ms. DPR 2 Medium: 0.75 ms. DPR 2 Low: 0.26 ms.
- **Allocations.** Chrome's sampling heap profiler over 721 effect frames of a fast spin attributed about 1.4 KB to `src/vfx/sim.js`, about 2 bytes per frame. That is consistent with V8 boxing double-precision arguments in non-inlined calls; no arrays, objects or closures were allocated. `renderer.js` and `index.js` didn't appear in the profile at all.
