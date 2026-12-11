---
name: FATEBOUND
description: Current desktop Forge implementation; agent-selected direction awaiting user feedback.
colors:
  blue: "#243b87"
  ink: "#18233d"
  muted: "#536077"
  line: "#d6dce7"
  paper: "#fff"
  surface: "#f4f6fa"
  coral: "#cb4933"
  blue-hover: "#172b6b"
  control-border: "#aeb8cc"
  secondary-hover: "#edf1fa"
  result-bg: "#e6f3eb"
  result-text: "#315b44"
  tag-bg: "#edf1f9"
  tag-text: "#334668"
  wheel-01: "#adc6fa"
  wheel-02: "#d8c7f4"
  wheel-03: "#a9dec7"
  wheel-04: "#f4d77d"
  wheel-05: "#f4b7a5"
  wheel-06: "#9bd9df"
  wheel-07: "#c1ccef"
  wheel-08: "#e6bcd7"
  wheel-09: "#b7d695"
  wheel-10: "#f0c799"
  wheel-11: "#b8d9ed"
  wheel-12: "#d7c8aa"
typography:
  body:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    lineHeight: 1.5
  secondary:
    fontSize: "14px"
    lineHeight: 1.5
  title:
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.2
  headline:
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  action:
    fontSize: "16px"
    fontWeight: 650
    lineHeight: 1.5
rounded:
  control: "5px"
  button: "6px"
  tag: "3px"
spacing:
  compact: "8px"
  control-gap: "12px"
  standard: "16px"
  section: "20px"
  roomy: "24px"
  column: "30px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "11px 22px"
  button-primary-hover:
    backgroundColor: "{colors.blue-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "11px 22px"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
  button-quiet:
    textColor: "{colors.blue}"
    padding: "10px 0"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 11px"
  tag:
    backgroundColor: "{colors.tag-bg}"
    textColor: "{colors.tag-text}"
    rounded: "{rounded.tag}"
    padding: "3px 7px"
  navigation:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
  result:
    backgroundColor: "{colors.result-bg}"
    padding: "18px"
  saved-card:
    backgroundColor: "{colors.paper}"
---

# Design System: FATEBOUND

## Overview

**Creative North Star: "Character-drafting workspace"**

A bright character-drafting workspace uses cool white surfaces, ink-blue navigation, thin dividers, and colored wheel outcomes. This is a code-led, agent-selected replacement for the dark/gold dashboard the user rejected as "AI slop UI"; this new look has not been approved by the user.

This record describes the active implementation in public/game.css, src/wheel.js, src/forge-view.js, src/app.js, and index.html. It is not a finish-review verdict. The old public/styles.css and public/refinements.css are unlinked legacy sources. Desktop Forge is the redesigned surface; smaller screens have basic reflow, with phone-specific refinement deferred.

**Key Characteristics:**

- Flat white working areas on a cool neutral page.
- Ink-blue actions and navigation, with a coral wheel pointer.
- Outcome colors shared by the wheel and its textual key.

## Colors

The palette pairs a cool neutral workspace with a strong blue action color and lighter categorical wheel colors.

Sidecar tonal ramps are synthesized panel previews, not additional implementation tokens.

### Primary

- **Ink blue:** navigation, primary actions, links, and the current generation phase. Its deeper hover value appears on primary actions.
- **Coral:** the fixed landing pointer. The focus outline uses a separate darker coral, recorded in the sidecar.

### Secondary

- **Outcome palette:** the twelve ordered wheel tokens repeat by index. They identify outcomes, not strength or rarity.
- **Result green:** the last-roll panel and unlocked paths use a pale green fill. Result metadata uses a darker green.
- **Tag blue:** pale affinity labels with dark blue text.

### Neutral

- **Ink:** primary text and wheel outlines.
- **Muted:** explanatory copy, probability values, and metadata.
- **Paper / Surface:** white working areas on the cool page background.
- **Line / Control border:** quiet dividers and stronger input/secondary-action edges.

**The Shared Outcome Key Rule.** A wheel sector and its outcome-list swatch use the same indexed color. Text and chance remain visible independently of that color.

## Typography

The body stack is the locally available sans-serif stack recorded above; no font asset is loaded. Secondary copy is compact and headings are bold. Current headings also inherit the system stack, which is an implementation limitation rather than a prescribed display identity.

The documented title and headline roles cover the recurring section hierarchy. The Forge heading uses a smaller title (23px); the wheel prompt uses a larger headline (28px). The finished character name reaches 36px and reduces to 30px at the narrow breakpoint. Probability values use tabular numerals. These surface-specific sizes are observations, not an expanded global display scale.

## Layout

The shell centers content within a maximum width of 1280px. Navigation has a minimum height of 64px. Origin settings form four desktop columns: 220px, 270px, 210px, and the remaining width, with 20px gaps.

Desktop Forge uses a flexible wheel area and a 350px results column separated by a line. Its white working area has 20px top, 28px horizontal, and 22px bottom padding, with a 30px column gap. The wheel grows to 500px and scales down to its available width. Outcomes scroll within a 460px maximum list height.

The finished sheet uses a flexible character column and 260px portrait column with a 32px gap. Four ratings share one row; detail lists use two columns. These are current Forge arrangements, not requirements for other surfaces.

At 1344px, page gutters become 32px and the results column becomes 320px. At 1000px, navigation wraps, settings become two columns, results narrow to 280px, and ratings become two columns. At 760px, gutters become 16px, Forge stacks, and the portrait workspace follows the character sheet. These rules provide basic reflow; phone refinement is deferred.

## Elevation & Depth

The workspace is flat. Dividers and white-to-neutral surface changes separate regions without individual raised cards. The rules dialog uses a diffuse shadow and a dark translucent backdrop (#18233d70); the toast uses a smaller shadow. The pointer has a small white drop shadow to separate it from the wheel.

**The Flat Workspace Rule.** Working surfaces use white fill and dividing lines. Floating feedback and the rules dialog carry the shadow treatments.

Exact shadows, focus treatments, and timing live in the sidecar.

## Shapes

Controls have small rounded corners, with a slightly smaller radius for tags. Large working surfaces and collection cards are square. The wheel and its central hub are circles; its pointer is a CSS triangle. The three-spoke circular mark appears in the brand and wheel hub as inline SVG.

## Components

### Buttons

Primary and secondary actions share padding, weight, and a minimum height of 46px. The primary is blue with white text; the secondary is white with a control-colored border. Quiet actions are underlined blue text. Hover changes color over 120ms. Disabled buttons use 65% opacity; a busy spin uses an aria-disabled wait state.

### Inputs / Fields

White fields have a minimum height of 44px and a visible label. Disabled origin controls use a cool gray fill and retain full opacity for legibility. Focus uses a three-pixel outline with a four-pixel offset; the dark navigation switches it to pale yellow.

### Navigation

The blue header contains the brand, four text tabs, and Rules. The active tab uses a white underline at the bottom edge. Navigation wraps below the brand at the middle breakpoint and can scroll horizontally at the narrow breakpoint.

### Tags / Containers

Affinity tags are compact pale-blue text labels. The last-roll container turns pale green after a result and displays a name with an explicit probability or chosen status. Collection cards use a white surface with square corners and padded details, without a resting shadow.

### Weighted wheel

The canvas uses an 800px backing square and scales within the wheel area. Segment angles follow outcome weight. Small slices omit canvas labels, while the complete list remains available alongside. The fixed coral pointer marks the landing position; a circular hub displays the current phase. Manual spins last 2400ms and automatic spins 850ms with quartic deceleration; reduced motion sets the duration to zero.

### Character sheet and portraits

Completion replaces the wheel with the character sheet. The portrait slot is conditional on an existing generated portrait record; it has no default illustration in the normal empty state. A missing saved image becomes an honest text status on the neutral surface, with 16px padding and 14px copy. The original guide asset remains part of Collection. No new raster was introduced by this redesign.

### Status feedback

Toasts sit at the bottom-right with 24px edge offsets, narrowing to 16px offsets on small screens. They do not intercept pointer events. Their ink fill, white text, and compact shadow distinguish temporary feedback from the working surface.

## Do's and Don'ts

### Reaction cut-ins (December 2026 extension)

The user's requested identity for reactions is the contrast between rough internet meme comedy and intimidating anime power-scaling sequences. The bright Forge workspace remains intact. Reactions temporarily take focus in a native dialog, with an always-available Skip action and Escape support.

The 57-entry curated library mixes supplied compressed frames, human reactions, cartoon memes, public-domain/CC-licensed animals and NBA photography. Raw frames use black letterboxing, deadpan memes put lowercase copy on a white caption field, deep-fried memes exaggerate saturation and contrast with yellow text, agenda posts use an italic caption and gold edge, and manga-inspired treatment uses monochrome contrast. Explicit captions, profanity and playful roasting belong to this surface. Do not replace this variety with a uniform generated expression pack. Uploaded originals retain their aspect ratio; repeated copies share one rotation family rather than getting extra weight.

Rare successful outcomes transition after 750ms into a silhouette isolated from the supplied ZIP frame, with original Canvas branching lightning, energy rings, glowing eyes and a dramatic centered title. Common, rare, legendary and mythic effects use gray, cyan, gold and violet respectively; probability labels remain explicit. The media region is contained at 44–48dvh, the dialog at 94dvh, and the credits remain reachable. Reduced motion uses still posters and no animated Canvas. Sound is opt-in, with volume and a persistent mute choice.

Reaction studio includes previews and a local IndexedDB import workflow for images, GIFs, videos, posters and sound. Captions are plain text. User-supplied and licensed provenance remain distinguishable; credits appear adjacent to playback and in `docs/REACTIONS.md`. No rights clearance is inferred from the ZIP's filenames.

### Do:

- **Do** keep outcome swatches synchronized with the wheel's ordered palette.
- **Do** retain explicit outcome names and probabilities alongside color.
- **Do** label generated portraits distinctly from the original guide artwork.
- **Do** respect reduced motion for wheel spins and result feedback.

### Don't:

- **Don't** treat the rejected dark/gold dashboard as the active design source.
- **Don't** turn Forge's wheel-and-results composition into a rule for every surface.
- **Don't** treat this implementation record as user approval or a completed phone design.

