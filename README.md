# FATEBOUND — The Multiverse Forge

A local, data-driven anime and fantasy character generator. This repository was empty at the start of implementation; this is a new game, not a modification or migration of an existing FATEBOUND build.

152 selectable identities, 12 universes, 24 conditional discipline wheels, and 58 transformation nodes. Includes animated weighted wheels, rare-result reveals, seeded generation, a searchable origin codex, prerequisite browsing, browser-local collections, backup import/export, four independent ratings, and an optional AI portrait service. After creation, the character can live a wheel-driven life that ends with a legacy card.

## Run

The spinner now uses a black stage, saturated category wheels, and animated effects attached to individual rare sectors. Origin filters and seeds live under **Origin settings**; inspect tiny sectors through **Outcomes & exact odds**. The local developer playground is at `/public/labs/fx-lab.html`. See [spinner rendering and FX controls](docs/systems/SPINNER.md). This Phases 1–4 overhaul is awaiting visual approval before final spin/reveal choreography.

The Forge includes a skippable, history-based meme reaction engine: 274 choices across 15 categories using still photos and sounds from the supplied pack, credited animal/NBA imagery, and rare-outcome cinematic aura. Landing impacts follow the rendered wheel stop. Pick an animated background environment (Neon city, Event horizon, Lava fields, Dragon’s vault, Solar system, Sakura shrine, Thunder peaks, Ember wastes) with **Scene** beside FX; developers can compare them in `/public/labs/environment-lab.html`. Open **Reactions on** to preview or import your own media. See [the library guide and asset credits](docs/systems/REACTIONS.md). Supplied media has unverified third-party rights; no publication is performed.

Requires Node.js 22 or newer. No runtime dependencies are needed.

```powershell
npm.cmd start
```

Open **http://localhost:4173**. On shells without Windows execution-policy restrictions, `npm start` works too.

```powershell
npm.cmd test          # engine, persistence and HTTP tests
npm.cmd run catalog  # rebuild JSON and catalog/prerequisite documents
npm.cmd run build    # portable static game in dist/
```

For the browser suite, run `npm.cmd install`, then `npx.cmd playwright test`. The included configuration uses an installed Microsoft Edge browser; change `channel` in `playwright.config.js` for another local browser. Browser dependencies are only for development.

Static builds include all character-generation features and prompt export. The AI portrait endpoint requires `server.mjs`; static hosts do not provide it. No deployment or external publication has been performed.

## Portraits

The bundled illustration is original generated guide artwork and is always labeled as such. It is never presented as the player's generated character.

To enable actual per-character portraits, set `OPENAI_API_KEY` in the server environment and restart `npm start`. Do not put a key in client JavaScript or paste it into chat. `OPENAI_IMAGE_MODEL` optionally selects an Images API model; the default is `gpt-image-2`. The same key enables optional **AI-written commentary** (off by default, in Reaction studio): `OPENAI_TEXT_MODEL` selects the chat model (default `gpt-5-mini`); curated lines are used whenever it is unavailable or slow. See [docs/systems/COMMENTARY.md](docs/systems/COMMENTARY.md). `.env.example` documents the variables; `.env` files are **not** loaded automatically.

The Draw portrait button sends the completed character history to the local server. The server replays that history against the catalog, builds the prompt from anatomy, heritage, abilities, equipment, and the active transformation families, and calls the Images API. Requests may incur provider charges. Completed PNGs are cached in `.runtime/portraits/` by a hash of the model and prompt. The service allows one active generation and applies a 30-second cooldown. Identical prompts reuse the cache.

The server binds to loopback. The portrait endpoint permits localhost origins only; it is intended for personal local use, not an unauthenticated public deployment. No API key is bundled. Without one, the rest of the game works, the button explains setup, and the complete portrait prompt remains available to copy/download.

Collection JSON backups preserve character records and portrait references, **not image bytes**. Copy `.runtime/portraits/` separately to preserve generated images when moving the app. The interface labels missing portrait files and falls back to guide art.

## Project layout

```text
index.html            Game page (loads src/app.js and public/styles/*)
server.mjs            Local Node server: static files, /api/portrait, /api/abilities
src/
  app.js              Browser entry point
  core/               Engine, storage, character records, build and life context
  abilities/          Ability text, flavor data, optional AI writers, ability sheet
  journey/            Post-creation life journey
  reactions/          Reaction rules, player, aura effects, studio
  commentary/         Per-roll commentary engine and preferences
  wheel/              Wheel geometry, rendering, spin, pacing and effects
  ui/                 Forge and spinner views
  audio/ vfx/         Audio engine and WebGL effects (each has its own README)
  labs/               Developer-only audio, FX and VFX labs
data/
  authoring/          Content source modules (run npm run catalog to build)
  catalog.json        Generated catalog the game reads
public/
  styles/ labs/ images/   Stylesheets, developer lab pages, artwork
  audio/ reactions/ commentary/   Sound, reaction media and commentary data
scripts/
  build/ reactions/ measure/ content/   Build, asset, measurement and authoring tools
tests/
  unit/               node --test suites
  e2e/                Playwright browser suites
docs/                 Architecture, system guides and generated references (see docs/README.md)
worker/ wrangler.jsonc   Optional Cloudflare ability-text worker (not deployed)
design/               Design briefs and reaction pack sources
```

## Design and content documents

- [Universe catalog](docs/reference/UNIVERSE_CATALOG.md): all 152 outcomes, identity types, weights, tags, and visual traits.
- [Conditional map](docs/reference/CONDITIONAL_MAP.md): every wheel, outcome gate, transformation parent, awakening chance, and limitation.
- [Architecture and ratings](docs/ARCHITECTURE.md): engine contracts, probability semantics, balance rules, extension workflow, and persistence.
- [Life journey](docs/systems/JOURNEY.md): the post-creation life: the recurring "What do you do now?" wheel, storylines, evolution, and the legacy card.
- [Artwork provenance](docs/reference/ARTWORK.md): the original illustration and generation prompt.
- [Reference notes](docs/reference/REFERENCES.md): primary franchise references and API documentation.

The universe catalog and prerequisite map were authored before the engine and interface. They are generated from the same data that the game consumes.

## Content changes

Edit `data/authoring/base-authoring.mjs`, then run `npm run catalog` and `npm test`. The authoring helpers emit plain `data/catalog.json`; no authoring code runs in the browser. To add a universe, add its universe record, identities, tags, conditional wheels, and optional forms. The generic engine does not require a universe-specific code branch. Keep transformation parents earlier than children. See the extension test for a working example.

## Fan-project scope

This is an unofficial fan project with original interface art and generated character designs. Recognizable franchise names belong to their respective owners; no official affiliation is claimed. Crossovers, numerical balancing, inherited access gates, and original techniques are FATEBOUND rules. Mythic Realms and Riftborn are original settings. Dragon Ball GT forms are a separate alternate-continuity branch.

Combat scores normalize gameplay; they are not canonical power rankings or physical measurements. Transformation costs are described but there is no battle simulator. Characters are stored per browser/origin, with no cloud sync or account system.

Reaction developer tools: open **Reactions > Developer lab** to audition individual assets, captions, all 11 presets and sounds, or inspect weighted rule selection against editable build context. See [the reaction library guide](docs/systems/REACTIONS.md).
