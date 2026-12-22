# Dimensional rarity VFX (`src/vfx/`)

WebGL2 effects for rare wheel segments, ported from approach C ("Dimensional") of the approved prototype, [docs/vfx/fatebound-vfx-lab.html](../../docs/vfx/fatebound-vfx-lab.html). Approaches A and B are not ported.

The module only **reads** wheel state: segment layout and rotation. It never writes rotation, outcomes, timing or game RNG.

## Turning it on

The effects are behind a feature flag and are **off by default**.

- `/?vfx=1` turns the effects on and remembers the choice in `localStorage` (`fatebound.vfx.v1`). `/?vfx=0` turns them off again.
- `/?vfxdebug=1` adds the debug readout: FPS, CPU ms, GPU ms (timer query), particles, bolts, draw calls, render size and HDR mode.
- `/public/labs/vfx-lab.html` is the development preview: the prototype's controls on the real `WheelRenderer` with this module attached. The Node server returns 404 for it when `NODE_ENV=production`, and `npm run build` leaves it out.

Without WebGL2, `attachWheelVfx` returns `null` and the wheel keeps its existing Canvas 2D effects. Losing the WebGL context mid-game has the same result.

## API

```js
import {attachWheelVfx} from './vfx/index.js';
const vfx = attachWheelVfx(wheelWrap, () => ({rotation, spinning}), {segments, baseCanvas, quality: 'high', before: auraCanvas});
vfx?.setSegments(segments, baseCanvas); // app segments from layoutWheel(); the cached base-wheel canvas
vfx?.setQuality('medium');
vfx?.setTuning({intensity: 1.2});         // global multipliers on top of the presets (preview page sliders)
vfx?.burst(optionId);                     // landing emphasis: excite boost (~3 s) plus a particle burst
vfx?.stats;                               // live numbers, no allocation
vfx?.dispose();
```

`WheelRenderer` calls all of this for you when it is constructed with `{vfx: true}`.

`spinTo` sets `renderer.spinning`, which is a presentation flag only. `app.js` calls `burst()` when the spin promise resolves.

## Architecture

```
app wheel (Canvas 2D, unchanged)          #wheel-canvas   cached base: segments, rim
src/vfx layer (WebGL2, one shared canvas) .vfx-layer      material, rim, escaping energy, particles
labels and selection outline (Canvas 2D)  #wheel-aura     moved above the effects while the layer is active
```

**Overlay with matched geometry.** The effect canvas sits inside `.wheel-wrap` and extends `OVERLAY_MARGIN` (24%) past each edge, so energy can escape. Shaders work in the prototype's units (rim `R1 = .605`). `geometry.js` maps them onto the app's wheel: rim 387 and segment edge 370 in wheel units. Canvas angles (y down) become GL angles with `glAngle = −canvasAngle`, and rotation maps the same way (`uAngle = −rotation`).

**Base wheel.** The app's cached base canvas (`WheelRenderer.base`) is uploaded once per wheel as a texture. The effects sample it to rebuild only the pixels they touch: segment colour, distortion, colour split, desaturation and smoke. Where no effect contributes, the composite discards the pixel, so the Canvas 2D wheel shows through exactly. While the layer is active, the 2D canvases repaint only when rotation or selection changes.

**Frame pipeline** (`renderer.js`), with every pass scissored to the union of the rare segments' reach rectangles plus live particle bounds:

1. **Segment pass.** One instanced quad per Uncommon-or-above segment, sized to that segment's reach. Each fragment evaluates only its own segment: the interior material inside the segment, then the rim charge and escaping energy outside it. The pass writes three targets with additive blending:
   - T0: emission and interior coverage
   - T1: occluder colour and occlusion
   - T2: distortion offset, chroma split and desaturation
2. **Instances.** Particles, Lichtenberg bolts and scorch marks go into the same targets in one instanced draw. Kind 6 (scorch) writes occlusion, which darkens.
3. **Glow.** A half-resolution mip chain. The prefilter keeps only values above 1 (soft knee), then downsample and additive upsample, as in the prototype.
4. **Composite.** Rebuilds the displaced base, adds the light and glow, and tone-maps with ACES. Inside a rare segment it applies full ACES, as the prototype does. Outside, the effect light is tone-mapped over a virtual backdrop (`BACKDROP_LEVEL`, the prototype's stage level) and the backdrop is subtracted again in display space. Highlights roll off, faint tails fade to dark instead of reading as haze on the game's black stage, and untouched wheel pixels are unchanged.

Lighting values above normal display range are kept in RGBA16F targets (`EXT_color_buffer_float`). Without that extension the targets fall back to RGBA8: values are scaled into range and screen-space distortion is disabled, because signed offsets can't be stored.

**Shared resources.** There is one WebGL2 context and one set of compiled programs and buffers for the whole page (`getSharedGL()`). The canvas moves to whichever wheel is attached; the game shows one wheel at a time, and attaching a new wheel disposes the previous one. Render targets are reallocated only when their size changes.

**Simulation** (`sim.js`). Struct-of-arrays typed arrays, sized once: 7,000 particles and 48 bolts of up to 192 segments each. Dead entries are compacted in place. Bolt trees are written into their fixed slots with the prototype's recursive midpoint displacement. `update()` and `build()` allocate nothing. Randomness is a private xorshift stream.

- Particles live in world space and inherit the rim's tangential velocity (`omega × r`), so they fling off during fast spins.
- Bolts and scorch marks are stored in wheel-local space (the `local` instance flag) and rotate with the wheel.

**Suspension.**
- Rendering stops when the tab is hidden, when the wheel is off-screen (IntersectionObserver with a 25% margin), when the wheel has no Rare-or-above segment, or when the context is lost.
- `prefers-reduced-motion` switches to the `CALM` preset: 0.25× time, 30 fps cap, a minimal particle budget, and no discharges, flashes or landing bursts.
- Quality presets can cap idle frame rate. Only Low does by default; see the measurements.

## Rarity presets (`presets.js`)

| Game tier | Shader tier | Look | Reach | Particles |
|---|---|---|---|---|
| Common | 0 | No effect (2D wheel only) | – | – |
| Uncommon | 1 | Slight noise sheen (interior only) | – | – |
| Rare | 2 | Moving sheen, glints near the rim, small rim highlights | .16 | Sparks, 1.6/s |
| Epic | 3 | Pulsing violet noise, short ridged tendrils, pulsing rim band | .16 | Soft motes, 6/s |
| Legendary | 4 | **Solar Surface**: granulation, sunspots, hot limb, coronal streamers and holes, three plasma loops | .45 | Corona motes that fall back, 14/s; 60 on landing |
| Mythic, Divine, Multiversal | 3 | Epic, **`TODO: awaiting design`** (`todo` field) | .16 | As Epic |
| Outerversal | 5 | **Lichtenberg Rupture**: scorched dielectric, charge-lit rim band, field distortion, flash halo | .45 | A discharge tree grows over 0.35 s, then leaves a 2.4 s scorch; 14 sparks per discharge |
| Boundless | 6 | **Reality Tear**: a screen-space other reality, a jagged time-skipping tear, prismatic thin-film edge, pinch, colour split and desaturation | .55 | Debris spiralling into the tear, 20/s; 40 on landing |

Every preset has the knobs the brief requires: `intensity`, `internal`, `external`, `length`, `emit`, `turbulence`, `distortion`, `density` and `speed`. It also has `reach` (the size of its quad), `emitRate` and `landBurst`. The anticipation (`ANTICIPATION`) and discharge (`DISCHARGE`) constants are ported from the prototype's `frame()` and `Fx` class.

## Quality (`quality.js`)

| | Octaves | Particle budget | Render scale | DPR cap | Glow levels | Idle fps cap |
|---|---|---|---|---|---|---|
| Low | 3 | 0.35 | 0.6 | 1 | 3 | 30 |
| Medium | 4 | 0.6 | 0.8 | 1.5 | 4 | – |
| High | 5 | 1.0 | 1.0 | 2 | 5 | – |
| Ultra | 6 | 1.4 | 1.0 | 2 | 6 | – |

The game's existing **FX** selector chooses the preset. Adaptive resolution is on by default (`tuning.adaptive`), with the prototype's thresholds: it drops the render scale by 0.1 after 1.5 s below 54 fps (floor 0.5) and recovers by 0.05 after 4 s above 59 fps. It ignores frames that were throttled on purpose.

## Adding a rarity effect

1. If the new tier reuses an existing look, add a preset to `VFX_PRESETS` pointing at that `shaderTier`, and stop there.
2. For a new look, add a `SHADER_TIER` id and give it:
   - an `interior()` branch in `shaders.js` (inside the segment);
   - an `fx*()` function called from `main()` (rim and escaping energy).

   Write to `f.em` (light), `addOcc()` (smoke or windows), `f.off`, `f.ch` and `f.de` (distortion). Use the `g*` globals (`gLen`, `gEmit`, `gTurb`, `gDist`, `gT`) so the preset knobs work.
3. If it emits particles, add a behaviour to `BEH` in `sim.js`, with an emission branch in `update()`, an integration branch, and a `put()` in `build()` that uses an existing quad kind (0 glow, 1 streak, 3 bolt, 6 scorch).
4. Set `reach` to the furthest distance past the rim, in p units, that the effect draws. Quads and the scissor rectangle are sized from it.
5. Check it on the preview page with the Hairline layout (3° segments) and all three palettes. Then run `node --test tests/unit/vfx.test.js` and `npx playwright test tests/e2e/vfx.spec.js`.

## Measuring

`node scripts/measure/vfx-measure.mjs` (add `--quick` for DPR 1 only) runs every scene with no effects, the Canvas 2D effects and this module. It writes `.impeccable/review/vfx/measurements.json` and prints a Markdown table.

- WebGL scenes run twice. The normal pass gives FPS, CPU and main-thread time. A synced pass gives GPU time: a 1-pixel readback serialises the frame, and without that the D3D11 timer query also counts the browser's own 2D raster and compositing work.
- Headless requestAnimationFrame isn't tied to the display, so FPS there shows headroom, not a 60 Hz cap.
