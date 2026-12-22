# Wheel and repository audit — 21 December 2026

The current working tree runs successfully, and its feature folders are a sound direction. The main risks are incomplete Git staging, stale build output, several wheel lifecycle/layout defects, and inconsistent ownership of generated files and documentation. Another broad folder shuffle would not address these problems.

This is an investigation of the existing, already-modified workspace. No gameplay fixes, source moves, staging, commits, deployments, or asset removals were performed. Diagnostic scripts and raw evidence are local under `.runtime/audit-2026-12-21/`. Existing review captures were backed up before browser tests and restored afterward.

**Implementation integrity verdict:** Pass for a coherent, product-specific interface and separated outcome/rendering logic. Fail for release readiness of the current staged snapshot and incremental build output. These are different from the working tree, which passed its existing tests.

**Technical interface health**

| Dimension | Score / 4 | Evidence |
|---|---:|---|
| Accessibility | 2 | Keyboard focus, live announcements, textual odds and initial reduced motion work; changing reduced motion while running does not update spin timing; footer contrast narrowly misses AA. |
| Performance | 3 | Bounded particles, cached geometry and visibility handling are tested. Large wheels and eager module/data loading leave room for improvement. |
| Theming | 3 | The dark identity is coherent. Tokens coexist with repeated literal colors and layered overrides; no theme-switch feature is assumed. |
| Responsive design | 2 | Desktop and ordinary phone portrait work; short portrait and landscape have verified sizing problems. |
| Implementation integrity | 2 | Outcome selection and presentation remain independent, but dense-wheel effects, busy-state refresh and documentation contracts diverge. |
| **Total** | **12 / 20** | **Acceptable; significant targeted work remains.** |

This is an engineering assessment, not WCAG certification. The Impeccable launcher could not initialize its external engine cache, so its detector did not run. Source inspection and headless Edge/Playwright supplied the evidence. No physical phone, screen-reader session, Safari/Firefox run, pixel-level canvas contrast scan, or live AI-provider/deployment test was performed. Viewport emulation is not a touch-gesture test.

**Findings: 14 total — 0 P0, 4 P1, 10 P2, 0 P3.** P1 items should be resolved before release; P2 items have usable workarounds or are maintenance risks.

| ID | Priority | Finding |
|---|---|---|
| O1 | P1 | Staged renames omit the working-tree path fixes. |
| O2 | P1 | Rebuilding retains obsolete files and retired assets. |
| W1 | P1 | Live reduced-motion changes do not update spin behavior. |
| W2 | P2 | Wheel sizing fails on short portrait and landscape viewports. |
| W3 | P2 | Codex controls stay disabled after an in-progress spin ends. |
| W4 | P2 | The 320-option ability wheel is visually unreadable on mobile. |
| W5 | P2 | Optional WebGL effects omit most eligible sectors on large wheels. |
| W6 | P1 | Small footer text falls below the AA contrast threshold. |
| O3 | P2 | Ignored local-only source media remains tracked. |
| O4 | P2 | Production output has an overly broad source boundary and unused CSS. |
| O5 | P2 | Feature folders hide a central application controller with too many responsibilities. |
| O6 | P2 | Design, behavior and provenance references have drifted. |
| O7 | P2 | Test evidence, CI and verification entry points need a consistent policy. |
| O8 | P2 | A retained asset tool depends on a retired runtime file. |

**O1 — P1: the staged snapshot is broken**

Location: Git index; staged `package.json`, `playwright.config.js`, and imports throughout `src/`, `scripts/`, `tests/` and `worker/`. Category: repository integrity.

There are 102 staged renames with zero staged text changes. Their import/path repairs are in the unstaged working tree. A read-only import scan of the index found **123 unresolved import occurrences in 43 files**, before checking HTML and server entry points. The staged build command still points to nonexistent `scripts/build.mjs`; staged Playwright configuration still points to `./e2e` after that folder moved to `tests/e2e`.

Impact: a commit of the current index will not reproduce the passing local workspace. Recommendation: review and stage each rename with its path/configuration changes as one coherent migration, then validate that staged/exported tree. Do not use a blanket stage operation that sweeps in unrelated captures or media. The audit intentionally left the index unchanged.

**O2 — P1: build output is cumulative rather than reproducible**

Location: `scripts/build/build.mjs:16–20`. Category: build integrity.

The builder creates `dist`, removes a short list of lab files, then copies into existing directories. It does not remove general obsolete paths. After running the build, the existing output contained **173 files / 16,049,731 bytes**, compared with **113 files / 11,603,833 bytes** for the same inputs built into a fresh isolated directory: **60 extra files and 4,445,898 extra bytes**.

Examples include `dist/src/wheel-renderer.js` alongside the relocated version, `dist/public/rift-wanderer.png` alongside `public/images/rift-wanderer.png`, old documentation paths, and retired `worst-race.jpg`/GIF and other reaction frames. Stale files are present in the directory Wrangler is configured to publish. They are not necessarily requested by the game, but they remain part of the publishable artifact.

Recommendation: produce a fresh build directory with a guarded, workspace-contained cleanup or replacement step. Test an incremental build after a source file is renamed/deleted, and compare its file manifest with a clean build. Preserve development/production exclusion checks. Do not treat a successful exit code as proof that obsolete content was removed.

**W1 — P1: reduced motion is sampled only once by the application**

Location: `src/app.js:80,173,196`; `src/wheel/wheel-renderer.js:15`. Category: accessibility/motion.

The renderer listens for media-query changes, while the application stores `const reduced` at module initialization. Reproduction: open with normal motion, change the emulated system preference to reduced motion, then spin. The media query reports `true`, but the application still plans a **2,870 ms / five-turn** spin. Rotation advanced from 21.07 to 29.42 radians between samples 600 ms apart.

Impact: the user's new motion preference is ignored until reload. Recommendation: share a live motion preference across spin scheduling, reveal timing and effects, and define how an already-running spin safely finishes when the preference changes. Test both change directions and mid-spin changes. Relevant guidance: animation from interaction, WCAG 2.3.3 (AAA); this finding is not presented as an AA failure. Suggested command: `$impeccable harden`.

**W2 — P2: height constraints produce a miniature landscape wheel**

Location: `public/styles/spinner.css:4,9–10`. Category: responsive design.

Measured layouts:

| Viewport | Canvas | Spin button bottom | Result |
|---|---:|---:|---|
| 1440 × 900 | 615 × 615 | 845.5 px | Main action visible. |
| 390 × 844 | 390 × 390 | 661.1 px | Main action visible. |
| 320 × 568 | 320 × 320 | 645.4 px | Action below the first viewport. |
| 844 × 390 | 90 × 90 | 353.5 px | Wheel face is only about 70 px across; labels are illegible. |
| 768 × 1024 | 680 × 680 | 943.5 px | Main action visible. |

`calc(100svh - 300px)` collapses landscape sizing, while the mobile width override ignores the short portrait height. No document-level horizontal overflow occurred in these five layouts. Scrolling is a workaround on short portrait; the landscape face needs a meaningful minimum size or an orientation-aware layout. Preserve weighted geometry. Suggested command: `$impeccable adapt`.

Local evidence: [landscape capture](../../.runtime/audit-2026-12-21/forge-844.png), [short portrait capture](../../.runtime/audit-2026-12-21/forge-320.png).

**W3 — P2: completion does not refresh busy-dependent controls on other tabs**

Location: `src/app.js:92,185,205,269,288–290`. Category: implementation integrity.

Reproduction: start a normal spin and open Universe codex before it ends. All **152** origin buttons are disabled. When the spin completes, `aria-busy` becomes false but all 152 remain disabled. Typing in the codex filter redraws them and restores access. Collection actions use the same snapshot-of-busy rendering pattern; the codex case was reproduced directly.

Recommendation: update busy-dependent controls centrally or refresh the currently visible view when a spin settles, including error paths. Keep the current guard against replacing the character during a spin. Suggested command: `$impeccable harden`.

**W4 — P2: dense wheels cease to communicate visually**

Location: `src/wheel/wheel-geometry.js:37–45`; ability wheel `gift-1`. Category: responsive design/readability.

A legitimate seeded character reached a **320-option** wheel. The small-sector label branch uses at most 11 logical pixels on a 1000-unit canvas: at 390 CSS px that is at most **4.29 CSS px**, and often less. Many names are omitted entirely. A 1.4-unit sector stroke also overwhelms the narrowest fills, creating a dark-looking cluster of tiny slices. Desktop/mobile captures confirm the effect.

The textual odds inspector remains functional and exposes all 320 names, so this is not a missing-content or wrong-probability defect. Recommendation: introduce a deliberate dense-wheel presentation threshold, retain exact arcs, emphasize the pointer's current item and winner, and improve the searchable/inspectable list rather than attempting hundreds of microscopic labels. Suggested command: `$impeccable clarify`.

Local evidence: [320-option mobile capture](../../.runtime/audit-2026-12-21/large-wheel-mobile.png). The visible performance overlay is explicitly enabled diagnostic UI.

**W5 — P2: the optional WebGL budget silently drops sector effects**

Location: `src/vfx/geometry.js:22`; `src/vfx/index.js:102–110`; `src/wheel/wheel-renderer.js:40–54`. Category: rendering integrity/performance.

The WebGL table holds **24** sectors. The observed ability wheel had **152** sectors eligible for a shader preset; the table retains 24 and omits 128. When the WebGL layer is active, Canvas material/aura rendering is skipped for the whole wheel, so omitted sectors do not receive the normal per-sector fallback. A burst for an omitted ID returns without effect.

This is a deliberate fixed budget, not a probability error, and affects the opt-in `?vfx=1` path. Its incomplete coverage is not communicated. Recommendation: define a dense-wheel fallback, render omitted sectors through a cheaper path, or choose a budget strategy that guarantees winner emphasis. Add a real large-wheel case to VFX coverage; synthetic few-sector demos cannot establish parity. Suggested command: `$impeccable optimize`.

**W6 — P1: footer text narrowly misses WCAG AA contrast**

Location: `public/styles/spinner.css:6`. Category: accessibility/theming.

Computed footer text is `rgb(115,115,127)` on black, at 10 px. Its calculated contrast is **4.4877:1**, below the **4.5:1** requirement for normal text under WCAG 1.4.3 (AA). It must not be rounded up to a pass. This is a small, localized correction; sampled phase labels, counts and spin notes exceeded 4.5:1. Recommendation: adjust the shared muted/footer color and verify the computed result. Suggested command: `$impeccable polish`.

**O3 — P2: ignore rules do not remove already-tracked media**

Location: `.gitignore:16–19`; `design/reaction-packs/`. Category: repository hygiene.

`git ls-files -ci --exclude-standard` reports **13 files**: 12 reference frames and `source/FATEBOUND-reaction-packs.zip`. Comments say these are local-only and not in the repository, but they remain in the index. The large 130.95 MB local MP4 is ignored; it was not identified as tracked.

Recommendation: choose a clear source-retention policy. If local-only is intended, remove the selected files from tracking while preserving local originals; otherwise correct the ignore rules and documentation. This audit neither deleted originals nor changed tracking. Git history retention is a separate decision, not an implied cleanup action.

**O4 — P2: clean output still includes non-runtime and unused files**

Location: `scripts/build/build.mjs:19`; `public/styles/`; `src/abilities/ability-service.js`. Category: packaging/ownership.

Even a fresh build copies all of `src` and `docs` except a filename denylist. It includes the server/worker-only ability provider service, Markdown source documentation, and `public/styles/styles.css` plus `refinements.css`, neither of which has a reference in the inspected application, labs, scripts, tests or docs. Their mere presence is not a secret leak: provider credentials come from environment configuration. The concern is unclear distribution scope and future accidental inclusion.

Recommendation: document the browser/server/shared boundaries and use an explicit build allowlist or dependency-based manifest. Review the two unreferenced stylesheets for archival/removal. Keep `game.css`: it is an active base stylesheet, despite its older visual rules. `src/wheel/wheel.js` is an unused public barrel in the current app, but that alone is not proof it should be deleted.

**O5 — P2: folder separation has not yet separated application ownership**

Location: `src/app.js`; compressed source/CSS style across the project. Category: maintainability.

`app.js` is about **38.9 KB in 320 lines**, with a longest line of **1,212 characters**. It coordinates run state, rendering, tab navigation, creation/journey spins, commentary, persistence, collection import/export, portraits and ability writing. Moving dependencies into folders improves discovery but leaves these lifecycle dependencies centralized. The stale busy-state and motion preference defects illustrate the cost.

Recommendation: first extract a shared run/spin controller, then collection and portrait controllers, keeping pure rules in `core`. Establish formatting conventions separately from behavioral changes so reviewable diffs remain small. Do not split merely to reduce file length or move every template at once.

**O6 — P2: there is no fully current behavior/design reference**

Location: `DESIGN.md:156,158,246`; `README.md:9`; `.impeccable/surfaces/spinner.md:19`; `.impeccable/design.json:973,1090`; `docs/systems/SPINNER.md`; `data/authoring/ability-authoring.mjs:77–81`.

Specific drift:

- DESIGN still describes 2400 ms manual / 850 ms automatic quartic spins, while implementation and PACING describe the 2870 ms reference curve and presets. Claims about deferred work must be reconciled without inventing user approval.
- The documented stylesheet order stops at spinner CSS; `index.html` also loads profile and journey CSS afterward.
- Active design metadata references `src/wheel-fx-registry.js` and `/public/fx-lab.html`, which moved. The reactions surface also refers to the old `docs/REACTIONS.md` location. Historical review records may retain historical paths; active briefs should not.
- SPINNER describes FX tiers as individual eligible-pool probability. Ability wheels intentionally use the cumulative share of equally scarce-or-scarcer abilities for FX/reactions. The inspector can therefore show `0.017343% · Divine`, although the documented individual-probability table would imply Boundless. The displayed probability and engine sampling are correct; the explanation is incomplete. This is not evidence of dishonest RNG.

Recommendation: make current system docs the behavioral authority, distinguish implementation status from visual approval, document the two probability concepts, and refresh active design metadata after path moves. Source provenance strings explicitly describing earlier locations are historical evidence and should not be mechanically rewritten. Suggested command: `$impeccable document`.

**O7 — P2: passing tests do not yet define a repeatable release check**

Location: `package.json`; `playwright.config.js`; `tests/e2e/*.spec.js`; `.impeccable/review/`. Category: verification organization.

The package provides unit tests and a build command, but no consolidated verification entry point or repository CI workflow was found. Playwright requires installed Edge via a hard-coded channel. Many browser tests write directly into tracked review images and a performance JSON file; these captures are evidence, not screenshot assertions. Routine verification therefore changes review artifacts, and timing/visual failures can be confused with intentional baseline updates.

This run also waited at server teardown after all 56 cases had reported success. Stopping only the audit-owned local server released the runner; its final report and `.last-run.json` both marked the suite passed. The enclosing PowerShell session returned exit code 1. Treat this as a host/process-cleanup limitation to investigate, not a failed browser assertion or a verified cross-platform application defect.

Recommendation: define one release check for unit tests, browser tests, generated-content drift, a clean build and its manifest. Make browser choice configurable for CI. Send ordinary captures to ignored test output; promote approved evidence deliberately with viewport, revision and capture metadata. Add coverage for live motion changes, navigation during spins, short/landscape layouts and large ability wheels. Preserve the existing seeded parity, storage and landing checks.

**O8 — P2: a retained asset script cannot run from current source inputs**

Location: `scripts/reactions/extract-reaction-silhouette.mjs:8`.

The script reads `public/reactions/memes/worst-race.jpg`, which no longer exists in the source tree. A reference copy exists under `design/reaction-packs/reference-media/negative-aura/`; stale `dist` output also happens to retain the retired runtime file. The script is not part of the normal build, so passing builds do not validate this maintenance path.

Recommendation: either mark the extractor as historical/retired or accept an explicit source input from the design source area and document its output/provenance. Do not restore the retired image to public runtime assets just to satisfy the tool. Add a small tool inventory explaining prerequisites and whether each script remains supported.

**Folder audit and recommended ownership**

| Area | Current assessment | Recommended boundary |
|---|---|---|
| Root | Small and understandable: page, server, package/config files, README/PRODUCT/DESIGN. | Keep the root as the entry point; avoid another broad relocation. |
| `src/core/` | Pure rules and records are well tested. | Keep browser DOM and provider calls out. |
| `src/wheel/` | Geometry, spin, materials, particles and pacing are meaningfully separated. | Add clear lifecycle ownership; document how Canvas and optional VFX divide work. |
| `src/ui/` | Forge/spinner views are separate. | Extract controllers from app gradually; keep templates near their feature. |
| `src/abilities`, `journey`, `reactions`, `commentary`, `audio`, `vfx` | Feature grouping is useful. | Distinguish browser/shared/server-only files, especially ability service code. |
| `src/labs/` + `public/labs/` | Clear development playground pairing; clean production build excludes them. | Retain isolation and test it from fresh output. |
| `data/authoring/` | Human-edited sources are separated from runtime catalog. | Keep generated `data/catalog.json` explicitly generated and drift-checked. |
| `public/` | Runtime styles, media, audio and commentary are grouped. | Ship only runtime material; keep provenance adjacent and archive unused styles deliberately. |
| `scripts/build`, `content`, `measure`, `reactions` | Categories are appropriate. | Add supported commands, prerequisites, inputs/outputs and retirement status. |
| `tests/unit`, `tests/e2e` | Correct split; 12 unit files and 11 browser spec files. | Add release orchestration and place transient captures outside tracked evidence. |
| `docs/systems`, `reference`, `vfx` | Navigation and generated references are clear. | Keep system guides authoritative; mark generated references and historical measurements. |
| `design/reaction-packs/` | Suitable source/reference location, but tracking policy contradicts comments. | Separate retained sources from runtime outputs explicitly. |
| `artwork/` | Empty. | Remove locally when convenient; Git does not track the empty directory. No new content home is needed. |
| `.impeccable/` | Design metadata and historical evidence are useful. | Refresh active paths; avoid automatic replacement of approved review evidence. |
| `.runtime/` | Appropriate ignored local diagnostics/cache space. | Document that portraits here may be valuable user data; never blanket-delete this directory. |
| `dist/` | Ignored/generated, but currently accumulates stale content. | Make it disposable and reproducible; publish only verified fresh output. |
| `worker/` + `wrangler.jsonc` | Optional deployment adapter is separate. | Keep explicit deployment-specific verification; local server tests do not validate it. |
| `.agents/` + `skills-lock.json` | Local agent tooling is separate from game code. | Keep tooling separate from runtime packaging and product ownership. |
| `node_modules/`, test output | Correctly ignored dependencies/artifacts. | Recreate from lockfile; retain diagnostics only as needed. |

Source inventory at audit start: 54 files in `src`, 53 in `public`, 8 in `data`, 13 scripts, 23 test files, and 15 documentation files. Source media dominates disk use in `design`; it does not dominate the initial page request. The measured application load had 57 resource requests and about 2.10 MB of decoded response bodies, including a 1.43 MB catalog. These are local measurements, not mobile-network or cross-device benchmarks.

**Verification and positive findings**

- `npm.cmd test`: **109 passed, 0 failed**. Includes exact weighted boundaries, tiny-sector landing, deterministic replay, engine/effects RNG separation, profile compatibility, all identities finishing, journey replay, persistence and server contracts.
- `npx.cmd playwright test`: **56 passed, 0 failed**, using installed Microsoft Edge and Node 24.22.0. Covers creation, journey, audio, commentary, reactions, pacing, profiles and both rendering paths. Raw output is in `.runtime/audit-2026-12-21/e2e.log`.
- `npm.cmd run build`: passed. Fresh isolated build also passed and excluded development labs/reveal code; the dirty-versus-clean difference is finding O2.
- Regenerated `data/catalog.json`, `UNIVERSE_CATALOG.md` and `CONDITIONAL_MAP.md` in an isolated directory: **all byte-identical** to the working source outputs.
- Working-tree import and local Markdown-link scans found no missing targets within the inspected files. The separate index scan failed, as described in O1. Literal metadata paths were checked separately.
- Targeted browser probes produced no page errors or failed HTTP requests on the ordinary Forge checks; keyboard focus returned to Spin and the completed roll persisted.
- Exact odds and full-name inspection work even for the 320-option wheel. Game outcomes are selected before animation and are not chosen by the renderer.
- Source boundaries and runtime credentials were reviewed without reading private environment files or making paid provider requests. No new external dependencies were installed.

Potential false positives were excluded: the visually hidden skip link is deliberately tiny until focused; a 23 px brand link needs spacing/exception analysis before calling it a target-size failure; optional WebGL calm animation is intentional and distinct from the live spin preference defect; historical provenance paths are not broken runtime imports; generated catalog files belong in the repository if that is the chosen no-install runtime workflow.

**Recommended sequence**

1. Make the migration commit reproducible: review index versus working tree, include path fixes, establish tracked-media policy, and verify the exact proposed snapshot.
2. Fix clean build semantics and add an obsolete-file regression check before relying on `dist` for distribution.
3. Address W1 and W3 with `$impeccable harden`, then W2 with `$impeccable adapt`.
4. Resolve dense-wheel presentation with `$impeccable clarify` and WebGL coverage with `$impeccable optimize`; preserve sampling and weighted angles.
5. Extract controller responsibilities in small behavior-preserving changes. Separate formatting changes from functional changes.
6. Reconcile behavior/design references with `$impeccable document`; define tool support, capture ownership and the release verification entry point.
7. Finish contrast and presentation corrections with `$impeccable polish`, then rerun `$impeccable audit` and the release checks.

These actions can be handled separately or together. The current folder scheme should remain the basis for the work; functional lifecycle and reproducible outputs take priority over additional renaming.
