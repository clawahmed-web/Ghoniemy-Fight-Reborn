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

## Controls
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue after a round or restart after match completion

## Confirmed combat actions
Punch, Kick, Block and Special Attacks.

## Pending final game work
- Replace temporary fighter designs with the user's original character artwork and animation sheets
- Add full sprite animation states and impact effects
- Complete character-select polish and stage-specific artwork
- Browser/device playtesting and balance tuning
- Touch controls and audio
