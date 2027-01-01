# Ghoniemy Fight Reborn

A lightweight browser-based 2D fighting game built with HTML, CSS, JavaScript and Canvas. The current playable build uses temporary vector-rendered fighters for exercising the combat loop. The canonical ten-character roster and move identities are documented below and in `GAMEPLAY_SPEC.md`; final character art and complete animation integration remain in progress. The approved target visual direction is Modern 2D Hand-Drawn, not Pixel Art.

## Run

Use Node.js 20+ for tests and serve the repository root with a local static server:

```sh
python -m http.server 8080
```

Open http://localhost:8080.

## Test

```sh
npm test
```

## Canonical roster — ten fighters

The following names, move identities, descriptions and special conditions are the approved design baseline. Damage values and numeric tuning may be adjusted during balancing, but do not rename, replace or silently reinterpret the moves or their conditions. Full details and unresolved values remain in [GAMEPLAY_SPEC.md](GAMEPLAY_SPEC.md).

| Fighter | HP | Armor | Punch | Kick | Special |
|---|---:|---:|---|---|---|
| Ghoniemy | 120 | 0.85 | Tissue Box — throws a tissue box (11) | Earthquake (16) | Plastic toy pistol — 3 shots × 8 (24 total) |
| Mahmoud | 90 | 1.00 | Haaaa (8) | Heeeee (11) | Hoooo (13) |
| Ali | 112 | 1.00 | 10 | 14 | Hairbrush (31); clay-pot bonus labelled "قدرة" (12) every 6s |
| Yahya | 98 | 1.00 | Nadine assist (8) | Yasmin assist (12) | Ali assist (26); after 8 hits without being hit, summon Nadine, Yasmin and Ali in sequence for 8 + 8 + 9 = 25 |
| Menna | 100 | 1.00 | Hair-lock slap (8) | 13 | Hair tornado — 3 locks × 11 (33); red-car bonus (15) every 7s |
| Nadine | 104 | 1.00 | Khod Box (9) | Finishing kick (13) | Kamehameha — 7 per 0.12s tick while active; biscuit rain slows opponent by 40% for 4s, no damage, every 6s |
| Yasmin | 80 | 1.15 | 7 | Shoe throw (10) | Lightning — 15 + 7 (22); red-crate bonus (5) every 10s |
| Evil Yasmin | 102 | 1.00 | Evil laugh (8) | Disable kick (13), disables opponent buttons for 0.7s | Devil laugh — 14 crows × 6 (84 total if all connect) |
| Dead Mahmoud | 90 | 1.00 | Bite (8) | Flying leg (11) | Deceased Case — 7 zombies × 5 (35 total) |

### Character-specific conditions

- **Ghoniemy:** no falling bonus item. When health falls below 25 while still alive, he wins the current round automatically. A lethal hit is resolved first, so death takes priority.
- **Mahmoud:** capybara bonus rolls through the full body, dealing 10 damage normally and 15 against Nadine or Yasmin, every 7 seconds.
- **Ali:** clay pot labelled "قدرة" deals 12 damage every 6 seconds.
- **Yahya:** never attacks with his own hands. At 8 consecutive hits without receiving a hit, summon Nadine, Yasmin and Ali in sequence for 8 + 8 + 9 = 25 total damage. Reset the streak when Yahya is hit.
- **Menna:** a large red car enters from behind the opponent and deals 15 damage every 7 seconds.
- **Nadine:** Kamehameha ticks for 7 damage every 0.12 seconds while active. Total damage depends on active duration and number of ticks. Biscuit rain applies a 40% movement slow for 4 seconds and deals no damage, every 6 seconds.
- **Yasmin:** shoe throw is the kick. Lightning deals 15 then 7 and briefly leaves the opponent charged. A red crate drops from above and explodes for 5 damage every 10 seconds.
- **Evil Yasmin:** disable kick locks opponent buttons for 0.7 seconds. Devil laugh sends 14 crows, each dealing 6 damage (84 total if all connect).
- **Dead Mahmoud:** in solo-vs-CPU only, dies 5 seconds after round one begins and loses that round. During round one, every hit from him removes one-third of the opponent's current health. During round two, his first hit starts a bleed that removes 25 health over 5 seconds. These special rules override ordinary damage for the specified round events.

| Grandma Yasmin | TBD | TBD | TBD | TBD | TBD — define with the user before implementation; no stats or moves are assumed. |\n\nGrandma Yasmin is included in the roster and must receive her own character card. Her reference and gameplay definition are pending user input.\n\n## Current temporary playable roster

- EMBER — balanced striker.
- VOLT — faster movement, lower health.
- ONYX — slower movement, higher health.

These three vector-rendered designs are temporary test placeholders. They are not replacements for the canonical nine fighters above.

## Current modes and controls

- Local two-player keyboard match.
- Player versus CPU with Easy, Normal and Hard difficulty.
- Standard match: first to two round wins.
- Health bars, round score, match winner and restart flow.
- Player 1: A/D move, W Jump, X Crouch, S Block, F Punch, G Kick, H Special.
- Player 2: Left/Right arrows move, Up Arrow Jump, M Crouch, Down Arrow Block, J Punch, K Kick, L Special.
- Enter: continue after a round or restart after match completion.

The approved specification also defines tournament, training and online room-code modes. Their implementation status must be verified independently; documenting a mode here does not mean it is already playable.

## Core systems currently present

- Responsive browser shell and Canvas arena.
- Game loop, scene manager, input routing and viewport scaling.
- Player movement, jump, crouch, block, punch, kick and special-action handling.
- CPU opponent controller with Easy, Normal and Hard settings.
- Match and round controller, health HUD and restart flow.
- Combat resolution, hit detection, knockback and hit-stun.
- Combo tracking, chain multiplier, counter-hit and armor-rule modules.
- Fighter renderer and animation-state routing.
- Sprite-sheet loader and manifest-driven animation infrastructure.
- Camera follow, arena bounds and parallax stage-layer support.
- Impact feedback.
- Automated tests under `tests/` and GitHub Actions workflow under `.github/workflows/`.

The existence of a module or unit test is not proof of complete browser gameplay or visual integration. Verify each feature end-to-end before marking it complete.

## Full game development target

The following are approved development goals to be evaluated and implemented incrementally. They are not all complete in the current build.

### Gameplay and combat
- Character-specific attack timing, hitboxes and hurtboxes.
- Expanded combo chains and readable combo feedback.
- More responsive blocking, dodging and counterplay.
- Character-specific hit reactions, knockback, knockdown and recovery.
- Balanced special-attack timing, cooldowns and ability-meter rules.
- Finishing-blow slow motion and camera zoom.
- Training mode with practice controls and combat feedback.

### AI
- Improved offensive and defensive decision-making.
- Difficulty-specific reaction time, aggression and defense.
- Adaptive behavior that responds to repeated player tactics.
- Better spacing, attack selection and recovery punishment.

### Visuals and animation
- Complete canonical character art and animation sheets.
- Consistent scale, anchor, baseline, palette, outline and lighting.
- Smooth state transitions and character-specific animation timing.
- Impact flashes, particles, screen shake and special-attack effects.
- Polished character-select, versus, arena, round-result and match-result screens.
- Stage-specific artwork and layered environmental animation.

### Audio
- Character voice and action sounds.
- Punch, kick, block, hit and special-attack sound effects.
- Arena music and round/match result cues.
- Independent music, effects and voice volume settings.

### Game modes and progression
- Training mode.
- Arcade mode.
- Survival mode.
- Versus mode.
- Boss fights.
- Tournament mode.
- Online room-code multiplayer.
- Save settings and progression where appropriate.

### Technical quality
- Desktop and mobile responsive layout.
- Keyboard/touch input parity and usability.
- Asset validation for dimensions, alpha transparency, frame count and manifest paths.
- Automated combat, animation and match regression tests.
- Browser smoke tests and visual QA.
- Performance and memory optimization.
- Reproducible build and CI verification.

## Approved visual direction and planning\n\nModern 2D Hand-Drawn (smooth, detailed 2D sprite artwork; not Pixel Art). The first release targets five arenas. Ask the user to define each move/animation appearance before designing or implementing it. See [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md).\n\n## Sprite asset integration

The game reads `src/systems/asset-manifest.json` at startup. Character entries can point to local PNG sprite sheets and define per-state clips. Missing or invalid sheets are isolated and the procedural fighter renderer remains available as a fallback. The latest load report is exposed as `window.GhoniemySpriteLoadReport`.

The five original Ghoniemy source sheets were removed from `main` at the user's explicit request on 2027-01-01. No production sprite sheets are currently registered; the procedural fighter renderer remains the fallback until new artwork is supplied, reviewed and approved. Punch, kick, special attack, hit reaction, victory and defeat artwork still need to be produced from user-provided references, reviewed and approved.

## Camera

The live camera uses an 18% horizontal dead zone on each side of the viewport and is clamped to the 1,600-unit arena. Stage rendering supports depth-sorted parallax layers.

## Official gameplay specification

See [GAMEPLAY_SPEC.md](GAMEPLAY_SPEC.md) for the full combat rules and the original nine-character gameplay definitions; Grandma Yasmin is added to the ten-character roster but her definition is pending. Also see [DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md) for the approved visual direction and production workflow. The full combat rules and original nine-character roster, special conditions, match modes and unresolved tuning values. Preserve each character's move names, identity, descriptions and special conditions when balancing numeric damage values. Do not invent values for unresolved specification items.
