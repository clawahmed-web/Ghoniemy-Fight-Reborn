# Project Status — Temporary Playable Roster

## Repository
- `clawahmed-web/Ghoniemy-Fight-Reborn`
- Branch: `design/aaa-fighting-ui`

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


## 2027-01-02 — approved sprite integration into fighter selection
- Confirmed the current manifest contains approved six-frame Idle clips for Ghoniemy, Nadeen and Yasmin, and verified all 18 referenced Idle PNG paths exist in this branch.
- Added a live animated portrait canvas for each player in fighter select. Portraits read the existing AssetRegistry and use the approved Idle frames; Player 2 is mirrored to face Player 1.
- Selection changes update the portraits. The previews refresh after manifest loading and while the page is open.
- For fighters without registered approved art, the preview explicitly reports that approved art is unavailable rather than drawing an invented character.
- Added Chromium assertions that Nadeen, Ghoniemy and Yasmin each resolve to an approved sprite in the selection preview.
- Commits: `33ea968` (HTML), `8f528a6` (CSS), `e55e70e` (sprite preview integration), `c0119a3` (browser assertions).
- Verification boundary: no Actions run was returned for the latest test commit at the time of this note. Do not mark browser verification complete until CI runs on `c0119a3` and passes.
- Gameplay combat rules and hitboxes were not changed. This patch connects existing approved idle art to character select; it does not claim the complete roster or all combat animations are finished.


## 2027-01-02 — approved combat animation fallback and timing
- Updated the fighter renderer so a character with registered approved Idle artwork never falls back to the invented line-dummy renderer merely because a particular action clip is missing; the approved Idle clip is held until the missing action art is supplied and approved.
- Locomotion now selects a registered Run clip when available, otherwise Walk.
- Added `khodBox` to the action-clock animation set so Nadeen's tissue-box action advances from its own actionTime rather than global match time.
- Added renderer regressions for missing-action fallback and Nadeen Khod Box timing.
- Commits: `ccba969` renderer; `3dbae98` tests.
- CI status: no workflow run was returned for `3dbae98cbc03662619244d09ee450a38dcde02c5` at the time of this update. Do not mark this patch verified until Actions completes successfully.
- No combat damage, attack timing, hitboxes, approved art files, or arena rendering were changed.

## 2027-01-01 Patch 304 — final Chromium verification
- GitHub Actions Tests run #426 completed with conclusion `success` on branch `design/aaa-fighting-ui`, exact HEAD `5124fef574e8a4a813843007e2c721f57469b932`.
- The `node-tests` job passed `node --check src/main.js`, `npm test`, Chromium installation, and the real-browser gameplay smoke tests.
- Browser test coverage includes fighter selection and approved sprite previews before match start, match launch, keyboard movement and attack, round completion, replay/reset, plus mobile and desktop layout checks.
- This verifies the automated Chromium scenarios only; it is not a substitute for human visual QA or a full device/input compatibility review.
- No new move choreography or artwork was introduced. The branch remains separate; no merge to `main` was performed.

## 2027-01-01 roster copy and gallery playback refinement
- Corrected the fighter-select introduction so it identifies Ghoniemy, Nadeen and Yasmin as fighters with approved character art, and Ember, Volt and Onyx as temporary test fighters.
- Added a Chromium assertion for the approved-versus-temporary roster wording. Tests run #429 passed, including Node tests and the real Chromium browser smoke tests, on commit `5a21d9b64ef6954532b57064ba196a87202cc81d`.
- Fixed animation gallery playback to advance using the requestAnimationFrame timestamp delta rather than assuming exactly 60 callbacks per second. Playback is now independent of 60/120/144 Hz refresh rates, with a delta cap to avoid a large jump after a paused/background tab.
- This is a playback-timing correction only; it does not change sprite assets, animation frame order, fps metadata, combat timing, hitboxes or move choreography.
- CI for the gallery playback refinement is pending and must be checked against its exact commit before marking it verified.


## 2027-01-02 independent keyboard and touch input ownership
- [x] Track each held key by input source so releasing a touch button cannot clear the same key while it remains held on the keyboard, and vice versa.
- [x] Clear only keyboard-owned holds on window blur; preserve active touch ownership until its pointer is released/cancelled or controls are cleaned up.
- [x] Add regression tests for mixed-source release order, blur behaviour, and full input clearing.
- [ ] Verify the full Node and Chromium workflow on the resulting branch HEAD; no successful run is claimed yet.
- No combat values, hitboxes, fighter artwork, move choreography, or arena rendering were changed.

## 2027-01-02 multi-pointer touch input hardening
- [x] Track active pointer IDs per touch button instead of overwriting the prior pointer when a second finger presses the same control.
- [x] Keep the action held until the final active pointer is released, cancelled, or loses capture.
- [x] Ignore duplicate pointer-down events and pointer-up/cancel events for unknown pointer IDs.
- [x] Add touch-control regression coverage for simultaneous pointers, duplicate/unknown events, cancellation, and cleanup.
- [ ] GitHub Actions has not reported a run or status for test commit `49c455e5f973adcabb6ad7b5b8697e1f23c4e9a0`; Node and Chromium results remain unverified.
- No combat values, hitboxes, approved artwork, move choreography, or arena rendering changed.

## 2027-01-02 CPU mode browser coverage
- [x] Add a Chromium scenario that selects Player vs CPU, checks the Easy/Normal/Hard options, starts a match at each difficulty, and asserts that the CPU opponent advances toward Player 1.
- [x] Assert that switching back to Local Two Players hides the CPU difficulty selector.
- [ ] CI verification is pending; no test result is claimed until Actions reports the exact branch HEAD as successful.

## 2027-01-02 mixed-source and multi-pointer browser regression
- [x] Add a real-browser test that holds the same action through keyboard and touch simultaneously, releases the keyboard while touch remains active, and confirms the input clears only after the final touch pointer is released.
- [x] Exercise two distinct touch pointer IDs on the same control and verify the action remains held between releases.
- [ ] GitHub Actions status is still pending for the current branch HEAD; the browser test is committed but not yet reported as passed.

## 2027-01-02 AI combat decision integration tests
- [x] Add updateAI integration coverage for entering Block against a close attacking opponent.
- [x] Add updateAI integration coverage for starting Special Attacks at close range when selected by the difficulty profile.
- [x] Add updateAI integration coverage for releasing Block when the next decision is idle.
- [ ] Node and Chromium CI remain unverified on the latest branch HEAD; these tests are committed but no pass is claimed.
- No AI tuning, damage, hitboxes, or move choreography changed; this increment adds tests only.


## 2027-01-02 verified CI handoff — CPU and input regression coverage
- GitHub Actions Tests run #424 completed successfully on commit `599678c31d6b1e8697dea0ac96c4590576f0276c`.
- The `node-tests` job passed `node --check src/main.js`, `npm test`, Chromium installation, and `npm run test:browser`.
- The real-browser suite includes CPU Easy/Normal/Hard mode startup and approach movement, Local mode difficulty-selector visibility, mixed keyboard/touch ownership, and two simultaneous pointers on one touch control.
- The Node suite includes AI Block, Special Attacks initiation, and Block release integration cases.
- CI is verified for this exact commit. This does not establish manual visual QA or physical-device testing.
- No combat balance, damage, hitboxes, approved art, arena rendering, or move choreography changed. No PR was merged and `main` was not modified.


## 2027-01-02 deterministic AI browser verification
- GitHub Actions Tests run #452 completed successfully on exact commit `297605dba533c838cadf898524e70025dcc5f463`.
- The `node-tests` job passed `node --check src/main.js`, the complete `npm test` suite, Chromium installation, and the real-browser gameplay smoke tests.
- Added deterministic Chromium coverage that drives the live AI controller through Block against a close Punch, Special Attacks initiation at close range, and Block release after an idle decision.
- These checks validate existing decisions; no AI difficulty tuning, combat balance, damage, hitboxes, move choreography, artwork, or arena rendering changed.
- CI confirms automated scenarios only; physical-device testing and human visual QA remain separate.
- Branch remains `design/aaa-fighting-ui`; no PR was merged and `main` was not modified.


## 2027-01-02 AI hitstun and spacing regression verification
- GitHub Actions Tests run #457 completed successfully on commit `7b5faad960c12db3584b3aba9dcba415d4cddd27`.
- The workflow passed `node --check src/main.js`, all `npm test` cases, Chromium installation, and the real-browser gameplay smoke suite.
- Added unit regressions covering AI hitstun decision suppression and approach movement outside the decision range.
- The hitstun test explicitly allows the combat system's normal friction to reduce velocity; it verifies the AI does not consume a decision roll or initiate an action during hitstun.
- No gameplay implementation, AI tuning, combat values, hitboxes, artwork, or arena rendering changed in this test increment.
- Automated CI does not replace manual visual QA or physical-device testing.

## 2027-01-02 AI attack recovery, continuity and facing verification
- GitHub Actions Tests run #463 completed successfully on code-test commit `cbb03866ea3acd63794b5b540d46bc68b5d1e7dc`.
- The workflow passed `node --check src/main.js`, the full `npm test` suite, Chromium installation, and real-browser gameplay smoke tests.
- The Node suite includes regressions confirming the AI does not replace an in-progress Kick and updates its facing toward the player during the reaction-delay window without consuming a decision roll.
- The same passing workflow also verifies the previously added attack recovery cooldown regression.
- This increment is test-only; AI difficulty tuning, combat balance, damage, hitboxes, move choreography, approved artwork, and arena rendering were not changed.
- Branch remains `design/aaa-fighting-ui`; no PR was merged and `main` was not modified.


## 2027-01-02 current branch verification handoff
- Rechecked the latest branch commits; current verified code/test HEAD is `7d9dbb70b341d41f3d54df92eaeb51ee659b8678`.
- GitHub Actions Tests run #465 completed successfully on that exact commit. The workflow passed `node --check src/main.js`, `npm test`, Chromium installation, and real-browser gameplay smoke tests.
- The latest test increment locks the complete sprite and stage manifest contract; no gameplay behavior, combat balance, approved art, or arena rendering was changed in this verification step.
- AI regression coverage for recovery cooldown, in-progress attack continuity, and facing during reaction delay was already verified in Tests run #463; run #465 verifies the later manifest-contract test HEAD.
- No PR was merged and `main` was not modified by this branch handoff.
- Remaining work: audit asset transparency beyond alpha-capable PNG encoding, complete the approved art inventory only with user-approved source sheets, and continue end-to-end gameplay review without changing unresolved character behavior.


## 2027-01-02 PNG pixel transparency validation
- Added actual PNG pixel-data validation to `tests/asset-manifest-integrity.test.js`: concatenate IDAT chunks, inflate image data, reverse PNG row filters 0–4, and inspect alpha samples.
- Registered frames must contain both fully transparent pixels (alpha = 0) and visible pixels (alpha > 0); manifest width/height must match the decoded IHDR dimensions.
- The validator explicitly supports non-interlaced grayscale+alpha or RGBA PNGs at 8-bit and 16-bit depth. Unsupported encodings fail with a clear assertion rather than being incorrectly reported as validated.
- This is a test-only change. No image bytes, approvals, gameplay code, combat rules, move choreography, or arena rendering were changed.
- Commit: `8680405617d28a391c82a9ff8f98fcf7667cbacf`. GitHub Actions verification is pending; do not treat this pixel-level check as passed until the workflow succeeds on this exact commit.


## 2027-01-02 PNG native-size validation correction
- The first pixel-decoder CI attempt correctly exposed that Nadeen's individual PNG frames are 342×512 while the manifest declares a 512×768 logical frame box. These dimensions share the same aspect ratio; treating the logical render box as the encoded PNG's native pixel dimensions was an incorrect test assumption.
- Updated the preflight to require all PNGs within a clip to share one native size and to match the manifest's frame aspect ratio, while retaining actual alpha-pixel decompression and transparent/visible pixel checks.
- The initial run (#466) failed on the false native-size equality assumption (140 passed, 1 failed); the corrected test commit is `69b7f845f1568642c1a124bbe30a48a6c66dedc7`. Verification of the corrected commit is pending.
