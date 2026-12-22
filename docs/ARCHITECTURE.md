# Engine and rating specification

## Content boundary

`data/authoring/base-authoring.mjs` is a content-authoring source. `scripts/build/build-catalog.mjs` emits `data/catalog.json`, the complete universe catalog, and the conditional/prerequisite map. The browser and server both consume the same JSON. `src/core/engine.js` implements generic predicates, pool selection, sequencing, effect application, ratings, record replay, and portrait prompt composition.

Records:

- Universe: `id`, `name`, `weight`, `system`, `description`, `color`.
- Identity: `id`, `name`, `universe`, `kind`, `tags`, `weight`, `base`, `appearance`, `note`. `kind` distinguishes species, clan, ancestry, and hybrid.
- Wheel: `id`, `name`, `requires`, `options`.
- Outcome: `id`, `name`, `weight`, `requires`, `tags`, `bonus`, `description`, `appearance`.
- Transformation: `id`, `name`, `family`, `requires`, `parents`, `bonus`, `chance`, `cost`, `appearance`, optional granted `tags`.

Predicates support required `tags`, stat minimums (`min`), nested `all`, `any`, and `not`. Empty predicates are true. Parents are an AND condition. Catalog validation rejects duplicate IDs, invalid weights, invalid stats/operators, absent universes, and out-of-order/cyclic parents.

## Generation state

A character contains a version, independent collection ID, display name, creation time, selected filters/seed, universe and identity IDs, inherited/earned tags, trained stats, selected abilities, unlocked forms, ordered history, log probability, completion flag, and optional portrait reference.

The engine scans eligible unconsumed wheels in data order. Consumed wheels never repeat. Outcomes can unlock later wheels through tags. Transformation nodes are considered after discipline/equipment wheels and must satisfy every parent and predicate. A form's bonus does not raise the trained stats used to unlock later forms. Later ancestry grants can expose an earlier still-unconsumed wheel, so the scan is recalculated after each result.

Normal spins use browser cryptographic randomness. A user-provided seed uses a deterministic PRNG for reproducible roll paths. Random values are consumed for every wheel, including pinned/single-option wheels, so a resumed seeded run can advance the PRNG by its history length. Names, timestamps, collection IDs, and AI images are not seeded.

There is no arbitrary second-race roulette: rare hybrid outcomes are curated data records with merged ancestry and system tags, explicit appearance, and original crossover labels. A separate 8% convergence wheel can add one absent foreign power-system affinity to any identity. Affinity grants system access, not a clan or biological trait. Reiryoku affinity, for example, permits spiritual discipline but does not grant Quincy lineage or a Zanpakuto.

## Probability and rarity

Each eligible outcome has probability `weight / sum(eligible weights)`. Universe and identity are separate rolls. The default universe weights are 10 each, except Riftborn at 2; with this catalog, Riftborn is 2/112. Within a chosen universe, identity odds use only that universe's pool.

Convergence is 92% native and 8% split across absent affinities. Transformation wheels are success with their declared `chance` versus dormant with `100 - chance`. Ineligible/locked wheels are not rolled and do not affect probability. Deliberately pinned choices have probability 1.

`logProbability = sum(log10(p_i))`. Rarity bits are `-logProbability / log10(2)`. Reciprocal odds are `10^(-logProbability)`, formatted using scientific notation for large values. These are the **conditional probability of one exact ordered generation path**, given the user’s filters and this algorithm. They are not aggregate odds of an identity, power class, final equivalent build, or a random seed. Longer paths can have more rarity bits. Seeded outcomes are deterministic; displayed odds describe the equivalent unseeded process.

Rare-result visual emphasis triggers at a per-spin conditional probability of 8% or less, excluding pinned outcomes. The wheel's sector sizes and stopping position use the same eligible weights as sampling.

## Four independent ratings

All trained stats range from 0 to 100. Race baselines plus aptitude, training, catalyst, ability, and equipment bonuses produce the trained stat vector. Transformation effects apply only to displayed effective stats, never prerequisite checks.

For rating, group unlocked forms by `family`, retain the form with the highest sum of bonuses in each family, and select at most three families by that sum. Add 45% of those forms’ bonuses and clamp each stat to 0–100. This prevents predecessor/descendant stacking and constrains cross-system accumulation. Subtract 5 control for every power-system affinity beyond the first.

| Rating | Definition |
|---|---|
| Raw power | Round(0.60 × power + 0.40 × durability) |
| Combat effectiveness | Round(0.25 × power + 0.20 × speed + 0.15 × durability + 0.15 × control + 0.20 × skill + 0.05 × will) |
| Potential | Trained potential stat, capped at 100; no current-form bonus |
| Statistical rarity | Path surprisal in bits, plus reciprocal conditional path odds |

Combat grades: D 0–34; C 35–49; B 50–64; A 65–79; S 80–89; SS 90–100. Rarity never contributes to combat or potential. These are fictional gameplay normalization rules, not canonical comparisons.

Upkeep costs, environmental dependencies, lifespan consequences, vow penalties, and counters are visible descriptive constraints. They are not simulated turn-by-turn. Anti-Magic excludes Spirit Dive. Unstabilized Hollow/Quincy combinations suppress Quincy-specific access. Curated stable hybrids carry the stabilization tag. Positive-energy self-healing is excluded for cursed-spirit ancestry.

## Persistence, backups, and portraits

`fatebound.collection.v1` stores completed characters in a versioned envelope. `fatebound.active.v1` stores unfinished progress. Completion upserts the character ID rather than duplicating it. Opening a collection entry restores its record. Import validates and replays every character history before saving; invalid backups leave the existing collection intact. Read errors do not silently erase unknown or malformed storage. Quota failures instruct the user to export.

The API reconstructs a character from its selected origin and legal ordered history, rather than trusting client-provided stats, tags, or prompt text. This is content validation, not an anti-cheat service: there is no public ranked mode. Portrait prompts include the identity's anatomical description, current systems, rolled techniques/equipment, and active transformations. The original guide illustration is labeled separately.

The local Node server has no runtime dependencies. Static serving permits only public UI/content assets and generated portrait filenames; dotfiles, source authoring files, credentials, and server code are not served. The portrait provider key stays in the process environment. Images are PNG-validated, cached by prompt/model hash, and stored outside the static build. Timeouts, missing keys, provider errors, and rate limits produce recoverable errors without discarding a character.

## Verification

`npm test` covers weighted draw boundaries and distribution, deterministic seeds, pinned odds, ancestry/system separation, parent graphs, conflicting systems, anti-magic, score separation, all identities finishing, legal generation witnesses for all 58 transformations, history replay, portrait input integrity, server errors/cache, persistence, and a new universe added without engine edits.

The browser suite exercises desktop/mobile rendering, spinning, auto-forge, rename/persistence, collection import/export, codex selection, paths, and portrait setup messaging. Browser dependencies are development-only; the game itself needs no package installation.
