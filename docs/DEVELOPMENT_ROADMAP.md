# Ghoniemy Fight Reborn — Approved Development Roadmap

Status: approved planning baseline; implementation has not started from this roadmap.
Last updated: 2027-01-01
Repository: clawahmed-web/Ghoniemy-Fight-Reborn
Branch: main

## 1. Decisions approved by the user

- **Visual direction:** Modern 2D Hand-Drawn. The game is a two-dimensional sprite-based fighting game with smooth, detailed, illustrated artwork. It is **not Pixel Art** and must not use a pixelated/low-resolution visual treatment as the target style.
- **First-release arenas:** exactly five arenas are in scope for the first release. Their names, themes, layouts, and visual references remain to be defined; do not invent or finalize them without user review.
- **Character roster:** Grandma Yasmin is added to the character roster. The roster therefore has ten characters: Ghoniemy, Mahmoud, Ali, Yahya, Menna, Nadine, Yasmin, Evil Yasmin, Dead Mahmoud, and Grandma Yasmin.
- **Grandma Yasmin presentation:** she must have her own character card, consistent with the character-select card system. Her card design, portrait/reference, stats, attacks, abilities, conditions, and animation details remain pending user input.
- **Move/animation design approval:** ask the user to define the intended visual/action for each move and animation before designing frames or implementing its visual sequence. Do not invent choreography, poses, props, timing, direction, or effects and present them as approved.

## 2. Source-of-truth and conflict handling

- This roadmap records decisions explicitly approved by the user in conversation.
- Existing detailed move names, descriptions, damage values, and special conditions for the original nine characters remain in [GAMEPLAY_SPEC.md](../GAMEPLAY_SPEC.md), subject to the open questions listed below.
- This roadmap supersedes older references to a canonical Pixel Art visual identity. Existing source assets and historical references must be preserved unchanged; their existence does not override the newly approved Modern 2D Hand-Drawn direction for new production artwork.
- Do not silently reconcile conflicting specification values. In particular, Yahya's listed Ali-assist special damage (26) differs from the described three-assist sequence total (8 + 8 + 9 = 25). Keep the discrepancy visible and ask the user before choosing one.
- Do not treat planned features as implemented. Update status only after code/assets are committed and the relevant tests or visual checks have actually passed.

## 3. Character roster planning

The ten-character roster is:
1. Ghoniemy
2. Mahmoud
3. Ali
4. Yahya
5. Menna
6. Nadine
7. Yasmin
8. Evil Yasmin
9. Dead Mahmoud
10. Grandma Yasmin

For the first nine, preserve the move identities, descriptions, and conditions already recorded in GAMEPLAY_SPEC.md. Do not rename or reinterpret them during implementation. Numeric balancing may be proposed separately, but changes must be tracked and reviewed rather than silently applied.

Grandma Yasmin is included in the roster now, but her gameplay definition is **not yet specified**. Do not fabricate her HP, armor, attacks, special ability, passive, cooldowns, or matchup rules. Gather those details from the user before implementation.

Each character must receive a character card. Grandma Yasmin's card is a required deliverable, but its final visual content must use an approved reference and user-confirmed character details.

## 4. Visual and animation production workflow

Use the approved Modern 2D Hand-Drawn direction for new production art:
- Smooth, detailed 2D illustration and sprite artwork.
- Consistent character identity, proportions, palette, outline treatment, lighting, scale, anchor, and baseline across animation states.
- No Pixel Art treatment.

For **every** character and every move/animation:
1. Identify the exact character and move/state to be designed.
2. Ask the user what the action should look like. Ask for a visual reference when needed.
3. Confirm the intended pose, movement, direction, prop, timing, impact/effect, and any other relevant details with the user. Do not fill gaps with invented choreography.
4. Present the proposed frame/action plan for review.
5. Create the requested frames/sprite sheet only after the visual direction is clear.
6. Validate dimensions, frame order, transparency, alignment, scale, baseline, and animation timing.
7. Show the result to the user and wait for explicit approval.
8. Only after approval, place the asset in the approved production location, register it in the manifest, and integrate/test it.

Never move to the next move/animation before the user approves the current one. Keep drafts separate from approved assets. Preserve all existing source sheets and artwork; do not delete, overwrite, or clean out original images or frame files as part of this workflow.

## 5. Arenas

The first release targets **five arenas** (approved). The following remain to be decided with the user:
- Arena names and themes.
- Visual references and environmental details.
- Stage boundaries, interactive elements, and any stage-specific gameplay effects.
- Parallax layers and ambient animation.
- Arena music and environmental audio.

Do not invent five final arena concepts and treat them as approved. Gather user direction before production.

## 6. Game systems and development scope

Continue the existing browser-based HTML/CSS/JavaScript/Canvas project and extend its architecture incrementally. Preserve existing working code and source assets.

The development plan includes:
- Ten-character selection and character cards.
- Character-specific combat definitions and move/animation integration.
- Movement, jump, crouch, block, punch, kick, special attacks, hit reactions, knockback, knockdown/recovery, victory and defeat states.
- Combat rules and balancing based on the approved gameplay specification.
- CPU opponent behavior and difficulty tuning.
- Standard match flow, rounds, health HUD, results and restart.
- Five first-release arenas.
- Responsive desktop/mobile presentation and keyboard/touch controls.
- Audio, visual effects, UI polish, automated tests, browser smoke tests and visual QA.

Existing mode goals in the gameplay specification and README remain targets, not claims of completed functionality. Verify implementation status independently before marking any mode complete.

## 7. Open decisions — do not invent

- Grandma Yasmin's complete gameplay definition and visual reference.
- The exact design and content of all ten character cards.
- The user-defined appearance/action sequence for each move and animation.
- The five arena concepts, names, and visual references.
- Nadine's Kamehameha active duration / tick count.
- Ability-meter gain per landed hit and successful block.
- Exact cooldown start/availability behavior for recurring bonuses.
- Damage display rounding and final block chip-damage policy.
- Yahya's 26-versus-25 Ali-assist discrepancy.
- Any additional balance or gameplay rules not explicitly defined in the approved specification.

## 8. Execution and acceptance rules

- Work from the latest GitHub `main` HEAD; never restart or replace the project.
- Keep changes incremental and scoped. Preserve existing files and assets.
- Do not delete original images, source sheets, or frame files.
- Do not claim a feature, animation, asset, or arena is complete until it exists in the repository and has been validated.
- Run relevant tests and report exact outcomes. Browser visual QA must be performed separately from unit tests.
- Do not merge any pull request without the user's explicit approval.
- At each handoff, report current HEAD, changed files, tests, approvals still needed, and the next smallest task.

## 9. First work sequence

1. Reconcile documentation with the approved ten-character roster and Modern 2D Hand-Drawn direction.
2. Collect Grandma Yasmin's reference and gameplay definition from the user.
3. Define and review the ten character cards.
4. Gather the user's visual direction for the first character/move before creating any new frames.
5. Define the five arenas with the user.
6. Implement and validate approved assets and gameplay in small, testable increments.
7. Complete browser/mobile QA and release checks.

This document is the planning baseline, not authorization to invent missing designs or begin unapproved artwork.


## 10. Approved UI redesign sequence — 2027-01-02

The user explicitly approved a complete interface redesign with the Hybrid direction: AAA cinematic presentation combined with the identity and readability of an arcade fighting game. The approved execution sequence is tracked in docs/TASK_BACKLOG.md and is staged on the ui/hybrid-redesign branch. Approval covers implementation of the roadmap, but does not authorize merging any pull request into main.

1. Patch 313 — Main Menu: cinematic entry screen, Quick Fight and Character Select navigation.
2. Patch 314 — Character Selection: redesigned roster cards, player slots and fighter information.
3. Patch 315 — Versus Screen: pre-match presentation and round transition.
4. Patch 316 — In-Game HUD: health, rounds, wins, combo and match status.
5. Patch 317 — Mobile Controls UI: touch layout and multi-touch usability.
6. Patch 318 — Results Screen: victory/defeat, rematch and return navigation.
7. Patch 319 — Settings Screen: audio, controls and display settings, limited to supported functions.
8. Patch 320 — Screen transitions and motion polish.
9. Patch 321 — Fighter cards and character preview refinement.
10. Patch 322 — Arena presentation using existing stage assets and backgrounds; no unapproved arena themes.
11. Patch 323 — HUD and combo visual feedback.
12. Patch 324 — Unified typography, colors, icons and component treatment.
13. Patch 325 — Responsive desktop/mobile refinement.
14. Patches 326–331 — Desktop, mobile, gameplay, regression, performance and final visual QA.

Preserve the current combat rules, approved character identities/art, arena backgrounds, and temporary line dummies. Do not fabricate character art, move choreography, stats, or arena concepts. Each patch must be tested and recorded before proceeding.
