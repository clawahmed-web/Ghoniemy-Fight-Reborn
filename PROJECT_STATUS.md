# Project Status — Temporary Playable Roster

## Repository
- `clawahmed-web/Ghoniemy-Fight-Reborn`
- Branch: `main`

## Implemented
- Responsive browser shell and Canvas arena
- Three selectable neutral line-drawn test dummies: EMBER, VOLT and ONYX; they are temporary collision/pose placeholders, not character artwork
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
- The five original Ghoniemy source sheets were deleted from `main` on 2027-01-01 at the user's explicit request; no production sprite sheets are currently present or registered
- Sprite loader supports per-clip source images, frame metadata, decode failure isolation and manifest validation
- Hit, victory and defeat animation clocks and state routing are integrated; matching approved artwork remains pending
- Round and full-match reset clear transient combat and terminal presentation state
- Dependency-free sprite manifest preflight validates safe paths, PNG signature, alpha-capable PNG encoding, frame-grid bounds, integer frame metadata, and explicit loop flags
- Unapproved sprite intake validates PNG chunk bounds, CRCs, IHDR dimensions, required IDAT/IEND chunks and exact end-of-file; IDAT chunks must now also remain consecutive
- Character selection preview displays multi-hit Special Attacks using total potential damage (`damage × hitCount`) while preserving single-hit display values

## Controls
- Player 1: A/D move, W Jump, X Crouch, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Up Arrow Jump, M Crouch, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue/restart

## Temporary roster
- EMBER, VOLT and ONYX remain neutral line-drawn test dummies used only to exercise movement, hitboxes and combat states; they are not canonical characters or final art.
- The procedural arena background and existing stage-layer/parallax renderer remain in place. No arena image or stage code was removed in the source-sheet cleanup.
- Ghoniemy is available as a selectable fighter with the approved combat definition; sprite art currently falls back to procedural rendering because the original source sheets were deleted at the user's request.

## Verification boundary
- GitHub Actions Tests run #288 completed successfully on the current pre-documentation HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`.
- Run #288 executed `node --check src/main.js` and `npm test` successfully. This verifies the character-select preview regression and the combo timestamp rollback/atomicity regressions included in that HEAD.
- The documentation-only handoff update below is not represented as a tested code change.
- PNG intake still does not fully decompress image pixels or prove that any pixel is actually transparent.
- Browser playtesting and visual QA have not yet been confirmed. Do not claim full release readiness until those checks are completed.

## Remaining
- Locate the original Khaled character sheets from prior work; none are present in the current repository tree.
- Add approved Ghoniemy Punch, Kick, Special Attacks, Hit, Victory and Defeat sheets, then register measured metadata and verify transparency/frame bounds.
- Confirm the full nine-character roster integration against GAMEPLAY_SPEC.md without inventing unresolved character-specific behavior.
- Verify player-vs-AI and local two-player modes end-to-end in a browser.
- Verify keyboard and touch control parity, desktop/mobile viewport behavior, console output and missing-asset handling.
- Add sound and complete mobile touch-control usability review.

## 2027-01-01 PNG IDAT ordering
- Updated `scripts/build_asset_queue.py` to reject an IDAT chunk that appears after a non-IDAT chunk has ended the image-data sequence.
- Added regression cases proving adjacent split IDAT chunks remain accepted and an intervening ancillary chunk causes rejection.
- Sprite Asset Intake run #12 passed the Python packager regression suite and cumulative archive/artifact steps on commit `032ad523`; Tests run #282 passed on commit `6b03283`.
- No production sprite or stage artwork was changed.

## 2027-01-01 fighter preview damage totals
- Updated `src/systems/character-select.js` so a multi-hit attack preview reports `damage × hitCount`; attacks without a positive integer hitCount still display their configured single-hit damage.
- Updated `tests/character-select.test.js` to verify Ghoniemy's Punch/Kick/Special Attacks preview reads `11 / 16 / 24`, while a single-hit temporary fighter remains `6 / 9 / 14`.
- No combat damage, attack timing, character identity, or artwork was changed.
- The new regression and full test suite were verified by GitHub Actions Tests run #288 on `c06206f1b88cf52269008e7d368dbe1c6ff0223b`; the subsequent commits in this handoff are documentation-only.


## 2027-01-01 verification handoff refresh
- Rechecked repository `main`, current branch list, recent commit history, open pull requests, and recent Actions runs before editing.
- Confirmed `main` HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`; only branch is `main`; no open pull requests.
- Confirmed Tests run #288 completed with conclusion `success` for that exact HEAD (`push` event).
- The run covers `node --check src/main.js` and `npm test`; the workflow definition is `.github/workflows/test.yml`.
- No gameplay source, assets, move definitions, or artwork changed in this handoff refresh.


## 2027-01-01 named move preview
- Updated the character-select attack preview to show the exact move labels `Punch`, `Kick`, and `Special Attacks` alongside each configured damage value.
- Multi-hit Special Attacks continue to show total potential damage (`damage × hitCount`); Ghoniemy therefore previews `Punch 11 · Kick 16 · Special Attacks 24`.
- Updated initial HTML preview text so the first render matches the selected default fighters, then updated regression expectations for Ghoniemy and the temporary fighters.
- No combat values, character identities, move definitions, assets, or artwork changed.
- GitHub Actions Tests run #292 initially failed because it ran after the source change but before the regression expectations were updated; both failures were stale expected strings, not runtime/syntax errors. Tests run #293 passed after the updated assertions on commit `d95b6978b2ac6cf50b8d4e556e3be6787302338f`; run #294 also passed after the HTML initial-state update on `a36581525bcb84fbdf8fb62c3dae9a55cca6b177`. Run #295 passed after this status entry was added. Run #296 for the subsequent backlog-only handoff was still in progress at the last check.


## 2027-01-01 HTML DOM contract regression coverage
- Added `tests/dom-contract.test.js`, a dependency-free Node test that checks every literal `$("id")` lookup in `src/main.js` exists in `index.html`.
- Added duplicate-ID detection and required match/mode/difficulty/touch-control hook checks, including both health-bar accessibility labels.
- GitHub Actions Tests run #301 passed on code-test HEAD `6200193f18aa0c0b1342ba46dfc3c5e03c4b3102`; `node --check src/main.js` and `npm test` both passed.
- This is a static DOM contract regression test, not a real-browser gameplay test; Browser QA remains outstanding.


## 2027-01-01 user-directed source-sheet removal and recovery patch
- The user explicitly requested removal of the five original Ghoniemy source sheets; all five were deleted from `main` in commits ending `7f5aa2a`, `f355194`, `2191ab9`, `49211ed`, and `9d79854`.
- The deletion left stale manifest entries and caused Tests run #308 to fail: 120 passed, 1 failed because the integrity test attempted to read the deleted idle PNG.
- Recovery patch clears the stale sprite registrations and updates integrity coverage to explicitly permit an empty manifest while procedural fighter rendering remains the fallback.
- New approved sprite sheets must be added only after review and explicit approval; no art is claimed complete.


## 2027-01-01 Patch 303 — neutral fighter placeholders
- Replaced the temporary full-body vector fighter drawings with simple line-drawn test dummies. Their only purpose is exercising movement, pose changes and combat; they do not define any character's appearance.
- Kept the existing procedural arena background, floor, stage layer renderer and parallax support unchanged. No arena art was deleted in the character source-sheet cleanup.
- Preserved the approved sprite-sheet path so user-provided and approved character art can replace the line dummies later.
- Updated renderer regression tests for the neutral line-dummy presentation and crouch pose scale.
- GitHub Actions verification is pending for this patch at the time of this status update.


## 2027-01-01 Patch 304 — real Chromium gameplay smoke test
- Added pinned Playwright test tooling and a dedicated test:browser command.
- Added a minimal local static server used only by the browser test runner; it serves the existing game files without modifying gameplay or stage rendering.
- Added a Chromium end-to-end smoke test covering initial page load, both fighter selectors and preview labels, match start, Player 1 movement, a real keyboard Punch input and hit resolution, round-one completion, round-two completion, and full-match replay/reset.
- The test checks browser page errors and console error messages and retains screenshots/traces on failure.
- GitHub Actions now installs Chromium and runs the browser smoke test after the existing Node test suite; browser diagnostics are uploaded when present.
- An early workflow attempt failed at actions/setup-node because npm caching was enabled before a lockfile existed. Removed that cache setting; this was a CI setup issue, not a gameplay test result. Verification must be recorded only against the latest workflow run for the final HEAD.
- No game combat source, character artwork, line-dummy renderer, arena background, floor, stage layers or parallax code was changed.
- Browser smoke test source: tests/browser/gameplay-smoke.spec.js; config: playwright.config.js; test server: scripts/serve-test-site.mjs.


## 2027-01-01 Patch 304 — browser failure diagnosis and correction
- Chromium installation succeeded on Ubuntu 24.04 and the existing Node suite passed (123/123) in Actions run #328.
- The first real-browser run exposed a genuine fighter-preview bug: the select change listeners passed the browser Event object into updateFighterSelectionPreview, whose optional argument is a document reference. The preview therefore stayed on the initial fighter.
- Fixed both select listeners in src/main.js to call updateFighterSelectionPreview() without forwarding the Event.
- The correction is committed as c035621e6d1d9e7a84be804e31e625afa68b74b1. Its browser and full-suite verification is pending a fresh Actions run; Patch 304 is not marked complete until that run passes.
- No arena/stage code, backgrounds, line-dummy rendering, character art or combat definitions were changed.


## Patch 304 follow-up — match API timing correction
- Actions runs #329 and #330 both passed the Node suite (123 tests) and Chromium installation, but the browser smoke test timed out waiting for `window.GhoniemyFoundation.match` after starting a match.
- Moved the existing `window.GhoniemyFoundation` diagnostic/test surface to immediately before `loop.start()` so it is published before the animation loop begins. This is commit d0fb3c30c7cb1a14b58070e4c48713d85d84f3fa.
- This is a test-observability ordering fix; gameplay rules and arena/dummy rendering remain unchanged. A fresh Chromium run is required before Patch 304 can be marked complete.


## 2027-01-01 Patch 304 — movement smoke-test diagnosis

- Rechecked current main HEAD and the latest Chromium workflow. Node syntax and unit tests passed, but Chromium failed because Player 1's x-position remained 360 after the D key was captured.
- Added the existing player controller to the read-only `window.GhoniemyFoundation` diagnostic surface so browser failures can report the active input map, speed, action and velocity without changing combat behavior.
- Updated the browser smoke test to click the visible arena before keyboard input and pass the recorded movement baseline into the browser polling callback.
- The latest browser run must still prove movement and the complete round/replay sequence before Patch 304 can be marked complete. This patch is a diagnostic/test correction, not a claim that movement has been fixed.


## Patch 304 — Chromium fixed-step loop root cause and fix

- Chromium run #346 showed `loop.running=true` and keyboard input was captured, but the fixed-step update count remained zero and the fighter stayed at x=360.
- Root cause: `requestAnimationFrame` and `cancelAnimationFrame` were stored as unbound function references and invoked as GameLoop instance properties. Browser Web IDL methods require the Window/global receiver, so scheduling failed before the first update.
- Updated the default callbacks in `src/core/game-loop.js` to call `globalThis.requestAnimationFrame` and `globalThis.cancelAnimationFrame`, preserving the global receiver.
- Added a regression test that verifies both default callbacks execute with `globalThis` as their receiver.
- The latest Chromium workflow must still confirm live movement and the full round/replay flow before Browser QA is marked complete.


## 2027-01-01 Chromium round-result assertion follow-up
- Re-audited current main HEAD, branches, recent commits, open PRs, CI runs, README, GAMEPLAY_SPEC, DEVELOPMENT_ROADMAP and this handoff before editing.
- Current verified code HEAD before this status note: `33f3e0f5b676709b0e20b8987bfd57305be146dd`; only branch is `main`; no open PRs.
- Tests run #354 passed `node --check src/main.js` and `npm test`, and Chromium confirmed movement from x=360 to x=440.75 with 28 fixed updates. The browser test failed because its second round-win assertion still expected the intermediate `Round over` state even though the second win correctly transitions to `WINS THE MATCH`.
- Updated the browser smoke test to assert the first round-over state and the second match-complete state separately. This test-only correction is committed as `33f3e0f5b676709b0e20b8987bfd57305be146dd`; no successful browser rerun for this SHA has been observed yet.
- Do not mark Patch 304 or browser gameplay QA complete until the updated Chromium run passes the complete round/replay sequence.


## 2027-01-01 Chromium replay status assertion follow-up
- Re-audited main HEAD, branches, recent commits, open PRs, latest Actions run, README, GAMEPLAY_SPEC, DEVELOPMENT_ROADMAP and TASK_BACKLOG before this change.
- Tests run #358 on prior HEAD `00ce36beafed7e64a6cbc5b828aaa51838e6c0ee` passed `node --check src/main.js` and `npm test`, installed Chromium, and verified Player 1 movement (x=360 to x=431.25; 28 updates).
- Browser QA then failed only at the replay reset assertion: the DOM correctly displayed `Fight in progress`, while the test expected uppercase `FIGHT IN PROGRESS` with case-sensitive matching.
- Updated the replay status assertion to use a case-insensitive regular expression. This is a test-only correction; gameplay behavior, combat rules, assets and artwork are unchanged.
- A new Actions run on the updated HEAD is required before claiming the complete browser flow passes.


## 2027-01-01 mobile touch browser coverage
- Restored the global `[hidden]` display rule so setup controls honor their HTML hidden state; the current-main Chromium CPU test had exposed this regression.
- Added a real-browser mobile-viewport smoke test that checks touch-control visibility, pointer press/release accessibility state, and actual fighter movement through the existing touch input bridge.
- This browser test is pending GitHub Actions verification on the new main HEAD; do not mark mobile QA complete until the workflow passes.
- Existing user-approved asset and animation branches remain isolated; no pull request was merged.


## 2027-01-01 local two-player browser coverage
- Added a Chromium smoke test that starts Local Two-Player mode, confirms CPU control is disabled, moves Player 1 with D and Player 2 with ArrowLeft independently, and verifies both keys release cleanly.
- The test also captures page and console errors. It is a browser regression check for keyboard input separation; it does not claim complete attack/block parity or mobile two-player usability.
- Existing Tests run #385 passed on main HEAD `e546dae790568f0a2f4cc767d2dd6ea19d0b45be`, including Node tests and the current browser suite before this addition.
- The new test is pending its own GitHub Actions result.


## 2027-01-01 Player 2 combat browser coverage
- Added `tests/browser/player-two-actions.spec.js` to verify local Player 2 Block (ArrowDown) press/release and a real Punch (J) hit through the live game loop.
- The test checks that Player 1 health decreases after Player 2's Punch and that no page or console errors are recorded.
- Verification is pending on the latest pushed main HEAD; no browser QA completion is claimed until GitHub Actions passes.
- No combat rules, damage values, character art, move names, or arena artwork changed.


## 2027-01-02 Patch 311 — Player 2 knockback regression coverage
- Extended `tests/browser/player-two-actions.spec.js` so Player 2 Punch, Kick, and Special Attacks must each reduce Player 1 health and move Player 1 backward through the live hitstun/knockback update path.
- Commit: `ed52f6fb0ce163651e0d6da5504a22dd9a307336`.
- GitHub Actions run #476: dependency installation, `node --check src/main.js`, and `npm test` passed; Chromium installation was still in progress at this handoff. Do not claim browser smoke coverage passed until the run completes successfully.
- No gameplay code, damage values, move names, character artwork, arena backgrounds, stage layers, parallax, or line-dummy rendering changed.


## 2027-01-02 Patch 311 — completed browser verification
- GitHub Actions Tests run #476 passed on commit `ed52f6fb0ce163651e0d6da5504a22dd9a307336`.
- Confirmed `npm install`, `node --check src/main.js`, `npm test`, Chromium installation, and the full real-browser gameplay smoke suite all completed successfully.
- Player 2 Punch, Kick and Special Attacks now have browser assertions for both health reduction and live knockback movement.

## 2027-01-02 Patch 312 — mobile touch combat coverage
- Added a Chromium mobile-viewport test for touch Jump, Crouch, Block, Punch, Kick and Special Attacks, checking live state/hit resolution and input release.
- Commit: `748a172320936f0247d79cf4121081e8b0d20c99`.
- Full GitHub Actions verification is pending; no claim of successful mobile browser QA until the new run passes.
- No gameplay source, damage values, character art, stage backgrounds or renderer code changed.


## 2027-01-02 Patch 313 — hybrid cinematic main menu (pending CI)
- Added a dedicated first-entry main menu with Quick Fight and Character Select actions.
- Quick Fight starts the current default local match without changing fighter definitions or combat rules; Character Select opens the existing setup screen.
- Applied a hybrid fighting-game visual treatment using the existing gold/steel palette with restrained red/cyan accents, angled panel geometry, and responsive layout.
- Kept the current arena, fighter renderer, temporary test dummies, roster selectors, and combat HUD unchanged.
- Updated Chromium smoke tests to enter through the new menu.
- Validation status: pending GitHub Actions on this branch; do not mark Patch 313 complete until Node and Chromium suites pass.


## 2027-01-02 scheduled audit — exact Patch 313 head recheck
- Rechecked repository metadata, all nine branches, recent commits, five open pull requests, current workflow definitions, README, this status file, development roadmap, master work map and task backlog.
- Current `main` HEAD remains `bc0eacdf6516e1a0aef19d40fffe4cd237715b9a`; its push-triggered Tests run #500 (`53224519750`) completed successfully.
- PR #5 remains open and draft on `ui/hybrid-redesign`. Its actual current head is `2674e4b6202edf96ef77058c79fe5ffa00811675`, not the older `8aee2b94d1e2507416b73f9e1758dc012cc4decf` recorded in earlier handoffs.
- A fresh Actions lookup for the actual PR head returned no pull_request workflow runs. The existing #482/#483 failures are not evidence for this current head; main run #500 is not PR validation.
- The Patch 313 navigation regression is present in the PR branch, but exact-head Node + Chromium acceptance remains unverified. Patch 314 remains gated. No PR was merged and no gameplay/artwork was changed in this audit.


## 2027-01-02 Patch 314 — official ten-character selection roster (verified)
- Implemented the ten canonical character cards in the existing Character Select screen. Card states accurately distinguish Ghoniemy's current playable prototype, Ali's approved imported asset package awaiting gameplay connection, and other character integrations still pending.
- Ember, Volt and Onyx remain available only as temporary combat-test dummies and are not presented as canonical fighters.
- Added responsive styling and a real Chromium test for all ten roster identities and pending states.
- Commit: `cceff5bb829733e4891fc6ceae5e0e57933e25df`.
- GitHub Actions Tests run #508 passed on that exact commit, including `npm install`, `node --check src/main.js`, `npm test`, Chromium installation and the complete real-browser smoke suite.
- Patch 314 is verified on `ui/hybrid-redesign`. No PR merge, main-branch change, production asset registration, or combat-definition change was made.
- Next approved roadmap item: Patch 315 — Versus Screen and round-intro presentation.


## 2027-01-02 Patch 315 — Versus Screen (verified)
- Added a pre-match Versus presentation showing both selected fighter names, role subtitles, round number and the Fight! callout before revealing the existing arena/HUD.
- Wired the presentation to the current match-start path; no fighter definitions, move rules, combat values, arena assets or renderer behavior were changed.
- Added a real Chromium regression that selects VOLT vs GHONIEMY, verifies both identities/roles and Fight!, waits for the intro to clear, and confirms the existing game HUD and ROUND 1 are visible.
- Corrected escaped line breaks in the browser entrypoint after earlier CI failures.
- GitHub Actions Tests run #516 passed on exact HEAD `0fbf578ea34a5b51bc13c57af639d1445d47d06d`: Node syntax check, full npm test suite, Chromium install and real-browser gameplay smoke tests all succeeded.
- Patch 315 is verified on `ui/hybrid-redesign`. PR #5 remains open and unmerged; no changes were merged to main.
- Next roadmap item: Patch 316 — In-Game HUD refinement, preserving existing combat and arena behavior.


## 2027-01-02 Patch 316 — live vitality HUD (verified)
- Added numeric current/max health readouts for both fighters, updated from live match health alongside the existing health bars.
- Fixed the HUD element binding after Chromium exposed missing references that interrupted the frame update path.
- GitHub Actions Tests run #523 passed on exact commit `1c18bf900dc109cb66f23f5397e15d8fcddb734a`: Node syntax check, full npm test suite and real Chromium gameplay smoke tests all succeeded.
- Patch 316 is verified on `ui/hybrid-redesign`. No damage values, move rules, fighter definitions, arena assets or stage rendering changed.
- Next approved item: Patch 317 — mobile touch-controls UI refinement.


## 2027-01-02 Patch 317 — mobile touch-control UI (implementation pushed; CI pending)
- Refined the existing mobile touch-control groups into separate Movement and Combat panels with clearer spacing, stronger button states, and visible focus feedback.
- Preserved all current data-game-key mappings and the existing pointer input bridge; no control semantics or combat behavior changed.
- Added a Chromium mobile-layout test for both groups, viewport containment and minimum 44px touch-target dimensions.
- Source commits: `0cd602a1ac9ff4a49bd386870dfa5df3b94dc2c3` (CSS) and `e15bcc81ef7d75fb3157b4c78072564021602276` (browser test).
- Patch 317 is not accepted until the complete Node + Chromium workflow passes on the exact latest branch HEAD.


## 2027-01-02 Patch 318 — round and match results screen
- [x] Add a dedicated results panel for round completion and full-match victory, driven only by the existing match status and winner flags.
- [x] Show the round/match result, winner name, current round-win score, and the next valid continuation action.
- [x] Reuse the existing CONTINUE and PLAY AGAIN controls; do not change round targets, scoring, winner selection, combat rules, or replay behavior.
- [x] Add real-Chromium coverage for round-one results, match-complete results, score display, and replay reset.
- [ ] Verify Node tests and the full Chromium browser workflow on the latest exact branch HEAD.
- [ ] Keep PR #5 open and unmerged pending explicit user approval.


## 2027-01-02 Patch 318 — round and match results screen (verified)
- Added a results panel for round completion and full-match victory, driven by existing match status and winner flags.
- Displays winner, current round-win score and the appropriate continuation guidance; existing CONTINUE and PLAY AGAIN controls remain in use.
- Added Chromium coverage for round result, match victory, score and replay reset.
- GitHub Actions Tests run #535 passed on exact branch HEAD e696d5045d6f10162c9c9dcb8deb05484d1df18b; Node syntax, unit tests and real-browser smoke tests succeeded.
- No scoring, win conditions, damage, moves, fighter definitions, arena or renderer rules changed.
- PR #5 remains open and unmerged.

## 2027-01-02 Patch 319 — settings screen (implementation pushed; CI pending)
- Added a Settings entry to the main menu and a dedicated responsive preferences screen.
- Added device-local Reduced Motion and High Contrast preferences, including persisted values, immediate application and Reset Defaults.
- Reduced Motion limits non-essential CSS animations/transitions. High Contrast increases interface text/panel contrast.
- Added Chromium coverage for navigation, persistence across reload, preference application and reset.
- No audio settings were added because the current build has no implemented audio settings surface. No gameplay, control mappings, combat, fighter data, arena or renderer behavior changed.
- Await exact latest-head Node + Chromium CI before accepting Patch 319.


## 2027-01-02 Patch 319 — settings screen (verified)
- Added the main-menu Settings entry and responsive preferences panel with device-local Reduced Motion and High Contrast options, persistence, immediate application and reset.
- Reduced Motion limits non-essential interface CSS motion; High Contrast improves interface readability. No audio controls were invented because the current build has no audio settings surface.
- GitHub Actions Tests runs #536–#541 passed, including run #541 on documentation HEAD `b44a736bfe36a696194762ec9b32d2dbbf47ae1b`; Node syntax, unit tests and real Chromium browser smoke tests succeeded.
- No gameplay, fighter definitions, control mappings, combat values, arena backgrounds, stage layers or renderer behavior changed.
- PR #5 remains draft and unmerged.

## 2027-01-02 Patch 320 — screen transitions (implementation pushed; CI pending)
- Added a reusable screen-entry transition for menu, fighter selection, settings and match-shell navigation.
- Added a restrained opacity/vertical movement/blur entrance; the existing Reduced Motion preference and the operating-system reduced-motion preference disable it.
- Added Chromium coverage for normal transition entry and Reduced Motion behavior.
- No match timing, combat, fighter data, input mappings, arena rendering or stage layers changed.
- Await full Node + Chromium GitHub Actions verification on the latest exact branch HEAD before accepting Patch 320.


## 2027-01-02 Patch 320 — screen transitions (verification rerun pending)
- Added reusable screen-entry transitions to menu, fighter selection, settings and game-shell navigation.
- Reduced Motion and the OS reduced-motion preference disable the non-essential entrance animation.
- The first expanded browser test run (#544) exposed a timeout in the test's animation-cleanup wait, while the other 14 Chromium tests passed. Removed the unnecessary animation-end cleanup dependency and simplified the test to assert transition behavior and reduced-motion suppression directly.
- Fix commits: `22c0283c01c61510e60a80aabe2e3d94000fbf97` and `6b9ddcb4c681ba99a9472063fbea5d6915e02bbc`.
- Awaiting exact-head full Node + Chromium rerun #549 before marking Patch 320 verified.

## 2027-01-02 Patch 321 — fighter preview and roster cards (implementation pushed; CI pending)
- Added a clear LIVE TEST PROFILE label and explanation that numeric preview values describe only the currently selectable prototype fighters, avoiding any implication that pending canonical roster characters are playable.
- Refined the existing fighter preview hierarchy, stat presentation, VS marker, roster-card layout and readiness-state labels.
- Kept all ten canonical character identities and their existing status distinctions; no unapproved artwork, character stats, moves or choreography were invented.
- Added Chromium coverage for Ghoniemy and Volt prototype preview values, attack preview text, and all ten roster readiness states.
- Await full Node + Chromium verification on the latest exact branch HEAD.


## 2027-01-02 Patch 321 — fighter preview and cards (verified)
- Added an explicit LIVE TEST PROFILE label so numeric preview values are not confused with the pending canonical roster characters.
- Refined the current fighter preview and roster-card hierarchy while preserving the official ten-character roster and all existing readiness labels.
- Chromium coverage verifies Ghoniemy and Volt selectable prototype preview values, attack preview text, and roster readiness states.
- GitHub Actions run #552 passed on exact test HEAD `571c6f54f0df6185a3ad5a2e7b0a8bacb27ffede`; UI/style runs #550 and #551 also passed.
- No unapproved art, moves, stats or character choreography were added.

## 2027-01-02 Patch 322 — arena presentation (implementation pushed; CI pending)
- Added a restrained presentation frame around the existing arena canvas, with explicit labels for the temporary test background, pending original stage art approval and active parallax renderer.
- Kept the existing arena canvas, stage drawing, floor, camera, parallax layers and line-dummy rendering untouched.
- Added responsive overlay geometry coverage for a 390px mobile viewport.
- No arena theme, location artwork or final background was invented.
- Initial browser run #562 exposed a timing-sensitive test setup (17/18 Chromium tests passed); the HUD implementation and Node suite passed. The browser assertion was revised to seed the existing tracker deterministically and verify rendering/expiry. Rerun pending.


## 2027-01-02 Patch 322 — arena presentation (verified)
- Added responsive arena presentation overlays that identify the temporary test background, pending original stage artwork approval and active parallax renderer.
- Preserved the existing canvas, stage renderer, floor, camera, parallax and neutral line-dummy rendering.
- Browser coverage checks the canvas and overlay bounds at a 390px viewport.
- GitHub Actions run #557 passed on browser-test commit `bcbbdb4cc5d783e8bafb528ae75f222650b0d07b`; run #559 passed on latest Patch 322 documentation HEAD `0aaac77b9fe682ee6e3654762f0a2d61287d52bc`.

## 2027-01-02 Patch 323 — live HUD and combo effects (implementation pushed; CI pending)
- Connected the existing combo tracker to the in-match HUD; consecutive hits on the same defender now show hit count and accumulated damage, and the callout clears after the existing combo window expires.
- Refined the combo callout styling and retained reduced-motion behavior.
- Added Chromium coverage for combo appearance, displayed damage and expiry.
- No combat damage, timing, move definitions, combo window or stacking rules were changed.
- Await full Node + Chromium verification on latest exact branch HEAD.


## 2027-01-02 Patch 324 — visual system consistency (verification pending)
- Added shared interface tokens for panel surfaces, borders, corner radii and keyboard focus color.
- Applied the shared border/radius layer to existing screens and panels without changing layout structure, gameplay, combat, stage rendering or character presentation.
- Added consistent visible keyboard focus styling for buttons, selects and inputs, plus reduced-motion safeguards for both OS preference and the in-app setting.
- Added Chromium coverage for token values and keyboard focus rendering.
- Verified by GitHub Actions run #575 on exact documentation HEAD `2d634f22e6412c3ada85234903a8c6213f4b69df`; Node tests and all 19 real-Chromium browser tests passed.

- CI diagnosis: initial visual-token test found the main-menu button's more-specific existing focus rule still forced white; 18/19 browser tests passed. Added a targeted override so the menu focus ring uses the shared focus token. Full rerun pending.

## 2027-01-02 Patch 324 — visual system consistency (verified)
- [x] Shared UI tokens, keyboard focus treatment and reduced-motion safeguards are implemented.
- [x] Chromium coverage validates tokens and keyboard focus.
- [x] GitHub Actions run #575 passed on exact documentation HEAD `2d634f22e6412c3ada85234903a8c6213f4b69df`.
- [x] PR #5 remains draft/open and unmerged.


## 2027-01-02 Patch 325 — responsive refinement
- Refined narrow-screen layouts at widths up to 430px: header/build label, menu typography and actions, fighter preview, attack labels, roster cards, live HUD, versus/results panels, arena overlays and controls.
- Added a 350px breakpoint for the smallest supported phone widths; preserved existing desktop/tablet layout rules and all control mappings.
- Added Playwright/Chromium viewport checks at 320, 360, 390, 430, 768, 1024 and 1440px, plus a 320px in-match check for HUD, arena, touch controls and action buttons.
- No combat logic, fighter definitions, assets, stage rendering, camera, floor or parallax code changed.
- Verification is pending on the exact latest branch HEAD; do not mark Patch 325 complete until Node and Chromium CI pass.


## 2027-01-02 Patch 325 — responsive refinement verified
- Refined narrow-screen layouts up to 430px, including header/menu, fighter preview and roster, live HUD, versus/results panels, arena overlays and controls.
- Added a dedicated 350px breakpoint while preserving established tablet/desktop layouts and existing keyboard/touch mappings.
- Added real-Chromium overflow and visibility checks at 320, 360, 390, 430, 768, 1024 and 1440px, plus an in-match 320px geometry/touch-control check.
- GitHub Actions run #581 passed on the exact final Patch 325 HEAD `3c6349fb8f2a089b0e9fc53a859365e0def3db90`.
- No combat rules, character definitions, assets, stage rendering, camera, floor or parallax code changed.


## 2027-01-02 Patch 326 — high-DPI canvas and lifecycle QA
- Added Chromium coverage using a device scale factor of 3 to verify the production canvas backing store remains capped at the existing 2× DPR limit.
- Verified pointer-to-logical coordinate mapping remains centered after portrait, landscape, narrow-phone and desktop viewport resizes during an active match.
- Added pagehide lifecycle coverage proving the fixed-step simulation loop stops and does not continue updating after teardown.
- Test-only patch; no gameplay, renderer, camera, viewport implementation, assets or combat values changed. GitHub Actions verification is pending on the latest branch HEAD.


## Patch 326 — canvas resize root-cause correction
- Chromium proved the resize mismatch came from `getBoundingClientRect()` reading the `screen-enter` animation's temporary `scale(.992)` transform. The Canvas backing dimensions were therefore calculated from transformed bounds rather than the layout size.
- Updated the resize path to use the canvas layout dimensions (`clientWidth` / `clientHeight`), which are not affected by presentation transforms. The high-DPI browser test now checks the same untransformed dimensions while still verifying pointer mapping through the transformed client rect.
- Verified: GitHub Actions run #593 passed on the exact final documentation HEAD `1ab27abc325a9979072c0cb11eebaab136d89e72`; the preceding code/test HEAD also passed in run #591. Earlier failed runs were used to diagnose and correct the transition-transform measurement bug.


## 2027-01-02 Patch 327 — sprite failure fallback browser coverage
- Added an isolated Chromium fixture that serves a test manifest referencing a deliberately missing Ghoniemy idle sheet.
- The browser test checks the loader reports the missing character asset, does not register a nonexistent sprite, and still starts a live match using the existing procedural line-dummy renderer.
- This is test-only coverage; no approved assets, manifest registrations, character definitions, animation choreography or combat values were changed.
- Verified: GitHub Actions run #598 passed on exact final docs HEAD `227baa4fbe556dfa8da989146ae72c1e89179e92`; code/test HEAD passed in run #596.


## 2027-01-02 Patch 328 — manifest outage fallback browser coverage
- Added Chromium coverage for an unavailable sprite-manifest endpoint (HTTP 503).
- Verifies the manifest loader reports the request failure, the browser page has no uncaught error, and Quick Fight still reaches an active match with the existing procedural fighter fallback visible.
- Test-only change; production manifest, approved sprite assets, character definitions, rendering rules and combat values are unchanged.
- Verified: GitHub Actions run #603 passed on exact final docs HEAD `e7259c998c8b8242e616a67a8d988568d4f33844`; code/test HEAD passed in run #601.


## 2027-01-02 Patch 329 — valid sprite-sheet browser integration
- Added a self-contained test PNG fixture generated in the Playwright test; it is served only through a route interception and is not written into the repository's production asset folders.
- The intercepted manifest registers `idle` and `walk` clips from the same sheet. Chromium verifies both clips resolve to the same decoded image and that the actual fighter renderer draws the sprite pixels during a live match instead of the procedural dummy.
- No production manifest entries, approved artwork, source sheets, character data, move choreography or gameplay values were changed.
- Verified: GitHub Actions run #609 passed Node and Chromium on code/test HEAD `f4dee691d69de244585addb72d5858deb4a92f9a`, including PNG decoding, both clip registrations, and actual sprite rendering.


## 2027-01-02 Patch 330 — live walk-animation frame playback
- Extended the real-Chromium sprite integration fixture to hold Player 1's right-move key during an active match.
- The test asserts fighter movement occurs and the second color-coded PNG frame is actually rendered, proving the runtime renderer selects the `walk` clip and advances its frame index rather than merely registering the animation.
- The fixture remains generated in memory and intercepted only in the test; no production asset or manifest changes. CI verification is pending.


## 2027-01-02 Patch 331 — production sprite manifest boundary guard
- Added a Node regression guard requiring every registered production sprite to use a safe relative `assets/` path ending in `.png`.
- Rejects production manifest references to `test`, `tests`, `fixture`, `fixtures`, `__tests__`, `mock` or `mocks` path segments, so in-memory browser fixtures cannot be registered as game art.
- The current production manifest remains unchanged and empty; no approved art, game behavior, character definitions or animations were modified.
- Verified: GitHub Actions run #617 passed on exact final docs HEAD `71f453dbb1c8c8fc81b4719562ab27f3d3162cea`; Node and Chromium suites passed.


## 2027-01-02 Patch 332 — accessibility semantics and keyboard menu navigation
- Added an explicit accessible label to the live-match shell and connected the setup section to its visible heading.
- Made the Start Fight and Back to Fighter Select controls explicit `type="button"` elements.
- Added real-Chromium checks for accessible names on the primary screens, buttons, form controls and health progress meters.
- Added keyboard-only navigation coverage for the three main-menu actions and Enter activation of Character Select.
- No visual redesign, game logic, combat behavior or character data changed. Verified: GitHub Actions run #623 passed on exact final docs HEAD `eff3ce1a978490d5ba5f5c4b1f58d607d8276dfe`; the Node and real-Chromium suites passed.


## 2027-01-02 Patch 333 — hidden-tab simulation lifecycle
- Added a `visibilitychange` handler: when the document becomes hidden, the fixed-step game loop stops, accumulated time is reset by the existing loop lifecycle, held input is cleared, and previous controller key state is reset.
- When the document becomes visible, the loop restarts with a clean first-frame timestamp, preventing background-time catch-up from advancing attacks or movement abruptly.
- Added Chromium coverage for pause, held-key clearing, stable update count while hidden, and a bounded clean resume.
- No combat values, move timing, AI profiles, or fighter behavior while the game is visible were changed. CI verification is pending.


## 2027-01-02 Patch 334 — multi-pointer touch ownership
- Fixed touch-button ownership so multiple simultaneous pointers can hold the same mapped game key without overwriting one another.
- A key remains pressed until its final owning pointer releases, cancels, or loses pointer capture.
- Cleanup removes all listeners, clears active pointer ownership and resets pressed/ARIA state.
- Added real-Chromium mobile regression coverage for two-pointer release ordering, pointer cancellation and lost pointer capture.
- Verified GitHub Actions run #631 passed on exact code/test HEAD `0731f3b0ab4885d7e1b5eb8b01936f7fe8c7a49b`; Node syntax, full npm test suite and real-browser gameplay smoke tests all passed.
- No character data, combat values, move definitions, artwork, arena backgrounds or stage rendering changed.


## 2027-01-02 Patch 335 — local two-player touch isolation (verified)
- Bound the Player 2 touch-control deck to the same input manager used by the local match, so its buttons now deliver their mapped controls instead of remaining presentation-only.
- Kept Player 1 and Player 2 touch decks on their distinct key mappings; Player 2's deck remains hidden in CPU mode and visible in local two-player mode.
- Added real-Chromium coverage that presses Player 1 movement and Player 2 movement simultaneously, releases Player 2 without releasing Player 1, then checks Player 2 Punch and cancellation cleanup.
- Corrected the narrow-phone browser test to use an exact accessible-name match where both players expose a “Move left” control.
- Verified GitHub Actions Tests run #640 on exact branch HEAD `d9e0919fb4e71ebf2fecdb1ed1ea886492b5fa83`: `node --check src/main.js`, `npm test`, Chromium installation and all 31 real-browser tests passed.
- No character data, move definitions, combat values, approved artwork, arena backgrounds or stage rendering changed. PR #5 remains draft/open and unmerged.


## 2027-01-02 Patch 336 — Player 2 touch action parity (verified)
- Added real-Chromium coverage for Player 2 touch Jump, Crouch, Block, Kick and Special Attacks.
- Verified Jump and Crouch update Player 2's live pose, Block engages and releases, and Kick/Special Attacks resolve actual hits against Player 1.
- The test tracks each active pointer ID through its matching release/cancel event, preserving the touch-control ownership contract.
- Verified GitHub Actions Tests run #644 on exact code/test HEAD `2d5f5b5cb81577e0c80836c799c511f4276b4044`: Node syntax, npm tests and all 32 real-Chromium tests passed.
- No production gameplay code, character definitions, move damage, cooldowns, artwork, arena backgrounds or stage rendering changed.


## 2027-01-02 Patch 337 — independent two-player touch movement (verified)
- Added a real-Chromium test that presses Player 1 Move Right and Player 2 Move Left simultaneously and verifies both live fighter positions change in the expected directions.
- Released Player 2 while keeping Player 1 held; verified Player 1 continues moving and Player 2 remains stationary after release.
- Preserved the existing key mappings, movement speeds, physics and production input implementation; this patch adds regression coverage only.
- Verified GitHub Actions Tests run #649 on exact code/test HEAD `eedf1ec49466017a390302a493af3f68e3d484f2`: Node syntax, npm tests and all 33 real-Chromium tests passed.
- No character definitions, move values, cooldowns, approved artwork, arena backgrounds or stage rendering changed.


## 2027-01-02 Patch 338 — Player 2 multi-pointer touch ownership (verified)
- Added a real-Chromium regression test against Player 2's own touch deck.
- Verified two simultaneous pointers on Player 2 Move Left keep the mapped key and pressed accessibility state active after the first pointer releases.
- Verified the final pointer cancellation clears the mapped key and pressed state; a subsequent lost-pointer-capture event also releases the control.
- No production input code or gameplay behavior changed.
- Verified GitHub Actions Tests run #652 on exact code/test HEAD `1d77441684faf6a2f09bf1e95e43c7fa93129ddc`: Node syntax, npm tests and all 34 real-Chromium tests passed.


## 2027-01-02 Patch 339 — touch-state cleanup across match navigation (verified)
- Added an explicit reset operation to the touch-control binding so active pointer ownership, mapped input keys and `aria-pressed` feedback can be cleared without removing listeners.
- Reset both Player 1 and Player 2 touch decks when leaving the active match for fighter selection and when the document becomes hidden.
- Updated pagehide cleanup to dispose both touch-control bindings, including Player 2.
- Added real-Chromium coverage that holds both players' movement controls, navigates back to fighter selection, verifies both keys and pressed states clear, then starts another match and confirms Player 2 touch input still works.
- Verified GitHub Actions Tests run #657 on exact code/test HEAD `64227689ed0729afac7d1a618983b0fd5e661873`: Node syntax, npm tests and all 35 real-Chromium tests passed.
