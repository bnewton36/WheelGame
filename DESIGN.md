---
name: FATEBOUND
description: Pure-black spinner identity; implemented Phases 1–4 awaiting visual approval.
colors:
  stage-black: "#000000"
  ink: "#f4f4f5"
  muted: "#aaaab2"
  line: "#2b2b30"
  paper: "#0e0e10"
  control-bg: "#111114"
  control-border: "#3a3a40"
  primary-hover: "#dcdce3"
  secondary-bg: "#151518"
  secondary-text: "#dddde4"
  secondary-hover: "#252529"
  quiet-text: "#d6d6dd"
  field-text: "#eeeef2"
  focus: "#b6a4ff"
  rim: "#242426"
  rim-highlight: "#424245"
  sector-stroke: "#141416"
  hub: "#161619"
  hub-border: "#28282d"
  tag-bg: "#22212c"
  tag-text: "#d1c9ed"
  origin-01: "#ec3938"
  origin-02: "#f0b51d"
  origin-03: "#29b749"
  origin-04: "#2465df"
  origin-05: "#a339d4"
  origin-06: "#ef5b21"
  origin-07: "#09a9b8"
  origin-08: "#d52d85"
  origin-09: "#6bb82a"
  origin-10: "#7848d8"
  origin-11: "#e29b18"
  origin-12: "#2283ce"
  training-01: "#e83b24"
  training-02: "#f5a019"
  training-03: "#c92346"
  training-04: "#ec651c"
  training-05: "#a32335"
  training-06: "#d9ac16"
  powers-01: "#146fe3"
  powers-02: "#06a4c6"
  powers-03: "#5432d9"
  powers-04: "#1641a5"
  powers-05: "#107c9e"
  powers-06: "#7e39dc"
  awakenings-01: "#9f19dc"
  awakenings-02: "#e122a7"
  awakenings-03: "#5821af"
  awakenings-04: "#be25dc"
  awakenings-05: "#7b18ca"
  awakenings-06: "#d82272"
  fx-common: "#e7413f"
  fx-uncommon: "#54df40"
  fx-rare: "#29d8fa"
  fx-epic: "#ee43c4"
  fx-legendary: "#ffba23"
  fx-mythic: "#ae55ff"
  fx-divine: "#ffe6a2"
  fx-multiversal: "#6c8dff"
  fx-outerversal: "#94edff"
  fx-boundless: "#ffffff"
typography:
  body:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    lineHeight: 1.5
  heading:
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0"
  result:
    fontSize: "27px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  action:
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.5
  navigation:
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  metadata:
    fontSize: "12px"
    lineHeight: 1.5
  label:
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.5
rounded:
  control: "4px"
  tag: "3px"
  dialog: "10px"
spacing:
  compact: "8px"
  control-gap: "12px"
  standard: "16px"
  section: "20px"
  roomy: "24px"
  page: "32px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.control-bg}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "11px 22px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary-bg}"
    textColor: "{colors.secondary-text}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "11px 22px"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
  button-quiet:
    textColor: "{colors.quiet-text}"
    padding: "10px 0"
  input:
    backgroundColor: "{colors.control-bg}"
    textColor: "{colors.field-text}"
    rounded: "{rounded.control}"
    padding: "8px 11px"
  navigation:
    backgroundColor: "{colors.stage-black}"
    typography: "{typography.navigation}"
  tag:
    backgroundColor: "{colors.tag-bg}"
    textColor: "{colors.tag-text}"
    rounded: "{rounded.tag}"
    padding: "3px 7px"
  result:
    textColor: "{colors.ink}"
    typography: "{typography.result}"
    padding: "8px 0 0"
  saved-card:
    backgroundColor: "{colors.paper}"
---

# Design System: FATEBOUND

## Overview

**Creative North Star: "The spinning artifact"**

A pure-black stage gives the saturated wheel first attention. The heavy charcoal rim, small dark hub, radial white labels and quiet controls make the artifact the visual center. Rare possibilities carry their own materials and outward energy before the roll; the surrounding page stays spare.

This replaces the former bright character-drafting identity. The spinner is an Experience surface; the separate developer FX playground is an Operate surface. This record describes the implemented Phases 1–4 on desktop and phone, awaiting the user's visual approval. Refined spin choreography, final reveal design and revised reaction transitions in Phases 5–7 remain deferred.

The active cascade is `public/styles/game.css`, then `public/styles/reactions.css`, then `public/styles/spinner.css`; the playground adds `public/labs/fx-lab.css`. Spinner overrides win. Geometry, materials, aura and particles are separate Canvas modules. The replacement adds no runtime dependencies or raster assets; existing reaction and guide-art provenance remains intact.

**Key Characteristics:**

- Pure black around a large, centered, programmatically drawn wheel.
- Saturated category palettes with local probability-based rarity effects.
- Compact category heading, immediate current result and minimal controls.
- Exact weighted sectors, inspectable names and explicit probabilities.
- Static reduced-motion presentation and bounded rendering work.

## Colors

Saturated outcome colors carry the spectacle against black and charcoal; white and gray keep controls quiet. Frontmatter owns the literal values. Sidecar tonal ramps are synthesized swatch previews, not extra implementation tokens.

### Primary

- **Stage black:** the page, navigation and space around the wheel.
- **Ink white:** primary actions and the current result; the fixed pointer and radial labels are white.
- **Category palettes:** origin cycles through twelve colors; training uses six warm reds, oranges and golds; powers uses six blues and cyans with violet; awakenings uses six purples and magentas. Each numbered palette is ordered as recorded above.

Universe, identity and convergence use origin colors; aptitude, training and catalyst use training colors; form wheels use awakenings; other wheels use powers. Category colors follow display order. An uncommon game sector brightens its category RGB channels by 7%, capped at 255.

### Secondary

- **Rarity FX colors:** the ten `fx-*` tokens color materials, emissions and synthetic lab sectors. They do not replace the game's category palette.
- **Focus violet:** keyboard focus, with a two-pixel outline and four-pixel offset.
- **Affinity violet:** compact noninteractive tags on dark purple-gray.

### Neutral

- **Rim / Rim highlight / Sector stroke:** dark wheel structure and fine segment separation.
- **Hub / Hub border:** a quiet center, separate from the saturated face.
- **Paper:** subdued completed-character and collection surfaces.
- **Control background / Border / Secondary states:** small dark fields and secondary actions.
- **Muted / Quiet text / Field text:** supporting labels, links and entered values; essential outcomes remain explicit text.

**The Local Energy Rule.** Rarity energy belongs to its originating sector. Keep the black stage clear of a permanent whole-wheel halo.

**The Shared Outcome Key Rule.** A game sector and its outcome-list swatch share the resolved category color. Names and probabilities remain available independently of color.

## Typography

The implementation inherits the locally available Segoe UI/system sans-serif body stack; no font asset is loaded. Compact controls and metadata support the wheel instead of behaving like a display headline. The inherited system face on headings remains a typography craft limitation, not a prescribed display identity for future surfaces.

The spinner category uses the heading role; the result below it uses the result role. On phones these reduce to 20px and 22px respectively. When a new wheel replaces the last one, its name enters enlarged in the phase color and settles over a colored underline while a ring leaves the rim (see docs/systems/PACING.md). The navigation reduces to 11px and spin actions to 13px. Outcome names use 13px, with 12px tabular probabilities; the supplementary rarity label is 10px. The lab title is 19px and its wheel heading is 23px, reducing to 21px when stacked.

Canvas labels are bold white radial text with a dark outline. They occupy a logical radius of 252 in a 1000-unit square, flip upright on the left side, and use 25, 20 or 15 logical pixels according to sector arc. Arcs below 0.07 radians omit a face label; the full textual list and inspection preserve the name. Larger sectors allow up to three wrapped lines; narrow sectors truncate rather than resizing their angles.

## Layout

The spinner shell has a 1280px maximum content width. The black navigation is at least 60px tall. Category and result sit above the centered wheel; Spin and Auto forge sit beneath it. Origin controls, exact odds and character details use disclosures, leaving the default stage compact.

The desktop wheel wrapper is `min(720px, calc(100svh - 285px), 100%)`; at widths from 1600px it can reach 780px. At 1000px and below, navigation wraps and settings use two columns; the wrapper is limited by 680px and viewport height. Main gutters become 32px at 1344px, then 16px at 760px. At 760px and below, the wheel wrapper spans the viewport through a 32px width extension and negative 16px side margins. Its internal Canvas margin reserves room outside the rim for local emissions. The centered stack persists on phones.

The odds list has a 650px containing width and a 460px maximum scrolling height, reducing to 360px on phones. Journal content is limited to 850px. Existing collection, codex, paths and completed-character content retain their responsive grids under the new dark theme.

The developer playground at `/public/labs/fx-lab.html` is separate from normal Forge navigation. A maximum 1440px grid places the preview beside a 300px controls column, with a 36px gap and 32px padding. At 900px it stacks inside 750px with 24px padding; controls are limited to 520px. Its synthetic presets, forced outcomes and performance comparisons stay confined to that page. Static production builds exclude the playground HTML, CSS, script and test-reveal module; the server also refuses these resources when developer tools are disabled (the default in production).

## Elevation & Depth

Page surfaces remain flat. Tonal separation and thin borders organize content; the wheel creates depth through its heavy rim, clipped interior material, and additive external energy. Existing dialogs and transient toast feedback retain diffuse shadows. No permanent ambient page glow is part of the identity.

The wheel uses a 1000-unit coordinate system centered at 500,500. Filled sectors end at radius 370; the charcoal rim ends at 387; a two-unit highlight runs at 374. Sector boundaries use a 1.4-unit stroke. A cached geometry canvas is composited with live materials and labels; a separate overlay canvas carries external energy.

**The Exact Sector Rule.** Every game sector occupies its eligible weight divided by total eligible weight. Display ordering may change; engine pools, outcome weights and seeded randomness do not.

## Shapes

The wheel and small hub are circular; the hub spans 12% of the wrapper and has a five-pixel border, reduced to three pixels on phones. The landing pointer is a white CSS triangle positioned at 10.2% from the wrapper top. Standard controls use small rounded corners; tags are slightly tighter. Large collection surfaces remain square. Floating dialogs retain their rounder corners.

## Components

### Buttons

Primary Spin is white with dark text; Auto forge is charcoal with a fine border. Both are at least 46px tall. Spin has a 200px minimum width on desktop and 170px on phones. Hover changes the fill over 120ms; disabled actions use 65% opacity and a busy action uses a wait cursor. Quiet actions remain underlined. Keyboard focus is visibly violet. Reduced motion disables transitions.

### Inputs / Fields

Dark fields retain visible labels, a 44px minimum height, light entered text and a white caret. Disabled controls retain full opacity with muted text and darker borders. The compact Forge quality selector is 28px tall; the lab's stacked selectors use 44px minimum height. Lab sliders and checkboxes use violet accents.

### Navigation / Containers

Navigation is compact white and gray text on black; the active tab has a two-pixel underline. At narrower widths the tabs move below the brand, with horizontal navigation scrolling if needed. Tags remain noninteractive. Saved cards and the completed dossier use paper-dark fill without resting shadows. Toasts use a light fill and dark text. The current result is centered directly below its category, with transparent background and no result card border.

### Exact weighted wheel

Each sector has angle `2π × eligible weight / total eligible weight`. The display-only distribution spreads outcomes at or below 8% among broader sectors, without mutating engine order or consuming its RNG. Landing targets the supplied outcome's displayed midpoint beneath the fixed pointer. Pointer inspection identifies segments; the keyboard-accessible outcome list exposes the same names, colors and chances. Tiny outcomes remain geometrically tiny.

Current game spins retain 2400ms manual and 850ms automatic timing with quartic deceleration; reduced motion uses zero duration. These are retained behaviors, not the deferred spin choreography redesign.

### Local rarity materials and energy

FX tiers use conditional odds in the currently eligible pool, not character ratings or the rarity of the complete character path. Read this table top to bottom; each interval is exact and upper bounds are inclusive.

| Tier | Eligible-pool probability | Material / external character | Nominal particles per second per sector |
| --- | --- | --- | ---: |
| Common | Above 18% | Flat category fill; no emitter | 0 |
| Uncommon | Above 8%, through 18% | Brighter category fill; no emitter | 0 |
| Rare | Above 4%, through 8% | Shimmer and subtle edge sparkle | 5 |
| Epic | Above 2%, through 4% | Pulse and outward echo arcs | 7 |
| Legendary | Above 1%, through 2% | Flame tongues and sparks | 16 |
| Mythic | Above 0.5%, through 1% | Pressure ribbons and internal rings | 10 |
| Divine | Above 0.2%, through 0.5% | Gold-white rays and halo arc | 8 |
| Multiversal | Above 0.1%, through 0.2% | Vortex rings and orbit points | 14 |
| Outerversal | Above 0.02%, through 0.1% | Procedural branching lightning | 18 |
| Boundless | Through 0.02% | Prismatic ribbons, white core and sampled geometry bands | 20 |

Interior materials are clipped to the exact sector. External emitters begin at its rim midpoint, rotate with the wheel and occupy narrow angular lanes to limit overlap. Particles leave the rim into independent world-space motion, with a small tangential velocity contribution from rotation. Emission rate scales with intensity and density; expired particles are reused.

| Quality | Particle cap | Effect detail | Maximum device-pixel ratio |
| --- | ---: | ---: | ---: |
| Low | 48 | 1 | 1 |
| Medium | 110 | 2 | 1.25 |
| High (default) | 220 | 3 | 1.5 |
| Ultra | 360 | 4 | 2 |

Rendering stops when the document is hidden, the renderer is inactive, or its canvas is outside the viewport. Reduced motion freezes material time, emits no particles and disables slow rotation; resize or inspection can request a fresh still. The lab reports measured browser FPS, draw time and live particle count. Its comparison is local evidence, not a hardware performance guarantee.

### Developer FX playground

The playground shares the renderer but imports no game state. Equal synthetic sectors make each effect easy to inspect. Controls cover presets, quality, interior/exterior toggles, slow rotation, intensity, density, aura length, glow, forced test outcomes and performance comparison. Preview reveal is only a minimal test highlight/status. Its 2200ms test spin and forced outcomes do not establish final game choreography.

### Background environments

The **Scene** picker beside FX (saved per browser) puts an animated environment behind the whole game. **Black**, the original pure-black stage, stays the default. The environments are rendered by a WebGL2 engine in `src/ui/environment/` and share one standard of finish, so none looks cheaper than the others:

- **Photo environments** (Neon city, Event horizon, Lava fields) use pictures supplied by the game’s owner, who confirmed the right to use them (21 December 2026). The masters are kept in `artwork/environments/`, and `scripts/assets/encode-environments.mjs` writes WebP delivery files at 1280, 1920, 2560 and full width, never wider than the master, so nothing is upscaled. Edge cannot encode AVIF, so none is shipped. An analysis shader derives a depth map and masks from each picture (signs, wet street, accretion disk, stars, lava, steam, clouds).
- **Rendered environments** (Dragon’s vault, Solar system, Sakura shrine, Thunder peaks, Ember wastes) are raymarched on the GPU into a master texture at up to 3840 px: eroded terrain with soft shadows and aerial fog, a cavern of individually tilted gold coins lit by fire and a daylight shaft, a lake with mirrored reflections, and planets shaded as true lit spheres. The master is baked in strips, so no single frame stalls.

Every frame adds independent animation layers on top of the master. Each layer can be switched off in the lab:

- **Parallax:** depth-aware, from a slow camera drift and the mouse.
- **Surface motion:** flow maps for lava, gas, steam and clouds; rotation of the accretion disk; water ripples.
- **Effects:** sign flicker, holograms, lightning, firelight, flames, star and coin glints, a dragon’s eyes.
- **GPU particles:** rain splashes, embers, lava bombs, ash, petals, fireflies, lanterns, dust, falling coins, sparks.
- **Atmosphere:** rain, fog, mist, heat haze, cloud decks, smoke plumes, light shafts.
- **Bloom and grade:** bloom, grain and vignette.

Switching scenes dissolves between them over 1.4 s.

The **FX** setting sets render scale, master resolution, particle count and frame-rate cap: Low 1280 px at 30 fps, Medium 1920 px at 30 fps, High 2560 px at 60 fps, Ultra 3840 px at 60 fps. Dynamic resolution lowers the render scale on slow GPUs. Shaders compile in parallel without freezing the page. Rendering pauses in hidden tabs, and reduced motion holds one still frame. Without WebGL2, the older Canvas 2D scenes in `src/ui/backdrop.js` and a slow pan over the photos stand in.

To keep the wheel dominant, the middle of the screen is dimmed, a dark disc sits behind the wheel, and headings get a text shadow. Lightning strikes at most once every five seconds, with a soft flash and no strobe. The developer lab at `/public/labs/environment-lab.html` compares every environment, quality and layer side by side. It renders true 1080p, 1440p and 4K frames, cycles the transitions and benchmarks GPU time. Like the other labs, it is left out of the deployed build.

### Existing reaction cutaways and portraits

Existing reactions retain their rough internet meme comedy and anime power-scaling variety: raw letterboxed frames, deadpan captions, exaggerated fried treatment, agenda framing, monochrome manga treatment and cinematic sequences. They temporarily take focus in a native dialog with Skip, Escape, focus restoration and optional sound. The media remains contained at 44–48dvh; the dialog is limited to 94dvh with reachable credits.

Current cinematic playback transitions to its Canvas silhouette/aura at 2000ms after media starts and runs for at least 8000ms. Other durations come from each asset. These replace stale documentation values, not runtime behavior. Reaction aura colors remain their separate common gray, rare cyan, legendary gold and mythic violet scheme; do not confuse them with the ten spinner FX tiers. Reduced motion uses still posters without the animated Canvas sequence. Sound is opt-in with stored volume and mute preference.

Local reaction studio imports preserve media aspect ratio, plain-text captions and provenance. User-provided media and licensed sources stay distinguishable in credits and `docs/systems/REACTIONS.md`; duplicate media families do not earn extra rotation weight. Existing generated portraits remain distinct from the original guide illustration; unavailable saved images have an honest text status. No new artwork was generated for the spinner.

## Do's and Don'ts

### Do:

- **Do** keep the saturated wheel dominant: black by default, and any chosen scene dimmed behind it.
- **Do** preserve exact weighted sectors and a readable textual outcome list.
- **Do** keep rarity energy local to each sector and distinguish rarity from character strength.
- **Do** pause hidden or offscreen rendering, recycle particles and respect reduced motion.
- **Do** retain reaction credits, Skip, Escape and opt-in sound.
- **Do** label generated portraits distinctly from original guide artwork.

### Don't:

- **Don't** restore the obsolete light workspace palette or the former dark/gold dashboard identity.
- **Don't** inflate tiny sectors or use the lab's equal sectors and forced results in the game.
- **Don't** turn temporary reaction treatments into permanent page decoration.
- **Don't** introduce generated wheel artwork or runtime dependencies for this Canvas system.
- **Don't** treat this document as visual approval or claim that Phases 5–7 are complete.

