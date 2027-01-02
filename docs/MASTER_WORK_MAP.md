# Ghoniemy Fight Reborn — Master Work Map

**Document role:** Single ordered execution map and durable handoff index  
**Last updated:** 2027-01-02  
**Repository:** `clawahmed-web/Ghoniemy-Fight-Reborn`  
**Default branch:** `main`  
**Current audited main HEAD:** `8305e2f77e1c3bca76330c3c2b88aa021a48cc16`  
**Current main CI:** Tests run #486 — success on the audited HEAD  
**Current active UI work:** PR #5, draft, not merged; exact PR-head CI must pass before Patch 313 is closed.

This file is the durable project map to resume from after a conversation reset. Update it whenever the active phase, patch, repository HEAD, verification status, or approval dependency changes. It is a planning and handoff document, not evidence that planned features are implemented.

---

## 1. Non-negotiable project rules

1. Continue the existing browser game from the latest `main` HEAD. Never restart, replace, or rebuild the repository from scratch.
2. Never merge a pull request without Ahmed's explicit approval.
3. Preserve existing working gameplay, combat rules, arena backgrounds, floor, stage layers, parallax, camera, and temporary neutral line dummies unless a narrowly scoped approved change requires otherwise.
4. Do not delete, overwrite, rename, or silently reinterpret source artwork, animation frames, character identities, move names, choreography, stats, or special conditions.
5. New production artwork follows **Modern 2D Hand-Drawn**: smooth, detailed illustrated 2D sprites; not pixel art.
6. Each move/animation requires user-defined action direction and explicit visual approval before its frames are treated as production assets.
7. Do not invent unresolved content: Grandma Yasmin's gameplay, five arena concepts, missing Khaled sheets, Nadine's Kamehameha duration, meter gains, bonus cooldown semantics, block chip policy, Yahya's 26-versus-25 discrepancy, or any other unspecified rule.
8. Keep draft assets separate from approved assets. A successful upload or import workflow does not itself mean an asset is visually approved.
9. Mark work complete only after code/assets exist on the relevant branch and the exact relevant tests/visual checks pass.
10. Every handoff records: branch and HEAD, active patch, changed paths, exact tests and results, open blockers, approvals needed, and next smallest action.

## 2. Current repository baseline

- Main HEAD: `8305e2f77e1c3bca76330c3c2b88aa021a48cc16`.
- Latest main Tests workflow: run #486, completed successfully on that SHA.
- Patch 311: full Node + real Chromium workflow passed on `ed52f6fb0ce163651e0d6da5504a22dd9a307336`, run #476.
- Patch 312: mobile touch coverage was added; check the latest recorded exact-head verification before calling it complete.
- Patch 313 touch pointer ownership regression: added to main; run #486 is green on the latest main docs handoff. The test code commit is `54a3b8ce2c30fe60b67f48f6f842571b4795222d`.
- Patch 313 UI Main Menu: separate draft PR #5 on `ui/hybrid-redesign`; not merged. Its recorded run #483 failed. The green main run #486 does **not** validate PR #5.
- Other draft PRs #1–#4 remain unmerged. PR #4 contains the approved Yasmin import; PR #2 the approved Nadeen import; PR #1 gallery/import work; PR #3 hidden-state CSS correction. Review and validate each against its exact head; do not merge without approval.
- The playable baseline still relies on temporary vector line dummies EMBER, VOLT and ONYX plus procedural fallback rendering. They are test placeholders, not canonical character artwork.
- The five original Ghoniemy source sheets were removed from main at the user's explicit request on 2027-01-01. No production Ghoniemy sheets are currently registered on main. Do not recreate them from guesswork.
- The ten-character canonical roster is recorded in `GAMEPLAY_SPEC.md`; nine have gameplay definitions. Grandma Yasmin is included but gameplay is TBD.
- Five first-release arenas are in scope, but names/themes/references are not approved yet.
- The current code has browser shell, Canvas arena, core loop, input, combat, CPU controller, round/match flow, HUD, renderer, sprite manifest/loader, camera/stage/parallax and automated tests. Module existence is not proof of end-to-end feature completion.

## 3. Ordered execution map

### Phase 0 — Baseline and work governance

**Purpose:** Make every subsequent change safe and traceable.

- Re-audit main HEAD, recent commits, open PRs, workflow runs, README, `PROJECT_STATUS.md`, `docs/TASK_BACKLOG.md`, `GAMEPLAY_SPEC.md`, this map, and the latest handoff before each new implementation batch.
- Record branch-specific state. Never confuse main CI with PR-head CI.
- Keep the main branch stable; isolate UI, asset, and feature work in focused branches/PRs.
- Keep status/backlog/map synchronized after each meaningful change.

**Exit gate:** Exact baseline recorded; no unreviewed destructive changes; next patch has a bounded scope and acceptance checks.

### Phase 1 — UI foundation and navigation (approved Patches 313–331)

**Direction:** Hybrid — cinematic AAA presentation with arcade fighting-game readability.

| Order | Patch | Scope | Acceptance gate |
|---:|---:|---|---|
| 1 | 313 | Main Menu, Quick Fight, Character Select navigation | Main menu works at desktop/mobile; both actions navigate correctly; existing gameplay preserved; exact-head Node + Chromium CI green |
| 2 | 314 | Character Selection redesign, player slots, roster cards and fighter information | Selection works for both players; no invented roster art/stats; TBD fighter remains clearly TBD; keyboard/mobile layout usable |
| 3 | 315 | Versus screen and pre-match/round transition presentation | Correct selected fighters and match setup; no change to combat definitions |
| 4 | 316 | In-game HUD refinement: health, rounds, wins, combo and status | Values track live match state and round transitions; accessible/readable at target viewports |
| 5 | 317 | Mobile controls UI and multi-touch usability | Every supported action has press/release semantics; pointer ownership and simultaneous inputs tested |
| 6 | 318 | Results screen, rematch and return navigation | Correct winner/loser and round/match state; rematch resets transient state |
| 7 | 319 | Settings screen for supported audio, controls and display settings | Only implemented settings are exposed; changes apply and persist only where persistence exists |
| 8 | 320 | Screen transitions and motion polish | No stuck input, inaccessible screen, or transition race; reduced-motion/accessibility considered |
| 9 | 321 | Fighter cards and character preview refinement | Identity and information match approved spec/assets; no fabricated Grandma Yasmin details |
| 10 | 322 | Arena presentation using existing stage assets/backgrounds | Preserve existing arena/background/floor/parallax; no invented final arena themes |
| 11 | 323 | HUD and combo visual feedback | Feedback derives from confirmed combat events; no damage/rule changes hidden in UI work |
| 12 | 324 | Unified typography, colors, icons and component treatment | Consistent design tokens and responsive components |
| 13 | 325 | Responsive desktop/mobile refinement | No overflow, clipped controls, hidden required actions, or unusable small viewport |
| 14 | 326 | Desktop navigation and gameplay regression | Full desktop flow passes in real browser |
| 15 | 327 | Character selection regression | All currently supported selectors/cards and mode combinations pass |
| 16 | 328 | Match lifecycle regression | Start, attacks, round one, round two, results and replay pass |
| 17 | 329 | Mobile/touch regression | Supported touch actions, release, ownership and layout pass |
| 18 | 330 | Cross-browser and performance regression | Target browser suite passes; no page/console errors or material performance regressions |
| 19 | 331 | Release-readiness audit and documentation | All release gates evidenced; unresolved items listed; no false completion claims |

**Current position:** Patch 313 is split into two independent threads: the main-branch touch-pointer regression is on main and run #486 is green; the Main Menu implementation is in draft PR #5 and its recorded run #483 failed. First action is to inspect the failed PR run, fix the actual failure on the PR branch, and rerun the exact PR head. Do not begin or claim Patch 314 complete until Patch 313's menu flow passes.

### Phase 2 — Character roster and production asset integration

This phase can overlap UI work only where branches and acceptance gates are independent. It must not bypass visual approval.

1. Audit the canonical ten-character roster against `GAMEPLAY_SPEC.md` and the current selectors/runtime. Distinguish roster listing, preview support, combat definition, asset registration, and genuinely playable status.
2. Review the existing approved asset PRs (#1, #2, #4) on their exact heads. Verify manifests, frame files, alpha-capable PNG format, six-frame sheets plus six individual frame PNGs where required, dimensions, frame order, alignment, scale, baseline, and file paths.
3. Preserve approved Yasmin and Nadeen work as approved on their respective PRs; do not imply those branches are integrated into main before merge.
4. Locate the original Khaled sheets from prior work without recreating or replacing them. If unavailable, record the blocker and ask for the source.
5. Rebuild Ghoniemy production sheets only from new user-supplied/approved references and direction. Preserve the toy gun color and the tissue-box punch identity.
6. For each character, process only one explicitly selected animation/move at a time: clarify action → propose frame plan → user review → create → validate six frames and individual crops → user approval → register manifest → integrate → test.
7. Integrate the remaining defined characters in dependency order based on approved assets and verified runtime contracts. Do not force Grandma Yasmin into combat until her stats, moves and conditions are supplied.
8. Keep temporary line dummies available for automated tests until equivalent approved fighter assets are integrated and the test suite is migrated safely.

**Exit gate:** Every claimed playable character has a verified combat definition, selector path, approved asset coverage or clearly documented fallback, correct move routing, and real-browser match verification. Grandma Yasmin remains explicitly pending until defined.

### Phase 3 — Combat fidelity and character-specific behavior

1. Audit the implementation against `GAMEPLAY_SPEC.md`; create a traceability table from each approved move/condition to code and tests.
2. Verify global combo, chain, counter-hit, armor and damage ordering with deterministic unit tests.
3. Verify each defined character's Punch, Kick, Special Attacks and passive/bonus rules independently.
4. Verify hitboxes/hurtboxes, anticipation/strike/recovery, hit reactions, knockback, hit-stun, block, knockdown and recovery without inventing choreography.
5. Implement only user-approved character-specific visual sequences and props.
6. Resolve open specification questions with the user before coding dependent behavior: Yahya 26 vs 25; Nadine Kamehameha duration/ticks; meter gain; recurring bonus cooldown start rules; damage display precision; block chip policy.
7. Verify round-end priority, Ghoniemy low-health win rule, Dead Mahmoud solo-vs-CPU exceptions and reset behavior.

**Exit gate:** Each implemented rule has a spec reference and tests; no unresolved value is silently selected; real-browser combat confirms the unit-level behavior.

### Phase 4 — CPU, match modes and progression

1. Verify current local two-player keyboard flow.
2. Verify CPU Easy/Normal/Hard end-to-end and tune only within approved combat behavior.
3. Complete and verify training mode if included in first-release scope.
4. Define acceptance and implementation scope for Arcade, Survival, Boss and Tournament modes before claiming them.
5. Treat online room-code multiplayer as a separate high-complexity milestone requiring architecture, networking, synchronization, security and disconnect handling; it is not a prerequisite silently assumed complete in the first local release.
6. Verify settings/progression persistence only after the storage behavior is explicitly scoped.

**Exit gate:** Every mode shown in UI is actually playable and passes its own browser flow; unimplemented target modes are hidden or clearly labelled unavailable.

### Phase 5 — Five first-release arenas

1. Ask the user to define/name/approve all five arena concepts and references.
2. For each approved arena, create a separate asset brief and obtain approval before producing artwork.
3. Implement backgrounds, floor, stage bounds, parallax layers, ambient effects and lighting while preserving the existing renderer architecture.
4. Add interactive stage behavior only if explicitly specified and approved.
5. Validate camera bounds, stage collision, fighter scale/baseline, desktop/mobile cropping, and performance in each arena.

**Exit gate:** Five approved arenas exist, load without missing assets, and pass visual/gameplay checks. Do not fill the five slots with invented themes.

### Phase 6 — Audio, effects and presentation polish

1. Gather user direction for music, voices and sound effects; do not assume licensing or source files.
2. Add separate volume controls for music, effects and voice only when those channels exist.
3. Add hit sparks, screen shake, special effects, finishing slow motion and camera zoom only where they reflect approved move behavior and are tested.
4. Review accessibility, readability, reduced motion, contrast, focus order, touch targets and responsive scaling.
5. Profile startup, frame pacing, asset memory and mobile performance.

**Exit gate:** No missing audio/visual assets, no settings that do nothing, no material accessibility or performance blockers.

### Phase 7 — Release candidate and final QA

- Clean install and reproducible start instructions.
- Full Node syntax and unit suite.
- Real-browser desktop suite: navigation, select, start, move, attack, hit, both rounds, results, replay, local two-player, CPU difficulties.
- Mobile browser suite: layout, all supported touch actions, pointer release/ownership, simultaneous inputs where supported, two-player touch only if implemented.
- Verify all five arenas and every claimed playable character.
- No console/page errors, missing assets, stale manifest entries, or broken navigation.
- Verify README, gameplay spec, status, backlog, roadmap, and this map agree.
- Record exact commit SHA, workflow run URLs/results, remaining known issues, and release artifact.

**Exit gate:** Every first-release requirement is either passed or explicitly removed/deferred with user agreement. Do not call the game release-ready based only on Node tests or a green documentation-only run.

---

## 4. Approval dependencies and unresolved decisions

| Item | Current state | Required before |
|---|---|---|
| Grandma Yasmin stats, moves, special and conditions | Not defined | Gameplay implementation |
| Grandma Yasmin approved visual reference/card content | Pending | Final card/art |
| Five arena names/themes/references | Not defined | Arena art production |
| Ghoniemy replacement production sheets | Pending after source-sheet deletion | Sprite integration |
| Original Khaled source sheets | Not located in current repo tree | Khaled asset integration |
| Yahya Special 26 vs described total 25 | Conflict in spec | Final damage implementation |
| Nadine Kamehameha duration/tick count | Unresolved | Total damage/balance |
| Ability-meter gains | Unresolved | Meter tuning |
| Recurring bonus cooldown semantics | Unresolved | Passive/bonus implementation |
| Block chip damage | Prototype value only; final policy unresolved | Final combat tuning |
| Animation choreography for each move | Must be user-defined/approved | Frame creation and visual integration |

## 5. Patch completion protocol

For every patch:

1. Re-read current branch HEAD and relevant source/tests/docs.
2. Write a short patch scope and acceptance checklist in the backlog.
3. Implement the smallest safe change on the correct branch.
4. Add/adjust deterministic tests.
5. Run syntax and unit tests.
6. Run real-browser tests for UI, input, match, or rendering changes.
7. Inspect workflow result on the exact commit/PR head.
8. Update `PROJECT_STATUS.md`, `docs/TASK_BACKLOG.md`, and this map with truthful status.
9. Commit and push; verify remote HEAD and CI.
10. Leave PR draft/unmerged until the user explicitly authorizes merge.

Never advance the patch number merely because a conversation turn elapsed. A patch is complete only when its acceptance gate is satisfied.

## 6. Handoff snapshot — 2027-01-02

- Main HEAD audited: `8305e2f77e1c3bca76330c3c2b88aa021a48cc16`.
- Main Tests run #486: success.
- Patch 313 touch pointer regression: included in main code history; exact code commit `54a3b8ce2c30fe60b67f48f6f842571b4795222d`; main run #486 green on latest main.
- Patch 313 UI Main Menu: PR #5, draft, separate branch, recorded run #483 failed; exact-head fix/retest is the immediate next task.
- Open draft PRs #1–#5 remain unmerged.
- Next smallest action: inspect PR #5's failed workflow job/logs, correct the failure on `ui/hybrid-redesign`, rerun PR CI, then update status/backlog/map. Do not start Patch 314 until Patch 313 acceptance passes.
- No new character art, move choreography, arena themes, or unresolved combat values are authorized by this map.


## 2027-01-02 — Patch 313 CI correction handoff
- Failed run #483 diagnosis: 5/7 Chromium tests passed; two tests used the now-hidden setup Start Fight button without entering the new main-menu flow.
- Fixed Local Two-Player navigation via Character Select and mobile touch navigation via Quick Fight, including repeated page reloads.
- PR #5 branch commits: `c46e4a97fe578117be971e1095b138f9588f3130`, `5c4c044ad35ed21083df8b09ff390c577edfd2e1`.
- Latest PR head: `5c4c044ad35ed21083df8b09ff390c577edfd2e1`. No CI run for that exact head was observed yet; Patch 313 is not complete.
- Main documentation workflow runs #487–#490 passed; latest main HEAD `b31867e298899c57baeb97246c77becfce4b68ab`.
- Immediate next action: obtain an Actions run on the exact PR head and inspect all seven browser tests. Keep PR draft and unmerged.
