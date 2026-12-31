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
The test suite uses Node's built-in test runner and does not install packages.

## Current foundation
- Responsive browser shell and Canvas renderer
- Scene manager, asset registry, 2D camera and keyboard input scaffold
- Fixed-timestep game loop with frame-gap clamping
- Logical 960×540 viewport with centered letterboxing and pointer-coordinate conversion
- Stage layer support for user-provided location artwork
- No heavy game framework or external runtime dependency

## Planned game modes and combat
- One player versus AI: Easy, Normal, Hard
- Local two-player mode
- Health bars, knockback, character selection and rounds
- Confirmed move names: Punch, Kick, Block, Special Attacks

These are requirements, not claims that the combat systems are already implemented.

## Pending user assets
- Original location/background images
- Original character reference images
- Exact full character roster and legacy move names from original source

Original user-provided images are canonical. Do not fabricate replacement characters or locations. Keep original files unchanged.
