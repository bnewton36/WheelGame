# FATEBOUND — Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

FATEBOUND supports people creating and collecting original characters inspired by anime and fantasy universes.

Open decision: whether casual anime fans rolling characters for fun, roleplayers building characters for stories or campaigns, or both equally should be the primary audience. No narrower audience, age range, or campaign workflow has been confirmed.

## Product Purpose

Create a large anime and fantasy multiverse character generator where a character's origin determines meaningful opportunities, limitations, abilities, and transformations.

The central workflow is to choose or roll an origin, spin eligible conditional wheels, discover awakenings, inspect the completed character and its ratings, and retain it in a collection. An optional AI portrait combines the character's actual traits into an original design.

Product success means a player can complete a coherent character, understand why its abilities and transformations are available, distinguish its strength from its rarity, and save or export the result. No numerical adoption or retention targets have been established.

## Positioning

The defining mechanism is a shared, data-driven generator spanning recognizable franchise power systems, with ancestry and affinity gates, transformation prerequisite trees, rare curated hybrid identities, and cross-universe power combinations.

Raw power, combat effectiveness, potential, and statistical rarity are separate measures. Rare results are not automatically stronger characters. Cross-universe scores are FATEBOUND gameplay rules, not canonical power rankings.

This describes the intended product mechanism, not a verified claim of market exclusivity.

## Operating Context

The existing implementation is a responsive browser application written in plain HTML, CSS, and JavaScript, served locally by a Node.js server. It has no runtime package dependencies. Development browser tests use Playwright.

Run `npm.cmd start` and open `http://localhost:4173`. The application currently provides four surfaces: Forge, Collection, Universe codex, and Ascension paths. The rules dialog explains generation and ratings.

Players may leave origin choices random or pin a universe or identity. Manual spins expose each stage; auto-forge advances through the same rules. Optional seeds reproduce generation paths. Unfinished progress and completed collections are stored in the browser. Completed characters can be named, reopened, exported, and imported.

The current release is local-only. A static build supports generation and collection features but needs the local Node endpoint for in-game AI portraits. Hosting, accounts, and cloud synchronization are not established product commitments.

## Capabilities and Constraints

- Cover Dragon Ball, Bleach, Naruto, One Piece, Hunter × Hunter, Jujutsu Kaisen, Black Clover, Demon Slayer, and additional anime/fantasy settings.
- Provide at least 100 selectable race, species, and clan outcomes. Keep species, clans, inherited ancestries, and hybrids explicitly distinguished.
- Trigger franchise-specific wheels through race, ancestry, or power-system affinity. An acquired affinity must not silently grant a biological lineage.
- Require meaningful prerequisites for unique abilities and transformations. Include detailed paths for Saiyans, Shinigami, Arrancar, Hollows, Quincy, and other applicable identities.
- Support rare hybrid identities and cross-universe combinations with explicit compatibility and balance rules. The current implementation uses curated hybrid records, rather than arbitrary combinations of any two races.
- Keep raw power, combat effectiveness, potential, and statistical rarity independently understandable. The current rarity measure describes the exact ordered generation path, conditioned on selected filters; pinned choices do not add rarity.
- Preserve animated wheel interactions, rare-result emphasis, character collections, and final ratings in future changes. Respect reduced-motion preferences.
- Keep new universes, identities, abilities, wheels, and transformations in content data so they can be added without franchise-specific engine changes.
- Maintain the complete supported universe catalog and conditional/prerequisite map alongside content changes. The initial catalog and map were created before engine implementation.
- Generate portraits from earned traits, anatomy, equipment, and active transformations. Label guide artwork separately from a player's generated portrait.
- AI portraits currently require a server-side `OPENAI_API_KEY`, may incur provider charges, and use a local image cache. The rest of the generator and portrait-prompt export work without that service.
- Collections are browser-local. JSON backups contain character records and portrait references, not image bytes. Moving generated images requires copying their files separately.
- Transformation costs and counters are descriptive encounter constraints. The product currently has no battle simulator, public ranked mode, or canonical matchup adjudication.

The workspace initially contained no existing game source. The user explicitly authorized a new implementation here; there is no legacy build or collection migration to claim as completed.

## Brand Commitments

- Product name: **FATEBOUND**. The implementation uses **The Multiverse Forge** as its descriptor.
- Use original interface artwork and original generated character designs.
- Treat recognizable franchise content as an unofficial fan-project feature. Do not imply official affiliation, endorsement, or ownership of franchise names.
- Distinguish franchise-inspired concepts from original FATEBOUND techniques, crossover identities, access rules, and balancing decisions.
- Keep alternate-continuity material identified where relevant, including Dragon Ball GT transformation branches.

The current interface has an established visual implementation, but this product record does not authorize a redesign or make its palette, typography, or layout permanent requirements. No additional voice or aesthetic direction has been confirmed.

## Evidence on Hand

- `README.md`: local operation, portrait configuration, backup behavior, and release scope.
- `data/authoring/base-authoring.mjs` and `data/catalog.json`: authored content and the runtime catalog. At initialization, the catalog contains 152 identities across 12 universes, 24 discipline wheels, and 58 transformations. These are current inventory counts, not expansion limits.
- `docs/reference/UNIVERSE_CATALOG.md`: all supported identities, weights, tags, and visual traits.
- `docs/reference/CONDITIONAL_MAP.md`: wheel triggers, outcome gates, transformation parents, probabilities, and limitations.
- `docs/ARCHITECTURE.md`: engine contracts, probability semantics, rating formulas, persistence, and portrait handling.
- `docs/reference/REFERENCES.md`: consulted reference pages. These do not establish the game's numerical balancing or crossover rules as canon.
- `public/images/rift-wanderer.png` and `docs/reference/ARTWORK.md`: the original generated guide illustration and its prompt/provenance.
- `tests/` and `tests/e2e/forge.spec.js`: engine, server, storage, and browser verification. The prior implementation pass reported 19 engine/storage/server tests and 7 browser tests passing; this is a historical result, not a substitute for rerunning relevant checks after changes.

Live portrait generation was not verified with a configured provider key during the implementation pass. There is no established user research, public deployment, official franchise endorsement, or measured product-outcome evidence to present as proof.

## Product Principles

1. Make discovery entertaining while keeping eligibility, odds, and prerequisites explainable.
2. Let ancestry and training shape a coherent character; make crossover exceptions explicit.
3. Separate strength, practical effectiveness, growth potential, and rarity.
4. Preserve player progress and provide usable backups and recoverable failure states.
5. Expand through shared content definitions, original artwork, and honest fan-project labeling.

## Open Decisions

- Primary audience priority: casual character collectors, roleplayers, or both.
- Future distribution: personal local use versus a hosted service.
- Whether narrative/campaign features, sharing, or cloud collections should become part of the product.
- Any audience-specific accessibility needs or formal conformance target beyond the existing keyboard, responsive-layout, and reduced-motion support.

These are unresolved choices, not requirements to implement. Future work should not infer approval for them from their inclusion here.
