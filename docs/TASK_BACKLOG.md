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

## 2027-01-02 multi-pointer touch input hardening
- [x] Preserve a touch action while multiple pointers remain on the same touch button.
- [x] Ignore duplicate pointer-down and unknown pointer-up/cancel events.
- [x] Release the action on the final pointer-up, pointer-cancel, lost capture, or page cleanup.
- [x] Add unit tests for simultaneous pointers, duplicate/unknown pointer events, cancellation, and cleanup.
- [ ] Verify Node and Chromium workflows on the resulting HEAD; no successful Actions run has been returned yet.
- Next: add a browser-level CPU-mode smoke test for Easy/Normal/Hard, and then verify the full CI workflow. Keep the branch unmerged.

## 2027-01-02 CPU mode browser coverage
- [x] Add real-browser checks for the CPU mode selector and Easy/Normal/Hard options.
- [x] Start a match at each difficulty and verify that the CPU-controlled opponent advances toward Player 1.
- [x] Verify that Local Two Players hides the CPU difficulty selector.
- [ ] Wait for CI on the resulting branch HEAD before marking this scenario verified.

## 2027-01-02 mixed-source and multi-pointer browser regression
- [x] Add Chromium coverage for simultaneous keyboard and touch ownership of the same action.
- [x] Add Chromium coverage for two pointer IDs on one touch control, ensuring the action remains held until the final release.
- [ ] Confirm Node and Chromium workflow on current branch HEAD before marking input hardening verified.
- [ ] Next gameplay task after CI: review AI difficulty behavior beyond approach movement, then test attacks/block decisions without changing combat balance unless separately approved.

## 2027-01-02 AI combat decision integration tests
- [x] Test the AI controller's actual Block transition against an attacking player.
- [x] Test actual Special Attacks initiation from a deterministic close-range decision.
- [x] Test releasing Block on an idle decision.
- [ ] Verify the full Node and Chromium workflows on the current HEAD before treating AI integration as complete.


## 2027-01-02 CI verification — Tests run #424
- [x] Confirm exact commit `599678c31d6b1e8697dea0ac96c4590576f0276c` has a completed successful GitHub Actions Tests run (#424).
- [x] Confirm Node syntax check and full `npm test` passed.
- [x] Confirm Chromium installation and real-browser gameplay smoke tests passed.
- [x] Confirm browser coverage for CPU difficulty modes, local-mode selector visibility, keyboard/touch ownership, and simultaneous touch pointers.
- [x] Confirm AI integration unit tests for Block, Special Attacks, and Block release are included in the passing Node suite.
- [ ] Next: add deterministic browser-level assertions for AI combat decisions (not just approach movement), while keeping difficulty tuning and combat balance unchanged.
- Branch remains `design/aaa-fighting-ui`; no PR merge and no changes to `main`.


## 2027-01-02 deterministic AI browser verification
- [x] Add a real Chromium scenario for the AI entering Block against a close-range attacking player.
- [x] Add a real Chromium scenario for deterministic Special Attacks initiation at close range.
- [x] Add a real Chromium scenario confirming the AI releases Block after an idle decision.
- [x] Verify syntax, the complete Node suite, Chromium installation, and browser smoke tests in GitHub Actions Tests run #452 on exact commit `297605dba533c838cadf898524e70025dcc5f463`.
- [x] Keep the tests observational: no difficulty tuning, combat balance, damage, hitboxes, move choreography, approved artwork, or arena rendering changed.
- [ ] Continue with AI decision coverage for retreat/spacing and attack recovery, without changing behavior unless a separately approved bug is demonstrated.
- Branch remains `design/aaa-fighting-ui`; no merge to `main`.


## 2027-01-02 AI hitstun and spacing guardrails
- [x] Add a regression asserting the AI does not start a new decision or alter its movement while hitstun is active.
- [x] Add a regression asserting the AI approaches when outside its current decision range.
- [x] Keep this increment test-only; no AI behavior, difficulty values, combat rules, or move timing changed.
- [x] Verify the new tests and full Chromium workflow on corrected descendant commit `7b5faad960c12db3584b3aba9dcba415d4cddd27` (Tests run #457 passed).


## 2027-01-02 AI hitstun test correction
- Actions run #456 exposed an overstrict test expectation: the combat update correctly applies friction to velocity during hitstun, even though the AI controller returns without issuing a new decision.
- Updated the assertion to verify velocity remains positive and is reduced by normal friction, while the AI seed remains unchanged and no action starts.
- This is a test correction; gameplay code and AI behavior are unchanged.
- [x] Verify syntax, full Node suite, Chromium installation and browser smoke tests on `7b5faad960c12db3584b3aba9dcba415d4cddd27` (Tests run #457 passed).


## 2027-01-02 AI attack recovery regression
- [x] Add a regression ensuring an AI attack decision cannot bypass the fighter's active recovery cooldown.
- [x] Assert the fighter remains idle and the cooldown remains active when the selected attack is rejected by the combat controller.
- [x] Test-only increment; no combat or AI implementation changed.
- [x] Verify Node and Chromium workflows in Tests run #463 on code-test commit `cbb03866ea3acd63794b5b540d46bc68b5d1e7dc`.

## 2027-01-02 AI continuity and facing regressions
- [x] Add a regression ensuring a live AI attack is not replaced by a newly selected action before the current action completes.
- [x] Add a regression ensuring AI facing tracks the player's side during the reaction-delay window without consuming a decision roll.
- [x] Verify syntax, the full Node suite, Chromium installation and browser smoke tests in Tests run #463 on `cbb03866ea3acd63794b5b540d46bc68b5d1e7dc`.
- [ ] Keep this increment test-only; do not change AI difficulty tuning, combat balance, damage, hitboxes or move choreography.


## 2027-01-02 current HEAD verification refresh
- [x] Confirm latest code/test HEAD `7d9dbb70b341d41f3d54df92eaeb51ee659b8678` on `design/aaa-fighting-ui`.
- [x] Confirm GitHub Actions Tests run #465 passed on that exact commit, including syntax, full Node tests, Chromium install, and real-browser gameplay smoke tests.
- [x] Record that manifest-contract coverage and AI regressions are test-only; no combat balance, move choreography, approved art, or arena rendering changed.
- [x] Keep work on `design/aaa-fighting-ui`; no PR merge and no `main` modification.
- [ ] Next: strengthen asset validation only where the PNG format checks can be proven correct; distinguish alpha-capable encoding from actual transparent pixel content. Do not label PNGs visually approved based on structural checks alone.


## 2027-01-02 actual PNG transparency pixel validation
- [x] Replace alpha-channel-presence-only checks with decompression of PNG IDAT pixel data.
- [x] Reverse PNG filters 0–4 and verify every registered frame contains at least one alpha-zero pixel and at least one visible pixel.
- [x] Check decoded IHDR width/height against the manifest frame dimensions.
- [x] Explicitly scope support to non-interlaced grayscale+alpha/RGBA PNGs at 8-bit or 16-bit depth; unsupported formats fail clearly rather than passing a weaker check.
- [x] Keep the increment test-only; do not alter image bytes, art approval, gameplay, combat balance, or arena rendering.
- [ ] Verify syntax and full Node/browser CI on commit `8680405617d28a391c82a9ff8f98fcf7667cbacf` before marking this task complete.
- Next: inspect any unsupported registered PNG encoding and extend the decoder only with targeted fixtures; do not silently skip transparency checks.


## 2027-01-02 PNG native dimensions versus logical frame box
- [x] Inspect the first decoder CI failure rather than weakening the actual alpha-pixel check.
- [x] Establish that Nadeen PNG native dimensions (342×512) differ from the manifest logical frame box (512×768) but preserve the same aspect ratio.
- [x] Correct the test to validate consistent native PNG dimensions within each clip and match the manifest frame aspect ratio, instead of requiring false native-size equality.
- [ ] Verify corrected test commit `69b7f845f1568642c1a124bbe30a48a6c66dedc7` in full GitHub Actions CI.
