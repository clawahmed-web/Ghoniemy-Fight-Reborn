# Ghoniemy Fight Reborn

A lightweight browser-based 2D fighting game. The current build includes three temporary, selectable full-body vector fighter designs so the combat loop can be exercised before the user's canonical character artwork arrives.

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

## Temporary playable roster
- EMBER — balanced striker
- VOLT — faster movement, lower health
- ONYX — slower movement, higher health

These are temporary vector-rendered placeholders and are intended to be replaced when the original character references and assets are supplied.

## Modes
- Local two-player keyboard match
- Player versus CPU with Easy, Normal and Hard difficulty
- First to two round wins
- Health bars, round score, match winner and restart flow
- Brief hit/block impact feedback with no external assets or dependencies
- Validated, depth-sorted parallax stage image layers with full-width tile coverage and removable layers
- Camera follow smoothing, ordered world bounds, small-world clamping, and input validation
- Fighter-centered camera tracking across an extended 1,600-unit arena, with screen-space stage rendering and depth-scaled parallax
- Consecutive-hit combo tracking with a live count and accumulated damage callout

## Controls
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue after a round or restart after match completion

## Confirmed combat actions
Punch, Kick, Block and Special Attacks.

## Pending final game work
- Replace temporary fighter designs with the user's original character artwork and animation sheets
- Sprite-sheet playback infrastructure and manifest-driven loading are implemented; production sprite files and clip metadata remain pending
- Complete character-select polish and stage-specific artwork
- Browser/device playtesting and balance tuning
- Audio integration and final touch-control usability review


## Sprite asset integration
The game reads `src/systems/asset-manifest.json` at startup. Character entries can point to local PNG sprite sheets and define per-state clips; successful sheets are registered automatically. A missing or invalid sheet is isolated and the existing procedural fighter renderer remains available. The latest load report is exposed as `window.GhoniemySpriteLoadReport` for diagnostics.

No production sprite sheets are included yet. Add the user's approved artwork under the local assets directory and define its real frame dimensions and clip metadata in the manifest before enabling it.

## Camera framing update
The live camera uses an 18% horizontal dead zone on each side of the viewport: small fighter movements no longer pull the camera continuously, while crossing an inner edge smoothly advances the camera target. The framing remains clamped to the 1,600-unit arena.


## Approved combat specification
See [GAMEPLAY_SPEC.md](GAMEPLAY_SPEC.md) for the approved nine-character roster, health, armor, move damage, special abilities, recurring bonuses, match rules, and explicitly unresolved tuning values. `src/systems/combat-rules.js` provides tested multiplicative chain, combo, counter-hit, and incoming armor calculations.
