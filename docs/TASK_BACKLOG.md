# Task Backlog and Continuation Protocol

This file is the handoff point for future continuation. Work from the existing HEAD; do not restart the project.

## P0 — Preserve and verify existing work
- [x] Keep the existing HTML/CSS/JavaScript project and architecture.
- [x] Add a requirements reference document.
- [x] Add a capability/tooling reference document.
- [ ] Rebuild an approved Ghoniemy source-sheet set from the user's supplied references; the five previous originals were explicitly deleted from `main` on 2027-01-01.
- [x] Keep the multi-source sprite loader and animation manifest infrastructure in the codebase.
- [ ] Re-verify checksums and measured frame metadata for every newly approved sheet.
- [x] Harden the archive workflow: manual-only trigger, verify each download against its pinned SHA-256 before replacing any tracked asset, then verify the repository checksum manifest.
- [ ] Locate the original Khaled character sheets from the prior work and archive them unchanged. Current repository tree has no Khaled asset files; do not invent them.

## P1 — Complete Ghoniemy animation set
- [ ] Idle source sheet (previous original removed; replacement pending approval).
- [ ] Walk source sheet (previous original removed; replacement pending approval).
- [ ] Jump source sheet (previous original removed; replacement pending approval).
- [ ] Crouch source sheet (previous original removed; replacement pending approval).
- [ ] Block source sheet (previous original removed; replacement pending approval).
- [ ] Punch sprite sheet.
- [ ] Kick sprite sheet.
- [ ] Special attack sprite sheet.
- [ ] Hit-reaction sprite sheet.
- [ ] Victory sprite sheet.
- [ ] Defeat sprite sheet.
- [ ] Add each approved sheet to the manifest and validate dimensions/transparency/frame metadata.
- [x] Connect all action clips to combat/match state transitions and test their routing/timing; missing art still falls back until approved sheets are registered.
- [x] Route explicit victory/defeat fighter states to their dedicated clips when approved sheets are registered; retain fallback rendering until then.
- [x] Set winner/loser presentation flags at round end and clear them on reset so terminal clips can actually be selected.

## P2 — Character and combat integration
- [ ] Confirm all existing roster definitions and map approved assets to the correct character IDs.
- [ ] Ensure health, damage, blocking, hit-stun, knockback, and hit feedback are synchronized with animation state.
- [ ] Verify player-vs-AI and local two-player modes end-to-end.
- [ ] Verify keyboard and touch control parity.

## P3 — Verification and release readiness
- [ ] Run the full unit test suite and fix regressions.
- [ ] Add browser smoke tests for loading, character selection, match start, movement, attacks, and round end.
- [ ] Test on narrow/mobile and desktop viewports.
- [ ] Confirm no missing assets, console errors, or broken manifest paths.
- [ ] Update README and PROJECT_STATUS with verified results.
- [ ] Keep all changes committed to this repository.

## Required handoff format
At the end of each work session, update:
- Current branch and HEAD commit.
- Files changed and why.
- Assets added with paths, dimensions, frame count, and checksum.
- Tests run and exact results.
- Remaining blockers and the next smallest executable task.

## Continuation rule
When the user presses Continue, resume from this backlog and current GitHub HEAD. Do not recreate the project, do not open Runway, and do not generate video. Use the image-generation workflow already established in the conversation for new still sprite sheets, then archive each approved image to this repository before integrating it.

## 2027-01-01 animation timing continuation
- [x] Advance hit-reaction action time during hit-stun so a registered hit sprite sheet does not remain on its first frame.
- [x] Advance victory/defeat action time during round-over and completed-match states; active input/AI remain disabled outside active matches.
- [x] Prevent victorious fighters from starting another action.
- [x] Add routing coverage for punch, kick, special, hit, block, victory, and defeat clips.
- [x] Add a CI syntax check for the browser entrypoint before running the Node test suite.

## 2027-01-01 combo timestamp hardening
- [x] Reject out-of-order hit timestamps per attacker so delayed/stale events cannot extend or corrupt an active combo.
- [x] Preserve the previous combo entry when an out-of-order timestamp is rejected.
- [x] Add a regression test for timestamp rollback and state preservation.
- [ ] Verify the pushed commit with the full GitHub Actions test workflow.

## 2027-01-01 combo maintenance clock validation
- [x] Reject combo-maintenance updates whose timestamp predates any active entry's last hit; the rejected update leaves entries untouched.
- [x] Add regression coverage for rollback rejection and subsequent valid maintenance at the original timestamp.
- [x] Verify the combo timestamp rollback change with GitHub Actions Tests run #288 on HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`.

## 2027-01-01 combo maintenance atomicity regression
- [x] Added a regression test proving timestamp rollback is validated across all active combo entries before any expired entry is removed.
- [x] Verify the atomicity regression with GitHub Actions Tests run #288 on HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`.

## 2027-01-01 sprite manifest integrity preflight
- [x] Add a dependency-free Node test that parses the production sprite manifest, validates each registered relative source path remains inside the repository, confirms each PNG exists and has a valid PNG signature, checks alpha-capable PNG color encoding, and checks frame-grid dimensions against the decoded PNG header dimensions.
- [ ] Verify the new manifest integrity test and complete suite with GitHub Actions.
- [ ] Continue with real-browser smoke testing; this Node preflight is not a substitute for browser QA.

## 2027-01-01 sprite clip metadata validation
- [x] Extend the dependency-free sprite manifest preflight to require integer frame dimensions/count/columns and an explicit boolean loop flag for every registered animation.
- [ ] Verify the new metadata checks and full suite in GitHub Actions on the latest pushed HEAD.
- [ ] Continue with real-browser smoke testing; manifest validation is not browser QA.

## 2027-01-01 sprite intake workflow trigger coverage
- [x] Include `tests/test_asset_queue.py` in the Sprite Asset Intake workflow push-path filter so changes to the packager regression tests execute the workflow that runs them.
- [x] Sprite Asset Intake run #12 passed the Python packager regression suite and cumulative archive/artifact steps on commit `032ad523`.

## 2027-01-01 PNG intake structure validation
- [x] Replace signature-only PNG acceptance in the unapproved sprite inbox packager with chunk-boundary, CRC, IHDR dimensions, IDAT, IEND and exact-EOF checks.
- [x] Replace the fake PNG fixture with a structurally valid 1x1 RGBA PNG and add a truncated-PNG rejection regression.
- [x] Verify Python asset-queue tests in Sprite Asset Intake run #10 and the main Node suite in Tests run #275; both completed successfully.
- [ ] Continue real-browser smoke testing separately; asset intake validation does not establish gameplay QA.

## 2027-01-01 PNG intake verification
- [x] Sprite Asset Intake run #10 passed the Python asset-queue regression suite and cumulative archive/artifact steps on commit `ed1a7e5`.
- [x] Main Tests run #275 passed `node --check src/main.js` and `npm test` on commit `7ccf21d`.
- [ ] Browser gameplay smoke tests remain outstanding.

## 2027-01-01 PNG IDAT ordering
- [x] Reject PNG files whose IDAT data chunks are interrupted by another chunk; PNG IDAT chunks must be consecutive.
- [x] Preserve valid PNG files that split compressed image data across adjacent IDAT chunks.
- [x] Add Python regression coverage for both accepted adjacent-IDAT and rejected non-contiguous-IDAT cases.
- [ ] Verify the updated asset intake workflow and Python regression suite on the latest pushed HEAD.
- [ ] Full pixel decompression and actual transparent-pixel verification remain out of scope for this increment.
- [ ] Browser gameplay smoke tests remain outstanding.

## 2027-01-01 fighter preview damage totals
- [x] Display multi-hit Special Attacks using total potential damage (`damage × hitCount`) in character selection; single-hit attacks continue to display their configured damage.
- [x] Add regression coverage confirming Ghoniemy's 3 × 8 Special Attacks displays 24 total damage without changing combat damage values.
- [x] Verify the source and regression tests with GitHub Actions Tests run #288 on HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`.
- [ ] Browser gameplay smoke tests remain outstanding.


## 2027-01-01 verified handoff refresh
- Re-audited current `main` HEAD, branches, recent commits, open PRs, workflow runs, README, PROJECT_STATUS, GAMEPLAY_SPEC and DEVELOPMENT_ROADMAP before this update.
- Confirmed Tests run #288 passed on the exact pre-documentation HEAD `c06206f1b88cf52269008e7d368dbe1c6ff0223b`; `node --check src/main.js` and `npm test` both passed.
- No new gameplay behavior or artwork was introduced in this documentation-only increment.
- Next smallest code task: add browser-level smoke coverage for character selection and a complete round in the existing browser game, without substituting unit tests for real-browser QA.


## 2027-01-01 named move preview
- [x] Show the exact established move labels `Punch`, `Kick`, and `Special Attacks` in both fighter attack previews.
- [x] Keep multi-hit preview totals based on `damage × hitCount` without changing combat damage.
- [x] Update the initial HTML preview copy and regression tests for Ghoniemy and temporary test fighters.
- [x] Verify the source and regression changes with GitHub Actions Tests run #293 on `d95b6978b2ac6cf50b8d4e556e3be6787302338f`; run #294 also passed after the HTML update on `a36581525bcb84fbdf8fb62c3dae9a55cca6b177`.
- [ ] Real-browser gameplay smoke tests remain outstanding.


## 2027-01-01 HTML DOM contract regression coverage
- [x] Add dependency-free tests that ensure literal browser-entrypoint element lookups resolve to IDs present in `index.html`.
- [x] Detect duplicate HTML IDs and preserve required match, mode, difficulty, touch-control and health accessibility hooks.
- [x] Verify with GitHub Actions Tests run #301 on `6200193f18aa0c0b1342ba46dfc3c5e03c4b3102`; syntax check and full `npm test` passed.
- [ ] Real-browser gameplay smoke tests remain outstanding; static DOM contract coverage is not a substitute.


## 2027-01-01 source-sheet removal recovery
- User explicitly requested deletion of the five original Ghoniemy source sheets; they are no longer in `main`.
- Tests run #308 failed because the manifest still referenced the removed idle PNG (120 passed, 1 failed).
- Patch 302 clears stale manifest registrations and tests the empty-manifest procedural fallback.
- The next roadmap code task remains browser-level smoke coverage for fighter selection and a complete round. Sprite replacements must follow the user-approved reference/animation review process.


## 2027-01-01 Patch 303 — neutral test dummies and arena preservation
- [x] Replace temporary character-like vector placeholders with neutral line-drawn test dummies until the user supplies character art.
- [x] Keep the existing arena background, floor, stage-layer renderer and parallax support; do not invent final arena themes.
- [x] Preserve sprite-sheet rendering priority for future approved user assets.
- [x] Add/update renderer regression coverage for line dummies, action labels, movement and crouch.
- [ ] Verify the full GitHub Actions test workflow on the latest pushed HEAD.
- [ ] Add browser-level smoke coverage for character select, match start, movement, attack and round end.


## 2027-01-01 Patch 304 — Chromium browser gameplay smoke test
- [x] Add pinned Playwright tooling and a dedicated browser-test command.
- [x] Serve the current game locally for browser automation without changing gameplay code.
- [x] Cover load, fighter selection, match start, movement, keyboard Punch/hit resolution, round end, second-round progression, and full-match replay in Chromium.
- [x] Capture page/console errors and retain failure screenshots/traces.
- [x] Add the browser test to the main GitHub Actions workflow and upload diagnostics when available.
- [ ] Confirm the full workflow succeeds on the final Patch 304 HEAD; earlier setup-node cache failure was fixed by removing cache configuration because no npm lockfile is committed.
- [x] Preserve the existing arena renderer and neutral line-drawn test dummies; no stage or fighter art was modified.
- Next smallest task: add desktop/mobile viewport and touch-control browser coverage, then expand AI-mode smoke coverage.


## 2027-01-01 Patch 304 — real-browser failure and fix
- [x] Install and launch real Chromium successfully on Ubuntu 24.04.
- [x] Confirm the full Node suite passed 123/123 in Actions run #328.
- [x] Diagnose the first browser failure: select change listeners passed the Event argument as the document parameter to updateFighterSelectionPreview, so preview labels never refreshed.
- [x] Fix both select listeners to invoke updateFighterSelectionPreview() with no event argument (commit c035621e6d1d9e7a84be804e31e625afa68b74b1).
- [ ] Verify the fix with the full browser gameplay flow on the latest main HEAD, including match start, movement, punch/hit, both round transitions and replay.
- [ ] Mark Patch 304 complete only after the latest GitHub Actions run succeeds.


## Patch 304 — follow-up after runs #329–#330
- [x] Confirm both runs passed Node tests and installed Chromium.
- [x] Diagnose timeout at `window.GhoniemyFoundation.match` after match start.
- [x] Publish the existing match inspection surface before `loop.start()` (commit d0fb3c30c7cb1a14b58070e4c48713d85d84f3fa).
- [ ] Re-run real Chromium gameplay smoke test and verify full movement, attack, round 1, round 2, and replay sequence.
- [ ] Only then close Patch 304.


## Patch 304 — movement assertion follow-up

- [x] Inspect the failed Chromium run #335 and confirm the exact failure: the D key was captured, but Player 1 x remained 360.
- [x] Expose the existing player controller on the read-only browser diagnostic object.
- [x] Focus the visible arena before the movement input and correct the Playwright polling callback to receive the captured x baseline.
- [ ] Re-run the complete Chromium workflow and inspect its logs before claiming movement, attack, round transitions or replay are verified.
- Next smallest task: use the exposed controller/loop state in the next browser failure log to isolate the movement update path; do not bypass the live game loop in the test.


## Patch 304 — fixed-step animation scheduling correction

- [x] Diagnose Chromium movement failure: RAF scheduling used an unbound browser method; the loop was marked running but never ticked.
- [x] Call requestAnimationFrame/cancelAnimationFrame through globalThis in the default GameLoop adapters.
- [x] Add a Node regression test proving the default request/cancel callbacks preserve the global receiver.
- [ ] Confirm the full Chromium smoke test passes on the latest HEAD, including movement, Punch/hit, both round transitions and replay.
- [ ] Only mark Patch 304 complete after the latest Actions run is green.


## 2027-01-01 Chromium round-result assertion follow-up
- [x] Inspect failed Tests run #354: Node syntax and unit tests passed; Chromium movement passed; the browser flow failed because the second round win correctly produced match-complete status while the helper still expected round-over.
- [x] Update the browser helper to accept the expected terminal status and assert round-over after round one, match-complete after round two.
- [ ] Verify the corrected browser smoke test on HEAD `33f3e0f5b676709b0e20b8987bfd57305be146dd` or a later descendant; no successful run has been confirmed yet.
- [ ] Only close Patch 304 after Chromium confirms movement, both round results, replay, and no page/console errors.


## 2027-01-01 Chromium replay status assertion follow-up
- [x] Inspect Tests run #358: Node syntax and full unit suite passed; Chromium installed and verified movement; replay assertion failed only because expected uppercase text did not match the DOM's title-case `Fight in progress`.
- [x] Make the replay status assertion case-insensitive; no gameplay code or assets changed.
- [ ] Verify the full Chromium sequence (fighter selection, match start, movement, Punch/hit, both round transitions, replay and zero page/console errors) on the new main HEAD.
- [ ] Do not mark Browser QA complete until the new workflow is green.


## 2027-01-01 mobile viewport and touch smoke coverage
- [x] Restore the global `[hidden]` CSS rule after Chromium exposed that `#difficulty-wrap` stayed visible in local mode despite its hidden attribute.
- [x] Add a Playwright mobile-viewport test for touch-control visibility, pointer press/release state, and movement through the production touch-input bridge.
- [ ] Verify the complete Node and Chromium workflow on the final main HEAD; earlier main run #370 failed on the hidden-state regression.
- [ ] Keep PRs #1 and #2 unmerged pending explicit approval; PR #3 contains the same isolated hidden-state CSS correction and remains open.
- [ ] Expand mobile QA to jump, crouch, block, Punch, Kick and Special Attacks after the movement test is green.


## 2027-01-01 local two-player browser coverage
- [x] Add a Chromium smoke test for Local Two-Player mode with CPU disabled.
- [x] Verify Player 1 movement using D and Player 2 movement using ArrowLeft independently.
- [x] Verify both keyboard inputs release without remaining pressed.
- [ ] Verify this new browser test and the complete workflow on the pushed HEAD.
- [ ] Extend browser coverage to Player 2 attacks/blocking and touch-control parity; this increment only covers independent movement and key release.


## 2027-01-01 Player 2 combat browser coverage
- [x] Add a separate Chromium smoke test for Local Two-Player Player 2 controls.
- [x] Verify Player 2 enters and exits Block using ArrowDown.
- [x] Verify Player 2 lands a Punch using J and reduces Player 1 health through the live combat loop.
- [ ] Confirm the full GitHub Actions workflow on the new main HEAD; do not mark browser QA complete before the run passes.
- [x] Extend Player 2 browser coverage to Kick, Special Attacks and live knockback.
- [ ] Extend Player 2 touch-control parity coverage.


## 2027-01-01 approved roster specification regression
- [x] Add a dependency-free Node test locking the nine defined character names in the official gameplay roster.
- [x] Assert Grandma Yasmin remains included in the ten-character roster while her gameplay definition stays explicitly pending; no invented stats or attacks.
- [x] Assert the official roster table retains the Punch, Kick and Special columns.
- [ ] Confirm GitHub Actions Tests run #412 on the latest code HEAD; Node tests and syntax check passed, Chromium installation/browser smoke tests were still running at handoff.
- [ ] This documentation-contract test does not establish that all ten fighters are playable; live roster integration remains separate.
- Code test commit: `b559523057975cf1eee8902662154ed0c567b7b0`.
- Documentation handoff commit: `a5f6f563044c3c204d76d04f1499c3973ee416ec`.


## 2027-01-02 Patch 311 — Player 2 knockback browser regression
- [x] Extend the Player 2 Punch browser test to assert that a confirmed hit moves the defender backward.
- [x] Extend Player 2 Kick and Special Attacks coverage to assert both health reduction and live knockback movement.
- [x] Confirm the full GitHub Actions workflow, including real Chromium browser smoke tests, on commit `ed52f6fb0ce163651e0d6da5504a22dd9a307336` (run #476 passed).
- [ ] Expand mobile touch QA to combat actions and confirm Player 2 touch parity.
- No gameplay damage values, move names, character artwork, arena backgrounds, or line-dummy rendering changed.


## 2027-01-02 Patch 312 — mobile touch combat browser coverage
- [x] Add Chromium mobile-viewport coverage for touch Jump, Crouch and Block press/release state.
- [x] Add live touch Punch, Kick and Special Attacks hit-resolution assertions, including release of each touch input.
- [ ] Verify the new mobile touch combat test and full Node/Chromium workflow on commit `748a172320936f0247d79cf4121081e8b0d20c99`.
- [ ] Add two-player touch layout/control ownership coverage after confirming the current single-player touch action set.
- No gameplay code, damage values, move names, character art, arena backgrounds, or line-dummy rendering changed.


## 2027-01-02 UI roadmap approval and Patch 313
- User approved the complete UI roadmap, Patch 313–331, with the Hybrid direction (AAA presentation with arcade fighting-game identity).
- Execution is staged on ui/hybrid-redesign; do not merge to main without explicit user approval.
- [x] Patch 313: add a responsive hybrid cinematic main menu.
- [x] Patch 313: wire Quick Fight to the current default local match and Character Select to the existing setup screen.
- [x] Patch 313: update Chromium browser flows to navigate through the new main menu.
- [ ] Patch 313: verify Node and real Chromium workflows on the exact branch head.
- [ ] Patch 314: redesign the character selection screen and cards without changing character identities, approved art, or gameplay definitions.
- Remaining approved sequence: Patch 315 Versus Screen; 316 In-Game HUD; 317 Mobile Controls UI; 318 Results Screen; 319 Settings; 320 transitions; 321 fighter preview/cards; 322 arena presentation; 323 HUD/combo effects; 324 visual-system consistency; 325 responsive refinement; 326–331 desktop/mobile/gameplay regression, fixes, final visual QA and documentation.
- Preserve current arena backgrounds and temporary line dummies. Do not invent character art, moves, choreography, arena themes, or unresolved character stats.


## 2027-01-02 scheduled audit — Patch 313 exact-head gate
- [x] Recheck PR #5 branch head and Actions evidence after the previous handoff.
- [x] Correct the stale recorded PR head: current exact head before this handoff was `2674e4b6202edf96ef77058c79fe5ffa00811675`; `8aee2b94...` is not the current PR head.
- [x] Confirm main Tests run #500 passed on main HEAD `bc0eacdf6516e1a0aef19d40fffe4cd237715b9a`.
- [ ] Obtain Node + real Chromium CI on the exact current PR head; lookup returned no PR workflow runs.
- [ ] Keep Patch 314 blocked until Patch 313 passes exact-head CI. Do not merge PR #5 without explicit user approval.


## 2027-01-02 Patch 314 — official ten-character selection roster
- [x] Replace the temporary-only roster presentation with the official ten-character lineup: Ghoniemy, Mahmoud, Ali, Yahya, Menna, Nadine, Yasmin, Evil Yasmin, Dead Mahmoud and Grandma Yasmin.
- [x] Distinguish playable test prototype, imported approved Ali assets, and characters whose production integration is still pending.
- [x] Keep Ember, Volt and Onyx clearly labelled as temporary combat-test dummies; they are not part of the canonical roster.
- [x] Add responsive hybrid roster-card styling without fabricating character artwork or altering character definitions.
- [x] Add Chromium coverage asserting all ten canonical entries and the pending state for unintegrated characters.
- [x] Confirm full Node + Chromium GitHub Actions run #508 passed on exact branch HEAD `cceff5bb829733e4891fc6ceae5e0e57933e25df`.
- [x] Patch 314 acceptance complete on `ui/hybrid-redesign`; no merge to main performed.
- [ ] Patch 315 — implement the pre-match Versus Screen and round-intro presentation, preserving existing combat and arena rendering.


## 2027-01-02 Patch 315 — Versus Screen
- [x] Add a pre-match Versus screen with selected fighter names, role subtitles, round number and Fight! callout.
- [x] Wire the intro to the existing match-start path without changing combat definitions, moves, damage, arena or stage renderer.
- [x] Add Chromium coverage for selected fighter identity/roles and intro dismissal into the active match.
- [x] Fix the escaped-line-break syntax regression in `src/main.js`.
- [x] Verify exact branch HEAD `0fbf578ea34a5b51bc13c57af639d1445d47d06d` with GitHub Actions Tests run #516; Node syntax, npm tests and real-browser smoke tests passed.
- [x] Keep PR #5 open/unmerged; no main-branch merge.
- [ ] Patch 316 — refine the in-game HUD while preserving the current combat data and controls.


## 2027-01-02 Patch 316 — live vitality HUD
- [x] Add current/max health readouts for both fighters and update them from live match state.
- [x] Bind the readout elements into the HUD controller so health updates do not interrupt the game loop.
- [x] Verify exact commit `1c18bf900dc109cb66f23f5397e15d8fcddb734a` with GitHub Actions Tests run #523; Node syntax, npm tests and real Chromium smoke tests passed.
- [x] Keep PR #5 open and unmerged; no combat or arena behavior changed.
- [ ] Patch 317 — refine mobile touch-control layout and visual feedback without changing existing key mappings or input semantics.


## 2027-01-02 Patch 317 — mobile touch-control UI
- [x] Refine mobile Movement and Combat control panels with clearer grouping, spacing and pressed/focus feedback.
- [x] Preserve all existing touch key mappings and pointer press/release behavior.
- [x] Add Chromium layout assertions for viewport containment and minimum 44px touch targets.
- [ ] Verify full Node + Chromium workflow on the exact latest branch HEAD; do not close Patch 317 before success.
- [ ] Keep PR #5 open and unmerged pending explicit user approval.


## 2027-01-02 Patch 318 — round and match results screen
- [x] Add a dedicated results panel for round completion and full-match victory, driven only by the existing match status and winner flags.
- [x] Show the round/match result, winner name, current round-win score, and the next valid continuation action.
- [x] Reuse the existing CONTINUE and PLAY AGAIN controls; do not change round targets, scoring, winner selection, combat rules, or replay behavior.
- [x] Add real-Chromium coverage for round-one results, match-complete results, score display, and replay reset.
- [ ] Verify Node tests and the full Chromium browser workflow on the latest exact branch HEAD.
- [ ] Keep PR #5 open and unmerged pending explicit user approval.


## 2027-01-02 Patch 318 — round and match results screen (verified)
- [x] Add a dedicated results panel for round completion and full-match victory, driven by existing match status and winner flags.
- [x] Display winner, score and correct continuation/replay action.
- [x] Cover round result, match victory and replay reset in real Chromium.
- [x] Verify GitHub Actions Tests run #535 on exact branch HEAD e696d5045d6f10162c9c9dcb8deb05484d1df18b.
- [x] Keep PR #5 open and unmerged.

## 2027-01-02 Patch 319 — settings screen
- [x] Add a main-menu Settings entry and responsive preferences screen.
- [x] Add persistent Reduced Motion and High Contrast options, applied immediately and resettable to defaults.
- [x] Add Chromium coverage for navigation, persistence across reload and reset behavior.
- [ ] Verify Node and real Chromium suites on the latest exact branch HEAD.
- [ ] Keep PR #5 open and unmerged pending explicit approval.


## 2027-01-02 Patch 319 — settings screen (verified)
- [x] Add a main-menu Settings entry and responsive preferences panel.
- [x] Add persistent Reduced Motion and High Contrast preferences, immediate application and Reset Defaults.
- [x] Cover settings navigation, persistence across reload and reset in Chromium.
- [x] Verify GitHub Actions Tests runs #536–#541; latest documentation HEAD `b44a736bfe36a696194762ec9b32d2dbbf47ae1b` passed Node and real Chromium checks.
- [x] Keep PR #5 draft and unmerged.

## 2027-01-02 Patch 320 — screen transitions
- [x] Add a reusable entry transition to menu, setup, settings and game-shell navigation.
- [x] Disable non-essential screen transitions when Reduced Motion or the OS reduced-motion preference is active.
- [x] Add Chromium coverage for normal transition entry and reduced-motion behavior.
- [ ] Verify full Node + Chromium GitHub Actions workflow on the exact latest branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 320 — screen transitions
- [x] Add reusable transitions to menu, setup, settings and game-shell navigation.
- [x] Respect Reduced Motion and OS reduced-motion preferences.
- [x] Fix a Chromium test timeout caused by waiting for a redundant animation cleanup event.
- [ ] Verify the corrected full Node + Chromium workflow on exact branch HEAD (run #549).
- [ ] Keep PR #5 draft and unmerged.

## 2027-01-02 Patch 321 — fighter preview and roster cards
- [x] Clarify that current live numeric preview values belong only to the selectable prototype fighters.
- [x] Refine the existing fighter preview and roster card visual hierarchy and readiness labels.
- [x] Preserve the canonical ten-character roster and all pending integration states; do not invent character art, stats or moves.
- [x] Add Chromium coverage for prototype preview stats and all ten roster readiness states.
- [ ] Verify Node and real Chromium tests on latest exact branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 321 — fighter preview and cards (verified)
- [x] Clarify the live test preview applies only to currently selectable prototype fighters.
- [x] Refine fighter preview and canonical roster card hierarchy without inventing art or character data.
- [x] Verify prototype stats and all ten roster readiness states in Chromium (run #552 passed).

## 2027-01-02 Patch 322 — arena presentation
- [x] Add presentation overlays identifying the temporary background and pending original stage artwork approval.
- [x] Preserve the current canvas, stage renderer, floor, camera, parallax and neutral test dummies.
- [x] Add mobile overlay geometry coverage.
- [x] Diagnose the initial combo browser-test setup failure (17/18 tests passed) and replace the timing-sensitive attack sequence with deterministic existing-tracker state; rerun full Node + Chromium workflow on latest exact branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 322 — arena presentation (verified)
- [x] Add restrained presentation overlays for the temporary stage and renderer status.
- [x] Preserve canvas, stage renderer, floor, camera, parallax and neutral test dummies.
- [x] Verify mobile overlay bounds in Chromium (run #557); latest Patch 322 documentation HEAD passed in run #559.

## 2027-01-02 Patch 323 — HUD and combo effects
- [x] Connect the existing combo tracker to the live HUD without changing combo rules or combat values.
- [x] Show consecutive hit count and accumulated damage; hide the callout after combo expiry.
- [x] Respect reduced-motion settings in combo callout styling.
- [x] Add browser integration coverage for combo display and expiry.
- [ ] Verify full Node + Chromium workflow on latest exact branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 324 — visual system consistency
- [x] Define shared surface, border, radius and focus tokens.
- [x] Apply shared tokens to existing UI panels without redesigning screens or altering gameplay.
- [x] Add consistent keyboard focus indicators and reduced-motion safeguards.
- [x] Add real-browser assertions for token values and visible focus styling.
- [x] Verify Node tests and all 19 real-Chromium browser tests in GitHub Actions run #575 on exact documentation HEAD `2d634f22e6412c3ada85234903a8c6213f4b69df`.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.

- [x] Diagnose first browser run: the existing higher-specificity main-menu focus selector overrode the new shared token; 18/19 browser tests passed.
- [x] Add a targeted main-menu focus override using the shared token; rerun pending.

## 2027-01-02 Patch 324 — visual system consistency (verified)
- [x] Shared tokens and keyboard focus/reduced-motion consistency complete.
- [x] GitHub Actions run #575 passed on exact documentation HEAD `2d634f22e6412c3ada85234903a8c6213f4b69df`.


## 2027-01-02 Patch 325 — responsive refinement
- [x] Tighten narrow-phone layout for the header, menu, setup preview, roster cards, match HUD, results and versus presentation.
- [x] Preserve existing touch-control mappings and minimum touch-target sizing.
- [x] Add Chromium checks at 320, 360, 390, 430, 768, 1024 and 1440px for horizontal overflow and essential roster/setup visibility.
- [x] Add 320px in-match containment checks for HUD, arena, touch controls and action buttons.
- [ ] Verify the complete Node and Chromium workflow on the exact latest branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 325 — responsive refinement (verified)
- [x] Refine narrow-phone layout for header, menu, setup preview, roster cards, match HUD, results and versus presentation.
- [x] Preserve touch-control mappings and touch-target sizing.
- [x] Cover 320, 360, 390, 430, 768, 1024 and 1440px with Chromium overflow/layout checks.
- [x] Cover 320px in-match HUD, arena, touch controls and action buttons.
- [x] Verify the final Node + Chromium workflow in GitHub Actions run #581 on exact HEAD `3c6349fb8f2a089b0e9fc53a859365e0def3db90`.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 326 — high-DPI canvas and lifecycle QA
- [x] Add Chromium coverage at deviceScaleFactor 3 for the existing 2× canvas backing-store cap.
- [x] Verify logical pointer mapping after portrait, landscape, narrow-phone and desktop viewport resizing during a live match.
- [x] Verify pagehide stops the fixed-step loop and prevents later simulation updates.
- [ ] Verify the full Node + Chromium workflow on the exact latest branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## Patch 326 — resize regression diagnosis
- [x] Root cause isolated: transition `scale(.992)` affected `getBoundingClientRect()` while the ResizeObserver's layout size remained untransformed.
- [x] Switch the Canvas backing-store resize calculation to untransformed `clientWidth` and `clientHeight`.
- [x] Align high-DPI regression assertions with layout dimensions and retain coordinate-mapping assertions against the real client rect.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #593 on exact final HEAD `1ab27abc325a9979072c0cb11eebaab136d89e72`; code/test HEAD also passed in run #591.


## 2027-01-02 Patch 327 — sprite failure fallback browser coverage
- [x] Add a Playwright fixture that returns a test-only manifest referencing a missing Ghoniemy idle sheet.
- [x] Assert loader failure is isolated and no nonexistent sprite is registered.
- [x] Verify the live match still runs and the existing procedural fallback draws Ghoniemy in Chromium.
- [x] Keep the fixture isolated from the production sprite manifest and approved artwork.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #598 on exact final docs HEAD `227baa4fbe556dfa8da989146ae72c1e89179e92`; code/test HEAD passed in run #596.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 328 — manifest outage fallback browser coverage
- [x] Simulate an HTTP 503 response for the sprite-manifest request in an isolated Playwright test.
- [x] Assert the loader reports the manifest failure without producing an uncaught page error.
- [x] Verify Quick Fight remains active and the procedural fighter fallback is rendered.
- [x] Keep production manifest and approved sprite assets unchanged.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #603 on exact final docs HEAD `e7259c998c8b8242e616a67a8d988568d4f33844`; code/test HEAD passed in run #601.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 329 — valid sprite-sheet browser integration
- [x] Generate an in-memory PNG fixture within the Playwright test only; do not add it to production assets.
- [x] Intercept a test-only manifest with `idle` and `walk` clips sharing one sprite sheet.
- [x] Verify both clips load, share the decoded image and pass through the existing asset registry.
- [x] Verify Chromium renders the loaded Ghoniemy sprite during an active match, replacing the procedural dummy for that character.
- [x] Preserve production manifest, approved assets, gameplay and move definitions.
- [x] Verify the full Node + Chromium workflow in GitHub Actions run #609 on code/test HEAD `f4dee691d69de244585addb72d5858deb4a92f9a`; PNG decoding, clip registration and live sprite rendering passed.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 330 — live walk-animation frame playback
- [x] Reuse the isolated two-frame PNG test fixture from the sprite integration test.
- [x] Press the existing right-move control during a live Chromium match and assert the fighter position changes.
- [x] Verify the second sprite-sheet frame is rendered after the runtime selects the `walk` clip.
- [x] Keep all gameplay inputs and move definitions unchanged; test-only.
- [ ] Verify the full Node + Chromium workflow on the exact latest branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 331 — production sprite manifest boundary guard
- [x] Add a regression test requiring production sprite references to use safe relative paths under `assets/`.
- [x] Require the approved PNG sheet format in every production manifest path.
- [x] Reject test, fixture, mock and test-runner directory segments from production sprite paths.
- [x] Leave the production manifest and all approved assets untouched.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #617 on exact final docs HEAD `71f453dbb1c8c8fc81b4719562ab27f3d3162cea`.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 332 — accessibility semantics and keyboard menu navigation
- [x] Associate Fighter Select with its visible heading and provide a label for the live-match shell.
- [x] Declare non-form navigation controls as `type="button"`.
- [x] Add Chromium checks for named major screens, buttons, fields and accessible health meters.
- [x] Add keyboard-only Tab/Shift+Tab/Enter navigation coverage for the main menu.
- [x] Keep visual styling and gameplay behavior unchanged.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #623 on exact final docs HEAD `eff3ce1a978490d5ba5f5c4b1f58d607d8276dfe`.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 333 — hidden-tab simulation lifecycle
- [x] Stop the fixed-step loop when the browser document becomes hidden.
- [x] Clear held keyboard state and previous controller state on hide.
- [x] Restart cleanly on visibility return without replaying hidden-tab elapsed time.
- [x] Add real-Chromium coverage for pause, key clearing, stable hidden update count and bounded resume updates.
- [x] Preserve visible-game combat timings and gameplay rules.
- [ ] Verify full Node + Chromium workflow on the exact latest branch HEAD.
- [ ] Keep PR #5 draft and unmerged pending explicit user approval.


## 2027-01-02 Patch 334 — multi-pointer touch ownership (verified)
- [x] Track all active pointer IDs per touch button instead of overwriting the previous pointer owner.
- [x] Keep the mapped game key active until every owning pointer releases or is cancelled.
- [x] Cover pointerup ordering, pointercancel and lostpointercapture in real Chromium.
- [x] Verify full Node + Chromium workflow in GitHub Actions run #631 on exact code/test HEAD `0731f3b0ab4885d7e1b5eb8b01936f7fe8c7a49b`.
- [x] Keep PR #5 draft and unmerged pending explicit user approval.
- [ ] Patch 335 — audit mobile two-player touch controls and prevent simultaneous Player 1/Player 2 touch actions from sharing or leaking input state.


## 2027-01-02 Patch 335 — local two-player touch isolation (verified)
- [x] Bind the Player 2 touch deck to the shared match input manager.
- [x] Keep Player 1 and Player 2 touch controls isolated while both are pressed; releasing one player's control must not release the other player's key.
- [x] Verify Player 2 touch Punch and cancellation cleanup in real Chromium.
- [x] Verify Player 2 touch controls are hidden in CPU mode and visible in local two-player mode.
- [x] Fix the 320px browser selector ambiguity using an exact accessible-name match.
- [x] Verify GitHub Actions Tests run #640 on exact branch HEAD `d9e0919fb4e71ebf2fecdb1ed1ea886492b5fa83`; Node syntax, npm tests and all 31 real-Chromium tests passed.
- [x] Keep PR #5 draft/open and unmerged; no merge to main.


## Deferred balance note — implement only after the current work is complete
- [ ] Yahya: add a 2-second minimum interval between consecutive summons.
- [ ] Keep the existing Ultimate Bar charge behavior unchanged.
- [ ] Add cooldowns for Punch and Kick; durations are not yet specified and must be confirmed before implementation.
- [ ] Do not change character stats, move damage, animation choreography or other balance values as part of this deferred note.


## 2027-01-02 Patch 336 — Player 2 touch action parity (verified)
- [x] Add real-browser coverage for Player 2 touch Jump and Crouch pose changes.
- [x] Verify Player 2 touch Block engages and releases correctly.
- [x] Verify Player 2 touch Kick and Special Attacks resolve real hits.
- [x] Preserve pointer identity between each touch press and release.
- [x] Verify GitHub Actions Tests run #644 on exact code/test HEAD `2d5f5b5cb81577e0c80836c799c511f4276b4044`; Node syntax, npm tests and all 32 Chromium tests passed.
- [x] Keep PR #5 draft/open and unmerged.

## Patch 337 — Player 2 touch movement integration
- [ ] Verify Player 2 touch Move Left and Move Right change the live fighter position in a real browser.
- [ ] Verify Player 1 and Player 2 can move independently through their touch decks while both controls are held.
- [ ] Verify releasing one player's movement control does not stop the other player's movement.
- [ ] Preserve existing key mappings and combat behavior; do not change movement speed or physics.


## 2027-01-02 Patch 337 — independent two-player touch movement (verified)
- [x] Verify Player 1 Move Right and Player 2 Move Left change both live fighter positions in real Chromium.
- [x] Verify both touch movement controls can remain held simultaneously without sharing input state.
- [x] Release Player 2 while Player 1 remains held; verify Player 1 continues moving and Player 2 stops.
- [x] Preserve current mappings, movement speeds, physics and combat behavior.
- [x] Verify GitHub Actions Tests run #649 on exact code/test HEAD `eedf1ec49466017a390302a493af3f68e3d484f2`; Node syntax, npm tests and all 33 Chromium tests passed.
- [x] Keep PR #5 draft/open and unmerged.

## Patch 338 — Player 2 multi-pointer touch ownership
- [ ] Verify two simultaneous pointers on one Player 2 touch button keep the mapped key pressed until the final pointer releases.
- [ ] Verify Player 2 pointer cancellation and lost pointer capture clear the key and pressed accessibility state.
- [ ] Preserve Player 1 controls and existing multi-pointer semantics; no gameplay changes.


## 2027-01-02 Patch 338 — Player 2 multi-pointer touch ownership (verified)
- [x] Verify two simultaneous pointers on a Player 2 touch button keep the mapped key pressed after the first pointer releases.
- [x] Verify final pointer cancellation clears the mapped key and `aria-pressed` state.
- [x] Verify lost pointer capture also clears the mapped key and pressed state.
- [x] Verify GitHub Actions Tests run #652 on exact code/test HEAD `1d77441684faf6a2f09bf1e95e43c7fa93129ddc`; Node syntax, npm tests and all 34 Chromium tests passed.

## Patch 339 — Touch-state cleanup across match navigation
- [ ] Check whether an active touch press can remain held when leaving an active match for fighter selection or restarting a match.
- [ ] Add real-browser coverage for stale Player 1/Player 2 touch state across navigation and rematch transitions.
- [ ] If a leak is reproduced, release only transient touch state at the appropriate lifecycle boundary without changing normal in-match input.


## 2027-01-02 Patch 339 — touch-state cleanup across match navigation (verified)
- [x] Add a non-destructive reset operation to touch-control bindings.
- [x] Clear Player 1 and Player 2 active pointer state, mapped keys and `aria-pressed` feedback when leaving the match.
- [x] Reset touch state when the document becomes hidden.
- [x] Dispose both touch-control bindings during pagehide cleanup.
- [x] Verify a new match accepts Player 2 touch input after returning to fighter selection.
- [x] Verify GitHub Actions Tests run #657 on exact code/test HEAD `64227689ed0729afac7d1a618983b0fd5e661873`; Node syntax, npm tests and all 35 Chromium tests passed.

## Patch 340 — hidden-tab touch feedback regression
- [ ] Verify hiding the document clears active Player 1 and Player 2 touch keys and pressed accessibility states.
- [ ] Verify returning to the visible document does not restore stale touch presses.
- [ ] Preserve the existing hidden-tab simulation pause/resume behavior.
