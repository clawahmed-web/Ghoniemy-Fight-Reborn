# Ghoniemy Fight Reborn — Task Backlog and Continuation Protocol

This file is the handoff point for future continuation. Work from the existing HEAD; do not restart the project.

## P0 — Preserve and verify existing work
- [x] Keep the existing HTML/CSS/JavaScript project and architecture.
- [x] Maintain the dependency-free asset intake, sprite manifest, stage and camera systems.
- [ ] Rebuild an approved Ghoniemy source-sheet set from user-supplied references; the five previous originals were explicitly deleted from main on 2027-01-01.
- [ ] Locate the original Khaled character sheets from prior work and archive them unchanged; none are present in the current repository tree.

## P1 — Character and combat integration
- [ ] Integrate the approved canonical roster into the playable character selector; current playable roster still uses temporary neutral test dummies.
- [ ] Add approved Ghoniemy Punch, Kick, Special Attacks, Hit, Victory and Defeat sheets only after review.
- [ ] Add Grandma Yasmin's character card and gameplay only after her reference and gameplay definition are supplied.
- [ ] Verify player-vs-AI and local two-player modes end-to-end, including knockback and all confirmed moves.
- [ ] Define and approve the five first-release arenas; do not invent their names or artwork.

## P2 — Verification and release readiness
- [ ] Run the full unit test suite and fix regressions.
- [ ] Run full Chromium smoke tests on the latest main HEAD.
- [ ] Test narrow/mobile and desktop viewports, keyboard and touch-control parity.
- [ ] Confirm no missing assets, console errors, or broken manifest paths.
- [ ] Update README and PROJECT_STATUS with verified results only.

## Required handoff format
At the end of each work session, record current branch and HEAD, files changed, tests and exact results, approvals still needed, and the next smallest executable task. Never claim Browser QA from Node tests alone.

## Continuation rule
Resume from current GitHub main. Preserve user assets/history. Do not merge pull requests without explicit approval. Do not invent missing character definitions, moves, animation choreography or arena artwork.

## 2027-01-01 approved roster specification regression
- [x] Add a dependency-free Node test locking the nine defined character names in the official gameplay roster.
- [x] Assert Grandma Yasmin remains included in the ten-character roster while her gameplay definition stays explicitly pending; no invented stats or attacks.
- [x] Assert the official roster table retains the Punch, Kick and Special columns.
- [ ] Confirm GitHub Actions Tests run #412 on the latest code and documentation HEAD.
- [ ] This documentation-contract test does not establish that all ten fighters are playable; live roster integration remains separate.
- Latest code commit: `b559523057975cf1eee8902662154ed0c567b7b0`.
