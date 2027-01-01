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
- Stage image layers now validate decoded image dimensions and numeric settings, reject duplicate IDs, remain depth-sorted, support removal, and tile continuously across the viewport with depth-scaled camera parallax
- Camera follow now validates target/smoothing values, validates and copies world bounds, clamps correctly when the world is smaller than the viewport, and supports clearing bounds
- Camera follow is now connected to the live match: it tracks the midpoint between both fighters across an extended arena, clamps at world edges, and applies the world translation to fighter rendering while the stage remains screen-space with parallax
- Added stage regression tests for layer validation, ordering/removal, and parallax tiling
- Automated test coverage for core combat, player controls, HUD, fighter rendering and AI controller

## Controls
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue/restart

## Temporary roster
- EMBER: balanced profile, 100 health, 250 movement speed
- VOLT: quick profile, 92 health, 285 movement speed
- ONYX: heavy profile, 112 health, 215 movement speed

These are temporary vector designs created for testing. They are not claimed to be the user's final characters and can be replaced by the supplied references.

## Verification boundary
GitHub Actions is configured to run `npm test`. Browser playtesting and visual QA have not yet been confirmed. Do not claim full release readiness until those checks are completed.

## Remaining
- Verify runtime in a real browser and fix any integration defects
- Tune camera dead-zone and follow responsiveness after browser playtesting
- Added reusable sprite-sheet frame selection, looping/non-looping playback, registry support, and renderer integration that selects idle/walk/jump/crouch/punch/kick/block/special/hit clips when registered
- Procedural full-body renderer remains the automatic fallback whenever a character clip is not registered; no production sprite assets have been inserted yet
- Add clean production sprite frames after the temporary reference sheets are normalized; current placeholder motion remains procedural
- Replace procedural placeholder motion with clean production sprite frames after final art references are supplied
- Improve AI strategy and tune combat balance
- Replace temporary fighters and stage with the user's original assets when provided
- Add sound and complete mobile touch-control usability review

- Added a manifest-driven sprite asset loader with safe relative paths, async image decoding, per-character failure isolation, and diagnostics; startup loads the manifest without blocking the match.
- Added automated tests for successful registration, decode failures, empty clip definitions, unsafe paths, and manifest fetching.
- Production character entries remain intentionally unconfigured until real user-approved sprite sheets and their measured frame metadata are supplied.

- Hardened sprite manifest loading: validates each clip with the shared animation schema, checks frame-grid bounds against decoded image dimensions, and reports invalid clips individually while retaining valid clips from the same sheet.
- Added regression coverage for mixed-validity animation sets and sheets whose clips exceed the image bounds.

- Added a validated unified character-definition model containing movement/health stats, per-action timing/damage/range/knockback/cooldown, hitbox dimensions, animation metadata and art metadata.
- Migrated the temporary roster to this definition model and apply each definition directly to its fighter at match creation.
- Combat hit resolution and recovery timing now read the fighter's own attack definitions, with existing defaults retained as fallback.
- Added tests for character-specific damage and action duration.

- Replaced range-only hit checks with directional rectangular hitbox versus defender hurtbox overlap, including vertical overlap and crouch hurtbox height; retained range-based fallback dimensions for older attack definitions.
- Added regression tests for hitbox edge boundaries, facing direction, vertical separation and crouch interaction.
- Added a live fighter-select preview that updates both fighters' names, roles, health and movement-speed meters when either selection changes.
- Added responsive preview styling and automated selection-preview tests.

- Gave the temporary roster distinct combat profiles rather than identical attacks: VOLT has faster, lighter attacks; ONYX has slower, heavier attacks; EMBER remains balanced.
- Character-select preview now displays each fighter's Punch / Kick / Special damage values, driven from the same character definitions used by combat.
- Added regression assertions for the displayed per-character attack values.

- Improved CPU decision-making with difficulty-scaled reaction, aggression, guarding and special-attack usage; decisions now account for opponent attack state and engagement distance.
- Added deterministic unit coverage for AI tactical decisions, difficulty scaling and invalid decision inputs.

- Added a deterministic combo tracker: consecutive unblocked hits on the same opponent within 1.15 seconds increment the combo and accumulate damage; expired chains clear automatically.
- Integrated live combo callouts into the match HUD and reset combo state when a new match starts.
- Added tests for combo accumulation, timeout reset, target changes, clearing and invalid hit data.

- Added mobile touch controls for Player 1 with pointer-safe held movement, jump, crouch, guard, punch, kick and special actions; keyboard input remains supported and touch listeners are cleaned up on page exit.
- Added accessible labels and pressed-state feedback for touch buttons.


## Camera regression coverage
- Added tests for smoothed following, world-bound clamping, worlds smaller than the viewport, invalid inputs, clearing bounds, and rounded canvas translation.

- Added optional dead-zone framing to fighter-centered camera targeting; the live match now holds the camera steady while the fighters remain inside the inner viewport region and follows when they cross its edges. Added tests for hold behavior, both edge transitions, and invalid settings.


## Camera boundary regression update (2027-01-01)
- Added exact-inner-edge assertions to confirm the dead-zone holds the current camera position when the fighter midpoint is exactly on either threshold.
- Added world-edge assertions confirming crossed dead-zone targets remain clamped at the arena's left and right limits.
- Both new tests passed in an isolated Node.js `node --test` run against the current camera-follow implementation. GitHub Actions is the repository-level verification gate for the pushed change.


## Approved combat rules baseline (2027-01-01)
- Added `GAMEPLAY_SPEC.md` as the authoritative nine-character gameplay specification, including health, armor, all move and ability damage, recurring bonuses, mode rules, and unresolved values that must not be guessed.
- Added pure combat damage calculations: multiplicative 1.14 chain growth per subsequent hit within the 1.2s chain window, capped at 1.8; 1.6 combo multiplier; 1.35 counter-hit multiplier; and defender armor applied as an incoming-damage multiplier.
- Added unit tests for chain growth/cap, stacked combo and counter-hit, armor application, and invalid inputs.
- This is a documented and unit-tested combat-rules baseline. The full nine-character roster and special-ability effects are not yet wired into the live match loop; the current playable roster remains temporary until the roster/ability integration phase.


## Ghoniemy playable character integration
- Added Ghoniemy as a selectable playable character with 120 health, 0.85 incoming-damage armor multiplier, 245 movement speed, Tissue punch (11), Earthquake kick (16), and a three-shot pistol special (3 x 8 damage).
- Implemented multi-hit actions with a per-action hit counter so the pistol can connect three times in its active window.
- Applied character armor to incoming hit damage and added the automatic round-win threshold below 25 health (only while alive); lethal defeat is resolved first.
- Added Ghoniemy to both fighter-select dropdowns and the roster panel. Production artwork remains pending; current rendering uses the existing placeholder renderer.
- Added regression tests for three pistol hits, armor damage reduction, and Ghoniemy character-definition rules.

## Original Ghoniemy sprite preservation and integration (2027-01-01)
- Archived all five user-supplied original PNG sprite sheets unchanged under `assets/characters/ghoniemy/source-sheets/`; no frame splitting or recompression was performed.
- Added SHA-256 checksums for all archived source sheets.
- Added a GitHub Actions archive workflow so the original uploaded source sheets are committed to this repository and retained with the project.
- Registered separate source images for Ghoniemy idle, walk, jump, crouch and block clips. The manifest uses the original 6-frame horizontal sheets at 362×724 per frame.
- Updated the sprite registry and loader to support multiple source images for one character; clips are registered independently and decode failures remain isolated.
- Updated renderer timing so locomotion/pose clips advance on match elapsed time while action clips use action time. Original character artwork is drawn at its source aspect ratio.
- Missing art clips still include punch, kick, special attack / pistol draw-fire, hit reaction, victory and defeat. These remain on the procedural fallback until matching original-style animation sheets are created and archived.
- CI validates loader support for separate source sheets and timed renderer playback. Browser visual verification remains pending.


## Asset preservation verification (2027-01-01)
- Recomputed SHA-256 for all five original uploaded PNG sheets available in the working session and compared each digest with `assets/characters/ghoniemy/source-sheets/SHA256SUMS`; all five matched exactly.
- Hardened `.github/workflows/archive-ghoniemy-assets.yml`: it is now manual-dispatch only, downloads each source to a temporary file, verifies its pinned SHA-256 before installing it over a tracked asset, and checks the full repository checksum manifest before commit.
- This prevents a stale or changed attachment URL from silently replacing the approved source artwork. The workflow itself has not been manually dispatched as part of this verification; the existing committed PNGs were verified directly.


## Ghoniemy terminal-state animation routing (2027-01-01)
- Updated fighter rendering to prioritize explicit defeated/victorious states and request the matching `defeat` / `victory` sprite clips.
- Terminal-state clips use action-time playback, consistent with attack and hit-reaction clips.
- Added a regression test proving defeat/victory clip selection takes priority over idle/locomotion.
- No victory/defeat source artwork was fabricated; until those approved sheets are registered, the existing renderer fallback remains active.


## Ghoniemy round-end animation state integration (2027-01-01)
- Round resolution now marks the winning fighter as `victorious` and the losing fighter as `defeated`, and stops their current action/movement for terminal presentation.
- Round and match resets clear both presentation flags.
- Added regression tests for winner/loser flags and reset behavior. These flags feed the victory/defeat clip routing added in the previous change.
- The actual victory/defeat artwork remains pending; no substitute sprite art was invented.


## Complete round-reset combat cleanup (2027-01-01)
- Round and full-match resets now clear stale hit-stun, multi-hit counters, and crouch pose in addition to health, movement, action, cooldown, block, and terminal presentation flags.
- Added regression tests for both round reset and full-match reset to prevent combat state leaking into the next round.
- GitHub Actions run for commit `c14564079899d58621c7c57a53079c67ebcc074d` completed successfully (node-tests job).


## Ghoniemy combat animation clock integration (2027-01-01)
- Fixed hit-reaction timing: hit-stun now advances the fighter action clock, so a registered `hit` sprite clip can progress instead of remaining on frame zero.
- Added match-presentation ticking for `round-over` and `complete` states; victorious and defeated fighters now advance their terminal clips even though player input and AI are disabled outside an active round.
- Prevented victorious fighters from starting new combat actions.
- Exposed the presentation update through the browser foundation match-system API.
- Added automated regression tests for hit-reaction timing, round-over and completed-match terminal timing, clock reset on a new round, and routing of punch/kick/special/hit/block/victory/defeat clips.
- Added a CI syntax check for `src/main.js` before the unit suite.
- GitHub Actions run `53056332500` on commit `e5bfdcf592e089b64c889a7d7f21ba0eb6bc1847`: entrypoint syntax check passed; `npm test` passed; workflow conclusion: success.
- Visual browser QA remains unverified. Original Ghoniemy artwork remains limited to the five archived sheets; punch, kick, special/pistol, hit, victory, and defeat art are still pending.


## Combo timestamp hardening (2027-01-01)
- Added monotonic timestamp validation to the combo tracker per attacker. An older hit timestamp now throws a RangeError instead of being treated as a continuing combo.
- Rejected events leave the existing combo count, damage, and last-hit time unchanged.
- Added a regression test covering timestamp rollback rejection and preservation of the existing entry.
- The change is committed to main; full CI verification is pending.
- Browser playtesting remains unverified. The next priority is an end-to-end browser smoke test for both match modes, then integrating the remaining original Ghoniemy action sheets when approved artwork exists.


## 2027-01-01 combo maintenance clock validation
- [x] Reject combo-maintenance updates whose timestamp predates any active entry's last hit; the rejected update leaves entries untouched.
- [x] Add regression coverage for rollback rejection and subsequent valid maintenance at the original timestamp.
- [ ] Verify the pushed change with the full GitHub Actions test workflow.

## Combo maintenance atomicity regression (2027-01-01)
- Added a multi-attacker regression test proving that a rejected backwards maintenance timestamp cannot partially expire earlier map entries before a later entry triggers the validation error.
- The existing implementation validates all timestamps before mutating the map; this change adds explicit regression coverage without changing runtime behavior.
- GitHub Actions verification is pending for this commit.


## Sprite manifest integrity preflight (2027-01-01)
- Added `tests/asset-manifest-integrity.test.js` using Node built-ins only; no package dependencies were added.
- The test checks manifest schema/format, non-empty registered animation entries, repository-contained relative paths, file presence, PNG signature, positive frame metadata, and that each frame grid fits within the PNG dimensions recorded in its header.
- This validates the five currently registered original Ghoniemy sheets without modifying or recompressing any source artwork.
- The test has been committed; repository CI is the verification gate. It does not claim browser playtesting or visual QA.


## Approved generated-art asset delivery policy (2027-01-01)
- Every newly generated image intended for Ghoniemy Fight Reborn must be treated as a candidate asset, not as delivered project work merely because it appeared in chat.
- Only after the user explicitly approves the image, add the original approved image file to the repository under the appropriate `assets/characters/ghoniemy/` subfolder; do not silently replace or overwrite an existing approved source asset.
- For animation sheets, the required format is one separate PNG card per action, containing exactly six sequential frames arranged horizontally, with genuine alpha transparency and no labels, borders, panels, or background. Each card must be validated for dimensions, frame boundaries, and alpha channel before upload.
- Preserve Ghoniemy's approved character design. The special-attack prop is a plastic toy pistol; preserve the user's approved pistol colour from the visual reference rather than changing Ghoniemy's character colour.
- After approval and validation, commit and push the image to GitHub, update the asset manifest and relevant project/roadmap status, and verify the exact committed path, commit SHA, and CI result. Report any failed step plainly; never claim upload or integration without verification.
- Keep unapproved generated images out of production asset paths. Chat previews and composite reference boards are not substitutes for the required six-frame transparent action cards.
