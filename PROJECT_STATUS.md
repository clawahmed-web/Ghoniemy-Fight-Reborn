# Project Status — Temporary Playable Roster

## Repository
- `clawahmed-web/Ghoniemy-Fight-Reborn`
- Branch: `main`

## Implemented
- Responsive browser shell and Canvas arena
- Three selectable temporary full-body vector fighters: EMBER, VOLT and ONYX
- Different temporary fighter health and movement profiles
- Character selection for both sides
- Local two-player mode
- Player versus CPU mode with Easy, Normal and Hard difficulty settings
- AI approach, attack and guard decisions
- Articulated full-body fighter rendering with head, face, hair, torso, arms, legs and boots; action poses respond to idle, Punch, Kick, Block, Special Attacks and defeat
- Procedural walk-cycle limb articulation and body bounce while moving; idle breathing remains separate
- Temporary jump pose with vertical lift and crouch pose with compressed body scale
- Improved punch, kick and special-attack anticipation/strike/recovery arcs with distinct windup and follow-through
- Separate keyboard bindings and automated tests for jump and crouch states
- Health bars, round count, wins, round continuation and match restart
- Short-lived hit and block impact bursts with six directional sparks, driven by confirmed combat-hit events
- Fixed timestep, viewport scaling, stage layer support
- Stage image layers validate decoded image dimensions and numeric settings, reject duplicate IDs, remain depth-sorted, support removal, and tile continuously across the viewport with depth-scaled camera parallax
- Camera follow validates target/smoothing values, validates and copies world bounds, clamps correctly when the world is smaller than the viewport, and supports clearing bounds
- Camera follow is connected to the live match and tracks the midpoint between both fighters across an extended arena, clamping at world edges while stage rendering remains screen-space with parallax
- Automated test coverage for core combat, player controls, HUD, fighter rendering, AI, camera, stage, sprite loading and combat rules
- Five original Ghoniemy source sheets are preserved unchanged and registered for idle, walk, jump, crouch and block
- Sprite loader supports per-clip source images, frame metadata, decode failure isolation and manifest validation
- Hit, victory and defeat animation clocks and state routing are integrated; matching approved artwork remains pending
- Round and full-match reset clear transient combat and terminal presentation state
- Dependency-free sprite manifest preflight validates safe paths, PNG signature, alpha-capable PNG encoding, frame-grid bounds, integer frame metadata, and explicit loop flags

## Controls
- Player 1: A/D move, W Jump, X Crouch, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Up Arrow Jump, M Crouch, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue/restart

## Temporary roster
- EMBER, VOLT and ONYX remain temporary vector-rendered test fighters, not canonical legacy characters or final art.
- Ghoniemy is available as a selectable fighter with the approved combat definition and five original source-sheet animations.

## Verification boundary
- GitHub Actions run #245 for commit `c40793a5ad2f730703fd3400d2acb76bd387baf8` completed successfully.
- The current manifest preflight checks that registered PNGs use an alpha-capable color type (grayscale+alpha or RGBA); it does not decode image pixels to prove that at least one pixel is transparent. It also validates integer frame metadata and explicit loop flags.
- Browser playtesting and visual QA have not yet been confirmed. Do not claim full release readiness until those checks are completed.

## Remaining
- Locate the original Khaled character sheets from prior work; none are present in the current repository tree.
- Add approved Ghoniemy Punch, Kick, Special Attacks, Hit, Victory and Defeat sheets, then register measured metadata and verify transparency/frame bounds.
- Confirm the full nine-character roster integration against GAMEPLAY_SPEC.md without inventing unresolved character-specific behavior.
- Verify player-vs-AI and local two-player modes end-to-end in a browser.
- Verify keyboard and touch control parity, desktop/mobile viewport behavior, console output and missing-asset handling.
- Add sound and complete mobile touch-control usability review.


## 2027-01-01 sprite intake workflow trigger coverage
- Updated `.github/workflows/sprite-asset-intake.yml` so edits to `tests/test_asset_queue.py` trigger the intake workflow, which already executes the Python packager regression suite.
- This closes a CI path-filter gap: the tests were present in the workflow but test-only changes did not previously match the push paths.
- Verification of the new HEAD's workflow run is pending; do not infer success from the previous run.


## 2027-01-01 PNG intake structure validation
- The unapproved sprite inbox packager now checks PNG chunk boundaries, per-chunk CRCs, a valid first IHDR with positive dimensions, at least one IDAT, an empty IEND, and no trailing bytes.
- Replaced the prior signature-only test fixture with a structurally valid 1x1 RGBA PNG and added a truncated-PNG rejection regression.
- These checks validate PNG container structure, not full pixel decompression, visual quality, or alpha transparency.
- Sprite Asset Intake run #10 passed the Python packager regression suite and cumulative ZIP/artifact steps on commit `ed1a7e5`.
- Main Tests run #275 passed `node --check src/main.js` and `npm test` on commit `7ccf21d`.
- Browser gameplay QA remains unconfirmed.
