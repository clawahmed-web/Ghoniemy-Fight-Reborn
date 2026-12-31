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
The suite uses Node's built-in test runner and does not install packages.

## Implemented foundation
- Responsive browser shell and Canvas renderer
- Scene manager, asset registry, 2D camera and keyboard input scaffold
- Fixed-timestep game loop and logical 960×540 viewport with letterboxing
- Stage layer support for user-provided location artwork
- Fighter primitives for Punch, Kick, Block and Special Attacks, including hit resolution, damage, knockback and defeat
- Match lifecycle controller with round scoring, configurable wins-to-take-match, round reset and full match reset
- Two-player keyboard controller connected to the runtime update loop
- Live health bars, round counter, round wins and match status HUD
- Enter continues after a round and restarts after match completion
- GitHub Actions workflow configured to run the test suite on pushes and pull requests to main

## Default controls
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Enter: continue/restart after round or match end

## Planned game modes
- One player versus AI: Easy, Normal, Hard
- Local two-player mode
- Character selection, original fighter rendering, full rounds and match results

## Pending user assets
- Original location/background images
- Original character reference images and roster
- Exact legacy move names from original source

Original user-provided images are canonical. Do not fabricate replacement characters or locations. Keep original files unchanged.

## Current limitation
The combat and match systems now update through the runtime and the HUD reflects match state, but character sprites and visible fighter rendering are not yet implemented. Browser playtesting has not been performed.
