# Ghoniemy Fight Reborn

A lightweight, dependency-free HTML/CSS/JavaScript 2D side-view fighting game foundation.

## Run locally
Use Node.js 20+ for the built-in test runner. No npm dependencies are required.

```sh
python -m http.server 8080
```
Open http://localhost:8080 in a modern browser.

## Test
```sh
npm test
```

## Implemented
- Responsive browser shell, Canvas stage and fixed-timestep loop
- Logical 960×540 viewport with letterboxing
- Stage image-layer support for original user artwork
- Combat actions: Punch, Kick, Block and Special Attacks
- Damage, knockback, block mitigation, cooldown and defeat handling
- Local two-player keyboard controls connected to the runtime
- Health bars, round number, round wins and match status
- Round continuation and match restart using Enter
- Live abstract fighter position/action markers in the arena
- Automated tests and GitHub Actions workflow

## Controls
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue after a round or restart after match completion

## Visual status
The arena currently uses abstract position/action indicators, not character sprites. Original character and location artwork has not been fabricated or replaced. Real character rendering, animation and roster selection are pending the original references.

## Planned
- Player versus AI: Easy, Normal, Hard
- Local two-player mode
- Original character roster and selection
- Sprite/animation playback and final stage art
- Touch/mobile controls
