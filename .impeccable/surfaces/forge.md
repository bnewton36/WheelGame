# Forge

Mode: Operate. Desktop-first scope; phone-specific refinement remains deferred.

The user rejected the dark/gold dashboard styling after seeing it rendered, calling it "AI slop UI". This pass replaces that visual treatment while keeping generation rules, collections, ratings, keyboard fixes, and conditional paths intact.

## Direction contract

THESIS: The wheel is the working game, rather than decoration inside a marketing page. Remove the promotional hero, generic fantasy ornament, and unrelated example portrait from generation.

OWN-WORLD: A bright character-drafting screen: cool white workspace, ink-blue navigation, readable dark sans-serif type, distinct colored outcome wedges, and a coral landing pointer. Colors identify outcomes; borders divide working areas rather than wrapping every group in a card.

STORY: Set optional origin filters, spin, read the outcome and its probability, then inspect a finished character. Unavailable portraits stay honestly unavailable.

FIRST VIEWPORT: Compact navigation and horizontal origin controls. A roughly 500px wheel fills the main left work area, with spin controls immediately beneath. The right column shows the latest roll and complete eligible outcomes with matching colors. The finished state replaces the wheel with the character sheet.

FORM: Wheel-led game workspace. seed: none (unavailable). The concept-seed attempt failed because the helper engine is not installed and its cache is not writable. This is an agent-selected working direction in response to the user's rejection, not a user-approved reference or catalog assignment.

FINISH: The independent review requested three fixes: honest missing-portrait fallback, unobstructed repeat action, and removal of a redundant initial label. The verdict in `.impeccable/review/verdict.md` scores all three resolved and records `ship` for that fix list. This is not user approval of the visual direction. DESIGN.md and `.impeccable/design.json` record the implemented system. No new raster assets were created; the original guide image remains in Collection with its existing provenance.

Validation: 19 core tests and 13 browser checks pass. Browser captures cover initial, active, completed, and missing-portrait desktop states, plus a narrow-layout regression check. The 500px wheel and spin controls fit a 1440×900 viewport; shorter desktop windows may require scrolling. Dedicated phone refinement remains deferred.
